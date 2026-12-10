/* What an open of the app asks the server for (Dec 2026, Uriah: "our Netlify credits are burning too fast"). Each call is
   billed, so: an open asks for its boot, and who's here and the calendar's Coming up only when the phone's copy of them is
   older than its limit (30 min, 2 h); a pull to refresh is one boot (it used to be ten calls, two of them carrying every
   photo) and asks those two afresh. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { stampHtml } from '../scripts/stamp-assets.mjs';
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n + (x !== undefined ? '  → ' + x : '')); } };
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const heads = [];
const srv = http.createServer((q, s) => { if (q.method === 'HEAD') heads.push(q.url.split('?')[0]);
  const f = path.join(PUBLIC, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); s.end(); return; }
  /* teams.html as the site serves it: every file named by its contents (scripts/stamp-assets.mjs) */
  const body = /teams\.html$/.test(f) ? Buffer.from(stampHtml(fs.readFileSync(f, 'utf8'), PUBLIC).html) : fs.readFileSync(f);
  s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', ETag: '"' + body.length + '"' }); s.end(q.method === 'HEAD' ? '' : body); }).listen(0);
const BASE = 'http://127.0.0.1:' + srv.address().port;
const ME = { id: 'st1', name: 'Dara Pich', username: 'dara', campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: '', photo: '', staffType: 'campus', country: 'Cambodia', leads: [], ministries: [] };
const BOOT = { ok: true, staff: ME, profile: {}, roster: [ME], logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [], googleId: '',
  trips: { ok: true, trips: [], totals: {}, reasons: { work: ['x'], personal: ['y'] }, hasMentor: false }, tripRequests: [], ministry: null,
  schedules: (() => { const d0 = new Date(); d0.setHours(12, 0, 0, 0); d0.setDate(d0.getDate() - d0.getDay());   // duty.js's week: its Sunday
    return { ok: true, week: d0.getFullYear() + '-' + ('0' + (d0.getMonth() + 1)).slice(-2) + '-' + ('0' + d0.getDate()).slice(-2), now: {}, next: {}, nextWeek: '', canEdit: {} }; })(), base: { leader: false, entries: { siemreap: {} }, okrs: [], survey: [] } };
const b = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(() => { try { if (!localStorage.getItem('gp-staff')) localStorage.setItem('gp-staff', JSON.stringify({ user: 'dara', pin: '1234' })); } catch (e) {} });
await ctx.route('**fonts.g**', r => r.abort());
const p = await ctx.newPage();
let calls = [];
await p.route('**/.netlify/functions/api', r => { const q = JSON.parse(r.request().postData() || '{}'); calls.push(q.fn);
  const o = q.fn === 'getMyBoot' ? BOOT : q.fn === 'getCalendar' ? { ok: true, events: [], cals: [] } : q.fn === 'getWhosHere' ? { ok: true, count: 3, staff: [], groups: {} } : { ok: true };
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) }); });
const api = () => calls.filter(f => f !== 'markSeen');
await p.goto(BASE + '/teams.html'); await p.waitForSelector('.hero'); await p.waitForTimeout(2500);
ok('the page as the site serves it names its files by their contents', await p.evaluate(() => !!document.querySelector('script[src*="?v="]')));
ok('… so "is there a new version?" is one look at the page, not one a file', heads.length === 1 && heads[0] === '/teams.html', heads.join(','));
ok('the first open asks for the boot, who\'s here and Coming up', ['getMyBoot', 'getCalendar', 'getWhosHere'].every(f => api().includes(f)) && api().length === 3, api().join(','));
calls = [];
await p.reload(); await p.waitForSelector('.hero'); await p.waitForTimeout(2500);
ok('opening again soon after asks for the boot alone — who\'s here and Coming up come from the phone', api().join(',') === 'getMyBoot', api().join(','));
ok('… and they are on the page all the same', await p.evaluate(() => !!(S.whosHere && S.whosHere.ok && S.calHome && S.calHome.ok)));
calls = [];
await p.evaluate(() => { const k = JSON.parse(localStorage.getItem('gp-keep')); k['who:siemreap'].at -= 31 * 60 * 1000; localStorage.setItem('gp-keep', JSON.stringify(k)); });
await p.reload(); await p.waitForSelector('.hero'); await p.waitForTimeout(2500);
ok('who\'s here is asked again once the phone\'s copy is over half an hour old', api().sort().join(',') === 'getMyBoot,getWhosHere', api().join(','));
calls = []; heads.length = 0;
await p.evaluate(() => gpPullRefresh_()); await p.waitForTimeout(2500);
ok('a pull to refresh is one boot, plus who\'s here and Coming up afresh', api().filter(f => f === 'getMyBoot').length === 1 && api().includes('getWhosHere') && api().includes('getCalendar') && api().length === 3, api().join(','));
ok('… and the version check that comes with a pull is one look too', heads.filter(h => h !== '/teams.html').length === 0, heads.join(','));
ok('… none of the ten separate calls it used to make', !api().some(f => /teamRoster|getMyLogs|getMyWeekly|getMyMinistry|getMyMentees|getMyMentorRequests|getMyTrips|getTripRequests|getData/.test(f)), api().join(','));
calls = [];
await p.evaluate(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'sokha', pin: '9' })); });
await p.reload(); await p.waitForSelector('.hero'); await p.waitForTimeout(2500);
ok('another person on the same phone never gets the first one\'s copies', api().includes('getWhosHere') && api().includes('getCalendar'), api().join(','));
await b.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
