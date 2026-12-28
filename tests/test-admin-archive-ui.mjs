/* Admin → Accounts: archived people in their own folded section at the foot of the list (Dec 2026, Andrew: "in accounts in the
   admin, can you put the archived people in a archive section?"). They are out of the campus count, the groups and "Everyone";
   the section is closed until tapped, a search that matches someone in it opens it, each row says when and why, and the person
   page has "Bring them back" (hrUnarchive). Names are made up. */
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
const base = { campus: 'siemreap', photo: '', mentorId: '', isAdmin: false, leads: [], active: true, google: true };
const ME = { ...base, id: 'st_admin', name: 'Ada Admin', username: 'ada', dept: 'Campus Leadership', ministry: 'Campus Director', role: 'Director', isAdmin: true, staffType: 'campus' };
const staff = [ME,
  { ...base, id: 'st_a', name: 'Bopha Cafe', username: 'bopha', dept: 'Community Service', ministry: 'Cafe', staffType: 'ministry' },
  { ...base, id: 'st_b', name: 'Chan Yap', username: 'chan', dept: 'Skills Training', ministry: 'Culinary', staffType: 'yap', google: false },
  { ...base, id: 'st_x1', name: 'Dara Gone', username: 'dara', dept: 'Community Service', ministry: 'Cafe', staffType: 'ministry', active: false, archived: { at: '2026-11-02', reason: 'Finished their term', by: 'st_admin' } },
  { ...base, id: 'st_x2', name: 'Eng Left', username: 'eng', dept: 'Skills Training', ministry: 'Culinary', staffType: 'yap', active: false, archived: { at: '2026-12-01', reason: 'Moved home', by: 'st_admin' } },
  { ...base, id: 'st_p', name: 'Fay Waiting', username: 'fay', dept: 'Community Service', ministry: 'Cafe', staffType: 'ministry', active: false, google: false },
];
let unarchived = ''; const switched = [], views = [];
const browser = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await browser.newContext({ viewport: { width: 390, height: 760 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error' && !/ERR_CERT|fonts|ERR_CONNECTION/.test(m.text())) errors.push('console: ' + m.text()); });
await ctx.route('**/.netlify/functions/api', r => {
  const b = JSON.parse(r.request().postData() || '{}'); let out = { ok: true };
  if (b.view) views.push(b.fn + '@' + b.view);
  const me = b.view && b.view !== ME.campus ? { ...ME, campus: b.view, homeCampus: ME.campus } : ME;   // the server's viewAs_
  if (b.fn === 'getMyBoot') out = { ok: true, staff: me, profile: {}, roster: staff.filter(x => x.active), logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [], ministry: null, personal: { ok: true, entries: {} },
    trips: { ok: true, trips: [], totals: {}, reasons: { work: [], personal: [] }, hasMentor: false }, tripRequests: [], base: { leader: false, entries: {}, okrs: [], survey: [], metricOverrides: [] } };
  else if (b.fn === 'getData') out = { entries: {}, okrs: [], survey: [] };
  else if (b.fn === 'adminListStaff') out = { ok: true, staff };
  else if (b.fn === 'adminUpdateStaff') { switched.push(b.args[2] + '>' + (b.args[3] || {}).campus); ME.campus = (b.args[3] || {}).campus || ME.campus; out = { ok: true }; }
  else if (b.fn === 'hrUnarchive') { unarchived = b.args[2]; const p = staff.find(x => x.id === b.args[2]); delete p.archived; p.active = true; out = { ok: true }; }
  else if (/^getMy/.test(b.fn)) out = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
});
await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'ada', pin: '1234' })); localStorage.setItem('gp-ask-test', '1'); });
await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
await page.waitForSelector('.hero', { timeout: 15000 });
await page.waitForTimeout(500);
await page.evaluate(() => { S.view = 'admin'; render(); });
await page.waitForTimeout(500);
await page.click('[data-adminsub="accounts"]');
await page.waitForTimeout(500);

const inGroups = () => page.evaluate(() => [].map.call(document.querySelectorAll('[data-admingroup]:not([data-admingroup="archived"]) [data-adminperson]'), b => b.getAttribute('data-adminperson')));
const shownRows = () => page.evaluate(() => [].filter.call(document.querySelectorAll('[data-adminperson]'), b => b.checkVisibility()).map(b => b.getAttribute('data-adminperson')));
ok('the campus chip counts the people still here, not the archived', /Siem Reap · 4/.test(await page.textContent('[data-admincampustab="siemreap"]')), await page.textContent('[data-admincampustab="siemreap"]'));
ok('… so does Everyone', /Everyone · 4/.test(await page.textContent('[data-adminggl="0"]')));
const g = await inGroups();
ok('the archived are not in the campus groups', g.length === 4 && !g.includes('st_x1') && !g.includes('st_x2') && g.includes('st_p'), g.join(','));
ok('they have their own section at the foot, closed, with its count', !!(await page.$('#adminArchived')) && /Archived · 2/.test(await page.textContent('#adminArchFold summary')) &&
  !(await page.$eval('#adminArchFold', d => d.open)) && !(await shownRows()).includes('st_x1'));
