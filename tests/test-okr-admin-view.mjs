/* A ministry's Rocks page is that ministry's alone — for an admin too (Andrew, 30 Dec 2026). Until then an admin also got "Every department's rocks" under it,
   both campuses. Every department's are on Campus Leadership's Rocks tab, which an admin opens through Switch and can change. The API is stood in here;
   tests/test-rocks.mjs holds the server's side. Names are made up. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { testNow, pinClock, weekOf, quarterOf, weekYearOf } from './clock.mjs';
const NOW = testNow();
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  let p = q.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(PUBLIC, p); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
});
await new Promise(res => srv.listen(0, res));
const BASE = 'http://localhost:' + srv.address().port;

const WK = weekOf(NOW), Q = quarterOf(WK) + 1, Y = weekYearOf(NOW);   // the app's quarter (13-week blocks) of the week year
const rock = (id, campus, dept, ministry, title, status) => ({ id, campus, dept, ministry, owner: '', year: Y, q: Q, title, status, note: '', by: 'st_x', at: '', updated: '' });
const ROCKS = () => [
  rock('k1', 'poipet', 'Community Service', 'Outreach Teams', 'My own ministry’s rock', 'on'),
  rock('k2', 'poipet', 'Youth Education', 'Sports', 'A different department’s rock', 'off'),
  rock('k4', 'poipet', 'Youth Education', '', 'Youth Education’s own rock', 'on'),
  rock('k3', 'siemreap', 'Skills Training', '', 'The other campus’s rock', 'on')
];
const ADMIN = { id: 'st_admin', name: 'Ada Admin', username: 'ada', campus: 'poipet', dept: 'Community Service', ministry: 'Outreach Teams', role: '', photo: '', mentorId: '', isAdmin: true };
const STAFF = { id: 'st_staff', name: 'Dara Sok', username: 'dara', campus: 'poipet', dept: 'Community Service', ministry: 'Outreach Teams', role: '', photo: '', mentorId: '', isAdmin: false, leads: ['Community Service|Outreach Teams'] };   // Rocks are for those who lead (Nov 2026); a member has none on the ministry page

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const browser = await chromium.launch({ executablePath: CHROMIUM });
async function open(who) {
  const p = await browser.newPage({ viewport: { width: 400, height: 900 } });
  await pinClock(p, NOW);
  const errs = [], saves = []; let rocks = ROCKS();
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_CONN/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.route('**/.netlify/functions/api', r => {
    const q = JSON.parse(r.request().postData() || '{}');
    let o = { ok: true };
    if (q.fn === 'getMyBoot') o = { ok: true, staff: who, profile: { email: 'x@example.com' }, roster: [who], logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [],
      trips: { ok: true, trips: [], totals: {}, ptoCap: 30 }, tripRequests: [], oneOnOnes: [], ministry: null, rocks: rocks,
      base: { leader: false, entries: { poipet: {} }, okrs: [], survey: [], roster: [] } };
    else if (q.fn === 'teamRoster') o = [who];
    else if (q.fn === 'saveRock') { const x = q.args[2]; saves.push(x);
      if (x.id) rocks = rocks.map(k => k.id === x.id ? Object.assign({}, k, { title: x.title, status: x.status, note: x.note }) : k);
      else rocks = rocks.concat([rock('new' + saves.length, x.campus, x.dept, x.ministry || '', x.title, 'on')]);
      o = { ok: true, saved: x.id || 'new' + saves.length, rocks: rocks }; }
    else if (/^getMy/.test(q.fn)) o = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
  });
  await p.addInitScript((u) => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), who.username);
  await p.goto(BASE + '/teams.html'); await p.waitForSelector('nav.bottom button', { timeout: 15000 });
  await p.waitForTimeout(700);
  await p.click('nav.bottom [data-tab="ministry"]'); await p.waitForTimeout(500);
  await p.evaluate(() => { S.mmTab = 'okr'; render(); });   // the Rocks tab (its key is still 'okr')
  await p.waitForTimeout(500);
  return { p, errs, saves };
}
const text = (p) => p.$eval('#main', e => e.innerText);

{
  const { p, errs } = await open(STAFF);
  const t = await text(p);
  ok('a non-admin who leads the ministry sees its rock', t.includes('My own ministry’s rock'), t.slice(0, 200));
  ok('a non-admin gets no cross-department section at all', !(await p.$('#adminRocks')) && !t.includes('Every department’s rocks'));
  ok('and never sees another department’s rock, nor the other campus’s', !t.includes('A different department’s rock') && !t.includes('The other campus’s rock'));
  ok('non-admin: no console/page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.close();
}
{
  const { p, errs } = await open(ADMIN);
  let t = await text(p);
  ok('an admin on a ministry’s page sees that ministry’s rock', t.includes('My own ministry’s rock'));
  ok('… and nobody else’s: no “Every department’s rocks”', !(await p.$('#adminRocks')) && !t.includes('Every department’s rocks') && !t.includes('A different department’s rock') && !t.includes('Youth Education’s own rock') && !t.includes('The other campus’s rock'));
  await p.evaluate(() => { S.mmBrowseDept = BL_DEPT; S.mmBrowseMinistry = 'Campus Director'; S.lwTab = 'okrs'; S.mmTab = 'okr'; render(); }); await p.waitForTimeout(600);
  t = await text(p);
  ok('every department’s are on Campus Leadership’s Rocks tab', t.includes('Youth Education’s own rock'), t.slice(0, 400));
  ok('… where an admin can change one', !!(await p.$('[data-rockst^="k4|"], [data-lmrockst^="k4|"]')));
  ok('admin: no console/page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.close();
}
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
