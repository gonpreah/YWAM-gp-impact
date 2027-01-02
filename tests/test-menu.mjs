/* The hamburger menu, by who you are — in sections, nothing you can't open.

   Everyone: My Ministry, Leave Request; Operations → Weekly schedules.
   Hospitality (members, leaders) also SR Hospitality. Applications → the
   YWAM GP Portal for admins, portal staff and the Outreach Teams leader.
   Admin → HR (admins, or anyone given hr) and Admin (admins). The Weekly
   Check-in (the Health tab is its home) and the GP Dashboard (hidden for now)
   are gone. Every name is made up. */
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
await new Promise(r => server.listen(4489, r));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const base = { campus: 'siemreap', photo: '', mentorId: '', isAdmin: false, leads: [], ministries: [], staffType: 'campus', role: '' };
const WHO = {
  staff: { ...base, id: 's1', name: 'Staff Example', username: 'staff', dept: 'Community Service', ministry: 'Cafe' },
  hosp: { ...base, id: 's2', name: 'Host Example', username: 'host', dept: 'Skills Training', ministry: 'Hospitality', hospitality: true },
  hospLeader: { ...base, id: 's3', name: 'Lead Host', username: 'leadhost', dept: 'Community Service', ministry: 'Cafe', leads: ['Skills Training|Hospitality'], hospitality: true },
  teamsLeader: { ...base, id: 's4', name: 'Teams Lead', username: 'teamslead', dept: 'Community Service', ministry: 'Outreach Teams', leads: ['Community Service|Outreach Teams'], portal: true },
  cafeLeader: { ...base, id: 's5', name: 'Cafe Lead', username: 'cafelead', dept: 'Community Service', ministry: 'Cafe', leads: ['Community Service|Cafe'] },
  hr: { ...base, id: 's6', name: 'HR Example', username: 'hrx', dept: 'Community Service', ministry: 'Cafe', hr: true },
  lead: { ...base, id: 's8', name: 'Lead Example', username: 'leadx', dept: 'Campus Leadership', ministry: 'Community Service', hr: true },   // the server's hr is canHR_: Campus Leadership too
  admin: { ...base, id: 's7', name: 'Admin Example', username: 'admx', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true, hospitality: true, portal: true },
};
const browser = await chromium.launch({ executablePath: CHROMIUM });
async function menuOf(who) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await ctx.route('**/.netlify/functions/api', r => {
    const b = JSON.parse(r.request().postData() || '{}');
    let out = { ok: true };
    if (b.fn === 'getMyBoot') out = { ok: true, staff: who, profile: {}, roster: [who], logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [],
      ministry: null, personal: { ok: true, entries: {} }, trips: { ok: true, trips: [], totals: {} }, tripRequests: [], base: { leader: false, entries: { siemreap: {} }, okrs: [], survey: [], metricOverrides: [] } };
    else if (b.fn === 'getData') out = { entries: {}, okrs: [], survey: [] };
    else if (b.fn === 'getMySchedules') out = { ok: true, now: {}, next: {}, canEdit: {} };
    else if (/^getMy/.test(b.fn)) out = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
  });
  await page.addInitScript(u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), who.username);
  await page.goto('http://localhost:4489/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('.hero', { timeout: 15000 });
  await page.waitForTimeout(300);
  await page.click('#menuBtn'); await page.waitForTimeout(200);
  const out = await page.evaluate(() => [].map.call(document.querySelectorAll('.drawer .drawerSection, .drawer [data-menu-item]:not([hidden])'), el => el.classList.contains('drawerSection') ? '# ' + el.textContent : el.getAttribute('data-menu-item')).join(' '));
  const whoLines = await page.evaluate(() => [].map.call(document.querySelectorAll('.drawer [data-menu-item]:not([hidden]) [data-menuwho]'), el => el.getAttribute('data-menuwho') + '=' + el.textContent));
  const quiet = await page.evaluate(() => [].map.call(document.querySelectorAll('.drawer [data-menu-item][hidden]'), el => el.getAttribute('data-menu-item')).join(' '));
  await ctx.close();
  return { out, errors, who: whoLines, quiet };
}
/* Language is Learn Khmer / English for everyone (Oct 2026); Khmer review sits under Admin for its reviewers.
   Quarterly report (qreport, Nov 2026): Campus Leadership, admins and anyone who leads a ministry */
