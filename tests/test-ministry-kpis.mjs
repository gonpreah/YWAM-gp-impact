/* Every KPI the dashboard asks of a ministry, on that ministry's own page.

   My week carries the whole log form now, split by how each number behaves:

     · counts (sum)            — typed per DAY, rolled into the week by the server
     · levels + scores (latest/avg) — typed once for the WEEK, carried forward

   The split is the part that has to hold. A headcount written as a daily row is
   wrong twice: you do not add up students, and the daily roll-up owns any metric
   it touches, so the two writers would fight over the same weekly cell. This
   drives the real pages and captures what they send. */
import { weekYearOf } from './clock.mjs';
import { PUBLIC, CHROMIUM, SCORECARD_FIRST, ALL_NUMBERS } from './env.mjs';
import { chromium, devices } from 'playwright';
import { pinAll } from './clock.mjs';
/* one fixed moment (a Friday in Cambodia, mid-November): on the real clock, 28-31 December are week 1 of the next year, where there is
   no "last week" to compare with and this week's goals start empty (Dec 2026). */
await pinAll(process.env.GP_TEST_NOW ? process.env.GP_TEST_NOW + 'T10:00:00+07:00' : '2026-11-20T10:00:00+07:00');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = PUBLIC;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer(function (req, res) {
  const f = path.join(ROOT, req.url.split('?')[0]);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' });
  res.end(fs.readFileSync(f));
});
await new Promise(r => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

/* Sreilea runs the Cafe: Days Open / Cups Sold / Customers Served / Gospel
   Conversations / Salvations are counts, and the money ones are levels — so this
   ministry exercises both cards and the $ format at once. */
/* (Dec 2026: the Cafe's own tool fills its numbers and it has no Scorecard to type into — so this page is a ministry
   with the Cafe's numbers laid on it: Skills Training › HR, its own four hidden.) */
const ME = { id: 'st1', name: 'Sreilea Chan', username: 'sreilea', campus: 'siemreap',
  dept: 'Skills Training', ministry: 'HR', role: 'Cafe manager', photo: '', mentorId: '',
  staffType: 'ministry', country: 'Cambodia' };

const WK = (function () {           // the page's own week maths, mirrored
  const d = new Date(), y = d.getFullYear();
  const jan1 = new Date(y, 0, 1);
  const monW1 = new Date(y, 0, 1 - ((jan1.getDay() + 6) % 7));
  return Math.max(1, Math.min(52, Math.floor((d - monW1) / (7 * 86400000)) + 1));
})();
const LASTWK = WK - 1;

/* Deliberately: the money levels were last recorded LAST week and never this
   week, which is exactly the case carry-forward exists for. */
const MINISTRY = {
  ok: true, campus: ME.campus, dept: ME.dept, ministry: ME.ministry,
  entries: {
    'Cups Sold': { [WK]: 286, [LASTWK]: 270 },
    'Days Open': { [WK]: 5 },
    'Total in Bank Account ($)': { [LASTWK]: 1450 },
    // up on last week; expenses are DOWN, which has to read as good news
    'Weekly Profit ($)': { [WK]: 140, [LASTWK]: 120 },
    'Weekly Expenses ($)': { [WK]: 280, [LASTWK]: 300 },
    'Gospel Conversations': { [WK]: 10 },          // first week ever: nothing to compare
  },
  daily: { 'Cups Sold': { [todayStr()]: 55 } },
  pins: ['Cups Sold', 'Days Open', 'Customers Served', 'Gospel Conversations'],
};
function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}

const BOOT = {
  ok: true, staff: ME, profile: { phone: '', joined: '', debt: false, mentorStatus: '' },
  roster: [ME], logs: [], habits: null, mentees: [], mentorRequests: [],
  goals: [], checkins: [], trips: { ok: true, trips: [], years: {} }, tripRequests: [],
  ministry: MINISTRY,
  base: { leader: false, entries: {}, okrs: [], survey: [], roster: [ME],
    metricOverrides: [{ campus: 'siemreap', dept: 'Skills Training', ministry: 'HR', hidden: ['Contracts Signed','Candidates Followed Up','Interviews Held','New Staff Welcomed'], custom: ['Days Open','Cups Sold','Customers Served','Gospel Conversations','Salvations','Weekly Profit ($)','Weekly Expenses ($)','Total in Bank Account ($)'], cadence: {} }] },
};

