/* Campus Leadership → Mentors (Dec 2026, Andrew): who mentors whom on the campus, set or changed by leadership. Names are made up. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = req.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(PUBLIC, p);
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(0, r));
const BASE = 'http://localhost:' + server.address().port;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const base = { campus: 'siemreap', photo: '', isAdmin: false, leads: [], active: true, google: true, mentorId: '', mentorStatus: '' };
const ME = { ...base, id: 'st_cd', name: 'Cora Director', username: 'cora', dept: 'Campus Leadership', ministry: 'Campus Director', cdKind: 'international', role: 'Director', staffType: 'campus' };
const people = [ME,
  { ...base, id: 'st_m', name: 'Mona Mentor', dept: 'Youth Education', ministry: 'YDC' },
  { ...base, id: 'st_a', name: 'Arun Cafe', dept: 'Community Service', ministry: 'Cafe', mentorId: 'st_m', mentorStatus: 'approved' },
  { ...base, id: 'st_b', name: 'Bopha Wait', dept: 'Community Service', ministry: 'Cafe', mentorId: 'st_m', mentorStatus: 'pending' },
  { ...base, id: 'st_c', name: 'Chea None', dept: 'Skills Training', ministry: 'Culinary' },
  { ...base, id: 'st_p', name: 'Pich Poipet', campus: 'poipet', dept: 'Youth Education', ministry: 'YDC' },
];
const sets = [];
const browser = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
await ctx.route('**/.netlify/functions/api', r => {
  const b = JSON.parse(r.request().postData() || '{}'); let out = { ok: true };
  const pub = p => ({ id: p.id, name: p.name, photo: '', dept: p.dept, ministry: p.ministry, campus: p.campus, staffType: '', mentorId: p.mentorId, mentorStatus: p.mentorStatus });
  if (b.fn === 'getMyBoot') out = { ok: true, staff: ME, profile: {}, roster: people, logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [], ministry: null, personal: { ok: true, entries: {} },
    trips: { ok: true, trips: [], totals: {}, reasons: { work: [], personal: [] }, hasMentor: false }, tripRequests: [], base: { leader: false, entries: {}, okrs: [], survey: [], metricOverrides: [] } };
  else if (b.fn === 'getData') out = { entries: {}, okrs: [], survey: [] };
  else if (b.fn === 'leadMentors') out = { ok: true, campus: 'siemreap', people: people.filter(p => p.campus === 'siemreap').map(pub), everyone: people.map(p => ({ id: p.id, name: p.name, dept: p.dept, ministry: p.ministry, campus: p.campus })) };
  else if (b.fn === 'leadSetMentor') { sets.push(b.args.slice(2).join('|')); const p = people.find(x => x.id === b.args[2]); p.mentorId = b.args[3]; p.mentorStatus = b.args[3] ? (b.args[4] ? 'approved' : 'pending') : ''; out = { ok: true, person: pub(p) }; }
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
});
await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'cora', pin: '1234' })); localStorage.setItem('gp-ask-test', '1'); });
await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
await page.waitForSelector('.hero', { timeout: 15000 });
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Campus Leadership'; S.mmBrowseMinistry = ''; render(); });
await page.waitForTimeout(600);
ok('Campus Leadership has a Mentors tab', !!(await page.$('[data-lwtab="mentors"]')));
await page.click('[data-lwtab="mentors"]'); await page.waitForTimeout(800);
ok('… it lists the campus: with a mentor, waiting, no mentor yet', !!(await page.$('#lmenPage')) && /2 \/ 5/.test(await page.textContent('#lmenPage .mmGrid')), await page.textContent('#lmenPage .mmGrid'));
ok('… each mentor with their people, a waiting one marked', !!(await page.$('[data-lmenmentor="st_m"] [data-lmenrow="st_a"]')) && /Waiting/.test(await page.textContent('[data-lmenmentor="st_m"] [data-lmenrow="st_b"]')));
ok('… those with no mentor yet first', !!(await page.$('#lmenNone [data-lmenrow="st_c"]')) && !(await page.$('[data-lmenrow="st_p"]')));
await page.click('[data-lmenp="st_c"]'); await page.waitForTimeout(300);
ok('a tap opens their mentor in place', !!(await page.$('#lmenEdit [data-ppickq="lmen"]')));
await page.click('#lmenEdit [data-ppickq="lmen"]'); await page.fill('#lmenEdit [data-ppickq="lmen"]', 'Mona'); await page.waitForTimeout(200);
await page.click('[data-ppickit="lmen|st_m"]'); await page.waitForTimeout(300);
await page.click('#lmenSave'); await page.waitForTimeout(500);
ok('… pick, Save: set through leadSetMentor, approved', sets[0] === 'st_c|st_m|true', sets.join(','));
ok('… and they move under their mentor', !!(await page.$('[data-lmenmentor="st_m"] [data-lmenrow="st_c"]')) && !(await page.$('#lmenNone [data-lmenrow="st_c"]')));
await page.click('[data-lmenfilter="wait"]'); await page.waitForTimeout(300);
ok('“Waiting to accept” shows just those', (await page.$$('[data-lmenrow]')).length === 1 && !!(await page.$('[data-lmenrow="st_b"]')));
await page.click('[data-lmenp="st_b"]'); await page.waitForTimeout(300);
await page.click('#lmenClear'); await page.waitForTimeout(300);
await page.click('#askYes'); await page.waitForTimeout(500);
ok('“No mentor” takes it off', sets[1] === 'st_b||false', sets.join(','));
await page.setViewportSize({ width: 320, height: 700 }); await page.waitForTimeout(200);
ok('fits 320px', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1);
ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
server.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
