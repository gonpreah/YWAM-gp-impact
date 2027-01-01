/* The bell's Clear all, and news that is over (Dec 2026, Andrew: "If you clear all, it will stop sending you
   notifications … when you get a leave request accepted … once it passes, some people continue to get that").
   - Clear all hides what it cleared, item by item — not everything dated before that moment — so a notice that
     arrives afterwards still shows, whatever its date;
   - a leave decision leaves the bell once the leave is over (or a month on), a 1-on-1's answer once its day passed;
   - a cleared item stays cleared when the app is switched to Khmer;
   - a phone that cleared the old way keeps what it cleared, and the old time is dropped;
   - the slide-down shows an item once, not once a day. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  let p = q.url.split('?')[0]; if (p === '/') p = '/teams.html';
  const f = path.join(PUBLIC, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
});
await new Promise(res => srv.listen(4423, res));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}
const DAY = 864e5;
const iso = ms => new Date(ms).toISOString();
const day = n => new Date(Date.now() + 7 * 3600e3 + n * DAY).toISOString().slice(0, 10);   // Cambodia's calendar
const DARA = { id: 'st_dara', name: 'Dara Pich', username: 'dara', campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', photo: '', mentorId: '' };

/* what the server holds; changed between page loads */
let TRIPS = [], OO = [];
function boot() {
  return {
    ok: true, staff: DARA, profile: { email: 'dara@example.com' }, roster: [DARA], logs: [], habits: null,
    mentees: [], mentorRequests: [], checkins: [],
    // this week's goals are set, so the "set your goals" nudge stays out of the way
    goals: [], trips: { ok: true, trips: TRIPS, totals: {}, ptoCap: 30, holidays: [] }, tripRequests: [], oneOnOnes: OO, ministry: null,
    base: { leader: false, entries: { poipet: {} }, okrs: [], survey: [] }
  };
}
const b = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await b.newContext({ viewport: { width: 400, height: 900 }, timezoneId: 'Asia/Phnom_Penh' });   // the app's days are Cambodia's
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.route('**/.netlify/functions/api', r => {
  const q = JSON.parse(r.request().postData() || '{}');
  let o = { ok: true };
  if (q.fn === 'getMyBoot') o = boot();
  else if (q.fn === 'teamRoster') o = [DARA];
  else if (/^getMy/.test(q.fn)) o = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
});
await ctx.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('gp-staff', JSON.stringify({ user: 'dara', pin: '1234' })); sessionStorage.setItem('seeded', '1'); } });
const load = async () => { await p.goto('http://localhost:4423/teams.html'); await p.waitForSelector('nav.bottom button', { timeout: 15000 }); await p.waitForTimeout(500); };
/* the bell's list, leaving out the weekly nudges (check-in, goals) that depend on the day the test runs */
const bell = () => p.evaluate(() => visibleNotifItems_().map(i => i.text).filter(x => !/check-in|goals|Tuesday/.test(x)));

/* ---- 1. news that is over leaves by itself ---- */
TRIPS = [
  { id: 't1', from: day(5), to: day(9), status: 'approved', decidedAt: iso(Date.now() - 2 * 3600e3) },            // decided today, leave ahead
  { id: 't2', from: day(-6), to: day(-2), status: 'approved', decidedAt: iso(Date.now() - 10 * DAY) },             // the leave is over
  { id: 't3', from: day(40), to: day(42), status: 'declined', decidedAt: iso(Date.now() - 45 * DAY) },             // decided long ago
  { id: 't4', from: day(20), to: day(21), status: 'approved', decidedAt: '' }                                       // no day it was decided
];
OO = [
  { id: 'o1', mine: true, status: 'accepted', when: day(-1) + 'T10:00', otherName: 'Sokha', decidedAt: iso(Date.now() - 3 * DAY), created: iso(Date.now() - 4 * DAY), prep: {} },
  { id: 'o2', mine: true, status: 'accepted', when: day(2) + 'T10:00', otherName: 'Vanna', decidedAt: iso(Date.now() - 3 * DAY), created: iso(Date.now() - 4 * DAY), prep: {} },
  { id: 'o3', mine: true, status: 'declined', otherName: 'Bopha', decidedAt: iso(Date.now() - 50 * DAY), created: iso(Date.now() - 51 * DAY) }
];
await load();
let list = await bell();
ok('a leave approved today, with the leave still ahead, is in the bell', list.some(x => x.indexOf(day(5)) > -1), JSON.stringify(list));
ok('a leave that is over is not — it used to stay for good', !list.some(x => x.indexOf(day(-6)) > -1));
ok('nor a decision a month and more old', !list.some(x => x.indexOf(day(40)) > -1));
ok('nor one with no day it was decided (old records)', !list.some(x => x.indexOf(day(20)) > -1));
ok('a 1-on-1 whose day has passed is gone; one still to come stays', !list.some(x => /Sokha/.test(x)) && list.some(x => /Vanna/.test(x)));
ok('an old "declined" answer is gone', !list.some(x => /Bopha/.test(x)));