const sent = [];
const browser = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await browser.newContext(devices['iPhone 13']);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
/* The font stylesheet is deliberately aborted above, so its failure is this
   test's own doing, not the page's. */
page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_FAILED/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
await page.route('**fonts.g**', r => r.abort());
await page.route('**/api', function (r) {
  const b = r.request().postDataJSON() || {};
  sent.push(b);
  let out = { ok: false, err: 'unstubbed:' + b.fn };
  if (b.fn === 'getMyBoot') out = BOOT;
  else if (b.fn === 'getData') out = BOOT.base;
  else if (b.fn === 'saveMyKpiDay' || b.fn === 'saveMyMinistry') out = MINISTRY;
  r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
});
await page.addInitScript(SCORECARD_FIRST);
await page.addInitScript(ALL_NUMBERS);   // the whole list, not only the core numbers   // this test is about the Scorecard: start the visit on it, not on Today
await page.addInitScript(() => (localStorage.setItem('gp-staff', JSON.stringify({ user: 'sreilea', pin: '1234' }))));
await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
await page.waitForSelector('nav.bottom button', { timeout: 15000 });
await page.click('nav.bottom button:nth-child(1)');          // My week
await page.click('nav.bottom [data-tab="ministry"]');                        // My Ministry — its own full page now
await page.waitForTimeout(300);
// the metric form is folded behind one button now; it opens every section
/* the boxes open on their own for a week with nothing in yet; tap only if they are folded */
if (!/Hide the metric form/.test(await page.$eval('#kpiInputBtn', b => b.textContent))) await page.click('#kpiInputBtn');
await page.waitForSelector('#kpiDayCard', { timeout: 10000 });
await page.waitForTimeout(400);

const modeOf_ = (pairs, metric) => (pairs.find(x => x.slice(0, metric.length + 1) === metric + ':') || '').split(':').pop();

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}

/* ---------- 1. every metric the ministry has is reachable ---------- */
{
  await page.click('#kpiShowAll').catch(() => {});
  await page.waitForTimeout(300);
  const shown = await page.evaluate(() => ({
    day: [].map.call(document.querySelectorAll('[data-kpi]'), i => i.getAttribute('data-kpi')),
    week: [].map.call(document.querySelectorAll('[data-kpiweek]'), i => i.getAttribute('data-kpiweek')),
  }));
  const all = await page.evaluate(() => metricsFor('siemreap', 'Skills Training', 'HR'));
  const together = shown.day.concat(shown.week).sort();
  ok('the ministry’s whole metric list is on the page',
    JSON.stringify(together) === JSON.stringify(all.slice().sort()),
    together.length + ' of ' + all.length);
  /* Which card each one lands in is the decision under test. */
  ok('counts are in the daily card', shown.day.indexOf('Cups Sold') > -1 && shown.day.indexOf('Days Open') > -1);
  /* Which side a metric falls on is modeOf()'s call, not a guess about the name:
     a bank balance is a level, while a weekly profit accumulates over the year and
     is a count — exactly as the dashboard reads them. */
  const modes = await page.evaluate(ms => ms.map(m => m + ':' + modeOf(m)), all);
  ok('levels are in the weekly card, counts are not',
    shown.week.every(m => modeOf_(modes, m) !== 'sum') && shown.day.every(m => modeOf_(modes, m) === 'sum'),
    'week: ' + shown.week.join(', '));
  ok('the bank balance is a level', shown.week.indexOf('Total in Bank Account ($)') > -1, shown.week.join(', '));
  ok('weekly profit is a count, like the dashboard reads it', shown.day.indexOf('Weekly Profit ($)') > -1);
  ok('no metric appears in both', shown.day.every(m => shown.week.indexOf(m) === -1));
}

/* ---------- 2. the numbers that carry over, carry over ---------- */
{
  const carried = await page.evaluate(() => {
    const out = {};
    document.querySelectorAll('[data-kpiweek]').forEach(function (i) {
      out[i.getAttribute('data-kpiweek')] = { value: i.value, carried: i.hasAttribute('data-carried') };
    });
    return out;
  });
  ok('last week’s bank balance is filled in already',
    carried['Total in Bank Account ($)'].value === '1450', JSON.stringify(carried['Total in Bank Account ($)']));
  ok('and is marked as carried rather than typed',
    carried['Total in Bank Account ($)'].carried === true);
  const sub = await page.evaluate(() =>
    [].find.call(document.querySelectorAll('#kpiWeekCard .row'),
      r => /Total in Bank/.test(r.textContent)).querySelector('.rowSub').textContent.trim());
  ok('the row says where the figure came from', /carried from week\s*' + LASTWK + '/.test(sub) || /carried from week/.test(sub), sub);
  ok('money keeps its format', /\$1,450/.test(sub), sub);
}

