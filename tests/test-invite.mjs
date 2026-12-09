/* The invite QR (Dec 2026, Andrew: "a QR code they can show to people … a website, like a link tree … join our community night,
   what time it starts, our Google Maps location, the Jesus film in Khmer … our socials … a tracker of how many scans are
   linked to that person or that team … roll this out for everybody … the admin page, so that we can see what it looks like,
   and edit, add whatever you want"). The real api.js: everyone's own code, the public page and what it shows, a scan counted
   once a day, the team's code and the switch that turns it off, who edits the page and who sees the scans; then the pages —
   go.html, the staff sheet and quick app, the team's Home, and the editor with its live preview. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('invite');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, google: { sub: 'g-' + o.id } }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
mem.staff = [
  mk({ id: 'ad', name: 'Uriah Admin', username: 'uriah', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'cf', name: 'Cora Cafe', username: 'cora' }),
  mk({ id: 'ev', name: 'Evan Gelist', username: 'evan', dept: 'Leadership Development', ministry: 'Evangelism' }),   // saved under the old department: read as Community Service
  mk({ id: 'ot', name: 'Ola Outreach', username: 'ola', ministry: 'Outreach Teams' }),
  mk({ id: 'pp', name: 'Pich Poipet', username: 'pich', campus: 'poipet', ministry: 'Evangelism' }),
  mk({ id: 'tm1', name: 'Mia Member', username: 'mia@gmail.com', email: 'mia@gmail.com', kind: 'applicant', teamMember: { candId: 'c_team', key: 'm1' } }),
];
mem.candidates = [{ id: 'c_team', type: 'team', campus: 'siemreap', stage: 'arrived', name: 'Leader Lee', email: 'leader@e.com',
  portal: { submittedAt: day(-20), form: { answers: { teamName: 'Grace Church', leaderName: 'Leader Lee', itinerary: [{ base: true, place: 'Siem Reap', from: day(-8), to: day(10) }] } },
    members: [{ id: 'm1', name: 'Mia Member', sex: 'f' }] } }];
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); } }
const call = async (fn, args) => (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json();
const MIA = ['mia@gmail.com', '1234'];

/* ---------- 1. the page, before anyone has set it up ---------- */
let r = await call('evOpen', ['', false, 'siemreap']);
ok('the page with no code: the base’s name and welcome, in Khmer and English', r.ok && r.title.en === 'YWAM Siem Reap' && / សៀមរាប/.test(r.title.km) && r.intro.km && r.intro.en);
ok('… no link shows until it has an address (nothing invented)', r.links.length === 0);
const wd = new Date(r.cn.date + 'T00:00:00Z').getUTCDay();
ok('… Community Night’s next date and time, from its rota (Thursday 18:15–19:30 by default)', wd === 4 && r.cn.time === '18:15' && r.cn.end === '19:30' && r.cn.date >= day(0) && r.cn.date <= day(6), JSON.stringify(r.cn));
mem['rota:siemreap'] = { cn: { day: new Date(day(0) + 'T00:00:00Z').getUTCDay(), time: '18:15', dates: { [day(0)]: { off: true } } } };
r = await call('evOpen', ['', false, 'siemreap']);
ok('a night marked “no Community Night” is skipped to the next week', r.cn.date === day(7) && r.cn.time === '18:15', r.cn.date);

/* ---------- 2. everyone's own code ---------- */
r = await call('evMyRef', ['cora', '1234']);
const CORA = r.ref;
ok('a staff member gets their own code, with no scans yet', r.ok && /^[A-Za-z0-9]{5,8}$/.test(CORA) && r.scans === 0 && r.teamScans === null);
ok('… the same code next time', (await call('evMyRef', ['cora', '1234'])).ref === CORA);
ok('… a wrong PIN gets none', !(await call('evMyRef', ['cora', '9999'])).ok);
r = await call('evOpen', [CORA, true]);
ok('scanning it: the page says who shared it (first name only)', r.ok && r.from && r.from.kind === 'staff' && r.from.name === 'Cora');
ok('… and it is counted', mem.evScans.refs[CORA].n === 1);
await call('evOpen', [CORA, true]);
ok('… once a day from the same phone', mem.evScans.refs[CORA].n === 1);
await call('evOpen', [CORA, false]);
ok('… and a look that isn’t a scan counts nothing', mem.evScans.refs[CORA].n === 1);
ok('her sheet says how many', (await call('evMyRef', ['cora', '1234'])).scans === 1);
ok('a code that isn’t one: the page, from nobody, nothing counted', (r = await call('evOpen', ['zzzzzz', true])).ok && !r.from && !Object.keys(mem.evScans.refs).includes('zzzzzz'));

