/* One "now" for a test and the page it drives.

   Tests that build fixtures from today's date must compute them from the same
   moment the page sees, and in the app's own terms. The dashboards count
   quarters as 13-week blocks of the week number (rollup.js qOf), so on
   28 September — week 40 — "this quarter" is Q4 even though the month
   says Q3. Fixtures built from the month broke there.

   testNow()          the moment the test runs "at": GP_TEST_NOW (YYYY-MM-DD) if
                      set, else the real now. testNow('2026-08-12') pins a test
                      whose fixtures describe one fixed scenario.
   pinClock(p, now)   makes the page's Date read that moment. Time keeps moving
                      from there (shifted, not frozen), so timers, debounces and
                      "saved 2 seconds ago" behave normally. p is a Page or a
                      BrowserContext; call it before the first goto.
   weekOf / quarterOf the app's week number (isoWeekOf in teams.html) and its
                      0-based 13-week quarter (qOf in rollup.js).
   weekYearOf         the year that week belongs to (weekYearOf in teams.html):
                      28–31 December 2026 are week 1 of 2027.

   Check a date-sensitive test at the edges with, for example:
     GP_TEST_NOW=2026-09-28 node tests/test-outreach-teams.mjs   (first week of Q4)
     GP_TEST_NOW=2026-09-21 node tests/test-outreach-teams.mjs   (last week of Q3)  */
export function testNow(fixed) {
  const iso = fixed || process.env.GP_TEST_NOW;
  if (!iso) return new Date();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error('GP_TEST_NOW must be YYYY-MM-DD, got ' + iso);
  return new Date(iso + 'T10:00:00');
}
export async function pinClock(p, now) {
  await p.addInitScript((target) => {
    const Real = Date, offset = target - Real.now();
    function Shifted(...a) {
      if (!new.target) return new Real(Real.now() + offset).toString();
      return a.length ? new Real(...a) : new Real(Real.now() + offset);
    }
    Shifted.prototype = Real.prototype;
    Object.setPrototypeOf(Shifted, Real);
    Shifted.now = () => Real.now() + offset;
    Shifted.parse = Real.parse; Shifted.UTC = Real.UTC;
    window.Date = Shifted;
  }, now.getTime());
}
/* pinNodeClock(iso) — the same shift for the test's own Node process (the server code a server test imports runs in it).
   For a test whose fixtures are one fixed scenario on the calendar, e.g. the quarter the app moved to rocks in: without
   it, the test starts failing on the real date once that quarter is over. Call it before importing api.js. */
export function pinNodeClock(iso) {
  const Real = globalThis.Date, offset = new Real(iso).getTime() - Real.now();
  function Shifted(...a) {
    if (!new.target) return new Real(Real.now() + offset).toString();
    return a.length ? new Real(...a) : new Real(Real.now() + offset);
  }
  Shifted.prototype = Real.prototype;
  Object.setPrototypeOf(Shifted, Real);
  Shifted.now = () => Real.now() + offset;
  Shifted.parse = Real.parse; Shifted.UTC = Real.UTC;
  globalThis.Date = Shifted;
}
/* pinAll(iso) — pinNodeClock, and every browser this process launches reads the same moment: each new context (and
   browser.newPage's own) gets pinClock's script. For a browser test whose fixtures are one fixed scenario (dates written
   in, "last night", "this week"). Call it at the top, before the fixtures are built and before launching. */
export async function pinAll(iso) {
  pinNodeClock(iso);
  const target = new Date().getTime();
  const pw = await import('playwright');
  const ch = pw.chromium || (pw.default && pw.default.chromium);
  if (!ch || ch.__gpPinned) return;
  ch.__gpPinned = true;
  const launch = ch.launch.bind(ch);
  ch.launch = async (...a) => {
    const b = await launch(...a);
    const nc = b.newContext.bind(b), np = b.newPage.bind(b);
    b.newContext = async (...x) => { const c = await nc(...x); await pinClock(c, new Date()); return c; };
    b.newPage = async (...x) => { const p = await np(...x); await pinClock(p.context(), new Date()); return p; };
    return b;
  };
  return target;
}
const monW1Of = (y) => { const jan1 = new Date(y, 0, 1); return new Date(y, 0, 1 - ((jan1.getDay() + 6) % 7)); };
export function weekYearOf(d) {
  const y = d.getFullYear();
  return d >= monW1Of(y + 1) ? y + 1 : y;
}
export function weekOf(d) {
  return Math.max(1, Math.min(52, Math.floor((d - monW1Of(weekYearOf(d))) / (7 * 86400000)) + 1));
}
export function quarterOf(week) { return Math.min(3, Math.floor((week - 1) / 13)); }