/* ---------- 2b. a headcount carries across the year boundary ---------- */
/*  The reported bug: a level that barely changes had nothing to carry, because
    `entries` is scoped to this year and the figure was last typed in December.
    The server answers with a `prev` map that looks past the year line; this is
    the page using it. Its own context, because the fixture has to have NOTHING
    for the metric this year. */
{
  const c3 = await browser.newContext(devices['iPhone 13']);
  const p3 = await c3.newPage();
  const LASTYEAR = new Date().getFullYear() - 1;
  const M3 = {
    ok: true, campus: ME.campus, dept: ME.dept, ministry: ME.ministry,
    entries: { 'Cups Sold': { [WK]: 12 } },        // nothing at all for the bank balance
    daily: {},
    prev: { 'Total in Bank Account ($)': { year: LASTYEAR, week: 50, value: 1450 } },
    pins: [],
  };
  await p3.route('**fonts.g**', r => r.abort());
  await p3.route('**/api', function (r) {
    const b = r.request().postDataJSON() || {};
    sent.push(b);
    let out = { ok: false, err: 'unstubbed:' + b.fn };
    if (b.fn === 'getMyBoot') out = { ...BOOT, ministry: M3 };
    else if (b.fn === 'getData') out = BOOT.base;
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
  });
  await p3.addInitScript(SCORECARD_FIRST);
  await p3.addInitScript(ALL_NUMBERS);   // the whole list, not only the core numbers   // this test is about the Scorecard: start the visit on it, not on Today
  await p3.addInitScript(() => (localStorage.setItem('gp-staff', JSON.stringify({ user: 'sreilea', pin: '1234' }))));
  await p3.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await p3.waitForSelector('nav.bottom button', { timeout: 15000 });
  await p3.click('nav.bottom button:nth-child(1)');
  await p3.click('nav.bottom [data-tab="ministry"]');
  await p3.waitForTimeout(300);
/* the boxes open on their own for a week with nothing in yet; tap only if they are folded */
  if (!/Hide the metric form/.test(await p3.$eval('#kpiInputBtn', b => b.textContent))) await p3.click('#kpiInputBtn');
  await p3.waitForSelector('#kpiWeekCard', { timeout: 10000 });

  const bank = await p3.$eval('input[data-kpiweek="Total in Bank Account ($)"]',
    i => ({ value: i.value, carried: i.hasAttribute('data-carried') }));
  ok('a figure last typed in December still fills in the new year',
    bank.value === '1450' && bank.carried === true, JSON.stringify(bank));

  const sub = await p3.evaluate(() =>
    [].find.call(document.querySelectorAll('#kpiWeekCard .row'),
      r => /Total in Bank/.test(r.textContent)).querySelector('.rowSub').textContent.trim());
  ok('and says which year it came from, not just which week',
    sub.indexOf('carried from week 50, ' + LASTYEAR) > -1, sub);
  /* "now" would otherwise read as blank, because this year holds nothing. */
  ok('the current figure reads as the carried one, not empty', /\$1,450/.test(sub), sub);

  /* Saving is what makes the carry real: the week has to be written. */
  sent.length = 0;
  await p3.click('#saveKpiWeekBtn');
  await p3.waitForTimeout(600);
  const wkCall = sent.find(s => s.fn === 'saveMyMinistry');
  const w = wkCall && wkCall.args[3].find(u => u.metric === 'Total in Bank Account ($)');
  ok('and the carried figure is written into this week', !!w && w.value === 1450,
    w && String(w.value));

  /* The rule itself, on the page's own helper: this year first, the cross-year
     map only when this year knows nothing earlier, and never a week that has
     not happened yet. */
  const rule = await p3.evaluate(wk => {
    const map = { M: { year: weekYearOf(new Date()) - 1, week: 50, value: 1450 } };
    return {
      thisYearWins: prevLevel_({ [wk - 1]: 99 }, wk, 'M', map),
      crossYear: prevLevel_({}, wk, 'M', map),
      nothing: prevLevel_({}, wk, 'M', {}),
      notAhead: prevLevel_({}, 2, 'M', { M: { year: weekYearOf(new Date()), week: 30, value: 5 } }),
    };
  }, WK);
  ok('this year’s own earlier week beats the cross-year map',
    rule.thisYearWins && rule.thisYearWins.value === 99, JSON.stringify(rule.thisYearWins));
  ok('the cross-year map is used when this year has nothing earlier',
    rule.crossYear && rule.crossYear.value === 1450 && rule.crossYear.year === LASTYEAR,
    JSON.stringify(rule.crossYear));
  ok('a metric nobody ever logged carries nothing', rule.nothing === null, JSON.stringify(rule.nothing));
  ok('a later week this year is never carried backwards', rule.notAhead === null, JSON.stringify(rule.notAhead));
  await c3.close();
}