/* ---------- 3. a team's code ---------- */
r = await call('teamCall', [...MIA, 'evMyRef', []]);
const MIAREF = r.ref;
ok('a team member gets her own code through the team’s door, counted for the team too', r.ok && MIAREF && MIAREF !== CORA && r.teamScans === 0 && mem.evRefs.refs[MIAREF].team === 'c_team');
r = await call('evOpen', [MIAREF, true]);
ok('scanning it says the team shared it', r.from && r.from.kind === 'team' && r.from.name === 'Grace Church');
ok('… her count and the team’s', (r = await call('teamCall', [...MIA, 'evMyRef', []])).scans === 1 && r.teamScans === 1);
ok('the staff door still refuses her', !(await call('evMyRef', MIA)).ok);
await call('adminViewAccess', ['uriah', '1234', 'team', ['invite']]);
ok('an admin switches the invite QR off for teams: refused', (await call('teamCall', [...MIA, 'evMyRef', []])).err === 'off' && (await call('teamCall', [...MIA, 'getMyBoot', []])).access.off.includes('invite'));
await call('adminViewAccess', ['uriah', '1234', 'team', []]);

/* ---------- 4. who edits the page, who sees the scans ---------- */
ok('someone at the Cafe may not open the editor', (await call('evAdmin', ['cora', '1234'])).err === 'not_authorized');
r = await call('evAdmin', ['ola', '1234']);
ok('Outreach Teams sees it and the scans, but can’t change it', r.ok && r.canEdit === false && r.scans.total === 2);
ok('… and can’t save', (await call('evAdmin', ['ola', '1234', 'siemreap', { title: { en: 'X' } }])).err === 'not_authorized');
r = await call('evAdmin', ['evan', '1234']);
ok('the Evangelism ministry (the EV leader) may change it', r.ok && r.canEdit === true && r.campus === 'siemreap');
ok('… not the other campus’s', (await call('evAdmin', ['evan', '1234', 'poipet', { title: { en: 'X' } }])).campus === 'siemreap');
const page = r.page;
page.title = { en: 'YWAM Siem Reap — come and see', km: 'YWAM សៀមរាប' };
page.cn.place = { en: 'The big hall', km: 'សាលធំ' };
page.links = [
  { id: 'l_cntg', kind: 'telegram', en: 'Community Night on Telegram', km: 'យប់សហគមន៍ លើ Telegram', url: 't.me/example_cn' },
  { id: 'l_map', kind: 'map', en: 'Find us', km: 'រកយើង', url: 'http://maps.example.com/ywam' },
  { id: 'l_bad', kind: 'bogus', en: 'Bad', km: '', url: 'javascript:alert(1)' },
  { id: 'l_jesus', kind: 'video', en: 'JESUS film', km: '', url: '' }
];
r = await call('evAdmin', ['evan', '1234', 'siemreap', page]);
ok('saved: addresses made https, a bad one emptied, an unknown kind is “other”', r.ok && r.page.links[0].url === 'https://t.me/example_cn' && r.page.links[1].url === 'https://maps.example.com/ywam' && r.page.links[2].url === '' && r.page.links[2].kind === 'other' && r.saved.byName === 'Evan Gelist');
r = await call('evOpen', [CORA, false]);
ok('the public page shows only the links with an address, in order, with the new title and place', r.links.map(l => l.id).join() === 'l_cntg,l_map' && r.title.en === 'YWAM Siem Reap — come and see' && r.cn.place.km === 'សាលធំ');
r = await call('evAdmin', ['uriah', '1234']);
ok('the scans: Grace Church with Mia’s, and Cora on staff — counts only', r.scans.teams[0].name === 'Grace Church' && r.scans.teams[0].scans === 1 && r.scans.teams[0].people[0].name === 'Mia Member' && r.scans.people.some(p => p.name === 'Cora Cafe' && p.scans === 1) && !JSON.stringify(r.scans).includes(CORA));
ok('an admin opens the other campus’s page, with its own name', (r = await call('evAdmin', ['uriah', '1234', 'poipet'])).ok && r.campus === 'poipet' && r.page.title.en === 'YWAM Poipet');