/* ---- 2. Clear all, then news that is dated before the moment you cleared ---- */
await p.click('#bellBtn'); await p.waitForTimeout(250);
ok('the bell has Clear all', !!(await p.$('#notifPanelClearBtn')));
await p.click('#notifPanelClearBtn'); await p.waitForTimeout(300);
list = await bell();
ok('Clear all empties it', list.length === 0, JSON.stringify(list));
ok('what was cleared is kept item by item, not as one time', await p.evaluate(() => !localStorage.getItem('gp-notif-cleared') && Object.keys(JSON.parse(localStorage.getItem('gp-notif-hidden') || '{}')).length >= 2));
// the office decides another leave; on the server it is dated an hour ago — before the phone's Clear
TRIPS.push({ id: 't5', from: day(12), to: day(13), status: 'approved', decidedAt: iso(Date.now() - 3600e3) });
await load();
list = await bell();
ok('a new decision dated before the Clear still shows (it used to be hidden for good)', list.some(x => x.indexOf(day(12)) > -1), JSON.stringify(list));
ok('…and what was cleared stays cleared', !list.some(x => x.indexOf(day(5)) > -1 || /Vanna/.test(x)));
ok('the bell counts it', /\((?:[1-9]\d*)\)/.test(await p.$eval('#bellBtn', e => e.getAttribute('aria-label'))), await p.$eval('#bellBtn', e => e.getAttribute('aria-label')));

/* ---- 3. cleared stays cleared in Khmer ---- */
await p.click('#bellBtn'); await p.waitForTimeout(250); await p.click('#notifPanelClearBtn'); await p.waitForTimeout(300);
await p.evaluate(() => localStorage.setItem('gp-lang', 'km'));
await load();
ok('switched to Khmer, nothing cleared comes back', (await p.evaluate(() => visibleNotifItems_().filter(i => i.text.indexOf(new Date(Date.now() + 7 * 3600e3 + 12 * 864e5).toISOString().slice(0, 10)) > -1).length)) === 0);
await p.evaluate(() => localStorage.setItem('gp-lang', 'en'));

/* ---- 4. a phone that cleared the old way ---- */
await p.evaluate(at => { localStorage.removeItem('gp-notif-hidden'); localStorage.setItem('gp-notif-cleared', at); }, iso(Date.now() - 30 * 60e3));
TRIPS.push({ id: 't6', from: day(15), to: day(16), status: 'approved', decidedAt: iso(Date.now() - 5 * 60e3) });
await load();
list = await bell();
ok('the old Clear still hides what it hid', !list.some(x => x.indexOf(day(5)) > -1 || x.indexOf(day(12)) > -1), JSON.stringify(list));
ok('…what came after it shows', list.some(x => x.indexOf(day(15)) > -1));
ok('…and the old time is gone, turned into cleared items', await p.evaluate(() => !localStorage.getItem('gp-notif-cleared') && !!localStorage.getItem('gp-notif-hidden')));

/* ---- 5. the slide-down: once, not once a day ---- */
const once = await p.evaluate(() => {
  var it = visibleNotifItems_().filter(function (x) { return !x.bellOnly; })[0];
  if (!it) return 'none';
  var m = {}; m[gpBannerKey_(it)] = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10);   // shown three days ago
  localStorage.setItem('gp-banner-seen', JSON.stringify(m));
  var next = gpBannerNext_();
  return next && gpBannerKey_(next) === gpBannerKey_(it) ? 'again' : 'not again';
});
ok('an item that slid down days ago does not slide down again', once === 'not again', once);

/* ---- GP Music: what I play, in the bell from a week before; its leader, the roles nobody has (1 Jan 2027) ---- */
const wb = await p.evaluate((d) => {
  S.whubSoon = { member: true, mine: [{ kind: 'week', start: d[1], end: d[2], roles: ['Keys'] }, { kind: 'event', start: d[3], end: d[3], title: 'Night of worship', roles: ['Bass'] }, { kind: 'week', start: d[0], end: d[0], roles: ['Drums'] }], team: { start: d[1], n: 1, empty: ['Bass', 'Drums'] } };
  const seen = () => visibleNotifItems_().filter(i => /🎵/.test(i.text)), en = seen().map(i => i.text); LANG = 'km'; const km = seen().map(i => i.text); LANG = 'en';
  const act = seen()[0].actions; clearNotifications(); const after = seen().length; S.whubSoon.team.empty = ['Bass']; const filled = seen().length; S.whubSoon.mine[0].roles = ['Keys', 'Bass']; const changed = seen().map(i => i.text); S.whubSoon = null;
  return { en, km, act, after, filled, changed };
}, [day(-1), day(5), day(8), day(6)]);
ok('GP Music: my role this coming week, an event, and the leader’s empty roles — not a week that is over', wb.en.length === 3 && wb.en.some(x => /you’re on Keys/.test(x)) && wb.en.some(x => /Night of worship.*Bass/.test(x)) && wb.en.some(x => /1 on the team\. Nobody yet for: Bass, Drums/.test(x)) && !wb.en.some(x => /on Drums/.test(x)), wb.en.join(' | '));
ok('… in Khmer, with a way to GP Music', wb.km.length === 3 && wb.km.every(x => /[ក-៿]/.test(x)) && /data-gonumbers/.test(wb.act));
ok('… cleared stays cleared; a changed role is news', wb.after === 0 && wb.filled === 0 && wb.changed.length === 1 && /Keys, Bass/.test(wb.changed[0]), wb.changed.join());

ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
console.log('\n' + pass + ' passed, ' + fail + ' failed');
await b.close(); srv.close();
process.exit(fail ? 1 : 0);
