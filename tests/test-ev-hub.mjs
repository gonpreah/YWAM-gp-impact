/* Evangelism's My Ministry, built round the EV leader (teams/49-evhub.js; api.js orAuth_ / outreachCoord, Dec 2026, Andrew), against
   the real api.js: Evangelism shares Outreach Teams' schedule (edits it too; nobody else does); each visit can be marked asked → yes /
   can't, and its transport needed → booked (with a note) / not needed, beside the schedule — never a change to publish, kept when the
   schedule is saved again; a booked ride reaches the team's portal. The page: This week · Team schedule · Local outreach on top; the
   role, the teams here and coming, this week's visits, the ministries to ask (with the message), the transport to book; the EV
   leader's job description says it. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('ev-hub');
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
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
const day = (n) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const D1 = day(1), D3 = day(3);
mem.staff = [
  mk({ id: 'st_e', name: 'Eva Evangel', username: 'eva', dept: 'Community Service', ministry: 'Evangelism', leads: ['Community Service|Evangelism'] }),
  mk({ id: 'st_o', name: 'Otto Teams', username: 'otto', dept: 'Community Service', ministry: 'Outreach Teams' }),
  mk({ id: 'st_c', name: 'Cora Cafe', username: 'cora', dept: 'Community Service', ministry: 'Cafe' }),
  { id: 'ap_1', kind: 'applicant', name: 'Lena Leader', username: 'lena', email: 'lena@example.org', campus: 'siemreap', active: true, applicant: { type: 'team', school: '', candidateId: 'cand_1' }, pinSalt: 'ap_1', pinHash: H('2468', 'ap_1') }
];
mem.teamTrips = [{ id: 'ta_cand_1', candidateId: 'cand_1', campus: 'siemreap', name: 'Harbour Church', org: 'Harbour Church', country: 'United States', from: day(-2), to: day(10), size: 8, status: 'active', metrics: {}, reached: {} }];
mem.candidates = [{ id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Harbour Church', email: 'lena@example.org', staffId: 'ap_1', stage: 'arrived', messenger: 'whatsapp',
  portal: { submittedAt: '2026-09-01T00:00:00Z', form: { answers: { teamName: 'Harbour Church', size: 8, itinerary: [{ base: true, place: 'Siem Reap', from: day(-2), to: day(10) }] } }, visa: { flightsConfirmed: true } } }];
const ITEMS = [{ id: 'v_ltn', min: 'Community Service|LTN', date: D1, from: '08:00', to: '11:00', freq: 'none' },
  { id: 'v_sport', min: 'Youth Education|Sports', date: D3, from: '15:00', to: '17:00', freq: 'none' }];
mem['outreach:siemreap'] = { mins: {}, scheds: { ta_cand_1: { items: ITEMS, groups: [], note: '', pub: { items: ITEMS, groups: [], note: '', at: '2026-12-01T00:00:00Z' }, changed: false } } };

async function call(fn, args) { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; }
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); } }

console.log('=== the shared schedule ===');
let r = await call('outreachBoard', ['eva', '1234', 'siemreap']);
ok('Evangelism sees the teams’ schedule and may change it', r.ok && r.canEdit === true && !!r.scheds.ta_cand_1);
ok('… Outreach Teams too', (await call('outreachBoard', ['otto', '1234', 'siemreap'])).canEdit === true);
ok('… the Cafe reads it, doesn’t change it', (await call('outreachBoard', ['cora', '1234', 'siemreap'])).canEdit === false && (await call('outreachCoord', ['cora', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ask: 'asked' }])).err === 'not_authorized');
r = await call('outreachSaveSched', ['eva', '1234', 'siemreap', 'ta_cand_1', { items: ITEMS.concat([{ min: 'Youth Education|Sports', date: day(4), from: '15:00', to: '16:00' }]), note: '' }, 'save']);
ok('the EV leader adds a visit to a team’s schedule', r.ok && r.scheds.ta_cand_1.items.length === 3);

console.log('=== asked, and transport ===');
r = await call('outreachCoord', ['eva', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ask: 'asked' }]);
ok('a visit marked asked, with who', r.ok && r.scheds.ta_cand_1.coord.v_ltn.ask === 'asked' && r.scheds.ta_cand_1.coord.v_ltn.askBy === 'Eva Evangel');
r = await call('outreachCoord', ['otto', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ask: 'yes' }]);
ok('… then yes (the coordinator can mark it too)', r.scheds.ta_cand_1.coord.v_ltn.ask === 'yes');
ok('a mark is never a change to publish', r.scheds.ta_cand_1.changed === true && JSON.stringify(mem['outreach:siemreap'].scheds.ta_cand_1.pub.items) === JSON.stringify(ITEMS));
ok('nonsense is refused', (await call('outreachCoord', ['eva', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ask: 'maybe' }])).err === 'bad_ask' &&
  (await call('outreachCoord', ['eva', '1234', 'siemreap', 'ta_cand_1', 'nope', { ride: 'need' }])).err === 'not_found');
r = await call('outreachCoord', ['eva', '1234', 'siemreap', 'ta_cand_1', 'v_ltn', { ride: 'booked', rideNote: '  Tuk-tuk with Sokha, pickup 7:30  ' }]);
ok('transport booked with a note', r.scheds.ta_cand_1.coord.v_ltn.ride === 'booked' && r.scheds.ta_cand_1.coord.v_ltn.rideNote === 'Tuk-tuk with Sokha, pickup 7:30');
const vis = (mem.candidates[0].portal.outreach || {}).visits || [];
ok('… and the team sees it on its schedule', vis.some(v => v.id === 'v_ltn' && v.ride === 'Tuk-tuk with Sokha, pickup 7:30') && !vis.some(v => v.id === 'v_sport' && v.ride), JSON.stringify(vis.map(v => [v.id, v.ride])));
r = await call('outreachSaveSched', ['otto', '1234', 'siemreap', 'ta_cand_1', { items: r.scheds.ta_cand_1.items, note: 'x' }, 'save']);
ok('saving the schedule again keeps the marks', r.scheds.ta_cand_1.coord.v_ltn.ask === 'yes' && r.scheds.ta_cand_1.coord.v_ltn.ride === 'booked');
await call('outreachSaveSched', ['otto', '1234', 'siemreap', 'ta_cand_1', { items: ITEMS, note: '' }, 'save']);

console.log('=== the page ===');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) { let b = ''; for await (const c of req) b += c;
    const rr = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(rr.status || 200, { 'Content-Type': 'application/json' }); res.end(await rr.text()); return; }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(r2 => srv.listen(0, r2));
const BASE = 'http://127.0.0.1:' + srv.address().port;
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, small) {
  const ctx = await browser.newContext(small ? { viewport: { width: 320, height: 720 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(user + ' ' + e.message));
  await page.route('**fonts.g**', r2 => r2.abort());
  await page.addInitScript(u => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); }, user);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(300);
  await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Evangelism'; S.mmTab = ''; render(); window.scrollTo(0, 0); });
  await page.waitForSelector('#evHub', { timeout: 10000 }); await page.waitForTimeout(300);
  return { ctx, page };
}
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
let { ctx, page } = await open('eva');
const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.textContent.trim()));
ok('the tabs: This week, Team schedule, Local outreach, Our tools, Our plan', /^This week$/.test(tabs[0]) && tabs[1] === 'Team schedule' && tabs[2] === 'Local outreach' && tabs.length >= 4, tabs.join(' | '));
ok('the role is said, with its job description a tap away', /bridge between our teams and the ministries/.test(await txt(page, '#evRole')) && !!(await page.$('#evJob')));
ok('the team here is listed', /Harbour Church/.test(await txt(page, '#evTeams')) && /Here now/.test(await txt(page, '#evTeams')));
ok('this week’s visits, day by day, with what is asked and booked', (await page.$$('[data-evvisit]')).length === 2 && /They said yes/.test(await txt(page, '[data-evvisit^="ta_cand_1|v_ltn"]')) && /Booked/.test(await txt(page, '[data-evvisit^="ta_cand_1|v_ltn"]')));
ok('the ministries to ask: Sports not yet, LTN (a yes) not listed', /Sports/.test(await txt(page, '#evAsk')) && !(await page.$('[data-evask="Community Service|LTN"]')));
await page.click('[data-evaskset="ta_cand_1|v_sport|yes"]'); await page.waitForTimeout(700);
ok('a tap marks Sports’ visit a yes, and it leaves the list', mem['outreach:siemreap'].scheds.ta_cand_1.coord.v_sport.ask === 'yes' && !(await page.$('[data-evask="Youth Education|Sports"]')));
ok('transport: the LTN visit (outside) is booked, folded under Booked', /1 booked/.test(await txt(page, '#evRide')) && /Nothing to book/.test(await txt(page, '#evRide')));
await page.evaluate(() => { S.or.data.scheds.ta_cand_1.coord.v_ltn.ride = 'need'; render(); });
await page.click('[data-evrideopen="ta_cand_1|v_ltn"]'); await page.fill('#evRideNote', 'Van with Dara, 7:15'); await page.click('#evRideSave'); await page.waitForTimeout(700);
ok('booking a ride with a note from the page', mem['outreach:siemreap'].scheds.ta_cand_1.coord.v_ltn.rideNote === 'Van with Dara, 7:15');
await page.click('[data-mmtab="orsched"]'); await page.waitForTimeout(800);
ok('Team schedule is the shared schedule, editable', !!(await page.$('#orSched')) && /Harbour Church/.test(await txt(page, '#orSched')));
await page.evaluate(() => { S.mmTab = 'evhub'; render(); }); await page.waitForSelector('#evHub');
await page.click('#evRole summary'); await page.click('#evJob'); await page.waitForTimeout(500);
ok('the EV leader’s job description says it: the bridge, and transport', /bridge between the inside and outside ministries/.test(await page.innerText('body')) && /Book transport for teams/.test(await page.innerText('body')));
await ctx.close();
({ ctx, page } = await open('eva', true));
ok('fits 320px', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1);
await ctx.close();
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
