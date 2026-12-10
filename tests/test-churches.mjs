/* ⛪ Churches we go to (teams/51-churches.js; api.js churchesGet / churchSave / churchMe, Dec 2026, Andrew: "the churches that we are
   currently attending and serving at … link in the location of churches … the people of our staff that go to those churches, so that we
   can help arrange it for the teams"), against the real api.js: only Outreach Teams, Evangelism and admins write; anyone on the campus's
   staff reads and says "I go here"; a map link must be https; a team's app gets the churches not hidden, with no contact line and our
   staff by first name; the pages: the Outreach Teams tool and the team's ☰ → Churches. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('churches');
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
  mk({ id: 'st_o', name: 'Olivia Outreach', username: 'olivia', dept: 'Community Service', ministry: 'Outreach Teams' }),
  mk({ id: 'st_e', name: 'Evan Evangelist', username: 'evan', dept: 'Community Service', ministry: 'Evangelism' }),
  mk({ id: 'st_b', name: 'Ben Base', username: 'ben', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'st_s', name: 'Sokha Sun', username: 'sokha', dept: 'Youth Education', ministry: 'Sports' }),
  mk({ id: 'st_p', name: 'Pich Poipet', username: 'pich', campus: 'poipet', dept: 'Skills Training', ministry: 'Culinary' }),
  { id: 'ap_1', kind: 'applicant', name: 'Lena Leader', username: 'lena', email: 'lena@example.org', campus: 'siemreap', active: true, applicant: { type: 'team', school: '', candidateId: 'cand_1' }, pinSalt: 'ap_1', pinHash: H('2468', 'ap_1') }
];
mem.teamTrips = [{ id: 'ta_cand_1', candidateId: 'cand_1', campus: 'siemreap', name: 'Harbour Church', org: 'Harbour Church', from: day(-2), to: day(10), size: 8, status: 'active', metrics: {}, reached: {} }];
mem.candidates = [{ id: 'cand_1', type: 'team', campus: 'siemreap', name: 'Harbour Church', email: 'lena@example.org', staffId: 'ap_1', stage: 'arrived',
  portal: { submittedAt: '2026-09-01T00:00:00Z', form: { answers: { teamName: 'Harbour Church', leaderName: 'Lena Leader', size: 8, itinerary: [{ base: true, place: 'Siem Reap', from: day(-2), to: day(10) }] } }, visa: { flightsConfirmed: true } } }];

async function call(fn, args) { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return (await r.json().catch(() => null)) || {}; }
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); } }

console.log('=== the list ===');
ok('someone outside Outreach Teams and Evangelism can’t add one', (await call('churchSave', ['ben', '1234', '', '', { name: 'X' }])).err === 'not_authorized');
let r = await call('churchSave', ['olivia', '1234', '', '', { name: '  Grace Church  ', place: 'Sala Kamreuk', map: 'maps.app.goo.gl/abc123', times: 'Sunday 9:00 AM', lang: 'both', note: 'English translation', contact: 'Pastor Dara · 012 000 000', people: ['st_s', 'st_p', 'nobody'] }]);
ok('Outreach Teams adds a church', r.ok && r.canEdit && r.list.length === 1 && r.list[0].name === 'Grace Church' && r.list[0].lang === 'both');
const G = r.list[0].id;
ok('… a map link without https gets it; staff not on the campus are left out', r.list[0].map === 'https://maps.app.goo.gl/abc123' && JSON.stringify(r.list[0].people) === '["st_s"]', JSON.stringify(r.list[0]));
ok('a map link that isn’t a web address is dropped, a name is needed', (await call('churchSave', ['evan', '1234', '', '', { name: 'Hope', map: 'javascript:alert(1)' }])).list.find(c => c.name === 'Hope').map === '' &&
  (await call('churchSave', ['olivia', '1234', '', '', { name: ' ' }])).err === 'no_name');
const HOPE = (await call('churchesGet', ['ben', '1234'])).list.find(c => c.name === 'Hope').id;
ok('Evangelism can add and hide one too', (await call('churchSave', ['evan', '1234', '', HOPE, { name: 'Hope Church', off: true }])).list.find(c => c.id === HOPE).off === true);
r = await call('churchesGet', ['ben', '1234']);
ok('anyone on the campus’s staff reads it, without the right to change it', r.ok && r.list.length === 2 && r.canEdit === false && r.list.find(c => c.id === G).contact === 'Pastor Dara · 012 000 000');
ok('another campus has its own list', ((await call('churchesGet', ['pich', '1234'])).list || []).length === 0);
r = await call('churchMe', ['ben', '1234', '', G, true]);
ok('“I go here” adds yourself', r.ok && r.list.find(c => c.id === G).people.indexOf('st_b') > -1);
r = await call('churchMe', ['ben', '1234', '', G, false]);
ok('… and takes yourself off', r.list.find(c => c.id === G).people.indexOf('st_b') === -1 && r.list.find(c => c.id === G).people.indexOf('st_s') > -1);
ok('an applicant can’t read it', !(await call('churchesGet', ['lena', '2468'])).ok);

console.log('=== the team ===');
const tb = await call('teamCall', ['lena', '2468', 'getMyBoot', []]);
ok('the team’s app gets the churches not hidden, first names, no contact', Array.isArray(tb.churches) && tb.churches.length === 1 && tb.churches[0].name === 'Grace Church' &&
  JSON.stringify(tb.churches[0].people) === '["Sokha"]' && !('contact' in tb.churches[0]) && tb.churches[0].map === 'https://maps.app.goo.gl/abc123', JSON.stringify(tb.churches));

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
let { ctx, page } = await open('gp-staff', { user: 'olivia', pin: '1234' });
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'orchurch'; render(); });
await page.waitForSelector('#chList', { timeout: 10000 });
ok('Outreach Teams’ tool lists the churches: place, map link, times, language, our staff, the contact',
  /Grace Church/.test(await txt(page, '#chList')) && /Sokha Sun/.test(await txt(page, `[data-chpeople="${G}"]`)) && /Pastor Dara/.test(await txt(page, '#chList')) &&
  await page.$eval(`[data-chmap="${G}"]`, a => a.href === 'https://maps.app.goo.gl/abc123' && a.target === '_blank') && /Hidden from teams/.test(await txt(page, `[data-church="${HOPE}"]`)));
await page.click('#chAdd'); await page.fill('#chName', 'River Church'); await page.fill('#chPlace', 'By the river');
await page.click('[data-chlang="km"]');
ok('typing is kept when the language is picked', (await page.inputValue('#chName')) === 'River Church' && await page.$eval('[data-chlang="km"]', b => b.classList.contains('on')));
await page.fill('[data-ppickq="ch"]', 'Ben'); await page.waitForTimeout(150);
await page.click('[data-ppickit="ch|st_b"]'); await page.waitForTimeout(200);
ok('… and when someone of our staff is added', (await page.inputValue('#chName')) === 'River Church' && /Ben Base/.test(await txt(page, '#chForm')));
await page.click('#chSave'); await page.waitForTimeout(800);
const RIV = (mem['churches:siemreap'].list || []).find(c => c.name === 'River Church');
ok('a new church saved from the page, with no map link: Open in Maps searches its name and place', RIV && RIV.lang === 'km' && RIV.people.join() === 'st_b' &&
  await page.$eval(`[data-chmap="${RIV.id}"]`, a => /google\.com\/maps\/search/.test(a.href) && /River/.test(decodeURIComponent(a.href))));
await page.click(`[data-chme="${RIV.id}"]`); await page.waitForTimeout(700);
ok('“I go here” from the page', (mem['churches:siemreap'].list.find(c => c.id === RIV.id).people || []).indexOf('st_o') > -1 && await page.$eval(`[data-chme="${RIV.id}"]`, b => b.getAttribute('aria-pressed') === 'true'));
await ctx.close();
({ ctx, page } = await open('gp-team', { user: 'lena', pin: '2468' }, '/teams.html?teamapp=1'));
await page.waitForSelector('#teamChurchGo', { timeout: 10000 });
await page.click('#teamChurchGo'); await page.waitForSelector('#tChurch');
ok('the team’s Churches page: the churches, where, the map, our staff by first name — no contact, nothing hidden',
  /Grace Church/.test(await txt(page, '#tChurch')) && /River Church/.test(await txt(page, '#tChurch')) && !/Hope Church/.test(await txt(page, '#tChurch')) &&
  /Sokha/.test(await txt(page, '#tChurch')) && !/Pastor Dara/.test(await txt(page, '#tChurch')) && !!(await page.$(`[data-chmap="${G}"]`)));
await ctx.close();
ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