/* ---------- 5. the pages ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const sent = [];
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    try { sent.push(JSON.parse(b)); } catch (e) {}
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map([['x-nf-client-connection-ip', '10.0.0.' + (sent.length % 200)]]) }, {});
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
const open = async (store) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 820 } });
  if (store) await ctx.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, store);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', rr => rr.abort());
  return { ctx, page };
};
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();

/* someone scans Ola's code */
const OLA = (await call('evMyRef', ['ola', '1234'])).ref;
let { ctx, page: pg } = await open();
await pg.goto(BASE + '/go.html?r=' + OLA, { waitUntil: 'load' }); await pg.waitForSelector('#goLinks', { timeout: 10000 });
if (process.env.EV_SHOTS) await pg.screenshot({ path: process.env.EV_SHOTS + '/page.png', fullPage: true });
ok('go.html: the title, “Shared by Ola”, Community Night with its day and the place, and the two links', /come and see/.test(await txt(pg, '#title')) && /Shared by Ola/.test(await txt(pg, '#from')) && /Community Night/.test(await txt(pg, '#goCn')) && /The big hall/.test(await txt(pg, '#goCn')) && (await pg.$$('#goLinks a.lk')).length === 2 && await pg.$eval('#goLinks a.lk', a => a.href) === 'https://t.me/example_cn');
ok('… Khmer first: the place and the night in Khmer', /សាលធំ/.test(await txt(pg, '#goCn')) && /យប់សហគមន៍/.test(await txt(pg, '#goCn')));
ok('… the scan is counted', mem.evScans.refs[OLA] && mem.evScans.refs[OLA].n === 1);
await pg.reload({ waitUntil: 'load' }); await pg.waitForSelector('#goLinks');
ok('… opened again on the same phone the same day: not counted twice', mem.evScans.refs[OLA].n === 1);
ok('… fits a phone', await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
await ctx.close();
({ ctx, page: pg } = await open());
await pg.goto(BASE + '/go.html?r=' + OLA + '&look=1', { waitUntil: 'load' }); await pg.waitForSelector('#goLinks');
ok('“See what they see” (look=1) counts nothing', mem.evScans.refs[OLA].n === 1);
await ctx.close();

/* a staff member: ☰, the quick app, the sheet */
({ ctx, page: pg } = await open({ 'gp-staff': JSON.stringify({ user: 'cora', pin: '1234' }) }));
await pg.goto(BASE + '/teams.html', { waitUntil: 'load' }); await pg.waitForSelector('nav.bottom button', { timeout: 15000 }); await pg.waitForTimeout(500);
ok('My Home’s dock has Invite for everyone', !!(await pg.$('.qaItem [data-qa="evqr"], [data-qago="evqr"], [data-qa="evqr"]')), await pg.$$eval('[data-qa],[data-qago]', b => b.map(x => x.getAttribute('data-qa') || x.getAttribute('data-qago')).join()));
await pg.click('#menuBtn'); await pg.waitForSelector('.drawer');
ok('… and ☰ has Invite QR', !!(await pg.$('.drawer [data-menu-item="evqr"]')));
await pg.$eval('.drawer [data-menu-item="evqr"]', (b) => b.click()); await pg.waitForSelector('#evSheet svg.gpQr', { timeout: 10000 });
if (process.env.EV_SHOTS) await pg.screenshot({ path: process.env.EV_SHOTS + '/sheet.png' });
ok('tapping it: her QR code, how many scans, share and copy, and “See what they see”', /scan of your code/.test(await txt(pg, '#evStats')) && !!(await pg.$('#evShare')) && !!(await pg.$('#evCopy')) && /look=1/.test(await pg.$eval('#evLook', a => a.href)) && (await pg.$eval('#evUrl', e => e.textContent)).indexOf('go.html?r=' + CORA) > -1);
await pg.click('#evClose'); await pg.waitForTimeout(150);
ok('… ✕ closes it', !(await pg.$('#evSheet')));
await ctx.close();

/* a team member's Home */
({ ctx, page: pg } = await open({ 'gp-team': JSON.stringify({ user: 'mia@gmail.com', pin: '1234' }) }));
await pg.goto(BASE + '/teams.html?teamapp=1', { waitUntil: 'load' }); await pg.waitForSelector('#teamHero', { timeout: 15000 });
ok('a team’s Home has Invite among its quick apps', !!(await pg.$('#teamInviteGo')));
await pg.click('#teamInviteGo'); await pg.waitForSelector('#evSheet svg.gpQr', { timeout: 10000 });
ok('… her code, with the team’s scans', /for your whole team/.test(await txt(pg, '#evStats')) && (await pg.$eval('#evUrl', e => e.textContent)).indexOf(MIAREF) > -1);
await ctx.close();

/* the editor, with the phone beside it */
({ ctx, page: pg } = await open({ 'gp-staff': JSON.stringify({ user: 'uriah', pin: '1234' }) }));
await pg.setViewportSize({ width: 1200, height: 900 });
await pg.goto(BASE + '/teams.html', { waitUntil: 'load' }); await pg.waitForSelector('nav.bottom button', { timeout: 15000 });
await pg.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); });
ok('Admin → Messages & settings has the Invite QR page', !!(await pg.$('[data-adminsub="evpage"]')));
await pg.click('[data-adminsub="evpage"]'); await pg.waitForSelector('#evForm [data-evf="title.en"]', { timeout: 10000 });
const frame = () => pg.frame({ url: /go\.html\?preview=1/ });
await pg.waitForFunction(() => { const f = document.getElementById('evPrev'); return f && f.contentDocument && /come and see/.test(f.contentDocument.body.innerText); }, null, { timeout: 10000 });
ok('the phone beside the form shows the page as it is', /come and see/.test(await frame().innerText('#title')));
await pg.fill('#evForm [data-evf="title.en"]', 'Welcome to YWAM Siem Reap'); await pg.waitForTimeout(250);
ok('… typing changes the phone at once, before saving', /Welcome to YWAM Siem Reap/.test(await frame().innerText('#title')) && mem.evPage.siemreap.title.en !== 'Welcome to YWAM Siem Reap');
ok('… a link with no address shows greyed there, saying it won’t show', /won’t show/.test(await frame().innerText('#goLinks')));
await pg.click('#evAddLink'); await pg.waitForTimeout(200);
const n = (await pg.$$('[data-evlink]')).length;
await pg.selectOption('[data-evl="' + (n - 1) + '|kind"]', 'facebook'); await pg.fill('[data-evl="' + (n - 1) + '|en"]', 'Facebook'); await pg.fill('[data-evl="' + (n - 1) + '|url"]', 'facebook.com/example');
await pg.click('#evSave'); await pg.waitForTimeout(600);
ok('Save: the page is saved, the new link with it', mem.evPage.siemreap.title.en === 'Welcome to YWAM Siem Reap' && mem.evPage.siemreap.links.some(l => l.kind === 'facebook' && l.url === 'https://facebook.com/example') && mem.evPage.siemreap.byName === 'Uriah Admin');
ok('… and the Facebook link shows Facebook’s logo on the page', !!(await frame().$('.lk.k-facebook svg.logo')));
ok('the scans under it: teams and staff', /Grace Church/.test(await txt(pg, '#evTeams')) && /Cora Cafe/.test(await txt(pg, '#evPeople')));
if (process.env.EV_SHOTS) await pg.screenshot({ path: process.env.EV_SHOTS + '/admin.png', fullPage: true });
await ctx.close();

/* the Evangelism ministry's tool */
({ ctx, page: pg } = await open({ 'gp-staff': JSON.stringify({ user: 'evan', pin: '1234' }) }));
await pg.goto(BASE + '/teams.html', { waitUntil: 'load' }); await pg.waitForSelector('nav.bottom button', { timeout: 15000 });
ok('Evangelism is Community Service’s now, and has the Invite page among its tools', await pg.evaluate(() => mmTabsFor_({ dept: 'Community Service', min: 'Evangelism' }).some(x => x[0] === 'evpage') && mmTabsFor_({ dept: 'Community Service', min: 'Outreach Teams' }).some(x => x[0] === 'evpage') && !mmTabsFor_({ dept: 'Community Service', min: 'Cafe' }).some(x => x[0] === 'evpage') && S.me.dept === 'Community Service'));
await ctx.close();

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