/* ---------- 3. a count says what the week becomes ---------- */
{
  const before = await page.evaluate(() =>
    [].find.call(document.querySelectorAll('#kpiDayCard .row'), r => /Cups Sold/.test(r.textContent))
      .querySelector('.rowSub').textContent.trim());
  ok('a count shows the week total so far', /286/.test(before), before);
  await page.fill('#kpiDayCard input[data-kpi="Cups Sold"]', '60');
  await page.waitForTimeout(200);
  const after = await page.evaluate(() =>
    [].find.call(document.querySelectorAll('#kpiDayCard .row'), r => /Cups Sold/.test(r.textContent))
      .querySelector('.newTot').textContent.trim());
  /* 286 already includes today's saved 55, so replacing today with 60 makes 291 —
     not 346. Counting today twice is the bug this assertion exists for. */
  ok('typing today updates the week without double-counting today', after === '→ 291', JSON.stringify(after));
}

/* ---------- 3b. last week, next to this week ---------- */
{
  const rows = await page.evaluate(() => {
    const out = {};
    document.querySelectorAll('#kpiDayCard .row, #kpiWeekCard .row').forEach(function (r) {
      const name = r.querySelector('.rowName');
      const sub = r.querySelector('.rowSub');
      if (name && sub) out[name.textContent.trim()] = { text: sub.textContent.trim(), html: sub.innerHTML };
    });
    return out;
  });
  const profit = rows['Weekly Profit ($)'] || { text: '(missing)', html: '' };
  ok('a count shows last week beside this week', / last week \$120/.test(profit.text), profit.text);
  ok('and which way it went, in percent', /▲ 17%/.test(profit.text), profit.text);
  ok('a rise in profit reads as good news', /class="trend up"/.test(profit.html));

  /* The one that would be wrong if the badge just followed the arrow: spending
     less is better, so a fall has to be green. */
  const exp = rows['Weekly Expenses ($)'] || { text: '(missing)', html: '' };
  ok('expenses falling is shown as good news', /class="trend up"/.test(exp.html) && /▼ 7%/.test(exp.text), exp.text);

  /* A first week has no baseline. Inventing zero would print "▲ 100%" and mean
     nothing. */
  const first = rows['Gospel Conversations'] || { text: '(missing)', html: '' };
  ok('a first week says nothing about a rise', !/last week/.test(first.text) && !/trend/.test(first.html), first.text);

  ok('cups sold compares too', / last week 270/.test((rows['Cups Sold'] || {}).text || ''), (rows['Cups Sold'] || {}).text);
}

/* ---------- 4. each card writes through its own door ---------- */
{
  sent.length = 0;
  await page.click('#saveKpiBtn');
  await page.waitForTimeout(600);
  const day = sent.find(s => s.fn === 'saveMyKpiDay');
  ok('the daily card saves the day', !!day, day && JSON.stringify(day.args[2]));
  ok('and sends only counts, every one as sum mode',
    !!day && day.args[3].length > 0 && day.args[3].every(u => u.mode === 'sum'),
    day && day.args[3].map(u => u.metric + ':' + u.mode).join(', '));
  const dayModes = await page.evaluate(ms => ms.map(m => m + ':' + modeOf(m)),
    day ? day.args[3].map(u => u.metric) : []);
  ok('no level is ever written as a day',
    dayModes.every(x => x.split(':').pop() === 'sum'), dayModes.join(', '));

  sent.length = 0;
  await page.waitForSelector('#saveKpiWeekBtn');
  await page.click('#saveKpiWeekBtn');
  await page.waitForTimeout(600);
  const wkCall = sent.find(s => s.fn === 'saveMyMinistry');
  ok('the weekly card saves the week', !!wkCall && wkCall.args[2] === WK, wkCall && 'week ' + wkCall.args[2]);
  const names = wkCall ? wkCall.args[3].map(u => u.metric) : [];
  ok('it sends the levels', names.indexOf('Total in Bank Account ($)') > -1, names.join(', '));
  ok('it sends no counts', names.every(m => ['Cups Sold', 'Days Open', 'Customers Served'].indexOf(m) === -1));
  /* A carried figure has to be written, or "unchanged" would read as "no data"
     for that week and the carry-forward would never become real. */
  const bank = wkCall && wkCall.args[3].find(u => u.metric === 'Total in Bank Account ($)');
  ok('a carried figure is written for this week too', !!bank && bank.value === 1450, bank && String(bank.value));
}

