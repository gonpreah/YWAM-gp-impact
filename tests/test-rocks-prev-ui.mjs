/* Last quarter's unfinished rocks stay in GP Tasks for the first weeks of a new quarter (Dec 2026, Andrew). Names are made up. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { pinClock } from './clock.mjs';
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
const ME = { campus: 'siemreap', photo: '', isAdmin: true, leads: [], active: true, google: true, id: 'st_cd', name: 'Cora Director', username: 'cora', dept: 'Campus Leadership', ministry: 'Youth Education', role: 'Director', staffType: 'campus' };
const rocks = [
  { id: 'rk_q4', campus: 'siemreap', dept: 'Campus Leadership', ministry: '', owner: 'st_cd', year: 2026, q: 4, title: 'Finish the base plan', status: 'on', pct: 40 },
  { id: 'rk_q4done', campus: 'siemreap', dept: 'Campus Leadership', ministry: '', owner: 'st_cd', year: 2026, q: 4, title: 'Done already', status: 'done', pct: 100 },
  { id: 'rk_q3', campus: 'siemreap', dept: 'Campus Leadership', ministry: '', owner: 'st_cd', year: 2026, q: 3, title: 'Older', status: 'on', pct: 10 },
  { id: 'rk_q1', campus: 'siemreap', dept: 'Campus Leadership', ministry: '', owner: 'st_cd', year: 2027, q: 1, title: 'New quarter rock', status: 'on', pct: 0 },
];
const browser = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
await ctx.route('**/.netlify/functions/api', r => {
  const b = JSON.parse(r.request().postData() || '{}'); let out = { ok: true };
  if (b.fn === 'getMyBoot') out = { ok: true, staff: ME, profile: {}, roster: [ME], rocks, logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [], ministry: null, personal: { ok: true, entries: {} },
    trips: { ok: true, trips: [], totals: {}, reasons: { work: [], personal: [] }, hasMentor: false }, tripRequests: [], base: { leader: false, entries: {}, okrs: [], survey: [], metricOverrides: [] },
    beta: { tester: true, admin: true, open: {}, off: {} } };
  else if (b.fn === 'getData') out = { entries: {}, okrs: [], survey: [] };
  else if (b.fn === 'getProjects') out = { ok: true, projects: [{ id: 'pj1', campus: 'siemreap', dept: 'Campus Leadership', ministry: '', title: 'Q4 project', status: 'doing', rockId: 'rk_q4', taskN: 2, taskDone: 1 }], issues: [] };
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
});
const week = async (iso) => {
  await pinClock(page, new Date(iso));
  await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'cora', pin: '1234' })); });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('.hero', { timeout: 15000 }); await page.waitForTimeout(400);
};
await week('2026-12-28T10:00:00+07:00');
const q = await page.evaluate(() => rkQ_('now'));
ok('28 December is the app’s Q1 2027 (week 1 of 2027)', q.year === 2027 && q.q === 1, JSON.stringify(q));
const shown = await page.evaluate(() => g4RpRocks_().map(r => r.id).join(','));
ok('GP Tasks still lists last quarter’s unfinished leadership rock beside this quarter’s', shown.includes('rk_q4') && shown.includes('rk_q1'), shown);
ok('… not a finished one, nor one from two quarters back', !shown.includes('rk_q4done') && !shown.includes('rk_q3'), shown);
ok('… the Rocks list too', await page.evaluate(() => g4Rocks_('now').some(r => r.id === 'rk_q4')));
const html = await page.evaluate(() => { pjTake_({ projects: [{ id: 'pj1', campus: 'siemreap', dept: 'Campus Leadership', ministry: '', title: 'Q4 project', status: 'doing', rockId: 'rk_q4', taskN: 2, taskDone: 1 }], issues: [] });
  const d = document.createElement('div'); d.innerHTML = g4RpListHtml_(g4RpRocks_(), g4RpProjs_()); document.body.appendChild(d); const t = d.innerText; d.remove(); return t; });
ok('… drawn with its quarter, and its project under it', /Finish the base plan/.test(html) && /Q4/.test(html) && /Q4 project/.test(html), html.slice(0, 200));
await week('2027-02-01T10:00:00+07:00');
ok('after the first four weeks it is gone', !(await page.evaluate(() => g4RpRocks_().some(r => r.id === 'rk_q4'))));
ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
server.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
