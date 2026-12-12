/* Base tab: profile on top, the whole dashboard under it, every figure tappable.
   Also re-checks the dashboard's own drill-down, since it now shares the sheet. */
/* Paths and the browser binary come from tests/env.mjs so this runs from a clone
   rather than from one machine's scratch directory. */
import { PUBLIC, tmpDir, CHROMIUM, mmGo } from './env.mjs';
import { testNow, pinClock, weekOf, quarterOf } from './clock.mjs';
/* The fixtures below are one year's story up to Q3 — data in weeks 1–20, Q3
   objectives measured by weeks 30/32 — so the page runs on a fixed day in
   that quarter (week 33) whatever today is. */
const NOW = testNow('2026-08-12');
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = PUBLIC;
const OUT = tmpDir('out') + '/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };

const P = 'poipet', S = 'siemreap';
const e = { [P]: {}, [S]: {} };
const put = (c, d, m, k, w) => { e[c][d + '|' + m + '|' + k] = w; };
// two ministries feeding one total, so a breakdown has more than one row
put(P, 'Community Service', 'Outreach Teams', 'Salvations', { 3: 4, 7: 9, 20: 6 });
put(P, 'Community Service', 'Outreach Teams', 'Teams Hosted', { 3: 1, 7: 1, 20: 1 });
put(P, 'Community Service', 'Outreach Teams', 'Volunteers Mobilized', { 3: 9, 7: 14 });
put(P, 'Community Service', 'Outreach Teams', 'Community Service Hours', { 3: 18, 7: 24 });
put(P, 'Community Service', 'Outreach Teams', 'People Served', { 3: 210, 7: 340 });
put(P, 'Community Service', 'Outreach Teams', 'Baptisms', { 7: 3 });
put(P, 'Community Service', 'Outreach Teams', 'People Connected to Local Church', { 7: 5, 30: 4, 32: 3 });  // wk 30/32 sit in the current quarter, so a Q3 objective has something to measure
put(P, 'Community Service', 'Outreach Teams', 'People Heard the Gospel', { 3: 180, 7: 300 });
put(P, 'Community Service', 'Outreach Teams', 'Healings', { 7: 2 });
put(P, 'Youth Education', 'YDC', 'Salvations', { 5: 2, 12: 3 });
put(P, 'Youth Education', 'YDC', 'Youth Enrolled', { 1: 40, 12: 48 });
put(P, 'Youth Education', 'YDC', 'Students in Discipleship', { 12: 12 });
put(P, 'Youth Education', 'GP Media', 'Facebook Pages', { 2: 3 });
put(P, 'Youth Education', 'GP Media', 'Facebook Followers', { 2: 5400 });
put(P, 'Youth Education', 'GP Media', 'Facebook Views', { 1: 12000, 2: 21000 });
put(P, 'Community Service', 'GP Education', 'Schools', { 1: 2 });
put(P, 'Community Service', 'GP Education', 'Students Enrolled', { 1: 80, 12: 90 });
put(P, 'Community Service', 'GP Education', 'Students Supported Financially', { 12: 14 });
put(P, 'Leadership Development', 'DTS', 'Students Enrolled', { 1: 20, 12: 22 });
put(P, 'Leadership Development', 'DTS', 'Students Graduated', { 12: 21 });
put(P, 'Leadership Development', 'DTS', 'Potential Staff', { 12: 6 });
put(P, 'Leadership Development', 'DBS', 'Students Enrolled', { 12: 10 });
put(P, 'Leadership Development', 'Church Partnerships', 'Partner Churches Supported', { 1: 4, 12: 5 });
put(P, 'Leadership Development', 'Church Partnerships', 'Churches Being Led', { 12: 3 });
put(P, 'Leadership Development', 'Church Partnerships', 'Combined Congregation Attendance', { 12: 340 });
put(P, 'Campus Leadership', 'Campus Director', 'Total Staff', { 1: 12 });
put(P, 'Campus Leadership', 'Campus Director', 'Spoke at Churches', { 1: 2, 2: 1 });
put(P, 'Campus Leadership', 'Campus Director', 'One-on-Ones Held', { 2: 6 });
put(P, 'Campus Leadership', 'Campus Director', 'Base Vision (1-10)', { 2: 8 });
put(P, 'Campus Leadership', 'Community Service', 'Staff Debt ($)', { 2: 900 });