/* ---------- 5. typing survives a re-render ---------- */
{
  await page.fill('#kpiWeekCard input[data-kpiweek="Total in Bank Account ($)"]', '1500');
  await page.evaluate(() => render());
  await page.waitForTimeout(300);
  const kept = await page.$eval('#kpiWeekCard input[data-kpiweek="Total in Bank Account ($)"]', i => i.value);
  ok('a number typed into the week is not lost by a re-render', kept === '1500', kept);
  const delta = await page.evaluate(() =>
    [].find.call(document.querySelectorAll('#kpiWeekCard .row'), r => /Total in Bank/.test(r.textContent))
      .querySelector('.rowSub').textContent.trim());
  /* 1500 typed against last week's 1450 — the row should say what changed, in the
     metric's own format, without waiting for a save. */
  ok('and the change against last week is shown', /▲ \$50/.test(delta), delta);
}

/* ---------- 6. a 1-10 score is bounded, not free ---------- */
{
  await ctx.close();
  const c2 = await browser.newContext(devices['iPhone 13']);
  const p2 = await c2.newPage();
  const ME2 = { ...ME, dept: 'Skills Training', ministry: 'Culinary' };
  await p2.route('**fonts.g**', r => r.abort());
  await p2.route('**/api', function (r) {
    const b = r.request().postDataJSON() || {};
    let out = { ok: false };
    if (b.fn === 'getMyBoot') out = { ...BOOT, staff: ME2, roster: [ME2],
      ministry: { ok: true, campus: ME2.campus, dept: ME2.dept, ministry: ME2.ministry, entries: {}, daily: {}, pins: [] } };
    else if (b.fn === 'getData') out = BOOT.base;
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
  });
  await p2.addInitScript(SCORECARD_FIRST);
  await p2.addInitScript(ALL_NUMBERS);   // the whole list, not only the core numbers   // this test is about the Scorecard: start the visit on it, not on Today
  await p2.addInitScript(() => (localStorage.setItem('gp-staff', JSON.stringify({ user: 'sreilea', pin: '1234' }))));
  await p2.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await p2.waitForSelector('nav.bottom button');
  await p2.click('nav.bottom button:nth-child(1)');
  await p2.click('nav.bottom [data-tab="ministry"]');
  await p2.waitForTimeout(300);
/* the boxes open on their own for a week with nothing in yet; tap only if they are folded */
  if (!/Hide the metric form/.test(await p2.$eval('#kpiInputBtn', b => b.textContent))) await p2.click('#kpiInputBtn');
  await p2.waitForSelector('#kpiWeekCard', { timeout: 10000 });
  const score = await p2.$eval('input[data-kpiweek="Food Taste (1-10)"]', i =>
    ({ min: i.min, max: i.max }));
  ok('a 1-10 score cannot be typed as 50', score.min === '1' && score.max === '10', JSON.stringify(score));
  /* This ministry's fixture is empty on purpose, so every level here is the
     genuinely-nothing case: it has to read as that, not as a blank. */
  const blank = await p2.evaluate(() => {
    const r = [].find.call(document.querySelectorAll('#kpiWeekCard .row'),
      x => /Total Staff|Students Enrolled|Trainees in Track/.test(x.textContent));
    return r ? r.querySelector('.rowSub').textContent.trim() : '(no level on the card)';
  });
  ok('a level with no history at all says there is nothing to carry',
    /nothing logged before this week/.test(blank), blank);
  await c2.close();
}

ok('no console or page errors', errors.length === 0, errors.slice(0, 2).join(' | '));

await browser.close();
srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