const order = await page.evaluate(() => [].map.call(document.querySelectorAll('[data-admingroup]'), x => x.getAttribute('data-admingroup')));
ok('… after every other group', order[order.length - 1] === 'archived', order.join(','));
await page.click('#adminArchFold summary'); await page.waitForTimeout(200);
const arch = await shownRows();
ok('opened, it lists them, the newest archived first, each with when and why', arch.indexOf('st_x2') > -1 && arch.indexOf('st_x2') < arch.indexOf('st_x1') &&
  /2026-12-01 · Moved home/.test(await page.textContent('[data-adminperson="st_x2"]')));
await page.click('#adminArchFold summary'); await page.waitForTimeout(200);
await page.fill('#adminSearch', 'dara'); await page.waitForTimeout(250);
ok('a search for someone archived opens the section and finds them', await page.$eval('#adminArchFold', d => d.open) && (await shownRows()).join() === 'st_x1', (await shownRows()).join());
await page.fill('#adminSearch', 'bopha'); await page.waitForTimeout(250);
ok('… a search for someone else hides it', (await shownRows()).join() === 'st_a' && (await page.$eval('#adminArchived', x => x.style.display)) === 'none');
await page.fill('#adminSearch', 'dara'); await page.waitForTimeout(250);
await page.click('[data-adminperson="st_x1"]'); await page.waitForTimeout(400);
ok('their page says archived, since when and why, with Bring them back', /Since 2026-11-02 · Finished their term/.test(await page.textContent('#adminArchCard')) && !!(await page.$('#adminUnarchive')));
await page.click('#adminUnarchive'); await page.waitForTimeout(200);
if (await page.$('#askYes')) { await page.click('#askYes'); }
await page.waitForTimeout(700);
ok('… which brings them back', unarchived === 'st_x1' && !(await page.$('#adminArchCard')));
await page.click('#adminBack'); await page.waitForTimeout(400);
await page.fill('#adminSearch', ''); await page.waitForTimeout(250);
ok('back on the list, in the campus groups again, the archive down to one', (await inGroups()).includes('st_x1') && /Archived · 1/.test(await page.textContent('#adminArchFold summary')));
await page.click('#adminGglBtn'); await page.waitForTimeout(300);
ok('“Not on Google yet” leaves the archive out', !(await page.$('#adminArchived')));
await page.setViewportSize({ width: 320, height: 700 });
await page.click('[data-adminggl="0"]'); await page.waitForTimeout(300);
ok('fits 320px', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1);
/* Admin → Look at a campus: only a view (Dec 2026, Andrew: "don't physically move that person into that campus") */
await page.setViewportSize({ width: 390, height: 760 });
await page.evaluate(() => { S.adminSub = null; S.view = 'admin'; render(); }); await page.waitForTimeout(300);
ok('Admin opens with Look at a campus: Siem Reap on, Poipet beside it, and says which campus is theirs', !!(await page.$('#adminCampusMe')) &&
  !!(await page.$('#adminCampusMe [data-admincampusme="siemreap"].on')) && !!(await page.$('#adminCampusMe [data-admincampusme="poipet"]')) &&
  /Siem Reap/.test(await page.textContent('#adminHomeCampus')) && !(await page.$('#viewBar')));
await page.click('#adminCampusMe [data-admincampusme="poipet"]');
await page.waitForLoadState('load'); await page.waitForTimeout(1500);
ok('… a tap opens the app again on Admin, looking at Poipet', await page.evaluate(() => S.view === 'admin' && S.me.campus === 'poipet' && S.me.homeCampus === 'siemreap') &&
  !!(await page.$('#adminCampusMe [data-admincampusme="poipet"].on')));
ok('… nothing is saved to their profile', switched.length === 0 && ME.campus === 'siemreap', switched.join());
ok('… every call carries the campus being looked at', views.includes('getMyBoot@poipet'), views.slice(0, 4).join());
ok('… a bar on the page says so, with the way back', /Looking at YWAM Poipet/.test(await page.textContent('#viewBar')) && /Back to YWAM Siem Reap/.test(await page.textContent('#viewBarBack')));
await page.evaluate(() => { S.view = 'week'; render(); }); await page.waitForTimeout(300);
ok('… on My Home too', !!(await page.$('#viewBar')));
const n0 = views.length;
await page.click('#viewBarBack'); await page.waitForLoadState('load'); await page.waitForTimeout(1500);
ok('Back goes home: no bar, nothing sent with a view, still nothing saved', !(await page.$('#viewBar')) && await page.evaluate(() => S.me.campus === 'siemreap' && !S.me.homeCampus) &&
  views.length === n0 && switched.length === 0 && !(await page.evaluate(() => localStorage.getItem('gp-view-campus'))));
ok('no page errors', errors.length === 0, errors.join(' | '));

await browser.close();
server.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