/* My own weekly health, as syncWeekSurvey_ would have derived it from my logs. */
const NOWWK = weekOf(NOW);
let CHECKIN_STORE;
const MY_CHECKINS = [NOWWK, NOWWK-1, NOWWK-2].map((w,i) => ({
  week: w, days: 5-i, lonely: 2+i, clarity: 8-i, growth: 7, porn: 0,
  oneOnOne: 1, exercise: i===0?1:0, quietTime: 1, debt: 0,
  langHours: 2+i, minHours: 6-i, sharedFaith: 1, sabbath: 1
}));
CHECKIN_STORE = MY_CHECKINS.map(c => ({ ...c, source: 'daily' }));
const MATE = { id: 'st2', name: 'Mealea Sok', username: 'mealea', campus: P, dept: 'Youth Education', ministry: 'YDC', role: 'YDC teacher', photo: '', mentorId: '', staffType: 'ministry', country: 'Cambodia' };
const ME = { id: 'st1', name: 'Sokha Chan', username: 'sokha', campus: P, dept: 'Community Service', ministry: 'Outreach Teams', role: 'Outreach coordinator', leads: ['Community Service|Outreach Teams'], photo: '', mentorId: '', staffType: 'campus', country: 'United States' };
const Q = quarterOf(NOWWK) + 1;   // the app's quarter: 13-week blocks of the week number
const OKRS = [{
  id: 'o1', campus: P, quarter: Q,
  dept: 'Community Service', objective: 'Every outreach team leaves a village with a church contact',
  krs: [
    { text: 'Connected to a local church', metricKey: 'Community Service|Outreach Teams|People Connected to Local Church', target: 10, manual: 0 },
    { text: 'Debrief every team within a week', metricKey: '', target: 0, manual: 60 }
  ]
}, {
  id: 'o2', campus: P, quarter: Q,
  dept: 'Youth Education', objective: 'YDC students know they are known',
  krs: [{ text: 'Students in discipleship', metricKey: 'Youth Education|YDC|Students in Discipleship', target: 30, manual: 0 }]
}];
let OKR_STORE = OKRS.map(o => ({ ...o, krs: o.krs.map(k => ({ ...k })) }));
/* The quarter's rocks (they replaced the objectives on screen, Nov 2026): mine, my teammate's ministry's, and a working store. */
const RK = (id, dept, ministry, owner, title, status) => ({ id, campus: P, dept, ministry, owner, year: NOW.getFullYear(), q: Q, title, status, note: '', by: 'st1', at: '', updated: '' });
let ROCK_STORE = [
  RK('k1', 'Community Service', 'Outreach Teams', 'st1', 'Every outreach team leaves a village with a church contact', 'on'),
  RK('k2', 'Youth Education', 'YDC', 'st2', 'YDC students know they are known', 'off'),
  RK('k3', 'Youth Education', 'YDC', '', 'A second classroom', 'on')];
const ROCK_SAVES = [];
const DATA = {
  /* getData carries the roster in production — the dashboard's staff figures are
     counted from it, so leaving it out here would test a page that cannot count. */
  leader: false, entries: e, roster: [ME, MATE], get okrs() { return OKR_STORE; },
  survey: [NOWWK, NOWWK-1].flatMap(w => [0,1,2].map(i => ({
    campus: P, week: w, device: 'dev'+i, lonely: 2+i, clarity: 7+i%3, growth: 6+i,
    porn: 0, oneOnOne: i?1:0, exercise: i%2, quietTime: 1, debt: i===0?1:0,
    langHours: 1+i, minHours: 3+i, sharedFaith: i%2, sabbath: 1
  })))
};