/* A shorter ☰ for everyone (Dec 2026, Andrew): what is already a button on My Home, About me and Ask Technical are quiet (in the markup
   for search and the quick apps, not in the drawer); 360 reviews and the Community Night rota and invites show for admins and Campus
   Leadership (and those who use them); Jobs & your plan shows October to February. */
const J = [9, 10, 11, 0, 1].includes(new Date().getMonth()) ? ' jobs' : '';
const EXPECT = {
  staff: 'base caltasks mytasks ywamgp bible tests teamshere evqr health' + J + ' goals mentor # Operations sched appfix',
  hosp: 'base caltasks mytasks ywamgp bible tests teamshere evqr health' + J + ' goals mentor # Operations sched appfix hosp',
  hospLeader: 'base caltasks mytasks ywamgp qreport bible tests teamshere evqr health' + J + ' goals mentor # Operations sched appfix hosp',
  teamsLeader: 'base caltasks mytasks ywamgp qreport bible tests teamshere evqr health' + J + ' goals mentor # Operations sched appfix # Applications portal portalapp',
  cafeLeader: 'base caltasks mytasks ywamgp qreport bible tests teamshere evqr health' + J + ' goals mentor # Operations sched appfix',
  hr: 'base caltasks mytasks ywamgp bible tests teamshere evqr health' + J + ' goals mentor # Operations sched appfix # Admin hr',
  lead: 'base caltasks mytasks ywamgp qreport bible p360 tests teamshere evqr health jobs goals mentor # Operations sched appfix adminoffice # Admin hr',   // Campus Leadership: HR (Nov 2026)
  admin: 'base caltasks mytasks ywamgp bdhub qreport bible p360 tests teamshere evqr health jobs goals mentor # Operations sched appfix hosp adminoffice # Applications portal portalapp # Admin hr admin dtscoach kmreview',   // bdhub: 🛡️ Advisory Board
};
/* Accomplishments (wins), Community Night's items (cninv, cnrota) and Tell GP Media a story (mediastory) are in beta since Dec 2026 (Andrew): not in the live menu */
const WHOS = {};
for (const k of Object.keys(EXPECT)) {
  const { out, errors, who, quiet } = await menuOf(WHO[k]);
  WHOS[k] = who;
  if (k === 'staff') ok('… what left the drawer is still in the menu’s markup, so search and the quick apps still offer it', ['library', 'leave', 'finance', 'khmer', 'aboutme', 'asktech', 'p360'].every(id => quiet.split(' ').includes(id)), quiet);
  ok(k + ': ' + EXPECT[k], out === EXPECT[k] && errors.length === 0, out + (errors.length ? ' | ' + errors.join(' | ') : ''));
}
/* Nov 2026, Andrew: an admin sees under each item who else can see it; nobody else does */
ok('an admin sees who can see every item', WHOS.admin.length === EXPECT.admin.split(' ').filter(x => x && x !== '#' && !/^[A-Z]/.test(x)).length && WHOS.admin.every(w => /=.+/.test(w)), WHOS.admin.join(' | '));
ok('… e.g. HR: HR, Campus Leadership and admins; Admin: admins only', WHOS.admin.indexOf('hr=HR, Campus Leadership and admins') >= 0 && WHOS.admin.indexOf('admin=Admins only') >= 0);
ok('nobody but an admin sees those lines', ['staff', 'hr', 'lead', 'hosp'].every(k => WHOS[k].length === 0));
await browser.close();
server.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
