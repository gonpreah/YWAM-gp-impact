/* The Cafe's events, planned ahead, and who will join (teams/50-cafeev.js; api.js cafeEventPlan / cafeEventRsvp / cafeEventsGet, Dec 2026,
   Andrew: "when the cafe is hosting an event, it will show up in the teams gp app … and whether or not they will join. and same goes for
   the app for the staff"), against the real api.js: only the cafe team plans; every staff member on the campus and everyone on a team here
   answers I'll join / Not this time (a tap again takes it back); counts for all, names for the cafe team only; the events of the next 30
   days in both boots; the pages: My Home's card, the Cafe's planner, the team's Home. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('cafe-events');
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
mem.staff = [
  mk({ id: 'st_c', name: 'Cora Cafe', username: 'cora', dept: 'Community Service', ministry: 'Cafe' }),
  mk({ id: 'st_b', name: 'Ben Base', username: 'ben', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'st_p', name: 'Pich Poipet', username: 'pich', campus: 'poipet', dept: 'Skills Training', ministry: 'Culinary' }),
  { id: 'ap_1', kind: 'applicant', name: 'Lena Leader', username: 'lena', email: 'lena@example.org', campus: 'siemreap', active: true, applicant: { type: 'team', school: '', candidateId: 'cand_1' }, pinSalt: 'ap_1', pinHash: H('2468', 'ap_1') }
];
mem.teamTrips = [{ id: 'ta_cand_1', candidateId: 'cand_1', campus: 'siemreap', name: 'Harbour Church', org: 'Harbour Church', from: day(-2), to: day(10), size: 8, status: 'active', metrics: {}, reached: {} }];
mem.candidates = [{ id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Harbour Church', email: 'lena@example.org', staffId: 'ap_1', stage: 'arrived',
  portal: { submittedAt: '2026-09-01T00:00:00Z', form: { answers: { teamName: 'Harbour Church', leaderName: 'Lena Leader', size: 8, itinerary: [{ base: true, place: 'Siem Reap', from: day(-2), to: day(10) }] } }, visa: { flightsConfirmed: true } } }];

async function call(fn, args) { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; }
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); } }

console.log('=== planning ===');
ok('only the cafe team plans', (await call('cafeEventPlan', ['ben', '1234', '', { date: day(3), from: '18:30', kind: 'game', name: 'Game night' }])).err === 'not_authorized');
let r = await call('cafeEventPlan', ['cora', '1234', '', { date: day(3), from: '18:30', to: '20:30', kind: 'game', name: '  Game night  ', note: 'Bring a friend' }]);
ok('the cafe plans a game night', r.ok && r.events.length === 1 && r.events[0].name === 'Game night' && r.events[0].kind === 'game' && r.events[0].to === '20:30');
const EV = r.events[0].id;
ok('a name, a day from today and a sensible time are needed', (await call('cafeEventPlan', ['cora', '1234', '', { date: day(3), from: '18:30', name: ' ' }])).err === 'no_name' &&
  (await call('cafeEventPlan', ['cora', '1234', '', { date: day(-1), from: '18:30', name: 'X' }])).err === 'bad_date' &&
  (await call('cafeEventPlan', ['cora', '1234', '', { date: day(3), from: '20:00', to: '19:00', name: 'X' }])).err === 'bad_time');
await call('cafeEventPlan', ['cora', '1234', '', { date: day(40), from: '18:30', name: 'Far off' }]);

console.log('=== answers ===');
r = await call('cafeEventRsvp', ['ben', '1234', EV, true]);
ok('a staff member says they’ll join', r.ok && r.events[0].yes === 1 && r.events[0].mine === true && !r.events[0].who);
ok('… staff see the events of the next 30 days only', r.events.length === 1);
r = await call('teamCall', ['lena', '2468', 'cafeEventRsvp', [EV, false]]);
ok('someone on a team answers from their app (not this time)', r.ok && r.cafeEvents[0].no === 1 && r.cafeEvents[0].mine === false);
r = await call('teamCall', ['lena', '2468', 'cafeEventRsvp', [EV, true]]);
ok('… changes it to yes', r.cafeEvents[0].yes === 2 && r.cafeEvents[0].no === 0);
r = await call('cafeEventsGet', ['cora', '1234']);
ok('the cafe sees who, with their team', r.events[0].who.length === 2 && r.events[0].who.some(w => w.name === 'Lena Leader' && w.team === 'Harbour Church' && w.yes) && r.events[0].who.some(w => w.name === 'Ben Base'));
r = await call('cafeEventRsvp', ['ben', '1234', EV, null]);
ok('a tap again takes the answer back', r.events[0].yes === 1 && r.events[0].mine === null);
ok('another campus doesn’t see it', ((await call('cafeEventsGet', ['pich', '1234'])).events || []).length === 0);
const boot = await call('getMyBoot', ['ben', '1234']);
ok('the staff boot carries them', boot.cafeEvents && boot.cafeEvents.events.length === 1 && boot.cafeEvents.can === false);
const tb = await call('teamCall', ['lena', '2468', 'getMyBoot', []]);
ok('the team’s boot carries them, with their own answer', Array.isArray(tb.cafeEvents) && tb.cafeEvents[0].mine === true && !tb.cafeEvents[0].who);

console.log('=== the pages ===');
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
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
async function open(key, val, url) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**fonts.g**', r2 => r2.abort());
  await page.addInitScript(a => { localStorage.setItem(a.k, JSON.stringify(a.v)); localStorage.setItem('gp-ask-test', '1'); }, { k: key, v: val });
  await page.goto(BASE + (url || '/teams.html'), { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page };
}
let { ctx, page } = await open('gp-staff', { user: 'ben', pin: '1234' });
await page.waitForSelector('#cevHome', { timeout: 10000 });
ok('My Home shows the cafe’s game night with how many are joining', /Game night/.test(await txt(page, '#cevHome')) && /1 person is joining/.test(await txt(page, '#cevHome')));
await page.click(`[data-cevrsvp="${EV}|1"]`); await page.waitForTimeout(700);
ok('tapping I’ll join answers yes', mem['cafeEvents:siemreap'].events.find(e => e.id === EV).rsvp['s:st_b'].yes === true && /2 people are joining/.test(await txt(page, '#cevHome')));
await ctx.close();
({ ctx, page } = await open('gp-staff', { user: 'cora', pin: '1234' }));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Cafe'; S.mmTab = 'cafedash'; S.cafeTab = 'cafedash'; render(); });
await page.waitForSelector('#cevPlan', { timeout: 10000 });
ok('the Cafe’s Dashboard lists its events with who answered', /Game night/.test(await txt(page, '#cevPlan')) && /Lena Leader/.test(await page.$eval(`#cevWho_${EV}`, d => d.textContent)) && /Harbour Church/.test(await page.$eval(`#cevWho_${EV}`, d => d.textContent)));
await page.click('#cevNew'); await page.fill('#cevName', 'Open mic'); await page.click('[data-cevkind="music"]');
ok('typing is kept when the kind is picked', (await page.inputValue('#cevName')) === 'Open mic');
ok('the form asks who leads it, who helps and which ministry we partner with', !!(await page.$('#cevLead')) && !!(await page.$('#cevHelpers')) && !!(await page.$('#cevPartner')));
const helpId = await page.$eval('[data-cevhelp]', b => b.getAttribute('data-cevhelp')); await page.click(`[data-cevhelp="${helpId}"]`); await page.waitForTimeout(150);
ok('typing is kept when a helper is ticked', (await page.inputValue('#cevName')) === 'Open mic' && await page.$eval(`[data-cevhelp="${helpId}"]`, b => b.classList.contains('on')));
await page.fill('#cevPartner', 'Evangelism');
await page.fill('#cevDate', day(5)); await page.fill('#cevFrom', '19:00'); await page.fill('#cevTo', '21:00'); await page.click('#cevSave'); await page.waitForTimeout(800);
ok('a new event planned from the page, with who leads it, its helpers and the partner ministry', mem['cafeEvents:siemreap'].events.some(e => e.name === 'Open mic' && e.kind === 'music' && e.date === day(5) && e.lead && (e.helpers || []).includes(helpId) && e.partner === 'Evangelism'), JSON.stringify(mem['cafeEvents:siemreap'].events.slice(-1)));
await ctx.close();
({ ctx, page } = await open('gp-team', { user: 'lena', pin: '2468' }, '/teams.html?teamapp=1'));
await page.waitForSelector('#cevHome', { timeout: 10000 });
ok('the team’s Home shows the cafe’s events, their answer marked', /Game night/.test(await txt(page, '#cevHome')) && /Open mic/.test(await txt(page, '#cevHome')) && await page.$eval(`[data-cevrsvp="${EV}|1"]`, b => b.classList.contains('on')));
const om = mem['cafeEvents:siemreap'].events.find(e => e.name === 'Open mic').id;
await page.click(`[data-cevrsvp="${om}|1"]`); await page.waitForTimeout(700);
ok('… and they answer from there', mem['cafeEvents:siemreap'].events.find(e => e.id === om).rsvp['t:ap_1'].yes === true && mem['cafeEvents:siemreap'].events.find(e => e.id === om).rsvp['t:ap_1'].team === 'Harbour Church');
await ctx.close();
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