const server = http.createServer((req, res) => {
  let p = req.url.split('?')[0];
  if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(4401, r));

const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function newPage(seed) {
  const page = await browser.newPage({ viewport: { width: 400, height: 900 }, deviceScaleFactor: 2 });
  await pinClock(page, NOW);
  page.on('pageerror', x => errors.push('PAGEERROR ' + x));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.googleapis|ERR_CONNECTION/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.route('**/.netlify/functions/api', r => {
    const b = JSON.parse(r.request().postData() || '{}');
    let out = DATA;
    if (b.fn === 'getMyBoot') out = { ok: true, staff: ME, profile: {}, roster: [ME, MATE],
      logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: CHECKIN_STORE,
      trips: { ok: true, trips: [], totals: {}, reasons: { work: ['Ministry trip'], personal: ['Family'] }, hasMentor: false },
      tripRequests: [], ministry: null, base: { ...DATA, okrs: OKR_STORE }, rocks: ROCK_STORE };
    else     if (b.fn === 'teamRoster') out = [ME, MATE];
    else if (b.fn === 'staffProfile') out = { ok: true, staff: MATE, goals: [],
      activity: { weeksTracked: 4, daysLogged: 18, lastLogged: '2026-08-10' }, awayWork: {}, isMe: false };
    // a working store, so a rock's writes really come back
    else if (b.fn === 'saveRock') {
      const x = b.args[2]; ROCK_SAVES.push(x);
      if (x.id) ROCK_STORE = ROCK_STORE.map(k => k.id === x.id ? { ...k, title: x.title, status: x.status || k.status, note: x.note || '', owner: x.owner || '' } : k);
      else ROCK_STORE = ROCK_STORE.concat([{ ...RK('n' + ROCK_SAVES.length, x.dept, x.ministry || '', x.owner || '', x.title, 'on'), year: x.year, q: x.q }]);
      out = { ok: true, saved: x.id || 'n' + ROCK_SAVES.length, rocks: ROCK_STORE };
    } else if (b.fn === 'deleteRock') {
      ROCK_STORE = ROCK_STORE.filter(k => k.id !== b.args[2]);
      out = { ok: true, rocks: ROCK_STORE };
    } else if (b.fn === 'saveObjective' || b.fn === 'deleteObjective') { errors.push('the page called ' + b.fn + ' — no screen should any more'); }
    else if (b.fn === 'staffLogin') out = { ok: true, staff: ME, profile: {} };
    else if (b.fn === 'getMyTrips') out = { ok: true, trips: [], totals: {}, reasons: { work: ['Ministry trip'], personal: ['Family'] }, hasMentor: false };
    else if (b.fn === 'getMyWeekly') out = { ok: true, goals: [], checkins: CHECKIN_STORE };
    else if (b.fn === 'saveMyWeek') {
      const wk = b.args[2], p2 = b.args[3];
      CHECKIN_STORE = CHECKIN_STORE.filter(c => Number(c.week) !== Number(wk))
        .concat([{ week: Number(wk), days: 7, source: 'weekly',
          lonely: p2.lonely, clarity: p2.clarity, growth: p2.growth,
          porn: p2.porn ? 1 : 0, oneOnOne: p2.oneOnOne ? 1 : 0, exercise: p2.exercise ? 1 : 0,
          quietTime: p2.quietTime ? 1 : 0, debt: p2.debt ? 1 : 0,
          sharedFaith: p2.sharedFaith ? 1 : 0, sabbath: p2.sabbath ? 1 : 0,
          langHours: p2.langHours, minHours: p2.minHours }])
        .sort((x, y) => y.week - x.week);
      out = { ok: true, goals: [], checkins: CHECKIN_STORE };
    } else if (b.fn === 'deleteMyWeek') {
      CHECKIN_STORE = CHECKIN_STORE.filter(c => Number(c.week) !== Number(b.args[2]));
      out = { ok: true, goals: [], checkins: CHECKIN_STORE };
    }
    else if (/^getMy/.test(b.fn)) out = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
  });
  if (seed) await page.addInitScript(seed);
  return page;
}

/* ---------- the staff page's Base tab ---------- */
const page = await newPage(() => localStorage.setItem('gp-staff', JSON.stringify({ user: 'sokha', pin: '1234' })));
await page.goto('http://localhost:4401/teams.html', { waitUntil: 'load' });
await page.waitForSelector('.hero', { timeout: 15000 });
await page.waitForTimeout(1200);

// The app opens on My Home now, not Base — get there explicitly rather
// than assuming it's the landing tab.
await page.click('#menuBtn'); await page.waitForTimeout(250); await page.click('[data-menu-item="base"]');   // Base is in the menu now
await page.waitForTimeout(600);

// Base's sections collapse into an accordion now (the redesign mockup);
// force every row open so the rest of this file — which predates the
// accordion and expects everything on screen at once — still sees it all.
await page.evaluate(() => { Object.keys(S.baseAcc).forEach(k => { S.baseAcc[k] = true; }); render(); });
await page.waitForTimeout(500);

console.log('=== BASE TAB ===');
// 1. the name-and-face greeting moved to My Home (a personal page; Base
// is ministry stats) — Base opens straight on its own hero now, nothing above it.
console.log('profile card on Base: ' + await page.evaluate(() => document.querySelector('.baseMe') ? 'WRONG, still here' : 'gone (moved to My Home)'));

// 2. every dashboard section present — Base's headings are accordion titles
// now, not <h3>s (all forced open above, so every one of them is present)
const sections = await page.$$eval('#main .accTitle', els => els.map(e => e.textContent.trim()));
console.log('sections (' + sections.length + '):\n  ' + sections.join('\n  '));

// 2b. ...and it's on My Home's hero head instead, name/ministry/department
// right where the gear icon already was.
await page.click('nav.bottom [data-tab="week"]');
await page.waitForTimeout(600);
console.log('\n=== MY DATABASE ===');
console.log('greeting shows:   ' + await page.$eval('.miniDashHead .baseMe', el => el.innerText.replace(/\n+/g, ' | ')));
console.log('avatar present:   ' + await page.evaluate(() => !!document.querySelector('.miniDashHead .baseMe .avatar')));
await page.click('#menuBtn'); await page.waitForTimeout(250); await page.click('[data-menu-item="base"]');   // Base is in the menu now
await page.waitForTimeout(600);

// 3. (Base used to be compared section for section with the old dashboard; the
//    dashboard is gone, Oct 2026 — Base is where the figures are.)

// 4. tile counts
console.log('\nBase tiles:      ' + await page.$$eval('#main .stat', e => e.length));
console.log('Base drillable:  ' + await page.$$eval('#main [data-drill-metric]', e => e.length));
console.log('Base quarter rows: ' + await page.$$eval('#main .qRow', e => e.length));

// 4b. the staff number breaks down by kind of staff and by where people are from
const mix = await page.evaluate(() => {
  const q = document.querySelector('.hero .staffMix');
  const line = document.querySelector('.hero [data-staffmix]');
  return { chips: q ? q.innerText.replace(/\n+/g, ' · ') : '(none)',
           line: line ? line.innerText.trim() : '(none)' };
});
console.log('\nstaff by kind:   ' + mix.chips);
console.log('staff by origin: ' + mix.line);
if (mix.chips === '(none)' || mix.line === '(none)') { console.log('  ^ the staff split did not render'); process.exitCode = 1; }

// tapping that line lists the countries
await page.click('.hero [data-staffmix]');
await page.waitForSelector('.ddModal', { timeout: 6000 });
const countries = await page.$$eval('.ddRow', els => els.map(x => x.textContent.trim().replace(/\s+/g, ' ')));
console.log('countries:       ' + countries.join(' | '));
if (countries.length !== 2) { console.log('  ^ expected one row per country'); process.exitCode = 1; }
await page.click('#ddClose');
await page.waitForTimeout(300);

// 4c. Base is ministry stats — the Siem Reap check-in chart lives on
// Health instead (see the HEALTH TAB section below), never here, for
// either campus.
console.log('\nSR chart on Base (any campus): ' +
  await page.evaluate(() => document.querySelector('.srLineChart, [data-sropen]') ? 'WRONG, shows on Base' : 'not shown (correct)'));

// 5. tapping a figure opens the breakdown
await page.click('#main .stat[data-drill-metric="Salvations"]');
await page.waitForSelector('.ddModal', { timeout: 6000 });
await page.waitForTimeout(400);
console.log('\ndrill title: ' + await page.$eval('.ddHead h3', e => e.textContent));
console.log('drill rows:  ' + (await page.$$eval('.ddRow', e => e.map(x => x.textContent.trim().replace(/\s+/g, ' ')))).join('\n             '));
await page.screenshot({ path: OUT + 'base-drill.png' });
await page.click('#ddClose');
await page.waitForTimeout(300);
console.log('closes:      ' + await page.evaluate(() => !document.querySelector('.ddModal')));

// 6. a base-wide figure must pool ministries, not just one
await page.click('#main .heroSubRow');
await page.waitForSelector('.ddModal', { timeout: 6000 });
await page.waitForTimeout(300);
const heroRows = await page.$$eval('.ddRow .ddRowHead span:first-child', e => e.map(x => x.textContent.trim()));
console.log('hero salvations pooled from: ' + heroRows.join(' + '));
await page.click('#ddClose');

// 7. a quarter chip drills into that quarter only
await page.click('#main .qRow span.drillable');
await page.waitForSelector('.ddModal', { timeout: 6000 });
await page.waitForTimeout(300);
console.log('quarter chip title: ' + await page.$eval('.ddHead h3', e => e.textContent));
await page.click('#ddClose');


// 9. no OKR block on Base + full-page screenshot
console.log('OKR block on Base: ' + await page.evaluate(() => document.body.innerText.includes('OKRs')));
await page.screenshot({ path: OUT + 'base-full.png', fullPage: true });

// 10. the department explorer switches and its rows drill
const before = await page.$eval('#baseDeptSel', el => el.value);
await page.selectOption('#baseDeptSel', 'Youth Education');
await page.waitForTimeout(1000);
console.log('\ndept picker: ' + before + ' -> ' + await page.$eval('#baseDeptSel', el => el.value));
console.log('ministries shown: ' + (await page.$$eval('#main .card .row[style*="border-bottom:2px"] .rowName', e => e.map(x => x.textContent.trim()))).join(', '));
const ydcRow = await page.$('#main .row.drillable[data-drill-ministry="YDC"][data-drill-metric="Youth Enrolled"]');
console.log('a ministry row is drillable: ' + !!ydcRow);
if (ydcRow) {
  await ydcRow.click();
  await page.waitForSelector('.ddModal', { timeout: 6000 });
  await page.waitForTimeout(300);
  console.log('  -> ' + await page.$eval('.ddHead h3', e => e.textContent) + ' | ' + await page.$eval('.ddWeeks', e => e.textContent.trim()));
  await page.click('#ddClose');
}

// 10a. Rocks (they replaced the OKRs): off Base, on My Ministry's Rocks tab, and on a teammate's page
const need = (name, cond, extra) => { console.log((cond ? 'ok   ' : 'FAIL ') + name + (cond || extra === undefined ? '' : '  → ' + extra)); if (!cond) process.exitCode = 1; };
console.log('\n=== ROCKS ===');
need('no OKR or Rocks heading on Base', !(await page.evaluate(() => Array.from(document.querySelectorAll('#main h3')).some(h => /OKR|Rocks/.test(h.textContent)))));
const tabs = await page.$$eval('nav.bottom button', b => b.map(x => x.textContent.trim()));
console.log('tabs (no OKR tab):    ' + tabs.join(' | '));
need('the bottom bar has no OKR or Rocks tab of its own', !tabs.some(x => /OKR|Rocks/.test(x)));

await page.click('nav.bottom [data-tab="week"]');
await page.waitForTimeout(1100);
console.log('\n-- My Ministry → Rocks --');
await page.click('nav.bottom [data-tab="ministry"]'); await page.waitForTimeout(400); await mmGo(page, 'okr');   // Rocks: the tab's key is still 'okr'
await page.waitForTimeout(1100);
const rkHead = await page.$$eval('#main h3, #main h2', e => e.map(x => x.textContent.trim()).filter(x => /Main quests/.test(x)).join(', '));
need('the tab is headed with the quarter’s Main quests, not OKRs', new RegExp('Q' + Q + ' Main quests').test(rkHead) && !/OKR/.test(await page.$eval('#main', e => e.innerText)), rkHead);
const mineRocks = await page.$$eval('[data-rkscope$="|Community Service|Outreach Teams"] .lmName', e => e.map(x => x.textContent));
need('my ministry’s rocks are on it', mineRocks.join() === 'Every outreach team leaves a village with a church contact', mineRocks.join());
need('another department’s rocks are not', !(await page.evaluate(() => /YDC students/.test(document.getElementById('rocksTab').innerText))));
need('no key results: three buttons a rock, and one slider for how far along (Nov 2026, Andrew)', (await page.$$('[data-rock="k1"] .lmSt')).length === 3 && (await page.$$('[data-rock="k1"] input[type=range]')).length === 1 && !(await page.$('#rocksTab .kr, #rocksTab .okrCard')));
await page.screenshot({ path: OUT + 'me-rocks.png', fullPage: true });

// add, mark, edit, delete — the whole of what a rock can do
await page.fill('[data-rkadd$="|Community Service|Outreach Teams"]', 'Plant a church in every village we reach');
await page.click('[data-rkaddbtn$="|Community Service|Outreach Teams"]'); await page.waitForTimeout(900);
let sv = ROCK_SAVES[ROCK_SAVES.length - 1];
need('one line adds a rock for my ministry, this quarter, mine', sv && sv.title === 'Plant a church in every village we reach' && sv.dept === 'Community Service' && sv.ministry === 'Outreach Teams' && sv.owner === 'st1' && sv.q === Q && sv.campus === P, JSON.stringify(sv));
need('… and it shows', (await page.$$eval('#rocksTab .lmName', e => e.map(x => x.textContent))).includes('Plant a church in every village we reach'));
const newId = ROCK_STORE[ROCK_STORE.length - 1].id;
await page.click('[data-rockst="' + newId + '|off"]'); await page.waitForTimeout(900);
sv = ROCK_SAVES[ROCK_SAVES.length - 1];
need('a tap marks it off track', sv.id === newId && sv.status === 'off' && await page.$eval('[data-rockst="' + newId + '|off"]', b => b.classList.contains('sel')));
await page.click('[data-rockedit="' + newId + '"]'); await page.waitForTimeout(500);
need('Edit opens its form with the title in it', (await page.$eval('[data-rkf="title"]', e => e.value)) === 'Plant a church in every village we reach');
await page.fill('[data-rkf="title"]', 'Plant a church in every village (revised)');
await page.click('#rkSave'); await page.waitForTimeout(900);
need('the new title is saved and shown', ROCK_SAVES[ROCK_SAVES.length - 1].title === 'Plant a church in every village (revised)' && (await page.$$eval('#rocksTab .lmName', e => e.map(x => x.textContent))).some(x => /revised/.test(x)));
page.on('dialog', d => d.accept());
const beforeDel = await page.$$eval('#rocksTab [data-rock]', e => e.length);
await page.click('[data-rockedit="' + newId + '"]'); await page.waitForTimeout(400);
await page.click('#rkDel'); await page.waitForTimeout(600);
if (await page.$('#askYes')) { await page.click('#askYes'); await page.waitForTimeout(900); }
const afterDel = await page.$$eval('#rocksTab [data-rock]', e => e.length);
need('the form’s last button takes the rock away', afterDel === beforeDel - 1 && !ROCK_STORE.some(k => k.id === newId), beforeDel + ' -> ' + afterDel);
await page.screenshot({ path: OUT + 'rocks-editor.png', fullPage: true });

console.log('\n-- a teammate in Team --');
await page.click('nav.bottom [data-tab="team"]');
await page.waitForTimeout(1100);
const card = await page.$('#main [data-person]');
console.log('directory has people: ' + !!card);
if (card) {
  await card.click();
  await page.waitForTimeout(1200);
  console.log('their name:      ' + await page.$eval('.pcard .pname', e => e.textContent.trim()));
  const ph = await page.$$eval('#main h3', e => e.map(x => x.textContent.trim()).filter(x => /Main quests|OKR/.test(x)).join(', '));
  need('their page is headed with the quarter’s Main quests', /Main quests/.test(ph) && !/OKR/.test(ph), ph);
  console.log('focus label:     ' + await page.$eval('.focusCard .fLabel', e => e.textContent.trim()).catch(() => '(no focus card)'));
  console.log('goals heading:   ' + await page.$$eval('#main h3', e => e.map(x => x.textContent.trim()).filter(x => /goals/i.test(x)).join(', ')));
  const theirs = await page.$$eval('[data-rkperson] .lmName, [data-rkteam] .lmName', e => e.map(x => x.textContent));
  need('their own rock and their ministry’s — not the reader’s', theirs.join(' | ') === 'YDC students know they are known | A second classroom', theirs.join(' | '));
  need('a teammate’s page stays read-only: a badge, nothing to press', !(await page.$('[data-rockst], [data-rockedit], [data-rkadd]')) && (await page.$$('.rkBadge')).length === 2);
  await page.screenshot({ path: OUT + 'person-rocks.png', fullPage: true });
}

// 10d. Health: the weekly form, history with trends, anonymous base average
console.log('\n=== HEALTH TAB ===');
await page.click('nav.bottom [data-tab="health"]');
await page.waitForTimeout(1200);
console.log('sections: ' + (await page.$$eval('#main h3', e => e.map(x => x.textContent.trim()))).join(' / '));
console.log('week nav present: ' + await page.evaluate(() => !!document.querySelector('#healthPrevWeek')));

// the one-time Siem Reap check-in import: Poipet never sees it (no data for
// that campus, so it keeps the plain Base Health list), Siem Reap gets the
// chart INSTEAD of that list — a line chart, a bar per question, and
// tapping a question opens its own trend underneath it.
console.log('\nSR chart for Poipet: ' +
  await page.evaluate(() => document.querySelector('.srLineChart, [data-sropen]') ? 'WRONG, shows for Poipet' : 'not shown (correct)'));
console.log('Poipet keeps the plain Base Health list: ' +
  await page.evaluate(() => !!document.querySelector('#healthScopeSel')));
await page.evaluate(() => { S.me.campus = 'siemreap'; S.srScope = 'quarter'; S.srQuarter = 2; render(); });
await page.waitForTimeout(1000);
console.log('Siem Reap drops the plain Base Health list: ' +
  await page.evaluate(() => !document.querySelector('#healthScopeSel')));
console.log('SR line chart present: ' + await page.evaluate(() => !!document.querySelector('.srLineChart path')));
const srBarCount = await page.$$eval('[data-sropen]', els => els.length);
console.log('SR bar rows: ' + srBarCount);
if (srBarCount) {
  await (await page.$$('[data-sropen]'))[0].click();
  await page.waitForTimeout(700);
  console.log('tap a question -> its own trend opens: ' + await page.evaluate(() => !!document.querySelector('.srBarChart .srLineChart path')));
}

// Base Health for Siem Reap used to be quarter-only; it now has the same
// Month/Quarter/Year View picker the generic Base health section uses.
console.log('\nSR View picker options: ' +
  await page.evaluate(() => [...document.querySelectorAll('#srScopeSel option')].map(o => o.value).join(',')));
console.log('quarter scope shows #srQSel, not #srMSel: ' +
  await page.evaluate(() => !!document.querySelector('#srQSel') && !document.querySelector('#srMSel')));
await page.evaluate(() => { S.srScope = 'month'; S.srMonth = 7; S.srOpenQ = null; render(); });
await page.waitForTimeout(700);
console.log('month scope shows #srMSel, not #srQSel: ' +
  await page.evaluate(() => !!document.querySelector('#srMSel') && !document.querySelector('#srQSel')));
console.log('SR month line chart present: ' + await page.evaluate(() => !!document.querySelector('.srLineChart path')));
await page.evaluate(() => { S.srScope = 'year'; S.srOpenQ = null; render(); });
await page.waitForTimeout(700);
console.log('year scope shows neither #srQSel nor #srMSel: ' +
  await page.evaluate(() => !document.querySelector('#srQSel') && !document.querySelector('#srMSel')));
console.log('SR year line chart present: ' + await page.evaluate(() => !!document.querySelector('.srLineChart path')));
console.log('SR year bar rows >= quarter bar rows: ' +
  await page.evaluate((n) => document.querySelectorAll('[data-sropen]').length >= n, srBarCount));

await page.evaluate(() => { S.me.campus = 'poipet'; S.srScope = 'quarter'; S.srQuarter = null; S.srMonth = null; S.srOpenQ = null; render(); });
await page.waitForTimeout(600);

// an unanswered week shows a start button, not the form itself — same
// arrow/pill week nav as Weekly Goals, jumped straight there by state rather
// than clicking Prev N times.
await page.evaluate((wk) => { S.healthWeek = wk; S.weekDraft = null; S.weekDraftFor = null; S.weekForm = null; render(); }, NOWWK - 5);
await page.waitForTimeout(900);
console.log('\nunanswered week -> start button, no form yet: ' +
  await page.evaluate(() => !!document.querySelector('#weekStart') && !document.querySelector('#weekForm')));
await page.click('#weekStart'); await page.waitForTimeout(700);
console.log('tap it -> form opens: ' + await page.evaluate(() => !!document.querySelector('#weekForm')));
console.log('  1-10 questions: ' + await page.$$eval('#weekForm [data-wslide]', e => e.length));
console.log('  yes/no questions: ' + await page.$$eval('#weekForm .seg', e => e.length));
console.log('  hour boxes: ' + await page.$$eval('#weekForm [data-wnum]', e => e.length));

// submitting with the scales unanswered is refused — sliders show a default
// position but don't count as answered until dragged
await page.click('#weekSubmit'); await page.waitForTimeout(700);
console.log('  incomplete refused: ' + await page.evaluate(() => !!document.querySelector('#weekForm')));

// fill it in and submit
for (const [q, v] of [['lonely', 2], ['clarity', 9], ['growth', 8]]) {
  await page.$eval(`[data-wslide="${q}"]`, (el, val) => {
    el.value = val; el.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
  await page.waitForTimeout(250);
}
await page.fill('[data-wnum="langHours"]', '3');
await page.dispatchEvent('[data-wnum="langHours"]', 'change');
for (const q of ['oneOnOne', 'exercise', 'quietTime', 'sharedFaith', 'sabbath']) {
  await page.click(`[data-wyn="${q}|1"]`); await page.waitForTimeout(200);
}
for (const q of ['porn', 'debt']) { await page.click(`[data-wyn="${q}|0"]`); await page.waitForTimeout(200); }
await page.click('#weekSubmit'); await page.waitForTimeout(2200);
console.log('\nafter submit, form and start button both gone: ' +
  await page.evaluate(() => !document.querySelector('#weekForm') && !document.querySelector('#weekStart')));
console.log('after submit, score: ' + await page.$eval('#main .pctBig', e => e.textContent.trim()));
console.log('  marked hand-entered: ' + await page.evaluate(() =>
  /weekly check-in/i.test(document.querySelector('#main .card').innerText)));
console.log('  "Against last week" rows: ' + await page.evaluate(() => {
  const h = Array.from(document.querySelectorAll('#main h3')).find(x => /Against last week/.test(x.textContent));
  return h ? h.nextElementSibling.querySelectorAll('.row').length : 0;
}));
console.log('  trend badges present: ' + await page.$$eval('#main .trend', e => e.length));
console.log('  My weeks rows: ' + await page.evaluate(() => {
  const h = Array.from(document.querySelectorAll('#main h3')).find(x => /My weeks/.test(x.textContent));
  return h ? h.nextElementSibling.querySelectorAll('.row').length : 0;
}));
console.log('  base aggregate rows: ' + await page.evaluate(() => {
  const h = Array.from(document.querySelectorAll('#main h3')).find(x => /Base health/.test(x.textContent));
  return h ? h.nextElementSibling.nextElementSibling.querySelectorAll('.row').length : 0;
}));
console.log('  anonymity stated: ' + await page.evaluate(() =>
  Array.from(document.querySelectorAll('#main .hint')).some(x => /no names/i.test(x.textContent))));
await page.screenshot({ path: OUT + 'health-weekly.png', fullPage: true });

// editing an answered week reopens with the answers in place
await page.click('#weekEdit'); await page.waitForTimeout(800);
console.log('\nedit reopens prefilled: ' + await page.evaluate(() => {
  const sl = document.querySelector('[data-wslide="clarity"]');
  return !!sl && Number(sl.value) === 9;
}));

// a week WITH a previous week shows progress/regress per question
await page.evaluate((wk) => { S.healthWeek = wk; S.weekDraft = null; S.weekDraftFor = null; S.weekForm = null; render(); }, NOWWK);
await page.waitForTimeout(1000);
console.log('\nweek ' + NOWWK + ' (has a prior week):');
console.log('  trend badges: ' + await page.$$eval('#main .trend', e => e.length));
console.log('  sample: ' + await page.evaluate(() => {
  const h = Array.from(document.querySelectorAll('#main h3')).find(x => /Against last week/.test(x.textContent));
  if (!h) return 'no section';
  return Array.from(h.nextElementSibling.querySelectorAll('.row')).slice(0, 3)
    .map(r => r.textContent.trim().replace(/\s+/g, ' ')).join('  |  ');
}));
console.log('  up vs down badges: ' + await page.$$eval('#main .trend', e => {
  const u = e.filter(x => x.classList.contains('up')).length;
  const d = e.filter(x => x.classList.contains('down')).length;
  const f = e.filter(x => x.classList.contains('flat')).length;
  return u + ' up, ' + d + ' down, ' + f + ' flat';
}));

// 10b. Khmer toggle over the new markup
// a week WITH a previous week shows progress/regress per question
await page.evaluate((wk) => { S.healthWeek = wk; S.weekDraft = null; S.weekDraftFor = null; S.weekForm = null; render(); }, NOWWK);
await page.waitForTimeout(1000);
console.log('\nweek ' + NOWWK + ' (has a prior week):');
console.log('  trend badges: ' + await page.$$eval('#main .trend', e => e.length));
console.log('  sample: ' + await page.evaluate(() => {
  const h = Array.from(document.querySelectorAll('#main h3')).find(x => /Against last week/.test(x.textContent));
  if (!h) return 'no section';
  return Array.from(h.nextElementSibling.querySelectorAll('.row')).slice(0, 3)
    .map(r => r.textContent.trim().replace(/\s+/g, ' ')).join('  |  ');
}));
console.log('  up vs down badges: ' + await page.$$eval('#main .trend', e => {
  const u = e.filter(x => x.classList.contains('up')).length;
  const d = e.filter(x => x.classList.contains('down')).length;
  const f = e.filter(x => x.classList.contains('flat')).length;
  return u + ' up, ' + d + ' down, ' + f + ' flat';
}));

// 10b. Khmer toggle over the new markup
await page.click('#langBtn');
await page.waitForTimeout(900);
console.log('Khmer toggle ok:   ' + await page.evaluate(() => /[ក-៿]/.test(document.body.innerText)));

console.log('\nERRORS: ' + (errors.length ? '\n' + errors.join('\n') : 'none'));
await browser.close();
server.close();
/* process.exitCode is how the drift checks above fail — a bare
   process.exit(errors.length ? 1 : 0) threw their verdict away, so every one of
   them could only ever print. */
process.exit(errors.length || process.exitCode ? 1 : 0);
