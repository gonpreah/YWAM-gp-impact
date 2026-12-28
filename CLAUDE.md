# GonPreah (YWAM GP) Impact App

A mobile-first, bilingual (Khmer-first) web app for YWAM GonPreah (កូនព្រះ), Cambodia.
It tracks ministry KPIs, OKRs, a weekly staff health check-in, and per-staff daily
logging across the Poipet and Siem Reap campuses.

## The name: always "YWAM GP", never a bare "GP" (Uriah, Oct 2026)
"We don't want GonPreah to be removed from YWAM, ever." In every word a person reads —
English and Khmer, the Library, emails, notes like these — a bare **GP** is written
**YWAM GP** ("at YWAM GP", "YWAM GP's values", "My YWAM GP"). A name that is "GP
<something>" stays as it is: GP Education, GP Media, GP Strengths, GP Impact, the GP app,
the GP Library, GP Director, GP Team, GPDTS (in Khmer the word comes first: កម្មវិធី GP,
បណ្ណាល័យ GP, នាយក GP…). Code names (GP_LIBRARY, gpT, gp-…) are not words people read.

## Architecture (single deploy target)
Everything lives in this repo and deploys as one Netlify site — push to `main`,
Netlify builds and goes live. No Google Apps Script, no Google Sheet, no separate
shell/app split. (Previously the app ran as an Apps Script web app wrapped in a
Netlify iframe "shell" — that setup is retired; see git history if you need it.)

- **`public/`** — the static frontend, served directly by Netlify (`netlify.toml`:
  `publish = "public"`).
- **`netlify/functions/api.js`** — the backend, a single Netlify Function replacing
  `Code.gs`. One POST endpoint (`/.netlify/functions/api`) dispatched by a `{fn, args}`
  body through the `HANDLERS` map, same function names/signatures the frontend already
  expects. No RPC marshalling quirks (unlike `google.script.run`, this is a plain `fetch`).
- **Storage: Netlify Blobs** (`@netlify/blobs`, store `"gp-data"`), one JSON array per
  former "sheet": `entries`, `okrs`, `survey`, `staff`, `dailyLogs`, plus a `loginThrottle`
  map. Read-modify-write, no locking — an accepted trade-off at this team's scale.

## Files
### public/
- **`index.html` is only the old address now (Oct 2026).** The leadership dashboard that
  lived there is **gone** — numbers are recorded on My Ministry (automatically from the
  ministry tools, plus manual entry there), Base shows the figures, the board has its
  Report. Uriah's call, Oct 2026: Base Finances ($) and Base Cash Reserve ($), which only
  the dashboard's leadership code could enter or see, are dropped — replaced by the
  **finance tool** (see "Finances" below; their stored values stay, nothing reads them). The
  page keeps the theme tokens and the splash (no flash on the hand-off) and a head script
  that forwards at once: the old dashboard asked for (`?view=dashboard`, or gp-skip-teams
  from old buttons) → `teams.html?view=base` (Base; a guest if nobody is signed in — it
  was public); a guest (gp-app-guest / gp-guest) → `teams.html?guest=1`; anyone else →
  `teams.html` with the same query. `gpGo('index')` opens Base. The error screen's second
  button clears this phone's kept copy and reloads.
- *(Removed, Oct 2026 — kept as history)* `index.html` — leadership dashboard (KPIs, OKRs), and the app's front door. Three tabs:
  Dashboard, Log Numbers, OKRs — **Health moved to the staff page** (see below). Has weekly ▲/▼ trend badges, a spinning-logo "Impact Loading" state,
  click-through drill-down on dashboard totals, and the ✦ Teams / 📖 buttons (plain
  page nav now, not postMessage). Calls the backend via the `apiCall(fn, args)` helper.
- **Where teams.html's code is (Oct 2026):** `teams.html` is now just the page — head, the
  inline theme tokens and splash (they must paint on the first frame, and tests compare
  them with index.html's), the markup and the script tags. Its styles are
  `public/teams/teams.css` — except the page edges and the html/body backgrounds, which
  stay inline for the first frame — and its code eleven plain scripts loaded in order:
  `teams/01-core.js` (state, render, helpers, Base) · `02-goals-okrs.js` · `03-library-org.js`
  (personality, Library, papers, guest, YWAM GP & the board, report, first 30 days, prayer,
  support raising, reminders, Khmer review) · `04-ministry-strengths.js` · `05-admin-hr.js` ·
  `06-numbers-contract.js` · `07-health-leave.js` · `08-team-profile.js` · `09-finance.js`
  (the finance tool) · `10-review360.js` (360 reviews) · `11-bind-boot.js` (bind() and starting the app); later ones (12-tasks … 40-rota) load before 11. `finance.js` (public/,
  shared like taxonomy.js) reads the reports; `vendor/pdfjs/` is pdf.js, loaded on demand. **One global scope**, exactly as when it was one inline
  script: any function may call any other, but code that RUNS while a file loads (not
  inside a function) may only use what that file or an earlier one defines. Add new code to
  the file holding its section. A new file must go in teams.html's script tags, sw.js's
  PRECACHE (bump SHELL) and GP_VER_FILES (pull to refresh). Tests that read the page's
  source use `pageSource('teams.html')` from tests/env.mjs, which puts the files back inline;
  every test's little file server knows `.css` (a stylesheet served as text/plain is ignored).
  When this file says "in teams.html", read "in teams.html's code".
- `teams.html` — per-staff space ("My YWAM GP"), five tabs: **Base · My week · Team · Me · Health**.
  Username + 4-digit PIN, profile + photo, daily logging, streaks, mentor view +
  mentor-request approval, days away from campus. `?reg=1` opens the create-profile form
  directly (the front door links straight to it).
  **Base leads on purpose** — signing in shows who you are and then how the base is doing,
  not a to-do list. The personal cards live on My week. Base fetches `getData` with an
  empty leader code, so the two money metrics leadership can see never reach it.
  Base now carries **the whole dashboard**, section for section: your profile card on top,
  then the hero, salvations by department, both school groups, outreach, churches, the
  gospel totals, media, base health and the department explorer. A test asserts Base and
  the dashboard render the same section list, so the two can't quietly drift apart.
  *(Replaced, Nov 2026 — OKRs became **Rocks**, the Numbers tab the **Scorecard**; see "Rocks and the Scorecard". The OKR notes below, down to "A teammate's page has no controls at all", are history: that page code is deleted.)*
  **OKRs belong to a person, not to a tab.** `okrSectionHtml(who, mine)` renders one
  person's objectives, framed as a job description: that ministry's focus (from
  `jobfocus.js`) on a black card, then the objectives for **their department** — the only
  handle the OKR data gives on "whose objective is this", and the right one. It appears
  twice: on **Me** (your own) and on a **teammate's page** when you tap them in Team
  (theirs). Neither shows the rest of the base's objectives — these pages are about one
  person's work. Key results tied to a KPI show the quarter's real figure against the
  target, so it is visible the number came from what the ministry logged — nothing to type.
  🎯 means "objectives" throughout, which is why weekly goals use 🗒️.
  **The OKR page is laid out like SugarOKR.** Uriah asked for it, and Campus Leadership
  is the first team using OKRs.
  - The page shows every objective at once, numbered. A quarter summary sits on top
    (overall % and "Week n of 13"), and every key result shows. There is no pager and no
    "Show key results" fold.
  - Each key result has exactly one control:
    - a **slider** for hand-tracked % (`manual`);
    - a **− / + count** toward its target (`kind:"count"`, `current`). Tapping the number
      lets you type it, and three taps are one save;
    - nothing, when it is linked to a ministry metric (`metricKey`).
  - Key results can sit under a **heading** (`group`: Money, Time…).
  - The edit form opens in the objective's place:
    - one box per key result, and one "how is it measured" picker;
    - a target box only when the picker needs one;
    - "+ Heading" rows, and ✕ to remove a row;
    - up to 10 key results, which is the server's cap.
  - **📋 Paste OKRs** (`okrParsePaste_`) turns written OKRs into objectives:
    - "Objective 1:" starts an objective;
    - a bulleted or numbered line is a key result;
    - any other line under an objective is a heading.

    You see a preview first, then there is one saveObjective call per objective.
  - saveObjective puts re-saved rows back in the objective's old place, so moving a slider
    doesn't send the objective to the bottom.
  **Your own are editable, a teammate's are not.** On Me you can add, edit and delete
  your department's objectives, and type the percentage for a key result that has no KPI
  behind it (the only kind with a box — the rest are answered by what the ministry logs).
  A teammate's page has no controls at all.
- `logo.js` — the two brand marks as base64 data URIs, shared by both pages:
  `GP_LOGO_WIDE` (259×108 header wordmark) and `GP_LOGO` (the square mark that spins in
  the loading coin and pull-to-refresh). **Never regenerate these blobs** — they are the
  real assets. Both marks are white, drawn for the black header, so on the paper
  background they need a dark coin behind them or they vanish.
- `km.js` — the Khmer dictionary, shared by all three pages. **Two objects, and the
  split is load-bearing:** `REVIEWED_KM` (266 entries, checked by native speakers) and
  `PENDING_KM` (~219, translated by Claude at Uriah's explicit request and **not yet
  reviewed**). `BUILTIN_KM` merges them with reviewed last, so a checked string always
  beats a pending one. Never collapse them into one object — that would permanently
  lose track of what a human has actually read. As each string is checked, move it up
  into `REVIEWED_KM`; that is the whole workflow.
- `jobfocus.js` — `JOB_FOCUS` / `jobFocus(dept, ministry)`: what each of the 28 ministries
  is for, in one paragraph — the "job description" the OKRs tab is built around. Extracted
  verbatim from `help.html`, which still carries the same paragraphs inline so it needs no
  script to render. **Two copies, so they can drift** — a test compares them and also
  asserts every ministry in the taxonomy has a focus written for it. Edit one, edit both.
  Lookups take the department because Campus Leadership's "ministries" are named after the
  departments they oversee.
- **Numbers people (who is responsible for a ministry's weekly numbers).** Each
  ministry has a main person and a backup (`numbersPeople` blob, keyed
  `campus|dept|ministry`); with nobody set, its leaders are responsible. Numbers are
  **due Friday** of their week. Set by the ministry's leader, its department's Campus
  Leadership overseer, or an admin (`canSetNumbers_`); anyone on the ministry can
  still enter them — `canLogFor_` is unchanged. Outreach Teams and Campus
  Leadership's own rows have none (`numbersExempt_`, both sides).
  - My Ministry leads with the week's numbers card (`numbersHeadHtml_`: whose job,
    due / due today / overdue, "n of N entered", "Last entered by …") and opens the
    boxes by itself when the week has nothing in (`S.kpiAutoKey`); the schedules and
    the at-a-glance charts come after. Entries now record `by` (staff id) on every
    save path, which is where "last entered by" comes from (`withNumbers_`).
  - Reminders are bell items built by the page (`notifItems_`) from `S.numbers`
    (the boot's `numbersStatus_`): Friday "due today", from Saturday "overdue",
    Friday/Saturday-dated so Clear holds for the day; last week's missing numbers
    recur daily until in. They also show in My Home's Updates card. A department
    overseer gets the done / not done list on the same days, and on their own page
    (`numbersDeptCardHtml_`). Saving marks the week in at once (`numbersMarkLogged_`).
- `kpiguide.js` — `KPI_GLOSS` / `kpiGloss(metric)`: the KPI guide's one line on what to
  count for each metric, shown under the ⓘ beside each box people log (`kpiNameHtml_` in
  teams.html; hidden until tapped, toggled without a re-render so a half-typed number is
  never lost). Extracted verbatim from `help.html`; **two copies** — tests/test-kpi-guide.mjs
  compares them and checks every logged metric has a line. Edit one, edit both. Khmer for
  each line is in `PENDING_KM`. Not shown for Outreach Teams (left exactly as it is).
- **Scores and percentages have edges.** `kpiRange(metric)` in taxonomy.js (mirrored as
  `kpiRange_` in api.js, test-checked): a name ending "(1-10)" is 1–10, "(%)" is 0–100;
  counts and money have none (a day's count can be negative to undo a mistake; a profit
  can be negative). The page says so before saving (`kpiProblem_`, and `saveCard` on the
  dashboard); the server refuses out-of-range values on every save path and returns them
  in `rejected`, keeping the good numbers beside them. Outreach Teams is exempt.
- `taxonomy.js` — campuses, departments, ministries, metric lists, `STAFF_TYPES`, `COUNTRIES`,
  `modeOf()`, `compositeOf()`
  and the ministry emoji, shared by both pages.
- `rollup.js` — **the roll-up engine: the maths behind every dashboard figure.**
  `gpRollup({entries, survey, roster, week})` returns the read-only questions
  (`headlineFor`, `ministryRollup`, `healthScore`, `totalStaff`, `trendFor`, `drillRows`,
  `objProgress`, …) plus the pure globals `aggregate`, `lastBefore`, `fmt`, `qOf`,
  `addKnown`, `trendBadge`.
  It also owns **the drill-down sheet** — the only part of the file that touches the DOM.
  `gpDrillAttrs(metric, ids, dept, ministry, quarter)` on an element makes that figure
  tappable; `gpBindDrill(R)` after a render wires them all; the sheet lists every ministry
  that fed the total with its week-by-week values. Both pages use it, so a number means
  the same thing and opens the same way wherever it appears. It mounts itself (`#ddRoot` is
  created if absent), needs only `t()` and `CAMPUSES` from the page, and each page supplies
  its own `.dd*` CSS. Figures with no single source — a school count derived from several
  metrics, a health score built from check-ins — are deliberately left un-tappable rather
  than opening an empty sheet.
  index.html keeps thin one-line wrappers over it (`R().headlineFor(...)`) so its call
  sites read unchanged; teams.html builds its own instance for the Base tab. **Change a
  roll-up rule here and it changes for both pages — that is the point.** `week` is passed
  in because the two pages compute "this week" differently (index counts from the Monday
  of week 1, teams mirrors the API's ISO week); the engine only uses it to bound trends.
- `help.html` — bilingual clickable KPI guide (job focus + KPI explanations per ministry).
- `manifest.json`, `icon-180.png`, `icon-512.png`, `icon-maskable-512.png` — PWA assets: the
  YWAM mark and gold star on YWAM cobalt, full-bleed and opaque (iOS rounds the corners
  itself). The maskable one (Android's adaptive icons) is the same art shrunk into the
  safe circle, so the star isn't cropped off.

### netlify/functions/api.js
Handlers (see the sections below for the newer ones — HR, candidates, portal, structure, teams): getMyBoot, getData, saveEntries, saveObjective, deleteObjective, teamRoster,
staffRegister, staffLogin, updateProfile, changePin, uploadPhoto, saveDaily, getMyLogs,
getMyMentees, getMenteeLogs, getMyMentorRequests, respondToMentorRequest,
getMyWeekly, saveMyWeek, deleteMyWeek, saveGoals, saveMyHabits, getMyMinistry,
saveMyMinistry, saveMyKpiDay, staffProfile, getMyTrips, requestTrip, respondToTrip,
getTripRequests. No `translateBatch` equivalent (was `LanguageApp.translate`, not
available outside Apps Script) — Khmer strings machine-translation fallback is gone;
all Khmer must come from `BUILTIN_KM` or be added by hand.

**Netlify bills invocations, so a page open is one call.** `getMyBoot(username, pin)`
returns everything the staff page needs and `getData` carries the roster for the
dashboard. Both pages open on exactly one invocation — `audit-load.mjs` asserts that,
and it is the number to watch when adding a feature: a new `run()` on boot is a new
bill on every open, for every staff member, every day. Prefer widening `getMyBoot`.
`getMyBoot` deliberately does *not* fail as a unit — each section is caught on its own,
so a bad trips read cannot cost someone their base figures — and it returns
`{ok:false, err:'auth'}` for a bad PIN specifically, because only that should log
somebody out. A plain `!ok` used to, which meant a server hiccup signed people out.

**Every dated row carries a `year`, and reads are scoped to one.** Rows used to hold a
week number and nothing else, so week 33 of 2027 would have landed on top of week 33 of
2026 — summed metrics doubling, `latest` metrics silently replaced, last year gone. The
year is resolved at the API boundary and never leaves it: `getData(code, year)` filters
to one year and returns which one it used, so **`rollup.js` and both pages still work on
plain week numbers** exactly as before. Only `api.js` knows years exist.
`yearOf_(row)` is the single place that question is answered, and it takes the best
evidence available in order: an explicit `year`, the row's own `date` (kpiDaily and
dailyLogs carry one), its `updated` stamp, then `GP_LEGACY_YEAR`.
**Set `GP_LEGACY_YEAR` in the Netlify environment to the year the existing data was
collected in.** Rows written before this change have no year, and it cannot be recovered
— only inferred — so this is an *assignment*, not a recovery. Left unset it defaults to
the current year, which silently drags all the old data forward every January.

**Writing ministry numbers needs a name.** `saveEntries` took any POST at all: the front
door gated the form in the UI and the endpoint checked nothing, so anyone with the URL
could rewrite any campus's figures. It now needs either the leadership code (any campus,
as before) or a username + PIN (**that person's own campus only** — the campus lock
Uriah asked for). Nobody lost access: reaching that form has required an account since
the front door was added. A staff record with no campus is refused rather than guessed at.

**A bad blob must not take the app down.** `readJSON(key, fallback)` checks the value's
shape against the fallback (array for the row stores, object for `loginThrottle`) and
returns the fallback when it does not match. Every read handler used to pass whatever
was there straight to `.forEach`/`.findIndex`, so one malformed blob answered 500 for
every user at once. `saveMyMinistry` currently has no caller — it is a safe,
self-scoped write left in place, not a live path.

**`saveMyWeek`/`deleteMyWeek` bound weeks to 1-52**, matching `saveEntries` and both
week pickers. They allowed 53, which no screen can offer or read back, so such a row
would sit in the base average invisible to the person who wrote it. Each row's year is
the year its week belongs to — see the week-year bullet in "Known limits" below.

**The staff number is counted from people, not logged.** `staffType` (campus / yap /
ministry) and `country` live on the staff record, are asked for at sign-up and changed
from Profile & settings, and ride along on `publicStaff_` because the base counts by
them. `rollup.js` `staffBreakdown()` turns the roster into the split both pages render
through `gpStaffMixHtml()` — one function, so the base can never be described two ways.
Three rules hold it together:
- **The headline stays everyone at the campus.** The split only describes people with
  profiles, so when the logged 'Total Staff' is larger the gap is printed ("4 more staff
  have no profile yet") rather than quietly shrinking the base.
- **"Not said yet" is its own answer.** Nobody is guessed into a staff type or folded
  into Khmer/international because they left it blank.
- **One country is one string.** `cleanCountry_()` folds khmer/Cambodian/KH into
  Cambodia and title-cases the rest, because "how many countries" is only answerable if
  spellings cannot multiply. Unknown countries are kept, not rejected — a nationality
  missing from `COUNTRIES` is a gap in the list, not bad data. The three staff-type ids
  are duplicated in `api.js` (it must validate and cannot import a browser script):
  change one, change both.

**Enter each number once.** Two rules matter here:
- **Weekly health has one way in.** The eleven questions are a form on the Health tab
  (`saveMyWeek`), one row per person per week keyed by their `surveyToken`. Daily logs no
  longer derive a week. See "Health lives on the staff page" for who may read it.
- **Base health exports as slides, not as a file of rows.** "Export as slides" (on the
  Health tab's Base health section, both campuses, and on Base's Base Health row —
  `[data-healthexport]`, `hxOpen_`) opens a full-screen deck of the same pooled figures
  the page prints for the period the pickers are on: cover with the Staff Health Score,
  who checked in, the four 1-10/hours averages, the yes/no habits over two slides, the
  monthly add-on when any was asked, and a totals-only closing slide. One model
  (`hxModel_` → `hxSlides_`) feeds two renderers — HTML on screen and for print (PDF,
  one landscape page per slide) and a 1600×900 canvas for the PNGs — so a saved image is
  the slide on screen. Siem Reap's yes/no percentages come from `srCheckinForScope_` so
  they agree with its bars. Nothing on a slide names a person; "people answered" counts
  distinct survey tokens. Test: `tests/test-health-export.mjs`.
- **Quarter by quarter** is a View on both Base health pickers (`scope==='quarters'`,
  `hqHtml_`): this year's quarters side by side — the Staff Health Score as one column
  per quarter (`hqColumnsHtml_`, SVG: thin, rounded at the data end, latest quarter in
  the accent, earlier ones a lighter step) with `pctChange` on the quarter before under
  each, then every question as its own small column chart with the same ▲/▼. Quarters
  are the roll-up's 13-week blocks (`qOf`), only up to the current one. `hqModel_` is
  the one model; `hqSlides_` turns it into the deck's "By quarter" slides (kinds
  `qchart` / `qmulti`, drawn on the canvas by `hqCanvasColumns_`), which every export
  carries. Siem Reap's percentages come from `srCheckinForScope_` per quarter, so an
  imported quarter with no live rows still draws. Test: `tests/test-health-quarters.mjs`.
- **Ministry KPIs** are typed per day into the `kpiDaily` blob; `saveMyKpiDay` then
  recomputes that week's figure into `entries` (the array the dashboard reads) using
  the metric's own sum/latest/avg rule. Correcting Tuesday only changes Tuesday.
  The aggregation rule lives in the frontend taxonomy, so the client sends it and the
  server validates it's one of the three — a wrong mode can only misaggregate that
  ministry's own metric.
  **Consequence to know:** for a ministry+week that has daily rows, those days are
  the source of truth. A leader editing the same weekly cell on the dashboard will
  be overwritten the next time someone logs a day for it.
- **My week carries the ministry's whole log form, split by `modeOf()`** — the same
  rule the dashboard reads each metric with, so the two pages ask for a number the
  same way:
  - `sum` (counts) → the **daily** card. The box is today's addition and prints what
    the week becomes; `base` subtracts today's already-saved value so today is never
    counted twice. Saved with `saveMyKpiDay`.
  - `latest` / `avg` (levels and scores) → the **weekly** card, saved with
    `saveMyMinistry`. `latest` metrics are **carried forward** pre-filled from
    `lastBefore()` and marked `data-carried`, with the ▲/▼ change against that week
    shown as you type. Carried values ARE written on save — otherwise "unchanged"
    would read as "no data" for the week and the carry-forward would never become
    real. `avg` does not carry: a 1-10 score is a judgement about this week, not a
    level, and the dashboard does not carry it either.
  Every row that has an earlier week shows it — `gpVsLastWeek()` prints the previous
  figure in the metric's own format plus a ▲/▼ against it, direction from
  `LOWER_BETTER` so falling expenses read as good news. A first week shows nothing
  rather than inventing a zero baseline and calling it a 100% rise. The dashboard's
  log form uses the same helper, so both places compare the same way.
  **Never write a level as a daily row.** A headcount is not something you add up,
  and the daily roll-up owns any metric it touches, so the two would fight over the
  same weekly cell. `test-ministry-kpis.mjs` asserts the split from both sides.

*(Nov 2026: no screen shows key results any more — `krProgress` / `objProgress` remain in rollup.js for the folded "Earlier objectives" list; `gpKrWarnHtml` / `gpKrTargetNote` have no caller.)*
**A key result says when its own target is wrong.** `krProgress()` caps the
percentage at 100 — nothing prints "7668% complete" any more — and returns the
uncapped figure as `raw`, because the cap alone turns a bad target into a full bar
reading 100% for the whole quarter, which looks like an objective that was met.
Two places use `raw`, both from one helper so the two pages cannot word it
differently: `gpKrWarnHtml()` puts a line under the key result on the dashboard and
on My Database, and `gpKrTargetNote()` says the same thing in the OKR editor as the
target is typed, against what that metric has already logged this quarter. Fix the
target where it was set; the app is not guessing which of the two numbers is wrong.

## New ministries and a new name (Nov 2026, Andrew: "add in community night in develop leaders department, HR and Admin in Skills Training. And change Worship to GP music")
- **Community Night** (Leadership Development, both campuses): Community Nights Held, People Attended, First-Time Guests,
  Salvations (its core numbers: the first two and Salvations). **HR** and **Admin** (Skills Training): Contracts Signed,
  Candidates Followed Up, Interviews Held, New Staff Welcomed; Requests Handled, Documents Processed, Visas Processed.
  Each has its focus in jobfocus.js AND help.html (a section and a jump link each), its lines in kpiguide.js AND help.html,
  an emoji, and Khmer (PENDING_KM, §160). The ministry "Admin" reads អ្នកគ្រប់គ្រង in Khmer, the same word as an app admin.
- **Worship is shown as GP Music**: the data key stays `Worship` (`Youth Education|Worship` — its numbers, people, leaders,
  rota, rocks, tasks and every rule that names it, `isWorshipMinistry_`, `WORSHIP_AUTO`), and `MIN_DISPLAY` (taxonomy.js)
  makes `t('Worship')` read "GP Music" (Khmer តន្ត្រី GP) everywhere a ministry is named; jobfocus.js reads "GP Music" as
  Worship (`JOB_FOCUS_ALIAS`); help.html says GP Music; ☰ → "GP Music rota". Worship as a thing done (a "Monday night
  worship" service, the "Worship leader" role, a "worship team") keeps its word. Renaming the key itself would mean moving
  it in every store — don't, unless that is really wanted (see MINISTRY_MOVES for how the layer would do it).

## Siem Reap's outreach push: Community Night and Evangelism in Community Service (Dec 2026, Uriah)
"We're growing beyond 30 … 47 right now … a new push for starting ministries … move community night and evangelism outside of
leadership development and into community service … mobilize our outreach teams to be doing and carrying a lot of the evangelism
and local outreach … the DTS … and all the schools helping … use our base as a ministry hub." **Siem Reap only** (Poipet keeps them
in Leadership Development).
- **taxonomy.js**: for siemreap, Evangelism and Community Night sit in Community Service right after Outreach Teams;
  `MINISTRY_MOVED_AT` / `deptOfMinistry(campus, ministry, dflt)` say where they live; `CORE_METRICS` has both keys.
- **api.js, a move for one campus** (`MINISTRY_MOVES_AT`): `normDept_(dept, ministry, campus)` / `normKey_(key, parts, campus)` /
  `normKeyAt_` apply it wherever the campus is known — every row that carries one (`normRow_` reads `r.campus`: entries, kpiDaily,
  okrs, metricOverrides, staff `dept`/`leads`/`ministries`/`adminSet`/`gpWas`), numbersPeople keys, rocks (`rocksFix_`), GP Tasks
  lists (`gptListsMoved_`), structure plans (`planMoved_`: place, leads, also), the outreach directory, list and visits
  (`orDoc_(d, campus)`), quarterly-report stories, the year's plan picks (`jpRowsMoved_`), and wins (`movedKeysAt_` reads the old
  key too). Nothing in the store is rewritten. **A call site that names a dept + ministry must pass the campus** or the old Siem
  Reap name passes through unmoved. The Community Night rota's rights (`rotaCanEdit_`) follow the department on that campus.
- So in Siem Reap the **Community Service director** oversees them (`canLogFor_`'s overseer), gets the Community Night **Rota** tab
  (`deptOfMinistry` in the leadership tabs), and the Leadership Development director no longer does.
- **Job descriptions** (public/jobs.js): `GP_JOBS_AT.siemreap` lays Siem Reap's own purpose / oversees / responsibilities / measures
  over the shared ones (`gpJob(key, campus)`, campus from `S.me` when not given; `GP_JOB_MOVED` finds Evangelism and Community
  Night under Community Service): the Community Service director mobilises outreach teams for local evangelism and leads
  Evangelism and Community Night; the Leadership Development director sends the schools into it. **The Youth Education director
  (both campuses)** now brings YDC, GP Media, Sports, GP Music and Intercession together with the outreach teams and Community
  Service, with a yearly plan to catalyse a youth movement. Evangelism and Community Night leaders gained a line each. The Drive
  document "GonPreah Org Structure, Job Descriptions and EOS System" says the same.
- jobfocus.js's `jobFocus(dept, ministry)` accepts a moved ministry under its new department.
- tests/test-numbers-people.mjs §6 (Siem Reap moved, Poipet not; the old rows, leads and numbers-person keys follow).

## The leadership department's name
The department is **Campus Leadership** (it was 'Base Director', then 'Base Leadership'),
and its own ministry row — the campus director's figures — is **Campus Director** (it was
'Campus Leadership', which collided with the department's new name). `BL_DEPT` in
taxonomy.js and `LEADERSHIP_DEPT` in api.js both hold the department name. **The store
was never rewritten**: rows keep the name that was current when they were written, and
`normRows_` in api.js normalises `dept`/`ministry` (plus OKR `metricKey`s and staff `leads`)
on every read of `staff`, `entries`, `kpiDaily`, `okrs` and `metricOverrides`, and every
incoming department/ministry in a payload — so the rest of the code, and the client, only
ever see the current names, and ordinary writes persist them. `test-leadership-rename.mjs`
seeds the store with the old names and checks every read and every department-keyed right.
Do not add a fourth name without extending `OLD_LEADERSHIP_DEPTS`.

**A ministry that moved department** rides the same layer: `MINISTRY_MOVES` in api.js maps
old `'dept|ministry'` to the department it is in now, and `normDept_(dept, ministry)` applies
it everywhere `normRows_`/`normKey_` run (rows, OKR `metricKey`s, `leads`, `ministries`,
`numbersPeople` keys on read, incoming payloads). Intercession: Community Service → Youth
Education (Oct 2026). Move a ministry in taxonomy.js AND add it to `MINISTRY_MOVES`, or its
history is orphaned (`test-numbers-people.mjs` §5 covers the move).

## My Ministry — the shell (Oct 2026, Uriah: "so cluttered, a lot of boxes")
- **Three tabs, a one-line header (Nov 2026, Uriah: "how can we simplify them?" — "Do all and keep improving")** — this replaces
  the header and the row of up to nine tabs described below for every ministry but Campus Leadership's rows and the
  Finances office (the finance tool) and GPDTS, which are as they were (`mmSimple_`).
  - **GPDTS is left out** (Nov 2026, Andrew: "Let's not have that apply for the GP DTS"): `mmSimple_` is false for it
    (`isDtsMinistry_`), so its page keeps its own row of tabs — Dashboard · Database · Finances, then Tasks · Rocks for
    those who lead it. It has the one-line header like everyone.
  - **Header** (`mmHeadHtml_`, still `#mmBanner`): one row — `#mmNameBtn` (emoji, name, ⓘ) and Switch ▾ (`#mmSwitch`). A tap on
    the name opens `#mmAbout` (department · campus · 👑 led by, `.mmBannerNote`, `.qrMmLink` "This quarter's report") — always
    in the page, `hidden` until opened, flipped without a redraw (`S.mmAboutOpen`). No eyebrow. The pills row (`#mmMine`) stays.
  - **Today · Our tools · Our plan** (`.mmTabs.mmTop3`). `mmTabsFor_` is still the truth of what a ministry has; the shell
    groups its keys: the FIRST is Today (it keeps its own key and attribute — `mmtoday`, `data-cafetab="today"`, `dtsdash`,
    `icwed`, `wsweek`, `sctoday`, `teams` — but reads "Today"); `numbers` / `okr` / `tasks` (`MM_PLAN_KEYS`) are **Our plan**
    (`mmplan`); every other key is a big button on **Our tools** (`mmtools`; no tools → no tab). So `S.mmTab='okr'`,
    `S.cafeTab='till'`, the tab kept for the visit, `?view=gpdts`, the bell and every link still land where they did.
  - **Our tools** (`mmToolsHtml_`, `#mmTools .mmTool`, two a row): emoji, name and one line (`MM_TOOL_INFO`, static text), each
    button carrying the attribute the old tab had (`data-cafetab`, `data-mmtab`, `id="goHosp"`), so the tools' handlers are
    unchanged. A tool opens in place under `.mmToolBack` (`#mmToolBack` "← Our tools" + its name), Our tools still marked.
    Cafe: Till · Rota · Week (· Set up); school: (Roll ·) Students · Tests · Payments · Dashboard;
    Intercession: 21-day fast · Requests · Dashboard; Worship: Rota · Team · Songs · Dashboard; Culinary / Hospitality:
    Schedule (+ SR Hospitality). Outreach Teams has none: its Today is the door to the Teams Database.
  - **Our plan** (`mmPlanHtml_`, `#mmPlan`, `section#mmPlan_<key>.mmPlanSec`, head `[data-mmplan]` with `aria-expanded`, body
    `#mmPlanBody_<key>` drawn only when open): 📊 Scorecard (the whole old Scorecard tab), 🪨 Rocks ("2 of 3 on track"),
    ✅ Tasks ("4 open", once GP Tasks is on the phone) — `mmPlanSum_`. Open: the section asked for (`S.mmTab` = its key —
    scrolled to once, `mmPlanAfter_`), whatever was opened earlier in the visit (`gp-mm-plan` in sessionStorage,
    `mmPlanSet_`), and, arriving on Our plan itself, the Scorecard. Closing the asked-for one sets `S.mmTab='mmplan'`.
  - **Phase one: the core numbers** (Nov 2026, Uriah: "phased rollouts of the My Ministry page … simple core metrics that we need
    to report to government and stuff … as simple as possible, as easy, fun, chill as possible"). `CORE_METRICS` in taxonomy.js
    (`coreMetricsFor(dept, ministry)`) names the three or four numbers a ministry's page ASKS for — sixteen ministries: the
    community schools, Sports, GP Media, DTS / DBS / BCS / SOMD / SMS, Evangelism, Church Partnerships, Hospitality, Technical,
    Culinary. Not the Cafe, Campus Leadership, the Finances office, or the ministries whose numbers count themselves (GPDTS,
    YDC, Worship, Intercession, Outreach Teams). `inputMetricsFor` (01-core.js) is that list — plus any metric the leader
    added by hand — and is what Today's tiles, the Scorecard's board, boxes, "n of N entered" and the totals fold read;
    the editor, the dashboards, the reports and the server still use every metric, and nothing saved is touched. The
    Scorecard says so (`#mmCoreNote`); a leader has **Show all our numbers (n more)** for the visit (`#mmCoreToggle`,
    `S.mmAllNums['Dept|Min']`). To end phase one for a ministry, delete its line in `CORE_METRICS`. Tests written round
    a whole list start with `ALL_NUMBERS` (tests/env.mjs → `gp-core-off` on the phone). Khmer §155.
    **A ministry with nothing to count day by day** (its core numbers all weekly: the community schools, GP Media, Church
    Partnerships) has Today's weekly card open every day as **📋 This week's numbers** (`tdWrapHtml_`, same ids as the Friday
    wrap; `#tdCalm` says enter them any day, in place of the ministry's own tap prompt). Others keep the Friday wrap. Khmer §162.
  - **Rocks and Tasks are for those who lead** (Nov 2026, Uriah: "Remove all rocks from ministry pages and tasks … Leave them for
    leaders and departments. Just need to get the ministries using their app for gathering data for now"): `mmTabsFor_` adds
    `tasks` / `okr` only when `mmLeads_(sel)` — the ministry's leader, Campus Leadership, an admin (`canEditMetricsClient_`).
    Everyone else has Today · Our tools · **Scorecard**: with only `numbers` left the third tab reads Scorecard and shows it
    directly (`#mmPlan.mmPlanOne`, `#mmPlan_numbers`, no `[data-mmplan]` heads); a ministry with no Scorecard tab (GPDTS,
    Outreach Teams) has no third tab; `S.mmTab='okr'` for a member lands on Today. Nothing is deleted — the rocks, the
    ministry's GP Tasks list and the server's rules are as they were.
  - Tests: `mmGo(page, key)` / `openPlan` / `openTool` / `mmMap(page)` / `mmAbout(page)` in tests/env.mjs — a test that used to
    click a tab says `mmGo(page, 'okr')`. `SCORECARD_FIRST` still means "open on the Scorecard" (now inside Our plan).
    Khmer: docs/khmer-needed.md §154 ('Tab: Our tools' / 'Tab: Our plan' are the short tab labels).
- **One flat header** (`mmHeadHtml_`, `#mmBanner`, `.mmHead`): eyebrow "My Ministry", the ministry's
  emoji and name, "dept · campus · 👑 Led by …", a one-line note on whose numbers these are
  (`.mmBannerNote`), and **Switch ▾** (`#mmSwitch`, only with 2+ options) opening a sheet
  (`mmPickerHtml_`, `S.mmPickOpen`, `#mmPickScrim`, `.mmPickList`, grouped by department, a search
  `#mmPickFind` when there are more than 8, `data-mmpick="dept|min"` rows, the current one `.on`).
  No chips, no Department/Ministry selects any more.
- *(Nov 2026: the tabs read **Scorecard** for Numbers and **Rocks** for OKRs; the keys `numbers` / `okr` are unchanged.)*
- *(Nov 2026: most ministries' first tab is **Today** (`mmtoday`), and the tab is no longer remembered on the phone — every open lands on the first tab, a chosen tab stays for the visit (sessionStorage). See "My Ministry opens on Today".)*
- **One row of tabs per ministry** (`mmTabsHtml_` → `.gtBar.mmTabsBar .gtTabs.mmTabs .gtTab`,
  `mmTabsFor_`): most ministries Numbers · (Schedule) · Tasks · OKRs; the Cafe Today · Till · Rota ·
  Week (· Set up) · Numbers · Tasks · OKRs — its own keys keep `data-cafetab` so `cafeHtml_(true)`
  (no inner tabs) and its handlers work; the Finances office Reports · Dashboard (`data-fintab`) ·
  Numbers · Tasks · OKRs; Outreach Teams: Teams · Tasks · OKRs; Hospitality adds an "SR Hospitality"
  tab that is a way in (`#goHosp`). Campus Leadership rows use the same look with `data-lwtab` and
  keep `.lwSeg`. `mmCurTab_` picks the tab: `S.mmTab` when it is a shell key (`MM_SHELL_KEYS`), else
  the tool's own (`S.cafeTab` / `S.finTab`), else the first; **the last tab is remembered per
  ministry** on the phone (`gp-mm-tab` JSON by `dept|min`, `mmTabKeep_`/`mmTabKept_`; the Cafe's old
  `gp-cafe-view=numbers` still counts). `S.mmTab='okr'` from elsewhere still lands on OKRs; the
  Tasks tab embeds `gptPageHtml_({dept,min}, true)`; the old Ministry Tasks fold is gone.
- **Flat sections, not boxes**: the tab's content sits in `.mmPane`; its top-level `.card`s lose
  frame and background and become sections under hairlines; `.mmGrid` stat tiles become a
  horizontal strip (`.mmPane .mmTile`, no borders, dividers). Nested cards inside tools keep
  their look. Tests: `test-ministry-redesign`, `-tools-ui`, `-browse`, `test-lead-roles-ui`,
  `test-outreach-teams`, `test-gp-tasks-ui`, `test-finance-ui`, `test-dept-pulse-ui` open Switch ▾
  before tapping `[data-mmpick]`.

## My Ministry — one ministry at a time
One page (`myMinistryHtml`), two tabs — **Numbers** and **OKRs** (`S.mmTab`). Numbers is
built around ONE ministry, picked at the top and named in a banner (`#mmBanner`) so there
is never a doubt whose boxes these are:

- **Who can pick what** (`mmOptions_`, mirroring `canLogFor_`): only the ministries you
  are part of. That is your **main ministry** (profile dept + ministry), your **other
  ministries** (`ministries`: "Dept|Ministry" keys, set by an admin on the person page or by the quarter's structure —
  no longer on your own profile, see "Where someone serves"; `cleanMinistries_` drops
  repeats, malformed keys and the main one), any ministry you **lead**, and for a Campus
  Leadership overseer (dept Campus Leadership, ministry = a department name) every ministry
  in that department. **An admin gets every ministry on their campus** (role `admin`, after
  their own; `canLogFor_` lets an admin see and enter any ministry on their own campus, the
  Teams Database included), always as the two dropdowns. Everyone else sees only their own.
  The banner says which it is: "Your main ministry", "One of your ministries", "You lead this
  ministry" or "As an admin you can see and enter…". ≤ 8 options are chips (not for admins)
  (`[data-mmpick="Dept|Min"]`, split at the LAST `|`), more are two selects
  (`#mmBrowseDeptSel` / `#mmBrowseMinSel`). Selection lives in `S.mmBrowseDept` /
  `S.mmBrowseMinistry` (`mmSelected_`; a department picked with no ministry → its first
  weekly ministry). A Campus Leadership person's own row — Total Staff, one-on-ones, the
  leadership figures — sits **last** as "Campus Leadership figures" and is never the
  default; the old "Individual — your own numbers…" block at the top is gone.
- **For the picked ministry**: `ministryDashboardHtml_` with a Month · Quarter · Year ·
  Year to date toggle (`S.mmPeriod`, `weekInPeriod_`), then the status card
  `ministryWeekStatusHtml_(data, wk, ovMin)` — week picker, the eight-week strip of
  logged / not-logged weeks, and the one `#kpiInputBtn` that unfolds the form. Your own
  ministry gets the full daily/weekly `kpiCardHtml` (ids `kpiPrevWeek`, `data-kpigoto`,
  `S.kpiInputOpen`); any other ministry gets the weekly rows `ovWeekRowsHtml_`
  (attributes `data-ovprev/ovnext/ovjump/ovgoto/ovinput="Min"`, `S.ovWeek[min]`,
  `S.ovInputOpen[min]`, data in `S.oversee[min]` loaded lazily via `getMinistryFor`).
  Outreach Teams shows a door to the **Teams Database** instead (`#goTeamsDb` →
  `S.view='teamsdb'`, `teamsDbHtml`).
- **A failed on-demand load is never "Loading…" for ever.** `getMinistryFor` and
  `getTeamTrips` are fetched with an `onErr`: the error text lands in `S.ovError[min]` /
  `S.teamError[campus]`, the page shows a card with the server's own words and **Try
  again** (`#ovRetry` / `#teamRetry`), and the loader condition checks the error flag so
  it doesn't re-fire on every render (that was a request storm). `run()` now carries the
  function's `{error}` text on a non-2xx into the thrown message, so a 500 says what
  crashed. `test-ministry-load-error.mjs` covers both pages.
- **Ministry leaders own the metric list.** `leads` on the staff record is a list of
  `"Dept|Ministry"` keys, set only by an admin (Admin → Accounts → Edit profile →
  "Ministry leader of"; `adminUpdateStaff`). `canEditMetrics_` in `api.js` is: admin, or
  the campus leadership department, or that ministry's leader. Logging numbers
  (`canLogFor_`): anyone in the ministry (main or other), its leader, its overseer. Not
  an admin as such. The client mirrors it in `canEditMetricsClient_` to draw "Edit what we track".
- **The Finances leader opens every ministry on their campus** (Nov 2026, Andrew: Ben, setting up each ministry's
  finances — "just as ministry leader of finances they have access to the ministries … Not access to the leadership
  section, or admin access"): `allMins_(s)` in api.js = leads `Skills Training|Finances`; `canLogFor_` lets them into any
  ministry of their own campus except Campus Leadership's rows (so every tool gated by it too — numbers, the Cafe, the
  school tool, GPDTS, Worship, Intercession, the Teams Database, the quarter's stories). Nothing is ticked: making someone
  Finances' leader (Admin → Edit profile → "Ministry leader of") is the grant, and taking it off takes it away. Not
  admin, not Campus Leadership, not "Edit what we track" or Rocks / Tasks elsewhere (`canEditMetrics_` is unchanged). The
  boot's own card carries `allMins`; `mmOptions_` lists every ministry (role `all`, "As the Finances leader…") and
  `canLogForClient_` follows it. tests/test-ministry-leader.mjs, test-ministry-browse.mjs. Khmer §156.
- **Renaming a custom metric moves its numbers** (`renameCustomMetric`): weekly
  `entries`, `kpiDaily` rows and any key result's `metricKey` follow the name, scoped to
  that campus/dept/ministry. Baseline metrics can't be renamed — they are the taxonomy.
- **Personal numbers are off the page for now.** `personalKpi` blob, `saveMyPersonalWeek`
  / `getMyPersonal`, `personalCardHtml_` and `PERSONAL_METRICS` all still exist (and the
  server tests cover them), but nothing renders them until the ministry numbers are
  rolling. Don't put them back at the top.
- `test-ministry-leader.mjs` (server) and `test-ministry-redesign.mjs`,
  `test-ministry-browse.mjs`, `test-personal-metrics-cadence.mjs` (browser) cover it.

## YWAM GP: four parts, titles, and the advisory board (Oct 2026)
Uriah: YWAM GP is YWAM Poipet, YWAM Siem Reap, **YWAM GP** (the organisation) and the
**YWAM GP Advisory Board**.
- **Campus Leadership titles** are read off the department, which is unchanged (its
  ministries are join keys): `orgTitle_` (api.js) / `orgTitleOf_` (teams.html) — a Campus
  Director is the **International** or **National Campus Director** (`cdKind`, admin-set,
  "If Campus Director: which one"), everyone else on the team **Director of <department>**
  (Khmer: នាយក + the department). They show on My Ministry (Campus Leadership: "Your role"
  on every tab, the team card on Overview), the org chart (Campus Directors / Department
  directors / Director — "Overseer" is gone), and a person's page.
- **YWAM GP's leadership team** (`gpRole`, admin-set from a fixed list, `GP_ROLE_IDS` /
  `GP_ROLES`): its **Director(s)** and a lead for each of five areas — **Campuses, Leaders,
  Music, Media, Education**. On top of a person's campus role; the YWAM GP page shows
  every place, an empty one as "Not filled yet". One person can hold all three kinds of
  role at once — a campus title, a YWAM GP place and a linked board seat — with one login.
- **Several positions, set together** (Oct 2026, Uriah: "select multiple positions … for me
  I'm on the board, YWAM GP & Siem Reap Leadership"): `gpRoles` (a list — `cleanGpRoles_`,
  `gpRolesOf_`; `gpRole` is kept as the first, and a lone `gpRole` still saves) and the
  board seat both sit in **Admin → a person's account → Positions** (`admPositionsHtml_`):
  tick the YWAM GP places, tick "On the YWAM GP Advisory Board" and pick the role.
  `adminUpdateStaff`'s `board: { on, role }` → `setStaffBoardSeat_`: makes or brings back
  their linked board member, or takes it off (kept inactive — bio and photo stay; Admin →
  Advisory Board edits those). `adminListStaff` carries each person's `board` seat.
  `getYwamGp` lists a person once per place they hold; their page shows every place; Profile
  & settings → **My positions** lists campus title, ministries led, YWAM GP places, board.
  tests/test-ywam-gp.mjs, test-ywam-gp-ui.mjs.
- **Safeguarding contacts** (`safeguarding` on a board member, admin-set): a serious
  concern ("Raise a concern") goes ONLY to them, because YWAM GP's own leaders sit on the
  board (Uriah is President and Naomi Secretary) — ideally people not on staff, and Admin
  warns when a staff member is marked. "Email the whole board" stays for ordinary contact.
  No contact marked → no concern card.
- **The advisory board is not staff**: its own `board` store, so nobody on it is ever in a
  roster, headcount, health figure, required papers or the org chart. A member: name, role
  (President / Secretary / Treasurer / Advisor, or another), email, phone, bio, photo. A
  member who is staff is linked (`staffId`, their profile's name/photo/email, their staff
  login); anyone else gets a username + PIN (`boardLogin`) — usernames are one namespace
  with staff (`usernameTaken_`, staffRegister, adminUpdateStaff). Admin → Advisory Board
  (`adminListBoard` / `adminSaveBoardMember` / `adminDeleteBoardMember`).
- **`getYwamGp`** (also the boot's `org`) — for staff or a board member (`verifyViewer_`
  picks the store by username, so a board member's requests never count as failed staff
  logins): titles, YWAM GP roles, each campus's leadership team, who leads each ministry,
  staff counts, and the board. **teamRoster and staffProfile gain nothing.**
- **The YWAM GP page** (☰ → YWAM GP, `S.view='ywamgp'`): GP leadership, both campus
  leadership teams, and the board with Email / Call for each and "Email the whole board",
  under a note that anything serious — about a leader, safety, abuse, misconduct — can
  go straight to them.
- **Team → Structure → 🌏 YWAM GP** (`S.teamCampus='ywamgp'`, only in Structure, not the
  Directory; `ywamGpChartHtml_`): the whole chart on one screen — the Advisory Board box
  (dashed, "advises") over the YWAM GP Leadership Team (every `GP_ROLES` place, empty ones
  "Not filled yet") over a box per campus (its leadership team + "Open <campus>'s chart").
  Someone with several roles appears in each box. Same `org` data; nothing new on the server.
- **YWAM GP and Advisory Board in every Team view** (Directory · Structure · Strengths ·
  Personalities; `teamOrgScope_` / `teamPeopleIn_`): the buttons 🌏 YWAM GP and 🛡️ Advisory
  Board sit before the campuses. Directory → YWAM GP lists each place and who holds it;
  Directory or Structure → Advisory Board is the board with contacts. Strengths and
  Personalities match `org` against the roster, so a board member shows only when also on
  staff (the board store holds no type or strengths). The button says "Advisory Board"
  because "Board" is already the meeting board (ក្តារ) in Khmer.
- **Campus Leadership picks its own title** (Profile & settings → Main ministry, and
  sign-up): International Campus Director, National Campus Director, or Director of
  <department>. The option value is `Campus Director#<cdKind>` (`minSelValue_`);
  `updateProfile` / `staffRegister` accept `cdKind` (CD_KINDS only). Admins can still set it.
- **Moving yourself INTO Campus Leadership waits for an admin** (Uriah, Oct 2026), like a
  Campus Leadership sign-up: `updateProfile` saves the rest of the profile but keeps the
  move as `cltRequest` {ministry, cdKind, at} (`cltPending: true` in the answer; shown in
  Profile & settings with "Cancel the request" → `cancelCltRequest`). Admin → Approvals
  lists them under "Moving into Campus Leadership" → `adminDecideCltRequest(…, staffId,
  yes)`. Nobody outside Campus Leadership can add a Campus Leadership row as an extra
  ministry either. Moving within, or out of, Campus Leadership needs nobody.
- **Filling it in**: Admin → Loose ends has "The YWAM GP structure isn't filled in" — each
  campus's Campus Directors with no International / National chosen, and every YWAM GP place
  nobody holds. Admins also get a banner on the YWAM GP page with the count and a link there.
- *(Nov 2026: the report's last part is each campus's **rocks** with where each stands, `rkReportHtml_`.)*
- **The quarter report** (`S.view='report'`; the board's **Report** tab, and "The quarter
  report the board sees" on the YWAM GP page for Campus Leadership and admins;
  `boardReportHtml_`): YWAM GP as a whole and each campus for one quarter of this year, each
  figure with last quarter's under it — staff (today), Staff Health Score (only from
  `REP_MIN_ANSWERS` = 3 check-ins or more), salvations, leadership-school students and
  graduates, community-school students — then the campus leadership team and the quarter's
  objectives with their progress. Only what the board already sees (public getData, roster
  counts, org). "Print or save as PDF" → window.print(); `body.repOn` print rules hide the
  app around it.
- **A board member's sign-in** is a guest-mode variant (`S.board`, `S.guest` true, staff
  `S.auth` empty, `gp-board` in localStorage; index.html sends them here). Since Nov 2026 its
  tabs are **Overview · Campuses · Finances · Board room · Report** (`bdover` / `bdcamp` /
  `bdfin` / `bdroom` / `report`), with YWAM GP, Base (the public base figures), the Quarterly
  report, 360 reviews and the Library in ☰ — see "The Advisory Board: invite link, oversight
  and its own room". (Until then: YWAM GP · Campuses · Report · Library.) Nothing staff. The
  login screen tries `boardLogin` after a staff login fails with no other reason, and
  Continue with Google finds a board member's own sign-in (`staffLoginGoogle` → err `board`).
- tests/test-ywam-gp.mjs (server, 40), tests/test-ywam-gp-ui.mjs (browser, 47).

## YWAM GP's own job titles, and a job in YWAM GP itself (Nov 2026, Uriah)
"I want to move some of our guys into YWAM GP and outside of YWAM Siem Reap, but I can't add those jobs yet in the admin. I'd
like them still anchored in the Siem Reap staff numbers, because we live there … but not in the direct org chart, because I
want to appoint new international and national campus directors."
- **Job titles an admin adds** (☰ → YWAM GP → **YWAM GP job titles**, admins only: `gpRolesAdminHtml_` / `bindGpRolesAdmin_`,
  `#gpRolesAdmin`, `#gprEn` / `#gprKm` / `#gprAdd`, a row `[data-gprrow]` with `[data-gprolename]` → `#gprEditEn` / `#gprEditKm` /
  `#gprEditSave`, `[data-gproledel]` through gpAsk_; typing kept in `S.gpr`). The six built-in places stay. Blob `gpRolesCustom` =
  [{id:'c_<slug>', en, km}] (≤ `GP_ROLE_CUSTOM_MAX` 20), `adminSaveGpRole(user, pin, {id?, en, km})` / `adminDeleteGpRole(user, pin,
  id)` (admins; `exists`, `bad_title`, `too_many`). **Removing one takes it off whoever held it** — refused (`only_role` + names)
  while it is the only YWAM GP role of someone whose job is YWAM GP. `cleanGpRoles_(list, custom)`: a write takes built-in ids
  and titles that exist; a read (`gpRolesOf_`, called everywhere, no blob) only the id's shape, and `getYwamGp` drops any id whose
  title is gone. `getYwamGp` sends `gpRoles` (built in, then custom) and `gpRolesCustom`; the page's `gpRolesAll_()` /
  `gpRoleLabel_` draw both wherever the six were drawn (Positions' ticks, the YWAM GP page and chart, Team → YWAM GP directory
  `[data-gprole]`, My positions, Loose ends). **A custom title is shown as typed** — the admin's Khmer when the app is in
  Khmer, else the English — never through `t()`.
- **`gpHome`: "Works for YWAM GP (not in a campus ministry)"** (Admin → a person → Positions, `#adm_gphome`; `adminUpdateStaff
  {gpHome}`, admins only — `updateProfile` ignores it and ignores dept / ministry / cdKind / ministries for such a person;
  `setMinistryLeader` answers `gp_home`). Needs at least one YWAM GP role (`gp_role_needed`, both sides). Ticked: `campus`
  stays (where they live), `dept` / `ministry` / `cdKind` / `ministries` / `leads` are cleared and kept in `gpWas`, any
  `cltRequest` goes; the form folds the campus-job fields (`.admCampusJob`). Unticked: `gpWas` comes back unless the same save
  names another job (the form shows it again, pre-filled). `publicStaff_` carries `gpHome: true` only when true, so every
  roster has it; `adminStaffOut_` adds `gpWas`.
  - **Counted on their campus** exactly as before — the roster, `staffBreakdown`, who's here, the health pooling, the
    week's board: nothing there reads a department. Team → Directory puts them under a 🌏 YWAM GP heading (`#dirGpHome`).
  - **On no campus chart**: `structPeople_`, `saveStructurePlan`'s `here`, `structApplyRows_` (so applyStructure, the dry
    look and `diff`), `orgChartHtml_`, the students editor and `sbModel_` (tree and tray) skip them — never "Not placed
    yet", never moved by a quarter made live, never drift. Under each campus's chart and board: one line, "YWAM GP team
    living here: names" (`orgGpHereHtml_`, `[data-orggphere]`, `[data-gogpchart]` → the YWAM GP chart). A snapshot saved
    while someone was still on the chart keeps them: that quarter is history.
  - **On YWAM GP's side**: `getYwamGp`'s `gp` rows carry `home`, each campus `gpHome` (who lives there); the page, the chart
    and the directory say "{title} · lives in {campus}". Their page and Home read "YWAM GP · {titles}" (`gpHomeLine_`,
    `#personGpHome`); Profile & settings says so (`#profGpHome`, `#myPosGpHome`) and hides the ministry pickers.
  - **My Ministry is YWAM GP's page** (`gpMinistryHtml_`, `#gpMinistry`, `#gpmRoles`, tabs `[data-gpmtab]` Rocks · Tasks):
    **YWAM GP's rocks** — the one `rocks` store with campus `'gp'`, dept `'YWAM GP'` (`GP_CAMPUS` / `GP_DEPT`, the page's
    `GP_ROCK`), written by `gpHome` people and admins (`canWriteRock_` / `rkCanWrite_`; a rock they add with no place named
    is YWAM GP's), read by all staff — also on the YWAM GP page (`gpRocksHtml_`, `#gpRocks`); Tasks is their own GP Tasks
    (`gptPageHtml_(null, true)`). An admin among them has "Open a campus ministry's page" (`#gpmCampusMin`, `S.gpmAway`,
    back by `#gpmBack`). No Scorecard, no meeting room.
  - **Oversight** (`gpTeamSees_(s)` in api.js — a sibling of `boardSees_`, not a board seat): `gpHome` people and the
    built-in `director` role read what the Advisory Board reads, both campuses — `overseeAuth_` (`getBoardOverview`,
    `getBoardLeadership`), `fin2Get`, `qrViewer_`. **It gives no write anywhere and never the Board room** (`boardRoom` still
    asks `boardSees_` or an admin). Page: `gpOverCan_()`; `bdCan_()` = `bdRoomCan_()` (the board, admins) or them; ☰ →
    **🌏 YWAM GP oversight** (`gpover`) for those not on the board, `[data-gooversee]` on their pages; the row of tabs has no
    Board room and `S.view='bdroom'` falls back to the Overview. tests/test-board-room.mjs §6 calls **every handler as such a
    person and as a twin without the flag, each from the same store**: the flag may open only the four reads and change
    only YWAM GP's rocks, and what those reads send is scanned for everything the board is never sent.
  - **What they lose on purpose**: Campus Leadership's rights (`canLead_`, the leadership meeting and rocks, arranging
    the structure), every ministry's page and numbers, leading a ministry. Loose ends does not list them under "No
    department or ministry".
- **New Campus Directors**: the freed seat is filled the usual way (Admin → a person → Department Campus Leadership, Main
  ministry International / National Campus Director). **That pick's value is `Campus Director#national`** and Admin used to
  save it as written — the form now splits it and sets "which one" with it, and `adminUpdateStaff` splits it too.
  Loose ends → "The YWAM GP structure isn't filled in" lists a campus with no International or no National Campus
  Director (`[data-loosecd]`).
- tests/test-ywam-gp.mjs, test-ywam-gp-ui.mjs, test-structure.mjs, test-structure-board-ui.mjs, test-board-room.mjs §6,
  test-stafftype.mjs (the headcount). Khmer: docs/khmer-needed.md §148.

## Team → Structure (the org chart)
The Team tab has a Directory / Structure toggle (`S.teamMode`). Structure (`orgChartHtml_`)
is the campus as **levels**, the way the Canva chart reads: **Campus Leadership** on top
(the directors — dept Campus Leadership, ministry Campus Director — crowned, then the
department overseers), a connector, then **one box per department** with its overseer and
its ministries, each ministry naming its leader (crown, from `staff.leads`) and its people.
**Departments and ministries only, from profiles**: the boxes are the taxonomy's
(`getDepartments`), the people come from their department / ministry / leads, so moving
someone is editing their profile in Admin — nothing to hand-draw, nothing fetched, no
quarter chips. A person whose profile points nowhere on the chart lands in a dashed
"Not placed yet" box rather than vanishing. Tap anyone → `data-person` → their page.
**Quarters** (`orgStructureHtml_`): a year picker and Q1–Q4 chips (`S.structYear` /
`S.structQ`). The **current quarter is live** from profiles; an admin's "Save this quarter's
snapshot" (`saveStructure`) has the SERVER build a snapshot — `{campus, year, quarter,
people:[{id,name,dept,ministry,role,leads}], savedAt, savedBy}` from the campus's active,
non-archived staff, no photos — into the `structure` blob, replacing the same quarter. Any
other quarter is drawn from its snapshot (`getStructure`: exact → `saved`, else the latest
earlier one → `copied`, else `none`), cached in `S.structCache` by campus|year|quarter, so
the base can look back as people move. Snapshots carry names, so they render after
someone leaves. An earlier version had hand-editable team boxes; it read as messy and was
removed — don't bring the editor back. `test-org-chart.mjs` (browser) and
`test-structure.mjs` (server) cover it.

## The structure: edited on Campus Leadership's tab, as a list or a whiteboard; Team → Structure only shows (Nov 2026, Andrew)
"I prefer the view of the structure in My Team better than the whiteboard. Let's keep both views and be able to edit on both …
when you go to My Team … you can only just view the structure, even as admin or leadership … being able to look through the
quarter and the year. Then in the leadership section in My Ministry … being able to edit … and when it's live there, it'll be
live in the structure in the team section for everybody to see." (This replaces the notes below where they differ.)
- **Campus Leadership → Structure** has **📋 List | 🗺️ Whiteboard** (`sbLookHtml_`, `[data-sblook]`, `S.sb.look`, kept on the
  phone as `gp-sb-look`; the list first). Both read and edit the same quarter through the same model (`sbModel_`). The list
  (`sbListHtml_` / `sbListBoardHtml_`, `#sbList`, `.sbList`): Team → Structure's look — Campus Directors, each department
  with its Director spot and its ministries, students, not placed — built from the model, so it can't disagree with the
  tree. Editing (View / Edit as before): a `.sbListPlus` ＋ on every box (`data-sbbox`, the same sheet), each person a chip
  (`.sbChip[data-sbp]`, a tap opens the same person sheet; dragging onto a box works with a mouse), every box a drop target
  (`data-sbdrop`), and the same tray under it (`sbTrayHtml_`). `bindSb_` = `bindSbView_` (the whiteboard's zoom, pan, pinch —
  only when `#sbView` is there) + `bindSbEdit_` (drag, ＋, the sheets — for either view).
- **Team → Structure only shows**, for everyone, admins and Campus Leadership included: no Save, Students, Edit or Arrange
  buttons (`#structEditWhere` points Campus Leadership and admins to the tab). The year picker and Q1–Q4 chips stay. A
  quarter shows **only once made live**: this quarter is its plan once `plan.live` is set, else everyone's profile
  (`#structLiveNote`); the quarter ahead says "isn't live yet" (`#structNotLive`) until it is made live; an earlier quarter
  is its snapshot. "See it as a tree" (`sbTeamHtml_(campus, year, q, live)`) draws the same — never a draft
  (`sbBoardHtml_`'s `planOver`). **Making a quarter live saves its snapshot** if it had none (`structSnapFollow_(…, by)`), so
  a quarter that is over still shows as it was made live.
- tests/test-structure-board-ui.mjs (the list's editing, the switch, Team's view; `teamAsLive`), test-org-chart.mjs.
  Khmer §158.

## The structure whiteboard (teams/23-structure.js, Nov 2026, Andrew)
"Every quarter we restructure everything … a whiteboard view … zoom in and out … a tree graph of the whole structure … a plus
sign in each ministry and department … add people's names and who the leader is … not synced into our staff profile … edited
in the leadership My Ministry, and it shows in Team → Structure … profile faces … click and drag … smooth on mobile and desktop."
- **Where**: Campus Leadership's My Ministry row has a **Structure** tab (`struct` in every `LW_ROLES` tab list, `sbLeadHtml_` /
  `bindSbLead_`): the quarter ahead by default, with this quarter beside it (`[data-sbq]`, `S.sb.year/q`); an admin also picks the
  campus (`[data-sbcampus]`). **Team → Structure** shows the same quarter read only: the list (`orgChartHtml_` now takes the
  quarter's `leads` and `extra`; a typed-in name is a `.orgPerson.extra` span, not a link) and **🗺️ See it as a tree**
  (`#sbTeamOpen` → `S.sbTeam`, `sbTeamHtml_`, ← The list); **✏️ Edit Qn yyyy** (`#sbTeamEdit`, `sbCanEdit_`) opens the tab on that
  quarter. The old admin **Arrange** mode is gone from Team (its code, `bindStructArrange_`, is left unused).
- **The tree** (`sbModel_` → `sbTreeHtml_`, plain HTML laid out by CSS, connectors drawn with borders): the campus, then
  Campus Leadership (`Campus Leadership|Campus Director`), a column per department with its **Director** spot
  (`Campus Leadership|<dept>`) and its ministries under it — the leader(s) first with 👑, then the people, all as faces
  (`sbFace_`, `avatarHtml`) — then 🎓 Students this quarter; read only, anyone not on the chart shows in "Not placed yet".
- **Pan and zoom** (`bindSb_`, `S.sb = {x, y, k}`, a CSS transform on `#sbCanvas`, nothing re-rendered while moving): one finger
  or the mouse moves it, two fingers pinch (every pointer is counted in a capture listener, so a pinch that starts on a face is
  a pinch — the face drag stands down, `B.pinch`), the wheel zooms round the pointer (a trackpad pinch too), − / ＋ / ⤢ fit /
  ⛶ full screen (`.sbWrap.full`, `body.sbFullOn` hides the bottom bar). It opens readable on a phone (`sbFit_(true)`: ≥45%, the
  top of the tree), ⤢ shows it all.
- **Editing** (Campus Leadership on their campus, admins anywhere — `structEditor_` on the server, `sbCanEdit_` on the page): drag
  a face (from the chart or the **tray** under it — everyone, those not on the chart first, a search box) onto a box
  (`[data-sbdrop]`: a ministry, a director spot, Campus Leadership, Students → asks the school, the tray → off the chart);
  ＋ on a box (`[data-sbbox]`) opens a sheet: its people with **Make leader** / ✕, Add people (the people picker, key `sb`), and
  **Someone not in the app yet** (a typed name, `x_…`); a tap on a face opens them: make / not the leader, Move to (any box, a
  school, off), take off the chart, rename or remove a typed name. Each change saves at once (`sbChange_` → `sbSave_`, 450 ms,
  `#sbSaved`). The first change makes the quarter its own (`sbOwn_`: everyone where they stand, the leaders as they are), so a
  profile edited later moves nobody; "Start Qn again from everyone's profile" (`#sbReset`) clears it.
- **Store**: the quarter's row in `structurePlans` gains `leads` ({"Dept|Ministry": [ids]}, null = the profiles') and `extra`
  ([{id:'x_…', name}]), and a place may be `{dept:'_off'}` (off the chart). `saveStructurePlan(user, pin, campus, year, q,
  students, place, leads, extra)` — Campus Leadership of that campus or an admin (was admins only); `cleanStructLeads_` (only
  people here, ≤8 a ministry), `cleanStructExtra_` (≤80). A later quarter starts from it, leaders and names too (`planFor_`).
  A snapshot (`saveStructure` / `structPeople_`) carries both; saving a plan for this quarter or a later one rebuilds an
  existing snapshot. A plan writes no profile until its quarter is made live (below).
- **View and Edit** (Nov 2026, Andrew: "a view mode where you don't accidently move people and an edit mode"): the tab opens on
  **View** (`sbModeHtml_`, `#sbModeView` / `#sbModeEdit`, `S.sb.editing`, kept for the visit; in full screen the switch is in the
  board's bar): the board only moves and zooms — no tray, no ＋, no dragging, faces open profiles. **Edit** brings them, with the
  board outlined (`.sbWrap.editing`). Team → Structure's ✏️ Edit opens on Edit.
- **A drag on the board is never a pull to refresh** ("when I move down, it refreshes the page"): `#sbWrap` carries `data-noptr`,
  and `gpPullToRefresh` (rollup.js) ignores a touch that starts inside any `[data-noptr]`.
- **Which schools run that quarter** ("in Q1, we only have the GPDTS school running"): the plan's `schools` — Leadership
  Development school ministries (`LD_SCHOOL_MINISTRIES` / `STRUCT_SCHOOL_MINS`, `cleanStructSchools_`), null = all.
  `saveStructurePlan(…, extra, schools)` (undefined keeps the quarter's); a later quarter starts from it (`planFor_`); a snapshot
  carries it. While editing, `#sbRun` ticks them (`[data-sbrun]`); viewing, `#sbRunLine` names them. A school not running has
  no box on the tree or in Team → Structure's list (`orgChartHtml_(…, schools)`), with "Not running this quarter: …"
  (`#sbNotRun`, `.orgNotRun`); people placed in it wait in the tray and keep that place for a quarter it runs (`sbOwn_` keeps
  them); a staff student can only pick a school that runs (`sbStuSchools_`). Its leaders and staff go in its box like any ministry.
- **In more than one ministry** (Nov 2026, Uriah: "some people will have 2 ministry jobs … access to both of those ministry
  pages"): the plan's `also` = {staffId: ['Dept|Ministry', …]} (`cleanStructAlso_`: never the main place, never a Campus
  Leadership row, nobody off the chart or a student, ≤ `STRUCT_ALSO_MAX` 4; null = the profiles' `ministries`; the server has
  no taxonomy, so the page offers only real ministries; `saveStructurePlan`'s 11th argument; inherited by `planFor_`; a
  snapshot person carries `also`). The person sheet's "Their ministries this quarter" (`sbAlsoHtml_`, `#sbAlso`): ⭐ the main
  one (`#sbMainTag`), each other with **Make this their main ministry** (`[data-sbmain="key|id"]`, the two swap) and ×
  (`[data-sbalsorm]`), and **Also serves in…** (`#sbAlsoSel` / `#sbAlsoAdd`). The tree (`M.alsoOf`, `M.alsoBoxes`) and Team →
  Structure's list (`orgChartHtml_(…, alsoMap)`) show them in each box, the second face dashed with an "also" tag
  (`.sbFace.also`, `.orgPerson.also`) and counted apart ("2 +1"). Leading a second ministry leaves the main one where it is.
- **A dragged person lands; main job or second job; nobody on the board too much** (Nov 2026, Uriah: "if I grab them and move
  them, they don't drop into the new thing … assign first / primary, secondary jobs … the director of one department is in every
  single ministry. I don't want that"). What was wrong: the tab opens on View, where a grabbed face did nothing at all; a
  Director was drawn dashed in up to four ministries (their profile's `ministries`, which directors tick to reach those pages,
  and their `leads`) and dragging one of THOSE faces moved their main place while the grabbed face stayed; a face dragged from
  the tray towards a box more to the side than up never left the tray; a non-admin's move into Campus Leadership looked done
  ("profile is updated") while it waited for an admin.
  - **One face each** (`M.boxFaces(key)` → `{solid, also, leads}`; the list: `orgChartHtml_`): solid at the main job; dashed
    for a second job chosen on the board, and for someone who leads a ministry from another one (dashed + 👑); never both in
    one box. **Campus Leadership is on the chart once**: a department's Director is never in that department's ministries
    (`structOversees_`, page and api.js), and nobody in Campus Leadership is in a ministry because their profile lists it or
    because they lead it (`alsoOf`, `structAlsoOf_(plan, r, dept, ministry)`) — only an explicit `also` in another
    department shows. The ＋ sheet still lists a box's leaders, a director included.
  - **The board only ADDS a ministry page to someone in Campus Leadership** (`structApplyRows_`): making a quarter live never
    drops a director's `ministries` (so no access is lost and they never show as "differs"); a department's overseer reaches
    their ministries through `canLogFor_` anyway. A director moved into a ministry is an ordinary member again.
  - **The chooser** (`sbDropped_` → `S.sb.drop`, `sbDropHtml_`, `#sbDrop` where the face was let go): a solid face on a
    ministry, when they have a main job elsewhere → **⭐ Main job here** (`#sbDropMain` → `sbMove_`, which also takes them off
    the old ministry's leaders) / **Second job here** (`#sbDropAlso` → `sbAlsoAdd_`; left out with the reason `#sbDropWhy`
    when it can't be: they direct that department, it is already their second job, or they have `SB_ALSO_MAX`) / Cancel
    (`#sbDropCancel`, `#sbDropScrim`). No place yet → lands as main, no question; a Director spot, Campus Leadership,
    Students and the tray as before. **A dashed face is that second job**: on another ministry it moves there
    (`sbAlsoMove_`), on the tray it comes off (`sbAlsoRm_`); the main job stays.
  - **Never silent**: View mode + a drag on a face → `#sbNudge` with **Switch to Edit** (`sbNudge_`; View stays the
    default); a drop is taken by the box under the pointer or a ministry within 26px (`sbDropAt_`), and a miss says where a
    face can go; a tray drag's direction is decided once, and only a finger that sets off sideways scrolls the row; into
    Campus Leadership by a non-admin says so at the drop (6.5 s — `showMsg(text, ms)`) and the face keeps ⏳ (`sbWaits_`,
    `[data-sbwait]`); the save's "profile is updated" no longer counts a move that waits.
  - Khmer §146. tests/test-structure.mjs, test-structure-board-ui.mjs (a leader and a Director landing, mouse and touch).
- **Make a quarter live → profiles** (Nov 2026, Uriah: "move people around … and for that to automatically change in their
  profile"; this replaces Andrew's "not synced into our staff profile"). `applyStructure(user, pin, campus, year, q, {dry})`
  (`structEditor_`; a quarter already over → `past_quarter`): `structApplyRows_` lays the plan over the campus's active staff —
  main place → `dept` + `ministry` (`cdKind` kept only for someone who stays Campus Director), `also` → `ministries`
  (through `cleanMinistries_`), the plan's leaders → `leads` (Campus Leadership's own keys kept; every other key is the
  plan's) — in ONE `mutateStaff_` write, marks the plan `live: {at, by}`, rebuilds the snapshot (`structSnapFollow_`) and tells
  each person on their phone (`structTell_` → `pushNow_`, `structServe` / `structServeLead` in `PUSH_TEXT`). **Left alone**:
  anyone off the chart, staff who are students that quarter, typed-in names, a place with no ministry, and everything else
  on a profile. **Into Campus Leadership by a non-admin is not written**: it becomes the person's `cltRequest` (`by:
  'structure'`, Admin → Approvals) and nothing else of theirs changes; an admin's apply writes it. `dry` (and `diff` on
  `getStructure` / `saveStructurePlan` for whoever may edit) is the same code on a copy: `{changes: [{id, name, from, to,
  waits, alsoAdd, alsoDrop, leadAdd, leadDrop, now}], waiting}`. **Once THIS quarter is live, `saveStructurePlan` applies
  what that save changed** (only the people it moved — `applied` in the answer — so a profile its owner edited is not swept
  back by someone else's move; that shows as drift). A later quarter writes nothing until someone taps the button (it may be
  made live early; changes after that wait for Apply again until it starts). Back to "everyone's profile" clears `live`.
  The page (`sbLiveHtml_`, `#sbLive[data-sblive=off|live|drift]`, above the board in View and Edit): "n people's profiles would
  change" + **Make Qn yyyy live** (`#sbLiveBtn`) → a sheet listing each change (`sbLiveSheetHtml_`, `#sbLiveList`,
  `sbChangeText_`, `#sbLiveEarly` for a quarter not started) → `#sbLiveConfirm`; live: "changes here update profiles
  straight away"; drift: "n profiles differ from this structure" with See / Apply again (`#sbLiveSee`, `#sbLiveAgain`).
  The line follows each save without a redraw (`sbLiveRefresh_`); the roster on the phone follows (`sbPatchRoster_`).
  **The bell**: the boot's `structReady` (`structReady_`, Campus Leadership only; `structurePlans` is in BOOT_KEYS) while this
  quarter has an arrangement of its own that isn't live → "Q1's structure is ready — make it live" (`sbNotifItems_`,
  `[data-gostruct]`, `bindGoStruct_`).
- **My Ministry for someone in 2–4 ministries of their own** (`mmMineHtml_`, `#mmMine`, under the header): a slim row of
  pills, the open one marked, the main one tagged (`[data-mmgo="Dept|Min"]` — not `data-mmpick`; Switch ▾ stays). Only
  main / member / leader options count, never what an admin or director can merely open. Profile → My positions says
  "Main: … · Also: …" (`#myPosMin`). Every tool already let a second ministry in (`canLogFor_` / `memberOf_` on the server,
  `ministries` in each client gate).
- **Nothing on the board reaches a profile except through the button** (Nov 2026, Andrew: "make sure what's edited and changed
  there doesn't affect anything else"; this replaces Uriah's "once THIS quarter is live, saveStructurePlan applies what that save
  changed" above): `saveStructurePlan` never writes a profile (`applied` is always []). After a quarter is live, a change on the
  board shows as `diff` — "n profiles differ from this structure" with See / **Apply again** — and only `applyStructure` writes,
  after the list is shown. The live line says so ("A change on the board waits until you tap Apply again").
- **SR Ministries** (Nov 2026, Andrew: "put Srey Noi, LTN and Ponlork Hope into one ministry named SR ministries … sub
  categories"): `SB_GROUPS` (23-structure.js) draws Sry Noi, LTN and Ponlork School under one heading in Community Service
  (`[data-sbgroup="srmin"]`, `.sbGroup`, `sbMinBoxHtml_`), the board calling Ponlork School "Ponlork Hope" (`sbMinName_`, also in
  `sbBoxName_`). **Only how the board draws them**: each is still its own ministry — its numbers, profiles, tasks, its own drop
  box — and taxonomy.js is unchanged. Team → Structure's list is unchanged.
- **Also serves here** (Nov 2026, Andrew: "put people in multiple ministries"): a ministry's ＋ sheet has a second picker
  (`#sbAddAlso`, people picker key `sbalso`) of people placed elsewhere — a pick adds the ministry as their "also"
  (`sbAlsoAdd_`), their main place unchanged.
- tests/test-structure.mjs (server), tests/test-structure-board-ui.mjs (mouse and touch; the second ministry, making a
  quarter live, the bell, the pills, SR Ministries, Also serves here). Khmer: docs/khmer-needed.md §135, §137, §141, §143. sw.js SHELL v29.

## Where someone serves: an admin or the quarter's structure, never their own profile (Nov 2026, Andrew)
"Instead of edit profile details of the individual, have that in the admin section. Like ministry, ministry leaders, admin,
leadership etc. Once a person makes their profile the ministry will change based on where they are according to the
structure that leadership team sets quarterly. But also, as admin, you can override to custom add people in ministries and
it won't affect the structure."
- **Not on your own profile**: `updateProfile_` ignores campus, dept, ministry, cdKind and ministries unless the account
  is still in the steps after sign-up (`setupTodo`) or waiting for an admin (`awaiting`) — the one time someone picks, as a
  first guess. Profile & settings shows them to read (`profPlaceHtml_`, `#profPlace`, `#profPlaceCampus` / `Dept` / `Min` /
  `Others`, `#profPlaceHint`; the old pickers stay in the page only while `setupTodo`, `profPlaceLocked_`); the save sends
  none of them. (The audit found ticking yourself into Finances, a school or YDC opened their data, and changing your own
  campus moved a leader's access across — this is what closes it.)
- **An admin's placements are overrides** (`adminSet` on the staff record, `adminSetOf_` / `adminSetPut_`): what an
  admin's save ADDS to `ministries` or `leads` is recorded in `adminSet.also` / `adminSet.leads` (what it takes away goes
  from both); a changed main ministry is `adminSet.main = {dept, ministry, cdKind, y, q, by, at}`. `ministries` / `leads`
  stay the lists every gate reads. **`structApplyRows_` (making a quarter live) always keeps `also` / `leads` overrides**,
  and keeps `main` for the quarter it was set in (or one not yet reached, `yq`); a later quarter's structure replaces it
  and clears the hold. "Hand it back to the structure" (`[data-admmainback]` → `adminUpdateStaff {adminMain:false}`) clears
  it at once. The structure never counts an admin's additions as the profile's own: `structOwnMins_` / `structOwnLeads_` on
  the server, and `publicStaff_` carries `adminAlso` / `adminLeads` so the board's `profAlso` / `profLeads` leave them out —
  so the overrides never enter a plan, and nobody "differs" because of them. Admin → a person shows `#admMainNote` (held, or
  "usually set by the structure") and `#admOvAlso` / `#admOvLeads` ("Added by an admin: …"); `adminStaffOut_` carries
  `adminSet`.
- tests/test-access-fixes.mjs (server), test-ministry-browse.mjs, test-ywam-gp-ui.mjs, test-structure.mjs. Khmer §157.

## Connect Claude: a personal key so Claude works in the app as you (Dec 2026, Uriah)
"I want to do most things on the app through using this type of an interface … I want you to be in our meetings and on the app."
- **Profile & settings → 🤖 Connect Claude** (`claudeCardHtml_` / `bindClaudeCard_`, 08-team-profile.js, `#claudeCard`): **Make my key**
  (`#claudeMake` → `claudeKeyMake(user, pin)`) shows `gpc_` + 48 hex once (`#claudeKeyOut`, `#claudeCopy`, `#claudeDone`, `S.claudeNewKey`),
  with the line to paste it into Claude's own secure form, never a chat; then "Connected since …" (`#claudeOn`) with **Turn it off**
  (`#claudeOff` → `claudeKeyOff`) and Make a new key (the old one stops). Staff only (not students, guests, the board, the preview or
  the tasks app). The boot's own card carries `claude: {on, at}`; the roster nothing.
- **Server**: `staff.claudeKey = {hash, salt, at}` (a salted hash only). A call with `Authorization: Bearer gpc_…` is signed in as the
  key's owner — the entry point puts their username and the key in the call's first two places (whatever the call named), and
  `credOk_` takes the key (`claudeKeyOk_`) — so every handler's own rights checks apply, exactly as if they had tapped it. **Never
  through the key** (`CLAUDE_KEY_NEVER`, both in the header path, answered `not_through_claude`, and in `credOk_` by the request's
  `__fn`): making or turning off the key, the PIN, password and Google sign-in, sign-in links, granting admin and the admin's account
  tools. A wrong key answers `auth`; a key is never a guessable sign-in (`loginGuessable_`), so it writes no login counter.
- **How Claude uses it**: the person makes a key and gives it to Claude through Claude's secure credential form for the site's host
  (header `Authorization`, Bearer); Claude then posts `{fn, args}` to `/.netlify/functions/api` with empty first two args.
- tests/test-claude-key.mjs (server and the card). Khmer §211.

## The access audit (Nov 2026, Andrew: "look for loopholes regarding the access and who has access to what")
Four read-throughs of api.js (sign-in and public doors; private data; ministry / leadership / admin rights; portal,
students, board, files), each finding proved against the real handlers. Fixed:
- **The sign-in limit holds against a burst**: a PIN or password try is reserved BEFORE it is checked, on the account's own
  counter `loginTry:<username>` (`loginReserve_` / `loginSettle_`, `mutateKey_` with an id per try): more than
  `LOGIN_GATE_MAX` (20) in flight or 5 failures in the window → refused unchecked / locked 15 minutes. A 48-hex device token
  (Google, a sign-in link) is never held up (`loginGuessable_`), so nobody can sign a Google user out with bad PINs; a lock
  answers `'locked'`, never `'auth'` (`loginLockedNow_` via `clientScope`), so the page doesn't sign anyone out; unknown
  usernames write nothing; a busy counter lets the check go ahead the old way. `clearLoginThrottle_` (a PIN reset, a sign-in
  link) lifts the new lock too. **A PIN or password call now writes that counter** (twice: reserve, settle) — the boot
  test's "a page open writes no blobs" allows `loginTry:` keys; a Google sign-in writes nothing. tests/test-login-burst.mjs
  (600 parallel guesses with the right PIN among them get nobody in — the old code let it through).
- **The public roster** (`teamRoster` with no sign-in, `getData`) has no `username` or `mentorId` (`publicStaff_` =
  `staffCard_` minus those); signed in, `rosterStaff_` / `selfStaff_` / a mentor's lists use `staffCard_`.
- **HR → Candidates follows the portal's scope** (`hrCandidates`: HR and admins everything, portal staff `portalMaySee_`).
- **A typed email never takes over an imported application** (`createApplicant_`: only a Google sign-up or a portal admin
  joins a `portal.imported` record; a hand-added lead still joins on the email), and **the first Google sign-in on an
  applicant account drops the password / PIN and every device token** made by whoever typed the email
  (`portalLoginGoogle`).
- **Staff Debt ($) is not in the public getData** (`PUBLIC_HIDE`; still everywhere else — the finance tool, the pulse,
  Campus Leadership's page, the board's totals); Base's Campus Leadership row no longer lists it.
- **Admin-only leaders** (`rightsLeadKey_` / the page's `rightsLeadKeyClient_` — test-checked): Finances (every ministry),
  Outreach Teams (portal teams), the Leadership Development schools (their applicants), Hospitality (SR Hospitality).
  Campus Leadership's "Who leads what" shows 🔒 for them and `setMinistryLeader` answers `admin_only`; a structure made
  live by someone not an admin neither adds nor removes them.
- **The check-in tag in the public getData changes every quarter** (`surveyTag_`: a hash of the survey token and the
  quarter — never the token), so a former mentor can't follow someone's answers; the health export counts "people who
  answered" within each quarter and takes the largest (`hxModel_`).
- **A new couple-check-up counsellor needs both partners once either has answered** (`mcSetCounselor`: the first choice
  waits as `counselorAsk`, `{asked:true}`; taking the counsellor off needs one).
- **HR can't archive an admin** (`hrArchive` → `admin_only`; `hrArchiveMany` leaves them).
- **A one-person invite link lets one person in, even two at the same moment** (Nov 2026): `staffRegister` first takes a slot
  of its own for the use — `inviteUse:<inviteId>:<n>`, written with `onlyIfNew` (a conditional write the blob store does in
  one step) — and only then marks the `invites` list; no slot left → `invite_used`; an account that can't be made frees its
  slot (`inviteSlotFree_`). `mutateKey_` alone couldn't promise it: its read-back check can pass for two writes a few
  milliseconds apart. A store without conditional writes (the test fakes, the preview) answers nothing to `onlyIfNew` and
  the list's check stands alone. tests/test-access-fixes-2.mjs §10 (its fake store models `onlyIfNew`).
- **The smaller items, fixed too** (Nov 2026; tests/test-access-fixes-2.mjs runs each against the real api.js — the code
  before fails 13 of its checks):
  - `saveEntries` (the old dashboard's door, no caller left) writes only ministries the person may enter (`canLogFor_`);
    the leadership code is as before.
  - `studentsList`: someone there only through the portal sees the students of the schools they work (`portalMaySee_`) —
    each row's invite link is a key; admins, HR and Hospitality see all.
  - An admin's PIN reset (`adminResetPin`), a portal admin's new PIN or password (`portalUpdateAccount`) and a board
    member's new PIN clear `tokens`: every phone is signed out.
  - A waiting leave request goes to the person's mentor NOW (approved): `getTripRequests` / `respondToTrip` look the
    person up; the old mentor no longer sees the reason or decides.
  - Shared with "my mentor" (prayers, library notes and their prayer): the row keeps `mentorFor` (the mentor when it was
    written); `prCanSee_` / `lnCanSee_` also need `mentorForOk_`. Rows from before have none and follow the current mentor.
  - `whosHereTeamPhotos`: a team's faces only while it has a booking tonight (its trip's `candidateId`), else only
    admins, Hospitality and those who work that application.
  - The student app opens once the student is accepted (`studentAuth_` → `not_yet` before accepted; Andrew: "they can open
    it when they're accepted"); the portal shows "Once you are accepted, the GP app opens…" (`#gpAppLater`) instead of the
    button, and the GP app sends a `not_yet` back to the portal.
  - `adminSetActive` refuses switching your own account off (`self_off`).
  - **The leadership and admin codes have a limit on wrong guesses** (`codeOk_` / `leaderCode_`, `safeEq_`): a code given is
    a try reserved on the caller's own counter `codeTry:<address>` (`clientIp_` from `x-nf-client-connection-ip`, kept in
    `clientScope`), 10 failures in 15 minutes → refused unchecked from that address; one try per code per request; no code
    is no try (the public `getData('')` writes nothing).
  - `staffRegister` claims an invite's use BEFORE making the account, in one checked write, and gives it back if the account
    can't be made — a one-person link opened twice at once makes one account (`invite_used`).
- Still not done, on purpose: the department pulse worked out by moving one person (Campus Leadership only, leaves a
  record); `staffRegister`'s typed email (approval stops it; everyone is moving to Google); deleting a whole GP Tasks list;
  a team's signing link never expiring; flood limits on public sign-ups; the server's error text.

## Outreach Teams: the Dashboard (teams/82-teamhub.js; api.js "Outreach Teams' Dashboard", Dec 2026)
Outreach Teams' My Ministry opened on an almost empty Today. Its first tab (the key is still `teams`) is now a **Dashboard** for the people who
host short-term teams: who is here, who is next, and **what each team still needs**, each line a tap to where it is done. Database, Our tools
and Our plan are as they were. Nothing new is stored and nothing is typed.
- **The page** (`thHtml_`, `#thDash`; one listener, `data-th="op|…"`; words `TH_TX`, a draft in Khmer): the hero (`#thHero`: how many things are
  OURS to do now, teams here, who is next, one **Start with** button `#thFirst`); ministries asking for a team (`#thAsks`, Yes / We can't →
  `respondGpTask`; what we said yes to is `#thPromised` lower down); a card a team, here first, then the soonest (`thCardHtml_`,
  `[data-thteam]`: "6 of 12 ready · flights and beds missing", a bar, the lines wanted now with the longest overdue first `[data-thk]`, birthdays,
  Write to the team · Schedule · Application · In the Database, and the whole list folded); today's and tomorrow's visits (`orTodayComingHtml_`,
  inside `#orToday`; it replaces the old card of teams needing a schedule, which is now a line on each team); just left (`#thLeft`: last
  numbers in or not, a thank-you); no dates yet; the year, small; the application link and Add a team. Then the streak and win strip, moved
  from the top to the foot. With no teams the hero says how to start. Teams here or within `TH_OPEN` 30 days are open, others one line.
- **Where a line goes** (`thGo_`): the portal application, only for someone who can open it (`open`; anyone else is told who can, `.thWhy`); SR
  Hospitality's requests for its people, else a message to copy for them; the team's schedule; its card or form in the Database (`T.edit`,
  `thEditGo_`). **Visits to sort out** open in place and are marked there with `outreachCoord`, the call Evangelism's page uses.
- **Messages** (`TH_MSG`, `#thMsg`): what the team still owes us, the beds, a thank-you with its totals; changed as liked, then copied or shared —
  nothing is sent by the app. Khmer for a team from Cambodia, else English. "Thank-you copied" is this phone's only (`gp-th-thanked`).
- **Server** (`thGet(user, pin)`, read only, asked when the tab opens, is come back to, or the app returns to the front): `thItems_` from
  `teamSteps_`, SR Hospitality's bookings (all the beds, not some), the published schedule (changed since = not done), signatures (everyone, every
  document that is on; the count is never less than the team's size), the team's app (link made and two thirds in). A team added by hand: people,
  host, beds, schedule. **`TH_LEAD`** = how many days before arrival each is wanted (flights 60, beds 45, schedule 21…): our starting guess, one
  line to change; before it a thing is only "later", and one that waits on another (e-visas on our letter) says so. `thVisits_` the next 14
  days; `thWeeksOut_` finished weeks with no numbers. A base with no rooms set up isn't asked for beds.
- **Who**: `canLogFor_` Outreach Teams on their own campus (its people, leader, the Community Service director, admins); not Evangelism, applicants
  or the board. Only steps, counts and team names are sent — never a document, an answer or who has not signed; birthdays are the ones
  `outreachBoard` already gives them. Asks only to those who see that list in GP Tasks.
- tests/test-team-hub.mjs, tests/test-team-hub-ui.mjs (`TH_SHOTS=<folder>`), fixtures in tests/teamhub-fixtures.mjs. sw.js SHELL v92.

## Outreach Teams — one record per team, not a weekly form
Outreach Teams (Community Service) doesn't log week by week: a team comes for a stretch
and its numbers are gathered once, when it leaves. So picking it on My Ministry shows a
door to the **Teams Database** page (`S.view='teamsdb'`, `teamsDbHtml` →
`teamsMinistryHtml_`) instead of the week strip / metric form: a Month · Quarter · Year
toggle with a year picker, a dashboard that adds up the teams that **finished** in that period (a team
counts in the period it leaves; a team still here or coming sits in its own list
below), and one card per team with **Edit**. "Add a team" is one form
(`teamFormHtml_`): name, sending base, country, arrived/left, people / men / women /
couples / families, hosted-by, focus, status, every Outreach Teams metric as a total for
the visit (`teamMetrics_` = `metricsFor(...)` minus `Teams Hosted`, so custom metrics
show up here too), men/women reached, notes.

- **Store**: the `teamTrips` blob, one row per team `{id, campus, name, org, country,
  from, to, size, males, females, couples, families, staff, focus, status, notes,
  metrics:{}, reached:{male,female}}`, laid over `netlify/functions/team-seed.js` — the
  30 Siem Reap teams imported from the old Lovable "Outreach Metrics Hub" (`src:
  'lovable'`). `getTeamTrips_` merges seed and stored rows **by id**; editing a seeded
  team writes a full row under its id, deleting one writes a tombstone `{id, deleted}`.
  The seed file is data — never rewrite it. Several 2024–25 seeded teams share
  identical totals; that is how the hub held them.
- **Rights** are `canLogFor_` for Community Service / Outreach Teams — its own staff (main
  or other ministry), its leader, its overseer — echoed back as `canEdit`, which the client
  obeys (no Add/Edit when false). `saveTeamTrip` cleans the record (`cleanTrip_`: name
  required, ISO dates with `to ≥ from`, `Teams Hosted` and SENSITIVE metrics dropped).
- **Everything else still reads weekly rows.** `teamEntryRows_` turns the trips into
  entries — `Teams Hosted` +1 and each metric's total — in the ISO week the team LEFT,
  and `withTeamRows_` lays them over `getEntries_()` in `getData` and in the ministry's
  own payload, **replacing** a hand-logged row for the same campus / metric / year /
  week so nothing double-counts. A cancelled team produces no rows. The Base dashboard
  and the GP roll-up know nothing about trips.
- **Its figures are blocks that wrap** (`#teamTiles`, `.mmGrid.teamTiles`: two a row, three from 520px; every figure shown, no "Show all" link, no sideways strip — Dec 2026, Andrew).
- `getMyBoot` carries `teamTrips` only for Outreach Teams staff; everyone else loads them
  on demand (`#teamsPage[data-campus]` in `bind()`).
- **Every server test copies `team-seed.js` next to `api.js`** (api.js imports it) — a
  new server test needs that line too.
- `test-team-trips.mjs` (server) and `test-outreach-teams.mjs` (browser) cover it.

## A team's head count includes its leaders (Dec 2026, Andrew: "check that … the number of people on the team is including team leaders … for better clarity when booking beds")
- The team form asks "How many people in total, leaders included?" (help: you, your co-leaders and every member), and the men /
  women "leaders included" (portal-forms-default.js; an admin-edited stored copy keeps its own wording).
- `teamCountFloor_` (in `tripFromApp_`): the Teams Database's size is never fewer than the men + women given, nor than the people
  listed (`teamPeople_`: the leader, each co-leader, each member); men / women never fewer than those listed as such. A team that
  has said nothing is left alone. `portalSaveTeamMembers` now syncs the trip, so listing people moves the count.
- SR Hospitality's team request carries `said` (the application's own total) and `leaders`; the card (`hospTeamCountHtml_`,
  `[data-hospcount]`) says "n people, leaders included", "The leader and n co-leaders · m names listed", and when `said` is lower,
  a ⚠️ line saying which number the beds follow (`[data-hospsaid]`). `hospReqNeed_` counts the names listed for a team.
- **Dates and team size, changed in one place** ("make it easy to edit and change the application for both ends if dates change or
  the number of people in the team changes"): one card, `teamQuickHtml_` / `bindTeamQuick_` (portal.html, `#teamQuick[data-tqfor]`,
  `#tqEdit` → `#tqFrom` / `#tqTo` / `#tqSizeIn` / `#tqMales` / `#tqFemales` / `#tqCouples` / `#tqSave`, `#tqCheck` says when men + women
  don't make the total, `#tqLast` who changed it last) — on the team's dashboard (`portalTeamQuick(user, pin, q)`) and on the staff
  record's Trip tab (`portalStaffTeamQuick(user, pin, candId, q)`, `portalStaffCand_`). `teamQuickApply_` changes only what was sent
  (the base row of `itinerary`, size / males / females / couples), on the form's answers (or the draft), logs "Changed their / the
  team's …" and keeps `portal.quick` {at, by, byName, side, was, now} (sent as `application.quick`); then `syncTeamTrip_` moves the
  Teams Database and SR Hospitality's booking. **The other end**: `saveTeamTrip` on a linked team writes its new dates and counts back
  into the application (`teamTripBack_`), so a later change by the team can't put the old dates back.
- **The portal counts the leaders too** (Dec 2026, Andrew: "doesn't include the team leaders into the total people"): `teamHeadcount_`
  (portal.html; the server's `teamPeople_` rule — the leader, each co-leader, each member listed, once each by name) and `teamSaid_` (the
  application's own total, else its men + women). The staff record's People tab heads "Everyone on the team · 14 people, leaders included ·
  9 listed by name so far" (`#panelHeadcount`, the tab's count the same), the team's own Your team members card says the same, its editor
  says "You and your co-leaders are counted already" (`#membersLeadNote`), and the note for hospitality ends "People, leaders included: n".
- tests/test-team-count.mjs, test-outreach-ui.mjs. Khmer §176.
- **Fewer boxes for a team's numbers** (Dec 2026, Andrew: "less on there"): Outreach Teams no longer has Gospel Presentations Given
  ("People Heard the Gospel" is the one gospel number; old values stay saved, unshown); **the children are Boys Reached + Girls Reached**
  (new metrics, in `LATEST_SET` beside Total Kids on both sides), drawn as one group with the total under it (`kidsGroupHtml_` /
  `bindKidsGroups_` — the team app, the Teams Database form; the portal's own copy), and **Total Kids is their sum** (`kidsTotal_` in
  api.js on each week and the visit, `tripMetric_` on the page) — a total typed before stays when neither is given. **Community Service
  Hours is worked out**, never asked, for a team leaving on or after `TEAM_AUTO_FROM`: 30 hours a week (`TEAM_WEEK_HOURS`) for the nights
  it is with us, per person (`tripServiceHours_`, both sides) — still per person, as the base dashboard's Total Volunteer Hours
  multiplies it by Volunteers Mobilized; the Teams Database tile says everyone's (`#hoursTile`, each team's hours × its people) and a
  team's card "⏱ 60 hours of service each · 600 in all" (`teamHoursLine_`). **Men / women reached are no longer asked**: a save without
  them keeps what the week (or visit) had (`saveTeamWeek_`, `saveTeamNumbers_`); the Teams Database form and the staff week table
  show them only for a team that has some. Khmer §279.
- **The team's numbers, week by week** (Dec 2026, Andrew: "have them input it weekly … synced and aligned to the dates they will be in
  Siem Reap"): the weeks are the team's own — week 1 is the day they arrive and the six after it, the last ends the day they leave
  (`tripWeeksOf_` in api.js, mirrored by `twWeeks_` in portal.html). `trip.weeks` = {'1': {metrics, reached, at, by}, …}, kept by number
  (changed dates keep week 1 week 1); `'0'` holds a total typed before weekly numbers began (kept, counted). `cleanTrip_` keeps the
  weeks and makes the visit's `metrics` / `reached` their sum (`tripWeekSums_`), so the Teams Database, the dashboards (still in the
  week the team leaves) and the report read totals as before; a total typed in the Teams Database can't disagree (its boxes are read
  only there while weeks exist, `#teamWeeksNote`). `portalSaveTeamWeek(user, pin, week, metrics, reached)` — the team, once
  arrived, a week that has started (`not_yet`, `bad_week`); `portalStaffSaveTeamWeek(…, candId, week, …)` — staff, any week; an
  emptied week goes. The page (`teamWeeksHtml_` / `bindTeamWeeks_(pre, onSave)`, `#twWeeks_t` on the team's Metrics, `#twWeeks_s` on the
  staff record's Numbers tab): one week open at a time (`[data-twopen]`, last week first while it isn't in), status In / Not in yet /
  Opens {date}, `[data-twsave]`, and the visit so far (`#twTotals_<pre>`). `portalSaveTeamNumbers` (whole-visit totals) is left for
  anything old.
- **"View as applicant" on a real record shows what the team sees** (Dec 2026, the Worcester team): `portalViewAs` with a candidateId
  now sends the weekly cooking / chores schedules, the trip (dates, weekly numbers) and the metric list, exactly as the team's own
  `portalBoot` does — it sent none, so staff never saw the schedules there. A team sees the schedules while its dates take in this
  week or next (or once Arrived), and only weeks that were published. Khmer §177.

## The invite QR — a link page for sharing the gospel (teams/47-invite.js, public/go.html, Dec 2026, Andrew)
"A QR code that they can show to people … a link tree … join our community night, what time it starts … our Google Maps location
… the Jesus film in Khmer … our socials … a tracker … how many scans linked to that person or that team … for everybody on our base
… in the admin page, see what it looks like … edit, add whatever you want." (Evangelism and Community Night had already moved
under Community Service for Siem Reap — `MINISTRY_MOVES_AT`; the EV leader's job is `Leadership Development|Evangelism` in jobs.js,
"EV Leader (Evangelism)", which `GP_JOB_MOVED` reaches from Community Service.)
- **Everyone has their own code**: ☰ → **Invite QR** (`evqr`, `MENU_WHO`) and the locked quick app on My Home (`QA_DEFAULT`, short
  name "Invite") open a sheet (`evOpenMine_`, `#evRoot` / `#evSheet`): the QR (`#evQr`, socials.js's `gpQrSvg`), the scans of my code
  (and, on a team, the whole team's — `#evStats`), the next Community Night, the link (`#evUrl`), Share / Copy (`#evShare`, `#evCopy`),
  **See what they see** (`#evLook`). A team has the same in its GP app: the menu's `tinvite` and a quick app on Home
  (`#teamInviteGo`); it is one of the things an admin can switch off for teams (`invite`, Admin → User view).
- **The code** is a short random ref (`evNewRef_`) — never a name or an id; each person has one, a team member's marked with their team
  (so a team's scans add up across its people): blob `evRefs` = {by: {accountId: ref}, refs: {ref: {kind staff | team, id, campus,
  team, at}}}. `evMyRef(user, pin)` makes it on first use (staff; a team member through `teamCall`,
  `TEAM_APP_FNS`, `TEAM_FN_FEATURE.evMyRef='invite'`) and answers `{ref, scans, teamScans, page}`.
- **The page people open** (`go.html?r=<ref>`, public, Khmer first with English under it): the campus's title and intro, **Community
  Night** (`#goCn`: its next date and time from the Community Night rota — `evNextCn_`, a date marked off is skipped — and where),
  then the links (`#goLinks .lk`: map, the JESUS film, Facebook, Instagram, the website, Telegram, anything added — Facebook, Instagram and
  Telegram with their own logos, drawn in the page, `LOGO` in go.html), and "Shared by
  {first name / team}" (`#from`). `evOpen(ref, scan, campus)` (public) answers the page and counts the scan **once per address, code and
  day** (`evScans` = {refs: {ref: {n, last, days}}, seen: {date, keys}} — the address only as part of a hash, kept for the day;
  `EV_MAX.daysKept` 120 days of daily counts); the page also keeps `gp-ev-seen-<ref>-<date>`, so a reload counts nothing. `&look=1`
  (See what they see, the admin's preview) counts nothing.
- **The page's content** (`evPage` = {campus: page}, `cleanEvPage_`): title and intro in Khmer and English, Community Night on/off with a
  place and a note, up to `EV_MAX` links {kind (`EV_KINDS` map · video · facebook · instagram · youtube · tiktok · telegram · website ·
  other), km, en, url — https only, `evUrl_`}. Until saved, `evPageDefault_` — the links' addresses **ship empty** (the repo is public:
  no real address is invented); a link with no address isn't shown.
- **Editing it** (`evAdminHtml_`, `#evAdmin`): Admin → Messages & settings → **Invite QR page** (`evpage`), and Evangelism's (either
  department) and Outreach Teams' My Ministry → Our tools (`evToolFor_`). Campus chips for admins, the texts (`[data-evf]`),
  Community Night (`#evCnOn`), each link (`[data-evl]`, ▲▼ `[data-evmove]`, ✕ `[data-evdel]`, `#evAddLink`), **Save the page**
  (`#evSave`); beside it the page as people see it, live as you type (`#evPrev`, an iframe of `go.html?preview=1` fed by postMessage
  `{gpEv:'preview', page}`, `evPreviewSend_`), a QR of the base's own page (`#evBaseQr`), and **Scans** by team (`#evTeams`) and by person
  (`#evPeople`). `evAdmin(user, pin, campus, page)`: writing — admins, and `canLogFor_` Evangelism (wherever it sits on that campus,
  `normDept_`) — `evCanEdit_`; reading — those and Outreach Teams (`evCanSee_`).
- tests/test-invite.mjs (server and pages), test-team-app.mjs. Khmer §216. sw.js SHELL v55.
## Evangelism's My Ministry: the bridge to the ministries (teams/49-evhub.js, Dec 2026, Andrew)
"Have this be synced with the outreach teams my ministry. having a shared outreach teams schedule … the EV leader … lead out evangelism
with not only outreach teams but with our campus staff team … helping the outreach team coordinator with communicating with the other
ministry leaders both in campus and outside ministries … helping to book transportation for teams … the EV leader is the bridge for the
inside and outside ministries."
- **Tabs** (`isEvMinistry_`, `mmTabsFor_`; `mmTopX_(sel)` makes the schedule and local outreach top tabs for it alone): **🧭 This week**
  (`evhub`, `evHubHtml_`, the first tab under its own name) · **Team schedule** (`orsched` — the SAME schedule Outreach Teams keeps) ·
  **Local outreach** · Our tools (Ministries & contacts, the Community Night rota, the invite page) · Our plan.
- **Shared, both ways**: `orAuth_` lets Evangelism (`canLogFor_` Evangelism wherever it sits, `normDept_`) edit the schedule and the
  directory, as Outreach Teams and admins do (`a.ev`).
- **This week** (`#evHub`, one `outreachBoard` load): the role (`#evRole`, its job description `#evJob`), teams here and coming in 30 days
  (`#evTeams`, `[data-evteam]` → that team's schedule), this week's visits day by day (`#evWeek`, `[data-evvisit]`, badges), **Ministries to
  ask** (`#evAsk`: each visit in four weeks not yet a yes, by ministry, outside first, leaders named, `[data-evaskset="trip|visit|asked|yes|no"]`,
  📋 the message `[data-evaskcopy]` = `orTellText_`), **Transport to book** (`#evRide`: visits to outside ministries in two weeks and any
  marked as needing it — `[data-evrideopen]` → `#evRideNote` / `#evRideSave`, `[data-evrideset="…|none|need"]`; booked ones folded), and
  the shared Today's counters (`todayPaneHtml_`).
- **The marks live beside the schedule, never in it** (`sc.coord` = {visitId: {ask, askBy, askAt, ride, rideNote, rideBy, rideAt}},
  `outreachCoord(user, pin, campus, tripId, visitId, {ask?, ride?, rideNote?})`, `OR_ASK` / `OR_RIDE`; `orSchedOut_` sends `coord`; a save
  keeps it): marking one is never a change to publish. **A booked ride reaches the team** — `orExpand_(…, coord)` gives the visit `ride`
  (the note), shown with 🚐 in their portal and GP app.
- The EV leader's job description (public/jobs.js) has the bridge, the transport and leading the campus staff in evangelism.
- tests/test-ev-hub.mjs. Khmer §247. sw.js SHELL v57.
- **Evangelism highlighted, and every team on one calendar** (Dec 2026, Andrew: "things that are marked evangelism, can you highlight that? also
  … a calendar view of all the teams and the ability to check off which teams schedule you want to see together"): the second tab reads
  **Team calendar** (still `orsched`, opening on the Calendar — a team opened from This week sets `S.or.view='cal'`, so ← comes back to it);
  This week starts with **All the teams on one calendar** (`#evCalGo` → the calendar with its tick list of teams open). On Evangelism's page
  (`S.orEv`, set as My Ministry draws its pane) a visit to Evangelism — its ministry key `…|Evangelism`, or a list entry or our own title
  naming it (`orIsEv_`) — is outlined in marigold (`.evHi`, `orEvHi_`; 📣 `orEvTag_` only when the name doesn't already say it) on the
  month's day list, the calendar's week, Coming up, a team's week and list, and This week's visits (which also carry the team's colour);
  `#orEvBar` says how many in the next 7 days with **📣 Evangelism only** (`#orEvOnly`, `S.or.evOnly`, filtering `orCalDayItems_`).
  Khmer §255.

## Evangelism's Dashboard (end of teams/49-evhub.js, Dec 2026, Andrew) — live, not beta
"Go with that, and remove the win thing … for the scoreboard, tracking evangelisms led, salvations, healings, people joined Community
Night — but I'm not sure yet, I gotta meet with Yang about that." (This replaces the tabs and the top of This week described above.)
- **Tabs**: **Dashboard** (`evhub`) · **Calendar** (`orsched`: `evCalHtml_` — `#evCalSeg`, `[data-evcal="teams|local"]`, `S.evCal` — the
  teams' schedule or the local outreach calendar, one tap apart; local outreach left Evangelism's tabs and tools) · Our tools · Our plan.
- **Dashboard top**: My Home's card (`evDashHeroHtml_`, `#evHero`): this week's outreaches led, salvations, healings and Community Night
  guests (`[data-evw="led|salv|heal|cn"]`) and buttons (`[data-evgo="log|qr|plan|rota|ask"]`: Log → the Calendar's local outreach Results
  with ＋ Log an outreach open; My QR → the invite QR sheet; Plan → ＋ New outreach; CN rota; Ask → #evAsk), then **This quarter so far**
  (`evQuarterHtml_`, `#evQuarter`, `[data-evq]`, calendar quarter) — no goals yet (to be set once Andrew and Yang decide). The figures
  (`evNums_`) are the local outreach calendar's "How did it go?" and logged outreaches (`loNumRows_`, S.lo) and Community Night's came +
  door guests (S.cni), each loaded once when the Dashboard opens (`evLoadNums_`). Below: teams here and coming, this week's visits,
  ministries to ask, transport, and the role (folded) at the foot.
- **No tap counters and no win strip** on Evangelism (the shared Today pane is gone from it).
- **Healings** (`heal`) is one of the shared outreach numbers now (`LO_NUMS` in api.js and 44-localout.js).
- Words inline {en, km} (`EV_TX`). tests/test-ev-hub.mjs, test-localout.mjs.

## Local outreach: the campus's outreach calendar, run by Evangelism (teams/44-localout.js; api.js "Local outreach", Dec 2026, Uriah)
"Mobilize our outreach teams to be doing and carrying a lot of the evangelism and local outreach … parks … local churches … high
schools and colleges … English corners … game nights … use our base as a ministry hub."
- **Off the ☰ menu for now** (Dec 2026, Andrew: "get rid of it for now. just have it in the evangelism and outreach team my ministry
  page"; `LO_IN_MENU=false` in 01-core.js brings it back — the bell and the Calendar still open it).
- **Where**: ☰ → Operations → **📍 Local outreach** (`localout`, everyone; `S.view='localout'`, `?view=localout`) while it is on, and a tool on
  Evangelism's and Outreach Teams' My Ministry (`localout` in `mmTabsFor_`, `MM_SHELL_KEYS`, `MM_TOOL_INFO`). One page,
  `loHtml_(embed)` / `bindLocalOut_`, `#loPage`: the next four weeks (or three months, `#loLater`) day by day (`.loDay`), each
  outreach a card (`[data-loocc="evId|date"]`): kind and title, time, 📍 place, 👑 who leads, "n of m going" / "k more needed",
  who is going (staff, 🌏 teams, 🎓 schools), **I'll go** (`[data-lome]`, again to cancel). Those who run it also get New outreach
  (`#loNew` → `#loForm`: `#loTitle`, `[data-lokind]`, `#loPlace`, `#loDate`, `#loFrom`, `#loTo`, `#loFreq` once / every week with
  `[data-lowd]` and `#loUntil`, `#loLead`, `#loNeed`, `#loNote`, `#loSave`, `#loDel` through gpAsk_), Edit (`[data-loedit]`), "Not
  this day" on a repeating one (`[data-loskip]`, a `skip` date), a picker to put on a day a team here that day, a school or someone
  on the campus (`[data-logroup]`), and × on anyone (`[data-lorm]`).
- **Server**: `localOut:<campus>` = {events: [{id, title, kind (`LO_KINDS`: park, school, english, games, sport, church, visit,
  other), place, date, from, to, freq none | daily | weekly, days, until (≤ a year; default 90 days), skip, lead, need, note, by, at,
  updated}], sign: {'evId|YYYY-MM-DD': [{id} | {trip} | {school}]}}, `mutateKey_` (shaped in place by `loFix_`). An event repeats
  like a team's visit (`orOccur_`). `localOutBoard(user, pin, campus)` (any staff of the campus; admins any campus),
  `localOutSave(…, id, rec | null)` (a day a change leaves out drops its sign-ups; a new leader is pushed `loLead`),
  `localOutSign(…, evId, date, who, on)` — `{me:true}` any staff of the campus for themselves; `{trip}` (a team whose stay takes
  in the day, else `not_here`), `{school}` (`LO_SCHOOLS` dts, dbs, bcs, sms), `{id}` (someone on the campus) only those who run
  it. **Who runs it** (`loCanEdit_`): `canLogFor_` Evangelism on the campus (its department by `normDept_` — Community Service in
  Siem Reap, Leadership Development in Poipet — so its people, leader and that department's director), Outreach Teams' people,
  admins. Applicants never.
- **A team put on a day is on its schedule**: `orSyncAll_` adds `loTripVisits_` (`local: true`, icon 📍, the outreach's title,
  place and time) to the team's `cand.portal.outreach`, even with no published schedule — so its portal and its GP app show it.
- **The boot's `localOut`** (`loGlance_`; `localOut:poipet` / `localOut:siemreap` in BOOT_KEYS): `soon` — every occurrence of the
  next 45 days with counts only (going, needed, teams, schools; no names) — and `mine` (the ones I'm going to or lead). The page
  works it out again after each answer (`loTake_`). The bell (`loNotifItems_`, `[data-golo]`) from two days before; the Calendar
  (`loCalEvents_`, "Local outreach", mint) shows every one.
- **The numbers every ministry shares** (Dec 2026, Uriah: "shared outreach numbers"): the same six for every outreach (`LO_NUMS`
  on both sides): people reached, heard the gospel, salvations, prayed for, invited to Community Night, to follow up. Two ways in:
  a calendar day once it has come — **How did it go?** (`[data-lores]` → `#loResForm`, `[data-lorf]`, `#loResNote`, `#loResSave`;
  `localOutResult(user, pin, campus, evId, date, rec | null)`, by its leader, anyone who went, or whoever runs the calendar; kept as
  `res['evId|date']` = {nums…, note, by, at}; the calendar tab leads with "How did it go? n to fill in", `#loPast`, the last three
  weeks) — and **＋ Log an outreach** a ministry did on its own (`#loLogNew` → `#loLogForm`: `#lolMin` — the ministries I log for,
  every one for those who run the calendar — `#lolTitle`, `[data-lolkind]`, `#lolDate`, `#lolPeople`, `#lolPlace`, `[data-lolnum]`,
  `#lolNote`; `localOutLog(…, id, rec | null)`: `canLogFor_` that ministry or the calendar's people; at least one number, a day
  that has come; changed or deleted by whoever logged it; `logs` ≤ 1500). An outreach names the ministry that runs it (`min`,
  `#loMin`; none = Evangelism, `evMin`). **The Results tab** (`[data-lotab="nums"]`, `loNumsHtml_`): Month · Quarter · Year
  (`[data-loper]`, ‹ › `#loPrev` / `#loNext`, calendar months and quarters), the totals (`#loTotals`, `[data-lotot]`), by ministry
  (`#loByMin`) and by kind (`#loByKind`), and every outreach (`#loNumList`, ✏️ on a log I may change). Read by everyone on the
  campus; nothing is written into `entries`, so it never counts twice with a Scorecard.
- tests/test-localout.mjs (server and page). Khmer §213, §214. sw.js SHELL v52.

## Community Night: this week's night, the door, following up new friends (teams/79-cnight.js; api.js "Community Night's own page", Dec 2026, Uriah)
The rota, the invites and the door were three tools; this is the one page of the week, on Community Night's My Ministry (Community Service
in Siem Reap, Leadership Development in Poipet). Tabs: **This Thursday** (`cnhome`, named after the rota's own weekday, `cnhTabName_`) ·
**Follow up** (`cnfollow`) · **Rota** (`cnrota`, a top tab here) · Our tools (Invites) · Our plan / Scorecard.
- **This Thursday** (`cnhHtml_`, `#cnhPage[data-cnhpart]`) changes with the moment (`cnhPart_`, Cambodia's clock; `[data-cnh="part|…"]`
  picks another): **Getting ready** — each job, "Nobody yet" in words, a tap opening the rota's own form in place (`rotaFormHtml_` in a
  `#rotaPage`, saved by `rotaSaveDate`), who is invited by ministry, my QR, the list to get ready (`#cnhReady`, ticks belong to that
  night, the list is the team's to change), the message for the team (`#cnhMsg`), the worship plan for whoever can open GP Music. **The door**
  (45 minutes before to half an hour after) — one big count (＋ / −, sent together 700 ms later as `add` with a one-time `rid`, so two
  phones add up and a resend counts once; kept on the phone offline, `gp-cnh-count`), a new friend, the invited (`cnInvCame`), friends
  from before who came back. **How it went** (that night and two days) — came / first time / said yes, one line. Friends nobody is
  contacting, or late, lead it all week (`#cnhLead`); under it the last 12 nights, new friends, who came again, which ministries bring people
  (`#cnhTime`, a table under it). It asks again every 45 s while nobody is writing in it.
- **A new friend is a guest, sometimes a child**: kept in `cnHub:<campus>` = {ready, ticks: {date: {id: {by, at}}}, friends: [{id, date, name,
  minor, contact | guardian, by, notes ≤200, who, due, st todo | contacted | again | church | stop, back, stAt, touched}]}. **Under 18 no contact of
  the child is kept** (the server drops it; a parent's or guardian's is asked for, with how to make contact). A phone number in the name or
  notes is refused (`no_number`). The contact goes at once on "No more contact", 90 days after "In a church", and 180 days after anyone last did
  anything (`cnhFade_`, on the next write; hidden straight away). **Who sees them** (`cnhCan_`): Community Night's people and leaders, the
  department's director, admins — not the Finances leader (narrower than `cnDoorCan_`), Campus Directors or Evangelism; in no boot, report or log.
- **A follow-up is a GP Task** in Community Night's list, given to that person (`cnh` on the task; one a friend), titled "Contact your new friend
  from Community Night" — **no name, no number**, because Campus Leadership reads every list, and `twRun_` never sends it to Claude. It opens
  **My new friends** (`S.view='cnfriend'`, `cnhMine`: only their own). Ticked in GP Tasks → contacted here; said here → ticked there.
- **The numbers count themselves** (`csSync_`): the door's record as before, First-Time Guests never fewer than the new friends written down
  that night; never over a typed number. The door's own taps wait for the hourly count.
- Server: `cnhGet`, `cnhSave(user, pin, campus, op, x)` (tick, ready, count, nums, friend, give, st, back, friendDel), `cnhMine(user, pin, id?, st?)`.
  Words inline {en, km} (`CNH_TX`), Khmer a draft. tests/test-cn-hub.mjs, test-cn-hub-ui.mjs (`CNH_SHOTS=<folder>`). sw.js SHELL v91.

## Rotas: Community Night, and Friday staff development (teams/40-rota.js; api.js "Rotas", Dec 2026, Uriah)
"Their rota needs to be community night schedule … kids ministry, welcome team, worship team, MC, speaker … community night under
leadership development because it's an evangelistic ministry … and then the Friday morning staff development … the international
and the national campus director's job … pick the Friday morning staff development plan for the quarter … pick the person, pick the
topics."
- **🌙 Community Night rota** (`cn`): a tool on Leadership Development › Community Night and › Evangelism (`cnrota` in `mmTabsFor_`,
  `MM_SHELL_KEYS`, `MM_TOOL_INFO`), a **Rota** tab (Community Night) on the Leadership Development director's leadership row (added to the
  `dept` role's tabs for that department only), and ☰ → Operations → **Community Night rota** for everyone to read (`MENU_WHO.cnrota`).
  Jobs by default: Kids ministry, Welcome team, Worship team, MC, Speaker; **Thursdays 18:15–19:30** (Dec 2026, Andrew: "community night
  is every thursday from 6:15-7:30pm"; it was Fridays 18:30) — the day, start, end (`end`, `#rotaSetEnd`) and jobs can be changed
  (`#rotaSet`, ≤10 jobs). A rota still on exactly the old default that nobody chose in its settings (`chosen`, set by rotaSaveSettings)
  reads the new one (`rotaOf_`). The invite QR's page, the invites and the rota show "18:15–19:30" (`rotaHours_`). The page shows the next eight nights; each date: who does each job (people from the campus, or a typed
  name), a theme, a note, or "No Community Night this week".
- **📚 Friday staff development** (`sd`): a **Fridays** tab (`sdev`; seven tabs lay out two rows of four, `.lwSeg4`) on the International and National Campus Directors'
  rows (`LW_ROLES.icd/ncd.tabs`): Q-this and Q-next chips, the quarter's theme and plan (`#rotaQuarter`), and each Friday of the
  quarter with who leads, a translator and the topic.
- **One page** (`rotaHtml_(kind, embed)` / `bindRota_`, `#rotaPage[data-rotakind]`, a date `[data-rotadate]` / `[data-rotaopen]`, its
  form `#rotaForm`: `[data-rotasel]` / `[data-rotaname]` / `[data-rotaadd]` / `[data-rotarm]`, `#rotaTopic`, `#rotaNote`, `#rotaOff`,
  `#rotaSave`); `S.view='rota'` (`?view=rota&kind=cn|sd`) opens it on its own.
- **Server**: `rota:<campus>` = {cn, sd}, each {day, time, roles: [{id, name}], dates: {'YYYY-MM-DD': {who: {roleId: [{id} | {name}]},
  topic, note, off, by, at}}, quarters: {'YYYY-Qn': {theme, note}}} via `mutateKey_`. `getRota` (any staff on the campus; admins any
  campus), `rotaSaveDate` (only campus staff by id, ≤10 a job; a date from 180 days back to 400 ahead), `rotaSaveSettings`,
  `rotaSaveQuarter`. **Who writes** (`rotaCanEdit_`): cn — `canLogFor_` Community Night or Evangelism (their people, leaders, the
  Leadership Development director) and admins; sd — Campus Leadership of the campus and admins. Someone newly put on a date is pushed
  (`rotaOn`); the boot's `rota` (`rotaMine_`: the dates in the next eight days I'm on; `rota:poipet` / `rota:siemreap` in BOOT_KEYS) →
  `S.rotaMine` → the bell (`rotaNotifItems_`, `[data-gorota]`).
- **Later** (Uriah): an evangelism leader who carries Community Night and community outreach — today the rota already lets Evangelism
  in; when that person is named, making them Evangelism's leader is enough.
- tests/test-rota.mjs (server and page). Khmer: docs/khmer-needed.md §181. sw.js SHELL v47.

## Community Night invites (teams/46-cninvite.js; api.js "Community Night invites", Dec 2026, Uriah)
"Mobilize … winning people to Jesus, bringing people to Community Night." Who invited whom to which night, and who came.
- **Where**: ☰ → Operations → **🙋 Community Night invites** (`cninv`, `S.view='cninv'`, `?view=cninv`, everyone on staff) and a
  tool **Invites** on Community Night's My Ministry (`cninv` in `MM_SHELL_KEYS`, `MM_TOOL_INFO`). Tabs (`[data-cnitab]`): **Mine**
  (＋ `#cniNew` → `#cniForm`: the night `#cniNight` — the rota's nights, `[data-cnistep]` how many, names `#cniNames`, the ministry
  it's from `#cniMin`, a note; once the night has passed, "Did they come?" `[data-cnicame="id|n"]`, −1 = some → a number) ·
  **At the door** (the door team: each invite of the night to tick, and new guests with no invite `#cniGuestN` / `#cniGuestSave`) ·
  **Results** (`#cniTotals`, `#cniNights`, `#cniByMin`: invited, came, new guests, by night and by ministry, this quarter).
- **Server**: blob `cnInv:<campus>` = {inv: [{id, by, min, date, count, names, note, came, cameBy, at}], door: {date: {guests,
  note, by, at}}} (`mutateKey_`, `cnInvFix_`, ≤ `CNI_MAX.inv`). `cnInvBoard`, `cnInvite` (your own only; the night must be one of the
  rota's weekday, not marked off, from 14 days back to 70 ahead; 1–30 people), `cnInvCame` (the inviter or the door team; not before
  the night; never more than invited), `cnDoor` (the door team: `cnDoorCan_` = `canLogFor_` Community Night — in Siem Reap under
  Community Service, via `normDept_` — and admins). **Names go only to the one who invited them and the door team**
  (`cnInvOut_`); everyone else gets counts. The nights come from `rota:<campus>.cn` (`cnNights_`).
- **The bell**: the boot's `cnInv` (`cnInvGlance_`; `cnInv:poipet` / `cnInv:siemreap` in BOOT_KEYS) → `S.cnInvMine` →
  `cniNotifItems_` ("Did the people you invited come?" the day after, `[data-gocni]`).
- tests/test-cninvite.mjs (server and page). Khmer §215. sw.js SHELL v54.

## A short-term team in the GP app (teams/43-teamapp.js, Dec 2026, Andrew)
"Move the teams into the impact app … the outreach leader … share that same account in a link … team members click their name
and sign in using google … a limited view customized for teams only … they will not see our base things … only the metrics
that they input … the weekly morning chores and kitchen schedule … their outreach schedule … also the resources … the outreach
teams staff team are also able to see the metrics each team inputs." The portal stays the team's application, and SR
Hospitality's booking follows it as before.
- **The link** (`teamAppLink(user, pin, candId, make)`, `teams.html?team=<48 hex>`): made by the team's leader on their portal
  dashboard (`teamAppCardHtml_`, `#tappCard`, candId ''), by portal / HR staff on the team's record (People tab), by Outreach
  Teams' people on the Teams Database card (`teamAppLinkHtml_`, `[data-tappopen]` / `[data-tappmake]`, `.tAppUrl`) and admins
  (`teamAppGate_`: `hrCandOk_`, or `canLogFor_` Outreach Teams on the team's campus). Only its hash is kept
  (`cand.portal.appLink`); a new one turns the old off. Without `make` it answers who has joined.
- **Joining** (`teamJoinTake_` takes the token out of the address before boot, kept in sessionStorage `gp-team-join`;
  `teamJoinHtml_`, `#teamJoin`, `[data-tjkey]`, `#tjGoogle` → `gglGo_('team')`): `teamAppInfo(token)` (public — the team's name
  and its people's names, `teamPhotoPeople_`, what its signing link already shows) and `teamAppJoin(token, key, googleToken)`. A
  new person is an applicant account with `teamMember {candId, key}` (`cand.portal.appJoined[key]`, one person a name — `taken`);
  a staff Google account is refused (`staff`), the team's own leader comes in as themself, another applicant or another team's
  member gets `other_account` / `other_team`.
- **The wall**: `candidateFor_` gives a `teamMember` account no application, so none of the portal's handlers open the team's
  record, passports or documents; `portalBoot` answers `team_app` and the portal sends them to `teams.html?teamapp=1` (saving
  `gp-team`); `staffLoginGoogle` answers `{err:'team', user, token}`, which the sign-in screen takes into the team view.
- **The team view** (`S.teamApp`, `teamAppRender_` before every staff branch of `render()`, an early return in `bind()` so no
  staff loader runs): one door, `teamCall(user, pin, fn, args)` with `TEAM_APP_FNS` (getMyBoot, getDuty, teamSaveWeek), mirrored
  by `TEAM_FNS_C` in `run()` — anything else is answered "no" on the page. Tabs **Our team · Numbers · Outreach · Chores &
  meals · Resources** (`week` `#teamHero` / `tnums` / `tout` / `sched` — the staff app's own schedules page, read only, while
  `applicantSchedules_` says they are here / `tres` — the portal's resources list, the Outreach Leader's Guide loaded on demand).
  Numbers are the portal's weeks (`tripWeeksOf_`, `saveTeamWeek_` with the member as `by`, `byName` for "Last saved by"), once
  staff have ticked Arrived and the week has started. Log out (`#teamOut`) drops `gp-team`.
- **Outreach Teams' people see each team's numbers**: the Teams Database card shows them week by week (`teamWeeksStaffHtml_`,
  `details.tWeeksStaff`).
- **A team never reaches the staff sign-up by mistake** (Dec 2026, Andrew: a student from a team asked for staff access — "the link …
  should only be for their team app"). The way it happened: a team link that was replaced said "Go to the sign-in page", the STAFF one,
  where Continue with Google offered "I'm new". Now the dead-link page has **Already joined? Sign in to my team's app** (`#tjSignIn` →
  `gglGo_('teamlogin')` → `teamLoginGoogle_`: staffLoginGoogle's 'team' → the team view, staff as usual, anyone else `#tjNotFound` "ask your
  team leader for your team's link") and only a small `#tjLeave` "I'm on the YWAM GP staff — staff sign-in". The staff sign-up says it is for
  staff (`teamNotStaffHtml_`: `#gglTeamNote` under "I'm new on staff", `#regTeamNote` on Create my profile; ⚠️ on a phone that opened a team
  or school link in the last 90 days, `gp-team-was`). Admin → Approvals flags a waiting sign-up whose name or email matches someone on an
  open team application (`adminListStaff` → `teamLike {team}`, `teamLookAlikes_`; `[data-teamlike]`): decline, send the team's link. Khmer §219.
- **Learn Khmer and our socials** (Dec 2026, Uriah: "adding in the learning Khmer language, resources and QR codes to our socials,
  telegram"): Our team and Resources have **🇰🇭 Learn Khmer** (`[data-tkhmer]` → `khOpen_()`, `S.view='khmer'` in `TEAM_VIEWS`,
  Resources marked; ← Back returns where it came from, `S.khFrom`) — progress on the phone, the level test kept there too
  (`S.teamApp` in 15-khmer.js: never `saveLangLevel`, no "shared with leadership" line). Resources leads with **📲 Stay
  connected** (`teamSocHtml_`, `#tSoc`, `[data-tsoc]`): each `social` resource with a QR code, Open and Copy; a tap on a code
  makes it big to hold up (`teamQrSheetHtml_`, `#tQrSheet`, `#tQrClose`). Our team has a card to it (`#teamSocGo`) once any is set.
- **`social` resources** (api.js `RESOURCE_KINDS`): a portal admin pastes the page's address in Portal ☰ → Resources (kind "Social
  media or Telegram"); `cleanResources_` keeps only a real https address (http becomes https, anything else empties it).
  Shipped empty — `r_facebook`, `r_instagram`, `r_youtube`, `r_tiktok`, `r_telegram` — and hidden everywhere until filled. The
  portal's own Resources shows them too (`#resSoc`, `.resSoc[data-ressoc]`). **`public/socials.js`** (both pages): `gpSocKind(url)`
  (the platform from the address), `gpQrLoad(cb)` / `gpQrSvg(text, label)` — **`public/vendor/qrcode.js`** (qrcode-generator
  1.4.4, MIT, loaded the first time a code is wanted; drawn on the phone, nothing sent anywhere).
- **A team's portal is its application and the way into its GP app** (Dec 2026, Andrew: "take it out of the portal view of the
  teams. I think it will only show application, and then GP app … clean these up and make it easy to use"): no tabs and nothing
  in ☰ but Sign out (`studentPortal_()` is true for a team too; `teamPortal_()`); the hero has **📱 Open our team's GP app**
  (`#goTeamApp` → `gp-team`, `teams.html?teamapp=1`; before the application is sent, `#gpAppLater`), and "Enter your team's numbers"
  goes there (`[data-goteamapp]`). Their numbers, outreach schedule (with **Add to my calendar**, `#toIcs` / `teamIcs_` in the
  team's Outreach tab), chores and meals, resources and Learn Khmer are the app's; the portal no longer draws its Metrics,
  Schedule, Our team, Strengths or Resources tabs or the outreach card for a team. Volunteers and staff applicants keep their tabs.
- **🔗 Links to send your team** (`teamLinksHtml_`, `#teamLinks`): one card with the team's **app link** (`#tappCard`) and the
  **legal-documents link** (`#signLinkCard`, `#slShow` / `#slMake` / `#slUrl` / `#slCopy` / `#slShare` / `#slTg`, `#slTally` "n of m
  have signed everything") — right under the hero on the leader's dashboard (once sent in), first thing on the Overview of the
  team's record for staff (it left the People tab). **Only Outreach Teams' people and admins make a team's signing link**
  (Dec 2026, Andrew: "only the teams staff or admin can make the legal docs link"): `signLinkMaker_(s, c)` — app or portal admins,
  and `canLogFor_` Outreach Teams on the team's campus (its people with or without a portal tick, its leader, the department's
  director). `portalSignLink` answers `teams_staff_only` to anyone else, portal / HR staff included; `portalSignStatus` says
  `canMake`. The team's leader only sees where it stands: `portalMySignLink(user, pin, make)` answers `canMake: false` and refuses
  make (`teams_staff_only`); their card reads "See who has signed" and "Our outreach teams staff sent you this link"
  (`signStaffOnlyHtml_`, `#signStaffOnly`). Anyone else's application keeps the record's rule. Khmer §240.
- **Home like My Home** (Dec 2026, Andrew: "make the outreach team app view more like our impact app view"): the tabs are
  Home · Outreach · Numbers · Chores & meals · Resources with the staff app's line icons (`TEAM_SVG`), and the header is the
  language and ☰ (`#menuBtn`; `renderMenu` draws `teamMenuSections_()` — Learn Khmer, Stay connected, Resources, Add the
  outreach to my calendar, then Log out `#teamOut` — and `teamMenuGo_` acts on them). Home (`teamHomeHtml_`) is My Home's
  card (`.hero.myHero#teamHero`): who and which team, the dates and "Day n of m", four widgets (`#teamWidgets`: our stay as a
  ring — or days to go —, outreach with today's count, the numbers' weeks in, chores & meals) and quick apps (`.qaBar.teamQa`:
  Khmer `#teamKhmerGo`, Socials `#teamSocGo`, Resources, Calendar `#teamIcsGo`); then **Coming up** (`#teamNext`: the next five
  things on their schedule, the week at the base included), a card when weeks of numbers wait (`#teamNumsDue`), and the team
  with their initials (`#teamPeople`, `.teamAv`). Nothing new is fetched.
- **The Bible in the team's app** (Dec 2026, Andrew: "would be good to add in the bible feature in the team view"): Home opens
  with the verse of the day (`votdStripHtml_`; its pop-up has no reactions or wall — `votdTeamOut_` sends `noWall`, the
  encouragements are staff's), a Bible widget (`#teamBibleW`) and ☰ → Bible (`tbible`) open the reading plans
  (`S.view='bible'`, in `TEAM_VIEWS`; ← Home). `getVerseOfDay`, `getBible`, `bibleSave`, `bibleText` are in `TEAM_APP_FNS` /
  `TEAM_FNS_C`; teamCall hands the Bible handlers the member it signed in through `BIBLE_VOUCHED` (a WeakSet: nothing from a
  request can be one), so their plans are kept by their own account id and the staff handlers still refuse them. The boot
  carries `votd` and `bible`. No Bible reading habit there (`bibHabit_` stands down).
- **Staff's look at a team's app is live** (Dec 2026, Andrew: "if the team enters metrics or if they do the strengths finders, it shows it"):
  `teamAppView` also answers `teamTests` (`teamTestsOut_`: what each chose to show), which the preview's Our strengths reads
  (`teamTestsLoad_`); the bar has **↻ Refresh** (`#tvRefresh`, `teamViewRefresh_`), and it asks again every minute and when the app comes back
  to the front (`teamViewLive_`) — numbers (`trip.weeks`), strengths and who has joined follow.
- tests/test-team-app.mjs (server and pages), test-portal-page.mjs, test-outreach-ui.mjs. Khmer §193, §197, §198, §207. sw.js SHELL v51.
- **Who has joined** (Dec 2026, Andrew: "the leaders already made the account … but it says 0/15"): the team's own leader counts as
  joined from the start (`teamAppJoined_`: their account, `c.staffId`, is the one that applied — they open the app from the portal and
  never tap their name on the link), and the Teams Database card lists everyone by name, ✓ those in (`[data-tappwho]`). **Co-leaders
  lead too** (`teamLeads_`: 'leader' or a `co|n` key — "Team leader" in the app). Two leaders may share the application's account;
  the other joins the team's app from the link as a co-leader, with her own Google. **A portal account of their own with nothing sent
  in** (someone who signed up in the portal first) joins the team with it — `teamMember` set, `applicantBefore` kept, the draft left as
  it was; an account with an application sent in is still refused (`other_account`).
- **Staff see a real team's app, and who is in it** (Dec 2026, Andrew: "on the portal for admins … see the view of each of the teams?
  With their real data? As well as who's on it and who's not on it yet"): the team's record → Links to send your team → the app card
  has **👁 See their team app** (`#tappSee`; it keeps the staff sign-in and the way back in sessionStorage `gp-teamview` and opens
  `teams.html?teamview=1`), and "Show the link and who has joined" lists everyone, not yet first (`#tappWho`, `[data-tappwho]`).
  `teamAppView(user, pin, candId)` (`teamAppGate_`: the portal / HR staff who work the team, Outreach Teams' people on its campus,
  admins) answers `teamBootOut_(…, view)` as the team's leader — the team's dates, people, numbers, outreach, chores and meals,
  resources; never anyone's tests, Bible or email, and **nothing written** (no trip made) — plus `view.joined` (`teamAppJoined_`).
  The page (`teamViewTake_`, before every other branch of boot) draws the team's view read only (`S.tappPreview` — `run()` lets only
  `teamAppView` out, getDuty answers from the boot's weeks) under `#tvBar` (whose app, ← Back to the portal `#tvBack` → the record
  again, `?open=`) and `#tvWho` ("n of m have joined the app", a tap lists who is in and who isn't yet, `[data-tvwho]`). ☰'s last
  item is Back to the portal. tests/test-team-app.mjs. Khmer §226.
- **Our strengths** (Dec 2026, Andrew: "for the team app view, can you add in the strengths tests"; end of 43-teamapp.js): ☰ →
  Our strengths (`ttests`) and the Strengths quick app on Home (`#teamTestsGo`) open `S.view='tests'` (`teamTestsHtml_`): the staff
  app's own four tests — Personality, Strengths (GP Strengths), the fivefold gifts, Energy at work (`#teamMyTests`, the same tile
  ids, so `bindPersonality` / `bindGStrengths` / `bindTests_` drive them; `ptest` / `ptype` / `gtest` / `gstr` are team views, and
  back goes to Our strengths, `pgBack_`) — then **Your team** (`#teamTestsTeam`, `.teamTestRow`): what each person chose to show
  (type, Top 5, first two gifts, energy), and **Together** (`#teamTestsMix`: personality groups, first gifts). Server: the four
  saves through `teamCall` (`TEAM_TEST_FNS` → `teamTestSave_`, the staff scoring — `cleanPScores_`, `gpStrengthsScore_`,
  `apestScore_`, `weScore_`) into the team's own blob `tests:<candId>` = {people: {accountId: {name, sex, personality, gstrengths,
  apest, wenergy}}}, never a staff record; the boot's `profile` carries their own; `teamTests` sends the shared parts only (the staff
  `shared*_` helpers — no answers, scores or season). Feature `tests` (Admin → User view). No ministry or season on the type page
  for a team. **It stays with the team**: only its own people (`teamTests`) and the staff who work with it — `teamTestsFor(user, pin,
  candId)`, the team app link's gate (`teamAppGate_`: Outreach Teams' people on its campus, the portal / HR staff who work the team,
  admins) — on the Teams Database card, **🧭 Their strengths** (`teamTestsStaffHtml_`, `[data-ttstaffopen]`, `[data-ttstaff]`), the same
  rows the team sees (`teamTestsRowsHtml_`). Khmer §217.
- **Tidied for a phone** (Dec 2026, Andrew: "in the resources … the buttons and the text … overlaps"): the Resources list has its
  own row layout in teams.css (`#tRes .resRow`: icon, title with its note under it, the button on the right — it had none, so
  everything piled up), link buttons aren't underlined, a widget's name on Home wraps under 380px, Chores & meals has no "← My Home"
  in a team's view, and "1 week to fill in". The portal's View as applicant switch is two halves that wrap (`.whatTabs.pvMode`) —
  it sat in the four-a-row grid on a phone and was cut off.

## ⛪ The churches we go to (teams/51-churches.js; api.js "Churches we go to", Dec 2026, Andrew)
"The churches that we are currently attending and serving at … link in the location of churches … the people of our staff that go to
those churches, so that we can help arrange it for the teams."
- **Outreach Teams' My Ministry → Our tools → ⛪ Churches** (`orchurch` in `mmTabsFor_`, `MM_SHELL_KEYS`, `MM_TOOL_INFO`; `chHtml_` /
  `bindChurch_`, called from `bindOutreach_`; `#chPage`, `#chList`, `.chCard[data-church]`): each church with 📍 its place and **Open in
  Maps** (`[data-chmap]`: its map link, else a Google Maps search of its name and place — `chMapUrl_`), 🕒 service times, 🗣️ language
  (Khmer / English / both), 👥 our staff who go (`[data-chpeople]`), the note for teams, 📞 a contact (staff only), "Hidden from teams";
  **I go here** (`[data-chme]`, anyone on the campus's staff, for themselves) and, for those who may change it, Edit (`[data-chedit]`) /
  ＋ Add a church (`#chAdd`) → `#chForm` (`#chName`, `#chPlace`, `#chMapIn`, `#chTimes`, `[data-chlang]`, the people picker key `ch`,
  `#chNote`, `#chContact`, `#chOff`, `#chSave`, `#chDel`; typing kept by `chKeep_`).
- **Server**: blob `churches:<campus>` = {list: [{id, name, place, map, times, lang, note, contact, people:[staffIds], off, created, at,
  by, byName}]} (≤ `CH_MAX` 40 churches, 40 people each; `cleanChurch_`: a map link becomes https or nothing — `chUrl_`; only active staff
  of that campus). `churchesGet` (the campus's staff; admins any campus), `churchSave(user, pin, campus, id, rec | null)` (`chCanEdit_`:
  Outreach Teams' people, Evangelism's — `evCanEdit_` — and admins; `no_name`, `too_many`), `churchMe(user, pin, campus, id, on)`.
- **A team's app**: the boot's `churches` (`churchesTeamOut_`: not hidden; no contact; our staff by first name), ☰ → Churches and a
  quick app on Home (`#teamChurchGo`, `tchurch` in `TEAM_VIEWS`, `teamChurchHtml_`, `#tChurch`) once there is one. Feature `churches`
  (Admin → User view → What they can see). Applicants and the board are not let in.
- Next, if wanted: which team goes to which church on a Sunday (today a "Something else" visit on its schedule does it).
- tests/test-churches.mjs. Khmer §250. sw.js SHELL v59.

## The scavenger hunt in a team's app (end of teams/43-teamapp.js; api.js "The scavenger hunt", Dec 2026, Andrew)
"Can you add a scavenger hunt feature onto the team view for the app?" — the base's "Scavenger hunt · Teams edition" sheet.
- **The list** (`HUNT_DEFAULT` in api.js, 19 things with stable ids `h_…`): places in town to find (laundry, a cafe off base, a
  fruit vendor, an ATM, Pub Street, a pharmacy, Angkor Market, the Botanical Garden, a smoothie shop, Starbucks, Zando, a book
  store, the Royal Palace, durian, fried banana) and things to try in Khmer (`kind:'do'`: say hello to three people, ask three
  names, find two new snacks, order one) — each {id, kind place | do, en, km, tip}. One list a campus: Outreach Teams can change
  it (`huntList:<campus>`, `cleanHuntList_`, ≤ `HUNT_MAX.items` 40; null = back to the sheet).
- **The team's page** (`S.view='thunt'`, `huntHtml_` / `bindHunt_`, `#huntPage`; ☰ → Scavenger hunt and the 🗺️ Hunt quick app on
  Home `#teamHuntGo` with "n/m"): the count and a bar (`#huntCount`), 📍 Places to find and 🇰🇭 Try it in Khmer, each a big tick
  (`[data-hunttick]`, role checkbox) with its Khmer and tip, "Found by {first name}" once ticked, and a photo (`[data-huntcam]`,
  shrunk on the phone under 600 KB, `huntShrink_`; `[data-huntview]` opens it, `#huntShow`). Confetti on each find, a trophy
  (`#huntWin`) when all are found. **One list for the whole team**: a tick shows for everyone. Read only in staff's 👁 preview.
- **Server**: `teamHuntTick(id, on)`, `teamHuntPhoto(id, b64 | null)`, `teamHuntPhotoGet(id)` through `teamCall` (feature
  `hunt`, Admin → User view → What they can see; off → `off`); blob `hunt:<candId>` = {done: {itemId: {by, byName, at, photo}}},
  each photo `huntPh:<candId>:<itemId>`. A photo ticks the item; unticking drops its photo. The boot carries `hunt` =
  `huntOut_` ({list, done: {id: {byName, at, photo}}} — never an id). Bad photo → `bad_photo`, too big → `too_big`.
- **Outreach Teams' tool** (Our tools → 🗺️ Scavenger hunt, `orhunt`, `hbHtml_` / `bindHuntStaff_` at the end of 36-outreach.js,
  `#hbPage`): each team here, coming or left in the last 60 days with its bar and "n/m" (`[data-hbopen]` opens what it found, who,
  and 🖼️ photos `[data-hbphoto]` → `huntPhotoFor`), then the list with **Change the list** (`#hbEdit` → `#hbEditForm`: a row each,
  `[data-hbf="i|en|km|tip"]`, place / Khmer `[data-hbkind]`, ✕, ＋ Add one `#hbAdd`, `#hbSave`, `#hbReset` back to the sheet).
  `huntBoard` / `huntSaveList` / `huntPhotoFor` go through `orAuth_`: the campus's staff read, Outreach Teams and admins write.
- **A race between small groups** (Dec 2026, Andrew: "teams of 4 to 5 … the team leaders … generate team … making sure there's a guy in
  it … start scavenger hunt … a timer … take selfies … see each other's teams doing it … a leaderboard … a point base … the first to finish
  is the winner … a 2-hour limit … live views of people sending photos"). On the hunt page, the card `hgHtml_` (`#hgCard[data-hgstate=none |
  setup | live | done]`, end of 43-teamapp.js, `S.hg`): the team's leader or a co-leader (`teamLeads_`) taps **Make the groups** (`#hgMake`
  → `huntMakeGroups_`: round(n/4.5) groups, the men then the women spread round first so each group has a guy where there are enough;
  names `HUNT_GROUP_NAMES` Lotus, Mango…), moves someone by tapping them then a group (`[data-hgperson]`, `[data-hgmoveto]`), picks the time
  (`[data-hgmins]`, 30 min – 3 h, 2 h by default) and **Start the race** (`#hgStart`). Live: a countdown (`#hgTimer`), "Your group"
  (`#hgMine`), the leaderboard (`#hgBoard`, `[data-hgrow]`: points, found, 🏁), the live feed of selfies (`#hgFeed`, `[data-hgshot]`, small
  copies loaded six at a time) and finds (`#hgNews`); the list below ticks for the person's own group (`[data-hgtick]` / `[data-hgcam]` /
  `[data-hgview]`), never the team-wide list. Points (`HUNT_GAME`): 10 a find, +5 with a photo, +25 for finding everything — **the first
  group to find everything wins**; at the end time it reads as over, and with no finisher the most points wins. The leader can end it
  (`#hgStop`), **Race again** with the same groups (`#hgAgain`) or make new ones. The page asks `teamHuntGame` when the hunt opens and every
  `HG_POLL_MS` (15 s) while a race is on and the page is in front — about 480 calls a phone over two hours.
  Server (teamCall, feature `hunt`): `teamHuntGame`, `teamHuntGroups(make | move key groupId | again)`, `teamHuntStart(mins)`,
  `teamHuntStop` (leaders), `teamHuntGameTick(itemId, on)`, `teamHuntGamePhoto(itemId, jpeg | null, small)`,
  `teamHuntGamePhotoGet(groupId, itemId, 'thumb'?)` → `teamHuntGame_`; blob `huntGame:<candId>` = {groups, status, mins, start, end, done:
  {groupId: {itemId: {by, byName, at, photo}}}, finished, winner}, photos `huntGp:<cand>:<group>:<item>` and small copies `huntGt:…`; no ids
  go out. Outreach Teams' tool shows each team's race on its card (`huntBoardOut_` → `game`, `huntGameSummary_`; `hbGameLine_`).
- tests/test-team-hunt.mjs. Khmer §232, §235.
- **The staff's own race** (Dec 2026, Andrew: "put the scavenger hunt on the staff app as well but for now just keeping it in admin section and the
  ability to choose who will be playing"): one race a campus, `huntGame:staff:<campus>` = the team race's doc plus `players` [staffIds].
  **Admin → 🗺️ Scavenger hunt** (`shunt` in ADMIN_SUBS → `shOpen_('admin')`, `S.view='shunt'`, `shPageHtml_` / `bindShunt_` at the end of
  43-teamapp.js): campus chips (`[data-shcampus]`), **Who is playing** (`#shPlayers`: `#shPickOpen` → the campus's staff to tick, `#shQ`,
  `[data-shpick]`, `#shAll`, `#shClear`, `#shSave`; can't change while a race runs), then the team's own race card and list in staff mode
  (`hgStaff_()`: `hgCall_` sends each call as `staffHunt(user, pin, campus, op, args)`, ops game | players | groups | start | stop | tick |
  photo | photoGet; "Staff edition"). **Only the players see it**: the boot's `staffHunt` (`staffHuntGlance_`, `huntGame:staff:*` in
  BOOT_KEYS) → `S.staffHunt` → ☰ → 🗺️ Scavenger hunt (`shunt`, `shOn_`), where they play in their group; anyone else gets `not_player`.
  Admins run it on either campus. Server: `staffHunt`, and `huntGameDo_` — the race's one engine, which `teamHuntGame_` now calls too;
  photos `huntGp:staff_<campus>:…`. The list is the campus's hunt list (the teams' one). tests/test-staff-hunt.mjs. Khmer §242.

## A scavenger hunt with a link: anyone in the room plays (teams/68-huntevent.js, public/hunt.html; api.js "A scavenger hunt with a link", Dec 2026, Andrew)
"Create a one-time link for everybody to play together with … whether staff, student, whoever … a waiting room … generate the teams … an
animal team … don't show anyone … make the noise of the animal … begin scavenger hunt … a 1 hour limit … everybody must be in the photo …
every minute you're late, they lose 5 points … another QR code … end race … bonus things … live feeds" — and a Christmas list. The staff race
(above) is untouched and stays for staff only.
- **Admin → 🗺️ Scavenger hunt** has **👥 Staff race | 🎟️ With a link** (`hevSegHtml_`, `[data-shmode]`, `S.hev.mode`). With a link: ＋ A new hunt
  (a name, 🎄 Christmas list | 🗺️ Our usual list — `[data-hevtheme]`, `#hevCreate`), the campus's hunts (`[data-hevopen]`). A game
  (`#hevPage[data-hevst]`, steps Set up · Scan in · Teams · Hunt · Results): ⚙️ Settings (`#hevSet`: name, how long `[data-hevmins]`,
  points lost a minute late `#hevLate`, a team photo needed `#hevPhoto`, the city items `#hevCity`, our own rules `#hevRules`) and **📋 The list**
  — the game's own, changed freely before it starts (`[data-hevi="i|en|tip|pts|bonus|city|icon"]`, ✕, ＋ Add one, Save the list, Start again from
  either list). **📲 Scan to join** (`#hevJoin`: the QR, the link, Copy / Share, **⛶ Show big on a screen** `#hevBig` with who is in), the
  **waiting room** filling as people scan (`#hevRoom`, ✕ takes someone out), **🎲 Make the teams** (`#hevTeams`), the teams (`#hevTeamsCard`,
  each an animal with its noise; tap a name then a team to move them; Mix again; Back to the waiting room), **📜 Read the rules out**, **🏁 Begin**
  (`#hevStart`). During the hunt: the clock with **+5 min** (`#hevClock`), 🏆 scores (found, back, minutes late and points lost, **Mark back** by
  hand), **🏁 the finish QR** (`#hevFin`, big on a screen), 📸 the live feed, End the game. Done: the winner, ▶ Play again (a new link, the same
  list), Delete. The page asks again every 3 s while people scan in, 8 s during the hunt.
- **The players' page** (`public/hunt.html?g=<id>.<secret>`, public, no account, English with ខ្មែរ at a tap, red and green with snow for
  Christmas): type a name → Join → the waiting room (who is in) → **your secret animal**, hidden until held (`#secret`, press and hold; "Don't show
  anyone! Make the noise and find your team") → when it begins: the team, the clock (amber in the last 5 min, red and counting once over), the
  rules, 📋 the list (📷 Take the team photo on each — the camera opens; ⭐ bonus ones; Undo), 🏆 scores, 📸 live feed. **The finish QR**
  (`…&end=<secret2>`) on a team member's phone shows 🏁 End our race → on time, or "4 min late: −20". The phone keeps its key in
  `gp-hev-<id>`; it asks every 4 s while waiting, 12 s during the hunt.
- **The rules on the server** (`huntEvent(user, pin, op, args)` — admins only: list, create, get, save, template, kick, teams make | move, lobby,
  start, extend, back, end, reset, newlink, photoGet, delete; `huntPlay(token, op, args)` — public: info, join, state, tick, photo, photoGet,
  finish): teams of four or five (`ceil(n/5)` teams), each a random animal of `HEV_ANIMALS` (21: chicken, cow, dog … with their noise, Khmer too);
  a player is sent only their own animal and never anyone's team before the hunt; someone joining late goes into the smallest team; a find is a
  team photo (with a small copy for the feed) unless the game says otherwise, worth the item's points; nothing counts after the end; each minute
  after the end (rounded up) costs `late` points, counted until a team scans the finish QR (or the admin marks it back, or ends the game). Only the
  player key's hash is kept. Every write takes the game's lock (`ssLockTake_`), so a room joining at once loses nobody; the page tries again on
  `busy`. Blobs `huntEv:<id>`, `huntEvIndex`, photos `huntEvPh:` / `huntEvPt:`. The Christmas list is `HEV_XMAS` (near the base and in running
  distance; three city ones, off unless ticked).
- **Live, and photos taken in the game** (Dec 2026, Andrew: "a live feed leader board that updates live … a live feed of the teams posting the
  photos … the photos they take are taken directly from the game"): a player's phone shows **where their team stands** under the bar (`#liveRank`:
  🥇 #1 of 4 · 30 points, ▲/▼ when it moves), the scores tab as a live board (a bar each, ▲/▼, "● Live"), the **live feed** as posts (team, who,
  how long ago, the photo; new ones outlined) and a **"📸 Cow just found: …" alert** that drops in when another team posts (`#toast`, a tap opens the
  feed); it asks every 8 s during the hunt. **📷 Take the team photo opens the game's own camera** (`#camBox`: getUserMedia, front camera first for
  a team selfie, 🔄 to switch, the shutter, Use this photo / Take it again) — never the gallery; only if the browser won't open the camera is the
  phone's own camera offered (a file input with `capture`). The admin has **📺 Live board on a screen** (`#hevBoardGo` → `.hevBoard`: the
  leaderboard with ▲/▼, the newest twelve photos, the clock; it asks every 4 s).
- **📺 The TV view** (Dec 2026, Andrew: "a side live view of the teams posting that I can put up on the TV"): `hunt.html?g=…&tv=1` — opened in
  the TV's browser (or a laptop on the projector), no sign-in, while the admin runs the game from a phone (`#hevTv` on the admin page: Open the
  TV view / Copy). It asks `huntPlay 'board'` every 4 s: the waiting room is the join QR (socials.js + vendor/qrcode.js) and who is in; while teams
  find each other, "🐾 n animal teams — make your animal's noise" and the rules, never who is in which team; during the hunt the clock, the
  leaderboard (▲/▼) and the newest twelve photos (`photoGet {tv:true}`, small copies only); at the end the winner. The rules also show on every
  phone in the waiting room and while teams find each other ("Read the rules while you wait"; before the start they say how many minutes).
- **A room of a hundred** (Dec 2026, Andrew: "run a sample game … with 70-100 people and fix any issues"). A simulated game (100 phones on a
  slow store: a join burst, polls, 220+ photos, the finish QR) worked but showed three things, fixed:
  - **Phones keep up from a board the edge keeps** (`hevBoardServe_`: GET `api?hev=<link>`, `Netlify-CDN-Cache-Control: public, s-maxage=2`,
    `Cache-Control: no-cache` for the phone): polling every 3–8 s was 45,000–90,000 calls an hour for one game; now the server answers the
    board about once every 2 s however many phones ask. A phone asks for its own state (`huntPlay 'state'`) only when something of its own
    changed (`needMine` in hunt.html): the status, `trev` (a counter `hevTeamsChanged_` moves whenever anyone changes team — make, move,
    kick, a late joiner, back to the waiting room, play again), or its own team's row in the scores (`found`, `last` = its newest find,
    `back`). A board's clock may be seconds old, so only the phone's own calls set its clock (`takeG(d, shared)`). The TV uses the same GET.
    If the GET fails, the page asks the server as before. Polls: 3 s waiting and teams, 6 s during the hunt (TV 4 s).
  - **Photos are pictures at their own address** (`hevPicServe_`: GET `api?hevp=<link>&t=<team>&i=<item>&v=<when found>`, the small copy, else
    the photo; a year, immutable, durable at the edge; only once live) — no `photoGet` call per photo per phone; a new photo is a new address.
  - **Joining in a crush**: `hevMutate_` holds the game's lock for one read and one write (no read-back — the lock keeps others out; a store
    without conditional writes still uses `mutateKey_`) and hands the changed game back, so an answer needs no second read; `ssLockTake_`
    asks whether the holder died every fourth try, not every one; the page tries a busy join up to 12 times and says "Joining… lots of people
    are scanning in". 100 people over 45 s: every join under 1 s. 100 in the same 8 s: all in, slowest ~13 s; 150 at once on a slow store:
    all in, slowest ~34 s.
  - **Thirty animals** (`HEV_ANIMALS`: goose, gecko, dove, parrot, cricket, dinosaur, sea lion, bear, tiger added), so 150 people are still
    thirty teams of five; the 151st is told the game is full.
- **The Christmas list is all on campus** (24 Dec 2026, Andrew: "just have them do it here on campus … make it so that they can do it here and to
  get creative"): `HEV_XMAS` is 20 creative team challenges and 5 bonus ones a team does together here (a human tree, a nativity, a Jingle Bells band,
  grass angels, a card for someone on campus…) — no city items, nothing that needs anyone to go out. A rule the admin writes in English with its Khmer on the next line (or English lines first, then their Khmer in the same order) shows as one rule with the Khmer under it (`ownRulesHtml` in hunt.html, `hevOwnRules_` on the admin page). A new Christmas game (and switching an empty-rules
  game to the Christmas list) starts with `HEV_XMAS_RULES`: stay on campus, get creative, put back what you borrow (English and Khmer). Admin's
  "Include the city ones" tick shows only when the list has a city item.
- **What each one looks like, and Khmer on every line** (24 Dec 2026, Andrew: "make sure that there's Khmer translation … show examples or visuals on
  what it says because some may be confusing"): each Christmas item carries `pic` (an emoji picture, lines split by "/"), `ex` and `exKm` (a worked
  example) from `HEV_XMAS_EX`; `hevCleanItems_` keeps them. On a player's card, **👀 What does it look like?** (`details[data-ex]`, `exHtml`, open
  state kept across redraws in `exOpen`) shows the picture and the example. In English the Khmer sits under every title, hint, example and rule
  (`.kmTip`, `trKm`); in Khmer the Khmer alone.
- **Fixed before the first real game** (24 Dec 2026): the admin's page keeps updating after leaving it and coming back (`H.t` is 0 when no poll waits,
  `hevPoll_`), its clock counts from the server's (`hevTake_` / `hevNow_`); a photo still uploading counts up to `HEV.grace` (45 s) after the end; a
  team that has scanned back adds no more finds (`back`); the finish code opened in a browser that never joined says what to do and offers no join
  form (joining there could end some team's race); the hidden animal is `touch-action:none` so a wobbling finger doesn't hide it; removing someone
  from the waiting room no longer wipes unsaved list edits (only save / template / create / get / reset clear `H.d`).
- tests/test-hunt-link.mjs (server and pages, with Chromium's fake camera; `HL_SHOTS=<folder>` saves pictures). Words inline {en, km} (`HEV_TX`,
  hunt.html's `T`), Khmer a draft. sw.js SHELL v81, `GP_MOVE_PAGES` has hunt.html.

## Admin → User view → What they can see (Dec 2026, Andrew)
"In the admin setting under view, can manually check off what they are able to view and access so that we can just do it
ourselves instead of asking you every time."
- Under the User view list (`uviewHtml_` → `uvAccessHtml_`, `#uvAccess`, `UV_ACCESS` in 43-teamapp.js): two cards of ticks
  (`[data-uvacc="kind|feature"]`), **Short-term teams** — Outreach schedule, Our numbers, Chores & meals, Resources, Stay
  connected, Learn Khmer, Bible — and **Students** — Schedules, Library, Weekly goals, Habits, Their mentor, About me. Each tick
  saves at once for everyone of that kind (`adminViewAccess(user, pin, kind, off)`, admins only; with no kind it only reads).
  Staff aren't here: what staff see follows their ministry, role and each part's own rules.
- **Kept as what is OFF** (blob `viewAccess` = {team: {off, at, by, byName}, student: {…}}, `VIEW_FEATURES` in api.js), so a
  part added later starts on; unknown names are dropped (`bad_kind` for a kind that isn't one).
- **The server refuses what is off**: `teamCall` (`TEAM_FN_FEATURE`: getDuty → sched, teamSaveWeek → numbers, the four Bible
  calls → bible) and `studentCall` (`STU_FN_FEATURE`) answer `{ok:false, err:'off'}`. Both boots carry `access: {off}` — the
  team's as `S.tappOff` (`tOn_(f)`: tabs, widgets, quick apps, ☰, the view guard, the verse), the student's as `S.stuOff`
  (`sOn_(f)`: the Schedules and Library tabs, ☰'s Library, My Home's goals, habits, mentor and About me). The team preview
  (`teamAppPreview_`) follows the ticks.
- tests/test-team-app.mjs (the door, the ticks on the admin page, a team view with parts off), test-students.mjs,
  test-student-app-ui.mjs. Khmer §208.

## Adding people by hand: Admin → Add people (Staff · Students · Teams); a school's link; its staff; My class (teams/62-students.js, Dec 2026, Andrew)
"Make it so that it's all just in the admin section instead of the HR … add people … separated to categories like staff, students, teams …
for students … categorized by school … Siem Reap January DTS … invite to app … a one-time link … click on their name and then sign with Google
… Siem Reap and Poipet like a tab … you can manually add people … make a link for 10 people … if it's made with Poipet, it sticks with Poipet."
Live (students aren't beta testers). **HR has no Students tab any more**: everything it had is in Admin → Add people → Students.
- **Admin → Add people** has three tabs (`addCatHtml_`, `[data-addcat]`, `S.addCat`): 👤 Staff (the form, access code and invite link as they
  were), 🎓 Students, 🧭 Teams. The page's blurb: "Staff, students and teams — added by hand, with a link to send".
- **🎓 Students** (`stuAdminHtml_` / `bindStuAdmin_`, `#stuAdmin`, `S.stuAdd` — always built with `stuAddState_`, which fills defaults):
  Siem Reap | Poipet (`[data-stucampus]`); a card per school of that campus (`[data-stuschool]`, from `schoolGroups` — the portal's accepted
  students, e.g. "DTS · Jan 2027", and names added by hand; a school with nobody yet still gets a card, `stuSchoolsOf_`): the names (✓ in the
  app, ⏳ still applying), counts, **📲 Invite to app** (`[data-stuinvite]`) → how many people NOT on the list may also join by typing their
  name (`[data-stuseats]` 0 · 5 · 10 · 20 · 30; 0 by default for a school with names, 10 for an empty one) → **Make the link** (`[data-stulinkmake]`,
  `schoolAppLink(…, seats)`, `teams.html?school=…`, shown once with the message, Copy / Share / Telegram — `stuLinkBoxHtml_` / `stuLinkBind_`).
  **✍️ Add names by hand** (`#stuAddHandOpen` → `#stuAddHand`: this campus's schools, names one a line → `adminAddStudents(user, pin, {campus,
  school, names})`, admins only, ≤60: each a student candidate at stage arrived on that campus and school, with its own invite; `exists`,
  `twice`) — then each one's own link, folded (`[data-stuone]`). **📋 Every student profile** folded (`#stuAllFold`, `adminStudentsHtml_({admin,
  campus})`: that campus's profiles, staying with us (Siem Reap), a student's page and See their app, archive a finished school; `stuAdminOn_`
  covers it). A student's page goes back here (`adminBackHtml_('add')`; after a preview, `gp-stu-back` → `adminSub 'stuone'` / `'add'`).
- **A school's link** (`schoolLinks['campus|key']` = {hash, at, by, **seats**, **taken**}, `schoolLinkOut_`): `appGroupFor_` finds the group,
  or an empty one for a school the campus runs (so a link can be made before anyone is on the list); a DTS with no schools set up in GPDTS →
  Database (Poipet) is one group, key `dts`. The join page (`teamJoinHtml_`, kind `school`) lists the accepted names and, while places are
  left (`schoolAppInfo` → `open`, `left`), **Not on the list? Type your full name** (`#tjNewName`, `#tjNewUse` → key `new`) →
  `schoolAppJoin(token, '', googleToken, name)`: a place is taken in one checked write (`full`), a name already on the list is refused
  (`on_list`), and the profile is made **on the link's campus and school** (`source:'link'`; a `dts:<id>` link places them in that school) —
  the account's campus too. Nothing crosses campuses: a link belongs to one campus, and so does everyone made from it. ≤ `SCHOOL_SEATS_MAX` 80.
- **🧭 Teams** (`teamsAddHtml_` / `bindTeamsAdd_`): Siem Reap | Poipet (`[data-addteamcampus]`), the Teams Database's teams from the portal
  here or coming (`getTeamTrips`), each with its app link (`teamAppLinkHtml_` / `bindTeamAppLink_`, 43-teamapp.js).
- **My Ministry → Our tools → 🎓 Our students** for a school's own staff (`stus` in `mmTabsFor_` when `stuMinFor_(sel)`: Leadership
  Development's DTS, DBS, BCS, SMS on a campus that runs it — not GPDTS): `schoolStudents(user, pin, campus, school)` (`stuSchoolStaff_`: that
  school ministry's people and leaders on that campus, the Leadership Development director, HR of the campus, admins) — every student,
  joined or not, their mentor, shared type and Top 5, this week's goals; the school's link (with places, as above; an empty school too); each
  one's own link; **See their app** (`studentAdminView` lets them in; back comes to this page, `gp-stu-back-mm`, "Back to My Ministry").
- **The student app: 👥 My class** (`stuClassHtml_`, `#stuClass`, after Mentorship): the boot's `classmates` (`stuClassmates_`: the same group,
  accepted, them first) — each by name with the type and Top 5 they chose to share (never answers, scores or emails), "Not in the app yet"
  dimmed, and the strengths two or more share (`#stuClassMix`). Admin → User view → What they can see → **My class** (`class`).
- **No Gmail? A username and PIN** (Dec 2026, Andrew: "if a student doesnt have a gmail, can they make an account with user and pin?"): once a
  name is picked (or typed) on a school's link, **No Gmail? Make a username and PIN instead** (`tjPinHtml_` / `bindTjPin_`, `#tjPinOpen` →
  `#tjPin`: `#tjPinUser`, `#tjPinPin`, `#tjPinPin2`, `#tjPinGo`; the two PINs checked on the page) → `schoolAppJoin(token, candId, '', newName,
  {username, pin})`: username 2–20 of a-z 0-9 . _ - (one namespace with staff and the board — `username_taken`), 4 digits (`bad_pin`), never for
  someone already joined (`already`); the applicant account has no email or Google, a salted PIN hash, and the link's campus and school, as a
  Google join would. Next time they sign in on the portal (Staff, or a username and PIN?) and tap Go to GP app; the GP app's sign-in sends them
  there. An admin can reset the PIN (Portal → Accounts). Khmer §268.
- **Which DTS** (Dec 2026, Andrew: "make sure that you are making the invite link for the school for DTS … for the poipet DTS, it's the 2026
  October DTS"): a campus whose DTS students are in no DTS school (Poipet — its DTS isn't run through GPDTS → Database) has a plain
  "DTS" card; it makes **no link** and asks **Which DTS?** first (`stuDtsFormHtml_` / `stuDtsBind_`, `#stuDtsForm`: `#stuDtsName` e.g.
  "October 2026", `#stuDtsFrom`, `#stuDtsTo`, `#stuDtsSave`; the same on My Ministry → Our students, and ＋ Set up a DTS school
  `#stuDtsNewOpen` for the next intake) → `stuDtsSchool(user, pin, campus, {name, from, to, year})` (admins and `stuSchoolStaff_` for
  dts): adds the school to `dtsDb:<campus>.schools` (the list GPDTS → Database keeps), puts the plain group's students in it
  (`dts.schoolId`), and moves a link already made for 'campus|dts' to 'campus|dts:<id>' — the same link, now "DTS · October 2026".
  `adminAddStudents` takes a DTS school by its key ('dts:<id>', its chips `stuAddKeys_`). `stuAddState_` fills `S.stuAdd` in place
  (handlers hold that object). Khmer §270.
- **A school's student app, live** (Dec 2026, Andrew: "as admin, be able to see the live data view of the student view of the school"): each
  school's card (Admin → Add people → Students, `[data-stuschoolsee]`) and each group on My Ministry → Our students (`[data-stuminschool]`)
  has 👁 See the student app → `schoolAppView(user, pin, campus, key)` (`stuSchoolStaff_` — the school's staff, the Leadership Development
  director, HR of the campus, admins): a boot as the class sees it — the class with what each shared (`stuClassOf_`), this week's schedules,
  the mentors, the Library, nobody's own goals or habits — plus `students` (those in the app). The page (`stuSchoolViewOpen_` →
  `stuPreviewApply_`) draws it read only under the bar: **See it as** (`#stuPreviewAs`: the class, or one student → `studentAdminView`, the
  switch staying), **↻ Refresh** (`#stuPreviewRefresh`, `stuPreviewRefresh_`; also every minute and when the app comes back to the front,
  `stuLiveTick_`). `run()` lets `studentAdminView` / `schoolAppView` out of the preview, nothing else. Back returns to the campus's schools
  (`gp-stu-back` = 'school:<campus>') or My Ministry. Khmer §269.
- tests/test-students-poipet.mjs (`STU_SHOTS=<folder>`), test-student-app-ui.mjs. Khmer §266, §267. sw.js SHELL v73.
- **Taking someone out of the student app** (Dec 2026, Uriah: staff who joined a school link with a Gmail their staff profile didn't
  have were then signed in as students and stuck): a student's page (Admin → Add people → Students → a profile, or HR → Students) has
  **Take them out of the student app** for admins (`adminStuRemoveHtml_`, `#stuRemove`, `[data-sturm="disconnect"|"remove"]`) →
  `adminRemoveStudent(user, pin, candId, mode)`: their applicant account is deleted (only `kind:'applicant'`, never a team member,
  worship-only or staff account — `not_student_account`) with its `stu:<id>` blob, so every phone is signed out and the Gmail is free;
  the profile gets a new invite; `remove` also archives it. The answer names a staff profile with the same name on that campus
  (`staffMatch`); the result card (`#stuRemoved`) says what to tell them (Continue with Google → connect to my profile, once with
  their PIN) and offers a sign-in link straight into that staff profile (`#stuRmMake` → `adminSignInLink`). tests/test-students.mjs.
- **Where each student stands, in plain words** (Dec 2026, Andrew: a ✓ for anyone with a portal account was confusing — "only once
  they are accepted … the student app … for now only into the portal"): a school card's names are ✓ **in the student app** (accepted AND
  opened it — `inApp`), a plain name **accepted, not in it yet** (send the link), ⏳ **still applying** (the portal only — `studentAuth_`
  already answers `not_yet`), each `[data-stustate="in|ask|wait"]`, with a key under them (`[data-stukey]`) and "n in the student app" in
  the counts. The student app stamps its first open (`opened` on `stu:<id>`, studentCall getMyBoot); `stuOpened_` also counts anything saved
  there before the stamp. `appGroups_` members and `schoolStudents` carry `inApp`; `joined` still means "has an account". Khmer §271.

## Student sign-in set up by their staff; one profile per student (end of teams/62-students.js; api.js "Student sign-in", Dec 2026, Uriah)
"Increase the ease of login for DTS students … manually logging them in, not through the portal … people are having a hard time creating
multiple accounts, and then so I'm not able to merge them or manage them."
- **The GP app opens the student app itself**: a student account (`isStudentAcct_`: an applicant with `applicant.type 'student'`, not a team
  member) signing in on teams.html — Continue with Google (`staffLoginGoogle` → `{err:'student', user, token}`), a username and PIN
  (`staffLogin` → `{err:'student', user}`), or a sign-in link (`staffUseSignInLink` → `{err:'student', user, token}`) — goes straight into
  student mode (`gpStudentEnter_`, 01-core.js); it used to send them to the portal. The sign-in screen has **🎓 A student with a username and
  PIN? Sign in here** (`#stuPinLogin`); "No profile for that Google account" says a student shouldn't make one (`#gglStudentNote`), and so
  does the staff sign-up's note (`teamNotStaffHtml_`). A student finds their account by Gmail however it's written (`emailKey_`).
- **🔑 Set up their sign-in** (`stuLoginCardHtml_` on a student's page in Admin / HR, `[data-stulogin]` on My Ministry → Our students; the
  sheet `#stuLogSheet` in `#stuLogRoot`): **📧 Their Gmail** (the first Continue with Google opens their app), **🔢 Username + PIN** (a new
  PIN signs out every other phone), **🔗 One-time link** (`teams.html?signin=`, 72 hours) — then the message to send (`#stuLogMsg`, Copy /
  Share / Telegram). `adminStudentLogin(user, pin, candId, {email} | {username, pin} | {link:true})`: admins, HR of the campus, the
  school's own staff (`stuManage_` → `stuSchoolStaff_`); a student with no account gets one joined to the profile (`made`). Each row says
  how they sign in (`stuLoginOf_` → `login`, `stuLoginLine_`).
- **👥 Might be the same person** (`stuDupesHtml_`, `#stuDupes`; `studentsAdmin` and `schoolStudents` answer `dupes` from `stuDupes_`: one
  campus, names alike by `stuNameSim_` — the same words, the other way round, a letter or two off, one name inside the other — or the
  same Gmail): **Merge…** → which profile stays (`[data-stumkeep]`), and when both have a sign-in which one (`[data-stumacct]`) →
  `adminMergeStudents(user, pin, keepId, dropId, useAcct)`: the other profile archived "Merged into …" (`archived.merged`), its details
  filling what the kept one lacks, the sign-in not chosen deleted with its `stu:` data. **Not the same person** hides a pair on that phone
  (`gp-stu-notdupe`). A student's page also has **Same person as another profile?** (`#stuMergeWith`). Different campuses can't merge.
- **The school link asks "Is this you?"** (`#tjMaybe`): a typed name like one on the list (`stuNameSimC_`, the page's copy of `stuNameSim_`
  — test-checked) shows those names before Google or a PIN; **No — I'm new** goes on (`schoolAppJoin`'s 6th argument `sure`; without it
  the server answers `maybe`). A staff sign-up waiting for an admin that looks like a student is flagged in Approvals (`stuLike`,
  `stuLookAlikes_`).
- tests/test-student-login.mjs (server and pages). Khmer §275.

## The student app's tabs: Share · Learn · Team (teams/64-stuapp.js, Dec 2026, Uriah)
"An evangelism tab … the link with the Jesus film … the QR … the 4 spiritual truths … little tools for evangelism … their English Khmer
language tool … their team tool … their school breakdown of how their strengths are … their outreach team … very friendly … the 3 months
they're in class, not only outreach."
- **The bar**: My Home · 📣 Share (`stushare`) · Learn (`khmer`, Learn Khmer / English as it is — no ← at its top for a student) · 👥 Team
  (`stuteam`) · Library. Schedules left the bar: they are on My Home's card and in ☰ (`sched`). `STUDENT_VIEWS` has the three.
- **Share** (`stuShareHtml_`, `#saPage`): three big doors — the good news in four steps (`#saGospel` → gospel.html in a full-screen sheet in
  the app, `#saGospelRoot`), the JESUS film (`#saFilm`: the campus invite page's video link from `evMyRef`'s `page`, asked once when Share
  opens, else jesusfilm.org's Khmer page; `#saFilmShare` sends it), my QR (`#saQr` → evOpenMine_); my outreach count (below: "The students' outreach numbers"); five tools (`[data-satool]`): my story (three parts), conversation
  starters (one at a time, English and Khmer), people I'm praying for (first names, "I shared with them"), a prayer to pray together.
  **The story and the names stay on the phone** (`gp-stu-share:<id>`), never sent. My Home has one card to it (`.saHomeGo`).
- **Team** (`stuTeamHtml_`): my tests (aboutMeHtml_; the tests' ← comes back here, `pgBack_`), then **My class | Outreach team**
  (`[data-saseg]`): the class's strengths (stuClassHtml_) and the outreach team (stuOutreachHtml_), or a line that it shows here once the
  leaders make the teams (`#saNoOut`). Opens on the outreach team when there is one. My Home no longer shows class, outreach or About me.
- Admin → User view → What they can see has **Share** and **Learn** for students (`share`, `khmer` in VIEW_FEATURES / UV_ACCESS).
- Words inline {en, km} (`SA_TX`), Khmer a draft. tests/test-student-app-ui.mjs (`STUAPP_SHOTS=<folder>`). sw.js SHELL v76.

## The students' outreach numbers, team moments and the board (end of teams/64-stuapp.js; api.js "The students' outreach numbers", Dec 2026, Uriah)
"A daily counter and then weekly totals … how many people did they pray for … see get healed … share the gospel with … accepted Jesus …
one person to put in that 20 … their own personal numbers, team numbers, and then the other team and personal numbers … a fun game …
encouraging one another, praying for one another … still keeping the right heart." Live (students aren't beta testers). His choices: a
group is a **team moment**; the **whole school** sees everyone's numbers; the one new Share tool is **When someone says yes**.
- **Share → My outreach count** (`soCountsHtml_`, `#soCounts`, `[data-socard]`): four counters — 🙏 prayed for, ✨ saw healed, ✝️ shared the
  gospel, 🎉 said yes to Jesus (`SO_K` / the server's `SO_KEYS` pray, heal, gospel, salv) — for the day shown (`[data-son]`, − / +
  `[data-socount="key|±1"]`), this week and in all under each (`[data-sowk]`, `[data-soall]`), ‹ › back six days (`#soPrev` / `#soNext`,
  `#soDayLbl`). A tap paints at once (`soTap_` → `soPaint_`, never a render); the DAY's numbers go 800 ms after the last tap (`soFlush_` →
  `stuOutSave(date, nums)`, absolute values, so a resend changes nothing); what hasn't arrived waits on the phone (`gp-stu-out:<id>`,
  `#soNote` says so) and goes the next time the page can. The page says the school sees these numbers. The old phone-only counts
  (talked / prayed / shared, promised private) are no longer shown and were never uploaded.
- **＋ Team moment** (`#soMomOpen` → `#soMomForm`: `#soMomWhat`, `#soMomWhere`, `#soMomDate`, `[data-somomn]`, `#soMomSave`; only for a
  student on an outreach team): a group that heard together, logged ONCE by one member — `stuOutMoment(rec | null, id)`: always for the
  student's own team, at least one number (≤5000 each), a day up to 14 back; changed or removed only by whoever logged it. **It counts
  for the team's total, never for a person.**
- **Team → 🏆 Together** (`[data-saseg="board"]`, `soBoardHtml_`, `#soBoard`; "See all the teams" `#soBoardGo` on Share): "Why we count"
  (`#soHeart`: to celebrate and keep going, never to compare), Today | This week | All (`[data-soscope]`), all of us together (`#soAll`),
  a card a team (`[data-soteam]`: mine first, then by name — never ranked): its four numbers (its people's own + its moments), "As a
  team" (`[data-sotogether]`), its people (`[data-soperson]`, mine open, others behind `[data-soopen]`), its moments (`[data-somom]`, ✕
  on mine), and classmates on no team yet (`_loose`). Two taps for a team or a person, counted over seven days, one of each a day, a tap
  again takes it back: 🙌 Well done and 🙏 I prayed for you (`[data-socheer="target|kind"]` → `stuOutCheer`; never for yourself). Loaded
  when opened (`stuOutBoard`, kept a minute, ↻ `#soBoardRefresh`). A campus with no outreach teams shows just the class.
- **Tool: When someone says yes** (`yes`, `soYesHtml_`): six steps (`SO_YES`: pray with them, how to stay in touch, invite them this week,
  one thing to read, tell your team leader, message within two days) and **People to follow up** (`#soFolName`, `#soFolHow`, `#soFolAdd`,
  `[data-sofoldone]`) — kept on the phone only (`follow` in `gp-stu-share:<id>`), never sent; after `SO_FOLLOW_DAYS` (2) Share leads with
  "Follow up with …" (`#soFollowDue`). A + on "Said yes" offers the tool (`#soYesNudge`).
- **Server**: blob `stuOut:<campus>` = {counts: {accountId: {date: {pray, heal, gospel, salv}}}, moments: [{id, teamId, date, what, where,
  nums, by, byName, at}], cheers: {date: {'p:<key>' | 't:<teamId>': {cheer: [ids], pray: [ids]}}}} (`mutateKey_`; ≤500 a number a day,
  today back six days; 800 moments; cheers kept 14 days). Four more `STUDENT_FNS` through studentCall (`stuOutCall_`; feature `share`, so
  Admin → User view switches them off; mirrored in `STUDENT_FNS_C`): `stuOutSave`, `stuOutMoment`, `stuOutBoard`, `stuOutCheer`. The
  boot carries the student's own (`stuOut` = `soMine_`: today, weekFrom, the last seven days, week, all) — a page open still writes
  nothing. `soRoster_` = the campus's outreach teams of the student's school (GPDTS → Database → Outreach; Poipet, `DTS_COACH_CAMPUSES`)
  and the classmates on none; `soBoard_` never sends an account id (a person is `soPid_`, a short hash). **Nothing is written into
  `entries`**: GPDTS's own week-by-week outreach tables are apart, so nothing counts twice. Weeks are Monday to Sunday, Cambodia.
- **Staff**: the coach view (☰ → Outreach teams, `dtsCoach`) shows each team's totals for the week and in all, read only (`t.out`,
  `[data-dtcout]`). Not built: leaders logging a team moment, a push when someone cheers you, the numbers on a staff dashboard.
- tests/test-student-outreach.mjs (server and pages; `SO_SHOTS=<folder>` saves pictures), test-student-app-ui.mjs. Words inline {en, km}
  (`SA_TX`, `SO_YES`), Khmer a draft.

## My two wheels of life, and coaching a DTS outreach team (end of teams/64-stuapp.js, 63-dtscoach.js; Dec 2026, Uriah)
"A good coaching view for all of the strengths and Myers-Briggs in the teams … put in the Wheel of Life … where they're strong, in the
areas of their internal and external wheels of life." Live (students aren't beta testers).
- **The student app**: one card on My Home and on Team (`stuWheelCardHtml_`, `#swGo`) → view `stuwheel` (`stuWheelHtml_`, `#swPage`).
  From the "Called" course, Day 4: the **outer** wheel (`SW_OUT`, where a coach helps) and the **inner** one (`SW_IN`, where a
  counselor or pastor helps), nine parts each, 1–10 — the public app's own parts and questions. The form (`#swForm`: Outer | Inner
  `[data-swtab]`, a row a part `[data-swrow="o|faith"]` with ten taps `[data-swv]`, painted with no redraw; last time's score dashed),
  **who can see it** — 🔒 Only me / 🤝 My leaders too (`[data-swshare]`, must be chosen the first time) — `#swSave`. The result
  (`#swResult`): both wheels drawn (last time as a line), Start with your lowest (`#swLow`), Where you are strong (`#swStrong`), every
  part with ▲/▼, who sees it with a button to change (`#swShareFlip`), Check again.
- **Server**: `stuWheelSave` through studentCall (feature `wheel`, Admin → User view): `{o, i, share}` — all eighteen parts or
  `incomplete`, `need_share` until chosen; `{share}` alone changes who sees. `stu:<id>.wheel` = {checks [{d, o, i}] (12, one a day),
  share}; the boot's `wheel`. `STU_WHEEL` = the page's ids (test-compared). **Private unless shared**: classmates and teammates never
  get it (a student's copy of their team has no wheel); `studentAdminView` shows it only when shared (`hidden` otherwise).
- **The coach view** (☰ → Outreach teams; `dtsCoach` now sends each student's `wheel` {d, o, i, was} when shared, else `wheelDone`):
  the mix adds the four letter pairs with what the lean means (`dtcPairsHtml_`, `[data-dtcpair]`, folded) and who is who
  (`[data-dtcwho]`); **🎡 Wheels of life** (`dtcWheelHtml_`, `[data-dtcwheel]`): who shared, where to start as a team and the average
  a part, lowest first, once three have shared; under each person how to coach them by their type (`[data-dtctipfor]`, our words,
  `c_minds`…) and their lowest and strongest parts (`[data-dtcpw]`); who still has tests to take (`[data-dtctodo]`).
- tests/test-dts-coach.mjs (`DTC_SHOTS=<folder>`). Words inline {en, km} (`SW_TX`, `DTC_TX`), Khmer a draft.

## A school as a group, with one link into the app (Dec 2026, Andrew)
"What we do for teams portal and the impact app, I want to do the same for the DTS and other training schools … for each school
like DTS 2027 … make it easy to make link for app for the individuals of students … view the current applicants for the DTS Jan
2027, like put them in one 'team' so that you can make links for the school."
- **The groups** (`appGroups_(campus)`, `schoolGroups(user, pin, campus)`): each DTS school of the campus (GPDTS → Database's
  schools; a student is in the one `dtsSchoolOf_` says, key `dts:<schoolId>`, label "DTS · Jan 2027"), and DBS, BCS, SMS as one
  group each (`SCHOOL_LINK_KINDS`). Members: the current applicants — applied or further (or sent in), not closed, not graduated —
  each with their stage, `ok` (accepted or further) and `joined` (has an account). Each caller sees only who `hrCandOk_` lets them.
- **The portal** (a school's tab: `schoolGroupsHtml_` / `bindSchoolGroups_`, `#sgCard`, `#sgLoad`, `[data-sgopen]`,
  `[data-sgmake]`, `.sgUrl`): "🎓 Schools as groups" — each group's counts ("n applicants · a accepted · j in the app"), its names
  and **Make the school's app link** (`schoolAppLink(user, pin, campus, key, make)`, `teams.html?school=<48 hex>`; blob
  `schoolLinks` {'campus|key': {hash, at, by}}, only the hash; a new one turns the old off).
- **Joining** (the team link's page, `S.tjoin.kind 'school'`; `schoolAppInfo` / `schoolAppJoin(token, candId, googleToken)`): the
  link lists only the ACCEPTED students (the student app opens once accepted — `studentAuth_`; `not_yet` otherwise); a student
  taps their name and signs in with Google. One with a portal account must use its Google / email (`not_you`); one with none gets
  an applicant account joined to the application (as `portalJoin` does); a staff Google account is refused. Then `gp-student` and
  the student app (`gpStudentBoot_`).
- tests/test-team-app.mjs §4b and its pages. Khmer §194.

## Outreach Teams: schedules for the teams, and the ministries directory (teams/36-outreach.js, Dec 2026, Andrew)
"For the teams … a tools/resources tab … ministries with contacts and ministry leaders with location and a description … we create
outreach schedules for teams on google calendar … it will also show which ministries are available for the teams, kinda like our
hospitality system … the portal teams applications synced … says schedule not made yet and once the schedule is made, it will show up
in the outreach leaders app view on the portal" — and "make it like google calendar like there's recurring and repeating things".
Andrew's answers: the directory is staff only; availability is each ministry's weekly times; Outreach Teams staff (and admins) edit;
schedules move into the app (nothing is written to Google).
- **Where**: Outreach Teams' My Ministry → Our tools: **📅 Outreach schedules** (`orsched`, `orSchedHtml_`) and **📇 Ministries &
  contacts** (`ordir`, `orDirHtml_`) — `mmTabsFor_`, `MM_SHELL_KEYS`, `MM_TOOL_INFO`. Today (the Teams Database door) adds `#orToday`:
  the teams coming in 60 days without a published schedule. A Teams Database card says where its schedule stands
  (`orTeamCardLine_`, `[data-orschedgo]` opens it; `getTeamTrips` carries `outreach` {tripId: {n, pub, changed}}, kept on
  `S.teamTrips[campus].outreach` and followed after each save, `orFollowTeamsDb_`). One `outreachBoard` per open (`S.or`).
- **Schedules**: every team from the Teams Database (portal applications included — the same trips), "📅 Schedule not made yet" /
  "Draft · n visits" / "Published · n visits" (`orStatusOf_`, `.orSt[data-orst]`). A team (`S.or.trip`, `#orTeam`) shows its days one
  under another (`#orAgenda`, `.orDay[data-orday]`, ＋ `[data-oradd]`, a visit `[data-orvisit="id|date"]`). **A visit** = {id, min
  'Dept|Ministry', date, from, to, freq none | daily | weekly, days, until (default the day the team leaves), skip [dates], people (0 =
  the team), note} — like a Google Calendar event: it repeats every day or every week on chosen days, and one day can come out of the
  series (`#orfDelDay`, or `#orSkipBad` for the days that are full or closed). Edits apply to the whole series. **The picker**
  (`orPickHtml_`, `[data-orfmin]`): every ministry with its state for that day and time (`orAvail_`): free (places left of its cap),
  open (no regular times set — allowed), nottime (offers its own times, `[data-orfslot]`), full, closed, notday — the last three
  disabled, as SR Hospitality's bed picker greys full rooms. Booked = every team's visits overlapping, drafts included
  (`orBooked_`). **Publish** (`#orPublish` / "Publish the changes" / `#orUnpublish`) → the team's portal.
- **The week, like Google Calendar** (Dec 2026, Andrew: "make making the schedule like google calendar"): a team opens on
  **📅 Week | ☰ List** (`[data-orlook]`, `S.or.look`, Week first). Week (`orWeekHtml_` / `orBindWeek_`, `#orWeek`): Monday to
  Sunday (‹ › `#orWkPrev` / `#orWkNext`, `S.or.wk`, kept to the team's stay), the hours down the side (7:00–21:00, wider when a
  visit is earlier or later, `OR_HOUR_PX` 48), the days outside the stay greyed (`.orWkCol.out`), each visit a block at its time
  (`.orBlock`, side by side when two meet; a repeating one dashed, 🔁). A tap on an empty time (`[data-orcolcan]`) opens a new
  visit that day at that half hour; a tap on a block opens its form (`[data-orvisit]`, as the list); holding a visit that doesn't
  repeat (`[data-ordrag]`: 120 ms with a mouse, 380 ms by touch, then the page can't scroll under it) and dragging it moves it
  to that day and time in 15-minute steps, saved at once. The List is the agenda as before (`#orAgenda`).
- **The directory**: each ministry (not Campus Leadership's rows, not Outreach Teams) by department — leaders (`ministryLeaders_`),
  📍 place, 📞 contacts (tel: links), 🕒 when it can host teams (weekly slots: days, from, to, cap — 0 = no limit), closed days, a note,
  and what it does (jobfocus.js). Search (`#orDirFind`, no redraw). Edit (`[data-ordiredit]` → `#orDirForm`).
- **Server** (api.js "Outreach schedules"): blob `outreach:<campus>` = {mins: {'Dept|Ministry': {location, about, contacts, slots,
  closed}}, scheds: {tripId: {items, note, pub: {items, note, at, by, byName} | null, changed}}} via `mutateKey_`. `outreachBoard`
  (staff of the campus read — contacts are for staff; admins any campus), `outreachSaveMin`, `outreachSaveSched(…, tripId, {items,
  note}, save | publish | unpublish)` — `orAuth_`: writes by `canLogFor_` Outreach Teams or an admin. `cleanOrMin_` / `cleanOrItem_`
  hold the shapes (≤150 visits, a repeat ≤180 days). `orOccur_` lays a visit on its days — **mirrored on the page** (tests compare
  them). Publishing (and a directory change) runs `orSyncAll_`: each portal team's application gets `cand.portal.outreach = {at, note,
  visits: [{date, from, to, dept, ministry, location, note}]}` (or null), the way SR Hospitality's rooms are; leaders of the visited
  ministries are pushed once (`orVisit`).
- **The team's portal**: a step "Your outreach schedule" (`teamSteps_` `outreach`, side, ticks itself) and a card (`outreachCardHtml_`,
  `#outreachCard`): day by day, times, ministry, 📍 place, note — never a contact — and **Add to my calendar** (`#orIcs`, an .ics made on
  the phone, Asia/Phnom_Penh). `portalAppOut_` carries `outreach`.
- **The Calendar**: the boot's `outreach` (`orGlance_`: published visits, last week to 120 days ahead — Outreach Teams and admins every
  one; anyone else those booked with a ministry they are in, lead or direct) → `S.outreach` → `orCalEvents_` ("Team visits", lavender)
  in `calAllEvents_`. `outreach:poipet` / `outreach:siemreap` are in BOOT_KEYS.
- **Its own list of ministries** (Dec 2026, Andrew, after the leadership meeting: "Don't use the ministries from our base … our base
  ministries will be evangelism, sports, media, YDC, cafe, hospitality, kitchen … the outside ministries like LTN … the Ponlork Hope
  School … also can add in custom ministries"): `list` on `outreach:<campus>` = [{key, name, group 'base' | 'outside', off}]; until
  first saved, `OR_LIST_DEFAULT` (Evangelism, Sports, Media, YDC, Cafe, Hospitality, Kitchen; Siem Reap adds LTN, Ponlork Hope School,
  Sry Noi). A base ministry keeps its taxonomy key (`Youth Education|GP Media` reads "Media", `Skills Training|Culinary` "Kitchen"), so
  its people still see the visits on their Calendar and its directory card is where it was; one added by hand is `c|om…` (no
  leaders, no Calendar but Outreach Teams'). `outreachSaveList(user, pin, campus, list)` (`cleanOrList_`: a name each, ≤120; an
  entry the page leaves out is kept switched off, so a booked visit never loses its name; `empty_list`). `orExpand_` names a visit by
  the list (`ministry` = the name, `key` = the key, `dept` '' for one of our own) — the team's portal, its GP app and the Calendar
  read that; a rename follows onto published schedules (`orSyncAll_`). The page: `orMinList_()` reads `S.or.data.list`; the directory
  (`#orDir`) is Base ministries, then Outside (`[data-ordirdept="base|outside"]`), each with ＋ Add (`#orAddName_<group>`,
  `[data-oraddmin]`); the card's Edit has the name (`#ordName`), Base / Outside (`[data-ordgroup]`) and **Take it off the list**
  (`#ordOff`); "Taken off the list" (`#orDirOff`, `[data-oron]` Put it back). Nothing of the taxonomy is offered any more.
- **🗓️ Plan all teams** (Andrew: "more like Google Calendar … which teams are overlapping with what ministries … if we're overbooking
  ministries … which ministries we're able to book … more than 2 or 3 teams here at a time"): Outreach schedules has **👥 Each team |
  🗓️ Plan all teams** (`[data-orview]`, `S.or.view`). The planner (`orPlanHtml_` / `bindOrPlan_`, `#orPlan`): a week (‹ › `#orPlPrev` /
  `#orPlNext`, `#orPlToday`, `S.or.pwk`), the teams here (`#orPlTeams`, each in its own colour, `orTeamColor_` — a hash of its id over
  the `cal-*` palette), **things to look at** (`#orPlIssues`, `.orIssue.over|bad|clash` `[data-orplgo="trip|item|date"]` → that visit's
  form), and the board (`#orBoard`, ministries down by group, days across, scrolling sideways in `.orBoardWrap`): each cell
  (`[data-orcell="key|date"]`) the teams booked, marked `over` (more people than the slot's places), `bad` (a day or time it doesn't
  host), `clash` (two teams at once), `can` (hosts that day, nothing booked), `closed` / `notday` (hatched). A tap opens the cell
  (`#orCellSheet`: who, when it hosts, **Book a team here** `[data-orplbook]` → that team's new visit at that ministry, day and the
  slot's time). **Who's free?** (`#orFree`, `[data-orfrday]`, `#orFrFrom` / `#orFrTo`, `#orFrList`): free and nobody booked, has room
  with another team there, not then. All from `orDayOcc_(date)` (every team's visits, drafts included, kept on the board's data) and
  `orCellIssues_`; a team's row in the list shows ⚠️ n (`.orWarn`, `orTripIssueCount_`), and the visit picker says who else is there
  (`[data-oralso]`). Nothing new is stored.
- **🔁 Every week at the base** (Dec 2026, Andrew: "there are things that are never changing … when you make the schedule, just have
  these already input"): `rhythm` on `outreach:<campus>` = [{id, name, icon, days, from, to}]; until first saved `OR_RHYTHM_DEFAULT`
  (Siem Reap; Poipet none) — breakfast 7:30–8 and morning chores 8–8:30 Mon–Fri, base worship Mon 8:30–9:30, base intercession Wed
  8:30–9:30, lunch 12:30–1:30 Mon–Fri, Community Night Thu 6:15–7:30, dinner 6:30–7:30 Sun–Wed and Fri, 7:30–8:30 Thu, Monday night
  worship 7:30–8:30. Not the staff meeting (Tuesday); Thu and Fri mornings are free. `outreachSaveRhythm(user, pin, campus, list)`
  (Outreach Teams and admins; `cleanOrRhythm_`, ≤30). On a team's week each is a grey block behind the visits (`.orBase`
  `[data-orbase]`, no taps), in the List a quiet line a day (`[data-orrhyday]`); the visit form says what a visit runs into
  (`#orRhyWarn`); the list of teams has the card, folded, with **Change these** (`#orRhythm`, `#orRhyEdit` → `#orRhyForm`,
  `[data-orrhyf="i|name|from|to"]`, `[data-orrhyd]`, `#orRhyAdd`, `#orRhySave`). Once a team's schedule is published, its portal / GP app
  copy carries each day of its stay's rhythm beside its visits (`orRhythmDays_` in `orSyncAll_`, `base: true`, `icon`; the team app
  greys them, `.toVisit.base`; Add to my calendar includes them). Never on anyone's Calendar (`orGlance_` doesn't add them). A
  change follows onto every published schedule; `outreachBoard` (for an editor) syncs too, so a schedule published before this gets it.
- **Something of our own on a team's schedule** (Dec 2026, Andrew: "be able to custom the title and description like we also do
  like orientation, like base tour, hospitality and kitchen orientation, mission and vision, pay housing"): the visit form asks
  first 🏛 A ministry | ✨ Something else (`orKindHtml_`, `[data-orfkind="min|own"]`, `f.kind`). Something else (`orOwnHtml_`,
  `#orOwn`): ready-made ones to start from (`OR_PRESETS`: Orientation, Base tour, Hospitality & kitchen orientation, Mission &
  vision, Pay housing — saved in English, the teams read it), then titles used before on the campus's schedules
  (`orPresetsUsed_`, `[data-orpreset="b|i"]` / `"u|i"`), a title (`#orfTitle`), where (`#orfPlace`), and the note box is its
  description (≤600). A visit is then `min: ''` with `title` (≤80) and `place` (≤120) (`cleanOrItem_`; a bad ministry key is never
  taken as one of these). `orExpand_` gives it `key: ''`, `ministry` = its title, `location` = its place, `custom: true`; it is
  drawn with ✨ (`orItemName_`), dashed in the week (`.orBlock.own`), is not on the planner's board, tells no leaders, and is on
  only Outreach Teams' own Calendar (`orGlance_`). The team's portal and GP app show it like a visit.
- **A ministry's schools or places** (Dec 2026, Andrew: "for LTN, they have 3 schools, be able to add like a sub category and add
  the schools and what days and time they run"): a directory card's Edit has "Its schools or places" (`#ordAddSub`, `[data-ordsb=
  "j|name|location"]`, each with its own days and times — `[data-ordsbd]` / `[data-ordsbt]` / `[data-ordsbc]` / `[data-ordsbadd]` /
  `[data-ordsbtx]`, ✕ `[data-ordsbx]`); kept as `subs: [{id 'ob…', name, location, slots}]` on the ministry's directory record
  (`cleanOrMin_`, ≤ `OR_MAX.subs` 10). The card lists each (`.orDirSub[data-ordirsub]`). The visit picker has a row a school
  (`[data-orfmin]` + `[data-orfsub]`), free or not by that school's own times and places (`orAvail_(…, sub)`, `orBooked_(…, sub)`);
  a visit keeps `sub`, and reads "LTN · LTN School 1" at the school's place (`orExpand_`, `orItemName_`). On the planner a
  school's own times count and two teams at two schools at once don't clash (`orCellIssues_`).
- **Remade for easy use** (Dec 2026, Andrew: "I don't know what I'm clicking on … just remake and fix it to work and function
  well"; "like Google Calendar … an overview of all the teams … check box them"). This replaces the notes above where they differ.
  - **Four views** (`OR_VIEWS`, `orView_`, `[data-orview]`): 🗓️ **Calendar** (`cal`, the default) · 👥 Teams (`teams`, the list,
    with Every week at the base) · 🏛 Each ministry (`plan`, the planner) · 📣 Tell ministries (`tell`). A team's ← says which.
  - **The calendar** (`orCalHtml_` / `bindOrCal_`, `#orCal`): the teams here or coming with dates (`orCalTrips_`; a team that has
    left drops off) each with a tick (`[data-orcaltick]`, hidden ones in `gp-or-hide` on the phone; `#orCalAll`), its status
    (`orStatusShort_`) and its name opening its schedule; a month (`S.or.cmon`, ‹ › `#orCalPrev` / `#orCalNext`, `#orCalToday`)
    with each shown team's stay as a line in its colour (`orCalLanes_`, four lanes, then "+n") and how many visits a day; a tap
    on a day (`[data-orcalday]`, `S.or.cday`) lists the visits (`#orCalSel`, drafts marked, `[data-orcalgo]` opens it in the
    team's schedule), who arrives / leaves, and each team to plan. Nothing stored.
  - **A team's page switches team** (`orTeamNavHtml_`, `#orTeamPrev` / `#orTeamPick` / `#orTeamNext`). A tap on a visit anywhere
    opens the form through `orFormFrom_`.
  - **The directory** has Base · Outside, said in words wherever a ministry is picked; **Work duties** (`cat:'work'` on a list
    entry: Media, Cafe, Hospitality, Kitchen by default) are a group of their own under Base, named "Work duties · Kitchen".
  - **All day and several days** (`allDay`, `end` on a visit, freq none, ≤62 days; `orOccur_` both sides): the form's All day
    switch (`#orfAllDay`) and Ends (`#orfEnd`); the week's All day row (`#orWkAll`); the portal and the .ics follow.
  - **Saturdays are the Sabbath**: `OR_RHYTHM_SABBATH` (all day) is first in Every week at the base; a week saved before gets it
    once (`sabbathSeen`), and booking a Saturday says so.
  - **Tell ministries** (`orTellHtml_`, `#orTell`, `[data-ortell]`): each ministry with teams booked in the next eight weeks,
    drafts too, its leaders, each day and team, and a message asking whether the days work — Copy, Telegram, Share. A ministry's
    own page shows the published ones coming in four weeks (`orComingHtml_`, `#orComing`, through `mmTop`).
  - **Readable in light and dark**: green text on pale green uses `--good` (never `--goodInk`, which is white), greyed choices
    are dashed instead of faded; test-outreach-ui audits every outreach screen's contrast in both themes. Khmer §222.
- **Schools' days, groups, base ministries, the calendar's week** (Dec 2026, Andrew: "can I just mark what days they have school and the
  time … Don't make it where when I add it, it adds in all of the days … break them up into groups … for base ministries, it's okay if
  there's overbooking … the month view but also the week view … on the mobile, words get cut off"):
  - **A school's times**: "Tick every day it runs" with one time for all (`[data-ordsbd]`), "＋ Some days at a different time" for the
    rest. Saving leaves out a time with no days ticked (it used to refuse: "Each time needs a day…"); only a time whose end isn't after
    its start is asked about, naming where. The times boxes are read on Save as well as on change.
  - **When a ministry or school runs is shown, never filled in**: each picker tile has `[data-ortileruns]` ("Tue, Thu · 8:00–11:00",
    `orRunsTxt_` / `orSlotsOf_`), the chosen line `#orSelRuns`; the "not at that time" chips read "Use its time: …" and set only from–to.
  - **Only an outside ministry can be overbooked** (`orIsOutside_`): `orAvail_` never answers `full` for a base ministry (it is free, "n
    already booked — that's fine on the base"), and `orCellIssues_` reports `clash` / `over` only for outside ones (`bad` — a day or time
    it doesn't host — for both).
  - **Groups** (`orGroupsHtml_` / `bindOrGroups_`, `#orGroups`): a team's schedule has `groups` [{id, name, n}] (≤ `OR_MAX.groups` 8,
    `cleanOrGroups_`; not sent → kept; empty → one team). **Split into groups** (`#orGrpSplit`) shares the team's size out evenly into
    2–6 (`[data-orgrpn]`, `orGrpSplit_`), each name and size changeable (`[data-orgrpf]`), Save (`#orGrpSave`), "Back to one team"
    (`#orGrpNone`). A visit names one (`group`; the form's "Who goes?" `[data-orfgroup]`), its people are the group's size unless typed
    (`orItemPeople_`, also in `orBooked_` and the planner's `orDayOcc_`, whose name is "Team · Group"). A visit naming a group that no
    longer exists becomes the whole team's (server). `orExpand_(…, groups)` gives the team's portal and GP app `group` (the name) and
    `people`; they show "👥 Blue". Publishing keeps `pub.groups`; a changed group marks the schedule changed.
  - **The calendar has Month | Week** (`[data-orcview]`, `S.or.cview`, `S.or.cwk`): Week (`orCalWeekHtml_`, `#orCalWeek`) is every
    ticked team's visits as blocks in the team's colour (`.orCwBlock.cal-*`, drafts dashed), tapping one opens it (`data-orcalgo`).
  - **Nothing cut off on a phone**: both week grids sit in `.orWkScroll` (sideways scroll, `min-width:740px` under 640px, the hours column
    sticky); a block's name wraps (three lines) instead of "…", as do the planner's chips and the all-day chips.
  - **Who is in which group** (Dec 2026, Andrew: "show the team members so that you can select their names so that their name on the kitchen
    schedule will show that they are in ministry"): `outreachBoard` trips carry `people` [{key, name, sex, role}] (teamPhotoPeople_, for
    those who plan); the group editor lists them (`orGrpWhoHtml_`, `#orGrpPeople`, a row each `[data-orgrpp]` with a chip a group
    `[data-orgrpput="key|i"]` — again takes them out; 🔀 Share everyone out `#orGrpDeal`, `orGrpDeal_`: leaders, then men, then women,
    into the smallest group; splitting deals them at once). A group keeps `people` (keys, each in one group, `cleanOrGroups_`); its size
    is exactly its people when the whole team is listed, else never fewer (`orGrpSizes_`). The team page lists each group's names
    (`#orGrpWhoList`). On publishing, `orGroupsWho_` turns the keys into names and each visit of a group carries `who`; getDuty's `busy`
    passes it on, and `schedBusyOf_` marks only those names as on outreach (a group with no names: the whole team, as before). Khmer §276.
  - Khmer §227.
- **Several teams at once, from the calendar** (Dec 2026, Andrew: "easy to navigate through multiple teams schedules … some things that they
  share … the check boxes smaller and like a sliding bar … in the week view the texts are squished … hover … press and hold … don't make it
  take the whole screen … when I save or cancel, it takes me back to that calendar view … edit and add and change multiple team schedules at
  once in one place"):
  - **A visit opened from the calendar is a sheet over it** (`orSheetGo_` / `orSheetNew_` / `orSheetHtml_` / `bindOrSheet_`, `#orSheet`,
    `#orSheetScrim`, `#orSheetX`; `S.or.sheet` with `S.or.trip` and `S.or.form`; `orSchedHtml_` draws the calendar under it, not the team
    page): a bottom sheet on a phone, a centred box from 760px. Save, Cancel, Remove, ✕, the dimmed calendar and Esc all close it back onto
    the calendar as it was (`orFormClose_` — every close of the visit form goes through it). Month's day list and the week's blocks open it
    (`[data-orcalgo]`); **＋ Add a visit this day** (`[data-orcaladd]`) and a tap on an empty time in the week open a new one, asking **For
    which team?** among the teams here that day (`[data-orfteam]`). Someone who can't edit still gets the team page (`orPlGo_`).
  - **The same visit for several teams** (the form's "Also add the same to" / "Also add a copy to", `#orfAlso`, `[data-orfalso]`, `f.also`):
    the teams here that day; on save each gets its own copy, saved one after another (`orCopyTo_` → `orSaveTo_(tid, …)`; `orSave_` is
    `orSaveTo_(S.or.trip, …)`), its group left off, its last day kept within that team's stay.
  - **Each team its own colour** (`orTeamColor_`): the teams in date order take `OR_TEAM_COLORS` in turn (kept on `S.or.data._col`), so two
    teams never share one; a team not on the list falls back to its id's hash.
  - **The calendar's teams**: one row of small chips that slides (`.orCalTeams.slim`, `#orCalTeamBar`, its scroll kept in `S.or.calBarX`), each
    with its tick, name, dates and a one-sign status (`orStatusIcon_`, still `.orSt[data-orst]`).
  - **The calendar's week**: a day is as wide as the visits side by side in it need (`OR_CW_LANE` 130px a visit, `OR_CW_MIN`), the same tracks
    for the head, all-day row and hours inside a box that wide (`min-width`, so they line up and still fill a wide screen); each block names
    its team on top (`.orCwTeam`); the day's head has a dot per team there. **Details on hover or a long press** (`orBindTips_`, `#orTip`,
    `data-ortip` from `orTipTxt_`: what, which team and group, people, when, where, note, draft): a mouse shows it while over the block, a
    finger held 450ms shows it for a moment and that touch doesn't also open the visit.
  - **A team's page**: every team as a coloured tab in one sliding row (`#orTeamBar`, `.orTeamTab[data-orteamchip]`) between ‹ and ›; switching
    keeps the same week (`S.or.wk`), so two teams' days can be compared. The old select is gone.
  - Khmer §229.
- **Sliding between teams, a week you can move around in, the team app's calendar** (Dec 2026, Andrew: "slide side ways to see the other
  teams schedules … with the calendar it's hard to move around and see the rest of schedule … for the team app view … a calendar view
  with the month and week view"):
  - **Swipe** (`orSwipe_(root, onDir)`, touch only): on a team's page a sideways swipe goes to the team before / after (`orTeamStep_`,
    `orTeamOrder_`, the page slides in, `#orTeam.orSlideL/R`; `#orSwipeHint` on touch screens); on the calendar's week it goes a week back /
    on. Inside a week's box the box scrolls first — only a swipe past its edge goes on; never from a form, a field, a chip row or the planner.
  - **Each week is a box** (`.orWkBox`, `#orWkBox` on a team's page, `#orCwScroll` on the calendar, `#toWkBox` in the team app) that scrolls
    both ways inside the page (`max-height: max(360px, 100dvh − 200px)`), the day row sticky on top and the hours sticky down the side; a wide
    day's name stays in sight (`.orCwDay`, sticky). It opens on the first visit's hour and today's day, once per week (`orWkBoxInit_`,
    `S.or.wkSeen`; the team app's `S.tapp.toSeen`), then stays where it was left.
  - **The team app's Outreach tab: List | Week | Month** (`#toLook`, `[data-tolook]`, `toLook_()`, kept on the phone as `gp-to-look`; List
    first): Week (`toWeekHtml_`, `#toWeek`, ‹ › within the stay, `S.tapp.toWk`) — each thing a block at its time, the base's own week grey
    (`.toBase`), a tap shows it underneath (`#toSel`, `[data-tovisit]`); Month (`toMonthHtml_`, `#toMonth`, `S.tapp.toMon`) — the stay's days
    marked, how many things a day, a tap lists that day (`#toSelDay`, `[data-tomday]`). Same visits as the List (`teamVisits_`), nothing
    fetched. `bindTeamOut_` (from `bindTeamApp_`).
  - Khmer §230.
- **A drop-down for the teams, no swiping, and zoom** (Dec 2026, Andrew: "sliding … is not really working half the time … instead of the
  sliding thing with your fingers … a drop down … check off which ones you want to view … zoom out and see the whole week … a max to how
  much you can zoom"). This replaces the sliding team chips, the team tabs and the swipes described above.
  - **The calendar's teams** are a drop-down (`#orCalTeamsBtn` "Teams · n of m shown" beside Month | Week in `.orCalTop`; open:
    `#orCalTeams`, `S.or.teamsOpen`, each team a whole-row tick `[data-orcaltick]` with its dot, name and dates, its status sign and
    Open › `[data-ortrip]`; `#orCalAll`; `#orCalTeamsDone`). Shut, the teams shown are a small key that wraps (`#orCalLegend`).
  - **A team's page** picks the team from ‹ a `<select>` › (`#orTeamPick`, `orTeamNavHtml_`; `#orTeamPrev` / `#orTeamNext` stay).
  - **No swipes** anywhere on the outreach weeks — a team's page, the calendar's week, the team app's week (`orSwipe_` is gone); ‹ › change them.
  - **Zoom** (`orZ_`, `OR_Z_MIN` 25% to `OR_Z_MAX` 180%, kept on the phone as `gp-or-zoom`, the same for a team's week and the
    calendar's): `orZoomHtml_` − / **⤢ Whole week** / ＋ and the % (`#orZoomOut`, `#orZoomFit`, `#orZoomIn`, `#orZoomPct`), a two-finger
    pinch on the week and ctrl + the wheel (`orZoomBind_`). Every size in the week is written as `calc(var(--orz) * px)` (heights,
    `orZpx_`) or `calc(var(--orzw) * px)` (widths, `orZwpx_`) on the box (`.orZoomable`, `orZvars_`), so a pinch only changes the two
    variables; widths shrink as zoom² below 100% (`orZw_`), so a week with many visits side by side still fits a phone. Whole week
    (`orZoomFit_`) takes the box's width and the screen's height. A tap's time and a drag use `orHp_()`.
  - **The team app's own week has it too** (Dec 2026, Andrew): `toWeekHtml_` (43-teamapp.js) draws the same bar and box (`#toWkBox`
    is `.orZoomable`, `data-orw` / `data-orhrs` on `#toWeek`), `bindTeamOut_` calls `orZoomBind_`, the now line moves by `orZpx_`;
    the same `gp-or-zoom` level. No swipe there either: ‹ › change the week.
  - tests/test-outreach-ui.mjs, test-team-app.mjs. Khmer §252.
  - **Easier to move, and ⛶ Full screen** (Dec 2026, Andrew: "still hard to slide and move"): the pinch listener on the week is passive
    (it was a non-passive touchmove on the whole box, so the phone waited on the page before every drag); an iPhone's own zoom is
    stopped by cancelling Safari's `gesturestart` / `gesturechange` instead, Chrome's by the box's `touch-action: pan-x pan-y`. The
    weeks can't start a text selection or the iPhone callout (`user-select:none`, `-webkit-touch-callout:none`) and are never a pull
    to refresh (`data-noptr` on all three). The zoom bar's **⛶** (`#orFsGo`, `orFull_`, `OR_FULL` for the visit) puts the week on the
    whole screen (`.orWkBox.full`, `.orZoom.full` fixed; `body:has(.orWkBox.full)` hides the bottom bar and stops the page scrolling),
    its bar ‹ − ⤢ ＋ › ✕ (`#orFsPrev` / `#orFsNext` press the page's own week arrows, `#orFsClose` or Esc closes); ⤢ fits the
    screen's height there. On a team's week, the calendar's week and the team app's week alike.
- **One finger moves the week, by the app** (Dec 2026, Andrew: "it moves sometimes but most often not"): on all three weeks (a team's, the
  calendar's, the team app's) the box is `touch-action:none` and `orPan_` (36-outreach.js, from `orZoomBind_`) moves `scrollLeft` /
  `scrollTop` itself from pointer events: any direction after 6px, a glide when the finger lets go quickly, and what the week can't take up
  or down goes on to the page (`window.scrollBy`). Left to the phone, a finger landing on a visit, a grey base block or the sticky hours was
  often taken for something else. A tap is still a tap (a slide swallows the click after it, `_orPanEnd`); a held visit still drags (the slide
  stands aside while `.orBlock.dragging`); two fingers still pinch; a mouse keeps the browser's own scrolling. tests/test-outreach-ui.mjs
  (real touches through CDP).
- **Smoother** (Dec 2026, Andrew: "scrolling and sliding … it's glitchy"): `orPan_` gathers the finger's movement and puts it on the
  week once a frame (it was every touch event); a slide that sets off up or down (or sideways) stays that way (`P.lock`, 1.6 : 1), so the
  week no longer wobbles; the glide's speed is measured over the last 100 ms and slows by time (`OR_PAN_DECEL` 0.998 a millisecond, as an
  iPhone's own; `OR_PAN_VMAX`), the same at 60 or 120 frames a second; only the finger, never the glide, carries on to the page.
- **A list opens where the day is** (Dec 2026, Andrew: "show it at where the line is currently. Not having to scroll down"): a team's
  List (`#orAgenda`, today marked `.orDay.today` with the Now line `[data-ornow]` between what is over and what is next), the calendar's
  Coming up and the team app's List slide the page to the Now line (else today, else the next day to come) the first time they are drawn
  (`orListToNow_(key, list, nowSel, dayAttr)`, `OR_LIST_SEEN`; leaving the list and coming back does it again).
- **☰ Coming up and the Now line** (Dec 2026, Andrew: "in the outreach teams my ministry section … a list of what coming … different color
  coordination with the different teams. and show a line in wheres its at in the time of day"): the calendar has **Month · Week · Coming up**
  (`S.or.cview='list'`, `orCalListHtml_`, `#orCalList`): the ticked teams' visits from today, day by day (empty days left out, arrivals and
  departures said), each in its team's colour with its dot, what is over today greyed (`.past`), the red **Now · 2:15 PM** row
  (`orNowRowHtml_`, `.orNowRow`) before the next thing, **Show more days** (`#orListMore`, `S.or.listN`, 14 at a time). The calendar's week
  and a team's week draw a red line across today at Cambodia's time (`orNowLineHtml_`, `.orNowLine`); one timer moves line and row each
  minute without a redraw (`orNowTick_`). Outreach Teams' Today starts with **Coming up · today and tomorrow** (`orTodayComingHtml_`,
  `#orTodayComing`, `#orTodayList`, every team) — a tap opens the visit on the schedules' calendar, **See everything coming** (`#orTodayAll`)
  opens Coming up. tests/test-ev-hub.mjs. Khmer §255.
- **Update all teams' schedules** (Dec 2026, Andrew: "on the week view of the team outreach calendar … a button like update schedule for all
  teams"): the calendar's week (`orCalWeekHtml_`) has a card under its bar (`orPubAllHtml_`, `#orPubAll`) — "n teams have changes they can't
  see yet" with their names and **📣 Update all teams' schedules** (`#orPubAllBtn`, through gpAsk_), or "✓ Every team can see its latest
  schedule". It publishes every team whose schedule is a draft or changed since publishing (`orPubAllPending_`) in one call:
  `outreachPublishAll(user, pin, campus, tripIds)` (Outreach Teams and admins, `orAuth_`) — one write, `orSyncAll_` once, each team's
  ministries' leaders told as one publish would; teams with nothing new are left alone; answers the board with `published` (the trip ids).
  Khmer §234.
- **Every week at the base on the all-teams calendar** (Dec 2026, Andrew: "in the view of all of the outreach teams schedules, can you also
  show the things that aren't changing like meals and the other things like worship and intercession"): the calendar's week draws the
  campus's rhythm (`orRhythmOn_`) in grey behind the teams' visits (`.orBase` in each `.orWkCol`, its label pinned in view as a wide day
  slides, `position:sticky`), the Sabbath in the all-day row (`.orBaseAll`), and the hours stretch to take them in; the month's day list says
  them (`[data-orcalrhy]`). **🔁 Every week at the base** in the week's bar (`#orCwRhy`) hides or shows them, kept on the phone
  (`gp-or-cwrhy`). Khmer §236.
- **Several work duties at once** (Dec 2026, Andrew: "under work duties, be able to select multiple and assign numbers to each thing"):
  on a NEW visit a tap on a Work duties tile (`data-orfwork`) adds it to or takes it out of `f.duties` = [{key, n}] (`orDutyToggle_`,
  `orDutiesOn_`, `orDutyIdx_`); with two or more, `#orDuties` asks how many on each (`[data-ordutyn]`) and the single "How many going"
  (`#orfPeopleBox`) steps aside; Save makes one visit a duty, same day, time and repeat, each with its own `people` (and the same to
  any teams in "Also add the same to" — `orCopyTo_` takes a list). An existing visit stays one duty. Nothing new on the server. Khmer §237.
- **Several places at once, any of them** (Dec 2026, Andrew: "when adding a visit for the outreach team schedules, be able to select more
  than one" — ministries / places): on a NEW visit every tile — a ministry, one of its schools (`data-orfsub`), a work duty — goes in or
  out of `f.duties` = [{key, sub, n}] (`orDutyToggle_(f, key, sub)`; `#orMultiHint`); `orDutiesOn_` counts two or more. `#orDuties` then
  asks "How many going to each?" (empty = the whole team; "on each duty" when all are duties), its boxes keyed `key~sub`
  (`orDutyKey_` / `orDutyAt_`); `#orSel` says "n places" (`orAllWork_`); Save makes one visit a place, each keeping its school ("n visits
  added"). A "Use its time" chip only sets the times while several are picked. Changing Base / Outside lets them go. Khmer §249.
- **12-hour times and where the day is now, in the team's app** (Dec 2026, Andrew: "for the teams app view, can you not do military time.
  Also like a line showing where they're at in the time of the day in the outreach schedule view"): every time a team reads is `orTime_` (the
  calendar's `calTime_`: 9:00 AM) — the List and the visit under the week (`toTimeTxt_`), Coming up on Home, the scavenger hunt's times
  (`toClock_`). The week has a red line across today at Cambodia's time now (`#toNowLine`, `nowHm_`, within the week's hours), and today's
  list a "Now · 2:15 PM" line between what has happened and what is next (`#toNowRow`; things already over are greyed, `.toVisit.past`);
  both move once a minute without a redraw (`toNowTick_`). Khmer §239.
- tests/test-outreach.mjs (server), tests/test-outreach-ui.mjs (`OR_SHOTS=<folder>` saves pictures). Khmer §175, §199, §200, §203. sw.js SHELL v42.
- **One page again, Remove first** (Dec 2026, Andrew: "that whole step thing is a bit confusing … when you click on it, you'll be able
  to delete it on the first thing … things are kind of mushed … make it clearer"; this replaces the steps just below): `orFormHtml_` is
  one page in sections (`.orFSec`, numbered heads `orFSecHead_`): 👥 Which team? (`#orFSecTeam`, only in the calendar's sheet with more
  than one team that day) · 🏛 What (`#orFSecWhat`) · 📅 When (`#orFSecWhen`) · ✏️ Who goes, a note, other teams (`details#orfMore`,
  folded unless something is in it, `S.or.moreOpen`). No Next / Back / steps: Save checks What and When and brings the section to sight
  (`goSec`, `.orFBad`). A visit opened again leads with what it is and **🗑 Remove** / **✂️ Take out {day} only** at the top (`#orFHead`,
  `#orfDel`, `#orfDelDay`). Cancel and Save stick to the bottom. Local outreach (`#loDel`) and the Cafe's events (`#cevDel`) have Delete
  at the top too (`.evFormHead`). tests/test-outreach-ui.mjs opens `#orfMore` before touching a field in it (`orGoStep`). Khmer §316.
- **One step a screen, and saves that don't get lost** (Dec 2026, Andrew: "on the phone … the scrolling part allows you to scroll sideways … the
  layout of the input is a bit too much … a step by step thing … first for what team, and then rest of the info … make it clear to what you're
  inputting"; "some issues with adding things for teams schedules"). This replaces the one long form described above.
  - **The form** (`orFormHtml_`, `#orForm[data-orfcur]`): steps `orFSteps_` — 👥 team (only in the calendar's sheet, new, more than one team here
    that day: `orFHere_`, big buttons `.orTeamBig[data-orfteam]`, a tap goes on) · 🏛 what (kind, then the tiles or the title) · 📅 when (all day,
    days, times, "{ministry} runs …" `#orFRuns`, repeat, the clashes) · ✏️ details (who goes, how many, note, also add to). On top, always, what is
    being put in (`#orFSum`: the team (+ the other teams it is also added to), what, when — each `[data-orfstep]`, a tap back to that step) and the
    steps (`#orFProg`). `#orFTitle` "Step n of m". At the foot `#orFNav`: ‹ Back (`#orfBack`) or Cancel, Next › (`#orfNext`, refuses a step not
    filled in: no ministry or title, an end before the start), and Save (`#orfSave`) on the last step — on every step for a visit opened again.
    Values are kept on `S.or.form` as typed (`keepTyped`), so moving between steps loses nothing. The sheet hides anything wider than the phone.
    tests/test-outreach-ui.mjs moves the form to a field's step by itself before touching it (`orAutoStep`, `OR_STEP_OF`) — a new field of the
    form needs its selector there.
  - **Saving** (`orSaveTo_`): its own flag (`S.or.saving`; it used the app-wide `S.busy`, so a Save tapped while anything else was on its way did
    nothing, silently); the button reads "Saving…"; a new visit gets its id on the page (`orNewId_`), so one automatic retry after a dropped
    connection, or `busy` from the store, never makes it twice; a failure says so and leaves the form open as typed. **Server** (`outreachSaveSched`):
    the page also sends `base` — the visit ids it knew — and a stored visit it never saw (someone else's, or another phone's, added since it loaded)
    is kept instead of wiped; one it saw and left out goes. Without `base` (an older page) the list is replaced as before.
  - Khmer §311.
- **Repeat, like Google Calendar** (Dec 2026, Andrew: "choose the days of the week and if its recurring or not … custom choose the days"):
  the visit form's 🔁 Repeat (`orRepeatHtml_`, `#orRepeat`) is always under the day and time — Does not repeat · Every day · **Every weekday
  (Mon–Fri)** · **Pick the days** (`[data-orfreq="none|daily|weekdays|weekly"]`), the days as round buttons Mon–Sun (`.orDayDot[data-orfday]`),
  and Until (the day the team leaves by default). "Every weekday" is weekly on Mon–Fri (`orIsWeekdays_`), so nothing changed on the server; a
  fresh Pick the days starts on the visit's own weekday; picking a repeat makes a several-day visit one day again. The line under it says it
  ("Every Tue, Thu · from … until … · 3:00 PM–5:00 PM", `orRepeatText_`). Khmer §273.

## Birthdays from a team's passports (api.js "Birthdays from the passports", Dec 2026, Andrew)
"Look at everybody's passports with their names … find the birthdays … if they have their birthdays during the time that they're
serving with us, so that we can honor them … a little birthday cake … for the hospitality team."
- **Reading**: a team's passport upload (`portalUploadDoc`, kind `passports`) queues a reading (`bdayQueue_`: a one-use job id in
  `bdayJob:<id>`, then a POST to Netlify's own URL `/.netlify/functions/voice-background` with `{kind:'bday', id}` — no sign-in
  travels; nothing without `process.env.URL` or the key). `runBdayJob` → `bdayReadTeam_`: each passport not read yet goes to Claude
  (`bdayAsk_`, `COACH_MODEL`, image or PDF + the team's names, JSON `{people:[{name, dob}]}`), three at a time; the name is matched
  to the team's people (`teamPhotoPeople_`, `bdayMatch_`: every word of the listed name in the passport's, else first + last; one
  person or none). **Only the day and month are kept** (`bdayMd_`): `portal.bdays` = {personKey: {md:'MM-DD', src, at, by}},
  `portal.bdayRead` = {at, docs, found, unmatched:[{name, md}], err}. A typed date (`src:'typed'`, '' = cleared) is never
  overwritten. Key: `ANTHROPIC_API_KEY`; without it birthdays can still be typed.
- **Saying or fixing one**: `teamBdaySet(user, pin, candId | '', personKey, 'MM-DD' | '')` (the team, or portal / HR staff on the
  record — `docCand_`); `teamBdayRead(user, pin, candId, again)` reads (again). The portal's people list (`rosterHtml_`) shows
  🎂 on each person (`bdayCellHtml_`, `[data-tbday]`, `[data-tbdayin]`), the passports not matched with a picker
  (`#bdayUn`, `[data-tbdayas]`) and how many are known (`#bdayFoot`); staff have ↻ Read the passports again (`#bdayReadAgain`).
  `portalAppOut_` / `portalCandOut_` carry `birthdays` (`bdayOut_`).
- **Who sees them**: SR Hospitality's Overview, **🎂 Birthdays while they're here** (`hospBdayHtml_`, `#hospBdays`, from
  getHospitality's `bdays` = `hospBdays_`: each team arriving within 150 days, the birthdays within its stay from today, and the
  teams with passports not read yet → **Find birthdays in the passports**, `hospBdayReadAll`, hospitality / Outreach Teams /
  admins); Outreach Teams' calendar (`outreachBoard` trips' `bdays` for `canEdit` only → 🎂 on the day, `orCalBdays_`). Nobody else.
- What leaves the site: the passport image or PDF and the team's names, to Anthropic's API. tests/test-team-birthdays.mjs (a
  stand-in for Claude). Khmer §223.

## SR Hospitality — rooms, beds and bookings
The Hospitality team's booking book (`S.view='hosp'`, `hospHtml` / `bindHosp` in
teams.html), reached from the menu (`canHospClient_()`) and from a button on My Ministry
when Skills Training › Hospitality is picked (`#goHosp`). Five tabs, phone first:
Dashboard (tonight's tiles; how full each week / month / quarter is, as bars coloured
quiet / busy / full with unbooked team requests striped on top, and the busiest and
quietest bucket named), Requests, Calendar, Bookings, Rooms.

- **Store**: one blob per campus, `hosp:<campus>` = `{buildings:[{id,name}], rooms:[{id,
  buildingId, name, style, notes, beds:[{id,label,out}]}], bookings:[{id, category, name,
  from, to, permanent, males, females, count, family, bedIds, notes, tripId}]}`. Starts
  empty — the team sets its rooms up in the app. Room styles: mixed, male, female,
  couple, family, guest, staff. Categories: guest, speaker, team, student, volunteer, staff.
- **A booking** holds `count` beds from `from` (first night) to `to` (the morning they
  leave — that night is free); a staff booking can be `permanent` (no `to`). `bedIds` may
  name fewer beds than `count`: capacity counts people, the picker only the named beds.
  `hospSave` refuses a named bed another booking holds on any shared night (`bed_taken`
  + `with`), a bed `out` of use, an unknown bed, and a second booking for the same team.
  Removing a bed from a room takes it out of every booking; a building with rooms, or a
  room someone is still booked into, can't be deleted.
- **Starting rooms**: Siem Reap reads `HOSP_SEED` (api.js) until its book is first saved — the
  Old Base (rooms 101–104, 201–205, 301–305, 401, 402) and Peace House (Units 1–7), with their
  bed letters and room types, taken from the base's rooms sheet. Layout only, **no names**.
- **Upload the rooms sheet** (Rooms tab, `hospImportHtml_`): the base's own "Rooms and Peoples
  in Base" sheet downloaded as CSV, read as it is (`hospSheetRows_`: "Room 102" blocks with
  their Bunk line and name / letter rows; family, couple and teacher rooms by their "Total:";
  Peace House "Unit N" rows). "(staff)" after a name → staff, others in a dorm → student,
  families → staff. A plain list with Building / Room / … headers is read too. The rows go
  to `hospImport`, which adds missing buildings, rooms and beds (matched by name) and puts
  each person in their bed from today, staying (permanent — now allowed for staff, students
  and volunteers); a family or couple room's rows with one name are one booking; a bed
  already held is skipped and reported. Importing twice adds nothing twice.
- **On a wide screen** the page takes the width (`main.wide`, set in `render()` for
  `S.view==='hosp'`): tiles four across, requests / bookings / bed-board rooms in columns
  (`.hospGrid`), room rows in columns (`.hospRoomGrid`). Phones are unchanged.
- **Team requests** are not stored: `getHospitality` lists every team in the Teams
  Database (`getTeamTrips_`) on the campus, not cancelled, with dates, not left yet —
  with `pending` from `pendingTeamIds_` and `bookingId` when a booking has its `tripId`.
  "Fits / Short by N" is worked out in the page (`hospFit_`: the tightest night of the
  stay against beds in use). Students aren't requests yet (no dates on the portal).
- **Guests and speakers ask from a link (Oct 2026)**: Stays has **🔗 Guest booking link** beside ＋ New booking (`#hospLinkBtn`
  in `.hospNewRow`, Dec 2026 — it used to sit at the foot of the list); a tap unfolds "🔗 Link for guests and speakers" under them
  without a redraw (`S.hospLinkOpen`, `#hospStayLink`)
  (`hospStayLink_`, `#hospStayUrl`, Copy / Share) = `portal.html?stay=<campus>` — a short form with no account
  (`stayHtml_` / `bindStay_`: name, guest or speaker, arriving / leaving, men / women, phone or email, church
  or who invited them, notes; a hidden `website` box catches robots). `stayRequest(campus, p)` (public; dates
  from yesterday to two years ahead, up to 120 nights; 200 open per campus) keeps it in `stayReq:<campus>`;
  `hospRequests_` lists the open ones (`stayId`, `kind:'stay'`, `category`, contact, `org`, `notes`) with the
  teams — key `hospReqKey_` = 'sr:<id>'. Book beds fills the booking (category, counts, contact in the notes,
  `stayId`, one booking each); Decline (`hospStayStatus`) takes it off. Not in the portal's Applications.
- **The guest is emailed** (Dec 2026, Andrew: "when they send it, they get a confirmation email … once we confirm their booking, it
  will send an email to them saying that their room is now booked"): the app's first email, through Resend's API (`sendMail_`,
  `GP_EMAIL_KEY` + `GP_EMAIL_FROM`, optional `GP_EMAIL_REPLY_TO`; `GP_EMAIL_URL` only for tests' stand-in) — off, and nothing fails,
  without them (`mailOn_`). `stayRequest` with an email sends **got** ("we have your request … not a booking yet", answers `emailed`,
  the thank-you says so `#stayEmailed`); `hospSave` of the FIRST booking from a request (`stayId`, a new booking) sends **booked**
  (the booking's own dates and beds, Siem Reap's map link from the portal's resources `r_campus`), answers `mailed` sent | failed —
  never stopping the booking. Each sent once and noted on the request (`mail` = {got, gotErr, booked, bookedErr}, `stayMailNote_`);
  the card says what was sent (`hospStayMailHtml_`, `[data-staymail="got|booked|none"]`) with **Send again** / **Email them that it's
  booked** (`[data-hospstaymail]` → `hospStayMail(user, pin, id, 'booked')`, Hospitality only). The words are in api.js
  (`stayMailWords_`); the form now sends `lang`, and in Khmer the email is Khmer with the English under it. No email on decline.
  tests/test-hospitality.mjs (a stand-in Resend), test-hospitality-page.mjs, test-portal-page.mjs. Khmer §289.
- **A cancelled or deleted team with beds booked** (closed in the portal → its Teams Database row is
  cancelled; deleted in the portal → `portalDeleteApplicant` cancels the row; or cancelled / deleted in the
  Teams Database) is still listed by `hospRequests_` while its booking runs, as `cancelled: 'cancelled' |
  'deleted'` with `bookingId` and `count`. The booking is never removed on its own: Requests shows these
  first ("Cancelled — beds still booked") with **Free the beds** (`hospDelete` booking), the overview tile and
  tab badge count them, and the booking card is marked. Individual applicants never make requests.
- **Rights**: `canHosp_` — admins, and the Hospitality ministry: members (main or other
  ministry), its leaders, the Skills Training overseer. Not applicants, not inactive
  accounts. `getMyBoot`'s staff carries `hospitality`. Handlers: `getHospitality`,
  `hospSave(kind, rec)`, `hospDelete(kind, id)` with kind building | room | booking.
- `test-hospitality.mjs` (server) and `test-hospitality-page.mjs` (browser) cover it.
- **Calendar tab** has two views. *Calendar* (`hospCalHtml_`): one row per bed grouped by
  room, 14 days from a Monday (‹ › a week), each booking a bar over the nights it holds that
  bed (`cont` / `more` when it runs off the edge), bookings with beds still to pick stacked
  in "No bed yet" lanes, each day's % full in the header. It scrolls sideways inside
  `.hospCalScroll` with the bed column sticky. Tap a bar → the booking form.
  *Bed board* (`hospBoardHtml_`): the rooms on one night (‹ › a day, a date box), each bed
  with who is in it, and "No bed yet" chips for people without one. Tap a person, then a
  bed (or drag on a computer): `hospMoveBed(bookingId, fromBed, toBed)` moves them for the
  whole stay; onto someone sharing a night it **swaps** the two, refused (`bed_taken` +
  `with`) if that would put the other one in a third booking's bed; `fromBed` '' places
  someone waiting (`all_placed` when they all have beds); `toBed` '' takes them off.
  One write, so a swap can't half-happen.
  *Bed colours* (`hospBedSex_`, key `#hospBedKey` on the board and bed picker): men blue
  (`bed-m`), women pink (`bed-f`), couple / family green (`bed-fam`). A taken bed goes by the
  booking — `family`, else the named person's `sex`, else all-male / all-female counts —
  falling back to the room style (couple rooms green); a taken bed is filled solid with white
  text, a free one tinted with a coloured border, each with ♂ / ♀ / 👪; rooms carry a coloured
  style tag (`hospStyleTag_`).

## SR Hospitality: Stays · Beds · Set up, Book it, Arrived and Left (Dec 2026, Andrew)
"Is there something you would recommend that would make using it easier and have it flow better with all of the integrations?" — live,
not beta. This replaces the tabs and the Overview described below where they differ.
- **Three tabs** (`hospTabNow_`, `[data-hosptab="stays|beds|setup"]`): **Stays** (`hospStaysHtml_`) · **Beds** (the free beds grid, bed board
  and calendar, then How full we are `hospFullHtml_` and staff away) · **Set up** (`hospSetupHtml_`: Rooms | Staff beds, `[data-hospsetup]`,
  `S.hospSetup`). The old names still work (`HOSP_TAB_OF`: dash / req / book → stays, cal → beds, rooms / staff → setup; req jumps to
  `#hospWaiting`), so the bell, My Ministry and Outreach Teams' hub land as before.
- **Stays** is everyone in the order a stay goes (`hospStayGroups_`, `#hospStaysList`, a section each `.hospStaysSec`): the day's tiles
  (`.hospGlance`, a tap jumps), Needs you (a school short of beds, beds to pick), 🧹 **Rooms to get ready** (`hospTurnRooms_`, `#hospTurn`:
  rooms someone left in the last two days, not marked ready since, who comes next; `[data-hospcheck="ready|roomId"]`), ＋ New booking, the
  kind chips, then ✕ Cancelled (`#hospGone`) · ⏳ **Waiting for beds** (`#hospWaiting`, the request cards — the old Requests) · 🛬 Arriving
  (`#hospArriving`: not marked yet, due in 7 days or up to 2 days late) · 🏠 Here now (`#hospHere`, leaving today first) · 📅 Coming later ·
  🏡 Living here (folded; no leaving date) · ✓ Left in the last 2 weeks (folded) · Older stays (folded), then the guests' link and birthdays.
  A stay is a card (`hospStayCardHtml_`, `[data-hospstay]`, `data-hospfrom` = the request it came from) with the guest emails, a school's
  shortfall, Open application and its buttons.
- **✨ Book it** on a request (`[data-hospbookit]`): the booking form from the request (`hospReqForm_`) with `hospAutoPick_` and
  `hospFillNames_` already run and a line saying so (`#hospBookItNote`); Save as ever. "Choose beds myself" is the old way.
- **Arrived / Not here yet / Left / Undo / Ready** (`hospCheck(user, pin, op, id)` in api.js, `hospCheckGo_` with one capturing listener on
  the document, so My Ministry's Dashboard's next-7-days rows carry them too, `.hospWkChk`): `in` — `came`, the first night moved to today
  (early only if its beds are free, at most a week early; late gives the missed nights back), a team's application stage → arrived
  (`hospTeamArrived_`, logged "marked by SR Hospitality"); `late` — the first night a day on; `out` — `went`, the stay ends this morning (a
  lasting stay too), beds free tonight; `undo` — back to `cameWas` / `wentWas` if the beds are still free; `ready` — `hosp:<campus>.ready`
  [roomId] = today (`getHosp_` keeps it). Dates are Cambodia's (`baseToday_`). Who's here, the kitchen's count and the charts read the dates,
  so they follow. `hospSave` carries the marks over (`HOSP_CHECK_KEYS`); `hospTripMoved_` leaves a stay marked Arrived or Left alone.
- **One home** (round 2): Hospitality's My Ministry Dashboard is where the day is run — Needs you, 🧹 Rooms to get ready, the next 7
  days with their buttons, staff away (`hospAttnHtml_`, now with `hospFindHtml_` and `hospTurnHtml_`). Stays keeps its own top as it
  was (Andrew: "i still like the dashboard thats currently there") — its four tiles — and, so nothing is said twice ("find a way to
  incorporate it together where it isnt doubled"), Needs you, Rooms to get ready and the search are only on the Dashboard; Stays has one
  line to it when something waits (`#hospToDash`, "n things need you — on Hospitality's Dashboard").
- **＋ Mattresses** (Andrew: "when we don't have enough beds … put mattresses in the other rooms … 12 girls in one room"): every room in
  the bed picker (`[data-hosppickroom]`) and on the bed board has `[data-hospmat]` → a counter (`#hospMatRow`, `[data-hospmatn]`,
  `#hospMatAdd`, `S.hospMat`) that adds that many extra spaces (`spot` beds, '+n') to the room through `hospSave 'room'`
  (`hospMatSave_`), and with a booking open picks them for it straight away; `#hospMatTake` takes away the empty ones (no booking on
  them, any night — `hospMatFree_`). Short of beds, the picker says so (`#hospShortMat`). Up to `HOSP_MAX.beds` (60) a room.
- **✨ Pick for me** on Needs you's "n beds to pick" rows (`.hospPickRow`, `[data-hosppick]` → `hospPickForMe_`): the booking opened with
  its beds picked and names put in, as Book it does, saying how many still need a place. Free beds has "How to read this"
  (`#hospFreeHow`: green / yellow / grey with the same boxes); the bed board a line on what the boxes mean (`#hospBoardHow`).
- **"Where is ___ sleeping?"** (`#hospFind` → `#hospFindOut`, `hospFindOut_`, drawn as typed with no redraw — one delegated listener):
  anyone in a stay now or in the next 60 days, or living here — a booking's name, its people and the names on its beds — with their bed;
  a tap (`[data-hospopen]`) opens the stay, from either page.
- **On their phone** (`hospTell_` → `pushNow_`, `PUSH_TEXT` hospStay / hospTeam / hospDates, link `teams.html?view=hosp`): a guest's or
  speaker's request from the link; a team on the campus with dates for the first time (`hospNewTeam_`, from `hospTripMoved_`, once a
  team — `hospTold:<campus>`, a year kept); a team's new dates (once a run of changes). To the Hospitality ministry's people and leaders
  and the Skills Training director of that campus, not every admin; Reminders → "Right away" turns them off.
- tests/test-hospitality.mjs, test-hospitality-page.mjs (`HP_SHOTS=<folder>`). Khmer §307.

## SR Hospitality, simpler: Move people, teams that left, head counts that follow (Dec 2026, Andrew)
"Make it easy … to move people around to make space for other teams … even current teams … why is the YWAM Worcester team still there?
They left already … Cascades … 10 people … marked it as 11 … the booking layout is very cluttered … a button on top that goes back."
- **🔀 Move people** (Stays, beside ＋ New booking and the guest link, `#hospMoveGo`; and 🔀 Move rooms on a card with beds,
  `[data-hospmoverooms]`; end of 06-numbers-contract.js, `hmvHtml_` / `bindHmv_`, `S.hmv`, `#hmv`): pick who is moving (`[data-hmvpick]`,
  a search over six), then their people by the room they're in (`[data-hmvsel]`, a whole room `[data-hmvroomall]`, `#hmvAll`), then a room
  (`[data-hmvroom]`: "Room for all n" / "n free" / Full / They're in here, a men's or women's room flagged) → **Move n people here**
  (`#hmvGo`, or `#hmvGoSome` for those that fit) → `#hmvDone` with **Undo** (`#hmvUndo`, the moves reversed). A full room: tap whoever
  is in a bed (`[data-hmvtaken]`) → Swap (one of yours picked) or **Move them somewhere else** (`#hmvMoveOut`, which comes back with
  `#hmvBackTo`). Free means free from tonight to the end of their stay — a team here now is never blocked by nights already gone.
- **Server**: `hospMoveMany(user, pin, moves)` — [{bookingId, from, to}] (≤ `HOSP_MOVE_MAX` 60), all or nothing (an error says which
  move, `at`), each through `hospMoveOne_` (the one move `hospMoveBed` also uses: swaps, places, takes off); overlap counts only nights
  from tonight (`hospShare_`).
- **❓ How SR Hospitality works** (`hospHowHtml_`, `#hospHow`, folded, `S.hospHowOpen`): six rows on what people do and where.
- **← SR Hospitality**: inside a booking form, a room, or a move, the top button (`#hospBack[data-hosphome]`) closes that and stays on
  SR Hospitality; on the page itself it is ← My Ministry as before.
- **The booking form in steps** (`hospStep_`): 1 Who is coming? · 2 When? · 3 How many? · 4 Beds. Names fold (`#hospNamesFold`, open
  while the portal has names waiting); all beds picked → one line with Change beds (`#hospPickedSum`, `#hospBedsChange`,
  `S.hospBedsOpen`); full rooms fold (`#hospFullToggle`); notes fold (`#hospNotesFold`); Cancel and Save stick to the bottom (`.hospFormBar`).
- **A team that has left frees its beds by itself**: `hospTripMoved_` used to leave a booking marked Arrived alone, so a team that went
  home early kept its beds; now an arrived team's leaving day follows its trip (the day they came stays). And every hour
  (`hospLeftSweep_` from `runReminders`) a team booking whose Teams Database leaving day has come is marked Left that day (`went`,
  `wentWas` so Undo works, by `tool:left`), with a change line "{team} has left — their beds are free".
- **The booking follows the head count** (`hospTripSized_`, after `hospTripMoved_` in `syncTeamTrip_` and `saveTeamTrip`): when a team's
  size or men / women change on the portal or in the Teams Database, its booking (not Left, not lasting) is for max(size, men + women);
  beds beyond that come off (named ones kept first), and a change line says "11 → 10 people · Beds freed: …" or "pick 2 more beds".
  `teamPeople_` counts a leader listed again among the members once (that was Cascades' 11).
- tests/test-hosp-simple.mjs (server), tests/test-hosp-simple-ui.mjs (`HS_SHOTS=<folder>`). Khmer §315.

## SR Hospitality, cleaned up (Nov 2026, Andrew: "clean up some things and make it easy and clear to see")
- **The Overview leads with what needs you** (`hospAttnHtml_`): the change cards (below), then `#hospAttn` "Needs you" —
  teams cancelled with beds still booked, requests waiting for beds, bookings in the next 14 days with beds to pick
  (each a row that goes where it's done) or "Nothing waiting" — then `#hospWeek` "The next 7 days" (arriving / leaving,
  names and dates). The tiles and "How full we are" follow.
- **A room can fit more than its beds** ("the apartment … a bunch of girls"): the room form's **How many people can sleep
  here?** (`#hrFit`) adds extra spaces past the beds — beds `{label:'+1', spot:true}` (kept by `cleanHospRoom_`), dashed,
  booked, counted and moved exactly like beds; lowering it takes spaces off, never real beds. The room list says
  "4 beds + 2 extra · fits 6".
- **The Beds tab** (was Calendar; `data-hosptab="cal"`) opens on **Free beds** (`hospFreeHtml_`, `#hospFree`, `S.hospCalMode`
  'free' | 'board' | 'cal'): every room down the side, 14 nights across (‹ › a week, `S.hospFreeFrom`), each box that room's
  free beds that night (`.hospFreeCell` f-all / f-some / f-none), the whole base on top (cap − held) and "Booked, no bed yet"
  under it; a tap (`[data-hospfreeday]`) opens the bed board on that night. The **bed board** now reads: the date picker,
  "Night of Wed 14 Oct" with "n in a bed · m beds free" (`.hospNightHead`), who arrives / leaves that morning
  (`#hospComeGo`), free beds by kind of room (`#hospFreeBy`), "Only rooms with a free bed" (`#hospBoardOnlyFree`,
  `S.hospBoardFree`) and each room's "3 of 4 free".
- **A team's new dates move its booking** (api.js `hospTripMoved_`, from `syncTeamTrip_` — the portal, the team or staff —
  and `saveTeamTrip` — the Teams Database): the booking's first night and leaving day shift by as much as the team's did,
  and a named bed someone else holds on the new nights comes off it (`dropped`, to pick again). A team not booked yet is
  noted too. Each is a line in `changes` on `hosp:<campus>` (`hospNote_`, 60 kept; a run of changes within 30 minutes is one
  line, and changed back it goes) — shown on SR Hospitality's Overview (`#hospChanges`), on the Hospitality ministry's My
  Ministry page (`#hospNews`, from the boot's `hospNews` for `canHosp_` staff, `mmTop`) and in the bell (`data-gohosp`), until
  someone taps **Got it** (`hospChangeDone(user, pin, id | 'all')`, `bindHospNews_`).
- **Someone who leaves leaves SR Hospitality** (`hospPersonLeft_` from hrArchive, hrArchiveMany, adminSetActive(false) and
  adminDeleteStaff): their resident booking (staff / student / volunteer — never a team or guest), by `staffId` (staff beds
  set by name now carry it) or by their name, ends today (or goes, if it starts today or later); in a family booking only
  their bed comes off. Not by name for a sign-up never let in, or when someone still here shares the name. A change card
  says which beds came free. The same moment `staffLeftCleanup_` clears their mentees' mentor and takes them off open GP
  Tasks and shared lists.
- tests/test-hospitality.mjs (server), tests/test-hospitality-page.mjs. Khmer: docs/khmer-needed.md §129.
- **Staff away** (Dec 2026, Andrew: "showing that for the hospitality team and the upcoming ones"): `getHospitality` carries `away`
  (`hospAway_`: approved or noted leave of the campus's active staff, today to `HOSP_AWAY_DAYS` 60 ahead — staffId, name, from, to,
  type; never the reason or the cover). The Overview ends with **🧳 Staff away** (`hospAwayHtml_`, `#hospAway`, `[data-hospaway]`): off
  base now with the day they are back, then coming up, each with the bed they hold if any (`hospBedOf_`, a booking with their
  `staffId`) — beds that may be free. Khmer §201.
- **Staff away joins follow-on leave** (Dec 2026, Andrew: "it says that bunnall will come back Jan 1, but that doesn't line up with his leave
  request"): a change of dates is a new request, so `hospAway_` joins each person's requests that overlap or follow on the next day into one time
  away (`parts`), and includes one still waiting for a mentor (`wait`, "⏳ Not approved yet — these dates may change"). The row says "Back {date} ·
  away until {date}". tests/test-hospitality.mjs.
- **A school is a group, like a team** (Nov 2026, Andrew: "treating the schools as a team … the hospitality team also knows …
  there is a DTS group that they need to book"): `schoolGroups_(campus)` — each DTS school with dates (`dtsDb`) and its
  students accepted or here (m / f from the application, each with the day they arrive — `dts.arrive`, set on the student's
  GPDTS record, `#dtsStuArrive` → `dtsStudentSave {arrive}`), and how many still applying. `hospRequests_` lists it
  (`kind:'school'`, `schoolId`, key `sc:<id>`, from the earliest arrival to the morning after the school's last day,
  `booked` = its booking's beds); Book beds makes a student booking with `schoolId` (one per school) and the students named.
  Accepted after it was booked: the card says "n more students than beds booked" with **Add beds for the new students**
  (`[data-hospschoolup]`), and Needs you lists it. Khmer §130.
- **The weekly schedules know who is here, day by day** (`dutyPeople_`): groups in a set order with `kind` — staff, each team,
  each school (`school_<id>`), students, volunteers, guests & speakers, names typed before — and `days` for a team or school
  here part of the week; getDuty adds `here[name]` (the days someone is here when not all week — a team leaving Wednesday is
  Sun–Tue) and `awayDays`. A new week copied from last week keeps only this week's names (`dutyKeepOnly_`, `removed`). The
  editor (07-health-leave.js) leads with **Who is here this week** (`#schedWeekNote`: counts, who leaves / arrives midweek, who
  came off the copy, who is on leave, names on a day they aren't here); those names are red in the schedule (duty.js
  `o.flag`, `[data-dwarn]`); the picker won't offer someone for a day they aren't here (`.hospChip.nothere`) and folds names
  typed before (`#schedExtrasBtn`). tests/test-duty.mjs, test-duty-page.mjs.

## The hamburger menu, by role
**Shorter for everyone (Dec 2026, Andrew: "trying to clean up the hamburger menu more. theres too much … for admin and leadership views
that okay, but for everyone view its a lot")** — `menuQuiet_` / `menuQuietMark_` in 01-core.js. A quiet item stays in the menu's markup
(`hidden`, `.drawerItem[hidden]`), so 🔍 search and the quick apps' ＋ (both read the menu, `gpFindPages_`) still offer it; the drawer just
doesn't show it: the locked quick apps (`QA_DEFAULT`: My finances, Invite QR, GP Calendar/Tasks, Library, Learn Khmer, Leave — already
buttons on everyone's My Home), About me (Tests is **Tests & strengths** now) and Ask Technical (GP Tasks → Ask another ministry); and,
except for admins and Campus Leadership, 360 reviews (unless one is going or someone asked you, `S.p3Glance`), Jobs & your plan (outside
October–February, unless `jpLeadsC_()`), the Community Night rota and invites (unless in Community Night or Evangelism). A section whose
items are all quiet loses its heading. Not for students, guests, the board or a team. A test clicking a quiet item does it through the
DOM (`$eval(sel, b => b.click())`); test-menu lists the visible drawer and checks the quiet ones are still there.
`renderMenu` draws sections, and leaves out a section with nothing in it:
- everyone: **Base** (first — it left the bottom bar, Oct 2026), YWAM GP, Prayer, 360 reviews,
  **Leave Request**, **Library** (moved here from the bottom bar, Oct 2026; Profile & settings —
  with My contract inside it, `#profMyContract` — took its place in the bar); a guest's menu
  keeps Library / Create my profile / Log in;
- **Operations**: Weekly schedules (everyone), Worship rota (everyone), SR Hospitality (`canHospClient_`: the Hospitality
  ministry — members, leaders, the Skills Training overseer — and admins);
- **Applications**: YWAM GP Portal (admins, portal staff / portal admins, the Outreach Teams
  leader — `S.me.portal` from the server);
- **Admin**: HR (admins, anyone given `hr`, and Campus Leadership for its campus), Admin (admins).
**An admin sees who can see each item** (Nov 2026, Andrew): a small line under every item (`MENU_WHO` / `menuWho_` in
01-core.js, `<small class="drawerWho" data-menuwho="id">`) — "Everyone", "Hospitality and admins", "HR, Campus
Leadership and admins"… Only admins, never a student, the board, a guest or the tasks app. A new ☰ item needs its
line in `MENU_WHO` (test-menu counts them). Students left Operations (they are in HR now, below).
Weekly Check-in is not in the menu (the Health tab is its home) and the GP Dashboard is hidden
for now. `test-menu.mjs` checks each role.

## GPDTS on My Ministry — the school's numbers count themselves (Nov 2026, Andrew)
"Instead of manually inputting numbers, I would like it to automatically track them … the portal for DTS
applications linked to the GPDTS my ministry page." Siem Reap's GPDTS only for now (`DTS_TOOL` in api.js,
`autoMetricsFor` in taxonomy.js). The portal is the day-to-day follow-up; GPDTS on My Ministry is the
school's home.
- **Metrics** (`GPDTS_METRICS`, taxonomy.js): Students Applied, Students Accepted, Students Enrolled,
  Students Graduated, Potential Staff, People Heard the Gospel, Healings, Salvations, Baptisms, Local
  Students Contacted, Intl Students Contacted. **Seven count themselves** (`DTS_AUTO` / `DTS_AUTO_METRICS`
  — keep the two lists the same) from the DTS candidates: applied = the day the application was sent
  (`portal.submittedAt`, else the first stage log at applied or beyond), accepted = first reached accepted,
  graduated = `dts.graduated`, contacted = the first logged contact or move to Contacted / Interview (NEW
  people, by audience: Khmer → Local), and two levels week by week — Enrolled (arrived, not graduated, not
  archived) and Potential Staff (`dts.potentialStaff` this year). `dtsSync_` writes them into `entries`
  for this week year as rows `by: 'tool:dts'`, **never over a typed row**, and removes its own rows that
  no longer hold. It runs after every DTS change (hrSaveCandidate, hrCandidateCall, hrArchiveCandidate,
  portalSubmit, dtsMark, dtsBoard) and hourly (`netlify/functions/dts-sync.js` → `runDtsSync`). The
  numbers-due reminders ignore `tool:dts` rows (`numbersStatus_`), and the Numbers tab neither asks for
  them (`kpiCardHtml`, `ovWeekRowsHtml_` filter `autoMetricsFor`) nor counts them as entered
  (`numbersProgress_`, `ministryWeekLogged_` via `S.mmSkip`); `#dtsAutoHint` says so.
- **The page** (`teams/16-dts.js`): tabs `dtsdash` Dashboard · `dtsclass` This school · `dtslect` Lectures ·
  `dtsout` Outreach, then Numbers · Tasks · OKRs (`MM_SHELL_KEYS`, `mmTabsFor_`). One `dtsBoard` load per
  open (`S.dts`; it also fills `S.oversee.GPDTS` for someone it isn't their main ministry). Dashboard:
  where everyone is (`#dtsPipe`: Reaching out · Contacted · Applied · Accepted · Here now · Graduated this
  year, each "k Khmer · i intl", `dtsColumn_`), Follow-ups due (`#dtsDue`, next step within 7 days, each
  opening `portal.html?open=<id>`), "Open the DTS list in the portal" (`portal.html?what=dts`), this year's
  numbers (`ministryDashboardHtml_`). This school: who arrived (graduated in the last 180 days stay),
  Select all → 🎓 Graduated (n) with a day (`dtsMark(ids, {graduated})`, not in the future, Undo), ⭐
  Potential staff. Lectures (`dtsLect:<campus>`: date, end, topic, speaker, from, contact, confirmed,
  notes; `dtsSaveLecture` / `dtsDeleteLecture`) with a 💰 Finance & budget placeholder; Outreach a
  placeholder (Andrew will say what goes in both). Who: `dtsGate_` — `canLogFor_` GPDTS or `dtsTeam_`
  (its staff, leaders, the Leadership Development director), admins.
- **The portal for it**: ＋ Add a contact (`leadFormHtml_` → `hrSaveCandidate` at New, `source` = where
  you met them), then the record opens on **Contacts** — every record has it now (teams keep "Call
  notes"): each call / message / in person / email / social media (`CONTACT_METHODS`, `method` on
  `calls`); the first contact moves a lead with no account from New to Contacted (logged). ⏰
  Follow-ups due (`[data-filter="due"]`, `isDue_`, next step within a week, sorted by date); the next
  step under each name (`nextLine_`). A contact with no account has 📨 Send them the application (the
  `?apply=<kind>` link) and Edit their details (`leadPanelHtml_`). **Sign-up with the same email (same
  kind, campus and school) joins that record** (`createApplicant_` reuses its id, keeps calls / source /
  next step / owner, logs "Made a portal account — joined to this record"). Deep links `?what=dts`,
  `&filter=due`.
- **No Numbers tab (Nov 2026, Andrew: "we only run DTS once a year, January to June")**: GPDTS's tabs are
  Dashboard · This school · Lectures · Outreach · Tasks · OKRs. The four fruit metrics count themselves too
  (`DTS_FRUIT`, in `DTS_AUTO`): a lecture's `fruit {gospel, healings, salvations, baptisms}` (its form's
  "What God did", `[data-dlf]`) and each **Outreach** report (`dtsOut:<campus>` = {outreaches:[{id, place,
  from, to, leaders, size, notes, reports:[{id, date, fruit, note}]}]}, `dtsSaveOutreach` /
  `dtsDeleteOutreach`, `cleanOutreach_`) count in their day's week, once the day has come. GPDTS is
  `numbersExempt_` (no "numbers due" reminders). An outreach budget placeholder stays.
- **Database (Nov 2026, Andrew: "simplify the amount of tabs")**: GPDTS's tabs are now **Dashboard · Database ·
  Tasks · OKRs** (`DTS_TABS` = dtsdash, dtsdb; "This school", "Lectures" and "Outreach" are gone as tabs).
  The Database (`dtsDbHtml_`) is one **school** at a time, said on one line (`.dtsSchoolBar`, `#dtsSchoolLine`;
  opens on the next school still to finish, `dtsCurSchool_`) with **Change** (`#dtsSchoolChange`, `S.dtsPickOpen`)
  opening the picker — year chips if more than one year (`#dtsDbYears`), that year's schools (`[data-dtsschool]`),
  Edit and New school. **Simpler to use (Nov 2026, Uriah: "still a bit overwhelming and confusing")**: no tabs
  inside tabs — the Database opens on a page of **tiles** (`dtsHomeHtml_`, `#dtsHome0`, `[data-dtssec]`: speakers ·
  students · events · out · resp · res · policy, `DTS_SECS`), each with one line saying where it stands ("3 need a
  speaker", "Next: Students arrive · 12 Jan", "2 not on a team yet" — amber when something waits). A tile opens its
  part on a page of its own (`S.dtsSec`) headed **← Back** + its name (`.dtsPageHead`, `#dtsHome`): Back closes
  whatever is open first (a student, a team, a form), then returns to the tiles — the only back button. Add
  buttons are small (`.btn.dtsAdd`). A team's form folds each outreach to one line (`details.dtsPhase`, "Short
  outreach · 2 weeks — Kampot · 12–26 Jan · 4 students"; a new team opens on the short one) and its weekly numbers
  to another (`[data-dtfold="w_short"]` with the totals); which folds are open lives in `S.dtsTeamOpen`
  (`dtsFoldOpen_`), so a tick or a date redraws without closing them. The parts:
  - **Lectures**: **Speaker schedule** (`#dtsSpeakTbl`: dates, topic, speaker, translator, MC; a
    topic with no speaker says who is finding one — `finder`, a staff id — or that nobody is; "Speaker needed"
    filter); **Students** — every DTS application that has applied (`dtsIsStudent_`), in the school starting on
    or after the day they applied unless put in another (`dtsSchoolOf_`, `dts.schoolId`); grouped Here now /
    Accepted / Applied / Graduated, select everyone here → Graduated, ⭐ potential staff, the staff application
    (all moved here from This school); a student's profile (`dtsStuHtml_`): **their 1-on-1 at the top**
    (`dtsOoPickHtml_`, Nov 2026: "only show the DTS staff and also be able to type in the name") — GPDTS's own
    people as chips (`dtsTeamStaff_`: main ministry GPDTS, GPDTS among their other ministries, or leading it;
    `[data-dtsoo]`) and a box to type anyone else (`#dtsStuOOName` / `#dtsStuOOSave`; a typed name matching
    someone in the app saves as that person). Stored as `dts.oneOnOne` (a campus staff id) or
    `dts.oneOnOneName` (typed); setting one clears the other (`dtsStudentSave {oneOnOne | oneOnOneName}`). Then sex, date of birth, phone, email, parent / guardian and phone, pastor and
    phone, church — from their portal answers (`portal`, only these fields, never health or testimony) unless
    the school changed one (`dts.profile`, only what differs is kept; the portal answers are never written);
    **Events** (title, date, end, notes); **School policy** — one per campus, `DTS_POLICY_DEFAULT` until edited,
    plain text where "N. " starts a heading and "* " a point (`dtsPolicyBody_`).
  - **Outreach**: teams (`dtsTeamFormHtml_`), each with a **short** (2 weeks) and a **long** (8 weeks) outreach —
    place, from, to, leaders (staff, plus other names), students (the school's), and a week-by-week table of
    males reached, females reached, salvations, healings, heard the gospel (`DTS_REACH`; the number of weeks
    follows the dates). Salvations, healings and heard the gospel count in GPDTS's numbers in each week's own
    week, from the outreach's first day, once that week has begun (`dtsSync_`). The year's students with the
    team they're on; earlier outreach records (the old `dtsOut` blob) read-only; the budget still to come.
  - **Responsibilities**: before school / during school, a title, a short description, given to staff, done.
  - **Resources**: a name, an optional http(s) link, notes.
  Store: `dtsDb:<campus>` = {schools, events, resp, resources, teams, policy?}, written with `mutateKey_` by
  `dtsDbSave(user, pin, kind, rec)` / `dtsDbDelete(user, pin, kind, id)` (kinds school | event | resp | resource |
  team | policy; a school with anything in it can't be deleted, `in_use`); lectures stay in `dtsLect:<campus>`
  with `schoolId`, `translator`, `mc`, `finder` (a school's topic may have no date yet); `dtsStudentSave(user,
  pin, candId, {schoolId?, oneOnOne?, profile?})`. `dtsBoard` carries `db` and `students`. Same gate as the rest
  (`dtsGate_`). tests/test-dts-db.mjs (server), tests/test-dts-ui.mjs. Khmer: docs/khmer-needed.md §94.
- **The school by year** (`dtsYearHtml_`, `#dtsYear`): year chips (this week year, then each past year),
  student tiles (`DTS_STU_M`; enrolled and potential staff are the most at once) and What God did tiles
  (`DTS_FRUIT_M`, this year with "Lectures n · Outreach m"), `[data-dtsm]`, and a year-by-year table
  (`#dtsYears`). **＋ Add a past year** (`dtsSavePast(year, values, notes)`, `dtsPast:<campus>` =
  {years:{'2025': {values, notes, by, at}}}; null deletes): typed totals for schools before the app, kept
  apart — never written into `entries`, so nothing logged then counts twice.
- **Part 2: graduate → staff → the GP app.** On This school, a graduate marked potential staff has ➡️ Start
  their staff application (`dtsToStaff`): a staff candidate (`fromDts`, `source:'GPDTS graduate'`, same
  account) and `dts.staffCand` on the DTS record; their applicant account's `applicant` becomes {type:
  'staff', candidateId: new, history:[…]} so their portal login opens the staff application
  (`candidateFor_` now prefers the account's `candidateId`). The row then says where it is
  (`dtsPipeLine_`). HR works it in the portal; once accepted (accepted / practical / arrived), the record's
  **📲 Add to the GP app** (`gpAddHtml_` → `portalGpAdd(…, {dept, ministry, staffType})`; HR or anyone who
  sees the record; Campus Leadership only by an admin, `clt_admin`; needs a portal account,
  `no_account`) turns their **portal account into their staff account** (`kind:'staff'`,
  `applicantHistory`, campus from the application, `fromCand`, active) — no username or PIN: they sign in to
  the GP app with the same Google account or email + password (Andrew: "since it's already connected …
  they will automatically be able to sign in"). The candidate gets `hired {staffId, at, by}` and stage
  arrived. Their portal then shows "Welcome to the YWAM GP staff!" (`staff_now` from `portalBoot` /
  `portalLoginGoogle` for someone with `fromCand` and no portal access) with **Open the GP app**, which
  carries the same sign-in over (`gp-staff`). The portal's staff header has **🔥 GPDTS on My Ministry**
  (`#toGpdts` → `teams.html?view=gpdts`, shown when `portalBoot.gpdts`).
- **Added to the GP app → the setup steps, filled in from the application** (Dec 2026, Andrew: "when she logs in, will you then
  ask her the login questions … or are you drawing already information from the application?"): `portalGpAdd` also sets
  `setupTodo` and `onboardTodo`, and takes the application's birthday (`dob`) and sex (`gender`) besides its country and phone.
  So their first sign-in is "Set up my profile" (22-setup.js) with those answers in place — `fromApp` on their own boot card
  makes its first screen say so (`#suHelloNote`) — then Getting set up and the tour. They pick their ministry there if the
  inviter didn't (after the steps it is the admin's or the structure's, as for everyone). Someone added from
  `GP_ADD_SETUP_FROM` (1 Dec 2026) without those flags gets the same once (`gpAddFresh_`: `fromCand`, their last
  `applicantHistory` on or after it): `setupDue_` / `onboardDue_` stand in for the two flags in `selfStaff_`, `updateProfile_`
  and `onboardDone`, until `setupDone` / `onboardDone` are stamped. DTS students are not asked: the student app reads their
  application. tests/test-portal-school.mjs.
- **An accepted staff applicant opens the staff app themself** (Dec 2026, Andrew: "when a staff gets accepted on the portal, can
  you have a button show up that logs them into the impact staff app?"): a staff application at accepted / practical / arrived
  (`GP_ADD_STAGES`), not closed, not hired, has **📱 Open the YWAM GP staff app** on its portal dashboard (`gpAppBtnHtml_`,
  `#goStaffApp`; before, `#staffAppLater`) → `portalOpenStaffApp(user, pin)` (the applicant's own staff application only; a
  volunteer, student or team is `not_staff`): the same change as HR's Add to the GP app (`gpAddAcct_`, shared — kind staff,
  active, the application's campus, `setupTodo` / `onboardTodo`, birthday / sex / country from the application, never admin, no
  ministry: the steps ask), `hired {self:true}` and a log line, the stage left as it is. The page hands the sign-in over
  (`gp-staff`) and opens teams.html on Set up my profile. tests/test-portal-staff-app.mjs. Khmer §288.
- **Which DTS** (Dec 2026, Andrew: "tabs of 2026, 2027 … so that we know we have a January date … whatever they select, they
  will be put into that 2027 January DTS group"):
  - **The applicant picks the school**: the DTS form opens with "Which DTS are you applying for?" (`dtsPickHtml_`, `#dtsPick`,
    `[data-dtspick]`, portal.html) — the campus's schools from GPDTS → Database that haven't started (`dtsOpenSchools_`, up to
    `DTS_PICK_MAX` 4, soonest first, plus the one they already have; `portalBoot.dtsSchools`, also in View as applicant). So in
    2026 only the January 2027 school is offered, and 2028's once GPDTS adds it. One school on offer is picked for them. Kept
    as `answers.dtsSchool` (not a form question: `dtsKeepPick_` keeps it beside `cleanAnswers_` on draft, submit and update,
    `portalStaffSaveAnswers` keeps it); with schools open, sending in without one answers `missing` ['dtsSchool']. The dashboard
    names it (`#dtsMine`); someone who applied before has **Choose my school** (`#dtsChoose`).
  - **Where a student is** (`dtsSchoolOf_`): GPDTS's placement (`dts.schoolId`), else their pick (`dtsPicked_`), else the
    first school starting after the day they applied.
  - **The portal's DTS tab, by year then school** (`dtsTabs_` / `bindDtsTabs_`, `#dtsTabs`): All · a tab a year, newest first
    (`[data-dtsyr]`) · No school yet (`[data-dtssch="_none"]`), then that year's schools as chips (`[data-dtssch]`, with counts)
    and the school's dates (`#dtsSchoolNow`); it opens on the school still to finish (`P.dtsSch`). The list, the tiles and the
    stage chips are that school's. The staff boot carries `dtsSchools` {campus: [{id, label, from, to, year}]} and each DTS
    application's `dtsSchool`. With a school open, the schools-as-groups card is just its app link ("This school in the YWAM GP
    app"). tests/test-portal-school.mjs. Khmer §202.
- **Lecture fees** (Nov 2026, Andrew: "for our finance team and the DTS team to get more clarity and
  collaboration … the lecture phase is a fixed price, different by country A, B and C"): GPDTS → Database →
  💰 Lecture fees (`dtsFeesHtml_`, `[data-dtssec="fees"]`) — the school's total from its students accepted
  in the portal (columns accepted / arrived / graduated; archived without graduating is out), each at their
  country's price, A $2,000 · B $1,500 · C $620 (`DTS_FEE_PRICE`), a table by category, "Country not known"
  rows with a link to the record, and what it comes to if everyone still applying is accepted. The A/B/C list
  is YWAM's, in ONE place — `DTS_FEE_LIST` in api.js, matched through `dtsFeeKey_` (accents, punctuation)
  and `DTS_FEE_ALIAS` ("United States", "USA", "Turkey"…); a Khmer student with no country is Cambodia (C).
  Each student on the board carries `feeCat`, the board `fees` (the prices). The same total is on the
  Finances dashboard (`finDtsHtml_`, `#finDts`, from `getFinance`'s `dtsFees` = `dtsFeesForFinance_`:
  schools ending within 60 days or later, names / country / category only) for the Finances office and
  Campus Leadership. `COUNTRIES` (taxonomy.js) now holds every country on the list, so the portal's picker
  offers them all. tests/test-dts-fees.mjs (server), test-dts-ui.mjs and test-finance-ui.mjs (the pages).
- **Finances tab** (Nov 2026, Andrew: "track the real income and real expenses … so that the dts staff and leaders
  can see how much they have left in their lecture budget"; tabs Dashboard · Database · **Finances** · Tasks ·
  OKRs, `dtsfin`, `dtsFinHtml_` / `bindDtsFin_` in teams/16-dts.js). One school at a time; **📖 Lecture phase**
  and **🌏 Outreach** apart (`S.dtsFinPhase`). Sections (`S.dtsFinSec`): 📊 Overview (`dtsFinOverviewHtml_`:
  spent / collected of the budget, in hand, where the money came from by method and students vs pool, where it
  went by category, receipts, who still owes), 💵 Income, 🧾 Expenses (lecture only), 🎓 Students (each one's
  fee, paid, still owes; outreach: what came in for each) with CSV downloads. Income: date, came in through
  DTS ABA / DTS Cash (the school's own account and cash box, passed to the base in one go) / Base ABA/Cash (already given to the base) / Subsplash/US — ids `aba` / `cash` / `base` / `subsplash`, so what was saved as ABA reads as DTS ABA (Dec 2026) — for a student (their candidate id — it comes off what they owe) or the **General DTS
  pool** (''), amount in US$, note. Expense: date, category (honorarium, supplies, coffee, food, transport,
  other), memo (needed), who made it (campus staff), amount, `hasReceipt`, and in the list a second tick
  `toOffice` ("Receipt given to the office") that saves on the spot. The **budget** is the lecture fees of
  the students accepted; **left** = budget − spent; **in hand** = received − spent.
  **Where money is typed stands apart** (Nov 2026, Andrew: "separate the income and expenses a bit since they are the ones
  where you input the amount"): `#dtsFinSecs` is the pages to read (`.dtsFinLook` chips: Overview · Budget · Students),
  then "✏️ Enter money" with two buttons (`.dtsFinEnter .dtsFinEnterBtn.in` Income, green; `.out` Expenses, red — outreach
  has Income only), each with its total so far; the Income and Expenses cards carry the same colour down their edge. Server: `dtsFinSave` /
  `dtsFinDelete` (`dtsGate_`, `cleanDtsFin_`; outreach takes income only for now), blob `dtsFin:<campus>` =
  {entries}, on the board as `fin`; a school with money on it can't be deleted. The **Dashboard** keeps only
  numbers (Nov 2026: "I want the dashboard to only have the metric informations") and ends with a short
  finance summary (`dtsFinDashHtml_`); the portal buttons (`#dtsPortalBar`: Open the DTS list, ＋ Add a
  contact) and **Follow-ups due** (`dtsDueHtml_`) are on the **Database** tab. The Finances office's GPDTS
  card adds the school's lecture received / spent / left, receipts not yet in, and outreach received
  (`dtsFinSums_`).
- **The lecture budget** (Nov 2026, Sinin: "our DTS budget from last year … breakdowns of material costs and
  honorariums … show that we are keeping in track with our expenses"): Finances → Lecture phase → **📋 Budget**
  (`dtsBudHtml_` / `bindDtsBud_`, end of teams/16-dts.js). One plan per school, lines in the groups of the base's own
  budget sheet (`DTS_BUD_GROUPS`: materials 60000, student hospitality 60100, speaker hospitality 60200, staff
  hospitality 60300, honorariums 60207, **housing & food**, other); a line is each × how many — `per` 'student' (the
  planned students), 'people' (students + staff), 'A' / 'B' / 'C' (the students accepted from Country A, B or C — the
  base fee for housing and food, 3 months: C and Cambodia $321, B $495, A $660; married couples as their own lines)
  or '' (its own `count`). **Housing is passed on to the base**: the housing group's planned total also counts as
  income ("Base fees for housing and food", `#dtsBudBaseFees`), so it balances out in the plan, as on the sheet;
  expenses for it take the category `housing`. The housing group shows how many it counted from each country (`#dtsBudCats`); the counts are
  the lecture fees' own (`dtsFees_` of the school's students), so a student accepted in the portal moves it on the
  next load, nobody types a number. An empty group offers "Add last year's lines" (`[data-dtsbudtpl]`). Starts from **last year's sheet** (`DTS_BUD_TEMPLATE`: the
  January DTS's 44 lines and amounts — the school budget and the base fees — no names; students = those accepted so far, 8 staff, $500 carried over), a
  copy of another school's, or empty. Each group folds to "spent of planned" with a bar; a line opens under itself
  to be changed (`S.dtsBudEdit`); "People and other income" (`S.dtsBudSet`) sets students, staff and income beyond
  the fees; the plan's balance = fees of the students accepted + other income − planned spending; the time line
  ("40% of the school is done and 55% of the budget is spent", amber when spending runs 10 points ahead). An
  expense names its line (`lineId`, the expense form's "Budget line", which also picks the category —
  `DTS_BUD_CAT`); expenses on no line are listed with a picker that saves on the spot. The Overview shows spent of
  the plan; the Finances office's GPDTS card shows planned spending and what is left of it. CSV download. Server:
  `dtsFinBudgetSave(user, pin, schoolId, budget | null)` (`dtsGate_`, `cleanDtsBudget_`: ≤150 lines, ≤20 income
  rows, amounts capped, ids made unique), kept on `dtsFin:<campus>`.budgets[schoolId] beside the entries; the board
  carries `finBudgets`; `cleanDtsFin_` refuses a `lineId` not in that school's budget (`bad_line`). The sheet's own
  total ($6,629.25) left its last student-hospitality line (Sunday food, $184) out of its subtotal; the app adds
  every line ($6,813.25). tests/test-dts-budget.mjs (server), test-dts-ui.mjs. Khmer: docs/khmer-needed.md §104.
- **Search in long lists** (Nov 2026, Sinin: "for the budget line or for students or for drop-downs, especially ones
  with a lot of options … a search bar"): `gpSelSearch_(root)` at the end of `bindDts_` puts a 🔎 box
  (`input.gpSelBox`, `[data-gpselq]`) over every drop-down on the GPDTS page with `GP_SEL_MIN` (7) options or more,
  and over every tick list (`.dtsPickList` — leaders, students on a team). A drop-down's matches show under the box as
  buttons (`.gpSelHits [data-gpselhit]`, up to 8, each with its group) — one tap or Enter picks, firing the select's
  own change; the select itself is narrowed too (a group's name matches all of it, accents and case ignored; its
  "none" option and the current value stay). A tick list only hides rows. What was typed survives a redraw
  (`S.gpSelQ`, keyed by the list's id or data attributes). tests/test-dts-ui.mjs lowers `GP_SEL_MIN` to test short
  lists.
- **Database, Nov 2026 (Andrew)**: the Students tile counts only the students accepted (accepted / here /
  graduated). **Responsibilities fold open** (`details.dtsRespItem`, `S.dtsRespOpen`): title, who and done on
  the line; opened, the description laid out by `dtsNotesHtml_` (paragraphs; lines starting -, •, * or 1. as
  lists), who it's given to, status and Edit; notes up to 2,000. **A team's long outreach has locations**
  (`stops: [{place, weeks}]` on the phase, `cleanDtsPhase_` keeps them in order and never past the phase's
  weeks; `dtsStops_`, `dtsStopsFormHtml_`, `#dtsStops_long`, `[data-dtstop="i|place|weeks"]`, `#dtsStopAdd`):
  "Weeks 1–2 · 1 Mar – 14 Mar", "8 of 8 weeks placed", each week of the week-by-week table says where
  (`[data-dtwp]`, renamed as you type without a redraw), and the team card shows the route
  ("📍 Kampot (wk 1–2) → Kep (wk 3–4) …").
- **Portal, Nov 2026 (Andrew)**: a person's stage list ends with **🚫 Cancelled** and **✖️ Rejected** (not for
  a team — closing a team cancels its trip). Picking one asks, then `hrArchiveCandidate(…, {outcome})` closes it
  into the archive: `archived.outcome` and its reason, the stage left as it was, a log line; reopening clears
  it (`CAND_OUTCOMES`; `#outcomeBanner`, the archive list's tag). **A portal admin can change an application's
  name** (✏️ `#renameOpen` by the name → `#renameBox`; `portalRenameCand(…, {name, teamName?})`,
  `isPortalAdmin_`): the person's name and their applicant account's (never a staff member's), a team's team
  name (its application's answer), logged, the Teams Database following. tests/test-portal-outcome.mjs.
- Tests: tests/test-dts.mjs (server), tests/test-dts-ui.mjs (GPDTS page, portal, Google, Admin).

## The other schools count themselves from the portal too (api.js "PIPE_SCHOOLS", Dec 2026, Uriah)
"I only want to pull numbers that the app gets as a byproduct." Siem Reap's DBS, BCS and SMS and Poipet's DTS and DBS (`PIPE_SCHOOLS`;
Siem Reap's GPDTS keeps its own tool) get Students Enrolled (a level week by week: arrived, not graduated, not archived), Students
Graduated (`dts.graduated`, else archived with no outcome after arriving — so HR → Students' "School finished? Archive" is the
graduation), and Local / Intl Students Applied and Contacted (Next School) (`dtsApplied_` / `dtsContacted_`, local = from Cambodia),
from their portal applications — SMS only the first two (`PIPE_SHORT`). `pipeSync_` writes `tool:pipe` rows, never over a typed
number, its own rows gone when nothing holds them; it runs after every change to one of those applications, on import, on
studentsArchive and hourly (`runDtsSync`). The page's `autoMetricsFor` (`PIPE_SCHOOL_MINS`, `PIPE_ALL_METRICS`) leaves those boxes off
the Scorecard (`#pipeAutoHint`); numbersStatus_ ignores the rows. Still typed: Salvations, Outreach Locations Reached, and SOMD
(no portal). tests/test-school-pipe.mjs.

## In beta: the numbers that count themselves (Dec 2026, Uriah: "push those all … but put them in a beta")
The schools' portal counting, Community Service's and Skills Training's (the three sections below) are beta part `autonums`
(59-beta.js / BETA_FEATURES). The server writes the `tool:*` rows for everyone (they never cover a typed number); only the page is
gated: `autoNumsOn_()` in taxonomy.js leaves those boxes and Today tiles out for beta testers (admins with the Beta view on), or for
everyone once an admin opens it to everyone. Until then everyone else types as before, and what they type wins.

## Community Service's scorecard counts itself (api.js "CS_AUTO", Dec 2026, Uriah)
Andrew's six: teams hosted and their people (the Teams Database, already), local outreach reached and salvations, Community Night
invites and who came, the Cafe's gospel conversations (its till, already), the SR Ministries' children (their quarterly book), and
invite QR scans. `csSync_(campus)` writes `tool:cs` rows, this week year, never over a typed number: Evangelism (`normDept_` — Community
Service in Siem Reap) gets Local Outreaches Held, People Reached in Local Outreach and Salvations in Local Outreach from every "How did
it go?" and logged outreach of the campus's Local outreach calendar, and Invite QR Scans (evScans of the campus's codes); Community
Night gets People Invited and Invited Who Came (cnInv, by the night's week). Run after localOutResult / localOutLog / cnInvite /
cnInvCame and hourly (`runDtsSync`). The page's `CS_AUTO_METRICS` (taxonomy.js) is the same list, so the Scorecard doesn't ask for
them. kpiguide.js and help.html have their lines. tests/test-cs-auto.mjs.

## Skills Training's numbers count themselves (api.js "ST_AUTO", Dec 2026, Uriah)
`stSync_(campus)` writes `tool:st` rows, this week year, never over a typed number (nor over another tool's row): Culinary's
Breakfasts / Lunches / Dinners Served from Kitchen Finance's people at each meal (on the days each is cooked, `KF_DAYS`, the weeks
the kitchen saved), Hospitality's Beds Made (every booking's beds in the week it arrives — not staff, not a lasting stay) and Guests
Welcomed (guest, speaker and team bookings' people), Technical's Projects Completed (tasks of Technical's own GP Tasks list ticked
done that week). Run hourly (`runDtsSync`), after `saveHosp_` and Kitchen Finance's `heads`. The page's `ST_AUTO_METRICS` is the same
list, so Today has no tile for them and the Scorecard no box (`#toolAutoHint`); Today's lines for the three say so. tests/test-cs-auto.mjs.

## GP Media: our socials count themselves (end of teams/31-today.js; api.js "GP Media: our socials", Nov 2026, Uriah)
"Can you connect to our socials." GP Media's core numbers are its followers; three of the four platforms are read for it.
- **Facebook + Instagram**: Meta's Graph API with a **Page access token per campus** in Netlify's environment —
  `GP_META_TOKEN_SIEMREAP` / `GP_META_TOKEN_POIPET`. A page token's `/me` is the page: its followers and its linked
  `instagram_business_account` (Instagram must be a business or creator account linked to the page). **YouTube**: one
  `GP_YOUTUBE_KEY` (YouTube Data API v3) and each campus's channel, typed by GP Media's leader (a link, an @handle or a
  UC… id, `cleanSocChannel_`). **TikTok** has no API without TikTok's approval: it stays typed.
- `socSync_` writes this week's followers as `tool:socials` rows through `toolSync_` — **never over a number typed that
  week** (`skipped`) — and keeps `socials:<campus>` = {youtube, by, last:{counts, names, errs, skipped, at}}. It runs on
  "Bring the numbers in now" (`socialsSyncNow`, anyone in GP Media), when the channel is saved (`saveSocials`, its
  leader, Campus Leadership, admins), and every morning at 06:20 Phnom Penh (`netlify/functions/socials-sync.js` →
  `runSocialsSync`). Nothing is called for a campus with no token or channel (`not_set_up`). **The tokens and the key
  never leave the server**: `socOut_` says only whether each is set; an error from Meta or Google is passed on with any
  token or key cut out.
- **Several pages a base, and each quarter's views** (Dec 2026, Uriah): the env var holds one page key a page, commas between
  (`socMetaTokens_`); the base's figure is all of them added up, and when one page can't be read nothing is changed (never a smaller
  total). Siem Reap: YWAM Siem Reap. Poipet: YDC Poipet, UofN Poipet, GP DTS (his choice). `socQuarters_` reads views, interactions and
  posts for each calendar quarter from `SOC_QFROM` into `socials:<campus>.q` (this quarter every time, an earlier one once it is over,
  again if the pages change); GP Media's By quarter book shows them (`auto:'soc'`, `mbAuto_`), a typed number wins, and Our year reads
  both (`mbYearOf_`'s `auto`). Instagram's views need `instagram_manage_insights` on the key; reach stays typed (it can't be added up).
  The key goes in the Authorization header. **Facebook's data access runs out about every 90 days** (the keys of 23 Dec 2026: 23 Mar
  2027): a new key is made then, and the page says so when Facebook refuses.
- The page: GP Media's Our tools → **📲 Our socials** (`socHtml_` / `bindSoc_`, `#socPage`, `[data-socrow]`, `#socYt` /
  `#socYtSave`, `#socSync`, `#socWhen`, and for an admin the folded setup steps `#socHow`). The boot's `socialAuto`
  (`socAutoAll_`: per campus, the followers its last read brought in within 8 days) fills `SOCIAL_AUTO` (taxonomy.js), so
  `autoMetricsFor` leaves those boxes off Today and the Scorecard, which says so (`#socAutoHint`).
- tests/test-socials.mjs (server, a stand-in Graph and YouTube on a local port), test-ministry-today-ui.mjs. Khmer §163.

## GP Media's own page: Dashboard · Posts · Gear (teams/76-media.js; api.js "GP Media: its Dashboard and its Plan", Dec 2026, Uriah)
"Improve the media ministry page work hard and long … Media team what would they need build it all … Layout dashboard clearly … Make it beautiful." Both
campuses, live (ministry pages change live, not in beta). It replaces the shared Today for GP Media; By quarter and Our socials are on Our tools.
- **Dashboard** (`mediadash`, `mdHtml_`, `#mdDash`, the first tab): one row of choices for everything under it (7 · 28 · 90 days `[data-md="win|n"]`; all our
  pages or one `[data-md="page|id"]`, 😴 on one quiet 10 days), the head (followers, new ones, the last three posts' pictures), **four tiles** (views, new
  followers, interactions, posts, each against the days before) where the one picked IS the chart under them (`mdChartHtml_`: a column a day, a week at
  90 days; tooltip, table twin, today left out), **What to do next** (`mdTips_`), **Best posts** as pictures (`mdPostsHtml_`, "＋ Make one like it"), what
  kind works, where followers live, Copy a summary. "Better" is always against that page's OWN usual post (the median) and never from fewer than
  `MD_MIN` posts; Instagram's views aren't given to the key, so its likes + comments stand in, only ever against its own.
- **Posts** (`mediaplan`, `mdPlanHtml_`, `?view=media`): Yours to do, **Sent to us** (stories and filming other ministries asked for), the week day by day
  against the goal of posts a week (its leader sets it), ideas, Coming up at the base (`S.calHome`). One sheet (`mdSheetHtml_`): a post (idea → making →
  ready → posted, kind, pages, day, who, caption with ✨ **Write a caption** in Khmer and English through Claude, saved words, "everyone in it said
  yes") or a **filming day** (kind `shoot`: place and crew). Posted → pick which post it became, and its results show on the plan. Nothing is posted
  to Facebook from here.
- **Week | Month** (`T.look`, `mdMonthHtml_`, `#mdMonth`: a dot a post, a tap opens the day under it) and **Days worth a post** (`mdSpecial_`: `MD_DAYLIST`, Easter
  worked out, the base's own dated holidays; one tap plans it). **Picture to share** (Dashboard, `mdPicMake_`): a 1080×1350 picture of the period, drawn on the phone.
- **The Scorecard fills itself in** (`medScore_`, rows by `tool:media`, `MED_AUTO`; after every read and when a story or filming day is ticked out): each week's Facebook
  views, interactions, followers gained, followers, pages and posts, Instagram posts and likes + comments, Stories Told for Ministries, Days Filmed. All weeks our
  copy covers are worked out again (so about 25 past weeks appear on the first read); a week Facebook no longer sends keeps its number; a typed number or
  a `tool:socials` one always stays. The boot's `socialAuto` names them, so nobody is asked. The Dashboard's Scorecard card (`mdScoreHtml_`) shows last week's goals.
- **Tell GP Media a story is in beta** (24 Dec 2026, Andrew): beta part `mediastory` — the ☰ item only while `featureOn_('mediastory')`, and
  `mediaStory` answers `beta` to anyone the part isn't open to (`betaOk_`). GP Media's own page (Sent to us) is unchanged.
- **Heard outside the page**: the boot's `media` (`medGlance_`: what I am to make or film, gear due, how many wait — null when nothing) → the bell
  (`mdNotifItems_`, today and tomorrow only), my GP Calendar (`mdCalEvents_`) and the daily phone reminder (`mediaDay`, `mediaFilm`, `mediaGear`).
- **Gear** (`mediakit`, `mdKitHtml_`): who has which camera and until when, our files and links (https only), words we use again.
- **Tell GP Media a story** (☰ → Operations, `mediastory`, every staff member; `mdStoryOpen_`, `#mdStory`): a story, or **Come and film** with a day and place.
  The sender's phone hears when it is taken on (`mediaYes`) and when it is out (`mediaOut`), once each.
- **Server**: `mediaDash:<campus>` (read every morning with the socials and on ↻, at most every two minutes; `medSync_`; a page Facebook wouldn't answer for
  stays three days) and `mediaPlan:<campus>` = {goal, items, kit}. `getMedia`, `mediaRefresh`, `mediaSave`, `mediaKit`, `mediaCaption` — GP Media's people,
  its overseers and admins (`socGate_`); `mediaStory` any staff. Counts only, never who followed or wrote. The page keys never leave the server.
- tests/test-media.mjs (a stand-in Facebook), tests/test-media-ui.mjs (`MD_SHOTS=<folder>`). **Never commit our real pages' figures or posts.** Khmer §294.
  sw.js SHELL v89.

## SR Ministries: each school, quarter by quarter (teams/38-srmin.js, Dec 2026, Andrew)
"Simplify the user experience for the ministry leaders … start fresh … how many students are in their schools with breakdowns
of age and male or female, how many schools they are running with the name of the school, broken down by quarter and at the
end of the year getting an average … salvations and healing … the metrics from the past year … staff and volunteers … don't do
the scorecard or rocks." Age groups: "can edit and add different custom age groups". (This replaces the school tool, the
shared Today, the Scorecard, Rocks and Tasks on these three ministries' pages — "The school tool" below still holds for YDC and
GP Education.)
- **Sry Noi, LTN and Ponlork School** (`isSrqMinistry_` on the page, `SRQ_MINS` = `WHOS_SKIP` in api.js) have three tabs and
  nothing else (`mmTabsFor_` → `srqTabs_`, not `mmSimple_`): **📊 Dashboard** (`srqdash`: a year at a time `[data-srqdy]`; the
  year — students on average with boys and girls, schools running, salvations, healings, staff and volunteers on average, over
  the quarters entered; the four quarters side by side `[data-srqq]`; each school quarter by quarter with its average
  `[data-srqschool]`; by age group, boys and girls, for the year or a quarter `[data-srqageq]`, `[data-srqage]`) · **✏️ Enter a
  quarter** (`srqin`: year `[data-srqy]` and quarter `[data-srqqin]` chips; each school ticked when it ran `[data-srqrun]`, a box
  for boys and girls in each age group `[data-srqn="school|age|0|1"]`, totals painted as you type without a redraw (`srqPaint_`,
  `#srqTotal`); staff, volunteers, salvations, healings `[data-srqf]`; a note; `#srqSave`, `#srqClear`; **Copy last quarter's
  students** `#srqCopy`) · **🏫 Schools & ages** (`srqset`: schools with a place, "not running any more"; the age groups —
  renamed, added, moved, taken off, `#srqAEdit` … `#srqASave`). With no schools yet the first two say "First, your schools".
- **Calendar quarters** (Jan–Mar …), `SRQ_FROM` 2024 to the quarter after this one; past years can be entered.
- **Store** `srq:<campus>` = {mins: {'Dept|Ministry': {schools: [{id, name, place, off}], ages: [{id, label}], q: {'YYYY-Qn':
  {schools: {schoolId: {a: {ageId: [boys, girls]}}}, staff, vols, salv, heal, note, by, byName, at}}}}}, `mutateKey_`.
  `srqGet(user, pin, dept, ministry)` / `srqSave(…, kind: quarter | school | ages, x)`. The age groups start as
  `SRQ_AGES_DEFAULT` (Under 6 · 6–11 · 12–14 · 15–18 · 19 and over, shown through `t()` so the defaults read in Khmer); one with
  numbers in it, or a school with numbers, can't be taken off (`in_use`). Numbers are whole, 0–5000; others are left out.
- **Who**: writing — `canLogFor_` that ministry (its people, its leader, the Community Service director, admins, the Finances
  leader); reading — those and Campus Leadership of the campus (for the annual report). They are `numbersExempt_` (no numbers
  people, no "numbers due"). Their old weekly numbers and school-tool data stay saved and are no longer shown on their page.
- **Simpler for the LTN leaders** (Dec 2026, Andrew, after a check-in with Kim Yan: "making things quarterly … salvations, healings …
  volunteers and staff per quarter … all the schools and the slum ministry … kids enrolled, age groups, gender … they have all the data …
  export it … 2026 quarter 1, 2, 3 and 4 … and 2027"): a school (or a place they serve, e.g. a village children's ministry) also keeps who
  leads it (`lead`) and its classes and levels (`classes`, `#srqSLead` / `#srqSClasses`); each school's quarter has its own teachers & staff
  and volunteers (`schools[id].staff` / `.vols`, `[data-srqst="id|staff|vols"]`), added to the quarter's whole-ministry staff and volunteers
  (`srqSum_`; the boxes say "(whole ministry)" and "count each person once"); the note is "What happened this quarter" and the dashboard lists
  them (`#srqNotes`). **📥 Bring in from a spreadsheet** (`data-srqimp` on the dashboard, Enter a quarter and the first-time card;
  `srqImpHtml_` / `bindSrqImp_` / `srqImpPlan_`, `#srqImp`): paste rows (tab, comma or semicolon) with the headings Year · Quarter · School ·
  Age group · Boys · Girls (· Teachers · Volunteers · Salvations · Healings · What happened, `SRQ_COLS`, any order); **Check it** shows each
  quarter (`[data-srqimpq]`, "replaces what is there"), new schools and age groups, rows to look at; **Bring in n quarters** →
  `srqSave(…, 'import', {quarters: [{y, q, schools: [{name, a: {ageLabel: [b, g]}, staff, vols}], staff, vols, salv, heal, note}]})` — one write:
  schools and age groups matched by name (any case), the missing ones added, each quarter replaced (`imported: true`); a quarter not yet
  allowed refuses the whole lot (`bad_quarter`), past 10 age groups `too_many_ages`, ≤40 quarters. ⬇ Download a template (their schools ×
  age groups) and ⬇ Download {year} as a spreadsheet (`srqCsvOut_`, the same columns, so it goes back in). Khmer §238.
- **🗓️ Weekly schedule** (Dec 2026, Andrew: "for each of the school locations what days and times they run, along with like the Friday
  Christian values or like church service … a schedule for us to see … linked into our outreach ministry for the teams"): a fourth tab,
  `srqweek` (`srqWeekHtml_` / `bindSrqWeek_`, `#srqWeek`): the week Monday to Sunday (`[data-srqday]`, `[data-srqslot]`), the teams
  coming in four weeks (`orComingHtml_`), and each school's times (`[data-srqtrow]`, `[data-srqtedit]` → `#srqTForm`: day chips
  `[data-srqtd]`, `[data-srqtt="i|from|to"]`, what it is `[data-srqtw]` with suggestions, ✕ `[data-srqtx]`, `#srqTAdd`, `#srqTSave`).
  Kept as `times` on the school (`srqSave 'school'`, `srqTimes_`: a day, an end after the start, ≤14; not sent → kept).
  **Outreach Teams' directory reads them** (`orMinsLinked_` in api.js, in `outreachBoard`, `orSyncAll_`, `orGlance_`; `srq:<campus>` in
  BOOT_KEYS): each running school is one of that ministry's schools or places, `srq` set, with its place and its times as slots (`what`
  shown in brackets, `orSlotTxt_`), so the visit picker plans round them. A school Outreach Teams had typed in with the same name keeps
  its id (visits booked to it keep it) and takes the ministry's times; others stay. Worked out on read — nothing written to
  `outreach:<campus>`; in the directory's Edit those schools are read only (`[data-ordsrq]`) and never saved back. Khmer §243.
- **Classes and levels, one school a screen** (Dec 2026, Andrew: "make entering the information better for the LTN … the classes and
  levels"; he chose counting by class). A school keeps `cls` = [{id, name, age (one of the book's age groups — the first when it
  isn't one), teacher}] (≤20, `srqCls_`; Schools & ages → the school's form, `#srqClsEd`: `[data-srqcn]` / `[data-srqca]` /
  `[data-srqct]`, ▲▼ `[data-srqcmv]`, ✕ `[data-srqcx]`, `#srqCAdd`, **Preschool + levels 1 to n** `#srqCLevels`; typing kept in
  `st.edit`; not sent → kept; a class with numbers in a quarter can't go — `in_use` + `classes`). A quarter's school row then holds
  `c` = {classId: [boys, girls]} and the server works its `a` (age groups) out from the classes (`srqCleanQ_`), so the dashboard,
  CSV and import still read age groups; with no class typed, `a` as typed is kept. Entering a quarter is one school a screen
  (`srqSteps_`, `#srqSteps`, `[data-srqstep]` / `[data-srqsid]`, `#srqPrev` / `#srqNext`, `st.step`) then 🙌 Team & fruit; Save on
  every screen. A school with classes shows a row a class (`[data-srqcrow]`, `[data-srqc="sid|cid|0|1"]`); a quarter saved by age
  before says so (`#srqOldAge`, `[data-srqbycls]` → count by class); one with no classes points to adding them (`[data-srqclsgo]`).
  Dashboard: 📚 By class (`#srqClsDash`, `[data-srqclssch]`, `[data-srqclsline]`), for the same quarter chip as the age groups. Khmer §244.
- **A Class column in the import** (Dec 2026, Andrew sent LTN's student list to bring in): "Bring in from a spreadsheet" reads an optional
  Class column (and Village as the school). Each class named is added to its school by name (`added.classes`; its age group is the one
  most of its rows are in, `cage`; "Kim - L1" gives the teacher Kim; ≤20 a school, else `too_many_classes`), and the quarter keeps the
  class counts (`c`) beside the age groups. **A quarter's age groups are kept as given whenever they add up to the classes' boys and
  girls** (a list counted child by child), else worked out from each class's age group (`srqCleanQ_`). Real student lists never go in
  the repo — the app only ever holds counts.
- tests/test-srq.mjs (server), tests/test-srq-ui.mjs. Khmer §186. sw.js SHELL v45.

## YDC's classroom tracking (end of teams/24-school.js; api.js schoolUnits / schoolGrade, Dec 2026, Andrew)
"Can you look through this file and see how you can add this into the YDC my ministry?" — YDC's own Lovable app (the code only, no
records). **Live for everyone since 18 Dec 2026** (Andrew: "the YDC classroom tracking … let's put that into live"; it was beta part
`ydcgrades` — `ydTrackOn_()` is now just "this is YDC"). Built into the school tool, not copied:
- **Levels 1–12**: a class may be a level (`level` on the class, `SCH_LEVELS`, the class form's `#scf_level`); Students filters by level
  (`#ydLevels`, `[data-ydlevel]`, `S.schLevelF`).
- **The roll**: tap cycles here → absent → excused → late (`YD_MARK_NEXT`; mark `'e'`, counted as attended, as their app did); under the
  faces each student's homework and quiz for the day out of 10 (`#ydDay`, `[data-ydhw]` / `[data-ydqz]`, `R.hw` / `R.qz`), saved with the
  roll — `schoolRoll(…, marks, hw, qz)` keeps them as `hw` / `qz` on the roll (`schDayScores_`); a roll saved without them (an older
  phone, the offline queue's older items) keeps what was there.
- **📈 Grades** (top tab `scgrade`, in `MM_TOP_X`; `ydGradesHtml_`, `S.yd`): class chips, then Week (`#ydWeekTbl`: days here, quizzes of
  3 and homeworks of 2, `YD_WEEK`) · Month (`#ydMonthTbl`) · Quarter (`#ydQuarterTbl`, calendar quarters, `#ydQuarter`) as attendance /
  homework / quiz percentages (`ydTrack_`) · Unit tests (`#ydUnitsTbl`, four a quarter out of 50, `[data-ydunit="sid|i"]`, `#ydUnitsSave` →
  `schoolUnits(user, pin, scope, 'YYYY-Qn', classId, {sid: [u1..u4]})`, doc `units`) · Report cards (`#ydReportTbl`, a row a student
  `[data-ydgrade]` → `#ydGradeCard` + `#ydGradeForm`: listening & grammar /100, reading & writing /100, speaking /30, final /50, and own
  attendance /30, homework /10, quiz /10 if wanted, a comment → `schoolGrade(…, 'YYYY-Qn', sid, rec | null)`, doc `grades`).
  `ydGrade_`: what was typed, else attendance from the roll, homework and quiz from the day scores, the final from the unit tests'
  average; weighted (`YD_W`) quiz / homework / attendance 10% each, listening & grammar and reading & writing 20% each, speaking 10%,
  final 20% — 90 A, 80 B, 70 C, 60 D (a pass), else F. Print the class or one card (`#ydPrintAll`, `#ydPrintOne`, `body.schPrintOn`).
- Their records (Lovable → Database → Export data) can be brought in later; never commit them. Words inline {en, km} (`YD_TX`).
- tests/test-school.mjs, test-school-ui.mjs (`YD_SHOTS=<folder>`).

## YDC like its own app: students, the level test, bringing in the old app (end of teams/24-school.js, Dec 2026, Andrew)
"Make the YDC section in the beta like how it was set up in the zip … a data base for students where each student will have a profile with
their face and their name … an online testing … what level English they are in … we only run 2 levels" — and "transfer the data like the
students and their information and the attendance and grade". Live with the rest since 18 Dec 2026.
- **Tabs, by what is used most** (`schTabs_` while `ydTrackOn_()`; Dec 2026, Andrew: "condense those tabs … the dashboard first … the
  finances … last"): **Dashboard · Class · Grades · Students · Our tools** (`mmTopX_` for YDC beta = sctoday, scstu — and no `yfin`); Our
  tools holds Level test (`scplace`), Tests, Payments and Finance last. The Dashboard opens with `ydHomeHtml_` (`#ydHome`): today's
  classes, each a tap straight into its roll (`[data-ydgoroll]` → `S.schRoll`, `S.mmTab='sctoday'`); quick jobs (`#ydJobs`: grades, the
  level test with how many wait, ＋ a student `#ydHomeAdd`, payments, set up); a getting-started list for the leader with no classes or
  students (`#ydStart`, `[data-ydstart="setup|import"]`); this month's attendance / homework / quiz (`#ydMonth`) and students by level
  (`#ydByLevel`). The roll has four numbered steps (`#ydRollSteps`), a class chip ✓ once today's roll is in. **The level test's link shows
  at once** once made (`#ydtLink`: the address, Copy, Share, Telegram `#ydtTg`, a QR `#ydtQr`); before, one button makes it
  (`#ydtLinkOpen`).
- **Each student's own level** (`level` on the student, else their class's — `ydStuLevel_`), `phone`, `age` (the student form; picking a level
  picks that level's class). Students has level chips (the levels we run first) and no class chips. A profile adds `#ydStuTop` (level, age, phone),
  `#ydStuQ` (this quarter's attendance, homework, quiz, unit tests, grade, the level test that placed them, Open the report card
  `[data-ydopencard]`) and `#ydStuDays` (last days in class). `test` and `src` on a student are set only by the server.
- **The levels we run** (`settings.runLevels`, `[data-ydtrun]` on the Level test tab, leader only): [] reads 5 and 9 (`ydRun_`), as the old app
  filtered its pages.
- **The level test** (`ydtHtml_`, `S.ydt`): written in the app or pasted (`ydtParse_`: "Part: …", "1. …", "a) …", `*` before or after the right
  answer, "Answer: b", "[5]" points; a question with no answers is written and the teacher marks it), scores for each level (`bands`, ≥ min → that
  level; "Spread over the levels we run"), "Show the student their level". Taken from a link anyone can open — **public/ydctest.html?t=<token>**
  (English with Khmer under it; `&here=1` = on a teacher's phone, "Next student"; a half-done test kept on the phone) — or "Start the test on
  this phone". A result shows each answer right or wrong, the written ones to mark, "Qualifies for Level 7 → Level 5 class" (`ydPlaceLevel_`: the
  highest level we run they qualify for), then **Add as a new student** or put it on one we have (`ydcTestPlace`).
- **Server** (api.js "YDC's English level test"): blob `ydcTest:<school key>` = {test, link {token}, results, ips}; `ydcTestLinks` = {token: key}.
  `ydcTestGet` / `ydcTestMark` / `ydcTestDelete` / `ydcTestPlace` (`schoolGate_`), `ydcTestSave` and a new link (`ydcTestLink(…, true)`) the
  leader only (`not_setup`); public `ydcTestOpen(token)` (questions without the right answers) and `ydcTestSubmit(token, who, answers, website)`
  (scored here; a hidden box catches robots; 25 a day from one address, 300 open results; `show` sends back the level). Nothing of it reaches
  a boot, the roster or getData.
- **Bringing in the old app** (Set up → `#ydImport`, leader only): the files Lovable exports (More → Database → Manage → Settings → Export data:
  its CSVs, or their zip — read with the browser's own deflate, `ydUnzip_`; or JSON) are read on the phone (`ydCsv_`, `ydiKind_` by file name or
  headers, `ydiMap_`), shown first, then `schoolImport(user, pin, scope, {year, students, daily, units, grades, payments})`: students by their old
  id (`src`), each in a class for their level (made when there is none); Present/Absent/Tardy/Excused/Nurse → p/a/l/e/e with homework and quiz
  into the roll; unit tests and grades (percent back into points) into the quarters of the year picked (the old app's quarters had no year);
  payments by their old id. Nothing here is written over; bringing the same files in again adds nothing twice. Monthly / quarter / expense
  tables are worked out again here, so they are skipped. Photos aren't in the export. **The records never go in the repo** — tests use made-up rows.
  The roll is now kept `SCHOOL_ROLL_KEEP` 1500 days.
- tests/test-school.mjs, test-school-ui.mjs (`YD_SHOTS=<folder>`). Words inline {en, km} (`YD_TX`). sw.js `GP_MOVE_PAGES` has ydctest.html.

## The Cafe's year report from the till (Dec 2026, Andrew)
"Here's the report for our cafe from this year … add this into the metrics for the cafe … good for our annual report." Cafe → Dashboard → Year
has the till's report for that year (`cafeYrRepHtml_` / `bindCafeTill_`, `#cafeTill`, `#ctOpen` → `#ctFrom` / `#ctTo` / `#ctCups` / `#ctProfit` /
`[data-ctk]` kinds — Ice, Hot, Blended to start — / `#ctNote`, `#ctSave`, `#ctDel`): its dates, cups sold, total profit and the cups of each kind
with its share. Server `cafeYearReport(user, pin, year, rec | null)` (the cafe team; a year up to this one) → `cafe:<campus>.yearReports[year]`
= {from, to, cups, profit, kinds, note, by, byName, at}, sent with the Cafe's settings. **Never added into the weekly entries** (nothing counts
twice); it is the year's figure for the recap, beside the weeks the app counted. The figures are typed in the app, never committed.
tests/test-ministry-tools.mjs, test-ministry-tools-ui.mjs. Khmer §277.
- **The bank report beside it** (Dec 2026, Andrew sent the Cafe's ABA report): the same card ("The year's reports for {year}") has 🏦 The bank
  report — started the year with (ABA), spent from ABA, spent in cash, left in ABA, cash on hand (`[data-ctb]`, `CAFE_BANK_C`; the server's
  `CAFE_BANK_KEYS`), kept as `bank` on the year's report (only the boxes filled in; a report may be the bank alone). Shown as Started with ·
  Spent · Left over (`cafeBankHtml_`, `[data-ctbank]`) — money left over, never income. Our year's Cafe story says what it spent and what was
  left over. The figures are typed in the app, never committed. Khmer §287.

## Intercession on My Ministry — Wednesdays and the fast (teams/25-intercession.js, Nov 2026, Uriah)
"For intercession, we only do it once a week, every Wednesday … but it would be great for them to also plan like a
January 21-day fast and prayer as well." Youth Education › Intercession, both campuses. Tabs **Wednesdays · 21-day fast ·
Requests · Dashboard** (`ICP_TABS` icwed / icfast / icreq / icdash, in `MM_SHELL_KEYS`, `mmTabsFor_` via `isIcpMinistry_`)
then Numbers · Tasks · OKRs. One `getIntercession` load per open (`S.icp`).
- **Wednesdays** (`icpWedsHtml_`): "How was Wednesday …?" (`#icpAskHeld`) while the last one isn't recorded, the next 8
  Wednesdays (Cambodia's calendar), earlier ones folded (`#icpPast`). A plan (`icpWedFormHtml_`, `#icpForm`, draft in
  `S.icpDraft`, kept across redraws by `icpKeep_`): who leads (the people picker, key `icpl`, or a typed guest name), focus,
  scripture **reference only**, worship team (a plain line — **the hook for the Worship tool**, being built separately),
  the campus's ministries prayed for (`[data-icpmin]`), other needs, notes; "Copy the plan from {date}" (`#icpCopyLast`).
  Once the day has come: held yes / no (`[data-icpheld]`), how many came, hours, answered-prayer testimonies.
- **Prayer needs**: any staff member sends one for a Wednesday (the next by default) from **Wednesday intercession**
  (`S.view='icp'`, `icpPageHtml_`: the next Wednesday read-only, the send form, "Needs I sent", the fast) — reached from
  ☰ → Prayer (`#prToIcp`) and search (`intercession`); it points back to Prayer for requests meant for everyone. A need:
  text, ministry, private to the team or not. The team marks it prayed / answered (with a line) on Requests. Others see
  shared needs without the sender's name, and their own.
- **The fast** (`icpFastTabHtml_`, `fastFormHtml_`): title, first day, 7–40 days, theme, each day's focus + reference + note —
  **📋 Fill in our 21 themes** (`ICP_FAST_TPL`: our own wording, English and Khmer side by side, references only) — and
  prayer gatherings (day, time, place, leader; held + hours once the day has come; "One every day"). Staff see it while it
  runs or starts within 45 days (`fastCurrent_`): **☰ item** with the fast's title (`fast`), **search**, the **bell**
  (`fastNotifItems_`: an invitation from 14 days before; for those who joined, the day's focus until they tick it;
  `[data-gofast]`, `bindGoFast_`, so the slide-down presses it), and the daily phone reminder (`fastDay` in `PUSH_TEXT`,
  with `p.daily`). Joining picks a kind (`FAST_KINDS`: full, partial / Daniel, one meal a day, media, other — no medical
  advice; one line says anyone with a health condition, pregnant or nursing should choose a partial fast or ask a
  doctor), then the days are ticked (`.fastDay`, not ahead of today). **Who fasts and how is private**: the team gets
  counts only (joined, prayed today, days ticked) — tests/test-intercession.mjs checks no id, name or kind leaves.
- **Server** (api.js "Intercession"): `icp:<campus>` = {weds: {date: plan}, needs}; `fast:<campus>` = {fasts (8 kept)};
  `fastJoin:<campus>` = {fastId: {staffId: {kind, ticks}}} — apart, so the plan is read without the people. All written
  with `mutateKey_`. Handlers `getIntercession`, `intercessionSaveWed(date, rec|null)`, `intercessionNeedSend`,
  `intercessionNeedMark(id, open|prayed|answered, answer)`, `intercessionNeedDelete` (sender or team), `fastSave`,
  `fastDelete` (joins go too), `fastJoin(fastId, kind|'')`, `fastTick(fastId, day, done)`. Rights: writing plans, needs'
  status and the fast — `canIcp_` = `canLogFor_` Youth Education|Intercession (members incl. old Community Service rows,
  leaders, the Youth Education director, admins); reading, sending, joining — any active staff on the campus; applicants
  never. Ten needs a person a day. The boot carries `fast` (`fastGlance_`, two reads only) → `S.fast`; no new call on open.
- **The numbers count themselves** (`icpSyncDates_` after every change, `toolSync_` tag `tool:intercession`, per the week
  and week year of each date): Prayer Meetings Held (Wednesdays held + fast gatherings held), Prayer Hours Covered (their
  hours), Ministries Covered in Prayer (distinct: the held Wednesday's ministries and its needs prayed for / answered),
  Answered-Prayer Testimonies. **Never over a typed row** (a metric with a row not by the tool is left out of that week).
  `ICP_AUTO_METRICS` (taxonomy.js, `autoMetricsFor`) = `ICP_METRICS` (api.js) — test-checked; so Numbers asks only for
  **Director Weekly Score (1-10)**, which stays typed (not `numbersExempt_`; `numbersStatus_` ignores `tool:intercession`
  rows, so the reminders wait on the score). `isDtsMinistry_` now names GPDTS itself (autoMetricsFor is no longer GPDTS's
  alone). Dashboard (`dash` on the answer): Wednesdays held, average attendance, hours, ministries, testimonies, needs
  answered, each fast's counts, the testimonies.
- tests/test-intercession.mjs (server), tests/test-intercession-ui.mjs. Khmer: docs/khmer-needed.md §138. sw.js SHELL v30.

## Signing in to the GP app with Google; every new account approved (Nov 2026, Andrew)
- **Continue with Google** (`07-health-leave.js`: `_ggl`, `gglBtnHtml_`, `gglGo_`, `gglCred_` — the portal's
  own button and Google's OAuth token client, loaded on the first tap; on when `GP_GOOGLE_CLIENT_ID` is set,
  which the boot carries as `googleId` and the login screen asks `portalAuthConfig` for).
  `staffLoginGoogle(token)` finds the profile by its linked Google account (`google.sub`), else by email
  (`staffByEmail_`), and answers like `staffLogin` plus a device token, kept as the "pin" (`credOk_` checks
  tokens) — `new` (sign up), `pending`, `applicant`. **Sign up with Google** (`staffRegister {googleToken}`):
  name and email from Google, a username made from the email, no PIN. The login box takes **username or
  email** and **PIN or password** (`staffLogin` maps an email to its username and answers `user`).
- **Moving everyone off PINs** (Andrew: "sign in with their username and PIN, then the step of sign in with
  Google … from now on sign in using the Gmail"): signed in with a PIN and no Google linked, the app opens on
  `gglStepHtml_` (`#gglStep`, `gglStepWanted_`) — Connect my Google account (`staffLinkGoogle`, made while
  signed in so the Google account is tied to THAT profile by its id, whatever its Gmail; one Google
  account → one profile) or Log out; **no "Not now"** (Andrew: "let's just have everyone sign in using
  Google") — nothing else opens until it is connected. With Google on, the sign-in screen is Continue with
  Google alone; the username + PIN boxes are behind "First time with Google? Sign in once…"
  (`#showPinLogin`, `S.pinLogin`). Profile & settings → **How you sign in** (`#signInCard`,
  `signIn`/`google` on the boot's staff card); Change PIN is hidden for password accounts.
- **The portal too** (Andrew: "for those accessing the portal, they can just log in using their Gmail"):
  `portalLoginGoogle` signs staff with portal access onto the staff side (their linked Google account,
  else their email); staff without it are sent to the GP app.
- **The wall between applicants and staff** (Andrew: "make sure those who applied through the portal
  cannot access any of what the staff and admin can access"): `verifyStaff_` refuses an applicant unless a
  handler asks for them by name (ten do, each reading only their own record or the applicant pages).
  tests/test-applicant-walls.mjs calls every handler in HANDLERS with an applicant's sign-in and fails if
  one outside its APPLICANT_OK list opens, or any answer carries someone else's details — a new handler
  is covered without editing the test.
- **When it doesn't go smoothly (Nov 2026, Andrew: "a few people having trouble logging into the app with the
  Google account … make it smoother and easier")** (07-health-leave.js; tests/test-google-signin.mjs,
  test-google-signin-ui.mjs):
  - **No profile for that Google account** (`staffLoginGoogle` → `new`, usually another Gmail than the profile's):
    no longer straight into sign-up (that made duplicate accounts waiting on an admin) but a choice
    (`gglNewHtml_`, `S.gglNew`, `#gglNew`): **Yes — connect this Google account to my profile** (`#gglHaveProfile`
    → the PIN form with `#gglJoin`; after `staffLogin` the held token goes straight to `staffLinkGoogle` — no
    connect step, no second trip to Google), **Use a different Google account** (`#gglOtherAccount`), **I'm new**
    (`#gglImNew`, the old sign-up with Google), and what to do with a forgotten PIN.
  - **One Gmail however it's written** (`emailKey_`, `staffByEmail_`): case and spaces, and for gmail.com /
    googlemail.com the dots and a +tag — the exact spelling first. Used by Google sign-in and an email typed in
    the username box.
  - **Never stuck on "Opening Google…"**: a window that can't open (`gglPopupErr_`, `popup_failed_to_open`) or
    nothing after 20 s puts the button back and opens the help box (`gglHelpHtml_`, `#gglHelp`, `S.gglHelp`):
    try again, allow pop-ups, the right Google account, an iPhone Home Screen app → Safari; **Use my username and
    PIN** on the sign-in screen (`#gglUsePin`), and on the connect step — only after a failure — **Continue for now**
    (`#gglSkip`, `gp-ggl-skip` = today: asked again tomorrow; Andrew had removed "Not now", this is only for a
    phone Google won't open on).
  - **Inside another app's browser** (`gglInApp_`: Messenger / Facebook, Instagram, LINE, WeChat, Telegram, an
    Android web view, an iOS web view that isn't a Home Screen app) Google refuses to sign in, so the box says so
    up front with **Open in Chrome** on Android (`#gglOpenChrome`, an `intent://` link) and **Copy the link**.
  - **Google's page and back** (`gglRedirectGo_` / `gglRedirectTake_` / `gglRedirectFinish_`): the implicit flow
    to `https://<site>/teams.html` with a random `state` kept in `gp-ggl-redirect` (15 minutes, one use); the
    token is taken out of the address before boot. Used by an iPhone Home Screen app (`gglIosStandalone_`, where
    the pop-up often never comes back) and as "Try another way" in the help box — **only when the site turns it
    on**: `GP_GOOGLE_REDIRECT=on` in Netlify (`googleRedirect_` → `portalAuthConfig.redirect` and the boot's
    `googleRedirect`), after adding `https://impact.gonpreah.org/teams.html` to the OAuth client's **Authorized
    redirect URIs** in Google Cloud — without that Google would show its error page.
- **Getting back in without email** (Nov 2026, Uriah: "I can't see the full email in the account on my admin dashboard
  … I don't want people getting logged out and stuck"). The app sends no email, so recovery goes through an admin:
  - Admin → a person shows the whole email on its own wrapping line with Copy (`#admEmail`, `[data-admincopy]`,
    `gpCopyText_`) and how they sign in (`#admSignIn`); Edit profile has an **Email** box (`#adm_email` →
    `adminUpdateStaff {email}`) — the email Continue with Google finds a profile by.
  - **Sign-in link** (`[data-adminsignlink]` → `adminSignInLink(user, pin, staffId)`, admins only; not for applicants
    or archived people): `teams.html?signin=<48 hex>` to copy or share (`#admSignLinkUrl`, `S.adminSignLink`). Kept only
    as a hash (`signInLink {hash, salt, exp, by, at}` on the staff record; `adminStaffOut_` sends just `{exp}`), good
    for `SIGNIN_LINK_HOURS` (72), one use, a new one replaces the old. The page takes it out of the address before boot
    (`signLinkTake_` / `signLinkUse_`, 07-health-leave.js) → `staffUseSignInLink(token)` (public): signs them in with a
    device token, lifts the lockout, then the connect-Google step shows with **Not now** (`S.linkSignIn`,
    `#gglStepLater`). `expired` / `pending` / anything else is said on the sign-in screen, which now ends with
    "Can't get in? Message an admin…" (`#loginStuck`).
  - **A PIN reset now works on a password account**: `credOk_` checks only the password when there is one, so
    `adminResetPin` drops `secretHash` / `secretSalt` (the admin is replacing a forgotten password).
  - tests/test-signin-link.mjs (server), tests/test-signin-link-ui.mjs. Khmer: docs/khmer-needed.md §119.
- **Who isn't on Google yet** (Nov 2026, Andrew): Admin → Accounts has an "Everyone · n / Not on Google yet · n"
  chip row under the campus chips (`#adminGglRow`, `[data-adminggl]`, `S.adminGgl`): the active, unarchived accounts
  with no Google account connected (`adminStaffOut_` carries `google` — true once `google.sub` is set — and
  `signIn`, never the Google id), each row tagged 🔑 PIN only. tests/test-admin-select.mjs, test-google-signin.mjs.
- **Making an account is Google and a name; the rest comes after the admin's yes** (Nov 2026, Andrew: "make it simple,
  just … your Gmail and … your name. And then once … it's been approved by the admin, then it'll go over the steps …
  what ministry are you in and what kind of campus staff are you and did you fill out your staff contract"):
  - `registerHtml` (07-health-leave.js) is **Sign up with Google** (`#googleSignup` → `gglGo_('signup')`; a Google
    account with no profile goes straight to the name, `#regGoogle` + `#r_name`, not the "do you already have one?"
    choice) — or, with Google off or "No Google account?" (`#regPinWay`, `S.regPin`), name, email, username and PIN.
    Nothing else is asked; an invite link's campus / department / ministry ride along unseen. Then a thank-you
    (`regDoneHtml_`, `#regDone`, `S.regDone`).
  - `staffRegister` marks every new account `setupTodo` and `awaiting` (and drops a campus that isn't one); `selfStaff_`
    carries `setupTodo` on their own card only. Admin → Approvals shows the email and, until they answer, "They choose
    their campus and ministry once you say yes".
  - **Signed in at once, locked until approved** (Andrew, the same day: "it will log them into the app … you put in all
    the information … but you still can't access the other parts of the app until the admin approves"):
    `staffRegister`, `staffLoginGoogle` and `staffLogin` answer an `awaiting` account with a session (`awaitingOut_`); only
    `getMyBoot` / `getTasksBoot` (`awaitingBoot_`: their card, the public roster for the mentor pick, nothing else),
    `updateProfile` (no mentor push while waiting) take it, through `verifyAwaiting_` — every other handler still refuses
    an inactive account. `adminSetActive(…, true)` deletes `awaiting`, so an account switched off later has no way in.
    The page (`applyBoot` → `S.awaiting`): the steps, then the waiting page (`awaitingHtml_`, `#awaiting`: thank you,
    their answers, `#awaitEdit` Change my answers, `#awaitCheck` Check again → a fresh boot, `#awaitOut`); no bar, menu,
    bell, slide-downs or points. The tasks app says to open the main app.
  - **Set up my profile** (`teams/22-setup.js`, `setupWanted_` / `setupHtml_` / `bindSetup_`, `#setup[data-sustep]`):
    right after sign-up (and for any account with `setupTodo`), in place of the app (no bottom bar, header only the language) — a welcome, then
    `SU_STEPS` one a screen with a bar and Back: campus (`[data-sucampus]`, a tap goes on), department + ministry + role
    (`#su_dept`, `#su_ministry`, `#su_role`; Campus Leadership still waits for an admin), kind of staff
    (`[data-sukind]`), home country (`#su_country`), mentor (`#su_mentor`, this campus first, "choose later"), and the
    staff contract — "Have you signed it with HR?" (`[data-sucontract]`; Not yet → tell HR, who fill it out with you)
    with the Child Protection Agreement and papers pointed to My contract. Nothing is saved until **Finish**: one
    `updateProfile` with `setupDone` (which deletes `setupTodo`); while waiting, the waiting page; else "You're all set!" with Add a photo / Sign my
    papers / Go to My Home (`[data-sudone]` → `afterLogin()`, a fresh boot on their campus). The tasks app says to
    finish in the main app (`setupTaHtml_`). tests/test-signup-setup-ui.mjs. Khmer: docs/khmer-needed.md §123.
- **The sign-up in four parts, the access code, Getting set up and the tour** (Dec 2026, Andrew: "more interactive like
  filling out a jotform form … next button and at the end, either wait until approved by admin, or enter a code … then … signing
  staff contract, and other legal docs, and give a small tutorial … skip tutorial … interactive"):
  - **The steps** (22-setup.js): `SU_STEPS` hello · name · birthday · country · campus · ministry · kind · mentor · papers, in
    `SU_PARTS` About you · Where you serve · Your mentor · Papers (`#suParts`, `[data-supart]` on / done, "Question n of 8"); each
    screen slides in (`#suCard.suIn` / `.suBackIn`), Enter is Next on a typed answer; the birthday can be skipped. Finish sends
    `name` and `birthday` with the rest. `birthday` (YYYY-MM-DD, `cleanBirthday_`) is on the person's own card and the admin's
    only, never the roster.
  - **The access code**: set in the app by an admin — Admin → Add people → "Access code for new sign-ups" (`#jcCard`,
    `adminJoinCode(user, pin, {} | {code} | {off:true})`) — never in the repository. Blob `joinCode` = {on, hash, salt, at, by,
    byName, uses}: only a salted hash, any case and outer spaces ignored (`joinNorm_`). While it is on, the waiting boot carries
    `joinCode: true` and the waiting page has "Have an access code?" (`#awaitCode`, `#awaitCodeIn`, `#awaitCodeGo`) →
    `staffJoinCode(user, pin, code)`: a waiting account (`verifyAwaiting_`) with the right code is let in as an admin's yes would
    (`joinedBy {code}`); wrong guesses count on the caller's own counter (`codeOk_`).
  - **Getting set up** (42-tour.js, `onboardWanted_` / `onboardHtml_`, `#onboard`): every new account has `onboardTodo` (staffRegister,
    adminAddStaff) until `onboardDone`; once set up and let in, the app opens here — a photo, the papers to sign (`S.required`), the
    staff contract with HR, then **Show me around** (`#obTour`) or **Skip the tour** (`#obSkip`). A row opens its page for the visit
    (`S.obAway`); the page comes back on the next open until the tour is taken or skipped.
  - **The tour** (`tourSteps_(page)`, `tourAfterRender_` after every render): a spotlight (`#tourRoot`, four `.tourCover`s round the
    lit thing, `.tourRing`) and a bubble (`#tourBubble`: n of m, Back, Next, **Skip the tour** `#tourSkip`, Esc). A "tap it" step
    (`#tourTapHint`) leaves only the lit thing tappable and it really opens the page, whose own tour picks up: My Home → My
    Ministry → Team → Health → Profile. On this phone: `gp-tour-on`, `gp-tour-seen`; steps whose thing isn't on the page are left
    out. Profile & settings → **Show me around** (`#tourAgain`) starts it again. It never starts on its own for anyone else.
  - tests/test-signup-setup-ui.mjs, test-admin-add-ui.mjs. Khmer §192.
- **Every new account waits for an admin** (Andrew: "admin will receive an approval whether they accept
  them or deny them"): `staffRegister` makes every sign-up pending (it used to be Campus Leadership only),
  pushes each admin at once (`pushNow_` 'signup' → `teams.html?view=approvals`), and Admin → Approvals has
  **Approve** and **Decline** (`[data-admindecline]` → `adminDeleteStaff`). Add to the GP app from an
  accepted application is HR's yes and does not wait.

## Campus Leadership: the department pulse, the Director's quarter, staff debt from Finance
- *(Nov 2026: the pulse's "OKR progress" tile is **Rocks** — on track / all, `rkPulse_`.)*
- **Department pulse** (`pulseCardHtml_` ← `getDeptPulse`): a department leader's own
  page leads with six figures and nothing to type — numbers in on time (numbers
  people), staff and who is away this week (approved/noted leave; names and dates,
  never reasons), the department's health score (see the exception under "Who sees
  what"), 1-on-1s accepted this month, OKR progress this quarter (client, `baseR`), and
  staff debt — with the ministries' done / not done list under it. The Campus
  Director gets one per department (lists folded). Their weekly typed numbers stay off.
- **The Campus Director's quarterly check-in is gone** (Oct 2026, Uriah: "Please remove q4
  check in. Not necessary"). It asked for Base Vision, Communications, Partner
  Relationships (1–10) and Base Plants in Planning once a quarter on the Board tab.
  Scores already saved stay in `entries`; Base Plants in Planning still counts itself
  from the plants list.
- **Staff debt from the Finance office** (`staffDebtCardHtml_`, `getStaffDebt` /
  `saveStaffDebt`): monthly, one box per department, on the Finances ministry page (its
  "The numbers" tab; since Oct 2026 an uploaded A/R ageing report fills it — see Finances),
  for Finances members/leaders and admins only (`canEnterStaffDebt_` — not the Skills
  Training overseer). Stored as it always was — `Staff Debt ($)` on each department's
  Campus Leadership row, with `by` — so everything reading it still does. Funds
  Raised is left alone (Uriah: don't worry about it).

## Finances: the finance tool (Nov 2026) — replaces Reports / Dashboard / The numbers
The Finances office designed it as a demo (docs/drafts/finance-redesign.html, published as an artifact) and
asked for it on My Ministry. **How every part fits together is docs/drafts/finance-how-it-works.md — read it
before changing a rule, and change it in the same commit.**
- **public/finance.html is built, never edited**: `node scripts/build-finance-page.mjs` writes it from the draft
  with `window.GP_FIN_APP=true`, which makes the same code load from and save to the server, drop the sample
  numbers / names and the draft bar, use Impact's own fonts and pdf.js, and today on Cambodia's clock.
  tests/test-fin2-page.mjs fails while it is out of date. The demo keeps working as it was (its data in the
  browser) and has **📤 Copy my entries for Impact**; Input in Impact has **📥 Bring in entries from the demo**
  (the two are different websites, so the entries travel as pasted text). Since 26 Nov 2026 it **adds only what is
  new**: **Check what's new** (`impPlan_`) lists, kind by kind, what Impact doesn't have — an entry with the same id, or
  the same day, amount and kind / bank (transfers: from / to; counted, so two real $5 pledges both stay), is already
  there — plus new balances days (a day Impact has with other numbers keeps Impact's), staff debt reports, allocation
  changes and new categories; **Add n new** (`impMerge_`) brings in just that, each entry moving its categories as if
  typed, into 📡 Live, one 🕘 History step. Replace everything is still there behind a second tap.
- **Where it shows**: My Ministry → Skills Training › Finances for the office (`finCanEditClient_`): tabs
  **Dashboard · Ministries · Input** (`fdash` / `fmins` / `finput`, `data-fintab`) then the app's own Tasks · OKRs; Campus
  Leadership's **Finances** tab (`lwt==='money'`) shows the Dashboard or Ministries read-only. Both are an iframe
  (`fin2FrameHtml_` in teams/09-finance.js, `?embed=1&view=dash|mins|input`) that is **one page with the app** (Nov 2026: "it does not act as
  one single page"): the page posts its height (`{gpFin:'h'}`) and the frame is made that tall (`fin2FrameSize_`), so
  nothing scrolls inside it; as the app scrolls it tells the page which part is on screen (`{gpFin:'view', top, h}`,
  `fin2FrameView_`) — the page keeps its "Reports as of" bar at the top of the screen (`finStick_`) and places its
  sheets, backdrop, toasts and "Saved" there (`body.embed` rules on `--vt` / `--vh`). It reads the app's sign-in
  (`gp-staff`). **On a computer too** (Nov 2026: "the desktop version has some glitches"): the app's bar is a left
  rail from 900px, so only a bar along the bottom is counted (`fin2NavH_` — counting the rail made the visible part
  0px: pop-ups had no room and the breakdown showed one row); the screen's height goes as `sh` (`--sh`, the table
  boxes); a pop-up dims the whole app (`{gpFin:'sheet'}` → `#fin2Dim`, `.fin2Up` frame cut to the screen by
  `fin2Clip_`; a tap closes it); the page is 800px wide from 780px; "✓ Saved" goes after 2½ s.
  tests/test-fin2-frame-ui.mjs (phone, 1440×900, 1024×768).
- **Server** (api.js "The finance tool"): one document per campus, `fin2:<campus>` = {rev, state, at, by, byName};
  `fin2Get` (finCanView_; the office also gets everyone on staff in the app, both campuses, this one first with `here` — never applicants, team members, students or accounts still waiting — to link names to (`fin2Staff_`)) and
  `fin2Save(user, pin, campus, state, rev)` (finCanEdit_; only the keys in `FIN2_KEYS`; ≤3 MB; a save from an
  older `rev` is refused with the newer copy, which the page then shows). A changed A/R Ageing report writes each
  department's Staff Debt ($) this week (`fin2DeptDebt_`), as The numbers used to — the department pulse reads it.
- **Gone from the page** (code and saved data left in place, nothing shows them): Reports (PDF uploads, QuickBooks
  card, own reports), leadership's old dashboard (incl. the money ahead and the DTS lecture-fees card) and The
  numbers. getFinance / QuickBooks' nightly sync still run. tests/test-finance-ui.mjs and test-qbo-ui.mjs were
  retired with the screens; test-finance.mjs / test-qbo.mjs (server) stay.
- **🏛 Ministries** (Nov 2026; in Impact since 26 Nov 2026): one allocation's own report — a time filter (opens on Year
  to date), a picker (ministries first), its balance, its profit and loss against the period before, each kind opening
  to its lines, the grey "Internal transfers & adjustments" in and out, and the transactions with filters and an
  include / take-out button per transfer or adjustment (`minsHtml_`, `mnPeriod_`, `mnPL_`); see finance-how-it-works.md
  §2. In Impact: the office's tab **Ministries** (`fmins`, `?view=mins`) between Dashboard and Input, and on leadership's
  Finances tab a **Dashboard | Ministries** switch (`[data-finlead]`, `S.finLeadView`) — read-only there (`body.ro`
  hides the include buttons). Input's Search, the bulk import's questions and the rest of this month's work came over
  with the same build. tests/test-fin2-frame-ui.mjs.
- **Bulk import: a line's category changes that line only** (7 Dec 2026); Done then asks — all of its group, all with its QuickBooks class (remembered for next time only then), pick which ones, or just this one (`#bulkSame`).
- **Cash advances and ABA advances** (11 Dec 2026, Uriah: "sometimes we will send money to joint ABAs … the kitchen joint ABA"): an advance has `kind` 'cash' (default) or 'aba' with `to` = the joint ABA's name (Input → Advances: `[data-advkind]`, `#advTo` with the names used before as `[data-advto]` chips; "Out now" in `[data-advgroup="cash|aba"]`; the history report's `[data-advkindf]`). `kfAdvOut_` / `dtsFinAdvances_` pass `kind` and `to`; Kitchen Finance → Advances groups them (`[data-kfadvgroup]`, "$300 ABA advance", "sent to …"), GPDTS's card says which. Khmer §256.
- **An advance added or settled in the finance tool shows when you come back** (18 Dec 2026, Uriah: "the advances to DTS have not been
  updating when i settled them and when i added a new one"): GPDTS's board, Kitchen, Hospitality and YDC Finance were each asked once a
  visit. Now GPDTS asks again each time its page is come back to (`_dtsHere` / `dtsFreshen_` in 16-dts.js; bind() marks leaving) and when
  the app comes back to the front on it, and leaving a ministry drops the other three's kept answer (`_finSeenKey` in 11-bind-boot.js).
  tests/test-dts-advances-ui.mjs, test-kitchen-fin-ui.mjs.
- **A spend logged on a DTS advance is an expense at once** (18 Dec 2026, Uriah: "when i've logged an expense it should then go into the expenses"): `dtsFinAll_` (16-dts.js) adds each spend of an advance not yet settled (`converted`) as a lecture expense (`adv`, `spendId`), so Expenses (🤝 From an advance, "With the advance", a tap `[data-dtsadvgo]` opens it on Advances), the Budget and the Overview count it straight away; once the office settles it the server's real expense takes its place. Nothing new is stored. Khmer §286.
- **A spend on an advance can be changed, deleted, and go over** (14 Dec 2026, Uriah: "if they make a mistake they can edit it … let advance expenses go over the amount advanced … own money … exchange rate"): Kitchen, Hospitality and YDC Finance share `advSpRowHtml_` / `advSpFormHtml_` / `advSpBind_` / `advSpOverHint_` (32-kitchen.js): each spend has Edit (`[data-<p>spedit="advId|id"]` → the form filled in, `S[p].open['adv:<id>']='e:<spendId>'`, `data-spid`) and Delete (two taps, `[data-<p>spdel]`); `advSpend` with an `id` changes that spend in place (`not_found` if it isn't there). Nothing caps the spends at the advance — over it, the card says that's fine and the office sorts it out. GPDTS already edited and deleted (tap a spend, `#dtsAdvEditHint_<id>`) and says the same when over. Khmer §274.
- **The dashboards' advance tile says Cash and ABA apart** (12 Dec 2026): the Overview of Kitchen Finance ("Out on advances"), Hospitality's Finance and YDC's Finance shows the money still out with a line each for 💵 Cash and 🏦 ABA, the amount and how many (`kfAdvSplitHtml_` in 32-kitchen.js, `[data-advsplit="cash|aba"]`, `.kfAdvSplit`). Khmer §260.
- **Allocations can be negative** (7 Dec 2026, also in approved reports): the Allocation report then leads with "⚠️ $X over budget" (`#alOver`, the sum of every allocation below zero, each listed), so leadership knows how much to move across. A transfer may take a fund below zero (a warning, not a stop).
- **🔗 Link** (Dec 2026, the office's tab after Input — in Impact `flink` / `?view=link`, beside fdash · fmins · finput, since the tool's own tab bar is hidden in the frame; not for read-only viewers — `body.ro`): names in the finance data linked to
  staff accounts. **📇 Name database** on top — everyone on staff in the app, both campuses (`fin2Staff_`: never applicants,
  team members, students or accounts still waiting), each with every spelling linked to them; spellings added by hand
  (`aliases` {staffId: [names]}), imported from a sheet (.xlsx / .csv / pasted rows: the person in any cell, the rest their
  spellings, `ndImpParse_`), ✨ Keep all suggested, a sheet to fill in. Then the staff debt names (`links`), advances' who
  (`advLinks`), and **Staff support** — the supporters report uploaded (PDF / CSV / paste, `supParse_`; `support` =
  [{send, file, people: [{n, sup: [{n, a}]}]}], the 15th and the 28th) and its names (`supLinks`) — and a preview of a
  person's page. A name counts as a person when linked, kept as one of their spellings, linked in another list, or their name
  exactly (a couple: the first) — `lkOf_` on the page, `finLinkedTo_` on the server. **My finances → Overview** shows it
  (`getMyFinance` → `fromFin` = `mfFromOffice_`, both campuses' documents, read only): **💌 Your support** a month at a time
  (`mfFinSupHtml_`, `#mfFinSup`, ‹ › and month chips `[data-mfsupm]`, both payouts of a month together, who gave what) and,
  only while they hold one, **🏦 Base money you're holding** (`mfHeldHtml_`, `#mfHeld`: advances not settled). Only their own;
  nothing reaches anyone else. tests/test-my-finance.mjs, test-fin2.mjs. Khmer §285.
- **Khmer**: the tab label is in PENDING_KM (§136); the finance tool's own text is English only so far.
- Tests: tests/test-fin2.mjs (server), tests/test-fin2-page.mjs (the page, real api.js).

## Finances: the office's three reports, and leadership's dashboard (Oct 2026) — no longer shown (see above)
Uriah: "Build the finance tool for the accounting ministry … build the finance page around
[our three reports] and then give all the leadership a base financial dashboard in their
ministry page." The three reports are the ones the Finances office (Skills Training →
Finances) already makes each month, as PDFs: QuickBooks' **Profit and Loss** (cash basis, a
column a month, "no RE and no KSS"), their **Burn Rate** spreadsheet (the campus and new
house's costs — rent, utilities, kitchen, technical, hospitality — and contributions —
teams, staff, students, rent from ministries — month by month, with the plan for the
months ahead, and the whole organisation's real income and spending, which match the P&L),
and QuickBooks' **A/R Ageing Summary** (staff debt by person and by 1/2/3/over-3 months).
- **Reading them** (`public/finance.js`, `GP_FIN`): pdf.js (`vendor/pdfjs/`, the legacy
  build, loaded the first time a PDF is picked, not precached) gives text with positions;
  `rowsFromItems` makes rows; `detect` / `parsePL` / `parseBurn` / `parseDebt`. Numbers are
  right-aligned but headings aren't, so the numbers' right edges are clustered into columns
  first, then matched to the headings (in order, or "the heading that starts before the
  column ends"). A P&L heading account's sub-accounts get `parent` from its "Total for …"
  line. A label pdf.js ran into its first number is pulled apart. Every report is checked
  against its own totals (`checks`), shown in the preview; a mismatch asks before saving.
  A tab-separated spreadsheet paste (`rowsFromTsv`) reads the same way.
- **The office's page** (My Ministry → Finances: **Reports** · Dashboard · The numbers,
  `gp-fin-tab`): add the PDFs (several at once) → a preview each (what was read, the checks,
  the cash in the bank at the month's end for a P&L, the year for a burn rate) → Save.
  Below: what is saved (open the PDF, change a month's cash, take one out), and the staff-
  debt names with "who is this?" for any not matched to staff.
- **The leadership dashboard** (`finDashHtml_`, the **Finances** tab on every Campus
  Leadership member's own row, and the office's Dashboard tab): a month picker; came in /
  went out / net / cash in the bank (vs last month); the year so far as columns (P&L months,
  or the burn rate's whole-organisation totals where there's no P&L — said so); where it
  went and came from (P&L lines rolled up to their top account); the campus and new house
  (cost to run vs contributions, % covered, the year's difference with the plan, each cost
  this month vs its 3-month average, planned months lighter); staff debt (totals and who owes); the
  money ahead. Charts are inline SVG on the `--viz*` tokens (validated with the dataviz
  checker, light and dark), with a tooltip per month (hover, tap, focus) and a table twin.
- **Store** (api.js): `finance:<campus>` = `{ pl: { 'YYYY-MM': { lines, cash, fileId, … } },
  burn: { 'YYYY': { sections } }, debt, debtHist, nameMap }`, each PDF `finfile:<id>`
  (replaced reports drop theirs). `getFinance`, `finSave` (kind pl/burn/debt, shapes checked,
  ≤4 MB PDF), `finSetCash`, `finMatchName`, `finDelete`, `finFile`, `finAheadSave`.
- **Who sees what.** Saving, fixing and deleting: the Finances office only
  (`finCanEdit_` = `canEnterStaffDebt_`: admin, Finances member or leader). The dashboard:
  them and everyone in Campus Leadership on that campus (`finCanView_`; an admin may pass
  another campus). **Staff debt: leadership sees who owes and how much** (changed Oct 2026 —
  Uriah: "With the staff debt, allow the leadership to see the names of the people who owe
  money and how much"; until then it was totals only). `finDebtView_` sends the totals,
  buckets, count and per-department sums, and `finOut_` adds `debtPeople` — each name as the
  report has it, the department of whoever it's matched to, the buckets and the total,
  biggest first — shown as "Who owes" under the department totals (`finDebtDashHtml_`,
  eight then "N more"). Still the office's alone: the matching (`debtRows` with `staffId`,
  `nameMap`) and the ageing PDF (`finFile` refuses a `debt` file to anyone else). Ordinary
  staff see none of it. (The weekly health check-in's own debt question is separate and
  stays private — see "Who sees what".)
- **Names → staff → departments.** On save, each ageing name is matched to active staff on
  the campus (exact name; a couple, "A & B", counts to the first of them who is one person;
  a single first name if only one has it). The office's pick (or "Not on staff") is kept in
  `nameMap` by the spelling on the report, so next month needs nothing. The newest report
  then writes each department's `Staff Debt ($)` exactly as `saveStaffDebt` did (pulse and
  department pages keep working); an older report only fills `debtHist`.
- **Balances** (Nov 2026, Uriah: "on the very top … the balances from the bank account and the cash on
  hand … a total … only the liquid … and then if it's reconciled or not"): the first card on the office's
  Reports and Dashboard tabs and on leadership's Finances tab (`finBalancesHtml_`, `#finBal`): **Total liquid
  assets** = cash on hand + the ABA bank account, each part, the day they're for, who entered them, the move
  since the last day entered, and "✓ Reconciled {date}" — or ⚠️ when it is more than `FIN_REC_DAYS` (35) old
  or never. The office's **Update balances** form (`S.finBalEdit`) → `finBalancesSave(user, pin, {cash, bank,
  asOf, reconciled})` (finCanEdit_; both amounts needed; dates real and not in the future; reconciled may be
  empty). Kept as `balances` on `finance:<campus>` (getFinDoc_ carries it, so every other finance save keeps
  it); a new day moves the last into `balHist` (24), a correction the same day replaces it. Read by everyone
  who sees the dashboard (`finBalancesOut_` in finOut_). Typed by hand for now — QuickBooks' Balance Sheet
  could fill it later. Khmer: docs/khmer-needed.md §92.
- **The repo is public**: tests use made-up reports (`tests/fin-fixtures.mjs` writes real
  PDFs in the same layout); never commit the office's PDFs or their names.
- Tests: tests/test-finance.mjs (server), test-finance-parse.mjs (the parser),
  test-finance-ui.mjs (upload → preview → save → a Director's tab, no names on the page).

## QuickBooks: the P&L and the staff debt straight from the books (Oct 2026)
Uriah: "Can you build in interfaces where … this app can automatically connect to QuickBooks
and pull numbers from QuickBooks directly into the finance teams … without having to put them
in manually?" Two of the office's three reports come out of **QuickBooks Online** — the Profit
and Loss and the A/R Ageing Summary — so once connected those come in by themselves. The Burn
Rate is their own spreadsheet, not QuickBooks', so it's still uploaded. (QuickBooks Desktop
has no such connection; this is Online only.)
- **Setting it up (once, by an admin).** At developer.intuit.com: sign in with the Intuit
  account that owns the company, create an app (QuickBooks Online and Payments, scope
  **Accounting**), and under its Production settings add the Redirect URI
  `https://<the site>/.netlify/functions/quickbooks` exactly (and the app's EULA and privacy
  links, its host domain and launch/disconnect URL `https://<the site>/teams.html`; Intuit
  asks for these before it gives production keys). Then in Netlify → Site configuration →
  Environment variables: `QBO_CLIENT_ID` and `QBO_CLIENT_SECRET` (the production keys), and
  redeploy. Optional: `QBO_ENV=sandbox` with the Development keys to try it on Intuit's test
  company first; `QBO_REDIRECT_URI` if the site's address isn't Netlify's `URL`. **The keys
  never go in the repo, the chat or a commit.** Until they're set, the card says an admin
  must add them and nothing is called.
- **Connecting** (Finances → Reports, the QuickBooks card; the office only, `finCanEdit_`):
  `qboConnect` gives a random 48-hex `state` (in `gp-qbo` 'states', 15 minutes, single use,
  tied to the person and campus) and Intuit's sign-in URL; the page opens it in a window of
  its own (opened on the tap, so a phone doesn't block it). Intuit sends that window to
  `netlify/functions/quickbooks.js` → `qboCallback`: the state must be ours, unused and in
  time, its person still active and in the office; the code becomes tokens (the app's keys in
  a Basic header), the company's name is fetched, and the numbers come in at once. That page
  says how it went in English and Khmer (the app's own Khmer font), never echoing the request,
  with a way back. The app looks again when it's shown (`visibilitychange`, `S.qboWaiting`).
- **What comes in** (`qboSync_`; every night by `qbo-sync.js` at 04:15 Phnom Penh, after the
  backup, as the person who connected; and "Bring the numbers in now", `qboSyncNow`):
  - **P&L**: one report, `summarize_column_by=Month`, cash basis (like theirs), the twelve
    finished months to the end of last month. `qboPlFromReport_` gives the same lines an
    upload does: `sec` from the section's group (Income → inc, Other Income → oth, Expenses and
    Cost of Goods Sold → exp, Other Expenses → oexp), the account number split off the name, a
    heading account a line of its own with its sub-accounts' `parent`, and its own amount
    when QuickBooks gives it as a row of its own name. Each month goes through `finApplyPl_`
    (the upload's code): it replaces the saved month (an uploaded PDF for it is dropped), the
    cash typed for it stays; a month with nothing in it is left alone. `src: 'qbo'`.
    Each section is checked against QuickBooks' own total; a mismatch is kept (`warn`) and
    shown on the card.
  - **A/R Ageing**: as of today, QuickBooks' own buckets (Current, 1 - 30 …), every customer
    row (sub-customers too) that owes anything, through `finApplyDebt_` (the upload's code):
    names matched to staff and `nameMap`, each department's `Staff Debt ($)`. `debtHist` keeps
    one QuickBooks point a month (the latest), not one a night.
  - The **Locations and Classes** (two queries), for "Whose numbers are these?": if both
    campuses keep their books in one company, each office picks its own and the P&L is asked
    for with `department=` / `class=` (`qboSetFilter`, which brings the numbers in again).
    The ageing report can't be split that way; the other campus's names simply don't match.
- **Tokens.** Access tokens last an hour and are refreshed two minutes before; Intuit may hand
  back a new refresh token each time and it's kept at once. A 401 refreshes once and tries
  again. A refresh Intuit refuses (`invalid_grant` — disconnected from QuickBooks' side, or
  ~100 days unused) marks it `broken`: the card says to connect again, and the numbers
  already in stay. **Tokens live only in the `gp-qbo` store** (`conn:<campus>` = realmId,
  company, tokens, by, at, lastSync/lastTry/lastErr, warn, filter, lists) — not `gp-data`, so
  the nightly backup never copies them — and `qboOut_` never sends a token or the realm id:
  the office gets the company, when, who, the counts, any error, the filter and the lists;
  leadership only `{ connected, lastSync }` (their dashboard says "From QuickBooks · brought in
  …"). `qboDisconnect` revokes the refresh token at Intuit and deletes the connection; the
  numbers already brought in stay.
- **The office's own reports** (Oct 2026, Uriah: "give … the finance leader access to hook up
  the QuickBooks and pick custom reports to automatically sync every night"). Under the
  QuickBooks card, "Your own reports from QuickBooks": up to eight (`QBO_MAX_CUSTOM`), each
  one of `QBO_CUSTOM` — Profit and Loss, Balance Sheet, Statement of Cash Flows, Trial
  Balance, Expenses by Supplier, Income by Customer, A/P Ageing, A/R Ageing — with the
  choices QuickBooks itself offers for it: the period (`QBO_PERIODS`, worked out on the
  base's calendar by `qboPeriod_`; an ageing report is as of the day), the columns
  (`summarize_column_by`: one total, by month, quarter, Class or Location), cash or accrual,
  this campus's Location/Class only (when one is chosen above), and whether Campus
  Leadership may open it. **QuickBooks' API can't reach reports saved or customised inside
  QuickBooks**, so the card says to build the same one here. Each comes in when it's added
  or changed, on ↻, and every night after the main two (`runQboSync` → `qboRunReports_`, side
  by side after one token refresh). Stored in `gp-data`: the list `qboreports:<campus>`
  (`mutateKey_`), each table `qborep:<campus>:<id>` (`qboTable_`: headings, rows, totals,
  nested; ≤800 rows, ≤24 columns). `qboReportAdd/Save/Run/Remove` are the office's
  (`qboOffice_`); `qboReportGet` opens one — the office any, Campus Leadership only shared
  ones (their list, `qboReportsOut_`, has no settings or errors). It opens as a table (first
  column wraps, the amounts stay in view) with a CSV download; leadership's Finances tab
  lists the shared ones under staff debt.
- **Tests**: tests/test-qbo.mjs (server) and tests/test-qbo-ui.mjs (the card), both against a
  stand-in Intuit (`tests/qbo-fixtures.mjs`: tokens, revoke, the P&L and ageing JSON, the
  queries) for one made-up company.

## Campus Leadership on My Ministry: OKRs and the Monday meeting board
*(Nov 2026: the OKR parts here are replaced by Rocks — the tab `okrs` is **Rocks** (`rocksTabHtml_`), `#lbOkrTile` reads "n/m on track", the notes' line is `leadRocksLineHtml_` (`#leadNoteRocks`), `leadOkrDashHtml_` is `leadRocksDashHtml_`, and a card's `okrId` is kept but no longer shown or picked. See "Rocks and the Scorecard".)*
Campus Leadership doesn't log weekly numbers (hidden for now). Its own row in the picker
("🧭 Campus Leadership", where My Ministry opens for anyone in Campus Leadership —
`mmSelected_` defaults to your own row) renders `leadSectionHtml_` instead of the dashboard /
week strip / input: two tabs.
- **Leadership OKRs** (`leadOkrDashHtml_`): this quarter's Campus Leadership objectives on the
  campus — tiles (quarter progress = mean `objProgress`, objectives, key results on pace with
  the week of the quarter, open meeting cards), each objective with its bar, its key results,
  and "N of M meeting cards done". Progress is still edited on the OKRs tab.
- **Monday meetings** (`leadBoardHtml_`): blob `leadBoard:<campus>` =
  `{cols:[{id,title,done}], areas:[{id,title}], standing:[{id,title}], cards}`. Defaults
  (`LEAD_DEFAULT`): columns Agenda / In progress / Done (Done is the finished one); focus areas
  Siem Reap finances, Siem Reap ministries, Construction; every-Monday agenda Department and
  ministry updates, Events coming up. A card: title, type (agenda | project), col, area, owner
  (staff id), due, notes, okrId (an objective's id — the card shows its progress). Moving into
  the finished column stamps `doneAt`; Done shows the last 30 days ("Show N older").
  "Edit the board" (`saveLeadSettings`) renames / adds / removes / reorders columns (exactly
  one finished; cards in a removed column go to the first), focus areas and standing items.
  Cards move by arrows, or drag on a computer. Handlers `getLeadBoard`, `saveLeadCard`,
  `deleteLeadCard`, `saveLeadSettings`; `canLead_` = Campus Leadership on the campus or admins.
- On a wide screen the section takes the width (`main.wide`), the columns side by side; on a
  phone they scroll across in their own row.
- `test-lead-board.mjs` (server) and `test-lead-board-page.mjs` (browser) cover it.

- **Tabs (Oct 2026, Uriah: "board shows twice, OKRs on top and in the tab")**: a leadership row with
  its own tabs (yours, or another role's you can view) has **no Numbers / OKRs switch on top**; OKRs are
  a tab beside the rest — `LW_ROLES[...].tabs` = Overview/My department, **OKRs** (`okrs` →
  `okrTabHtml_`, the OKRs page itself), My week, Board, Finances. The Board tab keeps Board / Tuesday
  / Notes (`leadSectionHtml_`; the OKR dashboard is no longer one of its tabs). Someone who sees the
  leadership row without tabs (no ministry set) still gets the switch and `leadOkrDashHtml_`.
- **The Overview is the dashboard**: its tiles lead with **🎯 Q OKRs %** (mean `objProgress` of
  leadership's objectives this quarter, with a bar; opens the OKRs tab) and **📋 Board · open cards**
  (opens the Board) — `.lbNav`, `#lbOkrTile`, `#lbBoardTile` — then the role's own tiles.
## Campus Leadership's page, tidied (Nov 2026, Andrew: "make it easier to navigate and use … too much going on")
- **Every tab in sight**: the six tabs (`.mmTabs.lwSeg`) are two rows of three on a phone, one row from 700px — the last
  one used to be cut off.
- **Overview**: the glance tiles are a 2 × 2 grid (`.lbGlance`); **the next meeting is one card** (`#lbTues`: the day, who
  facilitates and translates, the topics, ▶ Open the meeting `#lbMeetGo`, Plan who leads `#lbGoTues`) — it was a "Next
  meeting" line, a card for the day and a tile for it; no role has a "Tuesday" tile now (ncd's fourth is the money
  ahead, cd's away this week). **Clear leaders is one folded line** with its count (`details#lbLeaders`, open state
  `S.lbLeadersOpen`; "Who leads what" folds inside it as before).
- **My week**: one grid — each kind is a button with this week's count on it (`.lwKind .lwTotal`; the totals were a
  second grid of the same eight); the reflection, partners and base plants fold to a line each (`details.lwFold
  [data-lwfold]`, `S.lwOpen`, "Not yet / ✓ Saved", "n · d to reach", "n in planning").
- **Board**: "Next meeting" names the meeting day (`leadDayDate_`), not always Monday; the standing items are "Every
  meeting"; a new card's meeting date is the next meeting day.
- **No focus areas** (Nov 2026, Andrew: "get rid of focus area"): the card form has no Focus area and Edit the board no
  Focus areas list. The board doc still keeps `areas` and a card its `area` (nothing reads them; the server is unchanged),
  in the campus boards and the Advisory Board's room alike.
- tests: test-lead-roles-ui, test-lead-meeting-ui, test-ministry-tools-ui, test-lead-board-page. Khmer §150.

## My Home with four widgets, in beta (teams/60-homew.js, Dec 2026, Uriah and Andrew)
"Turn the rocks, weekly goals, tasks and scorecard into 4 app-size widgets … clickable to open them into a full page … like when you open an
app … a button that says go back to home … the habit tracker back in the main dashboard … the Bible a bit more muted." From the preview
they approved (previews/home-widgets.html). Beta part `home` (59-beta.js): while it is on (`hwOn_`), `homeFocusHtml_` (56-home.js) returns
`homeWidgetsHtml_()`: the verse of the day on top, as in the live view (until Dec 2026 its own muted card), the dashboard card with its
habit row (`dashHide_` no longer hides it), the four widgets (`#hmWidgets`, `[data-hmw="rocks|goals|tasks|score"]`: a ring and bars
for rocks, a ring for the week's goals, this week's tasks by day with late in red, the Scorecard's 13 weeks of green / red), Coming up. A tap
opens `S.hmOpen` (`#hmFull[data-hmfull]`): the part of My Home that was there before (hmQuarterHtml_, the goals card, the tasks without the
habits, my ministry's `scoreBoardHtml_`), opening **like an app on an iPhone** (Dec 2026, Andrew: "polish the zoom … smooth app transitions"; `hwOpenApp_` / `hwCloseApp_`): a fixed copy of the page (`.hwApp`: the header + #main, under the bottom bar) grows from the widget's box to the whole screen by one uniform scale with its corners rounding off, the widget's face grows with it and fades (`.hwGhost`), the home zooms past and blurs (`#main`); **← Home** (`#hmBack`) plays it back into the widget where it now stands, the page scrolled back to where it was (`S.hmScrollY`). The real page is drawn in the frame the copy goes; taps wait while it moves (`S.hwAnim`); none under reduced motion (`HW_OPEN_MS` 460 / `HW_CLOSE_MS` 400, `HW_EASE`). tests/test-vision.mjs. sw.js SHELL v71.
- **The widgets show what was written** (Dec 2026, Andrew: "shows the goals and … the rocks and … the things that you write into there, just so that
  you can see it … when you click on it, it enlarges it and you can edit it"): Rocks, Weekly goals and Tasks (`.hwW.hwText`, no longer square) list
  up to three of theirs (`.hwLines .hwLine`, `[data-hwrock]` / `[data-hwgoal]` / `[data-hwtask]`): each rock's title with a dot and a thin bar in its
  status colour, each goal's words with a bar by its % (ticked and struck through at 100%), each task's title with when it is due (Late in red,
  Today, a day); "+n more" beyond, a quiet line when there are none. The Scorecard is as it was. A tap still opens the page to edit.
- **One size, every task, leadership's scorecard** (Dec 2026, Uriah, on an iPad: "the tasks and scoreboard are bigger than the weekly goals and
  rocks … give me a list of my tasks … I see no scorecard score"): the four widgets are one size (`.hwGrid` `grid-auto-rows:1fr`; the Scorecard
  is no longer square). Tasks lists every open task of mine — given to me, or in my Inbox with nobody on it — dated soonest first, then those
  with no day (`hwMyTasks_`; the boot's `gpTaskInfo.todo` now carries them all, ≤40 — Home's own lists still filter by day); its page adds
  "Later, and with no day" (`#hwLaterTasks`). For Campus Leadership the Scorecard widget is the leadership meeting's scorecard (the boot's
  `leadScore` = `leadScoreGlance_`: names, goals, thirteen weeks of values through `meetScoreRows_`, the one maths `meetOut_` uses —
  linked ministry numbers fill themselves in): last week against each goal, its page a row a number (`#hwLeadScore`, `[data-hwscrow]`)
  and **Open the meeting's scorecard** (`#hwOpenMeet`). tests/test-vision.mjs.

## Your health bar, in beta (end of teams/56-home.js, Dec 2026, Andrew)
"Like in a game, like a health bar … the higher you are, the healthier" — he picked two of five looks. Beta part `hpbar` (BETA_FEATURES /
BETA_C, `hpOn_()`): the weekly check-in's score (`homeHealth_`: this week's, else last week's until it is in) as a game's health — a thin bar
under your photo (`.hpAv` / `hpAvatarBar_`, like the bar over a character's head, with ❤️ beside it and "Health" under it — `.hpAvHeart`, `.hpAvLbl`) and the score beside it (`.hpAvNum`); a tap on it (`.hpAvBtn[data-hpbreak]`, a capturing document listener) opens the breakdown
(`hpBreakOpen_` → `#hpRoot` / `#hpSheet`, drawn outside #main): the score as "the average of your answers", this year's average over the
weekly check-ins (`hpYear_`, `#hpSheetYear`), each answer and what it gave out of 10 by compositeOf's own rule (`HP_PARTS` / `hpParts_`,
`[data-hppart]`, ▲/▼ on last week), Open My Health (`#hpSheetGo`), ✕ / the dim / Esc to close and a row in the dashboard card right after the habits
(`dashBodyHtml_` adds `row:hp`, `hpRowHtml_`, `#hpRow`): "HP", ten blocks filled to the score (`.hpSeg i.on`), the score, "Health · week n"
and ▲/▼ on the week before. Green from 7, amber from 4.5, red below (`tone-hi|mid|lo|none`). No check-in → empty blocks and "Check in to fill
your bar" (`data-gohealth="open"`); a Tuesday before this week's is in → the blocks glow and say so (`.due`); a hard week (below 4.5) → "A hard
week. Your mentor is there for you ›" (`.hpHard[data-gomentorship]`). A tap opens Health. Only on your own My Home; the small ring by your name
(`hmHealthChipHtml_`) steps aside while it is on. Words inline {en, km} in `HP_TX`. tests/test-vision.mjs (`HP_SHOTS=<folder>`).

## Nobody types numbers to report them (Dec 2026, Uriah: "I don't want people to manually enter in numbers")
- `GP_TYPE_NUMBERS=false` / `gpNoTyping_()` (01-core.js) switches off, for everyone: every ministry's Scorecard boxes (`ministryWeekStatusHtml_`,
  `kpiCardHtml`, `ovWeekRowsHtml_`; the Scorecard shows its board and `#noTypeHint`), Today's number tiles, the Friday wrap-up and "This
  week's numbers" (`tdInnerHtml_` → `#tdNoType`, the ministry's own lines, the board read only, the streak and the win), the numbers-due
  reminders and who enters them (`S.numbers` is null), the core-numbers note, "We type it each week" on the leadership meeting's scorecard
  (a typed number shows read only), Month by month (`isMbookMin_`), Intercession's attendance and hours. **Kept** (typed while doing the
  work): a team's weekly report, a DTS outreach team's weeks, local outreach's "How did it go?", Community Night; the Cafe's Friday cups and
  income until HangPopok's weekly export can be uploaded (waiting on a sample file). Nothing saved is deleted; the server still takes every
  save. **A test browser keeps the old screens** unless it sets `gp-notype-test` (test-ministry-today-ui does), so the tests written for them
  still test them. Overview: no leadership-team card, no Numbers in / Partners to reach / Base Plants tiles, no Open the meeting / Plan who
  leads buttons.

## The Campus Directors' scorecard (api.js dirScore_, end of teams/60-homew.js; Dec 2026, Uriah)
"Only put numbers that are automatically added up … international … national … divide them across … clear leaders." The boot's `dirScore`
(Campus Directors and admins only): for the campus, the International Campus Director's staff from abroad, the National's Cambodian staff
(an untitled Campus Director and an admin both; a country not said is in neither, `unsaid`). Today: staff, leading a ministry or
department, clear leaders (ministries with a leader — the Overview's count, worked out on the page), a mentor, contract in force (and
ending in 90 days), papers all signed, away this week, the language level test (Khmer for internationals, English for nationals), all three
tests, staff debt (the finance tool's A/R report, linked rows), their rocks on track. Last month against the month before: 1-on-1s held
and who had two, check-ins answered, Staff Health Score (3 or more answers), used the app, weekly goals set, ticked a habit, books
finished, joined, left, applications sent in and accepted (the portal, by audience). Nothing typed, nothing names a person. Drawn at the
top of the Campus Leadership Overview (`dsHtml_`, `#dsCard`, `[data-dsgroup]`, `[data-dsrow]`) and as My Home's Scorecard widget for them.
`getDirScore` reads it again. tests/test-dir-score.mjs.

## My scorecard, and the stars — in beta, part `myscore` (end of teams/60-homew.js; api.js myScore*, rockStar; Dec 2026, Uriah)
"On the My homepage, it's the scorecard and the rocks for that person's individual role … up to 3 of their personal rocks and scorecards, like
just click a star … those are the ones that then go into the shared leaders' scorecards and rocks that we're all going to track together in the
leadership EOS meeting." So: **My Home = my own role's**, **My Ministry (Campus Leadership) = what the team shares**.
- **The boot's `myScore`** (`myScoreGlance_`, Campus Leadership members only — `myRole_`; `myScore:<campus>` in BOOT_KEYS): {role, weeks (13, newest
  first), rows, stars, max 3}. A Campus Director's rows are the app's numbers (`MEET_APP`) for their staff (international, Cambodian or both) and
  the campus; a department director's are that department's people (`MY_DEPT_KINDS`: staff, 1-on-1s held, check-ins answered, used the app, set
  goals — `myDeptVals_`) and every number its ministries gave a weekly goal (`metric:Dept|Ministry|Metric`, `fixed`: the ministry's goal).
  Counted on every read; nothing typed; nobody named.
- **Blob `myScore:<campus>`** = {people: {staffId: {goals: {key: {goal, dir}}, stars: [key]}}}; `myScoreSave(user, pin, {stars?, goals?})` (only
  what is sent changes; `too_many_stars`; `beta` unless a tester or opened; `not_authorized` outside Campus Leadership).
- **A starred number is a row of the meeting's scorecard**: `meetScoreRows_` adds `myStarRows_` (id `st:<key>`, `src:'star'`, `star`, `owner`,
  `owners`; one row a number; not one the scorecard already has as its own app / metric row). Read only there (`lmScoreRowHtml_`: no Edit, no
  box, "⭐ starred by …"); the 15-row cap counts only the meeting's own rows.
- **A starred rock** (`rockStar(user, pin, id, on)`: my own rock, this quarter or next, three a quarter): `star` on the rock. `rocksSeen_` then
  sends a starred personal (`_me`) rock to Campus Leadership of its campus too — nobody else. Leadership's Rocks lead with **⭐ Starred by each
  leader** (`#rkStarred`, in `rkLeadGroupsHtml_`, read only there).
- **The page** (`msOn_()`): My Home's Scorecard widget (`msWidgetHtml_`, `[data-hwms]`, top four, starred first) and its page `#msCard`: a row a
  number (`[data-msrow]`): ☆/★ (`[data-msstar]`), the name, thirteen weeks green / red oldest first (`.msStrip`), last week's figure against its
  goal; **Set my goals** (`#msGoals` → `#msGoalsForm`, `[data-msgoal]`, `[data-msdir]`, `#msGoalsSave`); the Campus Directors' detail folded
  (`details.msMore`). Under my rocks on My Home: `#msRockStars`, a chip a rock (`[data-msrock]`). Words inline {en, km} (`MS_TX`).
- **Tightened before its first real meeting** (Dec 2026, Uriah: "we've never run an EOS meeting so it's ok"):
  - **A number needs a goal before its star** (`myScoreSave` → `need_goal` + `keys`; a goal taken away takes its star with it). On the page a
    tap on a goal-less star opens Set my goals (`needGoal`).
  - **Two starred rocks a leader** (`MY_ROCK_STARS` 2; numbers stay three, `MY_STARS`); the boot's `myScore.maxRocks`.
  - **No typed rows in the meeting while the part is on** (`lmScoreShown_` in 27-meeting.js: `src:'manual'` rows are left out of the scorecard
    and the hub's count, said in `#lmTypedGone`; they stay saved; the Advisory Board's scorecard is as it was).
  - **Before the meeting** (`msPrepHtml_`, `#msPrep[data-msprep=today|tomorrow]`, on My Home the day before and the day of — the boot's
    `myScore.meetDay`): my starred numbers off track last week (`[data-msprepoff]`), my starred rocks not updated in a week
    (`[data-msprepstale]`), Open the meeting (`#msPrepMeet`). A card, never a notification.
  - **Stars follow when the meeting opens**: `meetOut_` sends `starRocks` (the campus's starred rocks that aren't leadership's own) and
    `rocksStarsFromMeet_` (28-rocks.js) lays them over `S.rocks` — a star made on another phone shows, one taken off goes.
  - **The quarter's end**: in its last three weeks the card asks whether the starred numbers are still right (`#msQEnd`, `rkWeeksLeft_`).
- **Every leader can star, and where the numbers show** (Dec 2026, Uriah: "you can't star them yet … I don't know how to star them to get
  to … the leadership EOS meeting"). What was wrong: the only place to tap a star was My Home's Scorecard widget page (beta part `home`),
  and the part was admins-only, so directors had no star and an admin outside Campus Leadership no numbers. Now: `myscore` is on for
  every leader whatever the Beta page says (`BETA_LEADERS` / `betaLeader_` in api.js: `betaOk_` and the boot's `beta.open`; deleting the
  part on the Beta page still switches it off); an admin who isn't in Campus Leadership has the whole campus's numbers (`myRole_` →
  `{kind:'cd', groups both, admin:true}`; My Home keeps their own ministry's widget, `msHome_`); **the meeting's Scorecard page carries
  my own numbers to star** (`#lmMyStars` = `msCardHtml_()` under the team's rows, bound from `bindMeeting_`); a ☆ on a number with no
  goal asks the goal right under it, last week's figure filled in (`S.msGoalFor`, `#msStarGoal`, `#msStarGoalIn`, `#msStarDir`,
  `#msStarGo`, `#msStarNo`) and saves goal and star in one call; `myScoreSave` answers `leadScore` too and the page reloads the meeting,
  so the team's row shows at once; without the tiles the Overview has one card of the team's starred numbers (`lwStarLineHtml_`,
  `#lwStarLine` → the meeting's Scorecard). So for every leader the meeting's scorecard is now only the stars.
- **A scorecard for every role** (Dec 2026, Uriah: "right scorecards for every person"): `myRole_` answers for everyone on staff, and
  `BETA_LEADERS` therefore opens `myscore` to all. `cd` — a Campus Director, an admin outside Campus Leadership, and, read only (`view`),
  someone whose job is YWAM GP; `dept` — a department's director: its people, and every number its ministries have a figure for in the
  thirteen weeks (the ministry's goal where it set one — `fixed` — else a goal of the director's own; ≤ `MY_METRIC_MAX` a ministry);
  `min` — everyone in a ministry (main, and those they lead, ≤ `MY_MIN_MAX`): that ministry's numbers, their own week (`MY_ME_KINDS`:
  days they opened the app, weekly goals %, tasks finished, days a habit was ticked — `myMeVals_`, sent only to them) and, for a ministry
  they LEAD, its people (`MY_MIN_KINDS`: staff, 1-on-1s held, used the app, set goals — `myMinVals_`; never the check-in, which in a
  small ministry would say who answered); `me` — no ministry yet: their own week. **Only cd and dept star** (`myLeader_`; the boot's
  `myScore.canStar`; `myScoreSave` stars and `rockStar` answer `not_authorized` to the rest; `myStarRows_` reads leaders only); anyone
  may set a goal of their own on a row that isn't the ministry's. Page: `msCanStar_()` hides the ☆, the star count, the rock stars
  and the meeting prep; the live My Home has one folded line under the quarter's rocks (`msHomeFoldHtml_`, `details#msHomeFold`,
  `S.msFoldOpen`) that opens to `msCardHtml_()`; the beta Scorecard widget shows it for everyone.
- **A goal for every number, worked out, then adjusted** (Dec 2026, Uriah: "automatically input the scorecard based on current numbers and
  then let me adjust simply from there"): a row with no goal of its own (and no ministry goal) gets one from `myAutoGoal_` — the average of
  the last `MY_AUTO_WEEKS` (4) finished weeks with a figure, a whole number; never "at least 0" — sent as `goal` with `auto: true`, worked
  out on every read (nothing stored, so it follows the numbers). Starring such a number keeps that goal as theirs (`myScoreSave`), so no
  goal is asked first. On the page the goal under each figure is a button (`[data-msgoaledit]`, "≥ 12 auto ✎"): it opens the goal row
  under the number (`#msStarGoal`, `S.msGoalEdit`) with − / + (`#msGoalLess` / `#msGoalMore`, step by size — `msStepOf_`), the box and
  Save; `#msAutoHow` says what "auto" means. Saves never send an untouched auto goal, so it stays auto.
- tests/test-my-score.mjs (server), test-vision.mjs (the page; `HW_SHOTS`). test-lead-meeting-ui.mjs (its last section: a non-tester leader stars on the meeting's page).

## Campus Leadership's tabs as tiles — in beta, part `leadtiles` (end of teams/06-numbers-contract.js, Dec 2026, Uriah)
"Can't all the tabs be put into tiles on the overview page as ministry page with expansions when you click them." While the part is on
there is no row of tabs on a Campus Leadership role's page: the Overview leads with a tile a tab (`lwTilesHtml_`, `#lwTiles`,
`.lwTile[data-lwtab]` — the tabs' own attribute and handler; one line each: the next meeting's day or "A meeting is going", rocks on
track, a few words for the rest), a tile opens its page under **← Overview** (`#lwTileBack`, `.mmToolBack`), and the Campus Directors'
long scorecard folds to one row (`lwFoldDs_`, `details#lwDsFold`, `S.lwDsOpen`). The Overview's own Rocks and Meeting glance tiles are
hidden (`.lwTilesOn .lbNav`). `S.lwTab` and every link that sets it work as before. tests/test-lead-meeting-ui.mjs (its last section).

- **Four big tiles, not a tile a tab** (Dec 2026, Uriah, with a picture of My Home's week at a glance: "more like this but bigger with a
  summary in the tiles, only need the 4, and the scorecard should only be the ones clicked by all the department and leaders combined").
  This replaces the small tiles above: `lwTilesHtml_` draws `#lwTiles.hwGrid` with four `.hwW.hwText.lwBig[data-lwbig]` (My Home's widget
  look; one a row on a phone, two from 521px) — **Scorecard** (the boot's `leadScore`, only the starred rows while `myscore` is on,
  `lwbScore_`; last week's figure green / red), **Rocks** (leadership's own and the starred, with %), **Meeting** (the agenda's first
  items, the next day or "Going now"), **Finance** (it was To-dos; Uriah: "no need to put the to dos, do the finance" — `getLeadMeeting`'s
  `fin` = `finGlance_`: cash and bank last entered, when reconciled, staff debt and how many owe, totals only; opens the Finances tab) — each up to four lines (`[data-lwbline]`), "+n
  more", a count and a line under. `lwbGo_(k)` opens the meeting's scorecard / to-dos part, the meeting, or Rocks, under ← Overview. The
  agenda and to-dos come with the meeting's own load (`lmLoad_`, one call when the Overview opens). The other tabs are chips under them
  (`#lwMore [data-lwtab]`). Words inline (`LWB_TX`).
- **Back to the first mock-up's look** (Dec 2026, Uriah: "I like this original mock up more but with those 4 categories and then match
  the home page more with the finance language etc. style"). This replaces the four big tiles above: `lwTilesHtml_` draws a row of round
  icons like My Home's quick apps (`.lwApps#lwMore`, `.lwApp[data-lwapp]`: Meeting, Rocks, Finance, then the page's other parts —
  Vision, Structure, Fridays, Rota — as `[data-lwtab]`), then four list cards one under another (two a row from 700px;
  `.lwCards#lwTiles`, `.card.lwCard[data-lwbig]`, role button): **Scorecard** — a row a starred number with its goal and who starred it,
  the figure, a ✓ / ✗ box (`.lwoMark`) and thirteen weeks (`.msStrip`); **Rocks** — a bar (`.lwoBar`), On track / Off track / Done
  (`.lwoPill`), %, owner, projects; **Meeting** — the agenda's items with their tags, the next day; **Finance** — cash and bank,
  reconciled, staff debt, staff who owe. Five rows a card, "+n more". The new classes are `lwo…` (`.lwRow` was already My week's).
- **The meeting's scorecard is only the stars** while `myscore` is on (`lmScoreShown_`: `m.star` rows; `#lmScoreNone` says how to star;
  no Add a number). The boot's `leadScore` carries each star row's own fields (key, kind, app, dept, what, ministry, mname, owners).
- **Each Campus Director their own half** ("split between them not both getting all those and cut em even more"): `dsCan_` — an admin who
  is the International or National Campus Director gets only that group (it gave every admin both); `myCatalog_` — the International
  Campus Director has the three international numbers, the National the three Cambodian and the campus's four (check-ins, app, goals,
  leaders), an untitled Campus Director all. The directors' scorecard (`dsGroupHtml_`) is cut to nine rows: staff, clear leaders (the
  National's only), mentor, contract, debt, rocks; last month 1-on-1s, check-ins, used the app; the health score.

- **A meeting to-do reaches each leader's My Home** (Dec 2026, Uriah: "make sure the todos in the meeting push to all the leaders' to-do
  cards in their home todos"): one with an owner was already that person's GP Task (so in their Home's to-dos, with a phone alert); one
  with **nobody on it is now given to every Campus Leadership member of the campus** (`gptFromLeadTask_` → `gptLeadUpsert_(…, team)`),
  each alerted once; ticked by any of them it is done for all. Not in the Advisory Board's room. tests/test-lead-meeting.mjs.

- **They are called tasks, not to-dos** (Dec 2026, Uriah: "let's sync tasks across, not call any todos"): every on-screen "To-do" in the
  meeting, the board, the Advisory Board's room and My Home reads Task / Tasks (the meeting's fifth part is "Tasks", the card "Meeting
  tasks"); ids, keys and handlers keep `todo` (`data-lmtodoadd`, `leadMeetTodo`, `run.todos`, `sec:'todos'`). The Khmer is the same words
  under the new English keys (PENDING_KM). Where the notes in this file say "to-do", read "task".

## The leadership meeting, livelier — in beta, part `meetfun` (end of teams/27-meeting.js, Dec 2026, Uriah)
"Keep improving the eos meeting and … make it as easy and fun youthy as possible." The same meeting (seven parts, two clocks, the same
saves and handlers) drawn lighter while the part is on — `lmFun_()` = `featureOn_('meetfun')`, never in the Advisory Board's room. Nothing
new is stored; words inline {en, km} (`LF_TX`), Khmer a draft.
- **The run's top** (`lfRunTopHtml_`): one short line a part (`#lfTag`, `tag_<part>`), the coaching lines folded under "How this part works"
  (`details#lfCoach`, still `.lmDo` / `.lmDont`), and a bar that runs down with the part's minutes (`#lfBar` / `#lfBarFill`, `lfTickBar_` from
  `lmTick_`: green, amber in the last fifth, red once over).
- **A part's score** (`lfPartSumHtml_`, `#lfSum`): scorecard and rocks "n of m on track", to-dos their % (`data-lfpct`; confetti once a
  meeting at 90%+).
- **Check-in** (`lfCheckinHtml_`): a warm-up question (`LF_ICE`, by the week; 🎲 `#lfIceNext`, `#lfIceQ`), who is here as faces to tap
  (`.lfPerson[data-lmhere]` — the same attribute and handler), **Everyone is here** (`#lfAllHere`), `#lfHereN`.
- **Agenda**: a decision pops confetti (`T.funPop`).
- **Wrap up**: my own rating is ten taps (`#lfRateMe`, `[data-lfrate]` → `leadMeetUpdate {rating}`; others keep the select), a face for the
  average (`lfMood_`), and the rating comes before the staff meeting's plan.
- **The end**: no jump to Past meetings — "That's a wrap!" on the meeting's page (`lfDoneHtml_`, `#lfDone`, `T.funDone` = the record's id):
  rating, decided, to-dos done %, new to-dos, minutes, on time or n minutes over, weeks in a row (`lfStreak_`: meetings at most nine days
  apart); Done (`#lfDoneOk`), See the record (`#lfDoneRec`). The head shows `#lfStreak` ("🔥 n weeks in a row · last time 8.5").
- **While it runs the page steps aside** (Dec 2026, Uriah: "keep improving the eos meeting"): `#lmRun.lfRun`, and CSS
  `body:has(#lmRun.lfRun)` hides the ministry's header, the role line, the tabs (or ← Overview), the Meeting | Board switch and, on a
  phone, the bottom bar — the meeting starts at the top of the screen. `#lfLeave` ("← Overview (the meeting keeps going)") is the way
  out; Back / Next stick to the bottom (`.lfRun .lmNav`). In the Scorecard part the ministries' league table is left out; in the Rocks
  part the team's rocks and the ones leaders starred (`rkStarredHtml_`, also on the Rocks tab) show, and each department's fold away
  (`details#lfDeptRocks`).
- tests/test-lead-meeting-ui.mjs (its last section; `LM_SHOTS=<folder>` saves a picture a part).

## SOMD: the first 90 days, a skill beside every name, and who needs help — in beta, part `somd` (teams/74-somd.js; api.js "SOMD", Dec 2026, Uriah)
"The way I want to run it is through the HR person's ministry page … a 90 day onboarding plan … every staff profile to boldly display next to
their name their current primary ministry role and what marketable skill set they're picking … a most struggling staff list based on app usage
and financial debt." His answers: new staff join by themselves and HR adds others; HR + Campus Leadership see the struggling list with amounts; the
time-management project is a **real project** their mentor signs off; at day 90 HR decides (30 more days, an improvement plan, or finish).
- **In it** (`somdRec_`): HR's list, plus anyone new (`somdNew_`: let in through the portal, or an account made from `ST_NEW_STAFF_FROM` 2027-01-01).
  Worked out on read; looking writes nothing. Blob `somd` (one for both campuses) = {people: {id: {start, extra, out, finishedAt, hand, project, skill, fund}}, books}.
- **Sixteen steps** (`SOMD_ITEMS`, each with its day; `somdItems_`), ticked from what the app holds: skill, mentor, contract, papers, language test, the four
  tests, skill development plan (written here), 3 goals of the year, life game, fundraising plan (written here + a goal and ten names in Support raising), budget
  (3 lines and this month), books (`read`), EOS and management training (book read AND quiz ≥ 2/3), one project (their own on the Projects board, done, 3+ tasks
  finished, then `somdSign` by their mentor or HR), six 1-on-1s. HR can tick any by hand (`hand`) and change the books (`SOMD_BOOKS` to start).
- **Who**: `somdGet` — themselves, their approved mentor, HR (`canHR_`, own campus for Campus Leadership). `somdBoard` / `somdHr` (add, remove, extend, finish,
  reopen, hand, books) HR only. HR never gets a partner's name or a budget line, only done / not.
- **The skill** (`staff.skill`, `SKILL_IDS` = the page's `SK_LIST`, or `c:<own words>`; `saveMySkill`): Profile → 🎯; `skTagHtml_(p)` puts role and skill in bold by the name
  on the directory, a person's page, My Home, a mentee's page. On the signed-in roster only (`publicStaff_` drops it).
- **Where**: My Ministry → HR → **SOMD** and **Needs help** (`somdhr` / `somdhelp`, top tabs), the same on ☰ → HR; My Home's card (`somdHomeHtml_`, in place of the first 30 days);
  `?view=somd`; the boot's `somd` = {mine, over}; bell items are `bellOnly`.
- **Needs help most** (`staffHelp`, HR only): days in the app in 30 (`appUse_`, shared with Admin → App use; 20 = using it) and money owed (the finance tool's
  A/R report, linked rows; $1,000 = the top), 50 points each. HR's notes in `hrCare`. **It never reads a health answer; don't add one.**
- **The first rock: learn the app** (public/teams/75-learn.js, api.js `somdLearn`; Uriah: "make the project that everyone starts out with be
  getting onboarded into the app", "make it a rock, one of their weekly goals, and include some issues … related to the ministry",
  "they can tick them manually"). Step `app` of 17. Made once, the first time the app opens with a plan (`learnMake_`): a personal rock
  `rk_learn_<id>` (`learn`; next quarter's when under four weeks are left), 32 tasks (`LEARN_STEPS`, `learn: <key>`) over four working
  weeks in a list of their own (today's show on My Home, the Inbox stays empty), a goal this week with `ref` to it, and three personal
  issues (`dept '_me'`, `LEARN_ASK` has one question a ministry; a new ministry needs its line) — "Give it to my team" = `issueMove … 'up'`.
  **It is finished by its tasks** (Uriah: "requires you to finish that whole project from start to finish"): the Done button and deleting it are
  refused (`learn_open`, `learnOpen_`) while any task is open. Papers, the tests, a book heard and its quiz, a goal for the year, the year's plan and
  a Community Night invite joined on 24 Dec 2026, and My finances asks to be filled in.
  **Nothing ticks itself.** Show me → a ring and a box (`#learnGuide`, `LEARN_AT`), then back to the rock to tick it. A new thing in the
  app worth knowing: a line in both lists; tests/test-somd-ui.mjs walks every step and fails when a ring finds nothing.
  Opening `somd` opens `projects` too (`betaOk_`). Learn tasks are never read by What our tasks got done.
- **Rules from its review**: nobody ticks, extends or finishes their own plan (`not_self`, admins aside); a leader never gets HR's notes about
  themselves, and notes about Campus Leadership are HR's alone; mentor and HR see the money steps as done or not; the Scorecard counts
  only once the part is open to everyone, up to each plan's end, leavers included in their weeks.
- **SOMD's Scorecard**: Students Enrolled / Graduated (`somdSync_`, `tool:somd`; `SOMD_AUTO` = taxonomy's `SOMD_AUTO_METRICS`) — so people in it count among the training
  schools' students on Base.
- tests/test-somd.mjs, test-somd-ui.mjs (`SO_SHOTS=<folder>`). Words inline {en, km}, Khmer a draft. sw.js SHELL v88.

## Scorecards that fill themselves, and Admin → 🚦 Scorecard check (Dec 2026, Uriah)
"Make sure that there are tools built or modified that will automatically update those scorecards … see the ministries where there aren't
numbers for scorecards yet … technical … how many projects and repairs completed based off of the task manager." (Extends `ST_AUTO` / `CS_AUTO`
/ `SCHOOL_TOOL`; each list is in api.js AND taxonomy.js, test-compared; a new number also needs kpiguide.js, help.html and Khmer.)
- **One writer**, `autoWrite_` (want = {ministry: {metric: {week: value}}}; a 0 is written, a missing week is not): never over a typed
  number or another tool's, but it takes the place of `tool:tasks` (the guess read from finished tasks), and `twSync_` leaves such a number alone.
  `stSync_(campus, only)` does one ministry after its own tool saves; everything hourly.
- **Technical** (`opsJobs_`, each job once: GP Tasks in its list, its own page's projects, its projects on the Projects board; a step of
  a board project isn't a job): Projects Completed, Repairs Completed, Projects in Process, Repairs Waiting, Average Days to Fix, Maintenance
  Checks Done. **A repair = a job another ministry asked for; the rest are projects** (`opsKind_`); a tap on the chip changes it (`opsSave
  'kind'`, `ops:<campus>.kinds[taskId || projectId]`, `[data-opskindset]`).
- **Hospitality** Guest Nights, Occupancy Rate (%) (beds in use, up to today) · **Culinary** New Meals Tried, Food Cost per Meal ($)
  (finished weeks; in `PUBLIC_HIDE`) · **HR** Contracts Signed (in the app that day; a paper one only if signed the month it was put in),
  Candidates Followed Up, Interviews Held, New Staff Welcomed (through the portal; any new account from 2027 — `ST_NEW_STAFF_FROM`) · **Admin**
  Requests Handled, Documents Processed · **YDC** Attendance Rate (%), New Students · **Evangelism** People Reached with Gospel ·
  **Community Night** nights held, People Attended, First-Time Guests, Salvations, from the door (`cnDoor` keeps `total` and `salv`; `#cniTotalN`, `#cniSalvN`).
- **Admin → Ministries & numbers → 🚦 Scorecard check** (`scorecheck`, teams/73-scorecheck.js, no server call): a campus at a time, each ministry
  under nothing / some / all coming in, over the last four weeks; opened: what is coming in, what the app counts but holds nothing
  (`toolMetricsFor` in taxonomy.js), what no tool fills, and the tool that would (`SC_IDEA`).
- Still no tool: Sports, Church Partnerships, Finances, the SR Ministries' Scorecard (their quarterly book has the figures).
- tests/test-cs-auto.mjs, test-scorecheck-ui.mjs (`SC_SHOTS=<folder>`). Khmer §292. sw.js SHELL v86.

## The leadership meeting's scorecard can count itself (api.js MEET_APP, Dec 2026, Uriah)
"Put the real numbers up for the scorecard … in the quarter 4 Poipet EOS meeting." A scorecard row may be **📱 Counted by the app**
(`src:'app'`, `app` = a key of `MEET_APP`: international / Cambodian staff, 1-on-1s held for each, weekly check-ins answered, staff who
used the app, staff who set weekly goals, staff debt for each (this week only, from the finance tool's A/R report), ministries with a
leader). `meetAppVals_` works out each of the thirteen weeks on every read for the meeting's campus; such a row can't be typed over
(`linked`). The scorecard form offers it (`[data-lmsrc="app"]`, `[data-lmsf="app"]`, from `appScore` on the meeting's answer); not in
the board room. **Poipet's one-time set-up** (`runPoipetEos`, from the hourly reminders.js, once — blob `once:poipetEos1`): those ten
rows (goals: 1-on-1s half of each group a week, check-ins / app / goals 80% of staff, debt at most 0) and five example rocks for
leadership this quarter, titled "… (example)", `by:'tool:setup'`; nothing already there is changed. tests/test-dir-score.mjs. Khmer: PENDING_KM.

- **Staff debt on the scorecards comes from the finance tool, week by week** (Dec 2026, Uriah: "pull the staff debt scorecard auto from
  finance"): `fin2Save` keeps this week's totals beside the document whenever the A/R report changes — `fin2:<campus>.debtWk` =
  {'YYYY-W': {intl, nat, depts: {dept: n}, asOf}} (`fin2DebtWk_`, 60 weeks, totals only). `debtWeeks_` gives a scorecard its thirteen
  weeks: this week from the report as it stands (`fin2DebtNow_`), an earlier week from what was kept (carried on until the next
  report), and, with nothing kept yet, the report's figure back to the day it is dated. Used by `meetAppVals_` (`debt:intl` /
  `debt:nat`) and `myDeptVals_` — a department director's catalogue has **Staff debt ($)** (`dept:<dept>:debt`, at most). Nothing typed.
  tests/test-dir-score.mjs, test-my-score.mjs.

## A DTS outreach team's strengths, together (teams/63-dtscoach.js; api.js dtsCoach, Dec 2026, Uriah — Poipet's DTS)
"Have them all do their personality tests … put them into their outreach teams … a breakdown of their strengths altogether … where they're
weak and strong … a view of the outreach teams to coach them." Poipet only (`DTS_COACH_CAMPUSES`); Poipet's DTS has the GPDTS tool now
(`DTS_TOOL.poipet='DTS'`, `DTS_TOOL_MIN` / `dtsToolMin` in taxonomy.js; its numbers count through it, no longer `PIPE_SCHOOLS`).
- **☰ → Admin → 🧭 Outreach teams** (admins only in the menu; `S.view='dtscoach'`, `dtcHtml_`): each outreach team of GPDTS → Database →
  Outreach, by school: where and when, "n of m have shared their tests", **How the team leans** (`dtcMixHtml_`: the four personality groups
  and the four strength groups with counts, a line on what a team without one should watch for, the strengths many share), each person
  (leaders first). `dtsCoach(user, pin, campus)` also answers the DTS team and a team's own leaders (their teams only).
- **The student app**: 🧭 My outreach team (`stuOutreachHtml_`, from the boot's `outreachTeams`, `stuOutreach_`) and 📣 Share Jesus · my
  QR (`#stuEvQr` → the invite QR sheet; `evMyRef` through studentCall). go.html can be saved to the phone (a manifest made on the page,
  `#goSave`).
- Only what each person chose to share — never answers or scores. tests/test-dts-coach.mjs.
- **A teams page, and arranging** (Dec 2026, Uriah: "I don't see where I can break them up in outreach teams … a teams page basically
  for the outreach team, similar to our base teams"). ☰ → Outreach teams was drawn for admins only; it now shows for everyone the
  boot's `dtsCoach` allows (`S.canDtsCoach`: the DTS team, a team's leaders), and GPDTS → Database → Outreach has a button to it
  (`[data-godtcoach]`). Three tabs (`#dtcSeg`, `[data-dtctab]`, `S.dtcUi`): **👥 Teams** (`dtcStructHtml_`: a box a team,
  `dtcBoxHtml_` `[data-dtcbox]` — leaders, students with their type, the strengths many share, a tap opens its strengths; "Not on a
  team yet" `[data-dtcloose]`; `#dtcArrange`), **🧭 Strengths** (the coach view as it was) and **✏️ Arrange** for the DTS team and
  admins (`dtcEditHtml_`, `S.dtcEd`): with no teams a quick start (`[data-dtcmake]` 2–6 teams, everyone shared out, men and women
  evenly), a card a team (`[data-dtcedteam]`: name `[data-dtcname]`, leaders `[data-dtcladd]` / `[data-dtclrm]`, `[data-dtcdrop]`),
  ＋ Add team (`#dtcNewName`, `#dtcNewAdd`), every student with a chip a team (`[data-dtcput="cand|teamKey"]`), 🔀 share out those
  not placed (`#dtcDeal`), Save (`#dtcEdSave`). Server: `dtsCoach` adds `canArrange`, `students` (each live school's students
  accepted or here, or on a team; one in no school counts in the school running now) and `staff`, and each person's `cid` / `sid` —
  only for those who may arrange (`dtsArrangeData_`); `dtsTeamsArrange(user, pin, campus, schoolId, [{id?, name, leaders, students,
  drop?}])` (the DTS team of the campus, admins): a student on one team only, the team's short and long outreach get the same
  students and leaders, places / dates / weekly numbers kept, a student moved in leaves their other team, a team with outreach
  numbers can't be dropped (`has_numbers`), `same_name`, `no_name`, `bad_school`. **Students** see every team of their school under
  their own (`#stuOutreachAll`, the boot's `outreachAll` = `stuOutreachAll_`, only once they are on a team and there are two or
  more): names, leaders and shared types — never ids or wheels.

## Our year: the recap story, in beta (public/recap.html, end of teams/59-beta.js; api.js "Our year", Dec 2026, Andrew)
"Add in that recap thing … the year recap with that song in the background … using the real data." The 9:16 glowing phone story
Andrew made (one line or number a screen, swipe or tap on, a progress bar), now built from the year's real numbers. Beta part `recap`.
- **Where**: ☰ → 🎬 Our year (`recap`, `MENU_WHO.recap`, while `featureOn_('recap')`) opens `recap.html` in a full-screen frame over the
  app (`recapOpen_`, `#recapRoot`, `#recapX` / Esc closes). `recap.html?year=` picks a year (this year by default).
- **The numbers** are worked out on the phone (`yearOf_` in recap.html) from `getData('', year)` — the dashboards' own figures, each
  metric by its own rule, a level (students, children) as its highest week — and `getRecap(user, pin, year)` (beta testers only, `beta`):
  each campus's Cafe till report for the year (`yearReports`), and the SR Ministries' quarterly book (children on average over the
  quarters entered, salvations, healings — added into the totals and the ranking). The whole base: staff and nations, salvations, heard
  the gospel, healings, ministries ranked by salvations, worship nights, children in community schools and YDC, training-school
  students, outreach teams / volunteers / hours, the Cafe's cups (the till's report, else the weeks'), check-ins and the health score.
  A screen with nothing to say is left out. "A ministry" (`#bMin`) gives each ministry with numbers its own story (`minStories_`); the
  Cafe's has its best sellers and profit from the till report.
- **The song is never in the code** (it is someone else's music): the one an admin put in comes first (Dec 2026, Andrew: "use the song
  that I posted … auto play"), else one picked on the phone (IndexedDB) — an admin who picks a song gets **♪ Use this song in Our year**
  (`#shareSong`) → `recapSongSave(user, pin, part,
  of, b64, name, mime)` (admins; parts of ≤1.6 MB base64, ≤8, audio only; the last part makes it live) into `recapSong:meta` /
  `recapSong:<n>`; signed-in beta testers read it back with `recapSong(user, pin, part)` (so while `recap` is in beta only testers hear it).
  With neither, ♪ asks for a song. The server's song is kept on the phone by its stamp (`getRecap`'s `song.at`, IndexedDB key `srv`), so
  the next open needs no download.
- **It plays by itself**: the ☰ tap that opens Our year unlocks one `<audio>` in the app (`recapOpen_` plays a moment of silence inside the
  tap — iPhones allow sound only that way — as `window._gpRecapAudio`; closing stops it, `recapAudioStop_`), and recap.html plays the song
  through it as soon as it loads (`songAuto_`; its own `#song` only when opened on its own). Where a browser still says no, the first touch
  starts it ("· touch for sound").
- **Both campuses, with the split** (Dec 2026, Andrew: "we are YWAM GP Siem Reap and Poipet combined … show below the amount between the 2 campuses"): the story's figures are YWAM GP's, and under salvations, heard the gospel, healings, the community schools' children, the training schools, teams, cups and check-ins a line says "Siem Reap n · Poipet m" (`splitOf_` runs `yearOf_` on each campus's rows — `campD_`; the SR Ministries' book counts for Siem Reap, the Cafe's till report by campus; YDC's and GP Media's quarter books are kept by campus — getRecap's `qbookBy` — so they split too). **Each ministry's story** shows the same under its figures ("All in Siem Reap" when only one campus has it), and a **campus picker** (`#campSel`: YWAM GP · Siem Reap · Poipet, `camp_`) turns the whole story and the ministry list to one campus (no split line then; "Ready, YWAM Poipet?").
- tests/test-recap.mjs. Khmer §280 (the story's own words are English for now).

## Beta: new parts for leaders and admins first (teams/59-beta.js; api.js "Beta", Dec 2026, Uriah)
- **How we work with it** (Dec 2026, Andrew: "when I or Uriah add things in beta that are bigger changes, or new things we want to try out, we
  will use the beta"): a bigger change or a new thing Andrew or Uriah want to try is built as a **beta part** (`BETA_FEATURES` + `BETA_C` +
  `featureOn_`), so admins try it with their beta view on before an admin opens it to everyone; small fixes and corrections go straight to the
  live view. **When the live view changes, the beta view follows** — whatever a beta part replaces (e.g. My Home in `homeWidgetsHtml_`) is
  brought up to date with the live change in the same commit (the verse back on top, Dec 2026, was done in both).
"Things that we're developing … but not push out to the public … us as admin and leadership teams can be using it."
- **Beta testers** (`betaTester_` in api.js): **admins only** for now (Dec 2026, Uriah: "just our admins"; first it was admins, Campus Leadership and YWAM GP's leadership team). A part
  listed in `BETA_FEATURES` (api.js) and `BETA_C` (59-beta.js) — today `vision`, `coach`, `call` — is on for them, and for everyone
  once an admin opens it (blob `beta` = {open: {feature: {at, by}}}, `betaRelease(user, pin, feature, open)`).
- The boot's `beta` (`betaOut_`, in BOOT_KEYS) → `S.beta` = {tester, open, admin}; the page asks `featureOn_(id)` wherever it offers
  the part (the Vision tab in `LW_ROLES` and on YWAM GP's My Ministry, the vision card and page, the rock form's goal picker, the
  coach button `coachOn_`, the call `callOk_`). Parts that cost money or call out are refused on the server too (`betaOk_` →
  err `beta`: coachTurn, callHear, callTurn, callSay).
- **Live view / beta view** (Dec 2026, Uriah: "a live view and a dev view … a toggle"): a tester sees the parts in beta while their **Beta view** switch is on — on unless they switch it off (`gp-beta-view` = '0' on the phone, `betaViewOn_`; `#betaViewBtn` on the Beta page and in Profile & settings, `betaSwitchHtml_`); off, they see what everyone sees. While it is on, a bar sits on top of every page (`#betaBar`, Switch off). `featureOn_(f)` = opened to everyone, or the beta view on.
- **The switch is in ☰ too** (Dec 2026, Andrew): the 🧪 Beta row (`.drawerItem.drawerBeta`) has the Beta view switch at its end (`#menuBetaSw`, role switch, "Beta view on / off" under the name, `#menuBetaState`) — a tap flips it and the page behind follows, the menu staying open; a tap on the words (`.drawerBetaGo[data-menu-item="beta"]`) opens the Beta page.
- ☰ → **🧪 Beta** (`S.view='beta'`, testers only, `betaHtml_`): each part with where it is, Open it, and for admins **Open to
  everyone** / **Back to beta** (`[data-betarel]`). A part still in beta carries a small 🧪 Beta tag (`betaTag_`).
- To put a new part in beta: add it to `BETA_FEATURES` and `BETA_C`, and gate it with `featureOn_('<id>')`. tests/test-vision.mjs.
- **Deleting a part from the Beta page** (Dec 2026, Andrew: "if we don't like it, slide to left and it will show the delete button"): for
  admins each part's card slides left (`[data-betaswipe]`, pointer events, 96px) to show **🗑 Delete** (`[data-betadel]`, through gpAsk_) →
  `betaRemove(user, pin, feature, true)` (admins only): `beta.off[feature]`, off for everyone, testers too, and taken back from everyone if it
  had been opened (`betaOk_` refuses it, `betaOut_` sends `off`, `featureOn_` answers false, `betaOff_`). Its code stays until a developer
  takes it out; it is listed under **Deleted** with **Bring it back** (`[data-betaback]` → `betaRemove(…, false)`). A deleted `wins` also
  stops the hourly reading of finished tasks (`twRun_` → `off`), so nothing is sent to Claude.
- **Approve / Reject** (Dec 2026, Uriah: "add an approve and then when it's approved it goes away or reject and it also goes away"): for admins each part still in beta has **✓ Approve** (`[data-betarel="f|1"]`, betaRelease — open to everyone) and **✕ Reject** (`[data-betareject]`, betaRemove — off for everyone). The top list is only what still waits (`#betaNone` when nothing does); approved parts are listed under ✅ Approved (`#betaApproved`, `.betaRow.done`, Back to beta), rejected ones under 🚫 Rejected (`#betaRejected`, Bring it back). The slide-to-delete still works.
- **Also in beta** (Dec 2026, Andrew): `wins` — ☰ → Accomplishments, the tags on finished tasks in GP Tasks, and `taskWinsGet` /
  `taskWinSet` (err `beta`; the hourly reading still runs so the totals are ready when it opens); `cnight` — ☰ → Operations → Community
  Night invites and rota (only the menu items; the pages and My Ministry's tools are as they were).


## Our vision: one plan for all of YWAM GP (teams/58-vision.js; api.js "Our vision", Dec 2026, Uriah)
"Make sure we as a directors team and a leaders team have one of our tabs be the V/TO." EOS's Vision/Traction plan, in the app.
- **Where**: a **Vision** tab on every Campus Leadership role's My Ministry (`vision` in `LW_ROLES` tabs, second) and on YWAM GP's
  own My Ministry (`gpMinistryHtml_`, its first tab), a card on the YWAM GP page (`visionCardHtml_`, `#vsOpen`) and the page on its
  own (`S.view='vision'`, `?view=vision`, ← YWAM GP). `visionBodyHtml_` draws it: why we exist, what we do, **multiplying campuses,
  leaders and movements** (`data-vsmult`), our values, the 10-year target, the 3-year picture, the year's goals (`[data-vsgoal]`),
  each with this quarter's rocks that serve it.
- **Store**: blob `vision` = {doc: {why, what, multiplyTitle, multiply [{title, text}], values [{title, text}], tenYear, ten,
  threeYear, three [lines], year, goals [{id 'g_…', title, finish, ways}]}, at, by, byName}; until saved `VISION_DEFAULT` (a
  starting draft, said so on the page). `getVision` (any staff), `saveVision(user, pin, doc)` (`visionEditor_`: admins, anyone
  holding a YWAM GP role or whose job is YWAM GP; `cleanVision_`; `empty`). The boot carries `vision` (`visionOut_`, in
  BOOT_KEYS) → `S.vision`.
- **Rocks point to a goal**: a rock's `goalId` (rockSave_ keeps only a real `g_…` id), picked in the rock form (`vsGoalPickHtml_`,
  `#rkGoal`), shown on the rock as 🎯.
- The edit form (`#vsEdit` → `#vsForm`, `[data-vsf]`, `[data-vsadd]` / `[data-vsrm]`, `#vsSave`) types into `S.vs.d` with no redraw.
  The page's own words are inline {en, km} (`VS_TX`); what leadership writes shows as written. tests/test-vision.mjs. sw.js SHELL v69.
- **The goals by theme, for 2033** (Dec 2026, Uriah: "weave these goals into the 10 year", then "keep it a 7 year goal": `tenYear` is 2033): `tenGoals` [{title, lines}] under the 10-year target
  (`#vsTenGoals`, `[data-vsten]`; the form: a theme and one goal a line), from the team's "YWAM 10 Year Goals" board. A vision saved before it had
  them shows the default ones until it is saved again; a save that doesn't send them keeps what was there.

## Campus Leadership, restructured: Meeting · Rocks by department · projects under rocks (Dec 2026, Andrew)
"The current navigation is cluttered and the way we do our meetings … follows the EOS framework and it conflicts our board kanban.
In board, why is there board in the board tab … our leadership meetings are very monday … rocks — 3-4 quarterly goals per department
(not ministry level yet). Scoreboard: fixed weekly/daily metrics tracked every quarter … Rocks change quarterly based on which
scoreboard area needs improvement … 'start meeting' button needed on entry … Kanban boards kept, but projects scoped strictly to
rocks." (This replaces what the two sections below say where they differ.)
- **Tabs**: every role has Overview · **Meeting** · Rocks · My week · Structure · Finances (`LW_ROLES`; the key is still `board`,
  the label `Meeting`). The Overview's board tile is "🧩 Meeting · n open issues" (`#lbBoardTile`).
- **No tabs inside the tab** (`leadSectionHtml_`): Meeting opens on the meeting — Start, then its parts as rows (`lmHubHtml_`,
  `#lmHub`, `.lmHubRow`, each saying where it stands): 📊 Scorecard · 🪨 Rocks · 🧩 Issues · 🔨 Projects · ☑️ To-dos · 📣 Headlines ·
  🎤 Who leads each week · 📝 Notes · 🗂️ Past meetings. A part opens alone under "← Meeting" (`#lmHubBack` in the meeting,
  `#leadBack` for the board, the rota and the notes). Rows carry the old attributes — `data-lmsec` for the meeting's parts,
  `data-leadtab="board|tues|notes"` (+ `data-lmfilter="agenda|project"`) for the rest — so `lmT_().sec` (null = the hub) and
  `S.leadTab` (default `meet`) are still the state. The Advisory Board's room gets the same, without Projects and the rota.
  **The Kanban mid-meeting** ("maybe putting the kanban board into the meeting when we start it"): the running meeting's Issues
  part has "See the issues on the board" / "See the projects" (`#lmSeeBoard`, `#lmSeeProjects`); "← Meeting" comes back to the part.
- **Monday**: `meetDay_` (api.js), `lmDay_` / `leadMeetDay_` default to 1. A board that never chose a day had its rota on
  Tuesdays: `leadTuesMonday_` moves each one still to come to that week's Monday on read (unless the Monday has one); the next write
  keeps it. The "Tuesday" labels already followed the day.
- **The Kanban, split**: **Issues** are the cards that aren't projects and aren't finished (`lmIssues_` — the meeting ranks and
  solves them; new ones still land in the first column). **Projects** belong to a rock: a card keeps `rockId` (`cleanLeadCard_`),
  and a NEW project with none is refused (`need_rock`; an old one keeps working; not in the board room; the meeting's own to-do
  card is exempt — `todoCard: true` from `leadMeetTodo`, and it is never listed as a project). The card form is Issue | Project, a
  project picks its rock (this quarter's or next, by department, `data-lf="rockId"`); a project card shows its rock (`.leadRock`).
  The board's filters are Issues · Projects · Mine · All (default Issues); Projects adds department chips (`[data-leaddept]`, by
  the rock's department).
- **Rocks by department** (Rocks tab and the meeting's Rocks part, `rkDeptGroupsHtml_`): leadership's own (by person, as before),
  then each department's — **four at most a quarter** (`ROCK_DEPT_MAX`: `rockSave_` answers `dept_full`, a finished one still
  counts; not for Campus Leadership's own, ministries' rocks, YWAM GP's or the board room). **The leadership team writes any
  department's own rocks on its campus** (`canWriteRock_` / `rkCanWrite_`: Campus Leadership + ministry ''). Each department card
  says "n of 4", and each rock lists its projects (`rkProjectsHtml_`, `[data-rkproj]`) with ＋ Project (`[data-rkprojadd]`), which
  open the card on the projects board (`rkOpenProject_`; "← Rocks" comes back, `S.leadBack`). The Rocks tab loads the meeting
  (`lmLoad_`) for its scorecard and board.
- **Rocks come from the scorecard**: a rock may name the scorecard number it moves (`scoreId`, kept by `rockSave_`; the form's
  `rkScorePickHtml_`, shown on the rock as 📊). Adding a department's rock offers ideas (`rkSuggest_`, `[data-rksug]`): the
  scorecard's numbers off track last week, and that department's ministries behind on their goals (from the league table).
- **The quarter's end**: in a quarter's last three weeks the Rocks tab leads with "Qn ends in n weeks — plan Qn+1's rocks"
  (`#rkPlanNext`); on Next, each department offers this quarter's unfinished rocks to carry over with a tap (`[data-rkcarry]`, a
  new rock in the next quarter, its `scoreId` kept).
- **The league table** (`lmLeagueHtml_`, `#lmLeague`, under the meeting's Scorecard, `lgRows_`): every ministry on the campus with
  weekly goals (`sbdGoals_`) or quarter goals (`qgoals`) — last week's goals hit and the quarter's goals on pace, ranked, 🥇🥈🥉,
  "n more ministries have no goals yet". The scorecard's own numbers stay the same quarter to quarter.
- tests: test-lead-meeting, test-lead-board, test-rocks (server); test-lead-meeting-ui, test-lead-board-page, test-lead-roles-ui,
  test-rocks-ui, test-board-room-ui (pages). Khmer §173.
- **Meeting | Board** (Dec 2026, Andrew: "where's the kanban board? … good to look at not only when you start a meeting … in the
  meeting tab, there will be a tab that says board"): a switch on top of the Meeting tab (`leadSegHtml_`, `#leadSeg`,
  `[data-leadseg="meet|kanban"]`, a `ctSeg`), shown over the meeting's page but not inside one of its parts. Board is
  `S.leadTab='kanban'`: the whole Kanban (filter All) with no back row; bindLead_ loads `S.lead` for it as for any board view.
  In the Advisory Board's room the second half reads "Issues and To-Dos".
- **Agenda items, not "issues"** (Andrew: "we discuss issues and problems … but also events, base finances, upcoming schools,
  staff, base structure, projects … we used to call them agenda items … simple and easy … flow together"): every card that isn't
  a project is an **agenda item**, on screen "Agenda" (the hub row, the board's filter, the card form's type, the meeting's sixth
  part — `LM_INFO.issues`, key unchanged). A card may say what it is about, `topic` (`LEAD_TOPICS` in api.js = `LM_TOPICS` in
  27-meeting.js: issue (Problem) · event · money · school · staff · structure · project · other; '' = not said; kept when not
  sent): small chips on the quick add (`[data-lmkind]`, `T.addKind`) and the card form (`[data-lftopic]`), a tag on the card and
  in the meeting's list (`lmTopicTag_`, `[data-lmtopictag]`), and chips on the board's Agenda view (`[data-leadtopic]`,
  `S.leadTopic`). What the scorecard, rocks and to-dos drop in is tagged Issue (the topic `issue` read "Problem" until Dec 2026). In the meeting's Agenda part a project that needs
  the team comes in with one tap (`#lmBring`, `[data-lmbring]` → an agenda item tagged Project). "Agenda items, projects, to-dos:
  what goes where?" is one folded card under the hub and the board (`lmWhatHtml_`, `#lmWhat`). Identify / Discuss / Solve now
  reads "What do we really need to decide?" and "Decided — write it on the card"; the IDS server handlers are unchanged.
- **Tuesday's staff meeting, planned at the end** (Andrew: "at the end, you will be able to plan the tuesday staff meeting and
  able to copy and paste to send to our leadership groupchat"): the wrap-up has "📋 Plan Tuesday's staff meeting"
  (`lmStaffHtml_`, `#lmStaff`, not in the board room): the day (the next Tuesday after the meeting, `lmNextTue_`), time and
  place (carried over from the last plan), who leads, translates and leads worship, the agenda (`#lmSpAgText` / `#lmSpAgAdd`,
  `[data-lmspdel]`, ≤15) and a note. Kept as `run.staffPlan` (`leadMeetUpdate({staffPlan})` → `cleanStaffPlan_`) and in the
  meeting's record (`leadMeetEnd` → `rec.staffPlan`). Typing never redraws: each box saves 700 ms after the last key
  (`lmSpChanged_` → `lmSpSend_`, `S.meetSpPend` laid back over any answer in `lmApply_`). The message (`lmStaffText_`, `#lmSpText`)
  is the plan plus the meeting's "what to tell our teams" as the announcements → **Copy for the group chat** (`#lmSpCopy`),
  Share, Telegram (`#lmSpTg`); Past meetings show it with Copy (`[data-lmspcopy]`). Khmer §178.

## EOS words in Khmer: one wording everywhere (Uriah, 24 Dec 2026)
On track = ដើរតាមផែនការ, off track = មិនដើរតាមផែនការ (it had six wordings), in km.js and every inline {en, km}. Check-in, as a part of a meeting, =
សួរសុខទុក្ខ ("ask how everyone is": `lmName_`, `DM_TX`) — people's own check-in forms (weekly, 1-on-1) keep ការរាយការណ៍, which a native speaker reviewed.
Rocks ថ្មធំ · Scorecard តារាងពិន្ទុ · Issues បញ្ហា · Tasks កិច្ចការ · Projects គម្រោង. Still drafts: ask a native speaker about ថ្មធំ first. A new screen uses these words.

## The leadership meeting (teams/27-meeting.js, Nov 2026, Uriah)
"We want to move more to an EOS-style leadership meeting, and still use our Kanban board … we need a little more training
to do the meeting well … who's going to lead the Tuesday morning leadership meeting, topics and all that … where everyone is
clear on their departments … rocks." A weekly 90-minute meeting in seven parts, built ON the board, its tasks and the
Tuesday schedule — nothing of those was replaced.
- **Where**: Campus Leadership → Board → **Meeting** (`S.leadTab='meet'`, the first of `[data-leadtab]` meet · board · tues ·
  notes; the Board tab still opens on the Kanban — every older test lands there). `leadMeetHtml_` / `bindMeeting_`
  (`#leadMeet`). One `getLeadMeeting` when it opens (→ `S.meet`, and `S.lead` from its `board`, so `bindLead_` asks nothing
  more); nothing on the boot. The Overview has a way in: its one meeting card (`#lbTues`, with `#lbMeetGo` "Open the
  meeting" — since Nov 2026; before that a separate `lmOverviewHtml_` line: "Next meeting ·
  {day} {date}", who leads; `#lbOkrTile` / `#lbBoardTile` untouched).
- **The page, no meeting running**: the head (`.lmHead`: next date, "Led by" from the schedule or `#lmPlanWho`, **▶ Start the
  meeting** `#lmStart`, `#lmSetOpen`), the folded guide (`#lmGuide`: the seven parts, "Rules of thumb" `LM_GUIDE`), one line
  to add an issue from anywhere (`#lmIssueText` / `#lmIssueAdd` → `lmDrop_` → `saveLeadCard` into the first column), then
  `[data-lmsec]` score · rocks · headlines · todos · past (`S.mt.sec`), and the fine print (`#lmFine`).
- **The meeting day is a setting** (`#lmSettings`: `#lmSetDay`, `[data-lmsetmin]`, `#lmSetSave` → `saveLeadMeetSettings {day,
  minutes}`): `meetDay` (0–6, Tuesday = 2 by default) lives on the **board doc** (`getLeadDoc_`, `leadOut_`) because the
  schedule does; `saveLeadTuesday` takes only that weekday; changing it moves the weeks still to come onto the new weekday in
  the same Monday–Sunday week. The "Tuesday" tab's label, its eight dates (`leadTuesdays_`, `leadMeetDay_`, `leadDayDate_`
  in 04) and the Overview's card follow it; on Tuesday the reviewed Khmer strings are used as before.
- **Scorecard** (`#lmScore`, `lmScoreHtml_`): up to 15 weekly numbers — name, owner (ppick `lmso`), goal with ≥ / ≤, and
  typed by hand (`[data-lmval="id|YYYY-W"]`, saved on change) or **linked to a ministry's metric** (`[data-lmsrc="metric"]`,
  `[data-lmsf="dept|ministry|metric"]`; read from `entries` through `withTeamRows_` and `yearOf_`, this campus, never a
  `SENSITIVE` metric). Thirteen weeks newest first (`.lmWk`, `on` / `off` with ✓ / ✗ in `.lmMark`, so colour isn't the only
  sign). In the meeting: last week's number, "On track" / "Off track", and `[data-lmscoredrop]`.
- **Rocks** (`#lmRocks`): the quarter's priorities by person, the team's first (`[data-lmrockowner]`, owner '' = the whole
  team), this quarter or the next (`[data-lmrq]`; the app's 13-week quarters, `meetQ_`), an optional OKR objective (its
  progress bar), status `[data-lmrockst="id|on|off|done"]`, a note; off track → `[data-lmrockdrop]`. Rocks sit beside OKRs.
- **Headlines** (`#lmHeads`): good / hard (`[data-lmhk]`), one line, anyone on the team, all week; read in the meeting and
  archived into its record.
- **To-dos** are the board's little tasks (`lmTodoWeek_`, mirrored by the server's `meetTodoStats_`: done since the last
  meeting, or open and due by today; an undated open one once older than that meeting; never one made in the meeting going
  on): tick (`[data-lmtick]` → `saveLeadTask`), "n of m done" against 90% (`#lmTodoPct`), **Carry it on a week**
  (`[data-lmcarry]`: due + 7, and `run.carried` keeps it counted as not done) or drop to Issues. A new one
  (`[data-lmtodoin]` / `[data-lmtodoadd]`, owner ppick) → `leadMeetTodo` → `saveLeadTask` on the issue's card, else on the
  meeting's own card ("Meeting to-dos", `todoCard`, never in the first column), due in seven days — so it is in the
  Leadership team's GP Tasks list, that person's Inbox and the calendar.
- **Running it** (`#lmRun[data-lmpartnow]`, `lmRunHtml_`): one part a screen — `LM_PARTS` checkin 5 · score 5 · rocks 5 ·
  headlines 5 · todos 5 · issues 60 · wrap 5 (minutes editable). A sticky bar: "Part n of 7", two clocks (`#lmPartClock`,
  `#lmTotalClock`, `lmTick_` every second with no render; `.over` = amber, never blocks), the seven dots (`[data-lmpart]`),
  "Led by …", **Check again** (`#lmRefresh`), two coaching lines (`.lmDo` / `.lmDont`, `LM_INFO`), `#lmBack` / `#lmNext`,
  `#lmEnd` on the last, `#lmCancel` (gpAsk_; no record). The state is on the server (`run`), so another phone shows the same
  part on opening, on Check again, and when it comes back to the front — no polling, no sockets. Quick taps (who is here
  `[data-lmhere]`, the ranking) go through `lmPatch_`: shown at once, sent together 350 ms later.
- **Issues** are the Kanban's first column: tap up to three to rank them (`[data-lmrank]`, `.lmRank`, `run.top`), the day's
  schedule topics offered as issues (`[data-lmtopic]`), **Work on number 1** (`#lmWork`) → `#lmIds`: Identify (`#lmIdentify`),
  Discuss, Solve (`#lmDecision`, to-dos for that card) → `#lmSolve` → `leadMeetSolve`: "❓ issue / ✅ date — decision" is
  appended to the card's notes and the card moves to the finished column through `saveLeadCard`. `#lmIssueBack` leaves it.
- **Wrap up** (`#lmWrap`): the new to-dos, "What do we need to tell our teams?" (`#lmMsgText`, `run.messages`), a 1–10 rating
  each (`[data-lmrate]`; your own, or everyone's for whoever leads or started it, or an admin), `#lmAvg`. **End** writes the
  record: date, leader, who was there, minutes per part, to-dos done %, issues solved with decisions, new to-dos, headlines,
  messages, ratings and average. **Past meetings** (`#lmPast`, `.lmPastItem`, `#lmTrend` — the last twelve averages).
- **Server** (api.js "the leadership meeting"; `leadAuth_` = `canLead_`, so applicants and everyone outside Campus
  Leadership are refused): blob `leadMeet:<campus>` = {minutes, score, rocks, headlines, todoCard, run, past} written with
  `mutateKey_` (`meetMutate_`). `getLeadMeeting`, `saveLeadMeetSettings`, `saveLeadScore` / `deleteLeadScore` /
  `saveLeadScoreValue(id, 'YYYY-W', value)`, `saveLeadRock` / `deleteLeadRock`, `saveLeadHeadline` / `deleteLeadHeadline`,
  `leadMeetStart` (one at a time; a second Start joins), `leadMeetUpdate({part, present, leader, top, issue, identify,
  carried, messages, rating, ratings})`, `leadMeetTodo`, `leadMeetSolve`, `leadMeetEnd({cancel})`. Each answers with the
  whole meeting (`meetOut_`; `board` too when it changed the board). In the preview (`demoCall`) only `getLeadMeeting` runs,
  and the made-up person isn't in leadership.
- **Training, in our own words**: the guide, the coaching lines and the rules of thumb are YWAM GP's own. "EOS" and "Level 10
  Meeting" are trademarks of EOS Worldwide and their materials are copyrighted — never paste any of it in; on screen it is
  the "Leadership meeting", and `#lmFine` says it follows the widely used "Level 10" format and isn't affiliated. Keep it.
- Drafts are in `S.mt.d` (`[data-lmd]`), forms in `S.mt.scoreForm` / `rockForm` / `set`: typing survives every redraw.
- tests/test-lead-meeting.mjs (server), tests/test-lead-meeting-ui.mjs (the real api.js: set up, a whole meeting on two
  phones, Khmer, 320px, a wide screen). Khmer: docs/khmer-needed.md §142. sw.js SHELL v33.
- **Since the whole app moved to rocks (the next section)**: the meeting's "Scorecard" reads **Scorecard** (ids keep `score`);
  its rocks ARE the app's rocks for dept Campus Leadership with no ministry — `saveLeadRock` / `deleteLeadRock` write the one
  `rocks` store (`leadMeet:<campus>.rocks` is left as it was and no longer read once the store is seeded), `lmRockHtml_` is
  `rockHtml_` with the `lmrock` prefix, and the rock form no longer asks "Moves forward which OKR?".

## Rocks and tasks, joined — in beta, part `rocktasks` (teams/69-rocktasks.js; api.js rockTasksSync_, Dec 2026, Uriah)
"If we have a bunch of rocks that are disconnected from our to-do list … our EOS meeting needs to update and push the rocks … changing
the view from Kanban to timeline to list." One set of rocks and tasks, read by GP Tasks, the Rocks tab and the leadership meeting.
- **A GP task may belong to a rock** (`rockId` on the task, `gptTaskOut_` sends it). `saveGpTask {rockId}` (only while `betaOk_`
  'rocktasks'; `rockForTask_`: a rock the person can see, this quarter or next, else `no_rock`; '' takes it off). A NEW task with a
  rock and no list goes in the rock's own team's list — the ministry's, the department's, the Leadership team's (`gptMinList_`), or
  my Inbox for a rock of my own or YWAM GP's — given to the rock's owner unless someone is named.
- **A rock with tasks is as far along as its tasks** (`rockTasksSync_(d, rockIds)` after saveGpTask, deleteGpTask, a board task's
  tick — `gptFromLeadTask_` — and `leadMeetTodo`): `taskN`, `taskDone`, `pct` = done / all, status done at 100% and back to on track
  below it; requests and declined tasks don't count; never fails the save it follows; not in the board room. Those answers carry
  `rocks` (`gptTake_` → `rocksTake_`). The meeting reads the same `rocks` store, so it shows it. `getRocksNow(user, pin)` reads them
  again (the page's `rtRefresh_`, after a tick in the meeting).
- **A meeting task can be for a rock**: `leadMeetTodo {rockId}` puts the rock on the to-do's GP task; the meeting's new-task row has
  the picker (`rtMeetPickHtml_`, `data-lmd="rock:<key>"`).
- **Leadership only** (Uriah, the same day: "stop working on the ministry page … just the leadership meeting"): `rtHere_()` — the part is on
  AND the page open is Campus Leadership's own (My Ministry, dept Campus Leadership: its Rocks tab and the Meeting). A ministry's Rocks
  tab is as it was: no switch, no tasks under a rock.
- **The page** (`rtHere_()`): every rock `rockHtml_` draws there (the meeting's `lmrock` too) has `rtRockHtml_` —
  `[data-rtbox]`, the head `[data-rtopen]` "n of m tasks done", its tasks (`.rtTask`, tick `[data-rttick]`), one line to add
  (`[data-rtadd]`, `[data-rtaddbtn]`); a rock with tasks has no slider. The Rocks tab has **List | Board | Timeline** (`#rtSeg`,
  `[data-rtview]`, `gp-rt-view` on the phone; `rtRocksFor_`: Campus Leadership's own and every department's): Board `#rtBoard`, four columns `[data-rtcol="none|on|off|done"]` (`rtCol_`), cards `[data-rtcard]`, scrolling
  sideways inside itself; Timeline `#rtTl`, the quarter's 13 weeks, a bar a rock filled to its %, today's red line, a dot a dated
  task (late ones red). A tap on a card or row opens the rock under it (`#rtSel`: `rockHtml_` with its status buttons and tasks).
  GP Tasks: a task's chip `.rtRockChip`, the sheet's picker `select[data-gptd="rockId"]` (`rtDetailLineHtml_`). One listener on the
  document binds all of it. Words inline {en, km} (`RT_TX`), Khmer a draft.
- Not built yet: dragging a card between columns, a status on each task (To do / Doing / Done), typing a date in words, repeating tasks.
- tests/test-rock-tasks.mjs (server), tests/test-rock-tasks-ui.mjs (`RT_SHOTS=<folder>`). sw.js SHELL v82.

## Projects and issues — in beta, part `projects` (teams/71-projects.js; api.js "Projects", Dec 2026, Uriah)
"Rolling the rocks and tasks into a Project Management tool … switch between kanban and list view and has some of the projects as rocks and
leaves others as just projects, also … an issues list … issues can become projects or rocks as needed."
- **Where**: GP Tasks has one row, Calendar | Tasks | Projects | Issues (`ctSegHtml_` → `pjSegHtml_`, `#pjSeg`, `[data-pjpart]`; with `calhome` on, no
  Calendar), `S.view='projects'` (`?view=projects`), `S.pj`. Also the Rocks tab ("See rocks and projects together", `[data-pjteam]`), My Home's Rocks page
  (`#pjHome`, my open projects from the boot's `proj` → `S.projGlance`) and the Beta page. Not in the tasks app, nor for students, guests, teams or the board.
- **Easier to use** (Dec 2026, Uriah: "it looked just a little messy … improve the ease of use layout"; where the notes below differ, this is how it is):
  opens on the **List**: two tabs, 🪨 Rocks | 📁 Projects (`[data-pjpane]`), and a swipe goes between them following the finger (`#pjList` is a scroll-snap row of two
  `.pjPane`s, `pjSlide_`; `#pjLine` under the tabs moves with it; the one not shown is `inert`; `T.pane`). Stuck and late first; next quarter's, last quarter's and Done
  folded (`[data-pjgroup]`). ＋ starts on the kind being looked at. A row (`[data-pjitem]`): its name opens the sheet (`[data-pjcard]`), where it stands is a chip that changes on the spot
  (`[data-pjstat]` → `[data-pjmv]`), its progress folds out its tasks to tick and add (`[data-pjfold]`, one row at a time, `T.exp`, `pjAt_`). ＋ is the round
  corner button (`#pjPlus` → the sheet `#pjAddSheet`). The **Board** on a phone is one full column at a time (`.pjTabs [data-pjtab]`; hold a card and drop it
  on a word), four columns to drag between and the All · Rocks · Just projects filter from 700px. The sheet has tasks right under where it stands and a
  rock with no tasks its slider (`data-pjpct`). An issue has one button, **Decide** (`[data-pjdec]` → `.pjChoices`).
- **One set of cards**: rocks stay in the one `rocks` store (this quarter's and next), ordinary projects in blob `projects`; both are To do · Doing · Stuck · Done.
  A rock's column: done / off → stuck / any progress or `stage:'doing'` → doing (`pjRockCol_`; `rockSave_` keeps `stage`). **Board** (`#pjBoard`,
  `[data-pjcol]`, `[data-pjcard="rock|id"]`; drag with a mouse at once, with a finger after a 350 ms hold — `bindProjects_`) or **List** (`#pjList`,
  `gp-pj-look`); whose work (`#pjTeam`: my teams and mine · just mine · a team), All · Rocks · Just projects, ＋ (`#pjPlus`). A card opens a sheet
  (`#pjSheet`): name, where it is, who, due, notes, its tasks, Make it a rock (this or next quarter) / just a project. Text typed there is saved by Save, ← or any
  other tap in it (`pjTyped_`). Last quarter's unfinished rocks: `#pjLeft`, carry on or just a project (`fromRock`; the old one stays as history).
- **Issues** (per team): → Project, → Rock, ✓ Solved with what was decided. **Campus Leadership's are the meeting's own agenda cards tagged Issue** (ids `lc:<card>`; Dec 2026, Andrew: never its events, finances, schools or untagged items — `projLeadCards_` reads `topic === 'issue'`): added here
  they are on the agenda, settled here the card goes to the finished column with a line saying how. The board's project cards show here to read only.
- **Server**: `getProjects`, `saveProject`, `deleteProject`, `saveIssue`, `deleteIssue`, `projConvert({kind, id, to, year, q})` — all through `projAuth_` (err `beta`)
  and `mutateKey_`. Who sees and changes (`projTeam_`): the team, as its GP Tasks list (`gptIn_`), Campus Leadership of the campus, admins; `_me` only its owner.
  Turning one into the other makes the new one first, then moves the tasks, then takes the old one away. A task has `rockId` or `projId`, never both; a
  project's task counts are worked out on every read.
- **Pushing an issue up** (Uriah: "push the issue up to the department leader … and the department leaders … to the campus leadership team"):
  `issueMove(user, pin, id, 'up'|'back')`, one step at a time. `level` '' → 'dept' (its team; the department's director is pushed `issueUp` and gets a bell
  item, `pjNotifItems_`; none named → the Campus Directors) → 'lead' (Campus Leadership only: a card on the meeting's agenda, `cardId` / `fromIssue`). It never
  shows to the department's other ministries. While the meeting has it nobody else settles it (`with_lead`); once its card is finished, the team reads what was
  decided (`projFromCard_`, worked out on read). At 'dept' only Campus Leadership turns it into something — the department's; the writer is told (`issueSettled`).
- **My Home's four boxes** while this and `home` are on: GP Tasks (named so since Dec 2026, Andrew; `data-hmw="rocks"`, `pjHomeBox_`: rocks, my projects and to-dos; its page adds
  `#hmToday`) · Weekly goals · Issues (`pjIssueBox_`, opens the list) · Scorecard. The boot's `proj` = {mine, issues, issueN, up}.
- **Weekly goals from the list**: `#goalPick` on the goals card → a goal with `ref` 'rock|id' / 'project|id' / 'task|id' (`[data-goalref]` opens it). A task's goal and the
  task finish together (`goalTicksTasks_`, `goalFollowsTask_`); a rock's or project's goal has its own slider — the week's part of it.
- **A leader's Issues are the leadership team's alone** (24 Dec 2026, Andrew: "make sure that what I see now it's only the issues discussed in our
  leadership team and that it doesn't show in the staff pages"): for Campus Leadership and admins (`pjIssLeadOnly_` = `pjLeads_`) the Issues page
  and My Home's Issues box show only Campus Leadership's issues of their campus — the meeting's agenda — with no team picker (`#pjLeadOnly`);
  `projGlance_` sends them only those. Nobody outside Campus Leadership is sent leadership's issues (`projLeadCards_` only for `canLead_`).
- A department's own weekly meeting reads this same list: see "The department meeting".
- `rocktasks` (the leadership Rocks tab's own views) is unchanged and can go once this is opened.
- tests/test-projects.mjs, tests/test-projects-ui.mjs (`PJ_SHOTS=<folder>`). Words inline {en, km}, Khmer a draft. sw.js SHELL v84.

- **Tasks and Projects are the same thing, a list and a board** (24 Dec 2026, Uriah: "if you click on projects, it's actually the same thing, but
  just in a board … as soon as you add a list, it becomes one of the projects"; replaces the above where it differs). One row of tabs on both pages
  (`pjTabsHtml_`, `pjTabKeys_`): All (Projects only), Inbox, my teams' open rocks 🪨 and projects 📁, my lists, ＋ New project (`#pjNewTab`; a plain or
  shared list is ⋮ → New list). The open tab is `S.wk`: 'all' | '' (the list in `S.gptList`) | 'project|id' | 'rock|id', kept when switching pages. Tasks shows it
  as a list (`pjTabListHtml_`), Projects as To do · Doing · Stuck · Done (`pjTabBoardHtml_` → `pjBoardHtml_`, cards `task|id`). A task keeps `stage`
  (doing | stuck; to do = none; done is `done`), set by dragging, or in its sheet (`#gtStage`, `[data-pjtstage]`). A project's head has Details
  (`[data-pjdetail]` → `#pjSheet`). On All a tap on a card opens its tab; Board | List there (`gp-pj-look2`, Board first). My Home's Projects box opens
  this page (`pjToProjects_`), with "My rocks this quarter" to the old one (`[data-pjmyrocks]`).
- **One page, List | Board** (the same day, Uriah: "instead of having it as tasks and projects, if it was just projects with lists or a board view"): the row on top is
  Calendar | Projects | Issues (no Tasks), and every tab has List | Board (`pjLookHtml_`, `pjLook_`, `pjPlace_`; remembered). Underneath, a tab as a list is still
  `S.view='tasks'` (GP Tasks' own page), All and every board `S.view='projects'`. The Inbox stays the first tab after All: loose tasks land there.
- **Talking makes projects** (`voiceTasks` with `opts.projects`, only while Projects is on: `VOICE_SCHEMA_PROJ`, `<projects>` J1…, new ones N1…): the review
  groups tasks under each project (`.gvProj`, its name and team can be changed, untick it and its tasks go to their list); Add makes the project first.

## GP Tasks with four tabs — in beta, part `gptabs` (teams/90-gptabs.js; api.js gptLinks_, Dec 2026, Andrew)
"The tasks its own thing, but still linked to the projects … underneath it shows in small text what rock or project is linked … when you mark a
task, it moves the progress bar … the separate GP Tasks app … just tasks and the calendar … but still integrated and connected." From the
preview he approved (artifact "Projects & tasks — tasks, projects, rocks, issues").
- **Main app** (`g4On_()`: the part on, `pjOn_()`, not the tasks app): `ctSegHtml_` draws `g4SegHtml_` — ✅ Tasks · 📁 Projects · 🪨 Rocks · ⚠️ Issues
  (`#g4Seg`, `[data-g4part]`), 📅 (unless `calhome`), ❓ What's what (`[data-g4help]` → `#g4Help`, drawn outside the page) and 🌗.
  - **Tasks** = GP Tasks' own page with its lists as before; the Projects beta's one row of list / project / rock tabs stands aside
    (`gptPjRow_()` in 12-tasks.js).
  - **Projects** (`S.view='gp4'`, part projects): my teams' projects (`pjShown_ 'mine'`), List | Board (`[data-g4look]`, `gp-g4-look`; To do ·
    Doing · Done worked out from its tasks, `g4Col_`), a project's page (`[data-g4open="project|id"]`): its rock (`#g4RockSel`), bar
    (`#g4Cnt`), tasks as List | Board (`[data-g4inlook]`, ▶ Start / ✓ Done `[data-g4mv]`), `#g4TaskIn` adds one (`saveGpTask {projId}`: the
    server puts it in the team's list).
  - **Rocks** (part rocks): this quarter's (and next), a rock's page: its projects and its own tasks (`rockId`).
  - **Issues**: the Projects beta's Issues page under the same row. Projects' own page opened elsewhere goes here (`g4Redirect_`: My Home's
    GP Tasks box → Tasks, others → Projects).
  - ＋ (`#g4Plus`) opens a box in the middle of the screen (`#g4Box`): a project (with a rock, `#g4BoxRock`) or a rock (my ministry's).
- **Both apps** (`g4LinkOn_()`): under a task, `g4LinkHtml_` — 🪨 rock and 📁 project in small text (`.g4Links`, `[data-g4go]`), from getGpTasks'
  **`links`** (`gptLinks_`: {proj: {id: {title, n, done, pct, rockId}}, rock: {id: {title, pct, n, done, q}}}, only what the person may see).
  The separate app opens a small sheet (`#g4Mini`, its bar, "See everything in the YWAM GP app" → `teams.html?view=gp4&open=k|id`). Ticking
  a task says how far its bars moved (`g4Ticked_` / `g4Took_` from `gptTake_`). getTasksBoot carries `beta`.
- **Server**: `gptabs` opens `projects` with it (`betaOk_`, `betaOut_`). A project may be part of a rock of its own campus (`saveProject {rockId}`,
  `no_rock`); `rockTasksSync_` counts the tasks of a rock's projects too (and after saveProject / deleteProject / a task of such a project).
- **Rocks & Projects are one tab** (Dec 2026, Andrew after talking with Uriah: "rocks are projects, they're just bigger projects … the big
  priority projects for that quarter"; this replaces the Projects and Rocks tabs above): Tasks · **Rocks & Projects** (`rp`, `g4RpHtml_`) ·
  Issues. On top: **Whose** (`#g4Team`: my teams, just mine, each team `pjTeams_()` offers — filtered by `pjShown_`), **Both | Rocks |
  Projects** (`[data-g4show]`, `T.show`, `gp-g4-show`), **List | Board | Timeline** (`[data-g4look]`, `gp-g4-look`). List (`#g4RpList`):
  each rock (this quarter's, then next's tagged Qn) with its projects under it (`[data-g4rpgroup]`), then projects on their own. Board
  (`g4RpBoardHtml_`): rocks and projects in To do · Doing · Done (`g4RockCol_`, `g4Col_`); a tap on a card (`[data-g4exp]`, `T.exp`) shows
  its open tasks right there to tick, with Open › to its page; one column a screen on a phone (scroll-snap), three side by side on a
  computer. Timeline (`g4RpTimeHtml_`, `#g4Tl`): the quarter's 13 weeks, a rock across the quarter, a project from the day it was made to
  its due day, a dot a dated task, today a red line; opens scrolled to today. ＋ asks Project | Rock (`[data-g4boxkind]`); a rock goes to
  the team chosen in Whose. A rock's page has ＋ New project in this rock (`#g4NewInRock`), and a new project opens on its page, ready for
  its first task. Old links to `projects` / `rocks` land on the tab. The Tasks tab is GP Tasks' own page, unchanged; the Calendar stays a
  button beside the tabs (tasks with a day show on it). Icons are drawn in the GP Tasks logo's style (`g4Ico_`).
- tests/test-gp-tabs.mjs (server), tests/test-gp-tabs-ui.mjs (`G4_SHOTS=<folder>`). Words inline {en, km} (`G4_TX`), Khmer a draft. sw.js SHELL v98.

## Every list is a project — in beta, part `onelist` (teams/92-onelist.js, Dec 2026, Uriah)
"I'm worried about people just worrying about tasks and not connecting the tasks to the projects … the inbox for whatever random tasks … every
time you made a new list, that list would become a project" — and a list may be just for me. On top of `gptabs` (which it opens, with `projects`);
rejecting it on the Beta page brings Andrew's tabs back as they were. **Nothing new is stored**: a list is a project, a starred one a rock.
- **Tasks** (`olTasksHtml_`, from the top of `gptPageHtml_`; `#olTasks`) is GP Tasks as it always was — a first version drew a card a project, and Uriah
  didn't like it ("I don't like the new tasks list" … "like it in the old version"). One row of lists (`#olTabs`, `[data-oltab]`, `olTabs_`): 📥 Inbox
  (`#olInbox`, only tasks in no project — the red number too, `gptInboxCount_`; Inbox | This week), ★ this quarter's rocks, projects, another team's
  with something in it for me, then the teams' own lists (what is in no project yet) and any older ones (`list|<id>`), and **＋ New list**
  (`#olNewList`) always in sight at the end. Under it the open one, plain (`olListPaneHtml_`): everyone's tasks under their days, ＋ Add a task
  (`#olIn`; it is mine, `olForMe_`), Completed folded, Details › (the project's own page, or an old list's with its ⋮). A swipe goes to the next
  (`olStep_`). 📁 on a loose task (`[data-olput]` → `#olPutSheet`) puts it in a project. The round ＋ adds to the open list and says so in one line
  (`#olInLine`); a tap on that offers the others (`#olPick`).
- **＋ New list** (`[data-olnew]` → `#olNew`): a name and whose — my teams or 🔒 Just me (dept `_me`: only its owner is ever sent it, its tasks stay in
  their own Inbox list, and no team's numbers count it).
- **Projects** (`olProjPageHtml_`, from g4PageHtml_): one flat list, rocks first with On / Off track; Board and Timeline are 90-gptabs.js's. Opened
  (`olOneHtml_`): ⭐ Rock this quarter (`[data-olstar]` → `projConvert`; the due day is kept on the rock for when the star comes off), On track ·
  Off track · Done, its tasks, Change (name, day, who leads, delete), "Helps with ★" for a project tied to a rock before.
- **Server**: one of my own tasks put into a team's project or rock moves to that team's list (assigned to me if nobody was) — in my personal
  list nobody else saw it.
- The separate GP Tasks app is unchanged. tests/test-onelist-ui.mjs (`OL_SHOTS=<folder>`). Words inline {en, km} (`OL_TX`), Khmer a draft.
  sw.js SHELL v100.

## The department meeting — in beta, part `deptmeet` (teams/72-deptmeet.js; api.js "The department meeting", Dec 2026, Uriah)
"Make department meetings in the department directors tabs for their ministries to run a mini eos" — and "make sure that the meetings
interface uses all the same issues, rocks, scorecards … make sure they're linked". The leadership meeting's seven parts in 30, 45 (default) or
60 minutes, for a department's director and the leaders of its ministries.
- **Nothing is a copy**: rocks = the `rocks` store (the department's and each ministry's, `saveRock`); issues = the `projects` blob's (the Issues
  page); numbers = the director's own scorecard (`myScoreBuild_`, so a ⭐ is the same row Campus Leadership's meeting shows); tasks = GP Tasks in the
  department's list. Blob `deptMeet:<campus>` = {depts: {dept: {day, len, headlines, run, past, todos: [task ids]}}} holds only the meeting itself.
- **Issues travel up**: ministry → ↑ department leader (`level:'dept'`, seen by the director alone under "Pushed up to you") → **Bring it in**
  (`dm`, then everyone in the meeting sees it) → decided / project / rock / ↑ Leadership team (a card on their agenda) → what leadership decides is
  read back under "Sent to the leadership team" (`up`, `projFromCard_`, two weeks).
- **Who** (`dmCan_`): `run` — the department's director, the campus's Campus Directors, admins; `in` — whoever leads a ministry of it on that campus
  (read, headlines, issues, tasks, their own rating). Nobody else, and never the other campus. The check-in count and staff debt are left off this
  scorecard: ministry leaders are in the room.
- **Server**: `deptMeetGet(user, pin, dept)` ('' with several departments → `glance`, to pick), `deptMeetDo(user, pin, dept, op, x)` (start, update,
  headline, headlineDel, todo, tick, carry, bring, issue, set, end). Settling goes through saveIssue / projConvert / issueMove, so `projAuth_` also lets
  `deptmeet` in.
- **Where**: the `dmeet` tab (or icon) on a director's row, and on their board through Switch ▾; Campus Leadership's Meeting → Department meetings;
  "{Department} meeting ›" on a ministry leader's own page (`#dmWayIn`); `?view=deptmeet`. To open it to everyone, open `projects` too, or the
  Issues page and ↑ aren't there for the ministries.
- **⭐ Big 3 from the meeting** (Uriah: "assign our big 3 weekly goals for each person directly from the meeting outcome"): in the wrap-up of
  this meeting (`op 'big3'`, the director or the owner) and the leadership one (`leadMeetBig3`, beta part `projects`), a button on each new
  task with an owner puts it in that person's weekly goals (`big3Set_`: this week's, from Friday next week's — `big3Week_`), linked `task|id`, so
  finishing either finishes the other (`goalFollowsTask_` follows whoever has the task; `goalTicksTasks_` ticks the leadership board too).
  A free place only: three of their own → `goals_full`, nothing moved. Someone not in the meeting is told on their phone (`big3`).
- **Around the meeting** (teams/87-deptlook.js; api.js dmLook_ / dmGlance_, Dec 2026; the same beta part):
  - **What's waiting in our ministries** (`#dlLook`, on the meeting's page and in its Headlines part): `look` [{ministry, items [{k, n}]}] from
    `dmLook_` — what each ministry's own page already waits on (late tasks, stale rocks, Sports' practices and quiet players, students who
    stopped coming, late posts, churches due a visit, Community Night's empty jobs, outreaches with no result or leader, teams missing
    something, repairs, beds, schedules not out, lectures with no speaker…). Worked out on each full read, nothing stored, each store read in
    `dmTry_` so a bad one never stops the meeting. **Counts only, never a name or title** (the leaders in the room can't open each other's
    pages). A new kind: a key in `DM_WAIT` and `dmLook_`, its words in `DL_WAIT`. 🗒️ puts one on the issues list.
  - **Get ready** (`#dlPrep`, My Home, the day before and the day): my late tasks, my ministry's numbers off track, rocks untouched for a week;
    the bell and the daily phone reminder (`deptToday`) on the day. From the boot's `deptMeet` (`dmGlance_`: departments I direct or lead a
    ministry of — not merely may open — and only once a meeting there has begun; not after today's was held).
  - **What do I say?** (`DL_SAY`, folded in each part for whoever runs it) and **🎭 Practice run** (`dlDemoStart_`): the whole meeting with a
    made-up department on this phone alone — dmDo_, dmIssue_, dmLoad_ and dmRocks_ stand aside while `S.dm.demo`; nothing is sent.
- tests/test-deptmeet.mjs, tests/test-deptmeet-ui.mjs (`DM_SHOTS=<folder>`). sw.js SHELL v85.

## Rocks and the Scorecard (teams/28-rocks.js, Nov 2026, Uriah)
"I'm going to move OKRs to rocks. And we're going to move the KPI and numbers things to scorecard across our whole thing, as
the OKRs are too complicated. Across the whole app we're going to move away from OKRs and move to rocks and scorecard."
**Words**: on screen there are no OKRs, objectives or key results (but the folded "Earlier objectives"), no "KPI"; the
quarter's priorities are **Rocks** (ថ្មធំ), a ministry's weekly numbers page is its **Scorecard** (តារាងពិន្ទុ). A single figure
is still a number (or a metric, in the editor). Code names, blob keys and handlers kept their names: the tab keys are still
`okr` / `okrs` / `numbers`, the tile `#lbOkrTile`, `S.view==='okr'` still lands on the tab. tests/test-okr-easy.mjs reads
the source and fails if the old words or the old page code come back.
- **A rock**: `{id, campus, dept, ministry ('' = the department's, or leadership's own), owner (staff id, '' = the team's),
  year, q, title (≤120), status on|off|done, note (≤1200), by, at, updated, updatedBy, fromOkr?, fromLead?}`. Quarters are the
  app's 13-week quarters of the week year (`meetQ_`, `rkQ_`); this quarter and the next can be written, an earlier one is
  history (`err:'past'`, admins too). "On track" counts everything not off.
- **One store for the whole base**: blob `rocks` = `{rocks, seeded}`, `mutateKey_` (`rocksMutate_`). `saveRock(user, pin, x)` /
  `deleteRock(user, pin, id)` answer `{ok, saved, rocks}` (every rock). In `BOOT_KEYS` with `leadMeet:<campus>`.
- **Who reads**: every staff member, every rock on both campuses — the boot's `rocks` (`S.rocks`, `rocksAll_()`). **Not in
  the public `getData`** (it answers anyone on the internet; objectives were in it, but rocks carry notes and owners, and
  the meeting's rocks were never public). A board member gets `{id, campus, dept, ministry, year, q, title, status}` in
  `getYwamGp` (`S.org.rocks`) for the quarter report. Applicants, students, guests: none.
- **Who writes** (`canWriteRock_`, mirrored by `rkCanWrite_` only to decide what to draw): an admin any; Campus Leadership
  their campus's leadership rocks; anyone their own campus + department's (a ministry's or the department's — as objectives
  were); a ministry's people (main or other), its leader and its department's director that ministry's (`canLogFor_`). The
  campus and department are checked against the **staff record**: a new rock with no place named is the caller's own, a
  payload naming another is refused, and an existing rock stays where it is (its place is never taken from the payload).
  Ten a person a team a quarter (`ROCK_MAX.each`).
- **What was there before is moved once and never deleted** (`rocksSeed_`, `ROCKS_START` = 2026 Q4, the quarter the app
  moved in): each objective of that quarter (and one written since it began for Q1 2027) is a rock `rk_o_<objective id>` in
  the same campus + department — a ministry's only when every linked key result read that one ministry — status done at
  100%, else on track, its key results as lines of the note ("• text — 60%", by `okrKrPct_`, the server's copy of
  `krProgress` with `modeOf_` / `LATEST_SET_` mirroring taxonomy.js; test-rocks checks the copy). The leadership meeting's
  own rocks come across with their ids. **Until the first write this is worked out on every read and nothing is stored**
  (a page open writes no blob — test-boot); the first `saveRock` / `saveLeadRock` stores it inside the same `mutateKey_`
  and sets `seeded`, so two phones at once make nothing twice, and a moved rock deleted later stays deleted. The `okrs`
  blob and `leadMeet.rocks` are untouched; `getData` still sends `okrs`, shown read-only as **Earlier objectives**
  (`rkEarlierHtml_`, `#rkEarlier`: the ones no rock came from — title and final %).
- **Drawn one way** (`rockHtml_(r, {p, edit, meeting, drop, who, where})`): the meeting's look — `.lmRock`, three `.lmSt`
  buttons (✓ On track · ✗ Off track · ★ Done, `data-<p>st="id|on"`), Edit (`data-<p>edit`); read-only it is one badge
  (`.rkBadge`).
- **How far along — a slider** (Nov 2026, Andrew: "easier to input and with slider bars like we have for the health check
  in"): a rock carries `pct` (0–100, steps of 5; `rockPct_` on the server: sent → kept to the nearest 5, not sent → kept,
  marked done with none sent → 100; a moved objective starts at its old %). Each rock has the weekly goals' slider
  (`.gSlide.rkSlide`, `data-<p>pct="id"`, `rkPctHtml_`; read-only a thin bar and the figure, `.rkPctRead`), bound by
  `rkBindSliders_(p, save)` (bindRocks_ and the meeting's binder) — paints as it moves, one save on release, guarded by
  `gpSlideGuard`. 100% makes it done; out of done goes to 90 / on track (`rkPctStatus_`). The form has the slider too
  (`data-rkfpct`); a team's heading says "n of m on track · p% done" (`rkAvgPct_`). Old rocks without `pct` read 100 when
  done, else 0 (`rockPctOf_`). The board's copy (`getYwamGp` rocks) carries `pct`. Khmer §150. `p` is `rock` everywhere and `lmrock` in the meeting. A note of three lines or more folds to its first.
- **Where**: My Ministry → **Rocks** (`rocksTabHtml_(sel)`, `#rocksTab`) for every ministry and tool: This quarter / Next
  (`[data-rkq]`), the ministry's rocks (`[data-rkscope="campus|dept|ministry"]`, "n of m on track"), one line to add
  (`[data-rkadd]` + Enter or `[data-rkaddbtn]`; the owner is me), the department's own under it ("A rock for the whole
  department", `[data-rkaddopen]`), a rock's form in its place (`#rkForm`: title, owner by the people picker `rko`, note,
  `#rkSave`, `#rkDel` through gpAsk_). Campus Leadership's tab: leadership's rocks by person, the team's first
  (`rkLeadGroupsHtml_`) — the same ones the meeting shows — and for a department's director that department's. Everyone
  outside leadership: **Leadership's rocks** to read (`#leadRocks`, `[data-leadrocks]`). Admins: **Every department's
  rocks**, both campuses, folded (`#adminRocks`, `S.adminRockAcc`, `#rkAdmCampus` / `#rkAdmDept` / `#rkAdmTitle` /
  `#rkAdmAdd`). A teammate's page: `rocksPersonHtml_` (their focus, their own rocks, their ministry's). Leadership's
  Overview tile (`rkLeadTile_`), the department pulse (`rkPulse_`: "3 / 4 on track"), the meeting notes' line
  (`leadRocksLineHtml_`), the quarter report (`rkReportHtml_`; a quarter from before rocks shows the objectives it had),
  Admin → Loose ends (this quarter's open rocks not updated in 30 days — `adminLooseEnds.rocks`). Drafts are in `S.rk`
  (typing survives a redraw).
- **The Scorecard** (the tab key is still `numbers`): on top, the board (`scoreBoardHtml_`, `#scoreBoard`): "n of m on
  target this week" (`#sbdHeadline`), each number (`[data-sbdrow]`: those with a goal first, then those with figures; six
  shown, `#sbdAll`) with its goal ("≥ 150"), the week's figure and ✓ / ✗ / – (`.sbdMark`, with an aria-label — never colour
  alone), and thirteen weeks of marks (`.sbdC`, the page's week last); a number with no goal shows its figure and ▲/▼ as
  before. Then the week card and the boxes as they were; the Month · Quarter · Year tiles are folded under `#mmGlance`
  (tests open it first). GPDTS, the YDC school tool and the Finances office still have no numbers tab.
- **A weekly goal per number**: `#sbdEdit` (whoever may edit the metric list, `canEditMetrics_`) → a direction and a box a
  number (`[data-sbddir]`, `[data-sbdgoal]`; "at most" by default for `LOWER_BETTER` numbers), `#sbdSave` →
  `saveMetricGoals(user, pin, campus, dept, ministry, {metric: {goal, dir}})`: the whole map, kept as `goals` on the
  ministry's `metricOverrides` row (so it rides `getData`; `saveMetricOverrides` keeps it, `renameCustomMetric` moves it),
  ≤60, a goal outside `kpiRange_` named in `rejected`. The box a number is typed in says "🎯 goal ≥ 150"
  (`metricGoalNote_` — it used to say which objective the number fed).
- Weekly goals' link reads "Link to a scorecard number" (`metricLinkOptions_`). help.html is the "Ministry Scorecard
  Guide" in its title and heading; its per-number lines are unchanged (their Khmer is keyed by the English).
- tests/test-rocks.mjs (server), tests/test-rocks-ui.mjs (the pages, Khmer, 320px, dark), test-okr-easy.mjs (the old code
  and words are gone, the data is not), test-okr-admin-view.mjs (an admin's every department), test-metric-okr-feeds.mjs
  (the goal beside the box). Khmer: docs/khmer-needed.md §144. sw.js SHELL v34.

## The quarterly report, ministry by ministry (teams/29-report.js, Nov 2026, Uriah)
The tools fill each ministry's numbers; Uriah wants all of it to "automatically feed information to a quarterly report that
we can give to ministries and donors, the government Ministry, and to donors." The board's quarter report (above, `S.view=
'report'`) is one page of figures; this is the document behind it: `S.view='qreport'` (`qrHtml_` / `bindReport_`, `#qrPage`).
- **Ways in**: 📑 **Ministry by ministry** on the board's report (`#qrWayIn`, `qrWayInHtml_` — the one line added to
  `boardReportHtml_`); ☰ → **Quarterly report** and search (`qreport`, `qrMenu_`: Campus Leadership, admins, the board's
  sign-in, and anyone who leads a ministry); on every ministry's My Ministry header a quiet **📄 This quarter's report**
  (`.qrMmLink`, `[data-qrmm]`, `qrMmLinkHtml_` in `mmHeadHtml_`) for whoever can open that ministry; the bell (below).
  `qreport` is in `BOARD_VIEWS`.
- **The choices** (`#qrPick`, `S.qr`): campus or 🌏 All of YWAM GP (`[data-qrcampus]`, admins and the board only — Campus
  Leadership has its own campus); year (`#qrYear`, from `QR_YEAR_FROM` 2024) and quarter (`[data-qrq]`; the app's 13-week
  quarters of the week year, a quarter still to come is disabled); **who it is for** (`[data-qraud]`): `min` Our ministries ·
  `donor` Donors · `gov` Government (not offered to the board); **language** (`[data-qrlang]`): English · ខ្មែរ · Both.
  Campus, audience, language and the government's "also print" tick are kept on the phone (`gp-qr`). **The faith tick is
  never kept** — `#qrNoFaith` ("Leave out faith numbers (salvations, baptisms, gospel…)") is OFF every time until the
  person ticks it; the app never decides that for them. Picking Government sets Khmer, which they can change.
- **A string in a named language**: `qrD_(function(){ return t('…'); })` runs the ordinary `t()` / `gpT()` with `LANG`
  switched for that one call (`qrIn_`), so `t()` is unchanged and tests/test-khmer.mjs still sees every string. Both = the
  two side by side in `.qrBi` at one size (Khmer never smaller). What a ministry is for (`jobFocus`) is English only, so in
  Khmer it prints under a small "English" tag (`.qrEnTag`) rather than a machine translation of 28 paragraphs. What people
  typed prints as typed.
- **The document** (`#qrDoc`): the cover (`#qrCover`: the mark on its dark coin `.qrCoin`, YWAM GP or the campus, the
  quarter and its dates, who it is for, headline figures `qrFigures_` — staff today, the Staff Health Score (Our ministries
  only, one campus, never under three check-ins), salvations, leadership-school students and graduates, community-school
  students, teams hosted, each with last quarter's; Government adds Khmer / international staff from `staffBreakdown()` and
  the locations), the campus's leadership team (from `S.org`) and **a letter from leadership** (`#qrLetter`); then a section
  per department (`.qrDept[data-qrdept]`, taxonomy order, never Campus Leadership's own rows) and a page per ministry
  (`.qrMin[data-qrmin="Dept|Ministry"]`, only ministries with people, numbers, a tool's data or a story): emoji and name,
  what it is for, 👑 who leads it (names) and how many serve (a count), then
  - **Scorecard** (`.qrScore`, `qrScoreHtml_`): every metric of the ministry — this quarter by the metric's own sum /
    latest / average rule, last quarter with ▲/▼ (`pctChange`, `trendBadge`, direction from `LOWER_BETTER`), year to date;
  - **This quarter in numbers** (`.qrTool`, `qrToolItems_`): what its tool counted (below);
  - **Priorities this quarter** (`.qrPri`, Our ministries only; on the department's page, and on a ministry printed alone);
  - what the ministry wrote (`[data-qrstory]`): Highlights · A story · Challenges · Prayer and needs.
  Donors read the story first, then the tool's counts, then the Scorecard.
- **Every figure is rolled up on the page with rollup.js** (`qrRolls_`: three `gpRollup` instances on the rows the server
  sent — the year, the year cut at the quarter's last week for "year to date", and last year for Q1's "last quarter"). No
  roll-up rule is written again, here or in api.js.
- **`qrPrioritiesFor_(campus, dept, ministry, year, q)` is the ONE place the report reads priorities**: today the
  department's objectives with their progress from `S.base.okrs` (this week year only — objectives carry no year). When
  Rocks replace OKRs, change only that function. On screen the words are "Priorities this quarter" and "Scorecard".
- **By audience**: money metrics (`($)`) only for Our ministries; Challenges only for Our ministries; Donors — story,
  highlights, prayer and needs, no health, money or priorities; Government — highlights only, unless `#qrGovMore` adds the
  story and prayer and needs; with the faith tick, metrics matching `QR_FAITH` and the tools' faith counts are left out.
  `Staff Debt ($)` and the `SENSITIVE` metrics are never sent or printed (`QR_NEVER`, both sides).
- **The tools' highlights** (api.js `qrTools_`, each tool's blob read once, counts only, by the quarter's dates up to
  today): YDC / the school tool — active students and by location (a class's location), class days, attendance % (here or
  late over everyone marked), tests and pass rate, salvation and baptism ticks dated in the quarter; Outreach Teams — teams
  that left in the quarter (not cancelled, not pending): how many, people, countries, and each team's name (an
  organisation); GPDTS — outreach teams, places, people reached, salvations, healings, heard the gospel from the Database's
  week-by-week tables (students applied / accepted / here / graduated come from its own metrics on the page); Intercession —
  Wednesdays and fast gatherings held, hours, ministries covered, testimonies (a count), and each fast touching the quarter
  with how many joined; Worship — services held, average attendance, musicians in training (today), our own songs written;
  Hospitality — nights hosted for guests, speakers and teams, teams housed; the Cafe — days open, cups, customers and gospel
  conversations from its own metrics on the page (its days are one blob each, so they aren't read again).
- **Server** (api.js "The quarterly report"): `getQuarterReport(user, pin, campus, year, q)` — ONE call per campus and
  quarter: `entries` / `prev` ({'Dept|Ministry|Metric': {week: value}}, through `withTeamRows_` and `yearOf_`), `people`
  ({key: {n, leaders:[names]}}), `depts`, `mix` (kind and country only), `health` ({now, prev}: {n, score}, null under
  `QR_MIN_ANSWERS` 3), `tools`, `stories`, `letter`, `can` {letter, write}, `from` / `to` / `weeks` / `done`.
  `saveQuarterStory(user, pin, campus, year, q, 'Dept|Ministry' | '@letter', rec)` — four parts of ≤1200 each (the letter
  ≤3000), empty takes it away. Blob `qreport:<campus>` = {'YYYY-Qn': {letter:{text, by, byName, at}, ministries:{key:
  {highlights, story, challenges, needs, by, byName, at}}}}, written with `mutateKey_`.
- **Who** (`qrViewer_`): the whole campus — its Campus Leadership, admins (any campus), a board member's own sign-in (read
  only, through `verifyViewer_`); anyone else on staff — only their own ministries (main, others, ones they lead) on their
  own campus, and then no cover, mix, health or letter. Writing a ministry's story: `canLogFor_` it (its people, leader,
  department director), Campus Leadership of the campus, an admin; the letter: Campus Leadership or an admin. Applicants,
  students, guests and the preview never.
- **Never in it, whatever the audience**: a student's name, photo, guardian or payment; a health answer, row or token; staff
  debt; a prayer need's or a testimony's words; who fasts or how; 1-on-1s; leave; finance. tests/test-quarter-report.mjs
  sweeps every answer for each of these.
- **Writing** (`[data-qrwrite="campus|key"]` → `#qrForm`, `[data-qrf]`, `#qrSave`): the form opens on the ministry's page;
  the story's box reminds: no child's full name, change names, ask permission. Typing is kept across redraws (`S.qr.draft`)
  and on the phone until it is saved (`gp-qr-draft`; "Carry on writing — a draft is kept on this phone").
- **The bell**: the boot's `qstory` (`qrGlance_`; `qreport:poipet` / `qreport:siemreap` are in BOOT_KEYS — no call on
  open): in the last two weeks of a quarter and the first two of the next (`qrWindow_`), the ministries this person leads
  with nothing written → "Write {ministry}'s story for Q{n}" (`qrNotifItems_`, `[data-goqr]`, one document-level listener,
  so the slide-down reminder presses it too) → that ministry's page with the form open.
- **Print** ("Print or save as PDF", `#qrPrint` → `window.print()`; `body.qrOn` print rules at the end of teams.css): A4
  upright, the app hidden, black on white in either theme, a new page before each department, a ministry not split where
  avoidable, the coin kept dark. **Just this ministry** (`[data-qronly]`, `S.qr.only`, ← The whole report `#qrAll`) prints
  one ministry's page.
- tests/test-quarter-report.mjs (server, 92), tests/test-quarter-report-ui.mjs (browser, 83; `QR_SHOTS=<folder>` saves
  pictures). Khmer: docs/khmer-needed.md §145. sw.js SHELL v34.

## My Ministry opens on Today (teams/31-today.js, Nov 2026, Uriah)
*(Also Nov 2026: taking the roll counts toward a school's team streak — `schoolSync_` keeps the roll's days on the "days with
classes" row's `days`; and whoever asked another ministry for something (Ask Technical…) is told on their phone when it is
ticked done — `saveGpTask` → `pushNow_` `taskAskDone`, never failing the save.)*
*(Simpler since the three-tab shell, Nov 2026 — where the list below differs, this is how it is now.)* Top to bottom: the
ministry's one prompt line (`#tdHow`), its own lines, **the tiles**, the Friday wrap, **ONE slim line** (`tdBarHtml_`, `#tdBar` /
`#tdBarOpen`: 🔥 streak · ring · 🏅 badges — the same row tool ministries have; a tap opens `#tdStripMore` with the ring, the
streak and the badges), **Also today ▸** (`details#tdAlso`, the faith numbers still DAILY but folded, with today's count
`#tdAlsoN` when anything is in; `S.td.alsoOpen`), and **＋ Share a win** (`#tdWinOpen`, the last win as one quiet line
`#tdWinLast`; either opens the box and the feed, `S.td.winOpen`). **The whole tile is the +1 button** (`.tdTap`, number left,
name and week right; four tiles ≈ 120px at 390px): no − or ✎ in sight. A hold (`TD_HOLD_MS` 450), a right-click, or the tile's
"more options" button (`[data-tdopt]`, invisible until it has the keyboard's focus) opens the options in the tile's place
(`#tdPop`, `S.td.pop`): **− 1** (`[data-tdminus]`), **Type the number** (`[data-tdedit]` → `#tdTypeBox`), Cancel (`#tdPopCancel`).
"Hold a tile to take one off or type a number." (`#tdHint`) shows until this phone has done it once (`gp-td-held`).
"My ministry page could have a fun and simple way to use it daily, and gamify the inputting of data as a tool for each
ministry … a fun game they're doing each day, while also getting all the data needed for our board, donors and the
government. And when they go to My Ministry they wouldn't be overwhelmed either." Step 1 of that: one shared screen.
**The rule of the game**: rewards are for showing up and logging honestly — never for the size of a number — and faith
numbers are counted but never part of it (no tile, no ring, no celebration, no badge). **Game points are unchanged.**
- **Out of the game: salvations, baptisms, healings** (`TD_FAITH_RE` in 31-today.js — Uriah's three). The quarterly report's
  wider `GP_FAITH_RE` (taxonomy.js; `QR_FAITH` is the same object) also names churches, worship, prayer, the gospel…; on
  Today those are ordinary tiles, or Evangelism and Church Partnerships would have nothing to tap.
- **A new first tab, Today** (`mmtoday`, in `MM_SHELL_KEYS`, `mmTabsFor_`'s default branch → `todayPaneHtml_(sel)`,
  `#tdToday[data-tdkey]`): every ministry with no daily home of its own — Today · Scorecard · (Schedule) · Tasks · Rocks.
  **A ministry's page opens on its first tab every time the app is opened**: `mmTabKeep_` / `mmTabKept_` are
  sessionStorage now (`gp-mm-tab`, per ministry — a tab chosen stays for that visit only, as Campus Leadership's do).
  **The ministries with their own daily home keep it first** (`tdToolMin_`: the Cafe, Outreach Teams, Intercession,
  Worship, GPDTS, the school tool) and get **the strip** on top of that first tab (`todayStripHtml_`,
  `#tdToday[data-tdstrip]`, through `mmTop`): streak, ring, win of the day, badges — no counters (their numbers are their
  tool's), and only when that ministry's payload is on the phone (`S.ministry`, or `S.oversee[min]` once loaded).
  Campus Leadership's rows and the Finances office are untouched. The Scorecard, the week card and the entry form are
  as they were, one tap away.
- **The screen, top to bottom** (`tdInnerHtml_`; data = `tdData_(sel)`: `S.ministry` for your own, else `S.oversee[min]`):
  1. **Tap counters** (`#tdTiles`, `tdMetrics_(sel).taps`): a tile (`[data-tdtile]`) per weekly-cadence `sum` metric
     that no tool fills and that isn't a faith number — the ones with a Scorecard goal first, then taxonomy order,
     `TD_TILES` (4), "n more…" (`#tdMore`). The tile shows today's count (`.tdNum`) and the week's (`.tdWkN`, with the
     goal). A tap (`[data-tdtap]`) adds 1, − (`[data-tdminus]`, never below 0) takes one off, ✎ (`[data-tdedit]`) or a
     long press (`TD_HOLD_MS`) opens a box to type today's number (`#tdTypeBox`, `#tdTypeOk`, `S.td.edit`).
  2. **The Friday wrap** (`tdWrapHtml_`, `#tdWrap`; Friday to Sunday, for whoever can log, when the ministry has weekly
     numbers — `latest` / `avg`, `M.levels`): "Wrap up the week" (`#tdWrapOpen`) → the weekly form's own rows
     (`kpiWeekRowHtml_`, carried-forward values and all, its attribute renamed `data-tdweek` so the Scorecard's handlers
     stay out) → `#tdWrapSave` → **`gpSaveMinistry_`** with `saveMyMinistry` / `saveMinistryFor` (the same save and the
     same offline queue — there is no second path) → `#tdWrapDone` "Week n complete" with `gpConfetti` once. No weekly
     numbers → no card. The week counts as wrapped once any weekly number is in (a box may be left empty).
  3. **The ring** (`#tdRing`): "d of n goals on target" from the Scorecard's goals and maths (`sbdGoals_`, `sbdOn_`),
     never counting a goal on a faith number; with no goals, "d of n days logged this week", and for whoever may set
     them (`canEditMetricsClient_`) "Set this week's goals" (`#tdSetGoals` → the Scorecard with its goals open).
  4. **The team streak** (`#tdStreak`, `#tdStreakN[data-n]`, seven `.tdDot[data-tddot]` on / off / today / closed /
     future): days in a row anyone logged anything for the ministry. Sundays and national holidays
     (`leaveHolidaySet_(S.trips.holidays)`) never break it; today isn't counted against it until it's over.
     Active days (`tdActive_`): the daily counts' dates, the payload's `active`, the wins' days, and what is waiting on
     this phone. **A win shared counts as showing up** — otherwise a ministry with only weekly numbers could never
     have a streak.
  5. **Also today** (`#tdAlso`, `[data-tdalso]`): the faith daily counts as plain number boxes, saved on change by the
     same path. Nothing moves, pops or rings for them.
  6. **Win of the day** (`#tdWin`, `#tdWinText` ≤200, `#tdWinSave`, the feed `#tdWinList` — first name and day, three
     then "Show all"; ✕ on your own, through gpAsk_), with "No child's full name."
  7. **Badges** (`#tdBadges`, folded; `tdBadges_`): the MINISTRY's, worked out on the page, nothing stored — first full
     week, 4 and 13 full weeks in a row (a week is "full" when anything was logged for it, `tdWeekIn_`), a 10- and a
     30-day streak, goals set, 5 wins shared. A new one pops once per phone (`gp-td-badges`; the first look at a
     ministry only remembers what it has). Weeks are counted within this week year, streaks within ~110 days.
- **Saving a count** (`tdSet_` → `tdFlush_`): the tile repaints at once (`tdPaint_` — text only, **never `render()`**;
  `tdRefresh_` rebuilds only `#tdToday` after a save, and not while someone is typing in it), and `TD_SAVE_MS` (800 ms)
  after the last tap the DAY's absolute value goes through the existing daily path — `saveMyKpiDay` for your own
  ministry, `saveKpiDayFor` for another — so three taps are one save and a resend changes nothing. What hasn't reached
  the server is `gp-td-pending` on the phone (user + dept + ministry + date + metric → value, the last wins): sent one
  day of one ministry at a time, oldest first, on the timer, on `online`, and when Today is next drawn; meanwhile
  `#tdNote` says "Saved on this phone". This is NOT the ministry-numbers queue (`gpSaveMinistry_`), which must not carry
  daily counts.
  **A week typed as one total is kept**: the server makes a week the sum of its days the moment a day is saved, so when
  the week's figure is more than its days (someone typed it on the Scorecard), the first tap also puts that difference
  on the week's Monday (a second pending day, sent first) — on a Monday it folds into today.
- **Read-only** for anyone who can open a ministry but not log for it (`tdCanLog_` = `canLogForClient_`): the figures
  and wins, no taps, boxes or wrap (`#tdReadOnly`). (Today every option in the picker is one `canLogFor_` allows, so
  this is the page's guard; the server refuses regardless.) A ministry with no daily counts gets one calm line
  (`#tdCalm`), the ring, streak, win and the Friday wrap.
- **Server** (api.js "My Ministry → Today"): `getMyMinistry` and `getMinistryFor` add, through `withToday_`, **`active`**
  (the days in the last `TODAY_ACTIVE_DAYS` 100 on which a weekly row of the ministry was written — each row now keeps
  `days`, the last seven days it was written on, `rowDays_` in `saveMinistryInternal_`, so a tool's daily use counts;
  rows from before only have their `updated` day; dates only) and **`wins`**. Blob `mwins:<campus>` = {'Dept|Ministry':
  [{id, text, by, name (first name), date, at}]} (in `BOOT_KEYS`, both campuses; no call of its own on open),
  `mutateKey_`: `saveMinistryWin(user, pin, dept, ministry, text)` — `canLogFor_`; one line (control characters and
  line breaks to spaces), cut at `WIN_MAX` 200; `WIN_DAY_CAP` 10 a person a ministry a day (`too_many`); every save
  drops what is older than `WIN_KEEP_DAYS` 60 for the whole campus; `deleteMinistryWin(…, id)` — the writer, the
  ministry's leader, an admin. What is sent is `{id, text, name, date, at, mine}` — never the writer's id — and only
  inside that ministry's payload, so only to people who can open it. Both are in `DEMO_WRITES` with `saveKpiDayFor`.
- **Step 2 fixes (Nov 2026, Uriah: "Keep improving the My Ministry pages")**: wins are kept `WIN_KEEP_DAYS` **200** days
  (this quarter and the one before, so the quarter's story finds them; `WIN_ROWS_MAX` 400 a ministry) — Today's feed
  still shows two months (`TD_FEED_DAYS`). **The strip is ONE row** (`#tdBar`: 🔥 streak `#tdBarStreak` · the ring
  `#tdBarRing` · 🏅 `#tdBarBadges` · **＋ Win** `#tdBarWin`; ≤72px) — a tap (`#tdBarOpen`, `S.td.stripOpen`) opens the
  full pieces under it (`#tdStripMore`), ＋ Win opens it on the win box. **`gp-cafe-view` is no longer read**: a test
  about the Scorecard adds `SCORECARD_FIRST` (tests/env.mjs — the visit's own `gp-mm-tab`, every ministry on `numbers`).
- **Each ministry's own touches** (`TD_MIN` in 31-today.js, keyed `Dept|Ministry`; a ministry not in it gets the generic
  screen; nothing stored, no metric invented — a test checks every name against the taxonomy): `prompt` (a function, so
  it goes through `t()`; shown as `#tdPrompt` in the how-line's place — "Log each game as it ends." for Sports, GP Media,
  Technical, Culinary, Hospitality, Evangelism, Church Partnerships), `lead` (tile order after the leader's goals),
  `icons` (an emoji by a tile's name, `tdIcon_`), and `extra`:
  - `hosp` — Hospitality's **Tonight** line (`#tdTonight`, `tdTonightHtml_`): beds filled / free tonight, arriving and
    leaving today, from `S.hosp` — `getHospitality`, asked for once when the tab is open (never on app open) — a tap opens
    SR Hospitality;
  - `sched:kitchen` / `sched:chores` — Culinary's and Hospitality's "This week's cooking schedule / morning chores:
    published ✓ / not yet", and next week's (`#tdSched`, from the boot's `S.sched`; a tap opens the schedule, to edit when
    `canEdit`);
  - `tech` — Technical's **work requests** (`#tdReq`, under the tiles): GP Tasks in Technical's designated list that were
    asked from outside (`from`), not done — "n open requests", the oldest three, **✓ Done** (`tdReqDone_`:
    `respondGpTask` if it still waits, then `saveGpTask {done}`), "Open them in Tasks". No store of its own, and **no
    number is written** — a request fixed isn't a "Project Completed", so the tile stays theirs to tap.
  **Ask Technical** (☰ → Operations `asktech`, so search and the quick apps have it; `tdAskTechOpen_`, `#atSheet` in
  `#atRoot`, drawn without a render): what, where, anything else → `saveGpTask {askMin:'Skills Training|Technical', title,
  notes:'📍 where…', rid}` — the existing "Ask another ministry" path (text only: GP Tasks holds no photos).
- **The community schools on the school tool** (step 3; `SCHOOL_TOOL` in taxonomy.js and api.js, `optIn: true`,
  `campuses`): Ponlork School, LTN, Sry Noi (Siem Reap) and GP Education (Poipet) — `schoolGate_` answers `no_school` on
  a campus that hasn't the school; each school's store is its own (`school:<campus>:<dept>|<ministry>`). **Only four of
  their metrics truly match**: enrolled → Students Enrolled, disc → Students in Discipleship, salv → Salvations, bapt →
  Baptisms; Schools, Ministry Staff, Students Supported Financially and Students Given Food & Housing stay typed.
  **The tool counts NOTHING for an optIn school until its leader switches it on** — the Dashboard's `#schCount` /
  `#schCountBtn` (`settings.count`, kept by `schSettings_`; `schoolSync_` empties `want` while off, which also takes back
  its own rows) — so the typed numbers and the Base dashboard are exactly as they were, and one student typed in can't
  drop "Students Enrolled" from 120 to 1. On, a typed week still wins. Their page: **Today (the shared one) · Roll ·
  Students · Tests · Payments · Dashboard · Scorecard** (`schTabs_(sel)`, `schOptIn_`); every metric stays on the
  Scorecard (`autoMetricsFor` skips optIn — so a Friday wrap can still type over a counted week: accepted), they keep
  their numbers-due reminders (`numbersExempt_`), and Today carries `#tdSchool` ("Take today's roll" / taken ✓ / "The
  school tool is ready for you"). YDC is unchanged. tests/test-school.mjs (rights, isolation, the switch), -ui.
- **The quarter's story** (29-report.js `qrFormHtml_`): above Highlights, "This quarter's wins — tap one to add it"
  (`tdReportWinsHtml_`, `#tdQrWins`, `[data-qrwin]`, bound in `bindToday_`) — for the writer's own campus and only when
  that ministry's payload is already on the phone (their own ministry, or one they opened this visit); read-only reuse.
  **TODO**: wins are kept 60 days, so a quarter's first weeks may be gone by the time its story is written, and a
  leader whose main ministry is another one sees none until they open that ministry — fix both by keeping wins a
  quarter and sending them with the report's own data (`qreport`), if the hook proves worth it.
- **Next steps not built** (Uriah's plan beyond this one): per-ministry games on top of this screen; wins in the
  campus feed; the previous week's wrap offered on Monday.
- tests/test-ministry-today.mjs (server), tests/test-ministry-today-ui.mjs (the real api.js; the page's clock pinned to
  this week's Wednesday and Friday). Khmer: docs/khmer-needed.md §151. sw.js SHELL v37.

## The board's numbers are the leaders' own scorecards (27 Dec 2026, Uriah: "the numbers and the dashboard … misaligned with where current base staff is at, especially the scoreboard numbers in the meeting. They're not linked to the new scoreboards")
Nobody types numbers any more, so everything on the board's pages that counted typed rows read empty. (This replaces "Numbers in on time", `bdNumbers_`,
the this-week Scorecards line and the manual rows in the section below.)
- **The board room's Scorecard counts itself**: `BOARD_APP` (api.js: staff, base, oo, checkin, app, goals, leaders, mentor, contract, health, rocks, debt, cash, salv),
  a row's `campus` = poipet | siemreap | both; `boardParts_` works each campus out as [part, whole] a week and `boardPut_` puts them together (`BOARD_PCT` / the
  page's `BR_PCT`: a % of that week's staff; health needs `PULSE_MIN_N` answers on a campus; debt and cash for both only when both campuses have one). The add form opens
  on it; rows typed by hand are hidden while `gpNoTyping_()` (`lmScoreShown_`). Under it, per campus, **what its leaders starred** (`stars` on the room's answer,
  `boardStars_` = `myStarRows_` + `names`; `lmBoardStarsHtml_`, `[data-lmbdstars]`), last week against the goal.
- **Filled once** (`runBoardScore`, hourly run, `once:boardScore1`): twelve usual numbers when the board has none the app counts; a goal only on check-ins (80%) and contracts (100%).
- **Overview / Campuses** (`getBoardOverview`): each campus's `score` = {stars, depts, mins, app, checkin} for the last finished week (`last`, `boardLastWeek_`, week keys so
  New Year is safe): a department = its director's own scorecard, a ministry = its numbers with a goal; no figure → not counted. A department under three people never shows
  its check-ins; nobody's own 1-on-1s are in it. Staff says base staff (campus and YAP) and ministry staff. Staff debt is the finance tool's report (`debt` {total, asOf}). Starter `learn` rocks are left out.
- `getBoardLeadership`'s scorecard is the starred rows with names (the app's own rows until someone stars).
- **Before the meeting** (`bdPrepHtml_`, `#bdPrep`, on the board meeting's page): only what missed its goal last week — the board's own numbers, each campus's starred ones,
  the board's rocks off track — with Copy (`#bdPrepCopy`). **Trend lines** (`bdSpark_`, `[data-bdspark]`; finished weeks only, goal dashed; `bdTrend_` = the last four weeks against
  the four before) on every board number, a department's rows and the leadership page's.
- **Two quick things about you** (`pgapHtml_`, end of 22-setup.js, `#pgap`, My Home live and beta): someone with no kind of staff or country on their profile is asked for just that
  (`updateProfile`); Later hides it a week on that phone (`gp-pgap-later`). Not beside the first-30-days card; under a test browser only with `gp-pgap-test`.
- tests/test-board-room.mjs, test-board-room-ui.mjs. Khmer §311, §312.

## The Advisory Board: invite link, oversight and its own room (teams/30-boardroom.js, Nov 2026, Uriah)
"An easy link to send our board people to sign up with their roles and be able to view all of the base app activity,
finances, and everything — full access, not admin control, but full oversight of the whole base … Even a special My Ministry
thing for them, similar to our leadership team, where we have projects and tasks and rocks — we'll try to run our board by
the EOS system too."
- **THE RULE, in one helper** (api.js `boardSees_(viewer)`, with `boardViewer_` = `verifyViewer_` + the seat): an active board
  member — signed in through the `board` store, or as the staff member their seat is linked to (`staffId`) — may **read what a
  Campus Leadership member of a campus reads, for BOTH campuses, and write nothing outside the board's own room**.
  `overseeAuth_` (a member, or an admin) gates the reads: `getBoardOverview`, `getBoardLeadership(campus)`; `fin2Get` and
  `getQuarterReport` (`qrViewer_`) ask the same helper; `getYwamGp` as before. The only writes are `boardRoom`'s.
- **NEVER, even for the board**: anyone's health answers, score or token; 1-on-1 check-ins, notes or follow-ups; prayer
  requests; support raising; HR files and contracts; PIN / password / token material and Google ids; a student's or child's
  name, photo, guardian or payment; who fasts; 360 reviews; the week's board; leave reasons (counts are fine); any Admin tool.
  tests/test-board-room.mjs plants a marker for each, **calls every handler in HANDLERS with a board member's own sign-in**
  (like test-applicant-walls: `BOARD_OK` is the list that may answer ok, only `boardRoom` may write, and only to its three
  blobs) and scans every answer. A new handler is covered without editing the test; add it to `BOARD_OK` only after reading why.
  (The public `getData` has always carried each check-in row's token with no name; what is checked is that no answer puts a
  token beside a person.)
- **Staff debt**: the board gets exactly what Campus Leadership gets from the finance tool — the `fin2` document, whose
  `debt.people` **names who owes and how much**. The Overview itself carries only each department's total. If the board should
  not see names, that is a change to `fin2Get`'s board branch (strip `state.debt.people`), not to the page.
- **The invite link** (Admin → Advisory Board → **Invite a board member**, `bdAdminInviteHtml_`, `#bdiForm`: `#bdiRole` with
  the roles as a datalist, `[data-bdidays]` 3 / 7 / 14 / 30, `#bdiNote`, `#bdiMake` → `adminMakeBoardInvite` → `#bdiLink` shown
  once with `#bdiCopy` / `#bdiShare`; `#bdiList` with who used each and `[data-bdioff]` → `adminBoardInviteOff`): the staff
  invite's pattern — `teams.html?board=<48 hex>`, **only a salted hash kept** (blob `boardInvites` = [{id, hash, salt, role,
  note, uses:1, used:[{name, at, staffId}], exp, off, by, byName, at}], `inviteFind_` / `inviteState_`), one person, an end
  date, can be turned off. The page takes the token out of the address before boot (`bdInviteTake_`, sessionStorage
  `gp-board-invite`, `S.bdInv`) and asks `boardInviteInfo` (public: role, who invited, whether Google is on).
  - Signed out: `bdInviteHtml_` (`#bdInvite`, `#bdInvForm`): "You're invited to the YWAM GP Advisory Board as {role}", name,
    phone and a short bio (optional), then **Continue with Google** (`#bdInvGoogle` → `gglGo_('board')` → `bdInviteGoogle_`)
    or, behind `#bdInvPinWay`, an email, a username and a 4-digit PIN (`#bdInvJoin`). `boardJoin(token, {googleToken} |
    {email, username, pin} | {staff:{user, pin}})` claims the link in one checked write, makes the seat, and gives the link
    back if the seat can't be made. They are in at once (`boardEnter_`); a Google member holds a device token as the "pin"
    (`credOk_`), and next time **Continue with Google on the sign-in screen** finds them (`boardGoogleLogin_`, answered
    through `staffLoginGoogle` as `{ok:false, err:'board', member, user, token}` so the staff door's `ok` only ever means
    staff — by Google id, else the email on the seat, so a member an admin made by hand can use it too).
  - **A staff member never gets a second identity**: a Google account that is a staff profile (its linked Google id, or its
    email), or someone signed in to the app as staff when they open the link (`bdInviteStaffHtml_`, `#bdInvStaff`,
    `#bdInvStaffJoin`, `S.view='bdinvite'`), gets the seat **linked to their profile** and opens the app as usual. **A typed
    email proves nothing**, so a typed email that belongs to a staff profile is turned away (`staff_email`: "sign in to the
    app first") — otherwise whoever holds a link could put a seat on anyone.
  - A used / ended / turned-off link says so plainly (`#bdInvGone`, `BD_INV_ERR`). Usernames stay one namespace with staff.
- **A board member's screens** (`BD_VIEWS`; the bottom bar in the board's own sign-in, a row of four on top for staff —
  `bdSegHtml_`, `[data-bdtab]`). `S.bd` holds it; `bdAuth_()` is the board's sign-in or the staff one.
  - **Overview** (`bdover`, `bdOverHtml_`, `#bdOver`; one `getBoardOverview`): "The big picture" — all of YWAM GP (`#bdAll`)
    and a card a campus (`[data-bdcard]`, side by side from 900px): staff with Khmer / international (`staffBreakdown`), the
    Staff Health Score (`repHealth_`, never under `REP_MIN_ANSWERS`), salvations, the schools — **all rolled up on the page
    with `baseR()`**, no rule written again — who is on campus tonight and how full the beds are (`whosHere_`, counts only);
    then lines that open the detail (`[data-bdgo="camp|campus|dept" | "lead|campus" | "fin|campus"]`): **Scorecards "n of m
    numbers on target this week"** with each department's (`bdScore_`: the goals in `metricOverrides` against `S.base.entries`),
    **Rocks "n of m on track"** with each department's and leadership's, numbers in on time (typed rows only), the liquid
    balance the office last entered and whether it was reconciled (`fin2` `state.bal`), leadership's last meeting (date,
    rating, To-Dos done %) and open issues, 1-on-1s this month (a count), staff debt (a total).
  - **Campuses** (`bdcamp`): a campus (`[data-bdcampus]`) → its leadership team, its departments (`[data-bddept]`) → a
    department's own rocks and its ministries (`[data-bdmin]`) → a ministry (`#bdMin`): who leads it, how many serve, its
    **Scorecard** (`scoreBoardHtml_(…, readOnly)` — no Goals button), period totals (`#bdTotals`, by each number's own rule),
    its **Rocks** (`rockHtml_` with no `edit`: one badge), and **Its page in the quarterly report** (`#bdMinReport` →
    `qrOpen_`). `#bdLeadGo` → the campus's leadership team to read (`bdLeadHtml_`, `#bdLead`, one `getBoardLeadership`:
    Scorecard, Rocks, the Kanban as a list, past meetings via `lmPastHtml_`) — not an input anywhere. `#bdBaseGo` → Base.
  - **Finances** (`bdfin`): `fin2FrameHtml_('dash', campus)` — the finance tool's Dashboard for either campus. The frame is
    told `as=board` for a board member's own sign-in, and finance.html's `finAuth_` then reads `gp-board` instead of
    `gp-staff` (the draft, rebuilt). The server decides: `fin2Out_(null, …)` → `canEdit:false`, no staff list; `fin2Save`
    still needs the Finances office.
  - **Report**: the board's quarter report, and the quarterly report (a staff member on the board reads every ministry on
    both campuses there too — `qrViewer_`'s `seat`, writing only what they could before).
- **The Board room** (`bdroom`, `bdRoomHtml_` = `leadSectionHtml_()` in the board's scope): **Board meeting** (the seven
  parts, clocks, coaching lines, ratings, past meetings — 27-meeting.js unchanged), with its sections Scorecard · Rocks ·
  Headlines · To-Dos · Past; **Issues and To-Dos** (the Kanban, 07-health-leave.js); Notes. No weekly rota (whoever starts
  the meeting leads it). `#lmFine` — not affiliated with EOS Worldwide — shows wherever the meeting does.
  - **A scope, not a copy.** Server: `boardRoom(user, pin, fn, args)` checks the caller is on the board (or an admin), that
    `fn` is in `BOARD_ROOM_FNS` (21: the lead* handlers but `saveLeadTuesday` and `setMinistryLeader`), and runs the SAME
    handler inside `boardScope` (an AsyncLocalStorage). `leadAuth_` then answers `{s, campus:'board', board:true}`, so every
    blob is the board's own — `leadBoard:board`, `leadMeet:board`, and **`rocks:board`** (`rocksKey_`; the board's rocks are
    NOT in the campuses' `rocks` store, so no staff boot, `saveRock` answer or report can ever carry one). Outside the scope
    no handler can reach those keys; inside it nothing of a campus is read but a linked scorecard number, which names its
    campus (`metric.campus`). `meetCampusIds_('board')` = the active board members (`boardRoomIds_`), by **`boardPid_`**: a
    linked member's staff id (their own app knows them by it), else the board id.
  - **To-Dos never become GP Tasks in the room** (`if (!a.board)` round `gptFromCard_` / `gptFromLeadTask_` /
    `gptDropLeadTasks_`; a card's `taskMin` is dropped): a board member who is not staff has no GP Tasks, and a linked
    member's would have landed in a campus list other staff read. They live on the board's Kanban for everyone alike.
  - Page: `BR_FNS` mirrors the server's list (test-checked). While `S.view==='bdroom'` `brOn_()` is true: `run()` sends those
    calls as `boardRoom` with `bdAuth_()`; an answer that lands after the room was left (or entered) is dropped; and
    `brSync_()` (start of every signed-in render) swaps `BR_KEYS` (`S.lead`, `S.meet`, `S.mt`, `S.leadTab`, forms, drafts…)
    between the room and the campus (`S.brStash`), so a Campus Leadership member who is also on the board never sees one in
    the other's place. `leadOwnerOptions_` → `bdMembers_()`; `staffName_` / `nameOf` fall back to `bdName_`; the score form
    gains a campus picker; `rocksFromMeet_` does nothing.
- **A staff member on the board** keeps their app and gets ☰ → **🛡️ Advisory Board** (`bdhub`, `bdCan_()`: `bdSeat_()` from
  the boot's `org.board`, or an admin) — the same four pages with the same rights, the other campus included.
- Khmer: docs/khmer-needed.md §147 ("Advisory Board" stays ក្រុមប្រឹក្សាយោបល់; the tab's short labels are `Tab: Board room` /
  `Tab: Overview`). sw.js SHELL v36. tests/test-board-room.mjs (server, 116), tests/test-board-room-ui.mjs (browser, 91;
  `BD_SHOTS=<folder>` saves pictures).

## Who's here (Oct 2026, Uriah)
Base's hero has **🏠 On campus now · N** (`#goWhosHere`, loaded by `whosHereLoad_` when Base
opens, kept 5 min) → the **Who's here** page (`S.view='whoshere'`, `whosHereHtml_`). Server:
`getWhosHere(user, pin, campus)` (staff only — not applicants, not guests): the campus's active
staff as ids, each `away:{type,to}` when an approved/noted trip or leave covers today (the page
dims them: "Off campus right now · On break / Serving off campus / Away"); and from
`hosp:<campus>` the bookings covering tonight (`from <= today < to`, or permanent) by kind —
teams (people from the portal: `teamPhotoPeople_` — leader, co-leaders, members), students,
volunteers, guests, speakers (names from `people` / `bedNames`, else the booking's name ×count).
`count` = staff here + everyone booked. Team photos load per team (`whosHereTeamPhotos`).
tests/test-whos-here-ui.mjs.
- **The SR Ministries aren't counted** (Dec 2026, Andrew: "don't count the people in SR ministries"): staff whose main ministry
  is Sry Noi, LTN or Ponlork School (`WHOS_SKIP` in api.js) are left out of the staff list and every count (Base's On campus, My
  Home's figure, the board's Overview); `srMin` says how many, shown as one line under the staff (`#whoSrMin`). Khmer §168.
- **Ministry staff aren't counted either** (Dec 2026, Andrew: "why is malu in on campus? Even though she is ministry staff?"): kind of staff
  `ministry` (they serve off the base) is left out the same way; `minStaff` says how many (`#whoMinStaff`).

- **Capacity** (`beds`, `capacity` in getWhosHere): SR Hospitality's beds booked tonight (every booking,
  `max(count, bedIds)`) over its beds not marked out — "· 72% full" next to On campus now on Base (not My Home
  since Nov 2026), and "46 of 64 beds filled" on Who's here. No rooms set up → nothing shown.
- **My Home's card** has no big "Go to My Health" button: the My Health and Mentor rows carry a small ›
  (`.heroGo`) and open their pages; On campus now sits under the base's figures (`#goWhosHereHome`).
## The bottom bar (Oct 2026)
My Home · **My Ministry** · Team · Health · **Profile** (`data-tab`; My Ministry opens on its
Numbers view; Profile is Profile & settings, which holds **My contract** — its ← goes back to
Profile). **Base and the Library are in the ☰ menu** (Uriah, Oct 2026); My Home's card has a
plain **💚 Go to My Health** button (`#goMyHealth`) under its rows.
and its key figures sit at the foot of My Home's card. A guest's bar is Look around · Base ·
Team · Health · Library. Five tabs stay on one line down to 320px; where the full Khmer is
too long for a tab, `navLabel_` uses a short one kept as 'Tab: <English>' in km.js
(My Ministry → ការបម្រើ), and test-khmer checks no label overflows.

**Stuck in the middle again** (24 Dec 2026, Uriah: "sometimes the bar … gets stuck still in the middle"): iPhone can get BOTH its numbers wrong after a keyboard (the frame and the visible part each keyboard-short), so `vvMeasure` now measures the bar where it is drawn and, on an iPhone with nothing being typed in, takes the tallest the screen has been this way round as the bottom once the reading is `SHORT_MIN` (150px) short of it. It looks again 0.7 s after every tap, and a touch whose end never reached the page (redrawn under the finger) counts as over after four seconds.
**On an iPad** (Nov 2026, Uriah: "more iPad friendly"; end of teams.css): a phone is unchanged. From 700px wide
(an iPad held upright) the page is 760px wide and the five tabs sit together in the middle of the bar; from 900px
(an iPad on its side, a computer) the bar is a **rail down the left edge** (`nav.bottom` turned to a column, body
`padding-left` 96px, the open tab on a tint), the page up to 900px, the round ＋ lower — and the rail stays up while
typing (`body.kbOpen` only hides the phone bar). The same `nav.bottom button[data-tab]`, so nothing else changed.
tests/test-bottom-bar.mjs §3.
**When iPhone leaves the page's frame short** (Dec 2026, Uriah: the tab bar floating halfway up with the page under it, "fix this
permanently across the whole app"): after a keyboard, share sheet, prompt or picker, WebKit can keep `innerHeight` smaller than the
screen. `gpKeyboardWatch` (11-bind-boot.js) sets `--vvShift` = how far the visual viewport's bottom is below the page's frame (0 under
8px or while typing) and nudges the page; teams.css moves everything fixed to the bottom by it with the `translate` property (the tab
bar, the round ＋, undo, toasts, every bottom sheet; never the iPad rail). A new bottom-fixed thing goes in that list. **Only once the page is still** (Dec 2026, Uriah: "it shakes when you pull it all the way up from the bottom"): during the bounce past the bottom the reading is short for a moment, so a nonzero shift waits until no finger is down and nothing has scrolled for `STILL_MS` (260 ms), the page is inside its own scroll range (`overscrolled()`), and the same reading has held for `HOLD_MS` (600 ms) — iPhone doesn't always send scroll events while it springs back, so stillness alone still let the bar jump and the page be nudged mid-bounce — tests/test-bottom-bar.mjs §1b.

## My Home — the layout (reorganised Oct 2026)
**Shorter, Dec 2026 (Andrew: "trying to keep the my home short and not too much scrolling")** — this replaces the notes
below where they differ:
- My Home is the dark card, Weekly Goals and 📅 Coming up — nothing else (`homeHtml`). The habit row's links open their
  part in a **pop-up** (Andrew, Dec 2026: "a pop up … to edit and save. And you can exit out of it";
  `habitSheetHtml_` in 04-ministry-strengths.js, `#habSheet` over `#habSheetScrim`): choosing habits (its own Done saves),
  an earlier day, streaks, the other days. ✕ (`#habSheetX`), a tap outside or Done (`#habSheetDone`) closes it
  (`habitSheetClose_`); closing the picker without Done puts the habits back as they were (`S.habitSnap`).
- **The habit tracker is a row of the card** (`row:habits`, `habitsDashRowHtml_` in 19-ux.js, `.dashHabits#sec-habits`):
  today's tiles (`.dhBtn[data-habit]`, the same tick handler), "n of N done", and small links
  `[data-dashhabit="past|rest|streaks|edit"]` (Forgot one? · n more on other days · Streaks · Choose) that open the
  card's panel (`dashHabitGo_`). It is in `DASH_ROWS` (moved like the others, never taken off); a saved layout without it
  gets it right after the widgets.
- **Weekly Goals, condensed**: no "Link to a scorecard number" picker (a goal already linked shows its number as a line)
  and no Mark Complete — the slider to 100% does it. The bindings for both are left, harmless.
- **Goals & Tasks, Mentorship and About me are in ☰** (first group, staff only: `goals`, `mentor`, `aboutme`; About me
  is its own page, `S.view='aboutme'`, `aboutPageHtml_` in 03-library-org.js — `aboutMeHtml_`'s tiles with ← My Home,
  `#aboutBack`). A student's My Home is unchanged (`studentHomeHtml_`).
- **Editing the card is smooth** (`dashDragStart_`): the thing dragged follows the finger (CSS `translate`, which
  composes with the wiggle's `transform`), the others slide out of its way (FLIP) — it changes place when the finger is
  inside another, and not back until the finger leaves where that one was; the page scrolls near the edge the finger is
  heading for; and **a hold carries straight on into the drag** (the held thing is picked up on the redrawn card, no
  second press). tests/test-quick-apps-ui.mjs, test-home-layout-ui.mjs.

**Made simpler, Nov 2026 (Andrew: "I don't want it to be too much to see … like the widgets on an iPhone … if the
leave form is already in there, why is it on twice?")** — each thing is on My Home once:
- **The dark card** (arranged by each person since Nov 2026 — see "My Home's dashboard card, arranged like a phone's Home
  Screen") is: the quick apps (the dock), then **four widgets in one row** (`heroWidgetsHtml_`,
  `.heroWidgets`, `.heroW`; 16px / 14px gaps, Andrew: "a bit more gaps"): Goals (this week's done/written, `data-jump="sec-goals"`), Habits (today's,
  `data-jump="sec-habits"`), Health (`#goMyHealth`, the weekly check-in score), Tasks (`#goGpTasks`, the Inbox's red
  number, else the open count, quiet) — three when GP Tasks hasn't loaded; then this week's chores / cooking line,
  the 📚 reading row, and the base at a glance with **On campus** as its fourth figure (`#goWhosHereHome` inside
  `.homeBaseRow.four`; the figures are `[data-tobase]` buttons, the campus name `#dashToBase`).
- **Gone from the card**: the goals' list (the Weekly Goals card is right below), WEEK n / DAY STREAK (the streak is
  on the line above the card, `#gameHome`), the habits' best streak, the Mentor row (the Mentorship card below), the
  personal days off + Request time off (the Leave page has them, and Leave is a quick app), the separate On campus row
  and its "% full" (Who's here has it).
- **About me** is only Personality and Strengths, plus 360 reviews while something waits on you (feedback to give, a
  plan's review due). Tests, Support raising and the Library left as tiles — they are quick apps and in ☰ (Support
  raising joined ☰'s first group for that, `support`).
- tests/test-home-layout-ui.mjs holds it. Khmer §120.

The October layout, for history (the parts above replace what they name):
`homeHtml` in this order, each idea said once: the **large summary card** (kept large on
purpose, with the background photo / colour option behind ⚙️ — it opens right under the
greeting, above the card, with a Done button: goals and their list,
Cooking / Chores, the streak, habits, My Health — `[data-gohealth]` opens the Health tab —
mentor and time off, then **the base at a glance** (`homeBaseHtml_`: the campus's staff,
base health score and salvations this year, from `baseR()` like Base's hero; tap → Base).
The Health check-in and My Ministry buttons left the card when both joined the bottom bar),
Updates (three at most, "See all" opens the bell), Weekly Goals (headed by the week itself, no 👀 line), Habits ("Show
streaks" inside the card), Annual goals (one card, `#goGoalsFromMe`, opens the Goals & Tasks page),
Mentorship ("You're mentoring" only for a mentor), About me (Personality and Strengths
tiles) and Leave / Profile & settings tiles. **Health and My Ministry have no section
below** — both are in the bottom bar (Uriah). OKRs are My Ministry's second tab.
- **Weekly Goals:** one card titled This week (or Last week / Next week); a small **Last week /
  This week / Next week** switch under the goals (`goalsWeekSwitchHtml_`, `data-goalswk`) — last
  week to mark how it went (no adding to a past week), next week to plan ahead (Oct 2026, Uriah:
  add up to three, edit or remove, no sliders or Mark Complete until it starts). Next week is
  offered up to week 51 (goals are kept per year as weeks 1–52).
  No week arrows, no "Share my week". An unlinked goal shows a quiet "Link to a KPI".
- Gone: the quick-jump chip strip and its scroll guard. tests/test-home-layout-ui.mjs
  holds the order.

## Hospitality bed picker: no over-booking (Oct 2026)
In the booking form's bed picker, once the booking has all the beds it needs
(`hospFormCount_`) every other free bed greys out (`.hospBed.full`, disabled, `#hospBedsFull`).
When **both** Men and Women are filled in, the men's rooms grey once their quota is picked and
the women's rooms once theirs (`#hospBedsQuota` says "Men's beds a of b · Women's beds c of d");
beds beyond men + women (the Beds box) can go in either. With only one of the two filled in,
nothing greys by gender — the "set for the other gender" warning does that job. Taken and
out-of-use beds are as before. tests/test-hospitality-page.mjs covers it.

## Hospitality bed picker: who sleeps where is in it (Oct 2026)
There is no separate "Who sleeps where" section any more. When a booking names people (a team
or a school, anything with a people list, or more than one bed — `hospNamesMode_`), tapping a
bed takes it and opens a chooser under the room (`#hospWho`, `S.hospBedPick`): the names the
room is for (`hospNamesForRoom_` — men in a men's room, women in a women's, anyone whose sex
is unknown in either; not-yet-placed first, placed ones dimmed with their bed), a typed-name
box (`[data-hbname]`, the datalist), Clear the name, Remove this bed, Done. Tapping a name puts
them in the bed (one bed each) and closes it. A selected bed shows its name, or "who?". A lone
guest's bed still just toggles. "Fill the beds in order" and "Not in a bed yet" stay above /
below the rooms. tests/test-hospitality-page.mjs covers it.

## Habits with a schedule (Oct 2026)
A habit row is `{id, mentorVisible, days?, label?, icon?}`: `days` is the weekdays it is due
(0 Sunday … 6 Saturday; absent = every day), and a habit of your own has id `c_<slug>` with
its `label` (40 chars) and `icon` (emoji, ⭐ by default) — `cleanHabitConfig_` in api.js,
`MAX_HABITS` 8 in both copies. The card (`habitsCardHtml`) asks only about what is due today
(`habitDue`, `myHabitsToday`), lists the rest under "n more on other days", and the hero
counts today's. Streaks walk the due days alone (`habitStreak`, `habitBest`) — a Mon/Wed/Fri
habit is not broken by a Tuesday. The picker has Every day / Weekdays / Pick days / Times a week
per habit and an "Add your own" row. **Times a week** (Uriah, Oct 2026: "sometimes with a busy
schedule we do it on other days"): `perWeek` 1–6 (then no `days`; the server drops `days` when
it is set), the tile is on the card every day to mark as you go, shows "n of N this week" and
✓ once reached (`habitWeekCount`, `habitWeekMet`, Monday-to-Sunday week `habitWeekOf_`), counts
as done for the day from then on (`habitDoneToday` — the card's a/b and the hero's Habits Today
both use it), and its streak is weeks in a row that reached the number (`habitWeekStreak_`;
"🔥 n wk" on the tile, "best n weeks" in Streaks; the hero's best-streak days ignore it).
**Mark an earlier day** (Andrew, Oct 2026: "for those who forgot to click the button"): under the
tiles, "📅 Forgot one? Mark an earlier day" (`#habitPastOpen`, `S.habitPast`, `habitPastHtml_`) opens the last
`HABIT_PAST_DAYS` (7) days as chips (`[data-habitday]`, yesterday first) and that day's due habits as tiles
(`[data-habitpast]`, times-a-week ones with "n of N that week"); a tap saves that day's row through
`saveDaily` (`togglePastHabit` / `flushPastHabits_`, one day at a time, unanswered taps in `_habitPast.local`
laid back over any answer). Streaks and week counts read it like any tick. `saveDaily` now refuses a
malformed date or one after tomorrow on Cambodia's calendar (`habitDayOk_`, `bad_date`; students too).
Stepper `[data-hpweek="id|±1"]`, preset `[data-hpdays="id|perweek"]` starts at 3. Ticking a tile pops confetti (`gpConfetti`, skipped under
prefers-reduced-motion). `habitMeta(hb)` takes the row (or an id) so custom labels show.
tests/test-habit-schedule.mjs covers the server rules and the page.

## Goals & Tasks (Oct 2026)
- **Now "Annual Goals", with no Tasks tab** (Dec 2026, Andrew: "the goals and tasks throw it off with the projects, tasks and the
  rocks … just annual goals and get rid of the tasks part" — "in the annual goals part, you can set tasks to get to completing
  your annual goals"): ☰ → **Annual Goals** (`goals`, the search too) is the year's SMART goals only (`goalsPageHtml`); each goal
  card keeps its steps and, under them, **its own tasks** (`goalTasksHtml_`, `[data-goaltasklist]`, add box `[data-goaltasknew]` +
  `[data-goaltaskdue]` / `[data-goaltaskadd]`, Enter adds, done ones folded `[data-goaldoneopen]`, tap one to edit in place) —
  the same `tasks` store and `saveTask`, so progress still follows steps and tasks. A task on no goal isn't shown anywhere
  now (it is still saved). The old Tasks tab's code (`tasksTabHtml_`) is left unused. Everyday tasks are GP Tasks.
Annual goals open into their own page, `S.view==='goals'` (`goalsPageHtml`, back to My
Home), two tabs (`S.goalsTab`): **🎯 Goals** — year and category as before, "What is a
SMART goal?" folded (`SMART_HELP`: the five letters explained), each goal written out as a
SMART goal (`smart:{s,m,a,r,t}`, 300 chars each) with its **quarterly and monthly steps**
(`steps:[{id,kind:'quarter'|'month',period,title,done}]`, 24 at most) ticked off in place;
**✅ Tasks** — a Google-Tasks-like list, blob `tasks` (`{id,staffId,goalId,title,notes,due,
done,doneAt,order}`): add with Enter, tick off, a due date, a goal; Overdue / Today /
Upcoming / No date, Completed folded, Clear completed; chips filter by goal, "Other tasks"
for the unlinked.
- **Progress:** once a goal has steps or tasks, `pct` = ticked steps + done tasks over all of
  them (`smartPct_`); until then the typed percent (`pctManual`). The form hides the percent
  box once that is so. Every save sends the goal whole, steps included (`goalPayload_`).
- Handlers `getMyTasks` / `saveTask` / `deleteTask` / `clearDoneTasks` — own rows only; a
  task can only point at your own goal (anyone else's id saves as no goal). Deleting a goal
  leaves its tasks under Other tasks. Boot carries `tasks`; `saveTask` answers with tasks
  and goals both. The mentee view shows the same progress line.
- tests/test-smart-goals.mjs (server) and tests/test-goals-page.mjs (browser).

## My Home: no daily health inputs
The daily check-in (hours, mood, the private questions), the "This week" totals built from
daily logs, the days-logged health view and "Recent days" are removed — code and all (Uriah,
Oct 2026). The **Habit Tracker stays** as a personal daily tool (with its streaks under
"Load more") but feeds no score. The weekly health check-in on Health is the one check-in.

## National holidays are not leave
The base is closed on them, so a leave request over one spends none of the 30 days (nor
counts as outside or special). **Khmer New Year** and **Christmas week** come round on their
own: the Monday–Friday of the week 14 April / 25 December falls in (`HOLIDAY_RULES`,
`holidayWeek_`), any year. **Pchum Ben** follows the moon, so it is a dated list —
`HOLIDAY_DATED` until an admin saves one, then the `holidays` blob (`cleanHolidays_`: a name,
dates the right way round, at most a month each). `getTrips_` loads them
(`refreshHolidays_`) and `workDays_` leaves them out. **Work days are always counted from a
request's dates** (`tripWorkDays_`), never from the `workDays` stored when it was made — that
is what put every request already on file right when holidays arrived, and what recounts
everyone when an admin changes the list. `getMyTrips` / `adminListTrips` / a mentee's trips
carry `holidays` (last year to next) so the leave page lists them under the allowance and
counts a new request the same way (`leaveWorkDays_`, with a "… not counted" hint).
`test-holidays.mjs` and `test-holidays-page.mjs` cover it.

## Importing applications from a spreadsheet (portal staff, Nov 2026)
The base took DTS applications in a Google Form before the portal ("GP DTS Application 2027").
Portal ☰ → **📥 Import applications** (`P.view='import'`, `importHtml_` / `bindImport_`; anyone who may make
that school's records — `hrGate_` + `portalMaySee_`, so portal admins, HR, unscoped portal staff, that
school's own staff): pick the school (and campus), where they're from (Cambodia), and the sheet **as a CSV**
(Google Sheets: Download → CSV; Numbers: Export To → CSV — a .numbers / .xlsx is turned away). The page
reads it (`impCsv_`, quotes, BOM, tabs), matches each column to a question of that school's form
(`impGuess_`: the English half of a bilingual heading against each question's label and id; a match needs a
meaningful word in common, `IMP_WEAK`; a nudge for the same form section as the column before, so a second
"Phone number" after the guardian's name is the guardian's; "relationship" right after the guardian is
`@guardianRel`, a note; Timestamp → `@time`; unknown headings → `@extra`, kept as notes; heading-less → left
out) — every column has a picker to change it — then a preview and **Import**. Values: bilingual choices to
the form's own option (`impChoice_`: "ប្រុស Male" → Male, "គ្មាន/No" → No; no match keeps the text), a
Cambodian number that lost its 0 gets it back (`impPhone_`), dates kept as written, the timestamp read as
Cambodia time (`impTime_`). Name = first + last, else the Latin-letters name.
- **Server** `portalImportApplications(user, pin, {campus, school, country, file}, rows)` (≤300 rows): each
  row a student candidate at **applied**, `portal.submittedAt` = its timestamp, `portal.form` {answers
  (`cleanAnswers_`), extra:[{label, value}], formKey, audience}, `portal.imported` {at, by, key, file}, no
  `staffId`, logged. Nothing twice (`importKey_`: campus, school, time, name, phone), and a row whose email or
  phone (last 8 digits) is already on that school's applications on the campus is skipped and named
  (`exists`). DTS runs `dtsSync_` (Students Applied counts them in the week they applied).
- **They can take it over**: `createApplicant_`'s lead match also takes an imported record (`portal.imported`,
  no account) with the same email, kind, campus and school — the account keeps the sent application,
  answers and stage. The staff record says so (`#impNote`) and shows the leftovers (`#impExtra`).
- **The sheet never goes in the repo** — it holds people's phones, guardians and health. Tests use made-up rows.
  tests/test-portal-import.mjs (server), tests/test-portal-import-ui.mjs. Khmer: docs/khmer-needed.md §93.

## The portal's Accounts: teams' people, and everyone onto Google (Dec 2026, Andrew)
"I can't access the teams in the accounts. Can you help me to reset password etc for them?" — then "For all of the people that
made accounts, can we push them to sign in using Google?"
- **Accounts shows who is on which team** (`portalAccountTeam_` → `team {name, role leader|member, candId}` on each account): a team's
  leader, and everyone who joined from its app link (`teamMember`). Chips Everyone · Teams · Students · Staff · Volunteers
  (`[data-acckind]`, `P.accKind`; Teams sorted by team, leader first); the search takes the team's name; a row says "🧭 Grace
  Church · Team member"; the form has `#accTeamLine` and **Open their team's application** (`#accOpenTeam`). A member has no
  application of their own, so `candidateId` stays '' and Delete can never take the team's.
- **A password for someone who can't get into Google** (`#acc_pw` on a Google account, `#accPwHint`): `portalUpdateAccount`'s
  `newPassword`; their username becomes their email (unless another account has it), so they sign in with the email and the
  password — the portal sends a team member on to the team's app. `portalAuthKind_` says how an account signs in: a team member who
  joined with Google is 'google' (their PIN is a random one nobody knows). An empty phone, messenger or country box keeps what is
  there (team members never gave them, and every save used to be refused for it).
- **Everyone onto Google** (`pgStepWanted_` / `pgStepHtml_` / `bindPgStep_` / `pgLink_`, portal.html): an applicant signed in with a
  password or PIN and no Google account connected (`me.google`, from `portalMeOut_`) opens on **Sign in with Google from now on**
  (`#pgStep`, `#pgConnect`) before anything else — only when the site has Google on. `portalLinkGoogle(user, pin, token)` (applicants
  only, `not_applicant`) ties that Google account to the account by its id: refused (`google_taken`) when it is another account's, or
  another account's email, a staff member's included. **Continue with Google then finds the account by its Google id first**
  (`portalLoginGoogle`, applicants too), whatever its Gmail. The password stays. Only after Google failed on that phone does
  **Continue for now** show (`#pgSkip`, `gp-portal-ggl-skip` = today), so nobody whose phone won't open Google is locked out. Staff are
  already moved over by the GP app's own step; team members and students join with Google from their links.
- tests/test-team-app.mjs. Khmer §210.

## Opening a file in the portal: a sheet, not a new tab (Nov 2026)
A team couldn't open its letter of invitation. `openDataUrl_` (portal.html) used to open the file in a new tab once
`portalGetDoc` had answered — no longer the tap that asked, so iPhone Safari, a Home Screen app and Messenger's browser
quietly blocked it. Now every file (documents, the e-visa supporting documents, signed PDFs, the gallery) comes up in a
sheet (`#fileSheet`): an image preview, **Open** and **⬇ Download** as real links to a blob URL (`#fileOpen`,
`#fileDownload` with the name), **📤 Share or save to Files** where the phone can share files (`#fileShare`), and what to do
when it still won't open. tests/test-portal-page.mjs. Khmer §126.

## Documents: every file at once (portal staff, Oct 2026)
On a record's Documents tab, a kind with more than one file (passports above all) has **👁 View all n**
— one full-screen page (`P.docGallery`, `#docGallery`, `docGalleryHtml_`) with every picture shown and
PDFs a tap away — and **⬇ Download all (.zip)**; the record has **All n documents (.zip)** with a folder
per kind. Files come one by one through `portalGetDoc` (`fetchDocs_`); the zip is made in the browser
(`makeZip_`, stored entries, CRC32, UTF-8 names) as "<Team> - Passports/1 - name.jpg"…, so it opens
as one folder.

## Our team (portal), Oct 2026
`portalMeetTeam` starts from the GP app's campus staff and YAP of the campus; a portal admin's
changes live in the portal only (`portalTeamCards` = `{cards:{<staffId>: {name, role, photo,
hidden}}, extra:[people added by hand]}`, `getTeamBlob_`). A role written there is shown exactly as
written — the GP app's ministry / department are not put beside it (`meetCard_`). `portalSaveStaffCard`
with id '' adds someone who isn't in the GP app (`pc_…`, `meetExtraCard_`, name needed, up to 60),
`{hidden:true}` hides a card from applicants (the admin still sees it, greyed), `{remove:true}` takes
an added person off, `{reset:true}` drops the portal's changes to a GP app person.

## Weekly schedules — the cooking schedule and the morning chores
Two schedules the base sends out every Sunday for the week ahead, made in the app and read
by everyone. **Cooking schedule** (`kitchen`, made by Skills Training › Culinary): a GRID of
rows (meal or chore, with a time and a Khmer name) × days; `cells['row|day']` is a list of
names, a `span` row (Pray – Announcements) has one `cells['row|all']`, `off` days are shaded.
**Morning chores** (`chores`, made by Skills Training › Hospitality): a LIST of sections
(Base, Family house) of places `{place, duty, people}`.

- **Store**: one blob per campus, `duty:<campus>` = `{kitchen:{weeks:{'YYYY-MM-DD' (the
  Sunday it starts): sched}, extras:[names typed by hand]}, chores:{…}}`, 60 weeks kept. A
  week holds its own rows, so changing one week never rewrites another. A week not made yet
  starts as a copy of the latest week before it, names and all, else from `DUTY_TEMPLATES`
  in api.js — **rows only, no names**: the repo is public, so the names on the paper sheets
  were never copied in. `cleanSched_` keeps a saved week to its kind's shape.
- **Handlers**: `getDuty(kind, week)` — the owning ministry (`canLogFor_`, admins too) gets
  the draft or a new week (`isNew`, `from`) plus `people` to pick from; anyone else only a
  published week. `saveDuty(kind, week, sched, action)` with action save (keeps its state) |
  publish | unpublish. `getMySchedules(week)` — this week's and next week's published ones
  for My Home, and `canEdit` per kind. Weeks are Sundays, Cambodia time (`dutyThisWeek_`).
- **Names on offer** (`dutyPeople_`): campus staff (staffType campus) by first name — two
  with the same first name get an initial (`dutyShortNames_`, mirrored by `schedMyName_` in
  teams.html) — then other staff, then every team in the Teams Database whose dates cover the
  week (its leader, co-leaders and `portal.members`), guests booked in SR Hospitality that
  week (not team bookings), then names typed in before. Staff on leave (any request not
  declined) for the whole working week of it are left out; partly away, they stay with
  `away[name]` = the days ("Tue, Wed"), shown on their chip in the picker (`dutyAway_`).
- **Pages**: `public/duty.js` (plain script, shared by teams.html and portal.html) draws a
  schedule (`dutyHtml`), finds your own cells (`dutyMine`), makes the picture (`dutyImage`,
  a white canvas sheet like the paper ones, after the Khmer font loads) and sends it
  (`dutyShare`: the share sheet with the PNG, else a download). teams.html: a small row in
  My Home's dashboard card (`schedHomeHtml_`: Cooking / Chores, dimmed until out, "You have N
  duties this week"), the menu's Weekly
  schedules, `S.view='sched'` (`schedHtml` / `bindSched_`): read, Share as image, and for
  the ministry Edit — tap a box for the name picker (search, groups, type a new name),
  "Change rows and days" / "Change places", Save draft, Publish, Take it down. My Ministry
  for Culinary / Hospitality has the way in (`#goSchedEdit`).
- **Portal**: a team lists its members (`portalSaveTeamMembers` → `portal.members`, name +
  man / woman; "👥 Your team members" card; staff see them on the record). Once the team has
  arrived they are on the schedules. Every applicant has a **📅 Schedule** tab (`AVIEWS`
  'schedule', `scheduleTabHtml_` / `schedPick_`): `portalBoot.schedules` (`applicantSchedules_`) =
  `{here, week, nextWeek, kitchen, chores, next:{kitchen, chores}, mine}` — published weeks only,
  and only while they are here (stage arrived, or a team whose dates take in this week or next);
  `mine` (their name, or the whole team's) is picked out. This week / Next week (once out),
  Cooking / Morning chores, Share as image; before they are here it says when it will show. View
  as applicant gets this week's real schedules. (Oct 2026: replaces the "This week at the base"
  card on the dashboard.)
- **Morning chores names (Oct 2026)**: in the list the names column is `fit-content(60%)` and names
  are joined with a space (the comma comes from CSS), so a name is never split and the next one goes
  underneath the rest instead of being cut off.
- **Oct 2026 (Uriah)**: names on the schedules are **full names** (`dutyShortNames_` now returns
  the full name; older weeks hold the first-name form, and `schedMyName_` answers both so
  `dutyIsMe_` matches either — `me` may be a list). **Campus staff and YAP are one group**
  ("Campus staff & YAP", id `campus`); ministry staff are "Other staff". The picker shows each
  name's **count** for the week (`schedAssignCounts_`, `.schedN`, 0 in green), fewest first;
  on the **morning chores** a name that already has a chore steps out of the list until
  everyone has one (`#schedAssigned` "x of N have a chore", `#schedShowAll` to see them all);
  the cooking hides nobody.
- **Which team each name is with** (Dec 2026, Andrew: "categorized by teams, but when their names are on the schedule it just shows
  their names … in small text which team they're in. You can abbreviate"): a team's (or school's) people carry a few letters
  (`dutyAbbr_`: initials, "Grace Church" → GC; a number when two teams share them), `dutyTags_(people)` → `{tags: {name: ab}, teams:
  {ab: label}}`. `getDuty` sends them to the ministry with the people; `saveDuty` keeps them on the week for the names on it
  (`dutyTagsFor_`), so My Home, the portal, the team app and the picture have them; a week published before is worked out on read.
  Drawn as `.dutyTag` after the name, with a "Teams: EC Example Church" line under the schedule (`dutyLegend_`, `#dutyLegend`), and
  "Name (EC)" plus that line on the picture. Staff, students, volunteers and guests have none.
- **Easier to fill** (the same day; "not drastic … easier to click on people and add them into different chores"): the picker says
  which box it is of how many and has **Next box ›** (`#schedPickNext`, `schedCellKeys_` — every box in drawn order), so the chores or
  a day's meals fill one after another without closing it; a row of chips a group (`#schedGrps`, `[data-schedgrp]`, `S.schedGrp`,
  kept while moving between boxes) shows just one team, school or staff group; each name and group label carries the team's letters.
  The cooking marks today's column (`th.today`, `schedToday_`) and every other row is lightly striped. Khmer §241.
- **A team out on its outreach** (Dec 2026, Andrew: "outreach teams are out doing ministry, and so they're not able to come and help out with the
  kitchen … make it easy to see … for these people they're not available"): `dutyPeople_` gives each team group `busy` = [{d (0 Sun … 6 Sat),
  from, to, all, what, group}] from its published outreach schedule as the team sees it (`cand.portal.outreach.visits`, local outreach included,
  the base's weekly rhythm — `base` — left out; an all-day visit with `end` on each of its days; ≤60). The editor (07-health-leave.js) works out
  each cooking row's time from its own words (`schedRowWins_`: "Breakfast 7:30" + "Cooking 6:00" → 6:00–8:00, hours before 7 read as
  afternoon unless the row says breakfast / morning; a row with no time is the half hour either side of the end of the one above; the morning
  chores take their title's time, 8–8:30, Mon–Fri). `schedClash_` → a name in a clashing box is marked in red (`schedFlag_`: "🚐 On outreach
  5:00 PM–8:00 PM · Community Night", or "On outreach Wed" for a week-long box), the week's note lists each team's outreach (`[data-schedout]`)
  and the clashes (`#schedClash`), and the picker marks the team "🚐 On outreach …" (`.hospChip.busy`, `data-dbusy`) after the people who are
  free — still pickable, since a visit may be one group of the team. tests/test-duty.mjs, test-duty-page.mjs. Khmer §265.
- **The office and the media room's chore** (Dec 2026, Andrew): "Sweep and mop inside and outside the room. Clean the bathroom and take out
  the trash." (`DUTY_TEMPLATES`). Weeks made before carry their own words, so `dutyChoresText_` (in `getDutyDoc_`) brings the old words up to
  date on every read, only where they are exactly the old ones; anything Hospitality wrote stays.
- **The cooking schedule zooms out, everywhere it shows** (Dec 2026, Andrew: "able to zoom out to see the schedule … hard to scroll to
  the side", then "make sure that cooking schedule zoom is applied everywhere"): above every grid schedule, − / ⤢ Whole week / ＋
  (`dutyZoomBarHtml` / `dutyZoomBind` / `dutyZoomApply` in duty.js, `#schedZoom`, `[data-schedzoom]`, `#schedZoomPct`) — the staff,
  student and team apps' schedule page (07-health-leave.js's `schedZoomBarHtml_` / `bindSchedZoom_` are thin wrappers) and the portal's
  Schedule tab. CSS `zoom` on the table, set after each render with no redraw (`data-zoom`), 40%–150%; it opens fitted to its box
  (`gp-duty-zoom` 'fit' — refitted when the screen turns), a step is kept on the phone. Viewing and editing alike. A new page drawing a
  grid with `dutyHtml` puts the bar above it and calls `dutyZoomBind()`.
- **A team member's own chores and cooking on the team app's Home** (Dec 2026, Andrew): the same line as My Home's (`schedHomeHtml_`,
  from the team boot's `schedules`, by their name), in `#teamHero`; a tap opens Chores & meals on that schedule.
- **Courtyard and Parking and garbage area are two chores** (28 Dec 2026, Uriah: "at least as many people, if not more, designated to the parking and garbage area … the courtyard is quite
  easy"): `dutyYardSplit_` splits the old one-row job on every week after this one and on a new copy (people shared, the odd one to the parking; the base's list, not the family house's);
  the editor's week note says when the parking has fewer (`#schedYard`).
- **The schedules in Khmer** (28 Dec 2026, Uriah: "make sure that everything has Khmer, especially the morning chores"): when the app is in Khmer every drawing of a schedule (page, my
  chore on My Home, the student / team apps, the portal, the shared picture) goes through `dutyLang_` (duty.js): each place, duty, meal and time is looked up in km.js, then sentence by
  sentence, then `s.tr`, then the row's own `km`. The editor keeps the words as written. **What a ministry typed itself** is translated once by the hourly run (`runDutyKm` → `dutyLearn_`,
  Claude on the base's key; `duty:<campus>.km`, '' = tried) for this week's and later schedules — never a name is sent. A new shipped row needs its Khmer in km.js. Khmer §313.
- `test-duty.mjs` (server) and `test-duty-page.mjs` (browser) cover it; the portal side is
  in `test-portal-page.mjs`.

## Admin — a home menu, one page per tool, one page per person
**In sections** (Nov 2026, Andrew: "a lot going on there … categorizing them into sections … easy to navigate"): the home
(`adminHomeHtml_`) is a "waiting for you" row first (`#adminDue`: approvals and leave waiting, only when there are any,
else "Nothing is waiting on you."), then `ADMIN_SECS` — People · Students & applications · Ministries & numbers ·
Messages & settings (`.adminSecHead`, `[data-adminsec]`) — each tool a row with one short line (`ADMIN_SUBS[].sec`), the
backup line last. Tool ids and `[data-adminsub]` are unchanged.
`adminHtml` routes on `S.adminSub`: `home` (a row per tool, `ADMIN_SUBS`, with counts on
Accounts, Approvals and Mentors), `accounts`, `approvals`, `mentors` (`adminMentorsHtml_`:
one campus at a time via `data-adminmentorcampus` chips opening on the admin's own, one card
per mentor with their people, `Waiting` until accepted, then everyone with no mentor —
read-only, the mentor is set on the person page), `leave` (`adminLeaveHtml_`: everyone's
leave from `adminListTrips`, one campus at a time + a year picker — waiting with Approve /
Decline via `adminDecideTrip` (admins may decide pending or `noted` requests, never one
already decided), away or coming up, days used per person against `PTO_ANNUAL_CAP`, the
national holidays (dated ones edited and saved with `adminSaveHolidays`), earlier
requests folded), `kpis`, `broadcast`, `merge`, and
`person` (`S.adminPersonId`). **Leave shows who is off base** (Dec 2026, Andrew: "show who is currently not on base on leave … and the upcoming ones"): after Waiting for a yes, **🧳 Off base now** (`#adminLeaveAway`: approved or noted leave covering today, whatever year it began, soonest back first, each with "Back on base {date}") and **📅 Coming up** (`#adminLeaveSoon`, "In n days") — noted leave (no mentor) counts, since they go. Every page has one back link, `#adminBack[data-adminback]`
— `week` (My Home), `home`, or — on a person page — the Admin page they opened it from (`S.adminPersonFrom`: App use, Mentors, Loose ends…, else Accounts). **Accounts** is a campus chip row (opens on the
admin's own campus), the search (`#adminSearch`, kept in `S.adminSearch` so it survives a
rebuild, filter re-applied in `bind()`), and a list of tappable rows
`[data-adminperson="id"]`; tapping one opens the **person page**: who they are at the top,
then `adminRowBodyHtml_` (reset PIN, edit profile, mentor, admin access, danger zone) with
every id and data- attribute unchanged, so `bindAdmin()`'s handlers carry over. The old
layout — every tool behind a chip row, every account an accordion in one long list — is
gone; don't bring the accordions back (`adminAcc` in state is unused).

**An admin changes any leave request** (Dec 2026, Andrew: "as admin, you can make edits and changes to the leave requests"): every row on Admin →
Leave has ✏️ Change this request (`[data-adminleaveedit]` → `#admLeaveForm` in its place, `S.adminLeaveEdit`, `admLeaveEditHtml_` /
`bindAdmLeaveEdit_`): the days, kind, status (approved · waiting · noted · declined), reason and cover → `adminSaveTrip(user, pin, tripId, x)`
(admins only; days and work days counted again; a new status records who decided; `editedBy` / `editedAt`, shown as "Changed by …"; the
person is pushed `leaveEdit` when the days, kind or status change), and **Remove this request** (asked first) → `adminDeleteTrip`.
tests/test-admin-leave.mjs, test-admin-leave-page.mjs. Khmer §312.

**Every staff record carries its own id, or gets one** (`ensureStaffIds_`, applied in
`getStaff_` and inside `mutateStaff_`): accounts from before the Netlify backend had none,
and with an empty id they all fell together — the list opened the wrong person, every
such account read as "(you)", and `adminResetPin` couldn't find them. A missing id is
minted on read, a duplicate re-minted for the LATER row, and the repaired list written
straight back. `test-staff-ids.mjs` covers it.

**The blob store is opened with `consistency: 'strong'`** (`store()`). Netlify Blobs
default to eventual reads, and `mutateStaff_` verifies a write by reading it back — under
eventual reads a good save compared unequal and came back `busy`, which the client shows
as "Could not save" (the leads / profile save in Admin). Don't drop the option.

**Archived people have their own section** (Dec 2026, Andrew: "in accounts in the admin, can you put the archived people in a archive
section"): Accounts leaves them out of the campus chips' counts, "Everyone" and the kind-of-staff groups, and lists them last, folded
(`#adminArchived` → `details#adminArchFold`, open state `S.adminArchOpen`, the newest archived first, each row "📦 Archived {date} ·
{reason}", rows by `admAccRowHtml_`); a search that matches someone in it opens it; "Not on Google yet" leaves it out. The person page
shows when and why (`#adminArchCard`) with **Bring them back** (`#adminUnarchive` → `hrUnarchive`). tests/test-admin-archive-ui.mjs.

`test-admin-select.mjs` drives the home → Accounts → person → back flow;
`test-admin-edit.mjs` the edit form and campus tabs; `test-admin.mjs` the server side.

## Admin → 📍 Your campus (Dec 2026, Andrew: "as admin, make a toggle where you can switch from siem reap to poipet. Put it in the admin setting")
- The top of Admin's home (`adminCampusMeHtml_` / `bindAdminCampusMe_` in 05-admin-hr.js, `#adminCampusMe`, `[data-admincampusme]`):
  Siem Reap | Poipet. A tap saves the admin's OWN profile campus (`adminUpdateStaff(user, pin, me.id, {campus})`), drops the boot copy and
  the phone's kept answers, and reloads onto Admin (`gp-resume`), so everything worked out for "my campus" follows — My Ministry, Base,
  Team, Who's here. While switched they count in that campus's staff. tests/test-admin-archive-ui.mjs. Khmer §272.

## Admin looks after the app; HR the people on the base (Nov 2026, Andrew)
"Admin is for maintaining the app itself … HR is more so on the people on our base … students, staff, volunteers, teams …
make it easy, like all in one place." (This replaces what the sections below say where they differ.)
- **Admin** (admins only) is the app's upkeep, in three sections: "People in the app" (accounts, approvals, invite links,
  mentors, leave, archiving several, merging, portal access), Ministries & numbers, Messages & settings. No Students card.
- **HR** (☰ → Admin → HR) is the people: tabs **📄 Staff · 🌱 Pipeline · 🎓 Students · ✍️ Papers** (`hrTabsHtml_`, keys
  `staff` / `cands` / `stu` / `docs` unchanged), under one line saying what HR holds (`.hrWhat`).
  - *(Dec 2026: HR's Students tab moved to Admin → Add people → Students — see "Adding people by hand".)* **🎓 Students** (`S.hrTab='stu'`, `hrStudentsPageHtml_`) was the one place for students — what was Admin → Students
    and ☰ → Operations → Students: **＋ Add a student** by name and school (`#stuNewCard`, `#stuNewName`,
    `#stuNewSchool`, `#stuNewAdd` → `studentMakeProfile`, for ANY student, staying with us or not), who is staying
    now (Make profile / Copy invite), every profile by school with **Copy invite** / Share on each not yet joined
    (`.adminStuRowWrap`, `[data-stucopy]`), one student's page (`S.hrStuOne`, ← `#hrStuBack`), Preview / See their
    app ("Back to HR" brings you back here, `gp-stu-back`), and archiving a finished school. Bound by
    `bindStudentsAdmin_()` (05-admin-hr.js) from `bindHr` too; `S.view='students'` (old links) lands here.
    Server: `studentsAdmin` / `studentAdminView` / `studentsArchive` are `canHR_` (HR and admins; were admins only).
    `studentsList` / `studentMakeProfile` still answer Hospitality and portal staff (`canStudents_`), but nothing in
    their menu opens them now.
- **Campus Leadership has HR, like the HR team — for its own campus** (Andrew, the same day: "people in campus leadership
  team has access to HR"; a read-only version came first and was replaced). `canHR_(s)` = admin, `hr`, or Campus
  Leadership (`canLead_`); `hrCampusOnly_(s)` (HR only through Campus Leadership) narrows it with `hrSees_(s, staffRow)` /
  `hrCandOk_(s, candidate)`: lists (`hrList`, `hrCandidates`, `studentsAdmin`, `reqStatusAll`, the boot's `hrDue` /
  `hrFollowUps`, the Monday HR reminder) hold their campus, and every write or file on a person (`hrMutate_`,
  `hrGetFile`, `reqSignature`, `hrArchiveMany`, `hrContractGate_`, `staffPdfGate_`, the candidate handlers,
  `findDoc_`, `studentsArchive`, `studentAdminView`) refuses one on the other campus. The required-papers list
  (`reqDocs`) is the base's own, so they edit it like HR. The boot's own card says `hr: canHR_(s)`, so every page check
  (`S.me.hr`) follows; `hrHtml` shows a 🔒 line to anyone without it.
  **Not the improvement plans**: they keep Uriah's rule for Campus Leadership (`pipClOf_`: the Campus Directors and the
  person's department director, their campus), so `pipCanStart_` / `pipLeads_` / the "HR will be told" push ask
  `hrTeam_(s)` (admins and anyone ticked HR) — the boot's card carries it as `hrTeam`, read by the page's `pipHr_`. The
  e-visa info reader (`visaReader_`) asks it too.
- tests: test-menu (the lines, Campus Leadership's HR), test-hr / test-hr-page (Campus Leadership: their campus only), test-students,
  test-student-app-ui (HR → Students), test-admin-select. Khmer §166.

## Human Resources (the HR page)
In the hamburger menu for an admin or anyone an admin has ticked **HR access** (`hr` on the
staff record, set via `adminUpdateStaff`, carried on boot as `staff.hr`; the item shows the
renewals-due count from boot's `hrDue`). `S.view==='hr'`, `hrHtml` / `hrPersonHtml_`,
bindings in `bindHr()`; the list loads on demand (`hrList`) with the same error card +
Try again as My Ministry.

- **A contract is for this base; time in YWAM is the person's**: `ywamSince` (a year,
  `ywamSinceOf_`, 1960..now) sits on the staff record, is set from the contract form through
  `hrSaveContract`'s payload (`ywamSince`; empty string clears, missing leaves it), and shows as
  "Started in YWAM in 2003 · 23 years in YWAM (anywhere in the world — e.g. their DTS)" above
  "With YWAM GP since Oct 2021 · 5 yr with YWAM GP" on the HR person page, and as "With YWAM GP
  5 yr · Started in YWAM 2003" in the list (Oct 2026, Uriah: Naomie did her DTS in 2018 but started
  with YWAM GP in Oct 2021). Time with YWAM GP counts from the **contracts**: a campus's start is
  the month HR set, else its earliest contract signed — never the profile's year (`p.joined`,
  labelled "Year I started with YWAM GP (not your DTS year)"), which people filled with their DTS.
  No contract and no month set: the line asks for the first contract. Someone can be 23 years in YWAM
  on a 2-year Siem Reap contract; the contract's `years` still drives the renewal date.
- **Admin → Accounts and HR → Everyone group a campus's people by kind of staff** (`staffGroups_`, shared; `[data-admingroup]` / `[data-hrgroup]`): "{Campus}
  ministries" (`staffType==='ministry'`), then "YAP and Campus staff" (`yap` / `campus`), then
  "Kind of staff not set yet" for anyone unsorted — each a `[data-admingroup]` with a
  `.mentorLabel` heading and count; the search hides a group whose rows all miss.
- **Contracts live on the staff record**: `contracts: [{id, signed:'YYYY-MM', years,
  notes, files:[{id,name,mime,size,added}], added, addedBy}]`, sorted oldest first; the
  **current** contract is the last one, a renewal is another row (`hrSaveContract`; same
  id = edit in place). A contract **ends on the first day of the month `years` after the
  month signed** (`hrContractEnd_`, both sides); status = archived / no contract / expired
  / renew soon (≤ `HR_DUE_DAYS` = 90) / active. Years served count from the earliest
  contract's month, else the profile's `joined` year.
- **Attachments are their own blobs** (`hrfile:<id>` = {name, mime, data:base64}); the
  staff record holds only the meta. PDF or image, ≤ ~4 MB (`HR_FILE_MAX_B64`). Deleting
  a file or its contract drops the blob (`hrDropFile_`). The client opens one by turning
  the data URL into a Blob URL (`hrOpenDataUrl_`) — a data: URL can't be a top-level page.
- **Archiving IS deactivating**: `hrArchive` sets `active:false` plus `archived:{at,
  reason, by}`, so the roster, the staff count, sign-in and the mentor pickers all follow
  with no extra work; `hrUnarchive` reverses it. The admin's Approvals page and its home
  badge count `!active && !archived` — an archived person is not a sign-up. Nobody
  archives themselves.
- **Every server test copies `team-seed.js` next to `api.js`** (api.js imports it).
- Later this page grows into processing potential staff and volunteers (the CRM side);
  keep the person page as the unit.
- **Candidates** (the CRM side, second tab `S.hrTab==='cands'`): potential staff /
  volunteers / students in the `candidates` blob — `{id, campus, name, type, stage, subtype,
  school, email, phone, country, source, assignedTo, nextStep, nextDate, expected, notes,
  staffId, log:[{at,by,kind:'stage'|'note',text}], archived}`. Stages `new → contacted →
  applied → interview → accepted → arrived` (`CAND_STAGES`, both sides); a stage change is
  logged by the server (`hrSaveCandidate`), notes append (`hrCandidateNote`), archive is a
  flag with a reason (`hrArchiveCandidate`, `null` to unarchive) — nothing is deleted. A
  next step with a date within `CAND_FOLLOWUP_DAYS` (7) counts as a follow-up due: boot's
  `hrFollowUps`, the Candidates tab, the menu badge (contracts due + follow-ups due).
  On `arrived`, the record can point at a staff account (`staffId`) and jump to their
  contracts page. Contact details and contract dates are personal data — never seed them
  from a file in this public repo (the old-CRM pre-fill was removed for that reason).
- **Bell reminders** (`notifItems_`): for an admin or anyone with HR, "N staff contracts
  are due for renewal" and "N candidate follow-ups are due", each with an **Open HR**
  button (`data-gohr`, bound in `renderNotifPanel` and in `bind()`). They are dated *today*,
  not *now*, so Clear hides them until tomorrow and they come back while the work waits.
- `test-hr.mjs` / `test-hr-candidates.mjs` (server) and `test-hr-page.mjs` /
  `test-hr-candidates-page.mjs` (browser) cover it.

## YWAM GP Portal (public/portal.html)
The application portal for YWAM Siem Reap — students (DTS, DBS, BCS, SMS), potential
staff, volunteers and short-term teams apply and follow their application; the
applications department works the same records as a CRM. Plan, milestones, URL and
deep links: **`docs/portal-plan.md`**. Milestone 1 is built (accounts, roles, the
access screen, the applicant dashboard shell with the timeline, a first staff view);
forms, documents and references follow.

- **Sign-in (Oct 2026): Google or email + password for applicants; staff keep username + PIN.**
  An applicant's **username is their email**. `createApplicant_` takes one of three:
  `{googleToken}` (a Google ID token — `verifyGoogleToken_` asks Google's tokeninfo and checks
  `aud` = `GP_GOOGLE_CLIENT_ID`, verified email, not expired; the name and email are Google's),
  `{email, password}` (8–200 chars, PBKDF2 in `secretHash`/`secretSalt`, `hashSecret_`), or the
  older `{username, pin}` (portal admins adding by hand). A Google account has no password: the
  server mints a **device token** (`addDeviceToken_`, 48 hex chars, hashed in `rec.tokens[]`, up
  to 8) that the page keeps as its "pin" — so every handler's `(username, pin)` is unchanged;
  `credOk_` is the one place PIN / password / token are checked (used by `verifyStaff_` and the
  staff login's re-checks). Handlers: `portalAuthConfig` (is Google on — the page draws the
  button only then), `portalLoginGoogle` (token → boot + `user` + `token`; `err:'new'` with the
  email and name when there is no account yet, `err:'staff'` for a staff email),
  `portalSetPassword` (own, applicants; on an older username + PIN account it also makes the
  email the username — the dashboard's "Switch to email and password" — and answers `user`).
  `portalRegister` answers `user` and `token` too.
  `portalMeOut_` / `portalAccountOut_` carry `authKind` google|password|pin;
  `portalUpdateAccount` sets `newPassword` on an email account (`newPin` → `no_pin_account`,
  username → `username_is_email`; changing the email moves the username with it).
  **Set `GP_GOOGLE_CLIENT_ID` on Netlify** (a Web OAuth client in Google Cloud with the portal's
  origin as an authorised JavaScript origin); without it the sign-in is email + password only.
  Page: `loginHtml_` (our own black **Continue with Google** button, `googleBtnHtml_` / `googleGo_` —
  Google's drawn button carries a white box on the dark page — over the GIS OAuth token client,
  `gsiLoad_`, `onGoogleCred_`; the server takes an access token or an ID token; email +
  password, "Staff, or a username and PIN?" → `P.pinLogin`), `registerHtml_` (password boxes, or
  "Signing up with Google" when `P.gtoken`), `signIn_`, `savePassword_` (the dashboard's contact
  card shows how you sign in and Change password). There is no email sending, so a forgotten
  password is reset by a portal admin on Accounts.
- **Install this app, in Profile & settings** (Nov 2026, Uriah). The bar under the header
  (`gpInstallPrompt`, rollup.js) goes for good once ✕'d (`gp-install-dismissed`); the card
  under My contract (`gpInstallCardHtml_`, 08-team-profile.js) stays until the app is
  installed and isn't shown when it's opened from the Home Screen (`gpStandalone_`). Where
  the browser offers its own prompt (`beforeinstallprompt`, kept as `_gpInstallEvt`) the
  button opens it, and an accepted install (or `appinstalled`) turns the card into
  "Installed — open YWAM GP from your Home Screen". Otherwise it unfolds the steps: iPhone /
  iPad Share → Add to Home Screen → Add; elsewhere the browser's ⋮ menu → Install app.
  GP Tasks keeps its own (12-tasks.js). tests/test-install-card-ui.mjs.
- **The portal installs as an app**: `portal-manifest.json` (its own `id`/`start_url`), the same
  `sw.js` (portal.html, its manifest and outreach-guide.js are in the shell, `gp-shell-v2`),
  `installCardHtml_` on the dashboard (the browser's install prompt where there is one, the
  Share → Add to Home Screen hint on iPhone, dismissable, gone once installed). The portal is
  meant to be the first door into the community — an account a student keeps through their
  time here; staff / volunteer applications from inside it (landing in HR) are the next step.
  **Its own icon** (Nov 2026, Andrew: "just like the GP Tasks and calendar, the same for the GP portal, and the icon
  fits it"): an open door on the portal's black with the YWAM GP spark, in the GP Tasks icon's flat style —
  `portal-180.png` (apple-touch-icon), `portal-512.png`, `portal-maskable-512.png` (art shrunk into the safe circle),
  drawn by `scripts/portal-icon.py` (Pillow; `python3 scripts/portal-icon.py public`). The staff side shows the install
  card too (`installCardHtml_(true)` at the top of `crmHtml_`, worded for staff), and the YWAM GP app's ☰ → Applications
  has **The Portal on your phone** (`portalapp` → `gpPortalAppOpen_`, end of 12-tasks.js: the link, the steps, Copy /
  Open the Portal) for anyone with portal access. tests/test-gp-tasks-week-ui.mjs.
- **The portal as a tool (Oct 2026)**: an applicant's dashboard has four tabs on top
  (`applicantNavHtml_`, `P.aview`): 📋 Application (`meHtml_`), 👥 Meet our team
  (`portalMeetTeam` — the campus's campus-staff **and YAP as one list, "YWAM <Campus> Campus
  Staff"**; name, role, ministry, department only; photos one at a time via
  `portalStaffPhoto`, `loadStaffPhotos_`), 🧭 Team strengths (the staff app's questionnaire —
  `personality.js` is loaded by portal.html — taken by each person on the team, the same keys as
  the photos, or `me` for a lone applicant; blob `tpers:<candidateId>`; `portalStrengths` /
  `portalSaveStrength` {type, scores, source test|picked} / `portalDeleteStrength`; the page shows
  each result, the four groups and the E/I S/N T/F J/P balance) and 📚 Resources
  (`portalResources` — a list a portal admin edits on the staff side's Resources tab,
  `portalSaveResources`, blob `portalResources`, kinds guide|link|phone|note,
  `PORTAL_RESOURCES_DEFAULT`: the Outreach Leader's Guide, the teams booklet, 117/118/119, the campus
  address and the places list (Google Maps), and kind `app` — Grab, PassApp, foodpanda — drawn with
  the app site's favicon via Google's s2 service (`appLogoHtml_`, 📱 fallback) and a Get it link.
  A saved list is merged with the shipped one on read (`mergeResources_`): items shipped later are
  appended, ids the admin removed stay out (`dropped`, written on save), an empty saved value takes
  the shipped one). tests/test-portal.mjs and test-portal-page.mjs cover all four.
  The heading is `'{campus} Campus Staff'` — `campusName_` already says YWAM, so never prefix it
  again. **Our team, staff side** (portal admins; nav `toTeam`, `P.view==='team'`,
  `teamAdminHtml_` / `bindTeamAdmin_`): the same cards with Edit — name, role and photo go
  through `portalSaveStaffCard(user, pin, staffId, {name?, role?, photo?})`, portal-admin only and
  only for the cards applicants see (`meetStaffOk_`: campus/yap of the admin's campus). **It never
  writes the GP app's staff record**: the GP app seeds the card and the portal's changes sit on top
  in blob `portalTeamCards` {cards: {staffId: {name?, role?, photo?}}} (`meetCard_(r, ov)`,
  `meetPhoto_`; `edited` flag; `{reset:true}` drops them). Photo as a jpeg data URI from
  `shrinkPhoto_(file, 384)`, '' to remove. **View as applicant shows every tab**: `portalViewAs`
  carries `strengths` (and a sample team has two sample members), `previewHtml_` swaps
  `P.aview/strengths/tphotos` in with the boot and draws `applicantNavHtml_('data-pvaview')`
  outside the inert frame (`P.pv.aview`); Our team and Resources load with the staff member's own
  creds (`meetOn` / `resOn` in `bindTabs_`).
- **A team that left archives itself (Oct 2026)**: `sweepLeftTeams_` runs on every `portalBoot` (Phnom Penh
  date, `pnpToday_`): a team at stage `arrived`, not archived, without `archiveOff`, whose last date in
  Cambodia (`teamLeaves_`: latest itinerary `to`) has passed gets `archived = {at, by:'auto', left}` and a
  log note. Nothing is removed (docs, photos, strengths, numbers stay). `archived.left` means: status
  `completed` ("Outreach complete", a thank-you note), `tripFromApp_` keeps the Teams Database entry
  `active` (only a hand-closed team is `cancelled`), and `applicantCand_(…, leftOk)` still lets
  `portalSaveTeamNumbers` through. Reopening it by hand sets `archiveOff` (kept by `cleanCandidate_`) so the
  sweep leaves it. Page: the Teams tab's chip reads 🗄 Archive and groups by year (`<details
  class=archYear>`, newest open) and quarter (`.archQ`, `archDate_` = left or at, `QUARTER_MONTHS`); the
  record shows `#archBanner`.
- **Portal on phones and desktops (Oct 2026)**: the staff list/record grid is `minmax(0,1fr)` with
  `.crm > * { min-width:0 }` — before, a long line in a record (its tabs, a chip row) stretched the column
  to ~570px on a 360px phone and the page slid sideways, cutting things off. The header title wraps beside
  the language / sign-out buttons under 420px (`.hbtns` never shrinks), roster names wrap instead of `…`,
  and on screens ≥1200px the Applications page (`body.wideStaff`) widens to 1400px for the list beside a
  record. Tests: "fits a phone" in test-portal-page.
- **Legal documents look like the paper (Oct 2026)**: every document (signing screen, the admin's Read it
  preview, the signed PDF) has the YWAM Siem Reap letterhead (`public/letterhead.jpg`, also inlined as
  `LETTERHEAD_JPEG` in legal-pdf.js so the function needs no file read) and the title centred. Headings that
  start "1. " are numbered sections, a size down from the Part headings; a list item "Lead: text" gets a bold
  lead-in; a paragraph with `style:'quote'` is set off with a bar. Portal: `legalHeadHtml_`, `legalHHtml_`,
  `legalListHtml_`, `legalReadHtml_` (read-only, every block type).
  The Child Protection Agreement has a box to tick after each Part and each numbered commitment (`readA`…`readF`,
  `c1`…`c8`), so people tick as they read; every box is needed to sign (`unticked`).
- **My contract & staff signing (Oct 2026)**: ☰ → My contract (`S.view='mycontract'`, `myContractHtml` /
  `bindMyContract_`, server `myContract`) — every staff member's own HR profile, read-only except their start
  dates (`mySaveStart`, same rules as HR's via `applyStart_`): time in YWAM and on each campus, their contracts
  and when the current one ends, and the legal documents. HR itself stays HR/admin-only. They sign on
  `portal.html?staff=1[&doc=<id>]`, which reads the GP app's saved sign-in (`gp-staff`) and uses
  `staffSignOpen` / `staffSignSubmit` (same screens and rules as applicants: `signRecord_` is shared), then
  links back to `teams.html?view=mycontract`. Records: `staff.legal[docId]`, blob `ssign:<staffId>`. Forms
  they signed as an applicant in the portal (their application by staffId or the same email, signed as 'me';
  never a team's) are copied in by `syncPortalLegal_` as `{from:'portal', candId}`; `hrLegalPdf` reads those
  from the portal's blob. The Child Protection Agreement is on everyone's Required list (`requiredFor_`
  item `legal:child`). The "Finish your profile" card (papers HR asks everyone to sign) is at the top of My
  contract (`reqMyContractCardHtml_`), not on My Home; a paper's page goes back to My contract.
- **Staff contract, filled out in person (Oct 2026, Uriah)**: only HR/admin opens the Volunteer Staff Contract
  (`STAFF_CONTRACT`, `sign.leader`). On someone's HR profile, **Send staff contract** (Andrew, Oct 2026: the one-time link first, no more "hand the phone over" — "Make the link for {name}", then Copy / Share on the card; filling it out together on HR's phone stays as the small second way there, `[data-hrfillout]`) — any time, also to
  redo a paper contract (it starts from that contract's month and years) — picks the period and calls
  `hrSendContract` (one waits at a time, `digital.status` awaiting_staff; starting again changes its period;
  returns `contractId`), then opens `portal.html?staff=1&hr=<staffId>&doc=contract:<id>` on HR's own phone
  (`hrContractOpen` / `hrContractSign`, HR only, `hrContractGate_`). The person reads, fills in and signs;
  HR signs under "Approved by" (name prefilled from `approver`; `leaderName` + `leaderSig` required, else
  `leader_required`) → signed at once, `approvedBy`, blob `scontract:<id>`.staff; the page goes back to
  `teams.html?view=hr&hr=<staffId>`. Staff never sign the contract themselves (`staffSignOpen` /
  `staffSignSubmit` are only the legal documents) and My contract lists only contracts in force. Only a
  signed contract counts (`contractInForce_` / `hrInForce_`); `contractState_` adds `soon` (≤ HR_DUE_DAYS),
  which drives the My contract notice on My Home (`contractNoticeHtml_`). The HR list (`hrHtml`) defaults to
  **By contract end** (`hrByEnd_`: run out the longest ago first, then renew soon, then by end, no contract at
  the bottom) with **By ministry** as the old grouping, and filter chips (`HR_FILTERS_`, `hrFilterHas_`):
  All, Expired, Renew soon, Current, No contract, Paper only (current contract not yet digital); each row
  says 📄 Paper or ✍️ Digital. PDFs: `hrLegalPdf`, `hrContractPdf` (HR, or the person for their
  own — a contract only from their own record).
- **Legal documents, signed on a phone (Oct 2026)**: YWAM Siem Reap's five forms (Photo Release, Accident
  Waiver, Liability Release Waiver, Acceptance of Place, Child Protection Agreement) live in `netlify/functions/legal-docs-default.js`
  as blocks (p / check / group / field / initial) with `sign {age, witness, guardian}` — English, verbatim
  from the paper forms (every document's own words have Khmer — the five team documents and the Volunteer Staff Contract — in `public/legal-km.js`; tests/test-khmer.mjs fails if a line has none, `LEGAL_KM` keyed by the English line, shown through `lk_` / `lkPeriod_` when the portal is in Khmer; the signed record and PDF keep the English; Claude's translation, not yet reviewed). Staff make a team's link on the record's ✍️ Legal
  tab (`portalSignLink`, token hashed as `portal.signLink.hash`, a new one turns the old off); anyone opens
  `portal.html?sign=<token>` with no account (`P.view==='sign'`, `signHtml_` / `bindSign_`; a saved sign-in
  is not booted), picks their name (`teamPhotoPeople_`), says if under 18, and signs each document:
  ticks, lines, initials and signatures drawn on `.sigPad` canvases (`bindSigPads_`, saved as JPEG
  base64 in `P.sign.pads`). `portalSignSubmit` checks everything and keeps the record per person in blob
  `tsign:<candId>:<key>` plus a snapshot of the exact text (`legalSnap:<sha256>`); the candidate keeps only
  `portal.signed[key][docId] = {at, name}` for the grid. `portalSignedPdf` builds the PDF on demand with
  `netlify/functions/legal-pdf.js` (hand-written PDF: Helvetica WinAnsi text, ticks, the JPEGs, a footer).
  A portal admin switches documents on/off on ✍️ Legal documents (`portalLegalDocs` /
  `portalSaveLegalDocs`, blob `legalDocs {off, contacts}` — the Child Protection Agreement's Part F reporting
  contacts). Every kind of applicant signs (`signPeople_`: a team's people, else just `me`), and from their own
  dashboard once at `practical`/`arrived` (`legalCardHtml_` → `openMySign_`): the sign handlers take
  `{user, pin}` in place of a token (`signFor_`), so the team link staff sent keeps working. Block kinds also
  include h / list / choice (one of; `choices`) / contacts, and fields can be `optional` or `prefill`
  (role, dates from `signPrefill_`). Choosing "disclose privately" on the agreement logs a note on the
  record and flags `portal.signed[key].child.disclose`. Every test that copies api.js copies both new files too.
- **The staff record in tabs (Oct 2026)**: `panelHtml_` keeps contact on top, then a sticky tab row
  (`#ptabs`, `[data-ptab]`, `P.ptab`, reset to overview per record via `P.ptabFor`): Overview (stage,
  owner, next step, team steps) · Trip · People · Documents (visa + docs + reference) · Numbers · Answers ·
  Notes, only the tabs a record has; the actions sit in `.panelFoot`. Only the open tab is drawn, so a test
  calls `ptab(page, id)` before reaching into one. Answers fold per form section (`.ansFold`, first
  open, answered/asked) with `#ansQ` Find in answers (`answersHtml_(…, {fold, q})`, `answerText_`).
- **Rooms booked (teams, Oct 2026)**: a team step `rooms` (after the visa steps, who: us,
  `side: true` — it can tick any time, so it is never the current step). Done when SR
  Hospitality has a booking for the team's trip: every write of `hosp:<campus>` goes through
  `saveHosp_`, which runs `syncTeamRooms_` → `cand.portal.rooms = {beds, from, to}` (null when
  there is none); opening SR Hospitality (`getHospitality`) catches up teams booked before.
  The portal shows "🛏 12 beds · dates" under the ticked step (`roomsLine_`), staff see the same
  in Team steps. Students and other single applicants have no booking link yet.
- **E-visa how-to and supporting documents (Oct 2026)**: Preparing to come (`VISA_PREP`) says to print colour copies of the letter of invitation (2) and of all the supporting documents and bring them (Andrew, Oct 2026). Once a team's letter of invitation is
  uploaded (or "Letter of invitation sent" is ticked — `visaOpen_` in api.js, `app.visaOpen`), a
  drop-down **How to apply for your e-visa online** (`visaHowHtml_`, `#visaHow`) opens under the
  e-visa step in Where you are: the letter (`data-docopen`), the supporting documents
  (`data-visadoc`), what the e-visa form asks about us with Copy (`data-copytext`), the steps
  (`VISA_HOW`) and Preparing to come. Teams no longer get the separate visa card; individuals get
  the same drop-down inside theirs. Portal admins keep it under ☰ → 🛂 E-visa info
  (`visaAdminHtml_`, view `visa`): blob `visaInfo:<campus>` = {info:{org,address,phone,email,extra},
  docs:[{id,name,mime,size,parts}]}, defaults in `VISA_INFO_DEFAULT`. Supporting documents are big
  scans, so they go up and come down in ≤3 MB base64 parts (`portalVisaDocPart` in order, part 0
  starts it, the last lists it; `portalVisaDocGet` per part; blobs `vdoc:<id>:<n>`). Readers:
  portal/HR staff, or an applicant for their own campus once `visaOpen_` (`not_yet` before);
  writers: portal admins. The real PDFs (tax certificate, MOU, licence) are uploaded in the portal,
  never committed. Staff Overview shows "Next for us: the letter of invitation" (`#invNudge`) with a
  button to Documents. **Your team members** and **Documents** are folding cards
  (`foldCardHtml_`, `P.fold`): members open only while empty, Documents only while something is
  missing.
- **Additional documents for the e-visa (Oct 2026, Andrew: India and other nations need more)**: on a
  record's Documents tab, the Visa part (teams too now) has **＋ Needs additional documents for the e-visa**
  (`#visaExtraOn`, `visaExtraStaffHtml_`) → `portalSetVisaFlags(…, {extraDocs, extraNote})` (logged; refused
  `no_visa` for someone from Cambodia; the note, ≤600, says what they need). `docKindsFor_` then adds kind
  `visaextra` (`VISA_EXTRA_KIND`, `visa: true` — kept while files are in it, even once off), and "How to apply
  for your e-visa online" gets a numbered **Additional documents** part (`visaExtraHowHtml_`, `#visaExtraHow`:
  the note, the files, Upload) and the step "Attach your additional documents too."; the applicant's
  Documents card leaves `visa` kinds out. **Staff only**: `uofnNoteHtml_` (`[data-uofnnote]`, also
  `#uofnNote` on Overview) says to send a copy of the letter of invitation to the "UofN Invitation Letters"
  Telegram group chat, since the government may call them. It is page text drawn only on the staff record,
  never in `portalAppOut_` or the 👁 view. tests: test-portal.mjs, test-portal-page.mjs.
- **Call notes (teams, Oct 2026)**: a 📞 Call notes tab on team records (`panelCallsHtml_`,
  `bindCalls_`, draft in `P.call`) for what was said on calls with the leaders: date, who was on
  the call (starts as the leader), notes (≤5000, line breaks kept), newest first. Stored as
  `calls` [{id, date, with, text, by, at, edited, editedBy}] on the candidate, written ONLY by
  `hrCandidateCall(user, pin, candId, {id?, date, with, text} | {id, remove:true})` (HR / portal
  reach as for notes; edit and delete by the writer or a portal admin). `hrSaveCandidate` keeps
  `calls` from the stored record, and `portalAppOut_` never sends them to the applicant.
- **As they see it (Oct 2026, Uriah: "click on the e-visa steps to see exactly how they see it")**:
  on a team record's Overview every step in Team steps has 👁 (`[data-seestep]`, `P.seeStep =
  {id, step}`); tapping it draws that step under the row exactly as the team's dashboard does
  (`stepLiHtml_` — the one function both sides use for a "Where you are" step — on `asApplicant_(c)`,
  the staff record shaped like `portalAppOut_`, with `visaOpen` worked out the same way), boxed as
  `.asSeen`; the e-visa step comes with "How to apply for your e-visa online" open (`P.fold.visaHow`),
  its documents opening for that record's campus (`[data-ascampus]`). On other applicants, the Visa
  ticks under Documents have "See their e-visa guide as they see it" (`#seeVisa`, `P.seeVisa`) showing
  `visaCardHtml_` as it is for them at their stage.
- **☰ in the top-right corner, Sign out inside it (Nov 2026, Andrew: "move that hamburger menu … in the top right corner like in
  the impact app … put the sign out button in the menu … make navigating through the portal easy")**: signed in, the header is
  the language and ☰ (`#navMenu`, `.hbtn.icon.menuBtn`) for staff, admins and applicants alike; the old bar under the header
  (`#staffNav`) is gone — each page's own heading says where you are. The drawer (`menuDrawerHtml_`, still `#staffMenu`, drawn
  for anyone signed in) holds the staff groups (`staffMenuItems_`) or an applicant's tabs (`[data-amenu]`; a student has none),
  then **Sign out** (`#outBtn`) last, in `.menuFoot`. Signing out closes it. The applicant tab row is a real grid now (a later
  `.staffNav` rule had made it wrap 5 + 1), three to a row on a phone; the staff side's kinds of application (`.whatTabs`) four
  to a row on a phone. **🔥 GPDTS on My Ministry** (`#toGpdts`) shows only on the DTS tab (`P.what==='dts'`).
  The older notes below describe the bar as it was.
- **Staff side bar and menu (Oct 2026)**: above the bar, a small text link "← Go back to GP Home"
  (`#toGpApp`, `.gpHomeLink` — Uriah kept tapping the old ‹ button by mistake); the bar is one ☰ button
  that says where you are and nothing else — the three lines and the page's name (`staffNavHtml_`,
  `P.menuOpen`, `#navMenu`, `.menuHere`; the "Menu ▾" hint went, Uriah Oct 2026); the portal opens on
  Applications, which is the first item in the menu (`#navCrm`). The menu is a drawer that
  slides in from the right over a backdrop (`#staffMenu` fixed, `#menuScrim`, `body.menuOn`; ✕, the
  backdrop or Esc close it — a test that opens it must close it before clicking the page) with Applications, then two groups — Staff
  access (View as applicant, Link for applicants) and Admin access (Forms, Accounts, Our team,
  Resources, Who has access). The ids (`toForms`…) are unchanged, so tests open the menu first when
  a button is missing. **Who has access** (`P.view==='access'`, `accessHtml_` / `bindAccess_`): every
  active staff member from `portalAccessList` (portal admins) with Staff access / Admin access
  checkboxes that call `portalSetAccess`; only a GP app admin can switch admin access
  (`canGrantAdmin`), and GP app admins / Outreach Teams leaders are marked as having it anyway.
  **Teams tab order** (`teamOrder_`, `teamTrip_`): here now, then soonest to come, then no dates
  yet, then already gone; every other tab stays latest change first. Since Nov 2026 (Andrew) "here" and
  "coming" go by the team's dates **at our base** — the itinerary's base row (`tripOf_`'s `baseFrom` /
  `baseTo`, `teamBaseDates_`) — not its whole time in Cambodia, and each row says "In Siem Reap 10 Jan –
  20 Jan" (`teamDatesLine_`); a team with no base dates yet goes by its Cambodia dates.
  **Sort by** (Andrew, Nov 2026: "a toggle to order the lists by dates"; `listSortHtml_`, `#sortRow`,
  `[data-sortby]`, `#sortDir`): Teams — 📅 When they come (the order above, the default) · Date applied ·
  Latest change; every other tab — Latest change (the default) · Date applied. Date applied and Latest
  change have ↓ Newest first / ↑ Oldest first; not sent in yet always last (`listOrder_`, `appliedOn_` =
  `portal.submittedAt`). The line under a name follows the sort (`rowDateLine_`: "Applied 5 Sept 2026" /
  "Not sent in yet"). Kept per kind of tab on that computer (`gp-portal-sort`).
- **A team's photos (Oct 2026)**: instead of one team photo with names, the leader takes a photo
  of each person in the portal — `teamPhotoPeople_(c)` is the leader (from the form), the
  co-leaders (`co|<n>`) and every member (members now carry an `id`, kept through a rename —
  `cleanMembers_`). Photos live in one blob per team, `tphotos:<candidateId>`, by key, as
  small JPEGs the page shrank (`shrinkPhoto_`, 480px square; `TEAM_PHOTO_MAX_B64`). Handlers
  `portalTeamPhotos` / `portalSaveTeamPhoto` / `portalDeleteTeamPhoto` (the team, or staff via
  `docCand_`). `teamPhotoTally_` keeps `portal.photos {count,total}` on the record so
  `photosDone_` → `hasPhotoDoc_` can mark the team-photo document in without opening the blob
  (`teamDocsIn_`, the `photo` step). The team never sees the `photo` kind as a document
  any more (`meHtml_` filters it out — the names and photos live under Your team members and the
  timeline step ticks itself). Staff still see it on the record, for photos a team sent as files:
  `uploadsForRosterHtml_` lists the image uploads of that kind under the roster with a guess at who
  each is from the file name (`guessPerson_`), and Use fetches the file (`portalGetDoc`), shrinks it
  (`shrinkPhoto_`) and saves it as that person's photo (`portalSaveTeamPhoto` with the candidateId)
  — how YWAM Montana's uploads, made before the roster existed, go onto their people. A photo
  made that way remembers its upload (`fromDoc`), so the file is not offered again; and once
  everyone has a photo (`rosterDone_`) the uploads block and the staff record's `photo` document
  row are hidden — the roster is the one place. Page: `rosterHtml_` on the applicant's members card and the
  staff record (`panelMembersHtml_`), `bindRoster_`, and `teamSheet_` — a canvas with every face
  and name for the staff group chat (`#teamSheetBtn`, shared via `dutyShare`).
- **Country fields** have a search box (`countryFieldHtml_`, `bindCountrySearch_`): typing
  filters the select underneath and a single match picks itself.
- **Forms feel**: `SECTION_ICON` by section id, a "Nice — next: …" nudge after Next,
  `portalConfetti_` on a first submit.
- **An applicant is a staff row with `kind:'applicant'`** (`portalRegister`: username +
  PIN, name, email, phone and messenger ∈ whatsapp|telegram required, type ∈
  `PORTAL_TYPES`, campus ∈ `PORTAL_CAMPUSES` — Poipet runs DTS + DBS, Siem Reap all four — and
  for students a school that campus runs, else `school_not_at_campus`) plus
  `applicant:{type, school, candidateId}`. Their application IS a candidate record in the
  `candidates` blob (`source:'portal'`, `staffId` → the account, `messenger`,
  `portal:{createdAt, submittedAt, form, docs, references}`). `cleanCandidate_` carries
  `messenger` and `portal` through a CRM edit untouched.
- **Fail closed, in one place**: `verifyStaff_(u, pin, allowApplicant)` answers null for
  an applicant unless the handler passes `true` (`portalBoot`, `portalUpdateContact`).
  So every staff handler — boot, logs, goals, HR, admin — is closed to applicants without
  a check of its own; `staffLogin` answers `err:'applicant'` and teams.html sends them to
  the portal. Applicants are filtered out of `teamRoster`, both boot rosters, `getData`'s
  roster, `adminListStaff`, `hrList` and `staffProfile` (`isApplicant_`).
- **Portal access is a flag, never automatic**: `portalStaff` (see and work every
  applicant) and `portalAdmin` (that, plus granting portalStaff). `canPortal_` /
  `isPortalAdmin_`; an app admin has both. Set on **Admin → Portal access**
  (`adminPortalHtml_`, `data-portalstaff` / `data-portaladmin` ticks → `adminUpdateStaff`)
  or the person page's edit form; from inside the portal via `portalSetAccess` (a portal
  admin may set portalStaff, only an app admin portalAdmin; never on an applicant).
  `hrGate_` admits portal staff, so the CRM handlers (`hrSaveCandidate`,
  `hrCandidateNote`, `hrArchiveCandidate`) are the staff side's writes. Boot carries
  `staff.portalStaff` / `portalAdmin`, and the hamburger menu shows **YWAM GP Portal**
  (opens portal.html in a new tab) to anyone with access.
- **Scope by ministry** (`portalTypes_` / `portalMaySee_`; Nov 2026, Andrew: "those who are only in
  the DTS or DBS or any of the training school staff only see those applicants … for everyone … as
  admin, I can manually edit that"). A scope entry is a kind (`team`, `staff`, `volunteer`) or a kind
  and school (`student:dts`). **A school's own staff and leaders get the portal without a tick**
  (`schoolScope_`, `PORTAL_MIN_SCOPE`: GPDTS/DTS → dts, DBS, BCS, SMS), scoped to their school; the
  Leadership Development director (Campus Leadership, ministry Leadership Development) all four;
  Outreach Teams' people team applications (its leader without a tick, its members once ticked).
  Ticked portal staff with none of those ministries, portal admins and HR see everything. **An admin
  can set exactly what anyone sees** (`portalScope` on the staff record: a list, `['all']`, or none =
  from their ministry; `adminUpdateStaff {portalScope}`, `cleanPortalScope_`) — that wins over all of it
  and is itself a grant. App admins always see everything. Admin → Portal access shows "👁 Sees: DTS ·
  from their ministry" per row with Change (`portalSeesHtml_`, chips From their ministry · Everything ·
  DTS · DBS · BCS · SMS · Staff · Volunteers · Teams); `adminStaffOut_` carries `portal`, `portalSees`,
  `portalScope`; the portal's Who has access says "Sees: …" (`sees`). `portalBoot` returns `scope`
  (the header says "You see: DTS"), and `hrSaveCandidate` / `hrCandidateNote` / `hrArchiveCandidate` /
  `hrCandidateCall` refuse anything outside it for a non-HR caller (creating one included). The tab row
  (`.whatTab[data-whatfilter]`) shows only the tabs in scope (`inScope_`).
- **The Outreach Teams leader gets in without a tick** (`leadsTeams_`). Anyone whose `leads`
  include `Community Service|Outreach Teams` passes `canPortal_`, and is scoped to team
  applications unless they are also ticked Portal staff. Making someone that ministry's leader
  (Admin → Accounts) is the grant. Admin → Portal access says so on their row
  (`[data-teamsleader]`). `getMyBoot` sends `staff.portal`, so the menu shows the portal link
  to them too.
- **The application forms** live in data: `netlify/functions/portal-forms-default.js` (one
  form per key — dts/dbs/bcs/sms/staff/volunteer/team; sections → questions with `{en,km}`
  labels, a type, required, options, and an `audience` of all / khmer / international)
  is the shipped set — the DTS form (`dtsForm`) mirrors the base's own GP DTS Application
  Google Form (its Khmer is a fresh translation for review; the source PDF's Khmer was
  unreadable), the other schools share `studentForm`; a portal admin's edits (`portalSaveForm`, Google-Forms-style editor
  on the staff side, `formsHtml_`) are stored per key in the `portalForms` blob and
  `getForms_` lays them over the defaults (`isDefault` marks an unedited one;
  `portalResetForm` drops the stored copy). **Every server test copies this module next to
  api.js**, like team-seed.js. Answers are keyed by question id (`cleanAnswers_` keeps
  only questions asked of that audience). The applicant fills it section by section
  (`formHtml_`, `P.answers`, draft autosave via `portalSaveDraft`), `portalSubmit`
  checks required for their audience (`missingRequired_`) and moves stage new → applied.
  Staff read the answers on the record and correct them (`portalStaffSaveAnswers`, logged).
  After submitting, the applicant can still **edit their own answers** (`portalUpdateAnswers`:
  whole answer set, required re-checked, logged "Updated their application answers", stage
  untouched; the dashboard's "Edit my answers" reopens `formHtml_` in update mode — no
  autosave, "Save changes" on every section). Teams apply with estimated dates and head
  counts and firm them up this way; the team form's help text says so.
- **Accounts (staff side, portal admins only, `accountsHtml_`)**: every applicant account
  in one list — applicant accounts are not in Admin → Accounts, so this is their one
  place. `portalListAccounts` (no PIN material), `portalCreateApplicant` (same
  `createApplicant_` as sign-up, `createdBy` = the admin), `portalUpdateAccount` (name,
  username, email, phone, messenger, country, optional new 4-digit PIN; unique username /
  email; the CRM record's contact facts follow; refuses staff accounts with
  `not_applicant`), delete = `portalDeleteApplicant`. Portal staff get `not_authorized`.
- **The leader reference** (everyone but Khmer students and teams, `refNeeded_`) — it is a *leader*
  (pastor or leader) reference, never a friend's; the DTS form's contact section says so too: the applicant
  (dashboard, `refCardHtml_`) or staff (record panel, `panelReferenceHtml_`) makes a link with
  `portalReferenceLink` → `portal.html?ref=<token>`. The token is random, stored only as a
  sha256 hash in `cand.portal.references[]` (`refHash_`), expires after `REF_TTL_DAYS`
  (14), is single-use, and a new link revokes the pending one. Two public handlers need no
  account: `portalReferenceForm(token)` answers with the applicant's name, what they apply
  for and `forms.reference`; `portalReferenceSubmit(token, answers)` checks required, marks
  the token used, sets `portal.referenceDone` (ticks the timeline item) and logs "Leader
  reference received from …". `refState_` is what both sides see — the applicant's copy
  (`portalAppOut_`) never carries the leader's answers; staff read them under "Read it".
  The reference form is `referenceForm` in portal-forms-default.js (the base's Leader
  Reference Google Form; English only, Khmer left empty), key `reference`, editable in the
  Forms editor like the others. The leader's page is the `ref` view (`refHtml_`, gate look).
- **A team's trip is one 'stays' answer** (form type `stays`, question `itinerary` in the team form):
  `[{place, from, to}, …]`, the first row always our base (`base:true`, place = the campus name).
  Server: `cleanStays_` (drops empty extra rows, swaps reversed dates, cuts places at 80),
  `staysDone_` for required (base both dates, every added row complete). Page:
  `staysInputHtml_` + `calendarHtml_` (tap arrival then departure; two months from 600px),
  state in `P.cal`, writes go to the store for the input's prefix (`ansStore_`: a_ applicant,
  s_ staff edit, r_ reference) after `flushAnswers_`. `tripOf_` gives days in Cambodia (first
  arrival to last departure, inclusive), each place's days, and the first stop (visa); it also
  reads old applications' arrival / departure / arrivalKh / departureKh answers.
- **Team documents** (`PORTAL_DOC_KINDS.team`: passports, a team photo with names and flights
  first; then the letter of invitation and supporting documents `from: 'us'` — staff upload
  them, the team opens them and cannot upload or remove one — and the team's e-visas):
  `portalUploadDoc` (applicant after submitting, or staff in scope with a candidateId; PDF /
  images, ~4 MB, blobs `pdoc:<id>`, the record keeps only the list; up to `PORTAL_DOCS_MAX` = MEMBERS_MAX × 3 + 40 files a record, every kind together — it was 40, and a team of fifteen ran out before its last e-visas, Nov 2026), `portalGetDoc`,
  `portalDeleteDoc` (own record, or portal staff / HR in scope). Required kinds all present tick
  the Documents item. The page shrinks big photos before upload (`shrinkImage_`).
- **A question can open an upload box** (`attach: '<doc kind>'` on a yesno / choice question,
  kept by `cleanForm_`): answered with its first option (Yes) the form shows `attachHtml_` —
  that document's upload list — under it, applicant side only. The team form's
  `flightsBooked` ("Have you booked your flights yet?") attaches `flights`, and
  `portalUploadDoc` lets a kind the form attaches go up before the application is submitted.
- **Staff record for a team**: `panelTripHtml_` (total in Cambodia, each place, who handles the
  visa) and `hospitalityHtml_` — a copy-ready note: team name, Siem Reap dates with days and
  nights, males, females, couples / families. The list row shows "N days in Cambodia".
- **Staff tools live in a bar, not the header** (`staffNavHtml_`, `#staffNav`: Applications `#navCrm`,
  Forms `#toForms` and Accounts `#toAccounts` for portal admins, View as applicant `#toPreview`).
  The header keeps only language and Sign out: on a phone, four more buttons in it overflowed
  over the title and pushed Sign out off screen. The bar wraps rather than scrolls.
  The bar ends with **🔗 Link for applicants** (`#toLink`, `P.linkOpen`, `applyLinkHtml_`). It
  opens a panel holding the portal link to copy (`#applyLinkBox`, `#copyApplyLink`) and a chip
  for each kind of application (`[data-linkkind]`). Picking a kind copies `portal.html?apply=<key>`,
  which opens sign-up straight on that application. A scoped staff member only gets the kinds
  they work.
- **View as applicant** (staff side, anyone with portal access; `previewHtml_`, view `preview`,
  staff-bar button, and "View as this applicant" on the record panel): `portalViewAs(username, pin,
  {candidateId})` returns one record's own boot (scope applies, no PIN material) and
  `portalViewAs(…, {type, school, audience, stage, campus})` a sample applicant built through
  the same `portalAppOut_` / `getForms_`; nothing is written. The page swaps `P.boot` /
  `P.answers` for the preview boot, draws `meHtml_` or `formHtml_` (section chips), restores,
  and puts the result in `#pvFrame` with `inert` + pointer-events none, so nothing inside binds
  or fires.
- **Sign-up answers like portalBoot, form included** (`portalRegister`), and **lands straight in
  the application** (`openForm_`) — people made the account and forgot to apply. Until it is
  submitted the dashboard's hero says "Next: send in your application" (`#applyNext`,
  `#openFormTop`). `openForm_` still copes with a reply that lacks the form (refetches
  `portalBoot`; `bindForm_` returns without a form) — the first live team sign-up hit exactly
  that and got the error screen.
- **A team names its sending church, base or organization at sign-up** (`#r_team` →
  `teamName`, required on the page, optional for staff-made accounts): `createApplicant_` puts
  it in the draft as `teamName`, so the staff list (`candName_`) shows the team, not the
  leader, from day one and the form opens with its first question filled in.
- **Steps for anyone asked for a reference** (students not from Cambodia, staff, volunteers):
  Create account → Fill out the application → **Send your leader reference** → "Application &
  reference received" (done only when both are in) → We get in touch → Documents → … The
  reference is its own step, no longer a sub-item of Documents, and its own card on the
  dashboard (`#refCard`, right under the application). Moving the record to contacted counts
  the reference as in. Without a reference (Khmer students) the step is left out.
- **A dead screen is the worst failure**: `render()` wraps building and binding in try/catch
  and shows the error with a Back button instead of leaving nothing clickable.
- **Khmer or international** (`audienceOf_` — country Cambodia at sign-up, which is why
  country is required there): `refNeeded_` is false for Khmer students and for teams (no
  reference step then); `needsVisa_` is true for everyone not from
  Cambodia, and their dashboard shows the e-visa guide (`visaCardHtml_`, the text in
  `VISA_STEPS` / `VISA_PREP`) from acceptance on, with two ticks staff set on the record
  (`portalSetVisaFlags`: flightsConfirmed, invitationSent). A team's Documents card lists
  `TEAM_NEEDS`.
- **Deleting an applicant** (`portalDeleteApplicant`, portal admins / app admins only): removes
  the CRM record, any document blobs it lists, and the applicant account behind it — never a
  staff account (a record whose `staffId` is real staff loses only the record). The panel's
  "Delete this account and application" asks for the name to be typed back. Applicant
  accounts are not in Admin → Accounts, so this is their one delete.
- **A team's next steps (Nov 2026, Andrew: "fix the flow of the portal … for teams in specific. It's a bit confusing")**: the
  timeline marks one step "current" — often one that waits on us (the 1st call) — so leaders couldn't tell passports, names and
  photos and flights could go in already, and the places to do them were far down the page. Once applied, a team's top card has
  **Your next steps** (`teamTodo_` / `teamTodoHtml_`, `#teamTodo`, `[data-todo]`): passports and flights with their own ⬆ Upload
  (the Documents card's `data-docup` input), names and photos (`[data-teamgo="members"]` opens Your team members), the e-visas
  once open (`#visaHowGo` lives here now), getting ready to travel (`[data-teamgo="legal"]` / `"guide"`), and after arrival the
  team's numbers (`data-aview="metrics"`; "Keep … up to date" once some are in); then **Waiting on us** (`[data-wait]`: the 1st
  call, the letter once their documents are in, the 2nd call). A step in the list carries **Do it now ↑** in the timeline
  (`.stepNow`, `data-teamgo="todo:<step>"`). A team's cards after applying go members / documents / legal first, then the guide
  and the form (`restH+guideH+formH` in `meHtml_`). Khmer: docs/khmer-needed.md §134.
- **A team has its own stages and journey.**
  - **Stages** (`TEAM_STAGES`): new → applied → call1 (1st call) → docs (awaiting documents)
    → call2 (2nd call, cultural orientation) → practical → arrived. There is no interview.
    Older team stages map across on read (`TEAM_STAGE_FROM`: contacted or interview → call1,
    accepted → docs), and `cleanCandidate_` takes a team's own stages.
  - **Steps** (`teamSteps_`, used by `portalAppOut_` and `portalCandOut_`), in order:
    account, form, **call1**, then the documents group (**passports**, **photo**, **flights**),
    then the visa group (**invitation**: the letter of invitation and supporting documents,
    uploaded by staff; **evisa**: approved e-visas, uploaded by the team), then **call2**,
    **practical** and **arrived**. The visa group appears only for a team that needs a visa.
  - Each step carries `who` ('you' or 'us') and either `auto` (it ticks itself when its
    document is on the record) or `tick` (a staff checkbox through
    `portalTeamStep(user, pin, candId, step, done)`, for call1 / call2 / arrived).
  - **Staff can tick a document step by hand** (Nov 2026, Andrew: a team couldn't open its letter of invitation —
    "a manual thing where our staff … can just manually mark … flight, letter of invitation"): `TEAM_MARKS` (passports,
    photo, flights, invitation, evisa) joined `TEAM_TICKS`, so `portalTeamStep` sets `c.portal.team[step]` (logged "… —
    marked by staff"). A mark counts exactly as the upload would (`teamMarked_` in `teamDocsIn_`, `teamVisaDone_`,
    `visaOpen_`, `teamFlightsIn_`): the step, the stage moving on, the Teams Database's pending, the e-visa guide opening.
    Steps carry `mark`, `marked` and `byDoc`; the staff record shows a tick on a document step while nothing has ticked
    it or once staff did ("ticked by staff"), and the plain ✓ once a file is in. Rooms stays SR Hospitality's.
  - **Show them the e-visa steps now** (Nov 2026, Andrew: "some teams … need to apply as soon as possible but don't have all
    the information yet … a little checkbox that makes the steps for the e-visa process appear"): a staff tick under Team
    steps (`visaEarlyHtml_`, `#visaEarly`, `[data-visaflag="early"]`; for an individual it sits in the Visa part) →
    `portalSetVisaFlags {early}` (logged; `no_visa` for someone from Cambodia) → `visa.early`. `visaOpen_` is then true:
    the guide, the supporting documents and the e-visa upload (`teamDocsIn_` on the page) open before the letter and the
    documents are in; the steps and the stage stay where they are. Without a letter yet the guide says it will come
    (`#visaNoLetter`). Hidden once the letter is in (the steps are open anyway). Khmer §127.
  - **A button to them at the top** (Nov 2026, Andrew: the Norway team couldn't find them, folded under step 8): while a
    team's e-visa steps are open and its e-visas aren't all in (`visaGoWanted_`), the hero's line says so — "Your letter of
    invitation is in…", or, opened early with no letter yet (`letterIn_`), "You can start your e-visas now … your letter of
    invitation will follow" — with **🛂 How to apply for your e-visa online →** (`#visaHowGo`), which opens the fold and
    scrolls to it. Khmer §128.
  - **The stage follows the steps forward on its own** (`teamAutoStage_`, run after a tick
    and after every upload): call1 done → docs; passports + photo + flights in and the
    e-visas approved → call2; call2 done → practical. It never moves back; unticking Arrived
    returns the team to practical. Every move is logged.
  - On the team's side, the visa card and the letter and e-visa uploads stay hidden until
    passports, photo and flights are in — or until the e-visa steps are open (`app.visaOpen`: the letter
    uploaded, or staff opened them early), so a team still missing a photo finds the letter under Documents
    (Nov 2026, the Rogaland team). Portal staff get `teamStages` for the stage picker
    and for the Teams tab's chips and tiles. The GP app's HR page uses `TEAM_CAND_STAGES`
    for a team.
- **A team application is a team in the Teams Database** (`syncTeamTrip_`, linked by
  `candidateId`, id `ta_<candId>`).
  - It is made on submit and updated on every answer change, whether the team makes it
    (`portalUpdateAnswers`) or staff do (`portalStaffSaveAnswers`). Closing the application
    cancels the team and reopening it restores it.
  - The name, where the team is from, the Siem Reap dates and the head counts follow the
    application. Metrics, men and women reached, notes and hosting staff are kept.
  - The team enters its own Outreach Teams numbers on its dashboard (`#teamNumbers`,
    `portalSaveTeamNumbers`; shown — and accepted, else `not_arrived` — only once staff have
    ticked Arrived, so it doesn’t confuse a team before it comes). The
    metric list comes from `taxonomy.js` plus `metricOverrides` in the applicant's
    `portalBoot`.
  - Staff still edit everything in the Teams Database; `saveTeamTrip` keeps the link, and
    the card shows "🛂 From the portal". A team deleted there stays deleted: the tombstone
    keeps its `candidateId`.
  - **Every team application is in, at any stage** — submitted or not, dates or not, even one
    added in the CRM (`hrSaveCandidate` syncs it). `cleanTrip_` lets a linked team (`candidateId`)
    have no dates yet; it is listed with "Dates not set yet", not on the calendar, and `tripFromApp_`
    keeps what staff filled in when the application has nothing for a field.
  - **Pending until its flights are confirmed** (`teamFlightsIn_`: flight itinerary uploaded,
    `visa.flightsConfirmed`, or the team past the documents stage): a linked team still waiting
    comes back from `getTeamTrips` with `pending: true` and its `portalStage`, and
    `withTeamRows_` leaves it out of the dashboards (`pendingTeamIds_`). The Teams Database
    shows "⏳ Pending", keeps it under "Here now or coming" even once its dates
    have passed, and its own tiles skip it (`tripFinished_`).
  - **The team card is short** (`teamCardHtml_`): name, "⏳ Pending", the dates and number of
    days, and people (total, men, women); a finished team says whether its numbers are in. The
    rest is in Edit. **🛂 Open application** (`[data-openapp]`, for anyone with portal access)
    links to `portal.html?open=<candidateId>`, which opens that record on the staff side of the
    portal (`openFromLink_`) and tidies the address.
  - **Volunteers Mobilized is the team's head count** for a team leaving on or after
    `TEAM_AUTO_FROM` (2026-10-01). `tripMetrics_` in api.js gives the dashboards `size` in its
    place, and `tripMetric_` in teams.html does the same for the Teams Database tiles. Neither the
    Teams Database form (`teamInputMetrics_`) nor the portal's numbers boxes have an input for it.
    Earlier teams keep the number logged for them. YWAM Nelson is in `team-seed.js` (Alexis's
    week-37 entries, 17 people), so it keeps its 29.
  - **Recovered numbers** (`recover` on a `team-seed.js` row): YWAM Dalat (week-31 entries) and
    Church on the Rock (week-32 entries) carry the Outreach Teams figures logged by hand for the
    week each left. `getTeamTrips_` gives them to a saved team that is the same team (same campus,
    name has the `recover` word, left within 7 days) when it has no numbers yet, and drops the
    seed row; otherwise the seed row is the team. Either way it counts once.
  - **Calendar** (`teamCalHtml_`, `S.teamView='cal'`, `S.teamCalYm`, `S.teamCalSel`) is a
    month grid with weeks starting on Monday. Each team is a bar across its days, split at
    the week edge (`.cont` / `.more`) and laned when teams overlap. Bars are coloured pending,
    coming, here or been, and tapping one opens its card. The month's teams are listed underneath.
  - **Numbers from the portal, both sides**: the team's dashboard card shows as soon as it
    has applied (a missing link is made on its `portalBoot`), and the staff record has the
    same boxes (`portalStaffSaveTeamNumbers`, `teamTrip` on each team in the staff boot).
  - **Drafts count too.** A team goes in as soon as its application has Siem Reap dates,
    whether submitted or still a draft. `portalSaveDraft` syncs it, and nothing is written
    when nothing changed. On the staff record, `#teamDbState` says whether the team is in the
    Teams Database. If it isn't, **Add to the Teams Database** (`portalStaffSyncTeam`) puts it in,
    or explains why it can't: `no_dates` or `deleted`.
  - Applications from before the link existed, or whose sync was missed, are filled in
    by `backfillTeamTrips_` every time the Teams Database is read (`getTeamTrips`, and so
    `getMyBoot` for Outreach Teams staff). It covers submitted, open team applications with
    no linked row at all, so a deleted team is never brought back. An application from before
    the trip question takes its earliest and latest date answers.
- **The timeline is derived on the server** (`portalAppOut_` → `portalSteps_` /
  `portalStatus_`): account → form → received → contact → documents & reference →
  interview → accepted → practical → arrived, walked from the CRM stage in
  `PORTAL_STAGE_ORDER`; status ∈ draft | pending | in_review | interview | accepted |
  practical | arrived | closed. The applicant never sees the owner or the next step.
  `CAND_STAGES` gained `practical` (fees, packing, visa, travel) and `CAND_TYPES` gained
  `team` — both sides.
- **portal.html has its own look, on purpose — it is NOT in the YWAM GP theme.** Black page,
  white type, Inter + Kantumruy Pro, one centred card at a time (the way an application
  portal reads: logo and "YWAM GP Portal" on top, then sign in, with "Start an
  application" leading to the seven choices). Its `:root` tokens live in the page;
  `test-theme.mjs` keeps checking only index / teams / help. `body.gate` is every screen
  before sign-in (centred hero header); signed in, the header is a slim bar. `PORTAL_LOGO`
  at the top of the script names the YWAM mark file once it is dropped into `public/`;
  until then the GP mark stands in and no missing file is requested. Fonts out of the
  render path, `logo.js` + `km.js` + `taxonomy.js`, session under `gp-portal` (not
  `gp-staff`), one `portalBoot` per open. Deep links
  `?apply=dts|dbs|bcs|sms|staff|volunteer|team`, `?lang=km|en`, `?ref=` (milestone 3).
  Responsive for real: one column on a phone, `.two` two columns and the CRM list + side
  panel from 900px. All strings through `t()`; `test-khmer.mjs` scans portal.html too.
- Tests: `test-portal.mjs` (server: sign-up rules, every closed door, own record only,
  the access matrix, timeline follows the stage), `test-portal-page.mjs` (browser: front
  door + deep link, sign-up, dashboard, Khmer, desktop layout, staff side),
  `test-admin-portal-access.mjs` (the Admin screen).

## Personality types (public/personality.js)

Anyone can take a 40-statement questionnaire (or pick a type they already know)
and get one of the sixteen four-letter types, a drawn character for it (male or
female), a description, and tips that change with their ministry and the season
they say they are in. Entry: the Personality card on My Home; a teammate's type
from their profile. Screens: `ptestHtml` (S.view 'ptest') and `ptypeHtml` ('ptype').

- **Everything in personality.js is YWAM GP's own** — the questions, type names ("The
  Guide", "The Host"…), descriptions, tips and the avatar art. Only the four
  letters and the idea of four preference pairs come from Jung / Myers–Briggs.
  "Myers-Briggs" and "MBTI" are trademarks and the official questionnaire is
  copyrighted; 16Personalities' test, type names, text and characters are theirs.
  Never paste any of it in, however close a match looks. The screens may look
  16Personalities-like; the words and pictures must stay ours. The fine print on
  every screen says it is not the official MBTI® assessment — keep it.
- **Who sees what** (tests/test-personality.mjs holds all of it):
  - the no-PIN `teamRoster` is public to the internet and carries **none** of it —
    `publicStaff_` is unchanged; `rosterStaff_` adds the avatar for signed-in
    callers only (boot roster, `teamRoster(user, pin)`, `staffProfile`);
  - a teammate sees a type, its avatar (type + sex) and its bars only while its
    owner has "Show my type to the team" on (the default);
  - **season is private** — "a stretched season" says how someone is doing, which
    is not a directory fact. It lives only in the owner's `profile.personality`.
- **Team → Personalities** (`teamPersonalityHtml_`, `S.teamMode='pers'`): the team's mix
  added up on the page from the roster's shared `avatar.type` — so someone with sharing
  off is neither counted nor named, and season never appears. Whole campus by default;
  a department or one ministry from the select (`S.teamPScope`). The four groups, each
  pair with the team's lean (`TP_LEAN` 65% or more on one side; `TP_LEAN_TEXT` is YWAM GP's
  own wording) and who has which type. Counts only, never anyone's bars.
- **The server re-checks the maths.** `cleanPScores_` refuses bars that disagree
  with the letters (E:80 on an I type), so the screen can never contradict itself.
- **The type and season lists exist twice** (personality.js and `PTYPE_CODES` /
  `PSEASON_IDS` in api.js); the test fails if they drift.
- **Scoring is balanced on purpose:** five statements keyed each way per pair, so
  agreeing with everything lands on 50/50 rather than on a type.
- **Khmer:** all ~390 strings are in `PENDING_KM` (machine-translated, unreviewed —
  docs/khmer-needed.md §52, questions first). Type names translate as one phrase
  via `pTheName()` — Khmer has no article, so never glue a translated "The" on.

## GP Strengths (public/gpstrengths.js) — the free strengths finder, YWAM GP's own

Thirty-four strengths in four groups — Doing (9), Leading (8), Relating (9),
Thinking (8) — found through 102 "which is more like you?" pairs (~15 min,
saved as you go). Results: a Top 5 with what each means, what to watch for and
how the team can use it; for the owner, where their top 10 fall across the four
groups and all 34 ranked. The Team tab's Strengths map adds up everyone's Top 5.
(A CliftonStrengths recorder existed briefly; it was removed. Any Gallup
results saved then are still in `staff.strengths` but nothing reads them.)

- **YWAM GP's own, through and through — Uriah's call.** The app has no
  CliftonStrengths feature and never mentions Gallup or CliftonStrengths on
  screen. Every name, statement and description is YWAM GP's own; never borrow a
  Gallup theme name or a variant of one (the test checks five-letter stems
  both ways against Gallup's 34, kept in the test only), their wording or
  their domain names.
- **Pairs, not agree/disagree**, so it ranks rather than rating every good thing
  highly. The pairs are fair by construction and the test re-checks it: each
  strength in six pairs, three each side, always against another group and
  against every other group at least once, never the same pair twice, never in
  consecutive pairs, each of its six statements used once.
- **The server scores it.** The page sends only `answers`; `gpStrengthsScore_`
  in api.js works out scores (−12…+12) and the Top 5 (tie-break: score, then
  strong choices won, then list order — same as `gpGSScore`). A `top` sent by
  the page is ignored. `GS_IDS` / `GS_PAIRS` mirror gpstrengths.js; the test
  fails on drift.
- **Visibility:** nothing on the public roster; `rosterStaff_` and
  `staffProfile` carry the Top 5 ids while shared — never the answers or scores;
  the owner's `profile.gstrengths` has everything. Draft answers live in
  localStorage (`gp_gstr_draft`) until saved.
- **Khmer:** all ~515 strings in `PENDING_KM` (docs/khmer-needed.md §53).

## Tests (☰ → Tests, About me → 🧪 Tests; teams/17-tests.js, Nov 2026, Uriah)
"I want to do the prepare and enrich course, as well as the APES test … can we make a test section." One page,
`S.view='tests'` (`testsHtml_`, `S.tests.sub`), `?view=tests`: Personality and Strengths (their own screens),
🔥 Fivefold gifts, the Language level test (opens Learn Khmer's test), and 💍 the couple check-up. The fine print
says these are YWAM GP's own, not the official MBTI®, PREPARE/ENRICH or APEST assessments — keep it.
- **Fivefold gifts (APEST, Ephesians 4:11)**: YWAM GP's own 30 statements (`APEST_QS`, six per gift, English and
  Khmer side by side, read through `lx_`), 1–5, a draft on the phone (`gp-apest-draft`). The server scores it
  (`saveMyApest` → `apestScore_`, `APEST_ITEMS` = each statement's gift in the page's order — tests/test-tests.mjs
  fails if the two drift): each gift 0–100, `top` all five in order. `staff.apest` {answers, scores, top, takenAt,
  share}; the owner's copy in the boot's `profile.apest`; a teammate (`rosterStaff_`, `staffProfile`) sees the top two
  only while shared; the public roster nothing. Results: five bars, the top two explained (`APEST_GIFTS`: what it is,
  what you bring, watch out for). Alan Hirsch's APEST / 5Q test is his — never copy it.
- **Couple check-up** (Uriah chose "our own" over PREPARE/ENRICH, which is a licensed assessment taken through a
  certified facilitator — its questions can't be in the app): 40 statements in ten areas (`MC_AREAS` / `MC_QS`, each
  area with a talk-it-over question), each partner on their own. One partner starts it (`mcStart`: partner and an
  optional counsellor, both active staff on either campus; dating / engaged / married; at most `MC_MAX_OPEN` 3
  unfinished), each answers (`mcAnswer`, all `MC_N` = 40 or none), the couple can change the counsellor
  (`mcSetCounselor`) or delete it (`mcDelete`). Blob `mcheck` (`mutateKey_`). **Private**: only the two partners and
  their counsellor are ever sent it (`mcOut_`) — no admin door; before both have answered each sees only their own
  answers and the counsellor only who has answered; then all three see both. Results (`mcResult_`): each area as a
  bar, every statement marked a strength (both 4+), talk about it (2+ apart) or grow in it (both 3 or less), the area
  with differences open with its question. Push `mcInvite` / `mcReady` → `teams.html?view=tests`.
- **Enneagram** (Dec 2026, Uriah: "add enneagram test to the app"; Tests → 🔢 Enneagram, `#testEnnea`, staff only): YWAM GP's own 45
  statements (`ENNEA_QS`, five a type, never two of a type in a row, English and Khmer) and nine types under our own names
  (`ENNEA_TYPES`: Improver, Carer, Go-getter, Original, Thinker, Guardian, Adventurer, Defender, Bridge-builder — each with what it
  is like, at your best, watch out for, to grow). 1–5, a draft on the phone (`gp-ennea-draft`), scored on the server
  (`saveMyEnnea` → `enneaScore_`, `ENNEA_ITEMS` = the page's order, test-checked): `staff.ennea` {answers, scores 0–100, top (all
  nine), type, wing (the stronger neighbour; 9 and 1 are neighbours; 0 on a tie), takenAt, share}. Results (`enneaResHtml_`,
  `#enRes`): the type's card (`#enMine`), the wing, nine bars (`#enBars`), the next two to read (`[data-enopen]`), the share tick
  (`#enShare`). The owner's copy in the boot's `profile.ennea`; a teammate (`rosterStaff_`, `staffProfile`, `#enPerson`) sees only
  `{type, wing}` while shared; the public roster nothing. Nothing of the RHETI® or any published Enneagram test or its type names
  is copied (the test checks the names), and the page says so. Not in the team or student apps, nor in the job fit.
- tests/test-tests.mjs (server), tests/test-tests-ui.mjs. Khmer: docs/khmer-needed.md §107 (and the statements in
  17-tests.js).

## Library (public/library.js) — ten-minute reads
Menu → Library. All 44 books from Craig Groeschel's four leadership lists ("44 Books
Every Leader Should Read", the current list Uriah sent — Lead Like Jesus, not Dalio's
Principles), on four shelves (Lead & grow, People & culture, Habits & goals, Create &
communicate). `GP_LIBRARY.startHere` is the "⭐ Start here" chip: ten to read first for
leading at YWAM GP (culture, teams, hard conversations, vision, systems, execution).
- **📘 Our papers** (Dec 2026, Andrew: the staff manual "into the library"; end of teams/18-library-plus.js, `libPapersHtml_`, `#libPapers`,
  `[data-libpaper]`): a row in the Library, after Start here, of the papers HR asks everyone to read (HR → ✍️ Required: the staff manual,
  the child protection policy…), from the boot's own `reqDocs`, each ticked when signed (`S.required`) and opened through `reqDocFile` /
  its link (`reqOpenDoc_`). Staff only; with none uploaded HR and admins get a line on where to upload (`#libPapersHint`). **The manual
  itself is never in the code** (the repo is public): HR uploads it in the app. tests/test-lib-papers-ui.mjs.
- **Our own words.** Each summary (vibe, big idea, 8–10 key ideas, try this week, "for us
  at YWAM GP", one line) is written for YWAM GP — no quotations, nothing from the books or any
  summary service. Brain and money claims are framed as the author's view where debated.
  About 2,000–2,500 words each (Oct 2026: lengthened towards Blinkist, `mins` 10) — each
  key idea 180–240 words with a story or example from the book (ours are labelled
  "Simple everyday example").
- **Audio was OFF in the app** (Oct 2026, Uriah: the phone voices — iPhone's above
  all — aren't good enough); since Dec 2026 it is on for books recorded with Gemini (see "The Library read aloud with Gemini's voice"). `LIB_AUDIO_ON=false` in teams.html hides every 🎧 and fetches
  nothing; the player below stays, tested, for when the books are recorded.
- **Recording is by hand, not in the app:** `scripts/record-library-audio.mjs` (Andrew will
  set up the Azure account; Microsoft Azure Speech is the one service with natural Khmer —
  Sreymom, Piseth — as well as English). `--lang en|km --voice andrew|ava|…|sreymom|piseth`,
  `--dry-run` (characters, rough cost: ~$10 a language), `--books a,b`, `--force`; files to
  ./library-audio (gitignored), or `--upload` (NETLIFY_SITE_ID + NETLIFY_AUTH_TOKEN) straight
  into the blob store `gp-audio` — NOT `gp-data`, so the nightly backup doesn't copy it. One
  MP3 per reader screen, saying exactly what that screen shows; a second run records only
  screens whose text or voice changed. AZURE_SPEECH_KEY / AZURE_SPEECH_REGION live only in
  the runner's environment. `audio.js` (files, read-only for the books — its one exception is
  Learn Khmer's single words, recorded on the spot when the site has the key, see Learn Khmer) and api `libAudioIndex`
  (which books are recorded) serve it; turn `LIB_AUDIO_ON` on and the reader plays a book's
  recording (fetched whole for iPhones, next screen fetched ahead, page turned on its end,
  Media Session lock-screen controls), the phone's voice only where there is none.
- **The player** (🎧, built Oct 2026, off — see above): `libAudio*` in teams.html; without a recording it uses the phone's own voice
  (speechSynthesis — free, offline, nothing stored). 🎧 Listen on a book page, or 🎧 in the
  reader's top bar, reads the open screen in order (the paragraph lit, `.libSpeaking`),
  turns the page at the end of each step and stops at the final summary; ⏸ stops; the
  speed (0.8–1.5×) is kept as `gp-lib-rate`; leaving the reader stops it. Khmer needs a
  Khmer voice on the phone (many Androids can add one; iPhones have none) — without it the
  app says so rather than reading Khmer in an English voice. tests/test-library-audio-ui.mjs.
- **Made at YWAM GP** (shelf `gp`, shown first after Start here): original guides written for
  YWAM GP — `original: true`, author "GP Library", no ISBN — so far Working Well with
  Westerners (for Khmer staff) and Working Well with Cambodians (for Western staff), 11 key
  ideas and ~3,000 words each (`mins` 14) — and **FIGHT: Our Values** (`fight-our-values`,
  Oct 2026), a guide to YWAM GP's five values built on leadership's statements and behaviours
  (cover motif `fight`; `overview: 'fight'` puts the 1-on-1 check-in's FIGHT overview —
  `fightOverviewHtml_`, built from `OO_FLOW` / `OO_VALUES` — on its first reader page, `#fightOv`) — the first two mirroring each other on money, conflict, the
  body and men and women, and learning each other's language. Their
  fine print says they are not published books and describe tendencies, not rules. The
  shelf's colour is YWAM GP ink (#17150F), not laterite — the brown clashed with the black YWAM GP.
- **Keeping Each Other Safe** (`keeping-each-other-safe`, Made at YWAM GP, Oct 2026): the
  safeguarding guide — what safeguarding is, kinds of concern, how to raise one in the app
  (Team → Advisory Board → Raise a concern, which emails only the safeguarding contacts),
  emergency numbers in Cambodia (Police 117, Ambulance 119, Fire 118, Child Helpline 1280),
  what to do when someone tells you, and everyday safe habits. It invents no YWAM GP policy:
  it says the written policy comes from the leaders and the board. The concern card links
  to it (`data-safeguide`).
- **Our Staff Manual, Made Short** (`our-staff-manual`, Made at YWAM GP, Dec 2026, Uriah: "find YWAM Cambodia staff manual and put it into the library
  shortened contextualized and with a slide"): from the UofN Cambodia Staff and Ministry Leader's Manual (January 2023 edition), twelve key ideas in English
  and Khmer, its slides in library-teach.js, second in the "New at YWAM GP" plan. It says it doesn't replace the manual or a contract. **Left out on
  purpose** (the Library and this repo are public): the manual's notes on working with the government, its legal, land and national-office finance
  sections, the abuse report form, and anyone's name. When the manual changes, change it in all three library files.
- **Marriage & family** (shelf `family`, 💍, laterite; shown right after Made at YWAM GP — `libShelvesShown_`; Nov 2026,
  Uriah, for pre-marriage training and married couples): The Seven Principles for Making Marriage Work (Gottman &
  Silver — a research book, said so), The Meaning of Marriage (Keller; his complementarian view given as his),
  Sacred Marriage (Gary Thomas), Boundaries in Marriage (Cloud & Townsend), Things I Wish I'd Known Before We Got
  Married and The 5 Love Languages (Chapman), and Growing Kids God's Way (the Ezzos — Uriah's pick after being told
  it is debated; the summary says so plainly, keeps discipline general, and points health questions to a doctor). In
  English and Khmer, written by Claude without the books to hand; details it was unsure of were left out, so someone
  who has read them should check. The test expects 44 + the GP guides + 10 classics + 7 here.
- **Running on EOS** (shelf `eos`, ⚙️, deep teal; shown right after Made at YWAM GP, before Marriage & family —
  `libShelvesShown_`; Nov 2026, Uriah: "train our guys on EOS"): What the Heck Is EOS?, Traction, Get a Grip, Rocket Fuel,
  How to Be a Great Boss, Process! (id `process-eos`) and The EOS Life, in English and Khmer, tag `eos`, reading plan
  "Running on EOS". Shorter than the rest on purpose (8 key ideas, ~1,650 words, `mins` 9; the test's floor for this
  shelf is 1,500). Each `forUs` ties the book to the app's Rocks, Scorecard and the leadership meeting. Their page carries
  a trademark line (`libEosFine_`: EOS® etc. are EOS Worldwide's; our summaries, not affiliated). Written by Claude
  without the books to hand — details it was unsure of were left out. The test expects 44 + GP guides + 10 + 7 + 7.
- **YWAM classics** (shelf `ywam`, 🌊, cobalt; shown right after Made at YWAM GP; Oct 2026):
  ten foundational YWAM books in the same ten-minute shape, in English and Khmer — Is That
  Really You, God?, Making Jesus Lord, Daring to Live on the Edge (Loren Cunningham),
  Intimate Friendship with God and Intercession, Thrilling and Fulfilling (Joy Dawson),
  The Father Heart of God (Floyd McClung), Spiritual Warfare for Every Christian (Dean
  Sherman), Discipling Nations (Darrow Miller), The Book That Transforms Nations and Why
  Not Women? (Cunningham). No ISBNs (not guessed). Written by Claude from what is known
  of each book, without the books to hand — details it was unsure of were left out;
  someone who has read them should check. Covers use motifs waves, crown, edge, flame,
  incense, heart, shield, globe, openbook, pair. The test expects 44 + the GP guides + 10.
- **Khmer** (`public/library-km.js`, `GP_LIBRARY_KM`, keyed by book id, same parts in the
  same order) is loaded only when someone reads in Khmer (`libLoadKm_`), and is NOT in the
  service worker's install list (~1.8 MB raw) — it is kept offline after that first read. The
  Library **follows the app's language, with no switch of its own** (`libLang_`; the old
  `gp-lib-lang` is ignored): in Khmer every cover, tile, title and author is Khmer too —
  every entry has a `title` and `author` (`libTitle_`, `libAuthor_`; authors sounded out in
  Khmer letters), and covers draw Khmer titles in Kantumruy Pro, sized by length.
  `libKmEnsure_` loads the file and says so if it can't. Written by Claude in plain spoken
  Khmer; "ministry" is កិច្ចការបម្រើ as in km.js. Titles and authors are in khmer-needed.md for review.
  When a summary changes in library.js, change its Khmer too — the test checks the shape.
- **Loaded only when opened** (`libLoad_`, `data-optional` so a failed load says so on
  the page instead of the whole-app error screen); sw.js precaches it for offline reading.
- **Covers nod to the real books, drawn by us** (Oct 2026): each book's `cover` in
  library.js (built from covers.json) picks colours from `GP_LIBRARY.palette` (the app's
  paper, ink, cobalt, marigold and the shelf hues), a type style (sans / serif / display),
  title top or bottom, and a motif from `LIB_MOTIFS` in teams.html — the one idea its real
  cover is known for (Start with Why's circle, Made to Stick's tape, the Tipping Point's
  match, Purple Cow's cow), as our own simple SVG, never the publisher's art. Titles are
  sized so the longest word never breaks, then `libFitTitles_` shrinks any that still
  overflow in the font the phone actually has. Moving parts (`cv*` classes) animate only
  while on screen (`libLiveCovers_`, IntersectionObserver) and never under reduced
  motion. A book without a `cover` falls back to the shelf's patterned series cover.
  Nothing is fetched; covers work offline.
- **Laid out like a book-summary app:** the home is rows you swipe sideways (Continue
  reading, Start here, one per shelf, each with See all → a two-column grid), tiles with
  the cover on a tinted square; a book page with Start reading, What's it about, What's
  inside; a reader (`libReaderHtml_`, `S.libStep`) one key idea per screen — intro, the
  ideas, a final summary — with a progress bar. **Pages turn by swiping** (a slide-in
  animation, `S.libDir`); there are no Back/Next buttons along the bottom — only slim ‹ ›
  tabs at the screen edges (`#libPrev` / `#libNext`) and, on the last screen, Done — mark
  as read. The first three times a book is opened a "Swipe to turn the page" pill with a
  moving 👆 shows (`S.libHint`, `gp-lib-swipehint`; a swipe retires it). The reader is a
  full-screen fixed layer on the plain page colour; while it is open the body has class
  `libReading` (NOT `reading` — that is the Bible verse banner's class, and sharing it
  painted the reader yellow-brown). Tiles, the book page and the reader take the tint of
  the book's own cover (`libTint_`). Library headings use the body font; Koulen is for the
  covers only.
- "Read" ticks (`gp-lib-read`) and where you are in a book (`gp-lib-progress`) are this
  phone's only (localStorage). To add a book, add an object to `GP_LIBRARY.books`;
  tests/test-library.mjs checks the shape.

## A hundred books, and 🎧 that comes back by itself (Dec 2026, Uriah)
- **28 books more** ("let's make it a full 100"): the **Faith & mission** shelf (`faith`, 🕊️, 19) and nine on the older shelves, each in English and Khmer with a
  quiz and slides. Written from reviews, excerpts and reading notes, not the books (The Pursuit of God from its full text) — someone who has read
  one should check it; the Khmer is a draft. "Jesus" is ព្រះយេស៊ូវ throughout. New books have no recording until Admin → 🎧 Book audio makes it.
- **🎧 was missing** with no connection or a failed first try, and always in Look around, the previews, the student and the team app: `libAudioIndex` is
  open to all, so `run()` sends it straight out (`open_`); the last list is kept on the phone (`gp-lib-audio`), a failed try is made again after 15 s,
  and a list older than ten minutes is asked for again (`libAudioIdxLoad_`).
- **Recommend to someone** is for leaders and admins (`libCanRec_` → `lib.canRec`: Campus Leadership, whoever leads a ministry, YWAM GP's leaders); the
  book of the month stays Campus Leadership's and admins'.

## A starter rock and two projects for every ministry (netlify/functions/starter-sets.js; api.js runStarterSets, 24 Dec 2026, Uriah)
**Taken away again (26 Dec 2026, Andrew: "let's remove it all. I think it'll be more confusing than helpful")**: the hourly run calls
`runStarterGone` once (`once:starterGone`) instead of `runStarterSets`: every starter task not ticked (`sx_…`, by `tool:setup`) and every starter
rock / project nobody changed (`rk_sx_…` / `pj_sx_…`, still `updatedBy: 'tool:setup'`) are deleted; a ticked task stays, unlinked from what went;
one a person changed stays as theirs. No starter sets are put in any more (starter-sets.js and its test are kept). What follows is history.
"A set of projects and even one rock and a couple projects to every single ministry … as examples, but also as potential real projects and tasks." The hourly
run puts them in **once a ministry** (`once:starterSets`), on both campuses: a rock (four tasks through the quarter), a project that uses the app for that
ministry (weeks 1–3) and a real one (weeks 5–9). For this quarter, or the next when fewer than eight weeks are left. Owner = the ministry's leader; the tasks
are shared out so everyone serving there has some (GP Tasks → Inbox and the ministry's list); no pushes, no bell items. From then on they are ordinary rocks,
projects and tasks (`example: true`, `by: 'tool:setup'`): changed or deleted by whoever may, and never put back. A ministry with its own rock that quarter gets the
projects only. Titles are English, the Khmer (a draft) is in the note. Campus Leadership gets none. **A new ministry in taxonomy.js needs a set here** —
tests/test-starter-sets.mjs fails without one. Projects themselves show only where the beta part `projects` is open; the tasks and rocks show for everyone.

## My scorecard is ONE list (24 Dec 2026, Uriah: "all into one … the same format … make it for all the people … I can't star all the details")
This changes "My scorecard, and the stars" below / above. No "All the detail" fold and no director's card (`dsHtml_` is drawn only when `myscore` is off): the directors'
detail are rows (`MEET_APP`: mentor / contract / rocks / health by group; the International's own check-ins, app use and goals), a department director also has mentors,
contracts and rocks. **Whoever mentors someone has their 1-on-1s as rows** (`kind 'oop'`, `myOopVals_`: `oop:mine`, `oop:theirs`, the last four weeks as a % of two each,
goal 100 until changed); the bold 1-on-1 card on My Home stays and has the same star (`.ooStar`). **Everyone stars up to three** (`msCanStar_`): they lead their own list; only
Campus Leadership's (`msTeam_` / `myLeader_`) also go on the leadership meeting's scorecard, where a leader's own 1-on-1s are a row each. Numbers nothing dates (who has
a mentor, rocks on track) are kept once a week by the hourly run (`runLevelBank`, `levelWk:<campus>`); before that, only this week and last show.

## Smooth motion — in beta, part `motion` (teams/91-motion.js, Dec 2026, Andrew)
"Make it fluid with motion, like iPhones do … when you make a new task, it zooms out of the plus button … shows where it's coming from …
buttery and very smooth." One layer that watches the page (a MutationObserver on body), so no screen was changed:
- **A sheet or pop-up** (`role="dialog"`, or one of `MV_SHEETS`: .gtSheet, .schedSheet, .askSheet, .lnSheet, .opsSheet, .orSheet, .hpSheet,
  .tQrSheet, .g4Box, .sbSheet, .huntShow, .scbPop, .gameIntro; never `MV_SKIP`: the drawer, hwApp, tour, the Library reader…) grows out of
  the thing tapped in the last 0.9 s (`_mv.tap`, a capturing pointerdown) and shrinks back into it when it closes: the removed sheet is put
  back at the end of body as a ghost (`.mvGhost`, inert, no pointer events) for `MV_CLOSE_MS` and then removed. Only an animated transform
  **added** to the sheet's own (`composite:'add'`, so a sheet centred with translate(-50%) is unaffected) and opacity; with no tap, it rises
  28px. A browser without `composite:'add'` only fades. **The same sheet drawn again** (same id, else the same classes, added and removed in one
  batch — a redraw while it is open) moves nowhere. Dimmed backgrounds (`MV_SCRIM`) fade. The sheets' own CSS entrances stand aside under
  `body.gpMotion`.
- **Pages**: `render` (a global) is wrapped; when `S.view` (or My Ministry's tab) changes, #main eases in (`MV_PAGE_MS`), not while the
  widget zoom (`hwApp`) runs.
- **Pressing**: a button (`MV_PRESS`) sinks by its size (7px of its width at most 4.5%) and springs back on release; a finger moving 10px lets go.
  Animated with the CSS `scale` property through the Web Animations API, so no stylesheet transition is overwritten.
- Off under prefers-reduced-motion and outside the beta; under a test browser unless `gp-motion-test` is set (a ghost would otherwise sit under
  other tests' selectors for a moment). Ghosts keep their ids; being last in body, the real element is found first.
- tests/test-motion-ui.mjs (`MV_SHOTS=<folder>`). sw.js SHELL v99.

## Projects & tasks scorecard — in beta, part `workscore` (teams/89-workscore.js; api.js getWorkScore, Dec 2026, Uriah)
"A scorecard for … each department's ministries projects in progress … how many projects and tasks are running, and how many are completed … overall base …
week by week progress." Read only and counted on every read — nothing typed, nothing new stored.
- **Where**: `wscHtml_({where, dept, campus, only})` on every leadership role's Overview (`#wsc_over`, a department's director has their own first and open), the
  leadership meeting's Scorecard above the league table (`#wsc_meet`, not the board room) and a department meeting's Scorecard (`#wsc_dept`, that department by
  ministry). Projects & rocks | Tasks (`[data-wsck]`), four figures, two charts of thirteen weeks (`[data-wscwk]`, a tap says the week in words; a table
  under them), a row a department (`[data-wscdept]` → `[data-wscmin]`), its % = finished in the thirteen weeks of those and what is still going. Admins pick
  the campus. Asked once, kept five minutes (`S.wsc`).
- **What counts** (`getWorkScore(user, pin, campus)`): tasks of ministry and department lists (created → ticked); projects (the projects board, leadership's board,
  Technical's `ops` projects — whose linked task isn't counted again); rocks for their own quarter (unfinished at its end, they stop being counted, not
  "finished"). Not: personal lists, `_me` rocks and projects, the starter project (`learn`), `cnh`, 1-on-1 tasks, requests. **Counts only — no titles or names.**
  A deleted task or project is gone from past weeks too. A rock now keeps `doneAt` (`rocksMutate_`); one finished before that counts on its last change.
- **Who**: Campus Leadership and admins the whole campus (`scope 'base'`); whoever leads a ministry, their department only (`all` null); nobody else.
- tests/test-workscore.mjs, tests/test-workscore-ui.mjs (`WSC_SHOTS=<folder>`). Words inline (`WSC_TX`), Khmer a draft. sw.js SHELL v96.

## Teach this book — in beta, part `teach` (teams/88-teach.js, public/library-teach.js, Dec 2026, Uriah)
"Can you make slideshows for all of the books in [Khmer] and English? And then just easy presentation for people who want to … teach it."
- **A Library book's page → 🧑‍🏫 Teach this book** (`#tchGo` → `#tchCard`): slides in English · ខ្មែរ · both (Khmer big, English under), 15 minutes (three
  ideas) · 30 (five) · every idea; the slides in a row to look through (`#tchStrip`), **▶ Start**, **⬇ PowerPoint**, **🖨 Print the notes**.
- **One deck** (`tchDeck_(b, len)`) that the screen, the PowerPoint and the paper all draw: cover, a question to open with, the big idea, a slide an
  idea (three points), talk in threes, the book's quiz (the answer on the next slide; not in 15 minutes), try it this week, one line to remember.
  The notes are the book's own summary, plus a line on how to lead that part (`TCH_N`).
- **The slide words** are `library-teach.js` (`GP_TEACH[bookId]` = {top, en|km: {open, i, q}}), loaded only when a card opens; the Khmer is a draft. **A
  new or changed book needs its entry there** (three points an idea, in library.js's order) — tests/test-teach.mjs fails without it.
- **Presenting** (`#tchLayer`, outside #main): tap right / left, swipe, arrows or space; N or 📝 for the notes, Esc / ✕ closes; the screen stays
  awake; a phone held upright has the notes under the slide. Slide sizes are in cqw, its colours set on it (`TCH_C`), alike in light and dark.
- **The PowerPoint** is written on the phone (`tchPptxFiles_` → `tchZip_`: plain Office XML, speaker notes included, Khmer in "Khmer UI"); a phone
  gets its share sheet. No text is a picture, so it can be edited in PowerPoint, Keynote or Google Slides.
- tests/test-teach.mjs draws every slide of all 72 books in each language and fails if one is cut off (`TCH_SHOTS=<folder>`). sw.js SHELL v95.

## The Library, read together (teams/18-library-plus.js, Nov 2026, Uriah: "improvements that will motivate our team to read")
All of it rides on the boot's `lib` (`libOut_`; `libClub` is in BOOT_KEYS) — no extra call on open. Guests and students get
none of it (`libOn_()`).
- **Book of the month** (Campus Leadership or an admin, on a book's page: `#libMonthSet` / `#libMonthClear` →
  `libSetMonth(bookId, title, note)`; blob `libClub.month[campus]` = {ym, bookId, title, note, by}; a new month clears it):
  the Library leads with it (`libMonthHtml_`, `#libMonth`, "n of N at {campus} have read it" — a count, no names), My Home's
  Reading card names it, and the campus's phones hear of it (`libMonthNew`).
- **Reading plans** (`GP_LIBRARY.plans`: new-staff, pre-marriage, marriage, new-leader, hearing-god, habits; `end:'couple'`
  ends in the couple check-up): a row on the home (`#libPlans`), a page per plan (`S.libPlan`, the next book marked), Start /
  Stop (`libSaveMine {plan:{id,on}}`; on the phone too, `gp-lib-plans`). **A mentor (or Campus Leadership) gives one**
  from the mentee's page (`libMenteeHtml_`, `#libMentee`, `libGivePlan`; pushed `libPlan`); a given plan has no Stop.
  The mentor's card shows books this year, the goal and each plan's progress (`getMenteeLogs.library`) — never the notes.
- **Finishing a book** (`libFinish_` from the reader's Done): confetti and a card on the book's page (`libDoneCardHtml_`,
  `#libDone`) — any new badge, "What is one thing you will do?" (`#libTakeText`, ≤400, kept as `lib.notes[bookId]`, shown
  after as "My one thing"; a tick puts it on this week's goals), once only "Show the books I finish to my campus?", and
  what to read next (`libSuggest_`: the plan's next book, then shared topics).
- **Read together**: the campus feed (`#libFeed`, the last 60 days, only people who said yes — `lib.share`, off until
  asked; the tick sits under the feed), Read the most (`#libTop`, counts only), and **Recommend to a teammate**
  (`#libRecOpen`, the people picker, a note; `libRecommend`, five a day, pushed `libRec`; shown in their Library
  `#libRecs` and My Home's card until cleared, `libRecDone`).
- **My reading** (`libMineHtml_`, `#libMine`, below Start here so covers stay on the first screen): books this year, a
  goal for the year (6 / 12 / 24 / 52, `lib.goal`), weeks in a row with a book finished (`libWeekStreak_`), badges
  (`libBadges_`: first book, 5 / 10 / 25 / all, a shelf finished, a plan finished).
- **Finding a book**: a search box (`#libFind`, title / author / topic, results in `#libFindOut`, typing kept) and topic
  chips (`GP_LIBRARY.tags`, every book has `tags`; `S.libShelf='tag:<id>'`); a book's page lists its topics.
- **My Home** (`libHomeCardHtml_`, `#libHome`, above About me): carry on with the book you were in (`gp-lib-last`), this
  month's book, a recommendation waiting. `teams.html?view=library` opens the Library.
- **The weekly nudge** (Profile → Reminders: `#remRead`, `#remReadDay`; `push.reading`, `push.readDay`, Saturday by
  default): on that day the daily reminder adds the month's book if unread (`libMonth`), else a ten-minute read (`libRead`).
- **A quiz after a book** (end of 18-library-plus.js, Nov 2026, Uriah: "a couple of multiple-choice questions to see if
  they read it, and their score"): a book's `quiz` (library.js: three `{q, a:[4], c}` written from that book's own summary;
  its Khmer `quiz` in library-km.js, same order, `c` from the English). Offered on the finish card and on a read book's page
  (`#libQuizGo`, `libQuizBtnHtml_`): one question at a time (`#libQuiz`, `[data-libqa]`, options shuffled each try,
  `S.libQuiz`), then "2 of 3 right" with each right answer and what was chosen; Try again / Done. Skippable, no points.
  The best score is kept as `lib.quiz[bookId] = {best, of, at}` (`libSaveMine {quiz}`, `libQuizClean_`); the book page shows
  "🧠 Quiz 3/3" (`#libQuizBest`), My reading and a mentor's Reading card the totals (`libQuizSumHtml_`; `getMenteeLogs.
  library.quiz` — counts only). So far on the EOS shelf, Start here, Made at YWAM GP and Lead & grow (28 books); a book
  without `quiz` simply has no button. tests/test-library.mjs (shape, Khmer), test-library-club(-ui).mjs.
- New Library sections use `.libHead2` / `.libScroll`, never `.libSecHead` / `.libRow` — test-library-ui counts those as
  shelves. tests/test-library-club.mjs (server), tests/test-library-club-ui.mjs. Khmer: docs/khmer-needed.md §109.

## The Library: highlights, notes and talking about them (end of teams/18-library-plus.js, Nov 2026, Andrew)
"Like the Bible app … highlight things you like … write a note … private, or public for everyone in our base … comment on it,
like it … ask for prayer — private, public, or just to your mentor."
- **Sentences, not whole paragraphs** (Nov 2026, Andrew: "highlight specific sentences … and then from there you can put a
  note on that"): `lnSplit_` cuts each paragraph once into `span.lnS[data-lns=k]` (after . ! ? ។ ៕ and any closing quote,
  before a space; a sentence crossing bold or italics is several spans with one k). A tap picks a sentence; more taps in
  the paragraph stretch the pick over the sentences between (a tap on an end lets it go); a tap on a sentence I marked
  picks what I marked (`lnSelect_`). The pick is underlined (`.lnSelS`), a colour paints just its spans (`.lnHlS`) and
  then lets the pick go. A row carries `s` / `e` (the sentences; `libNoteSave` matches on them, -1 or absent = the whole
  paragraph, as rows made before; `lnOut_` sends them), so one paragraph can hold several highlights and notes of mine.
  `lnRange_`, `lnSame_`, `lnSpans_`; tests in test-lib-notes(-ui).mjs. Khmer §122.
- **In the reader** every paragraph can be tapped (`lnDecorate_` numbers `.libReaderBody` p / li in page order, outside
  `.fightOv`: `data-lnp`; a row's place is bookId + step + p + the language read): a bar comes up (`#lnBar`) with four
  colours (`LN_COLORS`), 📝 Note (`#lnNoteBtn`) and 💬 n when others wrote there (`#lnParaBtn`). My highlights are drawn in
  their colour (`.lnHl-<colour>`, rgba, both themes); my note shows 📝, others' 💬 n. The bar and the sheet are drawn into
  `#lnRoot` (outside #main) by `lnDraw_` without a render, so the page never turns and typing is kept (`S.ln.draft`, `S.ln.cmt`).
- **The note** (`#lnSheet`, mode edit): the words (≤1000), who sees it — 🔒 Only me · 🤝 My mentor (only with an approved
  mentor) · 👥 Everyone at the campus — and 🙏 Ask for prayer (not for Only me). A conversation (mode thread): ❤️, comments
  (≤500), 🙏 I prayed; my own note shows the counts, not buttons. The book's page lists them (`lnBookHtml_`, `#lnBook`: the
  campus's, then Mine, each with "Read it in the book"); the Library's home has **What encouraged us** (`lnFeedHtml_`,
  `#lnFeed`, the boot's `lib.notesFeed`: the newest 8 shared with me in 60 days, short). One `libNotes` call per book opened.
- **Server** (api.js "highlights, notes"): blob `libHl` (in BOOT_KEYS) = [{id, staffId, campus, bookId, title, lang, step, p,
  quote, color, note, vis, prayerId, likes, comments:[{id, staffId, text, at}], at, edited}], one row per person per
  paragraph. `libNotes(bookId)`, `libNoteSave(rec)` (no colour and no words → the row goes; a shared row needs words;
  `no_mentor`; back to private drops its likes and comments), `libNoteDelete` (owner, or an admin for a campus note),
  `libNoteLike`, `libNoteComment` (push `libComment` to the owner; 60 a day), `libNoteUncomment` (writer, note owner, or
  admin), `libNotePray`. **Who sees a row** (`lnCanSee_`): its owner; vis campus → active staff on its campus; vis mentor
  → the owner's approved mentor (push `libMentorNote` / `libMentorPray`). Never applicants, students, guests or the board;
  nothing of it on the roster, a profile or the week's board.
- **A prayer request is a real one**: asking for prayer writes a `prayers` row (scope campus or mentor, `lib: {bookId,
  title, noteId}`), so it is on ☰ → Prayer too ("📚 From “title”", `[data-prlib]` opens the note) and "I prayed" is one
  count in both places; taking prayer off, going private or deleting the note takes the request down.
- `?view=library&book=<id>&note=<id>` (the pushes' link) opens the book with that note's conversation (`S.ln.open`).
- tests/test-lib-notes.mjs (server), tests/test-lib-notes-ui.mjs. Khmer: docs/khmer-needed.md §114.

## The look-through of Nov 2026 (Uriah: "look through the app to see ways you can improve the experience and debug anything")
Every screen was opened at 320px, in English and Khmer, light and dark, looking for script errors, anything wider than
the phone, and English left in Khmer. What it found, and the rules that came out of it (tests/test-polish-ui.mjs):
- **Words written straight into the markup never reach Khmer.** Profile & settings and Create my profile had ~45 labels,
  buttons and placeholders as plain English (`<label class="f">Full name</label>`), though many were in the dictionary.
  All go through `t()` now. `showMsg(text)` passes its text through `t()` itself, so a pop-up written in English shows in
  Khmer when the dictionary has it (its parameter was called `t`, which hid the translator inside it). Khmer: §110.
- **A date box has its own minimum width**: two side by side ran off a 320px phone (`.dateRow input { min-width:0 }`,
  stacked under 360px). Learn Khmer's three areas scroll in their own row instead of widening the page.
- **Under 360px the header is one row** (smaller logo, gaps and buttons); the ☰ used to drop to a second row.
- **On a dark card use the on-dark tokens**: the holiday names on the leave page's allowance card were `--ink` on
  near-black (`.allowCard .holidayNote`). test-theme had no holidays in its fixture, so it never saw them.
- **A label is tied to its field** (`gpLabelFix_` at the top of `bind()`): `label.f` / `label.fieldLabel` get `for` their
  next box, so tapping the label focuses it and a screen reader reads a name. The leave tick is `role="checkbox"`.
- **Adding Khmer by script: write to the `var PENDING_KM = {…};` line, by name.** In km.js the `};` just before the
  "Reviewed last" comment closes REVIEWED_KM, not PENDING_KM — a script that appended there put ~165 unread drafts in
  the reviewed dictionary (caught before it merged; REVIEWED_KM must stay exactly what a native speaker has read).
- **Every test file must be in run-all.mjs's SERVER or BROWSER list.** Eight were in neither, so CI never ran them; the
  runner's pre-flight now fails when a `tests/test-*.mjs` is in neither list.

## Picking a person is a drop-down; a redraw keeps every sheet where it was (Dec 2026, Andrew)
"On the leadership kanban board, when you assign people a task, it's a bit messy because it just opens and shows. Just have
like a drop down and then click on the person. And when I click on the person or the date it jumps up to the top of the card …
look through the app and look for those things."
- **The people picker** (`ppickHtml_`, 12-tasks.js) is a field like a drop-down (`.ppickDrop`, `.ppickField`, the input
  `.ppickFace[data-ppickq]` with ▾ `.ppickCaret`): it shows who is chosen (the name as the field's text, `.has`, × to clear) or
  "Choose someone" / "Add someone…"; a tap or focus opens the list under it (`ppickOpen_(key, on)`, `S.ppick[key].open`, no
  redraw); typing narrows it, Enter picks the first, Esc closes; a tap on a name picks and closes; leaving the field closes it.
  A tap in the list keeps the field's focus (mousedown prevented). **Always open** (as before) where the picker is itself the
  "find someone to add" box: GP Tasks' new task (`new`), sharing a list (`share`), the structure's Add people (`sb`,
  `sbalso`), the improvement plan's start (`pip`), Who leads what (`ml*`), the worship rota's slots (`ws.*`) — `PPICK_KEEP`,
  or `inline:true` from a caller. A test that clicks a name without typing first clicks `[data-ppickq]` to open it.
- **A redraw keeps scroll** (`gpScrollKeep_` / `gpScrollPut_` in `render()`, 01-core.js): every element with an id under
  `#main` that was scrolled (a sheet — the Kanban card, a task, a booking, a form — a row of tabs, a board) is put back after
  the redraw, on the same screen only (switching screens still opens at the top). Picking a person or a date redraws, and the
  sheet used to go back to its top. tests/test-lead-board-page.mjs (fails 194 → 0 without it).
- Khmer §209.

## The bell: Clear all, and news that is over (Dec 2026, Andrew: "If you clear all, it will stop sending you notifications … when you get a leave request accepted … once it passes, some people continue to get that")
- **Clear all remembers the items it cleared, not a moment** (`visibleNotifItems_` / `clearNotifications`, 02-goals-okrs.js):
  each item has a key — its date and its English words (`notifKeyed_` works them out in English, so switching to Khmer
  brings nothing back) — and Clear all keeps the keys on the phone (`gp-notif-hidden` = {key: day cleared},
  `NOTIF_KEEP_DAYS` 120). It used to keep ONE time (`gp-notif-cleared`) and hide everything dated before it, so a notice
  that arrived later but was dated earlier (a decision whose leave began before, a phone clock running ahead) never
  showed. Items dated today or this week (numbers due, HR, the check-in) still come back the next day / week while the
  work waits, because their date is in the key. `sticky` items can't be cleared (add your email, `key:'email'`). A phone
  that cleared the old way has what that time hid turned into cleared keys once, and the time dropped.
- **News that is over leaves by itself**: a leave decision only while `decidedAt` is within `NOTIF_FRESH_DAYS` (30) and the
  leave hasn't ended (none without a `decidedAt` — old records sat there for good, dated by the leave's first day); a
  1-on-1's answer once its day has passed, or a month after an answer with no day (`notifFresh_`).
- **The slide-down shows an item once**, not once a day (`gp-banner-seen` keeps 60 days, keyed like the bell): an old
  approval used to come down again every morning. What is dated today still comes again tomorrow.
- tests/test-notif-clear-ui.mjs.

## Search, and the app's own "are you sure?" (teams/19-ux.js, Nov 2026, Uriah: "build 1, 2 and 5")
- **No Today card on My Home** (Nov 2026, Andrew: "let's get rid of that"): the ☀️ Today list that sat above the
  summary card was taken out; the bell and each page's own cards say what is waiting.
- **🔍 Search** (`#findBtn` in the header, first; `gpFindOpen_` → `#findRoot`, a full-screen layer drawn by
  `gpFindDraw_` without a render, so the box keeps its focus): pages, people, ministries, books. **Pages are read off
  the bottom bar and the ☰ menu themselves** (`gpFindPages_` renders the menu, reads its items, and opens one by
  clicking it) — so search can never offer a page the person's role doesn't have; a few deeper pages are added by hand
  (My contract, Mentorship, Goals & Tasks, Support raising, Who's here). `FIND_WORDS` gives each page other words
  ("holiday" → Leave Request). People are the roster (→ `staffProfile`, Team); ministries are `mmOptions_()` (only
  yours, or the campus's for an admin); books join once library.js has loaded (it starts loading when search opens).
  Enter opens the first result, Esc closes. Not for guests, students or the board.
- **gpAsk_(msg) / gpAskText_(msg, default) replace confirm() and prompt()** — 65 places. The handlers are written
  around a box that stops the page (`if(!confirm(…)) return; …`), and a sheet can't stop the page, so: the first
  call opens the sheet (`#askRoot`, `#askMsg`, `#askYes`, `#askNo`, `#askBox`) and answers no; Yes sends the same
  click / change / key to the same element again with the answer remembered (`_gpAsk.passed`), and the handler runs
  again from the top and carries on. **So anything a handler does before its question must be safe to do twice.**
  Outside a tap (a server answer coming back — no `window.event`) the browser's own box is still used; so it is under
  a test browser unless `localStorage['gp-ask-test']` is set, because every older test answers those boxes already.
  Three "copy this link" prompts (the clipboard's fallback) are left as they were. Never write a new `confirm(`.
- **The slide-down reminder is OFF for everyone** (Dec 2026, Andrew: "Can you stop the notifications. It's becoming too
  much"): `GP_BANNER_ON=false` at the top of the `gpBanner*` code in 19-ux.js — nothing slides down; every item is still in
  the bell, and phone pushes are unchanged. The code is kept (set it to true to bring it back); tests that set
  `gp-banner-test` still run it (test-game-ui checks it stays off). So the Tuesday check-in is asked only in the bell and the
  daily phone reminder. What follows describes it as it was.
- **The bell keeps what is waiting, not nudges** (Dec 2026, the same request): `GP_BELL_NUDGES=false` (02-goals-okrs.js) leaves
  out "Don't forget to set your three goals", this month's book and "Pick up where you left off" (`libNudgeItems_`). A book a
  teammate recommended stays, as do check-ins, numbers, requests, leave and 1-on-1s. True brings them back
  (test-library-club-ui, test-game-ui turn it on to test them).
- **The slide-down reminder** (Nov 2026, Andrew: "a small notification slides down from the top like on a smartphone …
  swipe up and it's just in your notification bell … tap it and you can finish that one thing"; `gpBanner*`, end of
  19-ux.js, `#gpBanner`, `#gpBanMsg`, `#gpBanX`): the bell's own items (`visibleNotifItems_`, not `bellOnly`), one at a
  time, newest first, each once (`gp-banner-seen` = {key: date}, 60 days; see "The bell: Clear all"), the first ~4 s after the app is up
  and then at most one a minute; it stays 9 s, or goes with ✕ or a swipe up — and stays in the bell (nothing is
  cleared). A tap opens the bell and, when the item has exactly one action (Answer it, Enter them, Set them, Open),
  presses that button — so it does just what the bell does; with two (Approve / Deny) or none, the bell stays open on
  it. Not for guests, students, the board, a preview, the GP Tasks app, while the kept copy is up or offline, and not
  under a test browser unless `gp-banner-test` is set (`S.bannerFirstMs` / `S.bannerGapMs` / `S.bannerShowMs`). The
  bell gained **"Don't forget to set your three goals for this week"** (Set them → My Home), dated Monday, while this
  week's goals are empty. `touch-action:none` on the banner is on purpose (it is a floating layer, not the page).
- **Undo** (`gpUndo_(text, commit, undo)`, `#undoRoot`, `#undoBtn`): a deleted GP task goes at once with five seconds
  to put it back; the delete is sent when the time is up, when the app is left, or when another starts. Under a test
  browser without the flag it is sent at once. Only GP Tasks uses it so far.
- tests/test-ux-ui.mjs. Khmer: docs/khmer-needed.md §111. sw.js SHELL v24.

## My Home's dashboard card, arranged like a phone's Home Screen (end of teams/19-ux.js, Nov 2026, Andrew)
"Small little app icons in the dashboard … customise it like a hotbar", then: "make the little edit button smaller in the
corner … when you click and hold down an app, the whole dashboard would wiggle a little bit … click, drag and move things
around … a little plus sign … add in new things … certain things we just want there by default, so you can move them around
but you can't delete them."
- **Three groups, each in the person's own order** (`dashLayout_`, drawn by `dashBodyHtml_` into the card from
  `miniDashboardHtml`): the quick apps (`#qaBar`, `.qaItem[data-qa]`, `[data-qago]`; what can go there is the person's own ☰
  menu and search, `qaCatalog_` = `gpFindPages_()` minus bottom-bar tabs and sign-out items — never a page their role doesn't
  have; short names `QA_SHORT`), the widgets (`#dashWidgets`, `.dashItem[data-dashw]` around a `.heroW`; `dashWidget_`), and
  the rows (`.dashRow[data-dashrow]`: `sched` this week's chores / cooking, `base` the base at a glance with On campus as its
  fourth figure; `reading` only when added — `DASH_ROW_EXTRA`, ✕ to take it off; layouts saved before `v:2` lose it).
- **Blocks, any way round** (Nov 2026, Andrew: "drag … the morning chores … to the very top … mix and match"): the card is
  `#dashBlocks` > `.dashBlock[data-dashblock]` in the person's `order` (`apps`, `widgets`, `row:<id>`). Editing, a row moves
  by itself and the apps / widgets by their grip (`.dashGrip`, `dashDrag_`'s `startOk`); an app or widget still moves
  within its own group. Saved as `order` (≤10, `/^(apps|widgets|row:[a-z]{2,20})$/`) and `v: 2`.
- **What came with the card stays**: the four quick apps (`DASH_LOCKED_APPS` = `QA_DEFAULT`: GP Calendar/Tasks, Library,
  Learn Khmer, Leave — Prayer left the default in Nov 2026, Andrew; ＋ adds it), the four widgets (`DASH_W_LOCKED`: Goals, Habits, Health, Tasks) and every row can be moved,
  never taken off — no ✕, and put back if a saved layout lacks them. What the person adds has ✕: apps from their menu, and
  widgets from `DASH_W_EXTRA` — Days off (personal days left → Leave), Mentor (1-on-1s held this month of
  `OO_PER_MONTH` → Mentorship), Streak (days in a row → the week's board), Books (books read against their year's goal →
  the Library), Year goals (average % → Goals & Tasks), each opening through `data-dashgo` (`dashGo_`). Up to `QA_MAX` (10)
  apps and `DASH_W_MAX` (8) widgets; the grid is four across and wraps, and the quick apps wrap onto a new row underneath
  too (`.qaBar` flex-wrap — Nov 2026, Andrew: "not like a side scrolling"; it used to scroll sideways).
- **Editing**: hold anything on the card (`DASH_HOLD_MS` 450) or tap the small ✎ in its top corner (`#qaEditBtn`,
  `.dashPencil`) → `S.qaEdit`: the card gets `.dashEditing` and everything on it wiggles (`dashWiggle`, rows a gentler
  `dashWiggleRow`, every other one out of step; off under reduced motion); a bar on top has ＋ (`#qaAdd` → `#qaAddSheet`:
  Widgets, then Apps, `[data-qapick="w:id" | "a:id"]`) and Done (`#qaDone`). Drag within a group to move (`dashDrag_`:
  pointer events on the window, since moving the node can drop its pointer capture; the card is `touch-action:none` only
  while editing). While editing, a tap on the card's things does nothing, and the tap that ends a hold never opens what was
  held (`dashSwallow_`, a capturing click listener on the document).
- **Saved on the staff record** as `dashLayout` `{apps, widgets, rows}` by `saveDashLayout(user, pin, layout)`
  (well-formed ids once each, 10 / 8 / 6 at most; null = the default; the apps also as `quickApps`, which the older
  `saveQuickApps` still writes) a moment after each change (`dashSoon_`) and at once on Done; the boot's own staff card
  carries both, never the roster.
- **GP Calendar/Tasks can be added to the dock** under My Home in three horizons (it isn't there by default): a layout saved since Dec 2026 is `v: 3`
  (`saveDashLayout` keeps 2 or 3), and only an older one has `caltasks` taken off; under that home it has ✕. It used to vanish the moment it was added.
- **Only the ✎ opens editing** (Dec 2026, Andrew: "lets not do the hold down to customize because it sometimes make it do it by accident"):
  a long press no longer does; while editing, a thing is picked up once the finger has moved 6px (a tap leaves it), and the wiggle is
  smaller. GP Calendar/Tasks is never locked (`DASH_LOCKED_APPS` leaves it out). **Weekly goals as a widget** (`wgoals` in `DASH_ROW_EXTRA`,
  `wgwHtml_`, `#wgWidget`): this week's goals with their bars and the average; a tap (`wgwGo_`) brings the Weekly Goals card into sight and lights it up (`.wgwFlash`), the first empty goal ready to type — or, on the beta My Home, which has no goals card, opens the goals widget's page (it did nothing there until Dec 2026). tests/test-goals-widget-ui.mjs.
- **The GP Tasks app as a widget** (Dec 2026, Andrew: "an 'app' widget for GP tasks that's like the GP tasks app that I made"): a row
  added from ＋ (`gptasks` in `DASH_ROW_EXTRA`, `gtwHtml_` in 19-ux.js, `#gtWidget`): the app's icon (tasks-180.png) and name, "n open", my
  next four tasks (`hwMyTasks_`; `[data-gtwtick]` marks one done, a name opens GP Tasks), a box to add to my Inbox (`#gtwIn` / `#gtwAddBtn`),
  📲 (`[data-gtwget]`, GP Tasks' own "an app of its own" sheet) and Open GP Tasks. Bound once on the document (`gtwBind_`).
- tests/test-quick-apps-ui.mjs (Playwright needs `{force:true}` to click something that is wiggling). Khmer:
  docs/khmer-needed.md §117, §121.

## The week's board (teams/20-game.js, Nov 2026, Uriah: "gamify the app … a daily driver rather than a weekly check-in thing")
Borrowed from the GonPreah public app's leaderboard. **Nothing new is stored**: `gameBoard_(s, staff, campus)` (api.js
"The week's board") works out, from what is already saved, each active staff member's **points for the week** (Monday
to Sunday, Cambodia) and **day streak**, and the boot carries it as `game` (`lastSeen` and `gpTasks` joined BOOT_KEYS) —
no extra call on open. `getGame(user, pin, campus)` reads the other campus on demand.
- **Points** (`GAME_PTS`, sent to the page so the two can't drift; **balanced Nov 2026**, Andrew: "a book is 50 and a
  habit 2 … make it balanced … a book a little higher than the rest"): a day the app was opened 5; a habit ticked 3 (15 a
  day at most); weekly goals 15 for setting them + up to 25 as their average moves; a GP Task done 5 (40); a day
  ministry numbers were entered 10 (20; never `tool:` rows); **a book finished 30 (90)** — the biggest single thing
  (it was 25, then 50, then 30 for Andrew's balance, 50 for the rollout, and 30 again — Andrew, Nov 2026: "Let's change
  the points for the books"); a 1-on-1 held 20 (both people); a holiday catch 5 (3 a day, below); Santa caught 5 (3 a
  day, below).
- **Streak bonus** (`streakMin` 3, `streakBonus` 0.2): on a day streak of 3 or more, +20% of the week's points
  (`parts.streak`, rounded); the streak breaks → the bonus goes, back to the plain points. My Home's line says
  "+20% streak bonus" (`#gameBonus`).
- **The holiday catch** (Andrew: "a snowflake or a candy cane falls … tap it and get 5 points … not so often"): in the
  season (`holidaySeason_`: 15 Nov – 6 Jan, Cambodia) the board carries `holiday: {left}`; the page (`holSchedule_` /
  `holDrop_` / `holCatch_`, end of 20-game.js) drops a ❄️ or a drawn candy cane (`#holDrop`, `.holDrop`) across the
  screen 1½–4 minutes in, then every 4–10 minutes, never once today's are caught. A tap → `catchHoliday(user, pin)`:
  staff only, in season, `holidayDayCap` (3) a day, not two within 30 s (`HOLIDAY_GAP_MS`); blob `holidayCatch` =
  {catches: {staffId: {date: n}}, last: {staffId: ms}} (in BOOT_KEYS, 60 days kept); answers with the board, and
  My Home's line is redrawn without a render (`holRefresh_`). The page can't add points: the server holds the count.
  Not under a test browser unless `gp-hol-test` is set (`S.holMs` / `S.holFallMs` set the timing).
  The page can't claim a point. **The weekly health check-in gives none, on purpose** — its rows are anonymous and a
  point would say who answered; the page says so. Don't add it.
- **Calmer since Dec 2026** (Andrew: "It's becoming too much"): on each phone Santa flies at most `SANTA_DAY_FLIGHTS` (2) a
  day, `SANTA_DAY_GAP_MS` (3 h) apart, and at most `HOL_DAY_DROPS` (3) snowflakes / candy canes fall a day, an hour apart
  (`flyOk_` / `flyMark_`, `gp-fly-day`; skipped under a test browser unless `gp-fly-cap-test`). The server's catch caps are
  unchanged. What follows says "every 3–6 minutes" — that is now only within those limits.
- **Santa** (Nov 2026, Uriah: "a little Santa Claus that flies around the screen every time you open the app … click on
  him, you get … points"; then "make him fly pretty regularly"; end of 20-game.js, `santa*`): in the holiday season (the
  board's `santa: {left}`) Santa and two reindeer fly across the screen (`#santaFly`, `.santaFly`, either way, `.ltr`)
  ~3.5 s after the app opens, then every 3–6 minutes while it stays open (`SANTA_GAP_MS`, caught or missed), until
  today's are caught; back to the front after 10 minutes away starts over with the quick first flight. A tap →
  `catchSanta(user, pin)`: staff only, in season, **5 points, `santaDayCap` (3) a day** — 15 at most, like the snowflakes (it was 5 a day;
  Andrew lowered it, Nov 2026) —
  not two within a minute (server `SANTA_GAP_MS`); kept in `holidayCatch` as `santa` / `santaLast`; `parts.santa`. Waits
  while the bell, a snowflake or the points sheet is up. Not under a test browser unless `gp-santa-test` is set
  (`S.santaMs` / `S.santaGapMs` / `S.santaFlyMs`).
- **Santa is the emoji 🎅🏻** (Dec 2026, Andrew: "the Santa looks a bit weird … get rid of the green grinch and just keep the Santa"): `santaFaceSvg_()` (20-game.js) returns `<span class="santaEmoji">🎅🏻</span>` — the flying sled (with its two reindeer), the Secret Santa button and its sheet; the drawn Santa and the little green grump are gone.
- **The points sheet when the app opens — turned off** (Nov 2026, Andrew: "stop the pop up about the leaderboard for points";
  `GAME_INTRO_ON=false` in 20-game.js, the code kept — set it to true to bring it back). As it was (the rollout, `gameIntroMaybe_`, `#gameIntro`; Uriah: "show the points when
  they open the app … that kind of explains what's what"): on My Home, the first fresh boot of each day — my points,
  streak and place (`#gameIntroMe`), then "How to earn points" with what each thing is worth (from the board's own
  `pts`), the streak bonus, Santa and the snowflakes in season, **See this week's board** / **Let's go!**, and
  **Don't show this when I open the app** (`#gameIntroOff`). The first time it says "Points are here!", after that "Your
  points this week". On the phone as `gp-game-intro-v2` = {n, last, off}. The slide-down reminder and Santa wait while
  it is open. Not under a test browser unless `gp-intro-test` is set. Khmer: docs/khmer-needed.md §118.
- **All time** (Nov 2026, Andrew: "can you also show an all time board?"): the fourth tab, 🏆 All time (`S.gameTab='all'`,
  `#gameTabAll`, `#gameAllTime`), and a line on my card (`#gameMeAll`: "🏆 n points all time · #place", opens the tab) —
  every point since the board began (`GAME_FROM` = 2026-11-16), this week included. Some evidence is kept only a while
  (opened days 90, snowflakes and Santa 60), so a finished week is **banked**: `gameWeeks` = {weeks: {'Monday': {staffId:
  pts}}} (in BOOT_KEYS), written only by `runGameBank` (exported, run by reminders.js every hour, everyone active on both
  campuses, a week once) — a page open still writes nothing. Until banked, the board works a finished week out on read
  (`gamePast_`, the newest `GAME_READ_WEEKS` 8). `gameScore_(src, people, from, today)` is one week's points (the board's
  maths, a finished week to its Sunday); rows carry `all` and `allRank`, `me` too, the board `allTime {from, weeks}`.
  Points only, like the week's. Khmer §149.
- **Streak**: days in a row with any use (the same evidence as Admin → App use), ending today or yesterday. **A day with
  habits ticked counts whichever week it is in** (Nov 2026, Andrew: "when you forgot to click on the habits the day before
  and you mark them the next day, continue on the streak"): habits marked through "Mark an earlier day" fill the gap, and
  `saveDaily` for a day before today answers with the board (`game`), which the page takes at once (`flushPastHabits_` →
  `S.game`), so My Home's 🔥 follows without a reload; today's taps don't carry it (they are many, and opening the app
  already counts today).
- **What others see**: `people` rows are exactly `{id, pts, streak, week, rank, books, booksYear, all, allRank}` (books finished this
  week and this year — counts, as every profile already shows; never which book) (`week` = seven characters, 1 / 0 / -
  for a day to come) — never what was done. `me` adds `parts` (where my points came from). **Everyone active on the campus is on the
  board — there is no switch to step off** (Uriah, Nov 2026: "no need to put the option, leave them on"; a first
  version had one). Admin → App use had been admins only.
- **Ministries**: average points a person, for ministries with two or more people on the board. **📚 Readers** (the third
  tab, `#gameBooks`): books finished this year, most first, and a button to the Library; a row on People shows 📚 n for
  books this week.
- **Reading is one small row in My Home's summary card** (Nov 2026, Andrew: "move that into the little dashboard … make
  it small … a little book icon … read a book"; before that it was its own Reading card under the summary card):
  `libHeroRowHtml_` (end of 18-library-plus.js, `#libHome`, `.libHeroRow`, after the GP Tasks row) — 📚 and one line:
  the book you were in ("Continue: …", "n of m pages"), else "Read a book · Ten minutes · 30 points"; "💌 n" when books
  were recommended to you. A tap (`data-libhome`) opens that book, or the Library.
- **This month's book is a note now and then, not a fixture** (Nov 2026, Andrew: "instead of it just being stationary …
  every now and then, like a notification … hey, read this book this month"): `libNudgeItems_` (18-library-plus.js) adds
  bell items, so the slide-down reminder shows them and a tap ("Read it", `[data-libgo]`) opens the book — the month's book
  while unread on one day in `LIB_NUDGE_EVERY` (3), the person's own day (`libNudgeDay_`, from their id, so a campus isn't
  all nudged at once), dated today; and each book a teammate recommended (`💌 … recommends a book to you`, title through
  `libNudgeTitle_`), dated when it came, until read or cleared. The phone's weekly reminder (`push.reading`) is unchanged.
- **The page**: My Home has one short line under my name (Dec 2026, Andrew picked "option C"; `gameHomeHtml_`, `#gameHome.gameMini`: 🔥 streak ·
  ⭐ n pts · #place, the streak bonus; tap → the board) — it was a bar of its own under the verse. **Team → 🏆 This week** (`S.teamMode='game'`, `gameTeamHtml_`): the campus together
  first ("n of N active this week"), my three figures with "Where my points came from" folded, People / Ministries, the
  top ten with points (my own row always shown; people with none are a count, not a list). Not for guests,
  students, the board or a preview (`gameOn_`).
- tests/test-game.mjs (server), tests/test-game-ui.mjs (also the holiday catch, Santa, the points sheet and the slide-down reminder). Khmer: docs/khmer-needed.md §112, §113, §118. sw.js SHELL v27 (v28: 22-setup.js).

## Secret Santa and the Christmas countdown (end of teams/20-game.js; api.js "Secret Santa", Dec 2026, Uriah)
**Over for 2026** (Uriah, 24 Dec 2026): `SECRET_SANTA.to` is '12-23', so its button, sheet and pop-up are gone; the draws stay saved. Next year set `from`, `to`, `by` and `start` again.
"A Secret Santa button on the main page … like a slot machine with the names … boom, here's your dude … confetti … lock that person
in … under $5 … everyone in YWAM Siem Reap … by Friday staff development … a little Christmas countdown … use the staff roster."
- **The button** (`ssHomeHtml_`, `#ssHome`, on top of My Home, above the dashboard card — Dec 2026, Andrew: "bring the secret santa on top
  of app"; live view, the beta widgets and the classic home alike): 🎅 Secret Santa, "Tap to draw your person · a gift
  of $5 at most", and "🎄 n days till Christmas" (`ssXmasDays_`, Cambodia's date). Once drawn it says so without the name (someone may be
  looking over a shoulder). Only while the boot's `secretSanta` is on (`ssOn_`; not the preview, students, guests, teams or the board).
  Not under a test browser unless `gp-ss-test` is set, so every other test sees My Home as it is the rest of the year.
- **The pop-up** (Andrew: "a pop up for everyone that goes on the app to spin"): `ssPopMaybe_` (from `bindGame_`) opens the sheet by itself
  on My Home, once a day on each phone (`gp-ss-pop` = user|date, set only when it shows), for someone in the draw who hasn't drawn (or
  whose person won't be here) — never before the start, for someone who has drawn, while the kept copy is up or offline. Not under a test
  browser unless `gp-sspop-test` is set.
- **The sheet** (`ssOpen_` → `#ssRoot`, drawn outside `#main` with no render; Christmas red in both themes): the rules (`.ssRules`: $5 at
  most, keep it secret, draw by the day), the slot (`#ssSlot` / `#ssName`) and **🎰 Spin!** (`#ssSpin` → `ssSpin_`): the campus's names tick
  past while `secretSantaDraw` is asked, slow down and land on the person the SERVER drew, then confetti and the card (`#ssWon`, `#ssWho`,
  `#ssLock` "Locked in", `#ssDone`). `S.ssSpinMs` sets the spin's length (tests); reduced motion skips the spin. `#ssTally` "n of m have
  drawn"; Campus Leadership and admins also get who hasn't yet (`#ssNotYet`).
- **Server**: `SECRET_SANTA` = {campuses: ['siemreap'], max: 5, by, from: '12-01', to: '12-25', start} — change the days and the
  campuses there each year. Blob `secretSanta` (in BOOT_KEYS) = {'YYYY': {campus: {picks: {giverId: {to, at, extra?}}}}}, `mutateKey_`.
  The pool (`ssPool_`) is the campus's active, unarchived **campus staff and YAP** (`SS_TYPES`; Dec 2026, Andrew: "keep it for campus and yap
  staff") — ministry staff and anyone whose kind of staff isn't set get no button (no `secretSanta` on their boot) and can't draw
  (`not_here`); no applicants, nobody still waiting for an admin. Draws made before stay as they were. `secretSantaDraw(user,
  pin)`: a random person not me and not yet taken; **when two are left to draw and the other is still free, I take them** (or they would
  be left with themselves); drawing again answers the same person (`again`). If the roster changed mid-draw and nobody is free, someone
  gets a second gift (`extra`). **Who drew whom goes to the giver alone** (`ssGlance_` on their own boot): never an admin, the roster or
  anyone else's boot. A page open writes nothing.
- **A fresh start on Tuesday 15 December, with a countdown** (Dec 2026, Andrew: "reset the secret santa with the updated things and let's
  start it next week … a countdown to when we will start it"): `SECRET_SANTA.start` = '2026-12-15' (Phnom Penh midnight, `ssStartMs_`), `by`
  = '2026-12-18'. **A draw made before `start` no longer counts** (`ssValid_`: its `at` is earlier) — left in the store as it was, read as
  not drawn — so nobody's data was touched to reset it. Until then the boot carries `soon` and `start`, a draw answers `not_yet`, the button
  says "Starts Tuesday 15 December · n days to go" (⏳) and the sheet has a ticking countdown (`#ssCount`, `.ssCBox` days / hours / minutes /
  seconds, `ssTick_`; at zero it turns into the Spin button) and "n people in the draw".
- **Who's here for Christmas** (Andrew: "people who won't be here for Christmas, especially the ones who came to staff our BCS school … Sandi
  will be here"): Campus Leadership and admins (`canLead_` / `isAdmin`; their boot's glance has `people` = [{id, who: type | in | out | no}])
  get **🎄 Who's here for Christmas (n)** in the sheet (`#ssPeople`, `[data-sswho]` ticks) → `secretSantaPeople(user, pin, staffId, on)`:
  per year and campus, `out` (taken out — whoever they had is free again, and whoever had THEM draws again: `redraw[giverId]`, shown as
  "Your person won't be here for Christmas — tap to draw again" / `#ssRedraw`) and `in` (someone not campus staff or YAP let in). A leader who
  isn't in the pool themself still gets the button to manage it (`me: false`). The slot machine spins only the names in the draw (`pool`).
- **A draw is kept, and the reel always lands** (Dec 2026, Uriah: "the clicky thing doesn't pick people's names sometimes"): everyone
  spins in the same minute, and two draws written a few milliseconds apart could both pass `mutateKey_`'s read-back check — one was
  then written over (a name shown and not kept, or "Could not draw"), or two people drew the same person. A draw (and
  `secretSantaPeople`) now first takes the campus's lock, `ssLock:<year>:<campus>`, written with `onlyIfNew` (`ssLocked_` /
  `ssLockTake_`: waits up to `SS_LOCK_WAIT_MS` 6.5 s, then `busy`; a lock older than `SS_LOCK_STALE_MS` 8 s is taken over; a store
  without such writes goes on as before). The page keeps the reel turning and asks again on `busy` or a lost connection
  (`SS_DRAW_TRIES` 5; asking twice is safe — a draw made answers the same person). **The person I drew left the base**: the pick
  no longer counts (`ssGlance_`: `mine` null, `redraw`), and the next draw gives someone who is here — it used to land on a blank
  name. tests/test-secret-santa-rush.mjs (thirty at once on a slow store; fails on the old code).
- **The sheet asks afresh when it opens** (Dec 2026, Andrew: "it says that Tinh hasn't drawn yet, but on his app, it says the person he
  drew"): `ssFresh_()` → `secretSantaGlance(user, pin)` (a read: the same `ssGlance_` the boot carries), so a leader's "Not drawn yet"
  and the tally are as they are now, not as they were when the app loaded (or the phone's kept copy).
- **Over for 2026** (24 Dec 2026, Andrew: "let's remove secret Santa now. We finished it"): `SECRET_SANTA.done` = '2026-12-24' — from that day to the
  end of the year `ssOpen_` answers false, so no button, pop-up, sheet or draw; the draws stay saved. Next year: new dates, and move or drop `done`.
- **Who had them?** (Dec 2026, Uriah: "one of our guys did not get a gift … who got him?"): Admin → a person (Siem Reap) → **🎅 Who had them
  for Secret Santa?** (`sswHtml_`, `[data-sswhohad]`, `#admSsWhoOut`) → `secretSantaWho(user, pin, staffId)`: admins only, one person at a time,
  from `SECRET_SANTA.done` (24 December) to the end of January; `had`, and `before` for a draw from before the fresh start.
  Until then who drew whom is still the giver's alone. tests/test-secret-santa-who.mjs.
- tests/test-secret-santa.mjs (server and page, clock pinned to 16 Dec 2026, after the start; `SS_SHOTS=<folder>` saves pictures),
  tests/test-secret-santa-start.mjs (9 Dec: the countdown, the old draws not counting, who's here). Khmer §228, §233.

## The Christmas look (end of teams/20-game.js, Dec 2026, Uriah: "theme out the app with Christmas theme for the week … Santa hat on profile, snow falling")
Only how the app looks, on each phone, from `XMAS_FROM` (18 Dec) to `XMAS_TO` (27 Dec) by the phone's date, every year: `xmasApply_()`
(from `bindGame_` and at load) sets `body.xmas` and adds `#xmasSnow` (26 flakes falling by CSS, no taps, none under reduced motion — near and
middle ones are drawn six-armed snowflakes that turn as they drift, `xmasFlake_`, far ones small soft dots; blue on light, white on dark);
`xmasHat_(html)` puts a Santa hat on my photo in My Home's head (`.xmasHat .xmasHatSvg`); a string of lights hangs under
the header (`#xmasLights`, four colours each twinkling in its own turn). A switch beside light / dark — My Home's ⚙️ and Profile & settings → Appearance
(`xmasSwitchHtml_`, `[data-xmas-set]`, one document listener) — turns it off on that phone (`gp-xmas-off`); outside the week there
is no switch. Nothing on the server. Not under a test browser unless `gp-xmas-test` is set. Words inline {en, km} (`XM_TX`).
Also (Dec 2026, "do all"): snow settled along the top of My Home's card and the bottom bar (`.myHero::before`, `nav.bottom::before`,
not on the iPad rail); a pine branch with berries in each top corner of the header (`#xmasPine`, `XMAS_PINE`); everyone's face in
Team → Directory wears the hat (`.dircard .xmasHat`); a tap on a falling flake bursts it into sparkles (`.xmasSpark`, a capturing
pointerdown listener that never stops the tap); now and then a gust blows the snow sideways (`xmasGust_`, `#xmasSnow.gust`, the CSS
`translate` property, every 45–75 s, `S.xmasGustMs` for tests); on 24–25 December My Home says "Merry Christmas 🎄"
(`xmasGreeting_`) and the first open that year brings a short shower of flakes (`xmasShower_`, `gp-xmas-day`).
**Christmas Day** (Dec 2026, Uriah: "a big merry Christmas pop up for today … Jesus loves them and we're so grateful for them being a part of our
family YWAM GP"): on 25 December (the phone's date) the whole screen (`xmasCard_`, `#xmasCard`, called from `render()`, words inline in `XC_TX`),
once a person a year on each phone (`gp-xmas-card`), for staff, students, teams and the board — not guests or previews, and not
switched off with the look. Not under a test browser unless `gp-xmascard-test` is set.
tests/test-xmas-ui.mjs (`XM_SHOTS=<folder>`).

## Look around: the preview (Nov 2026, Andrew — replaces the guest tour below)
"There's like a little area that says view it as a guest … it shows a view of the app, but none of the real data … a
mock-up … the library [real]." The sign-in and sign-up screens have **👀 Look around first** (`#toGuest`, `gpLookHtml_`,
not in the tasks app); `?guest=1` and `gp-app-guest` open it too (`gpEnterGuest_` → `gpEnterDemo_`, end of
teams/22-setup.js). It is the real app, signed in as a made-up person (Dara Sok, Cafe, Siem Reap; `S.demo`, `S.auth`
demo / 0000): **`run()` sends every call as `demoCall(fn, args)`**, and api.js runs that same handler inside `demoScope`
(its own AsyncLocalStorage, so a nested requestScope stays inside), where `store()` is an in-memory store filled by
`demoData_()` for that one request — twelve made-up people on both campuses, the year's numbers, check-ins, goals, habits,
OKRs, GP Tasks, prayers. So the real store is never opened (tests/test-demo.mjs counts every touch), a "save" works within
its request and is gone on the next, and only `demo` can sign in (everyone else's PIN is a fresh random secret). Only
get… / list… and the everyday writes in `DEMO_WRITES` run; `DEMO_NEVER` (accounts, admin, HR, portal, QuickBooks, Google,
voice, the tasks app's boot) never does. The page: `#demoBar` on every page (Create my profile / Log in →
`gpLeaveDemo_`), a toast the first time something changes (`gpDemoNote_`, not for `DEMO_QUIET`), no boot cache, no
connect-Google step. The Library is the real one. If the preview can't load, the old tour (`gpEnterGuestPlain_`) shows.

## Looking around without an account (teams.html guest mode, Oct 2026 — now only the fallback)
`teams.html?guest=1` (the log-in screen's "Look around without an account" button was removed, Nov 2026, Andrew) sets
`gp-app-guest` (localStorage — they stay a guest on reopen until Log in / Create my
profile). `S.guest` with a stand-in `S.me` (`gpGuestMe_`, id 'guest') and EMPTY `S.auth`:
- **Open:** My Home becomes a tour (`gpGuestHomeHtml_`: every tool, what it does, 🔒),
  the whole **Library** (ticks on the phone; `libAdoptServer_` sends them up once they
  log in), and **Base** from the public `getData('')` with the staff counted from the
  public `teamRoster` — names and photos dropped on arrival — plus a campus switch.
- **Locked with a reason:** Team (names, photos, goals) and Health (private check-ins);
  the menu is Library / Create my profile / Log in. Any other view falls back to the tour.
- No call a guest makes carries a username or PIN, and the boot never runs (test-guest-ui).
  **Guests never see the old dashboard (Oct 2026):** index.html's "View as guest" goes to
  `teams.html?guest=1`, and its `<head>` guard sends any guest (`gp-app-guest` in
  localStorage, or the old `gp-guest` in sessionStorage) there too, unless
  `gp-skip-teams` is set — the one way to open that page on purpose (tests do). Base's
  "See the full dashboard" link is hidden for guests.

## Required papers and the books-read tally (Oct 2026)
- **Books read** are on the staff record (`libRead: {bookId: date}`, `libSaveReads`), with the
  phone's copy and a queue of unsent changes (`gp-lib-pending`) so it works offline. Only the
  COUNT leaves through staffProfile (`booksRead`); the count shows on Team → person, My
  profile and the About me tile, and each opens the Library. Logout clears the phone's copy.
- **Required papers** (HR → ✍️ Required, admins and HR): the list is `reqDocs` (title, a PDF
  as `reqfile:<id>` or a link, a version). Staff read → tick → type their name → draw a
  signature (`reqSign`); the record keeps `signed: {docId: {v, at, name}}` and the drawn PNG
  is `reqsig:<docId>:<staffId>`. A replaced file with "ask everyone to sign again" bumps the
  version. The **staff contract** half is HR's own record: done while the newest contract
  hasn't run out. `requiredFor_` is the one place a status is worked out.
- Who sees what: the person sees their own (My Home card until finished, My profile);
  admins and HR see "Profile unfinished" on anyone's profile, the everyone list, and
  signatures. Teammates see nothing of it — the contract half is HR's business.

## My Ministry tools: the numbers as a by-product (Oct 2026)
The direction: each My Ministry page becomes a tool that serves the ministry, and its weekly
numbers fill themselves in from using it (like Teams and Hospitality). Two so far:
- **Campus Leadership → "My week"** (`lwHtml_`/`bindLw_`; api `leadWeek`, `leadLogAdd`,
  `leadLogDelete`, `leadReflectSave`, `leadPartnerSave/Delete`, `basePlantSave`). Anyone in
  Campus Leadership with a ministry; the leadership board is the second tab. A quick log
  (`LW_KINDS` → `LEAD_KINDS` metrics: one-on-ones with who, partner connections, church/base
  talks, gospel hours, teaching, meetings), partners with "Connected", base plants with a
  stage (not launched → Base Plants in Planning, Director or admin), and the Director's 1–10
  reflection (`LEAD_RATINGS`). Blobs `leadLog`, `leadReflect`, `leadPartners`, `basePlants`.
- **Community Service → Cafe** (`cafeHtml_`/`bindCafe_`; api `cafe*`). Today (opening
  checklist → "We're open", closing checklist + cash), Till (menu → order → Charge; prices
  come from the SERVER's menu, never the phone; gospel/salvation counters; expenses; undo),
  Rota (the team fills shifts), Week (tiles, cups a day, best sellers), Set up (the cafe's
  leader or an admin: menu, checklists, shifts). `cafe:<campus>` holds settings, each day
  is `cafeDay:<campus>:<date>`. "The numbers" tab is the old page.
- **Campus Leadership tabs — each role its own board** (Oct 2026, Uriah: "for all the campus
  leadership, each person should have a slightly different My Ministry board. Not everyone
  has the same thing"). `LW_ROLES` in teams/04-ministry-strengths.js, keyed by the title
  (`lwRole_` from `orgTitleOf_`): the tab order, a line under "Your role", the four glance
  tiles at the top of Overview, and which kinds come first under "Log something".
  International Campus Director — "Vision, partners and new bases": Overview · My week ·
  Board · Finances; partners to reach (none in 30 days), Base Plants in Planning, money
  ahead, clear leaders; partner/church/base first. National Campus Director — "The staff
  and the week's rhythm": Overview · Board · My week · Finances; away this week, 1-on-1s
  this month (both summed from the departments' pulse), numbers in, Tuesday; 1-on-1s and
  meetings first. Director of a department — "Your department …": My department · Board ·
  My week · Finances; their pulse first, no whole-base tiles; department meetings first.
  An untitled Campus Director keeps the old four (clear leaders, numbers in, Tuesday, money
  ahead). **Every role opens on its first tab** each time the app is opened; a tab chosen
  stays for that visit only (`gp-lw-tab` in sessionStorage — tests set it there). The
  leadership-team card sits at the foot of Overview, under the role's own numbers.
  tests/test-lead-roles-ui.mjs. The Cafe's tool/numbers choice is `gp-cafe-view`.
- **Opening another leadership role's board** (Oct 2026, Uriah: "I want to be able to click
  different ministry from the campus leadership department then what leadership ministry
  from there"). Under Campus Leadership the ministry picker lists each leadership role —
  International and National Campus Director (keys `@icd` / `@ncd`, since both are the
  "Campus Director" row), then a Director for each department (its name) — for Campus
  Directors and admins (`canBrowseBl_`; the pulse behind a board is theirs to see,
  `canSeePulse_`). Your own role is marked "· you" (`blMyKey_`). Another role opens as they
  see it (`blViewOf_` → `S.lwView`, read by `leadBaseHtml_`): "Viewing: <title> · <who holds
  it>", that role's line, tabs and tiles — but never their "My week" (it's theirs), and the
  partners tile becomes "Numbers in" (partners are each director's own). The lazy
  `getMinistryFor` load skips Campus Leadership.
  **Overview** (`leadBaseHtml_`): for the
  Director (or an admin) four glance tiles, then clear leaders (from each person's `leads`,
  `ministryLeaders_`), next Tuesday, the money ahead (a tile that opens Finances), and every department's pulse folded;
  a department overseer gets their pulse first, then their ministries' leaders. The bell's
  "See them" opens Overview. **Board** keeps the Director's quarter, OKRs, the Monday
  board, notes, and the **Tuesday** tab (`leadTuesHtml_`, api `saveLeadTuesday`): the next
  eight Tuesdays, each with facilitator, translator (a person on the campus by id, or a
  typed guest name) and topics — stored as `tues` on the leadership board doc.
- **The money ahead** (`finAheadHtml_` on the Finances tab; api `finAheadSave`, blob
  `finProj:<campus>`): a six-month projection of money coming in and going out from the cash
  in the bank the Finances office enters with the P&L, with the month it runs short; the
  boxes show the last three months' P&L average as a placeholder. Oct 2026: no longer behind
  the leadership code — Campus Leadership's, signed in (`finCanView_`). `finProjGet` /
  `finProjSave` (the code, failing closed) still answer for anything old, on the same blob.
- **HangPopok** (the cafe's real POS, a Cambodian cloud POS; no public API found): the leader
  picks "Our till" in Set up (`settings.till`). In HangPopok mode the Till tab asks for the
  day's sales, receipts and cups at closing (`cafePos` → `day.pos`), counted like in-app sales.
  An automatic link waits on HangPopok offering an export or API.
- **`toolSync_`** writes a week's totals into `entries` with `by: 'tool:lead'`/`'tool:cafe'`
  (current year). A week with nothing logged clears ONLY rows the tool wrote — a number
  someone typed by hand is never overwritten by an empty tool week.
- YDC's school tool is built (see "The school tool" below); the community schools join it with one line in `SCHOOL_TOOL`.

## Operations: Kitchen, Hospitality and Technical, simpler (teams/65-ops.js; api.js "Operations", Dec 2026, Andrew) — for everyone (Andrew: "no need to put it in beta")
"Make it as automated as we can … as long as they're doing their jobs and as long as they're using the app for their ministries, it'll
automatically track everything … simplify it, very simple, easy to use … reduce the amount of tabs … finance … the last part."
- **Fewer tabs** (`opsOn_(sel)` → `opsTabs_`, mmTabsFor_): Kitchen **Today · Kitchen Finance**; Hospitality **Today · Finance**; Technical
  **Projects · Maintenance** (`opsproj` keeps its own label; `opsmaint` in `MM_TOP_X`). No Scorecard, no Our tools: the cooking / morning
  chores schedule (`schedMinistryHtml_`, `#goSchedEdit`) and SR Hospitality (`#goHosp`) are buttons on Today. Leaders keep Our plan.
- **Kitchen** (`opsHomeHtml_`): **meals prepared from the calendar, not from people** — breakfast, lunch and dinner Monday to Friday, dinner
  on Sunday (`OPS_MEALS`, the base's own week; Saturday is the Sabbath), none on a national holiday (`holidaySet_` after
  `refreshHolidays_`; `opsMeals_`: `n`, `byMonth`, `off` = holiday days left out, `today`). **New dishes**: one line and Add
  (`[data-opsopen="dish"]`, `#opsName_dish`, `[data-opsadd]`, `[data-opsdish]`).
- **Hospitality's My Ministry is a Dashboard** (Dec 2026, Andrew: "I don't love how it looks … the today thing throws me off … add a
  dashboard … have all the information … a button that says SR booking … dashboard, our tools, our plan, finance at the end … make that
  the style of the dashboard that we have in my home"): tabs **Dashboard · Our tools · Our plan (the Scorecard, as it is) · Finance**
  (`opsdash` keeps its own label; `opsEndTabs_` puts `hfin` after Our plan in the shell). The Dashboard (`opsHospDashHtml_`,
  `#opsHero`, My Home's dark `.hero` card): tonight's beds as widgets (`#opsWidgets`, `[data-opsw="filled|free|arr|lv"]`, from
  `S.hosp` — getHospitality, asked once when the tab opens), the buttons used every day (`#opsQa`: **SR Booking** `#goHosp`,
  Requests with the count waiting, Bed board, Morning chores, ＋ Event), the year at its foot (`#opsYearStats`: beds made, birthdays,
  events); under it SR Booking's own Needs you, the next 7 days and staff away (`hospAttnHtml_(H, {noChanges, noBdays})`, rows open
  SR Booking where the job is done), birthdays in the next 30 days, and folded: where the beds made come from (with the box for
  others before bookings) and the year's events. Our tools: **SR Booking** (the booking system's way in, renamed on My Ministry)
  and the morning chores. Kitchen keeps Today; the other ministries are to be gone through one at a time.
- **Hospitality**: **beds made** (`opsBeds_`) = every booking that isn't staff (`OPS_BED_CATS`), its beds in the month it arrives (not one
  still to come) + an estimate for before the booking system: each team in the Teams Database with no booking (its `size`), each
  training school's highest Students Enrolled of the year (only for a year with no student booking), and a number typed in
  (`bedsExtra[year]`, `#opsExtra`); the breakdown says which is which (`[data-opsbeds]`). **Birthdays celebrated** (`opsBirthdays_`):
  active staff of the campus whose birthday has come this year, and teams' people whose birthday fell in their stay (`bdaysInStay_`);
  the next 30 days listed (`#opsBdays`). **Events hosted**: one line, the day, how many came.
- **Technical** (`opsProjHtml_`; remade 18 Dec 2026, Andrew: "polish it up … I don't really see how to add in projects … I don't know
  how to take the photo … very simple, very easy to use"): the year on top (`#opsGoal`: "3 of 12 projects this year", a bar, hours, how
  many to do; 🎯 Set / Change the goal `#opsGoalEdit` opens `#opsGoalIn` / `#opsGoalSave` in place); **one box to add a project, always
  there** (`#opsForm_proj`: `#opsProjTitle` + round ＋ `#opsProjSave`, Enter adds and the box stays for the next; "＋ Add a date or details"
  `#opsProjMore` → `#opsProjNotes`, `#opsProjDue`); each to-do a card (soonest due first, a date gone by outlined red) with ✏️ (`[data-opsedit]`
  → edit in place, `#opsEditTitle` / `#opsEditSave`, Remove) and two buttons side by side: **📷 Photo** (`[data-opsphotoin]`, the camera
  straight away → `opsSave 'projectPhoto'`, before it's finished; then "See the photo") and **✓ Done** (`[data-opsfin]`) → a sheet
  (`#opsFinForm` over `#opsFinScrim`, a bottom sheet on a phone, centred from 760px): how long as taps (`[data-opshrs]` 1–8 h, or
  `#opsFinHours`), when (`[data-opson]` Today / Yesterday, or `#opsFinOn`), a big 📷 Take a photo (`.opsCamBig`, `#opsFinPhoto`; the photo
  shown once taken), ✓ Mark finished (`#opsFinSave`); ✕, a tap outside or Esc closes it. Finished: a tick, the day, hours, who, See the
  photo / 📷 Add a photo (a forgotten one) / Not finished after all; other years at the foot. Server: `projectPhoto {id | taskId, photo}`
  (a task from GP Tasks gets its project then), and a photo now also saves with `taskDone` (it was dropped). **Maintenance**
  (`opsMaintHtml_`): the year's checks, due now / coming up with a pill ("12 days late", "In 30 days"), ✓ Done; a new check is one box
  (`#opsMaintName` + ＋, Enter) with where and how often as taps (`[data-opsevery]`), and the usual ones as chips to add one at a tap
  (`[data-opssug]`) or all (`#opsMaintCommon`). (Before: a goal box, an "＋ New project" button, the photo only inside the finish form.)
- **Server**: blob `ops:<campus>` = {dishes, events, bedsExtra, projects, goals, maint} (`mutateKey_`, `opsDoc_`). `opsGet(user, pin,
  dept, ministry, year)`, `opsSave(…, op, x, year)` (ops by ministry: dish/dishDel; event/eventDel/bedsExtra; project/projectDel/
  projectDone/projectOpen/taskDone/goal/maint/maintDel/maintCheck; `bad_op`, `no_name`, `bad_date` — not ahead of today, `bad_year`,
  `bad_photo`), `opsPhoto`. Who (`opsAuth_`): `canLogFor_` the ministry writes; Campus Leadership (`canLead_`) reads, adds projects
  and sets the goal. **getRecap sends `ops`** (`opsRecap_`: meals for each campus with a kitchen
  team, dishes, beds, birthdays, events, projects, hours, checks), so Our year shows them. The old ST_AUTO weekly rows are unchanged.
- tests/test-ops.mjs (server), tests/test-ops-ui.mjs. Words inline {en, km} (`OPS_TX`), Khmer a draft. sw.js SHELL v77.

## DBS, BCS, SMS and SOMD on GPDTS's page (teams/16-dts.js `S.dtsFor`; api.js `schoolTool` / `dtsScope`, Dec 2026, Uriah)
"What GPDTS has: speakers, fees and budget, outreach, graduates" — for the other schools, both campuses. **Not a copy**: the same page and the
same handlers, told whose school it is. Tabs Dashboard · Database · Finances (· Our students) · Scorecard, Tasks · Rocks for leaders.
- **Server**: `schoolTool(user, pin, key, fn, args)` (key `STT_MINS` dbs | bcs | sms | somd, fn in `STT_FNS`) runs GPDTS's handler inside `dtsScope`:
  `dtsKey_` adds the school to every blob (`dtsDb:siemreap:dbs`, `dtsLect` / `dtsOut` / `dtsPast` / `dtsFin` alike), `dtsMin_` / `isDtsCand_` /
  `dtsTeam_` / `dtsGate_` mean THAT school (its people, its leader, the Leadership Development director, admins). Outside the scope it is the DTS, as before —
  **a new dts handler must build its keys with `dtsKey_`** and be added to `STT_FNS` and the page's `STT_FNS_C`.
- **Its own**: school policy (the DTS's wording in its name until edited), lecture fees (`prices` on dtsDb, set on Database → Lecture fees; the DTS's stay
  fixed), advances from its own fund in the finance tool (`STT_FUND`; BCS and SMS share Other Schools), students from its own portal applications.
  SOMD takes no applications (`tool.students` false): no Students or Lecture fees, its Dashboard leads with the next lecture.
- **Counts by itself**: students as before (pipeSync_), and what God did from its lectures and outreach weeks (`sttSync_`, `tool:stt`; SMS only Salvations), hourly too.
- **Every school with dates is a group** to SR Hospitality and the weekly schedules (`schoolGroups_` runs `schoolGroupsOf_` for each).
- **Page**: `dtsSwap_(min)` puts one school's state (every `S.dts…` key) aside and takes the other's; `run()` sends the calls through schoolTool and drops an
  answer that lands after another school was opened; `dt_()` turns "DTS" in a phrase into the school's name.
- tests/test-school-tools.mjs, test-school-tools-ui.mjs (`STT_SHOTS=<folder>`). Khmer §296.

## Technical: Dashboard, Jobs, Schedule, Rooms, Tools (teams/77-tech.js; api.js "Technical: every A/C on the base", Dec 2026, Uriah)
"Now work on the technical teams ministry page" · "Include all a/cs in the base cleaning and maintenance schedule" · "Also list of all power
tools and their status" · "Add a room check status for sinks drains and all electric status … using toilets as well … Use room info from
hospitality". Live, not beta. Tabs `tcTabs_` (six: two rows of three on a phone): techdash · opsproj (Jobs, 65-ops.js as it was) · opsmaint
(Schedule) · **techrooms** · techtools · Scorecard / Our plan. All of it is `opsGet` / `opsSave` (`TC_OPS`, `tcOp_`, `tcOut_`) on `ops:<campus>`:
`canLogFor_` Technical writes, Campus Leadership reads.
- **A/Cs** (`acs`, `acEvery`): two jobs each, rinse the filter (30 days) and a full clean (182; it washes the filter too), `TC_DAYS` to choose
  from. Added from SR Hospitality's rooms (untick those without) or a typed place; `tcSpread_` spreads the first cleanings, never on a
  weekend. A tile an A/C by building, late / this week / fine / not working; tap several, one Done, Undo; the next eight weeks; printed for the wall.
- **Rooms** (`tcRoomsHtml_`): the rooms are SR Hospitality's own (`hosp:<campus>`, read each time — a rename, a new room, one taken off all
  follow); `roomChecks[roomId]` keeps only what was found: toilet, sink, drain · light, fan, plug, heater (`TC_ITEMS` / `TC_RI`), each ok | fix
  | none (hasn't one). "Everything works" is one tap; Save goes on to the next room waiting. Only a check with every item answered counts as
  a check (`last`, due again after `roomEvery` 30 / 90 / 182 days; it adds to Maintenance Checks Done). Whether someone sleeps there tonight
  is a yes or no — never who.
- **Something not working is a repair** (an A/C, a room's sink): a project of kind repair and a GP Task (`tcRepair_`). Finished on Jobs, ticked in
  GP Tasks (`tcTaskTicked_`, from saveGpTask) or "It works again" on the tile — any of the three closes all of them (`tcRepaired_`, `tcCleared_`).
- **Tools**: power tools with a status (ok | service | broken | lost, since when, who said), what to buy, the other tools, who has which.
- The Scorecard gains A/Cs Cleaned and A/Cs on Schedule (%) (`ST_AUTO`); Monday's reminder `techWeek` counts A/Cs and checks (rooms too).
- Words inline {en, km} (`TC_TX`), Khmer a draft. tests/test-tech.mjs, test-tech-ui.mjs (`TC_SHOTS=<folder>`). Khmer §295. sw.js SHELL v90.

## HR on My Ministry: Dashboard and People (teams/78-hrdash.js; api.js "HR's Dashboard on My Ministry", Dec 2026, Uriah)
Skills Training › HR, both campuses, live. Tabs `hdTabs_`: **Dashboard** (`hrdash`) · **People** (`hrpeople`) · SOMD's two (74-somd.js, as they were,
while that part is on) · Our plan / Scorecard. Nothing is typed or stored: one read, `getHrDash(user, pin, campus)`, asked when a tab opens (again when a
minute old, or on coming back from something opened there; `S.hd`, dropped when someone else signs in).
- **Being in the HR ministry is not HR access.** The handler asks `canHR_`, then `hrCampusOnly_` / `hrSees_` / `hrCandOk_`: admins and anyone ticked HR
  either campus (`[data-hdcamp]`), Campus Leadership its own whatever it asks for, everyone else `not_authorized`. In the ministry without access
  (`hdCan_`): the shared Today stays, under `#hdLock` — what to ask an admin for, and Team, Who's here and the Calendar, which anyone may open.
- **Dashboard**: `#hdNow` (`hdNeeds_`, worst first: contracts run out · sign-ups, a number and for admins only · no contract · applications at Applied ·
  people to contact · contracts ending in 90 days · new people with steps left · accepted and arriving this month or next · papers unsigned). A line with
  one person goes straight there; more open to their names (six, then "See all" → HR's own list, filtered). `#hdAway`; `#hdNext`: one list of the next 30
  days (birthdays, leave, arrivals, years with YWAM GP). Applications and follow-ups are staff and volunteers only: students are GPDTS's, teams Outreach Teams'.
- **People**: by kind and country, joined and left this year, **new people** (60 days) with six steps that tick themselves (app opened, photo,
  contract, papers, mentor, first 1-on-1 — yes or no), contracts ending in the next six months, what is missing on profiles.
- **When someone joined** (`hdBegan_`): the month HR set wins; else the first contract or the day of a new account (`somdNew_`). A first contract newer than
  their account is only a renewal put in, so it isn't joining — HR sets the start month on their page if that is wrong. Years served use `hdStart_`.
- **Never in an answer** (the test sweeps for each): why or what kind of leave, health, an improvement plan, notes, phone, email, passport, a next step's
  words, a birth year (a birthday is the day it next comes round), why someone left.
- **The way back**: HR opened from here has ← HR Dashboard (`S.hdFrom`, `hdBackTo_` in `hrBackHtml_`); opened from ☰, the bell or the bar, My Home as before.
- Words inline {en, km} (`HD_TX`), Khmer a draft. tests/test-hr-dash.mjs, test-hr-dash-ui.mjs (`HD_SHOTS=<folder>`). sw.js SHELL v91.

## Sports: Dashboard, Players, Coaches & kit (teams/86-sports.js; api.js "Sports", Dec 2026)
Youth Education › Sports, both campuses, live. The coach takes who came on a phone at the field and every number counts itself. Tabs
`sprTabs_`: **Dashboard** (`sprdash`) · **Players** (`sprlist`) · **Coaches & kit** (`sprkit`) · Scorecard / Our plan. One `sprGet` when a tab
opens (`S.spr`), every change `sprSave(user, pin, op, x)`; nothing on the boot. The look is Church Partnerships' (`.cptPage`).
- **Dashboard** (`#sprDash`): today's practice or game with **Who came?**; practice days of the last week nobody wrote down (`#sprDue`,
  "No practice" marks one off); games coming up (`#sprGames`) and their result; **Gone quiet** (`#sprQuiet`: none of their team's last three
  practices; "I checked on them" = two weeks' peace); equipment to sort out; the last practices; the year.
- **Who came?** (`#sprForm[data-sprform="sess"]`): big names to tap (`.sprP`), Everyone came, new names typed (they join the team), others not
  named, salvations, a note; a game adds the other team and the score. A practice is one a team a day: opening that day again opens what is
  written (`sprAdopt_`), never an empty list.
- **Store** `sports:<campus>` = {teams, players, sess, coaches, kit} (`mutateKey_`; shapes in api.js). **These are children**: `sprFull_` — the
  ministry's people and leaders, the Youth Education director, admins — sees names and is the only one who writes; not the Finances leader.
  Campus Leadership gets counts only. Nothing of a player is on a boot, the roster, getData or the quarterly report.
- **Numbers** (`sprSync_`, `tool:sports`, `SPR_AUTO` = `SPR_AUTO_METRICS`; hourly in runDtsSync): all eight Sports metrics, never over a typed one.
  Young people count once a week each, plus those not named. A salvation is only typed on the practice or game.
- A test browser with `gp-sports-old` keeps the shared Today page (its older tests use Sports as the plain ministry).
- tests/test-sports.mjs, tests/test-sports-ui.mjs (`SPR_SHOTS=<folder>`). Words {en, km} in `SPR_TX`, Khmer a draft. sw.js SHELL v93.

## Church Partnerships: Dashboard and Churches (teams/80-churchp.js; api.js "Church Partnerships", Dec 2026)
The heart of it is keeping up with our partner churches, so nobody is forgotten. Leadership Development › Church Partnerships, both campuses,
live. Tabs `cptTabs_`: **Dashboard** (`cptdash`) · **Churches** (`cptlist`) · Scorecard / Our plan. One `cptGet` when a tab opens (`S.cpt`, kept
for one person on one campus); every change is `cptSave(user, pin, op, x)` and answers the whole page. Nothing on the boot, no call on open.
- **Dashboard** (`cptDashHtml_`): how many churches wait for a visit and **I visited a church**; How did it go? (a planned day that has come);
  Waiting for a visit (never written down first, then the longest ago; one with a visit planned isn't waiting); Coming up (two weeks, else the
  next one); What they asked for; Pray for these three this week (`cptPray_`: round and round by week, names only, Copy / Telegram); the year.
- **Churches** (`cptListHtml_`, a church's page `cptOneHtml_`): how it stands in words (`cptState_`: rest | how | plan | late | soon | ok), a
  search, who looks after it, how often to visit (`CPT_EVERY` 30 / 61 / 91 / 182 days), support | lead | friend. At rest: no reminders, planned
  visits come off, history kept; only one with no visits or needs can be removed (`in_use`).
- **A church on the base's list is linked, never copied** (`churches:<campus>`, 51-churches.js): `link` is its id; name, place, map, times and
  language are read from there each time and changed there. A typed name that is on that list links it. Taken off the list, it keeps its name here.
- **A visit**: planned → a GP Task for each person going, with its day and time (`cptTasks_`, found by `cptVisit`), so it is in their Inbox and on
  their Calendar with nothing new to load; changed, done or removed, the task follows. Ticking the task doesn't say how it went: the Dashboard
  asks. Done: about how many were there (the church's size), salvations, baptisms, what happened, what they asked for, the next visit.
- **A need** is open | doing | done; one for a team goes to Outreach Teams as a request (`cptNeedTeam_` → saveGpTask askMin, once), and their
  answer is read from that task.
- **Store** `churchp:<campus>` = {churches, visits, needs} (`mutateKey_`, `cptOp_`); `kinds` and `sizes` keep what was true from which day.
- **Who**: `canLogFor_` writes; Campus Leadership of the campus reads. **A pastor's phone** (`contact`, and the list's own contact line) goes
  only to `cptContact_`: the ministry's people and leaders, the Leadership Development director, admins — not the rest of leadership, nor the
  Finances leader, whose save can't wipe it unseen. Never in a task, the boot, the roster, getData or a report.
- **The numbers count themselves** (`cptSync_`, `tool:cp`, after each save and hourly in runDtsSync; `CPT_AUTO` = taxonomy.js `CPT_AUTO_METRICS`):
  Partner Churches Supported, Churches Being Led and Combined Congregation Attendance are levels as each week ended (a church is supported or
  led, never both; a new friend is neither), Salvations and Baptisms each visit's. Never over a typed number. New Churches Planted has no tool.
- Words inline {en, km} (`CPT_TX`), Khmer a draft. tests/test-church-partners.mjs, test-church-partners-ui.mjs (`CPT_SHOTS=<folder>`). Khmer §299.
  sw.js SHELL v91.

## The kitchen's day: Culinary's Today and Menu (teams/83-cuhome.js; api.js "The kitchen's day", Dec 2026)
Culinary's My Ministry opened on a year's count of meals; now it is a page the cooks open every day. Tabs: **Today · Menu · Kitchen Finance ·
Scorecard** (Our plan for its leaders; `opshome`, `cumenu` in MM_TOP_X). Both campuses, each its own.
- **Today** (`cuhHtml_`, `#cuhPage`): the head says what is next and one thing to do (`#cuhAct`: choose the next meal, plan this week's menu, next
  week's from Thursday, the checks after 1 pm, what to buy); **Today's meals** (`#cuhToday`, `[data-cuhmeal]`): the dishes, how many to cook for
  (Kitchen Finance's people), who cooks and who washes up (the PUBLISHED cooking schedule; a row is known by its words, `cuhDuty_`), who is on
  campus (`kfHere_`, counts); **Get ready for tomorrow** (`#cuhTom`: what a dish needs the day before); **Running low · to buy** (`#cuhBuy`: one line,
  commas for several; For this menu — what the next week's dishes need; Buy again); **Kitchen checks** (`#cuhChecks`, daily, the team changes the
  list); the cooking schedule (`#goSchedEdit`, as before); and `#cuhYear`, folded: the old page whole (`opsHomeHtml_`: meals from the calendar, month
  by month, new dishes).
- **Menu** (`cuhMenuHtml_`, `#cuhMenu`): a week, Sunday to Saturday as the cooking schedule, on the base's own meals (`OPS_MEALS`; a holiday or
  Saturday can be planned anyway). A tap on a meal (`[data-cuhslot]`) opens its dishes in place (`#cuhPick`): what this meal usually is first, one on the
  menu within three days marked and further down (not rice and the like, nor breakfast), or write one — "It's new for us" counts it as a new dish.
  Copy the last menu fills only empty meals. Share: Copy / Telegram, and a switch that shows the week to all staff under the cooking
  schedule on Weekly schedules (`cuhStaffMenuHtml_`, getDuty's `menu`; not in the student or team apps, no notification). **Every dish we make**
  (`#cuhBook`): last cooked, the day before, what to buy, not any more.
- **Notes for the cooks** ("3 don't eat pork") are typed by the kitchen, numbers not names. Nobody's health or allergy answers are read from
  applications, and the note is never in the message or on the staff menu.
- **Server**: `kitchen:<campus>` = {book, menu {date: {b|l|d: [dish ids]}}, pub, notes, buy, usual, checks, log}, `mutateKey_`. `cuhGet(user, pin)`,
  `cuhSave(user, pin, op, x)` (meal, copy, dish, dishOff, pub, note, buy, buyTick, buyDel, usualDel, check, checks). Writes: `canLogFor_` Culinary;
  Campus Leadership of the campus reads (`opsAuth_`). The menu can change from two weeks back to five ahead. The new dishes on `ops:<campus>` start the
  book on read (`cuhBook_`), copied in when first used.
- **Counted by themselves**: New Meals Tried, the year and Our year read the typed new dishes and the menu's (`cuhNewDishes_`), once its day has
  come, never twice for one name. The checks have no metric. Known: Kitchen Finance budgets dinner Monday–Saturday (`KF_DAYS`), the calendar cooks
  dinner Sunday–Friday (`OPS_MEALS`) — the page follows the calendar, and takes Kitchen Finance's dinner number for Sunday.
- The page: taps show at once and go one after another (`cuhDo_` / `cuhPump_`); asked again after 90 s or when the app comes back.
- tests/test-cu-home.mjs (server), tests/test-cu-home-ui.mjs (`CUH_SHOTS=<folder>`). Words inline {en, km} (`CUH_TX`), Khmer a draft. sw.js SHELL v92.

## Hospitality's finances (teams/52-hospfin.js; api.js "Hospitality Finance", Dec 2026, Uriah)
"A finance and advance section … for the hospitality ministry … keep it monthly … for now set it so it has no budget."
- **A top tab, 💰 Finance** (`hfin`, in `MM_SHELL_KEYS` and `MM_TOP_X`) on Skills Training › Hospitality, for `hfCanClient_()`
  (Hospitality's people — `canHospClient_` — Campus Leadership, admins, the Finances office). A month at a time (‹ › `[data-hfmo]`,
  `#hfThisMonth`), four parts (`HF_SUBS`, `[data-hfsub]`): **Overview** (`#hfSum` spent this month against last month; tiles
  `#hfTiles`: guest-nights hosted, cost a guest-night, still out on advances, receipts missing; `#hfNights` by kind; where it went)
  · **Expenses** (`#hfExp`: cleaning supplies, laundry, linens & towels, guest welcome, repairs, other — `HF_CATS`; receipt ticks
  `[data-hftick]`, `#hfExpOpen` → `#hfExpF`; settled advances' spends `#hfFromAdv`) · **Advances** (fund `adm|Hospitality` in the
  finance tool, cash and ABA apart — `[data-hfadvgroup]`, `[data-hfadv]`, spends `[data-hfspf]`; settled folded `#hfAdvDone`) ·
  **Stats** (Quarter · Year · Custom months, `[data-hfstp]`). **No budget** for now. Reuses Kitchen Finance's kf* look.
- **Server**: `getHospFin(user, pin, month)` / `hospFinSave(user, pin, month, op, x)` (ops exp, expDel, tick, advSpend, advSpendDel,
  advSpendRec; a month from 2024-01 to this month, `bad_month`); blob `hospFin:<campus>` = {months: {'YYYY-MM': {exp}}, advSpends}.
  Guest-nights (`hfNights_`) come from SR Hospitality's bookings each read: nights × people, never a staff booking or a lasting
  stay. A settled advance's spends count in the month of their date (`fromAdv`, `hist`), worked out on read. Who: `hfAuth_` —
  `canHosp_` or `kfOffice_`.
- tests/test-hosp-fin.mjs, test-hosp-fin-ui.mjs. Khmer §257 (the ABA advance words §256). sw.js SHELL v63.

## YDC's finances (teams/53-ydcfin.js; api.js "YDC Finance", Dec 2026, Uriah)
"A finance page for our YDC … how many students total, and how much they paid, but we don't need to track their names … expenses,
similar to DTS … YDC ABA … send it to the base … expenses are currently paid for by base money … no budget … rent to the base … 2
classrooms 5 days a week … a monthly view or a quarter view." Built from the demo he approved.
- **A top tab, 💰 Finance** (`yfin`, in `MM_SHELL_KEYS` and `MM_TOP_X`) on Youth Education › YDC after Today (`schTabs_`, for
  `ydcCanClient_()`: YDC's people, Campus Leadership, admins, the Finances office). **Month | Quarter (term)** (`[data-yfview]`, calendar
  quarters = YDC's terms, ‹ › `[data-yfstep]`), five parts (`YF_SUBS`, `[data-yfsub]`): **Overview** (`#yfSum` came in less spent, the
  term's rent after it; `#yfStu` students total / paid / not paid — a quarter shows each month; advance money out and receipts missing;
  `#yfFunds`; month by month; where it went) · **Income** (`#yfStuN` the term's students; fees `#yfIncF`: paying for this month / 2
  months / the whole quarter `[data-yfmonths]`, how many students, the total, into `[data-yfinto]` aba / cash / base — **never names**; at the bottom **Other income** `#yfOtherList` — a gift, a donation, a fundraiser:
  where it came from `#yfOthFrom`, how much, into `[data-yfointo]` aba / cash / base; it counts as came in and in YDC's funds) ·
  **Expenses** (paid by the base, Books · Supplies · Snacks · Transport / delivery · Printing · Other, receipt ticks; settled advances'
  spends) · **Advances** (fund `min|YDC`, cash and ABA apart) · **Transfers** (YDC's funds; `#yfRent` classrooms × a month × 3 for the
  term, sent / not, **Send this term's rent** `#yfSendRent`; the transfers `#yfSentF`: 🏦 storing funds or 🏫 rent, from where).
- **YDC's funds** (`yfBal_`, all time): YDC ABA and YDC Cash = fees into them − what they sent; Base ABA/Cash = fees paid to the base +
  funds stored − rent paid from the base. Expenses don't come out of them (the base pays). A payment counts toward each month it covers
  (`yfCovers_`), capped at the term's students.
- **Server**: `getYdcFin(user, pin)` (the whole book + advances + `fromAdv`) / `ydcFinSave(user, pin, op, x)` (ops students, inc,
  incDel, oinc (needs `from`, else `no_from`), oincDel, sent, sentDel, exp, expDel, tick, rent, advSpend, advSpendDel, advSpendRec); blob `ydcFin:<campus>` = {students:
  {'YYYY-Qn': n}, income, other, sent, exp, rent: {per, rooms, days}, advSpends}. Storing funds from the base itself is refused (`bad_from`).
  Who: `ydcAuth_` — `canLogFor_` YDC or `kfOffice_`.
- tests/test-ydc-fin.mjs, test-ydc-fin-ui.mjs. Khmer §258. sw.js SHELL v64.

## The Cafe: a Dashboard, Friday's cups and income, events and quarter goals (Dec 2026, Andrew)
"I like the daily open and close and the till. But for cups sold instead of tracking it every day, lets do it weekly on fridays
… also every friday will put in the total income … scorecard goals for the cafe quarterly — how many cups of coffee sold, how
many gospel shared, how many salvations, and how many events hosted (game night, open mic, etc) … get rid of the week 49
numbers and inputting metrics things … clear tabs of the quarter and year … a cafe dashboard that shows the overview."
(This replaces what "My Ministry tools" says about the Cafe where they differ.)
- **Tabs**: **Today · Dashboard · Our tools** (Till · Rota · Set up), and Our plan (Rocks · Tasks) for those who lead. **No
  Scorecard** — nothing to type week by week; the old Week tool is the Dashboard's Week (`S.cafeTab='week'` lands there). The
  Dashboard is a top tab of its own like Kitchen Finance (`MM_TOP_X` = kfin, cafedash in 06-numbers-contract.js). The Cafe is
  `numbersExempt_` (both sides): no numbers people, no "numbers due".
- **Friday: the week's cups sold and total income** (`cafeCupsCardHtml_`, `#cafeCups`, `#cafeWkCups` / `#cafeWkIncome` /
  `#cafeWkCupsSave`): on Today from Friday to Sunday ("Due today" on Friday) and always on the Dashboard's Week. Server
  `cafeWeekCups(user, pin, date, {cups, income})` (the cafe team, `canCafe_`; not a week still to come; '' takes one away) →
  `cafe:<campus>.weeks[Monday]` = {cups, income, at, by} (30 kept); `cafeAnswer_` carries `monday` and `weekCups`. In
  `cafeSync_` the typed cups ARE the week's Cups Sold (else the days' own count) and the typed income the week's **Weekly
  Income ($)** (a new Cafe metric; else the days' takings); Weekly Profit = that income less the till's expenses. The HangPopok
  day form no longer asks for cups (a day's typed before still count). HangPopok stays unconnected.
- **Events** (`cafeEventsHtml_`, `#cafeEvents`, `[data-cafeev="game|music|other"]`, `#cafeEvName`, `[data-cafeevdel]`): logged
  on their day (`cafeEvent(user, pin, date, {kind, name} | null, removeId)`, `day.events`, ≤10 a day) → **Events Hosted** (a new
  Cafe metric, in kpiguide.js and help.html).
- **Quarter goals** (`qgoals` on the ministry's metricOverrides row — `saveMetricGoals(…, goals, qgoals)`, `cleanQGoals_`: a
  number above 0, only for numbers that add up (`modeOf_` 'sum'), the same targets each quarter; left out, the row keeps its
  own; `saveMetricOverrides` and `renameCustomMetric` carry them). Set by whoever may edit the metrics (`#cafeQgEdit`,
  `[data-cafeqg]`) for Cups Sold, Gospel Conversations, Salvations, Events Hosted (`CAFE_QG`).
- **The Dashboard** (`cafeDashHtml_` / `bindCafeDash_`, end of the Cafe section in 04-ministry-strengths.js, `#cafeDash`):
  **Week · Quarter · Year** (`[data-cafeper]`, `S.cafePer`, Quarter first). Quarter: Q1–Q4 chips (`[data-cafeq]`, those still
  to come shut), the goals (`#cafeGoals`, `[data-cafegoal]`: so far / goal, a bar, "On pace — about n a week to go" / "Behind
  by n" / "Goal reached!" — `cafeGoalState_`, pace by the days gone in the quarter), tiles with ▲/▼ on the quarter before
  (`cafeTilesFor_`, `[data-cafetile]`), and cups week by week (`#cafeQBars`). Year: the year so far and a table of quarters
  (`#cafeYear`, ✓ where a goal was reached). Week: the Friday card and the week's tiles, cups each day, best sellers. Figures
  are the base's entries (getData on the boot) by each number's own rule (`aggregate` / `modeOf`), with the tool's own week laid
  over this week (`cafeLive_`, `cafeBaseFollow_`). Today has one line with the goals (`#cafeGoalsLine` → the Dashboard).
- tests/test-ministry-tools.mjs (server), test-ministry-tools-ui.mjs. test-ministry-kpis / test-metric-cadence (the Scorecard's
  page) now use Skills Training › Admin with the Cafe's numbers laid on it, and test-numbers-people(-ui) use LTN. Khmer §172.
- **A year at a time, and the scoreboard always there** (Dec 2026, Andrew: "show 2027 as well … toggle through the previous
  years … I'm not sure what setting goals is and what 'our plan' is … what happened to the scoreboard"): Quarter and Year have
  year chips from `CAFE_YEAR_FROM` (2024) to next year (`[data-cafeyr]`, `S.cafeYr`, `cafeYr_`); a year gone by is fetched once
  (`ensureBaseYear` → `S.baseByYear`) and opens on Q4, next year shows each quarter's goals (`#cafeYrNext`, "Kick-off soon").
  Every figure takes the year (`cafeWeeks_` / `cafeSpan_` / `cafeGoalState_` / `scbClock_` / `cafeScbModel_(…, yr)`, "now" from
  `cafeCur_`); Today's line and the GOAL! pop-up stay on this year. Goals are still one set for every quarter. The goals card
  is "⚽ Scoreboard · Qn yyyy" with a line saying what goals are (`#cafeGoalsWhat`); with none set it shows an empty board
  (`#scbEmpty`) and, for whoever may set them, **Set this quarter's goals** (`#cafeQgStart`) — Today has a line to it too
  (`#cafeGoalsLine.none`). Every ministry's Our plan opens with one line saying what it holds (`#mmPlanWhat`). Khmer §179.
- **Each year its own goals** (Dec 2026, Andrew: "add separate goals for 2027"): `qgoalsYr` {'2027': {metric: n}} on the same
  metricOverrides row, beside `qgoals`. `saveMetricGoals(…, goals, qgoals, year)` (8th argument; 2024 to next year, else
  `bad_year`; an empty set takes the year's own away) stores that year's; a save for this week year also writes `qgoals`.
  `qgoalsFor_(rec, yr)` (04-ministry-strengths.js) is the one reader: the year's own, else the latest earlier year's own, else
  `qgoals` — so a new year starts from the year before. The Dashboard's goals card edits the year on show ("Goals for {year}")
  and says when it borrows (`#cafeGoalsFrom`); the league table (`lgQGoals_`) reads this year's. Khmer §180.
- **The scoreboard** (Dec 2026, Andrew: "like a soccer scoreboard with home and away — the home is the current and away is the score
  to reach/beat … make it fun and interactive … when the ministry leader inputs the cups sold and incomes, it will show like a
  confetti and show how many more to go"): the quarter's goals are drawn as one board (`scbHtml_(model)`, `#cafeScb`, end of the
  Cafe section in 04-ministry-strengths.js — written for any ministry with quarter goals, the Cafe first): HOME is the score so far,
  AWAY the goal to beat (`.scbDig.home` / `.away`), a match clock — the quarter's 13 weeks as 90 minutes, "FT" once it is over
  (`scbClock_`) — "n / m goals beaten", and a row a goal (`[data-scbrow]`, still `[data-cafegoal]`): the score, a ⚽ on its way to 🥅,
  and "n more to go · about w a week" / "on pace" / "Beat it — n over!" / "Full time — n short" (`scbLine_`). A tap opens a row's
  details without a redraw (this week, best week, last quarter; `S.scbOpen`, `bindScb_`). **Income** is a quarter goal too
  (`CAFE_QG` now has `Weekly Income ($)`). Today's goals line is a little scoreboard (`#cafeGoalsLine.scbMini`). **Saving the
  Friday cups and income** takes the score before (`cafeScbSnap_`) and after, and pops up "⚽ GOAL!" — or "🏆 You beat the goal!"
  when one is beaten for the first time — with confetti, the home numbers counting up, what the week added and how many more to go
  (`cafeScbCelebrate_`, `#scbPop`, `#scbPopDone` "Let's go!"); without goals set, confetti on the card. Khmer §174.

## The Cafe: count the drawer, no till (Dec 2026, Andrew)
"Before you open, you count the cash … put the amount before you click open, and then at the end, you count how much cash and enter the
amount" — then "the till on the app won't need to … we do it on the POS system, so get rid of the till function".
- **The drawer is counted twice**: "Open the cafe" asks **Count the cash in the drawer** (`#cafeStartCash`) and "We're open" waits for it
  ("Count the cash in the drawer first"); `cafeOpen(…, done, cash)` keeps `opened.cash`. Closing asks again (`#cafeCash`, required on the
  page, with "You started today with $X" `#cafeCashStart`); after closing, `#cafeCashDay` says "Started with $A · closed with $B · $C more
  cash in the drawer". `cafeCash_` holds both (`bad_cash`). The open status line says "started with $A cash".
- **No Till**: not a tab or a tool, no Go to the till, no Customers / Takings tiles, and Set up has no till choice and no menu (the saved
  menu is kept). The gospel conversations / salvations counters (`#cafeCounters`, `cafeCountersHtml_`) and the expenses
  (`#cafeExpenses`, `cafeExpensesHtml_`) are on Today. The week's cups and income are still typed on Friday from the POS. The server's
  sale / HangPopok handlers are left in place, unused.
- tests/test-ministry-tools.mjs, test-ministry-tools-ui.mjs. Khmer §282.

## The Cafe's day, one step at a time, and its Dashboard (teams/66-cafeday.js, Dec 2026, Andrew) — live, not beta
"A button that says start my day … go through all the checklists … counting the cash … close for today … at the end of the week … how
many cups … hot, iced … top favourites … make it fun to use" — and the Dashboard "a whole system … like hospitality … plan an event … set
the quarter's goals". (This replaces what the Cafe sections above say about Today where they differ.) Ministry pages change live from now
on, not in beta (Andrew: "the edits I'm making in the ministries aren't really being used right now").
- **No till** (#412): sales are rung up on the POS (HangPopok); the app never sells. The counters (gospel conversations, salvations) and
  expenses are on Today.
- **Today** (`cafeTodayHtml_` → `cafeDayHtml_`): not open → ☀️ **Start my day** (`#cafeStartDay`); open → the counters, expenses, events
  hosted today and 🌙 **Close for the day** (`#cafeCloseDay`); closed → "Well done today!" (`#cfClosed`, cash before → after, POS sales,
  expenses) and `#cafeCashDay`. No win strip / streak on the Cafe (`todayStripHtml_` skips it in 06-numbers-contract.js).
- **The walk-through** (`S.cf`, `cfSteps_`, `cfSlideHtml_`, `#cfWrap[data-cfkind][data-cfstep]`, a slide each, Step n of m, Back /
  Done ✓ `#cfNext`): opening — each job of the opening list, then the cash (`#cafeStartCash` → **Open for the day** `#cafeOpenBtn` →
  `cafeOpen` with the jobs ticked). Closing — each closing job, the cash (`#cafeCash`, "you started with …"), what the POS says
  (`#cafePosSales` → `cafePos`), any expenses, and Friday to Sunday while the week isn't in (`cfWeekDue_`) the cups by kind
  (`#cfHot` / `#cfIced` / `#cfBlended`), the favourites (`#cfTop`) and the week's income (`#cfIncome`, filled with the days' POS totals)
  → `cafeWeekCups {kinds, top, income}`; then **Close for today** (`#cafeCloseBtn`) → `cafeClose`. Confetti on both. Words inline {en, km}
  (`CF_TX`).
- **Server**: `cafeWeekCups` takes `kinds` {hot, iced, blended} (`CAFE_CUP_KINDS`; cups = their sum when not given) and `top` (≤200), kept
  on `cafe:<campus>.weeks[Monday]`. `cafeEventPlan` takes `lead` (a staff id of the campus), `helpers` (≤12, never the lead) and `partner`
  (a ministry or church, ≤80); `cevOut_` sends them.
- **The Dashboard** (`cafeDashHtml_`): My Home's card (`cafeDashHeroHtml_`, `#cafeHero`: today open / closed, this week's cups, income,
  gospel, salvations — `[data-cfw]` — and buttons `[data-cfgo="day|event|goals|exp|rota"]`), then **Our events** (`cevPlanHtml_`, moved
  from Today; the form asks who leads it `#cevLead`, who helps `[data-cevhelp]`, the partner ministry `#cevPartner`), then the scoreboard
  and numbers as before, and on this quarter **🪨 This quarter's rocks** (`cafeRocksHtml_`, `#cafeRocks`: the cafe's rocks with %, "n of m
  on track", Open our rocks / Add a rock `#cafeRocksGo` → Our plan for its leaders) with one line on scoreboard vs rocks.
- **The plan, per ministry** (Andrew: "each ministry we want to try to track using the EOS system but it will be different to each
  ministry"): the Scoreboard is the quarter's numbers to beat, Rocks the 3–4 big things to get done; each ministry's page shows them in the
  way that fits it — Andrew goes through the ministries one by one; don't change "Our plan" for every ministry at once.
- **Outreach Teams' Teams Database is a tab** (`teamsdb` in MM_TOP_X / MM_SHELL_KEYS: Today · Database · Our tools…; the pane is
  `teamsMinistryHtml_`); Today keeps a small `#goTeamsDb`, which switches to the tab.
- tests/test-ministry-tools.mjs, test-ministry-tools-ui.mjs, test-cafe-events.mjs, test-outreach-teams.mjs. Khmer §283. sw.js SHELL v78.

## The Cafe's events, and who will join (teams/50-cafeev.js, Dec 2026, Andrew)
"When the cafe is hosting an event, it will show up in the teams gp app that they are hosting an event and whether or not they will
join. and same goes for the app for the staff."
- **Planned by the cafe team** (`canCafe_`) at the foot of the Cafe's Today (`cevPlanHtml_`, `#cevPlan`): each event in the next 30 days with
  ✅ / 🚫 counts and who answered (`#cevWho_<id>`, with their team), ＋ Plan an event (`#cevNew` → `#cevForm`: `#cevName`, `[data-cevkind]`
  game / music / other, `#cevDate`, `#cevFrom`, `#cevTo`, `#cevNote`, `#cevSave`, `#cevDel`; typing kept in `S.cevForm`).
- **Answered by everyone on the campus**: a card on My Home (`cevCardHtml_('staff')`, `#cevHome`, the boot's `cafeEvents` → `S.cafeEv`) and
  on a team's app Home (`cevCardHtml_('team')`, the team boot's `cafeEvents`), each event with how many are joining and **I'll join** /
  **Not this time** (`[data-cevrsvp="id|1|0"]`; a tap again takes the answer back).
- **Server**: blob `cafeEvents:<campus>` = {events: [{id, date, from, to, kind, name, note, by, byName, at, rsvp: {key: {yes, name, team?,
  at}}}]} (in BOOT_KEYS), `mutateKey_`. `cafeEventPlan(user, pin, id, rec | null)` (cafe team; a name, a day from today, an end after the
  start), `cafeEventRsvp(user, pin, id, true | false | null)` (any staff, key `s:<staffId>`), `cafeEventsGet`; a team member through
  `teamCall('cafeEventRsvp', [id, yes])` (key `t:<accountId>`, their team's name). Counts for everyone, names only for the cafe team.
  Counting an event as hosted (Events Hosted) is still the Cafe's own log on the day (`cafeEvent`).
- tests/test-cafe-events.mjs. Khmer §251. sw.js SHELL v61.

## The school tool — YDC runs its school on My Ministry (teams/24-school.js, Nov 2026, Uriah)
"A really good software for managing a school … add students, … grades, taking roll, testing the students … use their
phones to take a photo of the student … they fill out the tests on paper … then have they paid."
- **For which ministries**: `SCHOOL_TOOL` in taxonomy.js and api.js (the same object — tests/test-school.mjs compares them):
  `'Dept|Ministry': {metrics:{days, enrolled, tests, pass, parties, comps, salv, bapt, disc, church}}`, each a metric name
  (a key left out is simply not counted). YDC (Youth Education) only, both campuses; a community school later is one line
  with its own metric names (e.g. `enrolled: 'Students Enrolled'`). `autoMetricsFor` returns every one of them, so the
  Numbers tab, `numbersProgress_` and `ministryWeekLogged_` skip them; `numbersExempt_` (no numbers people, no "numbers
  due"), and `numbersStatus_` ignores `tool:school` rows. `isDtsMinistry_` now also checks the department, since
  `autoMetricsFor` is no longer GPDTS's alone.
- **Tabs** (`SCH_TABS`, in `MM_SHELL_KEYS`; `mmTabsFor_` → `schTabs_`): **Today · Students · Tests · Payments · Dashboard**,
  then Tasks · OKRs — no Numbers tab. Pages inside a tab (`S.schPage`: setup, form, student:<id>, report:<id>,
  receipt:<id>) have one ← Back (`#schBack`); a tab tap clears them. One `schoolBoard` per open (`S.sch`, keyed by
  dept|ministry); every write answers with the whole board.
  - **Set up** (`#schSetupGo`, on Dashboard, and on any tab while there are no classes — `#schNoClass`): locations, classes
    (location, name / level, teacher from the people picker `ppickHtml_` key `sct` or a typed name, days `[data-scday]`,
    start / end time), the fee (US$, each month or each term), the pass mark (default 50 %), terms (name, from, to).
  - **Today** (`#schRoll`): a class (`[data-scrollclass]`, today's classes marked •), the day (`#schRollDate`, the last 14
    days), the class's faces all **here**; a tap cycles absent → late → here (`[data-scmark]`); Save (`#schRollSave`).
    **No connection**: the roll goes into the app's offline queue (`gpQueuePut_`, key `school:<dept|min>|<campus>|<class>|
    <date>`), "Saved on this phone — will send when online", `#schPending`; `gpQueueFlush` sends it and adopts the answer.
  - **Students**: search, class chips, a grid of faces (`[data-scstu]`), Left folded; ＋ Add a student (Khmer and English
    names, class, sex, date of birth, village, guardian and phone, start, fee full / discount / sponsored, status, notes);
    a student's page: 📷 photo (`<input capture="environment">`, shrunk to ≤480px JPEG + `photoThumbOf_`'s 160px thumb),
    attendance %, days absent, test average, details, **Faith and life** ticks (`[data-scfaith]`: discipleship, local
    church, salvation, baptism — each a date, today when ticked), tests, payments, 📄 **Report card** (a date range or a
    term; `#schPrint` → `body.schPrintOn` print rules print it alone).
  - **Tests**: ＋ New test (class, subject with recent ones offered, day, out of), each student's score typed down the list
    (blank = absent; over the total is refused on the page and dropped by the server), 📷 photos of the marked papers (six).
  - **Payments**: the period (a month, or a term when the fee is per term), Still owed and paid this month, **Still owes**
    by class (`#schOwes`, Record fills in what they owe), Latest payments; a payment opens its **receipt** (print).
  - **Dashboard**: students, attendance this month, still owed; students by location; **missed 3 classes or more in a
    row** (to follow up); test results by month; this year's fruit; parties and competitions (events).
- **Server** (api.js "the school tool"): `schoolBoard(user, pin, scope)`, `schoolSave(…, scope, kind, rec)` (kinds settings |
  location | class | student | test | payment | event), `schoolDelete(…, scope, kind, id)`, `schoolRoll(…, scope, classId,
  date, marks)`, `schoolPhoto(…, scope, 'student'|'paper', id, base64, thumb, photoId)` (null removes),
  `schoolPhotoGet(…, scope, id)`. `scope` = {dept, ministry, campus?}. **Gate** `schoolGate_`: `canLogFor_` that ministry
  on the caller's campus (members, other-ministry members, leaders, the department's director) or an admin (any campus);
  **set-up** (settings, locations, classes) only its leaders, the department's director, admins. Everything cleaned and
  capped (`SCH_CLEAN`, `SCHOOL_MAX`: 40 locations, 80 classes, 800 students, 1500 tests, 6000 payments, 400 events);
  dates real; amounts 0–100,000; a class's teacher must be active staff on that campus; a location with classes, a class
  with students or tests, a student with payments can't be deleted (`in_use`). The roll: one per class per date — saving
  again replaces it (so a replayed offline roll changes nothing), not tomorrow, not more than 14 days back; 420 days kept.
- **Blobs** (key `<campus>:<dept>|<ministry>`): `school:<key>` {settings, locations, classes, students, tests, payments,
  events} via `mutateKey_`; `schoolRoll:<key>` {rolls}; `schthumbs:<key>` {studentId: thumb}; `schphoto:<key>:<id>` {data}
  — a student's photo (≤400 KB base64, the thumb ≤40 KB) or a paper photo; the list holds only `hasPhoto` / paper ids.
- **The numbers** (`schoolSync_` after every write; `tool:school` rows in `entries`, this week year, never over a typed
  row, its own rows taken away when nothing holds them): Days with Classes = days with a roll in the week; Youth Enrolled =
  active students at the week's end (a level); Tests Held and Passing Rate (%) from that week's tests (scores at or over
  the pass mark); Parties Thrown / Competitions Held from the events; Salvations / Baptisms by their dates; Students in
  Discipleship / Brought to Local Church as levels (active students with that date by the week's end).
- **Privacy (children)**: nothing of it is on the roster, a profile, getData, any boot or the preview (`school*` isn't a
  get… handler, so `demoCall` refuses it); applicants are walled out (test-applicant-walls). Tests use made-up names.
- tests/test-school.mjs (server, 69), tests/test-school-ui.mjs (browser, 39). Khmer: docs/khmer-needed.md §139. sw.js SHELL v30 (v31 with Intercession).

## Prayer hub: Intercession's Dashboard (teams/84-prayhub.js, Dec 2026)
Intercession's My Ministry opened on eight Wednesdays reading "Not planned yet". Its first tab is now **Dashboard** (`prhdash`, `prhDashHtml_`);
the list of Wednesdays (`icwed`), the fast, Requests and **This year** (`icdash`, was "Dashboard") are Our tools (`prhTabs_`). Both campuses. The
page everyone on staff sees (`S.view='icp'`) is as it was, and `PRAYER_ON` stays off.
- **Three moments** (`prhPart_`, Cambodia's clock; `[data-prh="part|ready|now|went"]`): on a Wednesday, ready until 45 minutes before, then
  praying now until 45 minutes after the end, then how it went; the two days after a planned one nobody told about, how it went; else ready (once
  today's is told, next week's).
- **Getting ready**: `#prhHero`; **Plan it for me** (`prhIdea_`: whoever has led and led the longest ago, else the ministry's leader; the next of
  `ICP_FAST_TPL`'s themes not used in twenty Wednesdays; the `PRH_PICK` 4 ministries waiting longest); each part changed in place
  (`#prhPlan`, `[data-prh="open|who|focus|mins|time"]` → `#prhEd`); worship team, notes and other needs are the old form, one tap away. **Every
  ministry in turn** (`prhTurn_`, `prhLast_`: never first, then the longest ago, from the held Wednesdays and the needs prayed for; Campus
  Leadership once). Needs waiting, **What God did** (testimonies and answered needs; "Did God answer?" for one prayed for a week or more ago), the
  fast (running, near, or 15 November–31 January with none: time to plan it), twelve Wednesdays of who came (`#prhChart`), the year; the
  streak / wins strip is at the foot.
- **Praying now** (`#prhNow`; `.live` once begun: header, tabs and bottom bar step aside, the screen stays on): the focus big, each ministry (with
  its leaders' first names), need and other item a big tick. Ticks paint without a redraw, queue in `S.prh.q`, go one after another and are tried again
  with no connection (`#prhUnsent`); other phones follow every half minute. **Begin / Finish keep the time** — nobody types hours; a Finish
  forgotten for over `PRH_LONGEST` 5 hours counts the usual length.
- **How it went** (`#prhWent`): prayed or not, about how many by taps, how long (filled in), which ministries, what God did.
- **Server** (api.js "Prayer hub"): one handler, `intercessionDo(user, pin, op, x)` — set (only the fields sent), tick, need, start, finish, tesDel,
  time — through `icpStaff_(…, true)` (`canLogFor_` Intercession) and `mutateKey_`, answering what getIntercession does. A Wednesday gained `ticks`
  (null = nobody ticked), `startAt`, `endAt`; the store `time` {from, to, place}, until set the "intercession" of the base's weekly rhythm
  (`outreach:<campus>`, `icpTime_`). **Ministries Covered counts what was ticked**, else the whole plan (`icpCovered_`: the numbers, the year,
  the quarter's report). The old form knows nothing of ticks and keeps them (`icpTicks_`). A need prayed for later than its Wednesday moves to the day
  it was prayed for.
- **Privacy**: ticks, times, the count and `time` go only to the team; the message (`prhMsgText_`, English | Khmer) never holds a need or who sent one;
  Praying now names no sender and folds private needs under 🔒; a private answered need is never under What God did; the fast is counts only.
- Words {en, km} in `PRH_TX`. tests/test-pray-hub.mjs, tests/test-pray-hub-ui.mjs (`PRH_SHOTS=<folder>`), test-intercession-ui.mjs. Khmer §300.
  sw.js SHELL v92.

## Worship Hub replaces the rota on My Ministry (teams/35-worshiphub.js, Dec 2026)
The worship team's own app (Worship Hub, a claude.ai artifact app) is My Ministry → GP Music, in place of the rota tool below
(its code, server and saved data are left in place, unshown: no ☰ "GP Music rota", no My Home rota line, no rota reminders —
`S.worship` is set null in applyBoot). **public/worship.html is built, never edited**: `node scripts/build-worship-page.mjs`
writes it from `docs/drafts/worship-hub.html` (the hub's own source) through string patches (`swap`, which throws when the
hub's text moves); `public/worship-shim.js` hands it `GP_CLAUDE.use('db'|'user')`, a store kept on our server.
- **Tabs**: Plans · Songs · Admin (Worship's leaders; the hub's Month review page) · Requests (always; "(n)" while
  something waits on an answer) — the hub's own pages (`whTabs_`, keys `whplans`/`whsongs`/`whreview`/`whsignup`, not mmSimple_). The hub sits in ONE
  iframe laid over `#wsHubSlot` and never reloads on a redraw; inside the app (`&apptabs=1`) its own header is hidden.
  The two talk by postMessage (`'*'`, each side checks `e.source`): the hub says its pages and where it is (`{gpWs:'nav'}`) and
  its height (`{gpWs:'h'}`); the app says where to go (`{gpWs:'go'}`) and which part of the frame is on screen
  (`{gpWs:'view', top, h}` → `--vt`/`--vh`, which the hub's sticky and fixed parts use). **One page, one scroll**: the frame is
  as tall as the hub, so nothing in the hub may size itself in `vh` inside the app (the build's CSS overrides).
- **Admin tab**: Month review (who is off, times scheduled, nobody scheduled), Import songs from the old Worship Hub (once per
  campus — `whubImported:<campus>`, the boot's `whubImported`), Invite someone to the worship team only (`whubInvite`).
- **Server** ("Worship Hub" in api.js): `whub:<campus>:<path>` docs (app/state, people/, requests/, responses/, photos/,
  charts/, filechunks/) and `whubIdx:<campus>`; `whubLoad` / `whubSet` / `whubDel` / `whubImport` / `whubInvite`. Who:
  `canWhub_` (Worship's people) to open; `whubLead_` (its leaders, the Youth Education director, admins) to change anything;
  members write their own people/ and responses/ only; the week's or event's worship leader builds that plan's run sheet
  (`whubLeaderSave_`); chord charts are the leaders' alone. Approved time off (`whubAway_`) blocks asking someone to serve.
- **Worship-only accounts** (`worshipOnly` on the staff record, from a worship invite or an admin's tick): `isApplicant_` is
  true for them (off every staff list), `verifyStaff_` lets them reach only `WORSHIP_ONLY_FNS`; the page is the hub, the
  language and Log out (`wsOnlyHtml_`), the hub's own links shown.
- **Thursday reminder for next week** (Dec 2026): on Thursdays `runReminders` reads each campus's plan book and adds, to the
  daily reminder of everyone on next week's team (the week's team, its worship leader, an event that week — by id, else
  their name in the slot), "Next week on the worship team: Keys, …" (`whubWeekAhead_` / `whubRolesFor_`, `PUSH_TEXT.wsWeek`).
  Worship-only accounts can't turn reminders on yet (no Profile page). tests/test-reminders.mjs §4b.
- **The chord editor's bar never covers the chart** (Dec 2026): inside My Ministry the hub's header is hidden, so the build sets
  `.edbar` (and the chart / preview bars, the plan's side list) to stick at the top of what is on screen (`--vt`), on a solid
  background — it used to keep the hidden header's 60px and drop onto the chart.
- **No Availability on Requests** (Dec 2026): the build drops the hub's Availability fold and its "Get ready" step; approved
  leave from the app still stops a request.
- Never commit the team's songs, charts or lyrics (public repo): the preview's copy lives in `previews/` (git-ignored).
- tests/test-worship-hub.mjs (server). Khmer: docs/khmer-needed.md §169, §170.

## Worship: the week's rota (teams/26-worship.js, Nov 2026, Uriah)
**Replaced on My Ministry by Worship Hub (Dec 2026, above); kept for its data.**
"Every Monday morning they do worship, Monday night they do worship, and usually for Wednesday morning intercession there's
a worship team, and then Thursday night there's a worship team. So they need to every week have those 4 worship things filled
out." Youth Education › Worship, both campuses. Uriah will send more about the ministry (someone designed an app for them) —
kept flexible: services and roles are settings, not code.
- **My Ministry tabs** (`mmTabsFor_` → `wsTabs_()`, keys in `MM_SHELL_KEYS`, `WS_TABS`, `wsPaneHtml_`): **This week** (the
  current week as the team will live it: each service's people, setlist, notes, and once its day has come **After the service**
  — it happened / didn't, how many came, hours practising → `worshipHeld`) · **Rota** (`#wsAhead`: this week and eight ahead
  with filled/total and draft/published; ‹ › weeks; per service each role's people as chips, **+** opens the people picker
  `ppickHtml_` keyed `ws.<svc>.<role>` — the team members who play that role first, approved leave that day marked "away" —
  plus a typed guest name; "Not happening this week"; the setlist from the song library with ↑ ↓ and a note; notes; 📋 Copy
  the week before (`worshipCopyWeek`: people, no setlists, nothing held); 📣 Publish / Take it down; **⚙️ Services and
  roles** at the foot) · **Team** (musicians: staff or typed, the roles each plays, in training) · **Songs** (title, key, link
  http(s) only, language, notes, "One of our own songs" with the day written / recorded / uploaded) · **Dashboard** (this week
  year: services held, average attendance, practice hours, weeks fully filled, who served, songs used most) · Numbers (only
  Salvations is asked; `#wsAutoHint`) · Tasks · OKRs. Every change saves at once (`wsSaveWeek_` sends the whole week).
- **Filled** = a worship leader (role `lead`, always kept by `cleanWsRoles_`) and at least one more person; "n of N services
  filled" leaves out services marked off. Same person twice in one service or someone away → a gpAsk_ warning, not a refusal.
- **For everyone**: ☰ → Operations → **Worship rota** (`S.view='worship'`, `wsPageHtml_`, any week ‹ ›, published weeks
  only; the team gets "Open on My Ministry"); search finds it (`FIND_WORDS.worship`). My Home's card: a line in the chores /
  cooking row (`wsHomeHtml_` inside `schedHomeHtml_`, `#wsMine`, "🎵 You're on Keys — Monday night worship", →
  `[data-goworship]`); the bell the day before and on the day (`wsNotifItems_`, so the slide-down shows it). Both from the
  boot's `worship = {mine, canEdit}` (`worshipMine_`: published services in the next eight days with me on them, by id or my
  name typed) — no extra call; `worshipWeeks:poipet` / `worshipWeeks:siemreap` are in BOOT_KEYS. No push yet.
- **Server** ("Worship" in api.js, after the Cafe): `worship:<campus>` = {settings:{services:[{id,name,day 1 Mon…7 Sun,time,
  place,roles}], roles:[{id,name,many}]}, team, songs}; `worshipWeeks:<campus>` = {weeks:{Monday: {published, services:[…,
  slots:{role:[{id?,name}]}, setlist, notes, off, held, count, practice], roleNames, …}}}, 60 kept, written with `mutateKey_`.
  A week holds its own services (settings change only weeks not made yet). Defaults `WS_SERVICES_DEFAULT` / `WS_ROLES_DEFAULT`.
  Handlers `worshipBoard` (team: everything incl. `away` and `dash`; anyone else on the campus: the week only once published),
  `worshipSaveWeek(week, data, save|publish|unpublish)`, `worshipCopyWeek`, `worshipHeld(week, svcId, {held,count,practice})`
  (not before the service's day), `worshipSaveSettings`, `worshipSaveSong`, `worshipSaveTeam`. Rights: `canWorship_` =
  `canLogFor_` Youth Education|Worship (members, other-ministry members, leaders, the Youth Education director, admins) —
  settings too. Weeks up to 8 ahead (`bad_week` beyond). People by id must be active staff on the campus, else only the typed
  name stays; a single role takes one person, a "several people" role up to 8.
- **The numbers count themselves** (`wsSync_` after every change, rows `by:'tool:worship'`, never over a typed row —
  `wsToolSync_`; the week year of the Monday): Worship Nights Hosted (services held), Attendance at Gatherings (sum of counts),
  Hours Spent Practicing, Musicians in Training (a level, the team's "in training" count, this week), Songs Written / Recorded /
  Uploaded to Social Media (our own songs, in the week each day falls). Salvations stays typed. `WORSHIP_AUTO` (api.js) =
  `WORSHIP_AUTO_METRICS` (taxonomy.js, `autoMetricsFor` — both campuses; `isDtsMinistry_` now checks GPDTS by name);
  `numbersStatus_` skips `tool:worship` rows like `tool:dts`, so "numbers due" waits on the typed Salvations.
- tests/test-worship.mjs (server), tests/test-worship-ui.mjs. Khmer: docs/khmer-needed.md §140. sw.js SHELL v32 (with the school tool and Intercession).

## Month by month: Train's numbers and the Cafe's cups (teams/41-mbook.js, Dec 2026, Andrew)
"For the app recap view: kitchen — how many meals prepared, hospitality — how many beds made, technical — how many repairs and
projects made with how many hours it took … easily input per month or quarter. For hospitality, using the data from teams with
beds but also adding more if we hosted more than just teams" — and the Cafe's cups, January to December 2026. Siem Reap only
for now (`MB_CAMPUSES` / `MB_CAMPUSES_C`).
- **A top tab, 📅 By month** (`mbook`, in `MM_SHELL_KEYS` and `MM_TOP_X`; `isMbookMin_`): Skills Training › Culinary (after
  Kitchen Finance), Hospitality, Technical (after Today), and the Cafe (after its Dashboard). Year chips (`[data-mby]`), the
  year's totals (`#mbYear`, `[data-mbtile]`) and its quarters (`[data-mbq]`), then each month newest first (`[data-mbrow]`,
  `.in` entered / `.auto` from the app), **Enter / Edit** (`[data-mbedit]`) opening the month's boxes in its place (`#mbForm`,
  `#mbIn_<field>`, `#mbNoteIn`, `#mbSave`, `#mbClear`).
- **Fields** (`MB_FIELDS` in api.js; labels `mbLabel_` on the page): Culinary meals · Hospitality beds, nights · Technical
  repairs, projects, hours · Cafe cups, events. **What the app already knows** is sent as `auto` by month (`mbAuto_`) and said
  beside the box: Culinary's meals from Kitchen Finance's people at each meal on the days each is cooked (`KF_DAYS`), each day
  in its month; Hospitality's beds made (each booking that isn't a lasting stay or staff, its beds in the month of its first
  night) and nights hosted (beds × nights, in the months they fall) from SR Hospitality; the Cafe's weekly `Cups Sold` /
  `Events Hosted` entries, each week in the month of its Thursday. A typed number **replaces** the app's for meals and the
  Cafe; for Hospitality it is **added** (`add: true` — the people who never had a booking).
- **Server**: `mbookGet(user, pin, dept, ministry)` → {fields, months (MB_FROM 2025-01 to this month), book, auto, can};
  `mbookSave(…, 'YYYY-MM', {v, note} | null)` (`bad_month` past this month or before 2025-01; empty boxes are not entered;
  null clears). Blob `mbook:<campus>` = {mins: {'Dept|Ministry': {m: {'YYYY-MM': {v, note, by, byName, at}}}}}, `mutateKey_`.
  Who: `canLogFor_` writes; Campus Leadership of the campus reads; Poipet `not_here`. Nothing is written into `entries`, so a
  month typed here never counts twice on the dashboards — the year's story reads this book.
- tests/test-mbook.mjs (server), tests/test-mbook-ui.mjs. Khmer §188. sw.js SHELL v48.
- **By quarter: YDC and GP Media** (Dec 2026, Andrew: "Here is what we have for metrics so far for our educate youth department …
  the metrics we want to track quarterly"): the same book, a calendar quarter at a time (`MB_PER` in api.js / `MB_Q_C` on the page),
  **both campuses**, and a tab labelled **📅 By quarter** (`mbTabLabel_`) — on GP Media beside Today, on YDC in the school tool's tabs
  (`schTabs_`). Not a weekly Scorecard, so `GP_TYPE_NUMBERS` doesn't hide it. Periods `YYYY-Qn` from 2025-Q1 to this quarter, and
  `YYYY` for a whole year's total counted before quarters (`mbPeriodOk_`; "Only if you have just the year’s total"). Fields: YDC
  students · passed · failed (`mode:'level'` — the year is its latest quarter), the pass rate worked out (`mbDerived_`); GP Media
  Facebook views · interactions · posts, Instagram views · reach (`mode:'each'` — never added up across quarters) · interactions ·
  posts, with views / interactions / posts together worked out. The note is "Highlights — top posts" (≤1000). A year's figure
  (`mbYearOf_` / the page's `mbQYear_`): the whole-year entry where there is one, else the quarters by mode. **getRecap sends `qbook`**
  (each ministry's year, both campuses added), so Our year shows GP Media's views and YDC's students and pass rate. Nothing counts
  itself yet: GP Media's quarter from Meta's insights, once the Facebook token is set (`socials`), and YDC's from its report cards
  are next. The figures are typed in the app, never committed. Khmer §281.

## Kitchen Finance — Culinary's weekly budget and spending (teams/32-kitchen.js, Nov 2026, Uriah)
Designed with Uriah as a draft first (docs/drafts/kitchen-finance.html, published as an artifact): "not so much reporting … more
the input and budgeting", weekly. A tab of its own on Skills Training › Culinary's My Ministry, **between Today and Our tools**
(`kfin`, in `MM_SHELL_KEYS`; `mmTabsFor_` adds it for Culinary only, `isKitchenMin_`; the simple shell draws it as a top tab
beside Today, never on Our tools — `kfTab`, `top==='kfin'`).
- **The week** (`#kfWeekSel` + ‹ ›, `#kfThisWeek`): always opens on this week (`S.kf.week` '' → the server's this week); the
  last 26 weeks and next week. Weeks are Mondays on Cambodia's calendar (`kfMonday_`), not week numbers.
- **1. People this week → Budget this week** (`#kfBudget`, `#kfPeople`): people at breakfast, lunch and dinner (one number for
  every day, or `#kfByDay` → a Mon–Sun grid), × `KF_RATES` (breakfast $0.50, lunch and dinner $1) on `KF_DAYS` (breakfast and
  lunch Monday–Friday, dinner Monday–Saturday) — both from the server, so page and server can't disagree. A new week starts
  from the last week with people (`headsSaved` false until saved). Typing repaints the budget and the bar without a redraw
  (`kfHeadsChanged_`) and saves 700 ms later.
- **2. Spending** (`#kfSpend`), against that budget: **Include in budget** ticks (`#kfInc`, `[data-kfinc]`: the cook's pay and
  foreigner food; one setting for every week, `settings.inc`, **both off to start with**); the bar and Spent / Left / Budget
  (`#kfSum`); **👩‍🍳 Cook's pay** — `KF_COOK` ($180) a month spread day by day (each day $180 ÷ the days in its month,
  `kfCook_`; a week across two months takes a part of each) — one folded line (`#kfCook`, details); **🛒 Grocery payment**
  (the vendor's weekly bill: vendor, date, total; the office marks it paid, `[data-kfpaid]`); **💵 Cash advance** (the office
  gives it, ~$100 → the kitchen records each thing bought — type Food / Water / Gas / Supplies / Transport / delivery / Other
  (`KF_CATS`), amount, what, receipt → **Hand in receipts** with the cash left → the office **✓ Checked** or **Send back**; a
  difference shows as "$7 short"); **🌍 Foreigner food Wednesday** (the dish, and each expense with who bought it — often
  not the kitchen, so apart from the advance); **🧾 Other expenses** at the bottom (not from the advance; counts).
  Everything is US$ (a riel receipt ÷ 4,000, a hint only). No money in: it comes in through the office.
- **Server** ("Kitchen Finance" in api.js): `kitchenFin:<campus>` = {settings:{inc}, weeks:{Monday: {heads, bills, adv, ff,
  dish, other}}} via `mutateKey_`. `getKitchenFin(user, pin, week)` / `kitchenFinSave(user, pin, week, op, x)` (ops heads, bill,
  billDel, advItem, advItemDel, advHand, other, otherDel, ff, ffDel, dish — the kitchen; billPaid, advGive, advClose,
  advReopen — the office; inc — either), each answering the whole week with `totals`. **The kitchen** = `canLogFor_` Culinary;
  **the office** = admins, Campus Leadership, the Finances office (`canEnterStaffDebt_`). Up to a week ahead; 160 weeks kept.
  Nothing of it reaches the roster, the boot, getData or the Scorecard.
- **Five parts, the finance tool's advances, Stats** (Dec 2026, from the demo the user approved; this replaces the notes above where
  they differ): the tab has **📊 Overview · 📋 Budget · 🧾 Expenses · 💵 Advances · 📈 Stats** (`KF_SUBS`, `#kfSubs [data-kfsub]`,
  `S.kf.sub`, the week picker on all but Advances and Stats). Overview: the week's hero (`#kfSum`: left of the budget, the bar
  with how far through the week, "running ahead"), four tiles (`#kfTiles`: budget, spent, left/over, cash on advance), where it
  went (`#kfWhere`) and the last 6 weeks against the budget (`#kfLast6`). Budget: people at each meal with **Same every day |
  Change by the day** (`[data-kfbyday]`, the Mon–Sat grid, `#kfFillSame`), the budget card, the include ticks, the rates.
  Expenses: **grocery bills logged when the office pays them** — no "paid" state any more, more than one a week, each with an
  invoice tick (`inv`); other expenses and foreigner food with a receipt tick (`kitchenFinSave 'tick' {list, id, on}`,
  `[data-kftick]`); the spends of settled advances (`#kfFromAdv`); a week's old in-tool cash advance still shows if it has one.
  **Advances come from the finance tool**: the office gives them there on fund `adm|Kitchen` (`KF_ADV_FUND`, read from
  `fin2:<campus>.state.advances`) and settles them there; the kitchen only logs what it spends from each
  (`advSpend` / `advSpendDel` / `advSpendRec` with `advanceId`, kept as `kitchenFin:<campus>.advSpends`, refused `settled` once
  settled, `not_found` for another fund). A settled advance's spends count in the week of their date — worked out on every read
  (`kfOut_` → `fromAdv`), nothing copied, so an advance unsettled in the finance tool is open again. `advGive` / `advClose` /
  `billPaid` stay on the server for old data; no screen uses them. Stats (`kfStatsHtml_`): Month · Quarter · Year · Custom
  (from–to, any week touching it), ‹ › through the years; hero, four tiles (average a week, food cost a meal, weeks/months over
  budget, most/least in a week), week by week (≤10 weeks) or month by month (`#kfStChart`) and where it went — from `hist`, every
  stored week's totals, sent with each answer (a week belongs to the month of its Thursday). Khmer §253.
- **Who is on campus, for the kitchen** (Dec 2026; `kfHere_` → getKitchenFin's `here`, `kfHereHtml_`, `#kfHere` under People at each meal): Monday to
  Saturday, staff not on leave and everyone booked in SR Hospitality (a team still eats the morning it leaves), as counts only. Never filled in for them.
- tests/test-kitchen-fin.mjs (server), tests/test-kitchen-fin-ui.mjs (the page, real api.js; `KF_SHOTS=<folder>` saves a
  picture). Khmer: docs/khmer-needed.md §161. sw.js SHELL v38.

## Call the coach: a voice call in the app (teams/48-call.js; api.js "Call the coach", Dec 2026, Uriah)
"Remove the copy to my AI thing for the 2027 plan … a literal conversation, voice and microphone, with its Claude agent … jump on a
call … what I need to do during the week … in Khmer or in English. Click a button, talk to you. But within the app."
- **"Copy for my AI" is gone** from Jobs & your plan (the card, its three chatbot links). `jpAiPrompt_` stays: it is what the coach
  is told (`coachContext_`).
- **The call** (`callOpen_(mode)`, drawn into `#callRoot` outside `#main` with no `render()`, `S.call`; dark in both themes):
  a ready screen (what it is, ខ្មែរ / English `[data-calllang]` — the same `gp-gv-lang` as Talk it through — `#callStart`, where
  the words go), then the live call: the circle (`#callOrb`, green listening, grey thinking, blue speaking — a tap cuts the coach
  short), the status (`#callState`), the last lines (`#callLog`), **Mute** (`#callMute`), **Hang up** (`#callEnd`), **I'm done
  talking** (`#callDone`, sends now), the clock. The microphone stays open (`getUserMedia` → a ScriptProcessor): `callFeed_` hears
  talking as loudness over the room's own noise (`CALL_VAD`), and about a second of quiet sends it (`callUtter_`: a 16 kHz WAV,
  `callWavB64_`). Each thing said goes `callHear` → `callHeard_` → `callTurn` → `callSpeak_` (`callSay`, played through the one
  `<audio>` the Start tap unlocked; the phone's own voice if ours fails) → listening again. A turn that fails says so and keeps
  listening; three in a row, or a goodbye (`end`), end the call.
- **Two calls**: `week` (☰ → **📞 Call the coach** `coachcall`, and "Call the coach instead" on Talk it through's sheet `#gvCall`) —
  hanging up offers **Make my tasks from this call** (`#callTasks` → `callToTasks_`: the transcript goes through Talk it through's
  own `voiceTasks` and review, so tasks are checked before they are added); `plan` (Jobs & your plan's coach card
  `[data-callgo="plan"]` with "Type instead", and "Talk out loud instead" on the coach's page) — the SAME conversation as the
  typed coach (`S.coach.msgs`, its plan and "Use this plan"; `#callToCoach`).
- **Server**: `callHear(user, pin, wavB64, lang)` — Azure Speech's short-audio door (km-KH / en-US; a minute at most; no words
  is `{ok, text:''}`); `callTurn(user, pin, {mode, lang, messages, context, year, greet})` — Claude on `ANTHROPIC_API_KEY`,
  `CALL_MODEL` (claude-sonnet-5-5 for speed; `GP_CALL_MODEL` changes it), told it is a live call (`CALL_SPOKEN`: one to three
  spoken sentences, no lists or emoji), JSON `{reply, end}` (+ `plan` in plan mode); the week's context is today's date and the
  person's open tasks, built on the server; the context is a cached system block; `callSay(user, pin, text, lang)` — Azure's
  Sreymom (Khmer) or Ava (English), MP3. `callTurn` answers in 17 s or says `slow`; the page then uses the background door for
  the rest of the call (`voice-background.js` kind `call` → `runCallJob`, read with `voiceResult`; `gp-call-bg` on the phone).
  Staff only (`gptAuth_`); `CALL_MAX.day` turns a person a day; nothing kept. The boot's `call` (`callOn_`: both keys set) →
  `S.callOn`; `callOk_()` also needs a microphone, and is false for guests, students, teams, the board and the preview.
- **Keys**: `ANTHROPIC_API_KEY` and `AZURE_SPEECH_KEY` / `AZURE_SPEECH_REGION` in Netlify (all set). `GP_SPEECH_STT_URL` /
  `GP_SPEECH_TTS_URL` are only for the tests' stand-in. What leaves the site: the recording and the coach's words (Microsoft),
  the conversation and its context (Anthropic) — the ready screen says so.
- tests/test-coach-call.mjs (server; the page with Chromium's made-up microphone; `CALL_SHOTS=<folder>` saves pictures).
  Khmer §224 (the spoken greetings in `callGreeting_` want a native speaker first). sw.js SHELL v56.
- **Hearing and the voice are Google's Gemini** (Dec 2026, Uriah: "We don't have Azure set up"): with `GP_GEMINI_KEY` set (it is, in Netlify),
  `callHear` → `callHearGem_` (asked for JSON `{speech, text}` — asked for plain words it invented some for silence; Khmer's spaces between
  words taken out) and `callSay` → `callSayGem_` (a WAV back; raw PCM gets a header, `pcmWav_`); Azure only without that key. `geminiGen_`
  tries each model in turn when one is gone (404), busy or over its limit: hearing `GEM_HEAR_MODELS` (gemini-3.5-flash-lite first;
  `GP_GEMINI_MODEL` goes in front), the voice `GEM_SAY_MODELS` (gemini-3.8-flash-lite-tts; `GP_GEMINI_TTS_MODEL`, voice `GP_GEMINI_VOICE`,
  Kore). Tasks' voice notes (`voiceHear_`) use the same door — its old default, gemini-2.5-flash, is closed to new keys. `callOn_` = the
  Anthropic key and either speech key. A refused speech key answers `bad_speech_key` ("The key for hearing and speaking isn't working"),
  never the coach's-key message. The ready screen names who hears (`{who}`: Google or Microsoft, from `S.voiceHear`).

## Admin → ➕ Add people: a name and a Gmail, and they're in (Dec 2026, Andrew: "make it easier for admin to add new people")
- **Admin → People → ➕ Add people** (`add`, second in `ADMIN_SUBS` — Accounts stays first, it is the person page's fallback;
  `adminAddHtml_` / `bindAdminAdd_` at the end of 05-admin-hr.js, state `S.addp`): the campus, and if wanted the department and
  ministry, for the whole group (`#addpCampus`, `#addpDept`, `#addpMin`); a row each — name and Gmail (`[data-addpname]`,
  `[data-addpemail]`, Enter moves on, ＋ Another person `#addpMore`, ✕ `[data-addprm]`) — or **📋 Paste a list** (`#addpPaste`,
  one person a line, the name and the Gmail split by a comma, a tab or spaces; `addpParse_`); **Add n people** (`#addpGo`).
- **Server** `adminAddStaff(user, pin, {campus, dept, ministry, people: [{name, email}]})` (admins only, `ADD_MAX` 50, one
  `mutateStaff_` write): each becomes an **active** account at once — no `awaiting`, `setupTodo` (the setup steps still ask the
  rest), `addedBy` {adminId, name, at}, a username from the Gmail (`usernameFromEmail_`, never clashing with staff or the board),
  and a random secret as its PIN (nobody can sign in with one). Skipped and said why: `no_name`, `bad_email`, `email_taken`
  (on any profile, however the Gmail is written — `emailKey_`; with `who`), `twice` (the same Gmail twice in one go).
- **Getting in**: their first **Continue with Google** with that Gmail finds the profile by its email (`staffLoginGoogle` →
  `staffByEmail_`) and links the Google account. After Add, `#addpDone` has a card per person with the message to send
  (`addpMsg_`: open the app's address, Continue with Google with that Gmail, answer a few questions) — Copy / Share / Telegram,
  Copy all — and **No Gmail? Make a sign-in link instead** (`[data-addplink]` → `adminSignInLink`; the message then carries the
  one-time `?signin=` link). What wasn't added stays in the boxes to fix (`#addpSkip` says why). "Send an invite link instead"
  (`#addpOr`) opens ✉️ Invite staff.
- tests/test-admin-add.mjs (server, the first Google sign-in included), tests/test-admin-add-ui.mjs. Khmer §191.

## Admin → 👁 User view (Dec 2026, Andrew: "in admin … a 'user view' … student, team, guest, staff, ministry leader, campus leadership, admin")
The app as each kind of person sees it — always on Look around's made-up campus, never as a real person, so nobody's private
check-ins, notes or numbers are opened (`uviewHtml_`, `#uvList`, `[data-uv]`, `UV_ROLES`, in 43-teamapp.js). Staff, Ministry
leader and Campus leadership sign in there as its made-up Dara (Cafe), Sophea (leads the Cafe) and Vuthy (Campus Director) —
`DEMO_AS` in api.js lets the preview sign in as those three; Guest is Look around itself; Student the made-up student
(`stuPreviewEnter_(true)`); Team a made-up team in the team's own view (`teamAppPreview_`, `S.tappPreview`: `run()` sends nothing).
The admin's own sign-in stays on the phone (`S.uview` keeps `gp-app-guest` unset), the bar says whose view it is (`#demoBar`,
`#uvBack`), and Back to Admin reloads onto this page (`gp-uv-back`, `gpResumeView_`). tests/test-admin-add-ui.mjs. Khmer §195.

## Admin → Invite staff: links that let new staff straight in (Nov 2026, Andrew)
"If I want to invite someone in the admin section … the invite link will be already pre-approved by the admin."
Admin → ✉️ Invite staff (`groups`, `adminInviteHtml_`): campus, and if wanted department and ministry; who it's for
(`[data-grpuses]` one person · up to 10 · up to 30); how long (`[data-grpdays]` 3 / 7 / 14 / 30 days); a note → **Make the
invite link** (`#grpMake` → `adminMakeInvite`, admins only) → `teams.html?reg=1&invite=<48 hex>` shown once (`#grpLink`,
Copy / Share). Kept only as a hash in the `invites` blob (`{id, hash, salt, campus, dept, ministry, note, uses, used:[{staffId,
name, at}], exp, off, by, byName, at}`, `INVITE_MAX_USES` 50, `INVITE_MAX_DAYS` 30); "Invite links" lists each with who used it
and Turn off (`[data-grpoff]` → `adminInviteOff`). The sign-up page takes the token out of the address (`gpInviteTake_`,
kept in sessionStorage `gp-invite` across Google's page-and-back), asks `inviteInfo` (public: where, who invited) and says
so (`#inviteOk`, or `#inviteGone` when used / ended / off — they can still sign up and wait). `staffRegister {invite}`
checks it again: the account is **active at once** (no `awaiting`, no admin push), in the invite's place,
`invitedBy {inviteId, adminId}`, and the use recorded; the setup steps follow. A link is a key — anyone who has it can
use it while it lasts. tests/test-groups-ui.mjs. Khmer §125.

## Admin → Arrivals & departures (the old invite, kept for old links)
- **Invite a new group:** pick campus, department and (optionally) ministry → one link,
  `teams.html?reg=1&campus=…&dept=…&ministry=…` (`gpInviteLink_`). It opens the
  sign-up form with those chosen and a "You're joining …" line (`gpInviteFromUrl_`,
  `S.regPrefill`). **It grants nothing**: everyone still picks their own username, PIN
  and email, and a Campus Leadership sign-up still waits for an admin. Values that
  aren't a real campus / department / ministry are dropped. Admins do not create
  accounts or choose anyone's PIN — deliberately not built.
- **Archive several people:** search (name, ministry, role), Select all shown, a
  confirm step, date and reason → `hrArchiveMany` (admin or HR, never yourself, up to
  200): the same `archived` record as HR's single archive, all in **one** write of the
  staff list so a group can't race itself; someone already archived is left as they
  were. Bringing back is still one at a time (`hrUnarchive`).

## Admin → App use (Nov 2026, Andrew: "data on our staff team who uses the app consistently")
- `lastSeen` also keeps each person's days (`days: {staffId: [dates]}`, the newest `SEEN_KEEP_DAYS` = 90, and
  `daysFrom`, when that history began) — `touchLastSeen_`, still once a day per phone through `markSeen`.
- **`adminAppUse(user, pin, campus)`** (admins only): the campus's active staff (no applicants, no archived),
  each with `d30` / `d7` / `last` and `days` (the dates in the last 30). A day of use = a day they opened the app,
  or a day they saved something — a habit tick (`dailyLogs`), their weekly goals (`goals`), a ministry's numbers
  (`entries.by`, `kpiDaily.staffId`; never `tool:` rows), a GP Task made or done (`by`/`created`, `doneBy`/`doneAt`) —
  by when it was saved, on Cambodia's clock; that goes back further than the opened-days history (Nov 2026, Andrew:
  "I used the app every day, why only 7?"). Never the weekly check-in (its rows are anonymous). **Only dates**, never
  what they did. A day also counts when the app comes back to the front (`visibilitychange` → `gpMarkSeen_`, once
  a day) — an iPhone Home Screen app can stay open for days without a boot.
- The page (`adminUseHtml_`, Admin card `use`): campus chips; four band tiles (`USE_BANDS`: Most days ≥15 · Some
  days 5–14 · A few times 1–4 · Not in 30 days; `[data-useband]` narrows the list); everyone by days used, each
  with 30 dots (`.useDots`), this week and the last day, a tap opens their account; a note while `daysFrom` is
  under 30 days old (`#adminUseNote`); Download (CSV) (`#adminUseCsv`). tests/test-app-use.mjs, test-app-use-ui.mjs.
  Khmer: docs/khmer-needed.md §104.
- **Time in the app** (Nov 2026, Andrew: "total hours spent on app"): counted on the phone (01-core.js, `gpUseTick_`
  every 15 s while on screen and touched / typed / scrolled in the last 2 minutes, `GP_USE_IDLE_MS`; a tick is at most
  30 s, so a sleeping phone adds nothing) into `gp-use-time` ({u, d:{date:secs} for 14 days, sent, dirty}); staff only
  (`gpUseOn_`: not guests, students, previews or the board). Sent as `markSeen(user, pin, {date: secs})` — with the
  once-a-day call, and when the app goes to the background at most every 20 minutes (`gpUseFlush_`, a sendBeacon).
  Totals, not additions: the server (`saveUseTime_`, its own blob `useTime` = {from, time:{staffId:{date:secs}}},
  `mutateKey_`, 90 days) keeps the larger, days in the last two weeks only, ≤20 h a day. `adminAppUse` adds `secs30` /
  `secs7` and `timeFrom`; the page shows ⏱ per person, the campus total and average (`#adminUseTime`), By days used /
  By time in the app (`[data-usesort]`), a note while counting is under 30 days old (`#adminUseTimeNote`), and two CSV
  columns in minutes. Only how long, never what. Khmer §105.
- **A person's page goes back where it came from** (`S.adminPersonFrom`, set by `[data-adminperson]`): App use,
  Mentors, Loose ends…, else Accounts.

## Admin → App use → What people use (teams/61-featureuse.js; api.js adminFeatureUse, Dec 2026, Uriah)
"What are the things people use the most?" — "put it in that section. Don't make it too disorganized." Admin → App use has two halves,
**Who uses it | What people use** (`useViewSegHtml_`, `[data-useview]`, `S.adminUseView`); What people use: one campus
at a time, Last 7 days | Last 30 days (`[data-fuwin]`), each part of the app (`USE_FEATURES`: opened the app, habits, weekly goals, the
weekly check-in, GP Tasks, ministry numbers, rocks, 1-on-1s held, books finished, Library highlights and notes, Bible reading plans,
verse-of-the-day comments, leave requests, Santa and snowflakes) with how many of the campus's active staff used it and how many times,
most used first (`#fuList`, `[data-furow]`), and a CSV. Worked out from what is already saved — nothing new is tracked; counts only, never
what anyone wrote; admins only. The check-in is a count of check-ins (its rows are anonymous). Learn Khmer and where someone is in a book
are kept on the phone and can't be counted (`#fuNote`). A new part of the app is added by an entry in `USE_FEATURES`, its events in
`adminFeatureUse` and its name in `FU_TX`. tests/test-feature-use.mjs. sw.js SHELL v72.

## The weekly health check-in is on Tuesdays (Nov 2026, Andrew: "every Tuesday during our staff meeting")
`CHECKIN_DOW` = 2 (02-goals-okrs.js, and api.js for the phone): on a Tuesday, while this week's check-in isn't in, it
slides down from the top (no longer: the slide-down is off since Dec 2026 — it is in the bell) (the slide-down reminder below — My Home's `#tueCheckin` card went, Andrew: "instead of a box
on My Home"); its "Answer it" (`data-gohealth="open"`) opens this week's form —
every `[data-gohealth]` handler takes `open`; the bell's nudge starts on Tuesday (it was Friday), worded for the
staff meeting on the day itself; the Health tab says when it's done (`#checkinTueHint`); the daily phone reminder
adds `weeklyTue` on Tuesday and `weekly` the rest of the week (`checkedIn` by survey token — nobody else learns
who). Any day still works for answering. Same day for both campuses.

## Admin → Loose ends
*(Nov 2026: the objectives line is now "Q{q} rocks nobody has updated in 30 days" — `adminLooseEnds.rocks`, this quarter's rocks that aren't done.)*
One page of the small gaps that quietly make the base's totals wrong, one campus at
a time (`adminLooseHtml_`), each row a tap away from the person (Admin → person) or
the ministry (My Ministry): ministries with nobody set to enter numbers or someone
no longer active; no numbers for three weeks or more; not opened the app in 30 days;
no department or ministry; no mentor; this quarter's objectives nobody has edited in
30 days (not ones a ministry's numbers feed — `metricKey` — which move by
themselves). Long lists show five and fold the rest.
- **The page builds it** from `adminLooseEnds` (admin only: last week with numbers per
  ministry this year, numbers people, last-seen dates, this quarter's objectives) and
  taxonomy.js's structure, which the server has no copy of.
- **Last seen is the date only** (`lastSeen` blob: `{started, seen:{id:date}}`),
  written by `markSeen` — the page calls it at most once a day per phone after a good
  boot. **The boot itself still writes nothing** (test-boot.mjs). "Not opened in 30
  days" lists nobody until 30 days after `started`; it says when it fills in.

## Opening with no connection (public/sw.js and the boot copy)
- **Pull to refresh also brings in a new version** (Oct 2026, Uriah). Data refreshed but
  the page didn't — an iPhone home-screen app can stay in memory for days on old code.
  The page notes its version at start (`gpVerBase`: ETags of teams.html, km.js and
  library.js by `HEAD …?ver=`, which the worker never touches); `gpPullRefresh_` checks
  again (3.5s cap) and, if anything changed, `gpReloadForUpdate_` reloads with `?fresh=`
  — sw.js then waits up to 15s for the network instead of 4 — back to the same tab
  (`gp-resume` in sessionStorage, `gpResumeView_`), and the address is cleaned. When the
  worker serves a page from its kept copy it leaves `served-from-cache` in the
  `gp-meta` cache; that page's first pull that reaches the server reloads. No ETag or no
  network → no reload, the data still refreshes. tests/test-pull-update-ui.mjs.
- **The files a page loads are named by version, and kept** (Nov 2026, Uriah: "when the app
  loads, it's getting a little slow"). At deploy, netlify.toml's build command runs
  `scripts/stamp-assets.mjs`: in the deployed teams.html every `<script src>`, the
  stylesheet and every `fonts/….woff2` (preload links and @font-face alike — one name each,
  or a font loads twice) becomes `file?v=<first 12 hex of the sha256 of its contents>`. The
  repository's teams.html stays plain (don't commit a stamped one; the script won't stamp
  twice). sw.js's `versioned_` keeps a `?v=` file in its own cache, `gp-files` (a SHELL
  bump leaves it), the first time it is asked for, then serves it with no network at all;
  keeping a new version of a file drops its older ones; offline with no copy of that
  version, any copy of the file will do. So an open waits on the network for the page
  alone, and a release costs each phone only the files that changed. Nothing can be stale
  — the version is the content, and the page that names it is still network first. The
  script never fails a deploy: on any error teams.html is left as it was (the old, slower
  way). tests/test-load-fast-ui.mjs. Files loaded later by code (library.js, khmer-vocab.js
  …) are not stamped and stay network first.
- **sw.js is network first for everything else.** A push to main is live at once, and a
  phone running yesterday's page against today's server is worse than a slow load. Pages
  and unversioned scripts come from the network; the kept copy is used only when the network
  fails or takes over 4 seconds (`NET_WAIT_MS`), and a late network answer still
  refreshes the copy. Only same-origin GETs: the API (a POST), `/.netlify/` and Google
  Fonts are never touched. Bump `SHELL` when `PRECACHE` changes — and add any new
  `<script src>` teams.html loads to `PRECACHE`.
- **A release costs a phone only what changed** (Dec 2026: nearly every release bumps SHELL, and each phone then fetched all
  of PRECACHE again, ~3.3 MB compressed; a one-phrase, one-style release is now ~3 files, ~200 KB before compression). Three
  parts, all done at deploy by `stampSite` (scripts/stamp-assets.mjs), nothing of it in the repository:
  - `swStamp` fills sw.js's `GP_VERS` ({file: version}) and `GP_SPLIT`; install then fetches into `gp-files` only the versions it
    doesn't have (`cache:'no-cache'`, so a copy the page has just fetched is reused) and `oldFiles_` on activate drops outdated
    versions and parts that are gone. Empty (the repository, or a failed step) → install fetches everything, as before.
  - `splitKm`: km.js goes out as `km-p-<hash>.js` parts of the drafts plus `km-core.js` (the reviewed ones and the rest);
    `splitCss`: teams.css as `teams/css-<hash>.css`, cut only between whole rules. Cuts depend on the text itself (`cutParts`),
    so a phrase or rule added in the middle changes one part, not all after it. Both check the parts add up to the original and
    refuse otherwise — the file then goes out whole.
  - km.js must keep `var PENDING_KM = {` and `var REVIEWED_KM = ` each at the start of a line, in that order; teams.css's braces
    must balance. tests/test-load-fast-ui.mjs plays two releases on a phone browser and counts what is sent.
- **The data is the page's last getMyBoot,** kept in localStorage as `gp-boot-cache`
  (`{user, at, d}`; skipped over 3 MB). With no connection — or a server that answers
  but not with a page — a remembered session boots from it (`gpBootFromCache_`) with
  `S.offlineSince` set, and every screen gets the "No connection — this is your page
  as it was on …" line. Back online (`online`, or the app coming back to the front) it
  boots again by itself. Another user's copy is never used; logging out or a refused
  PIN deletes it. It is what that phone was already showing, behind the PIN it
  already remembers.
- **Ministry numbers queue offline now,** beside goals and the health check-in
  (`gpSaveMinistry_`): the week's, month's and quarter's boxes and an overseer's card.
  Queue key `min:<dept>|<ministry>|<week>`; a second save to the same key **merges by
  metric** (newer box wins) instead of replacing. Shown at once (`gpMinistryOverlay_`)
  and re-applied over a fresh boot until sent. The daily count path (`saveMyKpiDay`)
  does not queue: its numbers add up, and replaying one twice would double it.
- **Who came to a practice, and a room's check, save with no signal** (Dec 2026). `gpQueuePut_(key, fn, args, keep)`: with `keep`,
  one the server turns away is not dropped but stays marked `bad` with the reason, and its page shows it (every other queued save is
  still dropped when refused). `gpQueueMine_(prefix)` lists mine; `gpQueueRemove_(key, ts)` leaves a newer one put in its place while
  the old was being sent; `GP_ON_SIGNAL` functions run with every flush — on `online`, on coming back to the app, and once a minute
  while it is in front (a bad signal still says "online").
  - **Sports** (key `spr:<campus>|<team>|<date>`, a game `…|g|<id>`): `#sprWait` lists what waits, opened again as typed
    (`[data-spr="wOpen|n"]`). The phone keeps the teams and players' NAMES only (`sprKeep_`, gp-keep, 45 days, dropped at log-out) so
    Who came? opens cold; the other tabs say they need a signal. `sprSave 'sess'` takes `was` = {came, guests, salv, note} as the
    form was opened: two coaches' lists are **joined** (names the other added stay, ones I took off go), and the same form sent twice
    changes nothing.
  - **Technical's rooms** (key `room:<campus>|<roomId>`): the page's last answer is kept (`tcKeep_`), `tcRooms_` lays what waits over
    it, so the wall and the next room carry on. `roomCheck` takes `when` (only when sent late): it counts for that day, and a room
    checked since answers `newer` — theirs stays and `#tcNoSig` says so.
- **The copy draws first on every open,** not only offline. With a remembered session
  and a copy for that user, `boot()` applies it at once with `S.bootStale` (a thin
  "Updating…" bar) and the fresh boot replaces it (`gpBootFresh_`). If that changes My Home's card's
  height (a GP Tasks line, a chore, goals the copy didn't have), the card eases to its new
  size (`gpEaseHeight_`; a redraw mid-way — the held calls answering — carries on from where
  it had got to, `gpEaseResume_` from render) instead of jumping. The "is there a new
  version" HEADs (`gpVerInit_`) wait until the fresh boot has landed (or 6s), so they don't
  queue beside it on a slow connection. The first screen rises into place as the splash
  fades off it (`#main.gpEnter`, opacity and a small lift — no size change). While stale,
  **`run()` holds every call but `getMyBoot`** (`_gpHeld`) and sends them in order once
  the fresh boot lands — so nothing is saved against the copy — or, if the boot fails,
  releases them into the offline handling; a refused PIN drops them unsent.
- **Server side, each request reads each blob once** (`readJSON` keeps the store's raw
  text per request; each reader parses its own copy), and `getMyBoot` starts every read
  it needs at once (`prefetch_`, `BOOT_KEYS`). A boot went from 66 blob reads (staff ×19,
  loginThrottle ×24) to 18. Add a key a boot reads to `BOOT_KEYS`.
- **Not under a test browser** unless `localStorage['gp-sw-test']` is set
  (`navigator.webdriver`): a worker serving cached files would change what every other
  browser test tests. tests/test-offline-open-ui.mjs sets it.

## Nightly backup (netlify/functions/backup.js)
A scheduled function, `0 20 * * *` (03:00 Phnom Penh), copies every key in `gp-data`
into a second store, `gp-backups`, and keeps 30 nights. Before it there was no other
copy of anything.
- **Stored once, listed nightly.** `obj/<sha256>` holds a value's bytes the first
  time that exact content is seen; `day/YYYY-MM-DD` lists every key and its hash that
  night. Unchanged keys and uploaded documents cost nothing extra per night. Pruning
  drops lists past the newest 30, then every object no kept list points to.
- **Never trust `list({ prefix })`.** @netlify/blobs' own server answers a slashed
  prefix with nothing, and a backup that thinks it has no nights deletes every object
  it holds. `listAll_` lists the whole store and filters in code;
  tests/test-backup-real.mjs runs the real library to keep that true (the fake in
  test-backup.mjs answers a prefix with nothing too, on purpose).
- **The app reads only `status`** — time, item count, nights kept, last error —
  through the boot, for admins only (`backupStatus_`): Admin home's "Last backup"
  line, and a bell warning (`backupLate_`) when the last good run is over 36 hours
  old or a run failed after it. Nothing in the app can read, download or restore a
  backup: it holds PIN hashes and the anonymous health answers. Keep it that way.
- **Restoring** is `scripts/restore-backup.mjs` (`list` / `show <day>` /
  `restore <day> <keys…|--all> [--yes]`), run by hand with `NETLIFY_AUTH_TOKEN` and
  `NETLIFY_SITE_ID` in the environment — never commit either. Without `--yes` it is a
  dry run; with it, it first snapshots now as `day/<today>~before-restore` (so the
  restore can be undone), writes only keys that differ, and never deletes a key the
  night lacked. A snapshot does not change "Last backup".
- **Same Netlify account.** This protects against bad writes, bugs and hand-edits —
  not against losing the Netlify site or account. An off-site copy would need
  credentials somewhere else; not set up.
- A scheduled function cannot be called by URL on the live site; Netlify's function
  page has "Run now". Scheduled functions get 30 seconds — `status.ms` says how long
  a night took; watch it if the store grows a lot.

## Deploy rules — do not break
- **CI gates pull requests.** `.github/workflows/tests.yml` runs the suite as two
  checks — `server tests` (seconds, no install) and `browser tests` (Playwright +
  Chromium) — on every PR and every push to `main`. Both are the ones to require in
  branch protection. A green CI is not permission to skip running the suite locally:
  a merge here is a production deploy. The browser job has a 90-minute limit (Dec 2026: main ran ~59 minutes and a PR was cut off at 60; Oct 2026:
  the suite passed 25 minutes and every run was cut off as "cancelled" — raise the limit
  again before the suite reaches it, a cancelled job is not a failed test).
- **Netlify:** push to `main` → auto-deploy (GitHub integration on the `transcendent-crostata-c9b7f4`
  project, live at impact.gonpreah.org, on the gonpreah team). `netlify.toml` sets `publish = "public"`
  and `functions = "netlify/functions"`. Nothing else to run by hand.
- **The repo lives in the gonpreah organisation** (`gonpreah/YWAM-gp-impact`, moved from
  `uriahlyford` in Oct 2026; GitHub redirects the old address). Start Claude sessions on that one.
- **Leadership gate:** `isLeader_` in `api.js` checks the caller's code against
  `process.env.GP_LEADER_CODE` and fails closed — no hardcoded fallback, since this
  repo is public and a literal in source would be a permanently known password. Gates
  reads of `SENSITIVE` metrics. If the env var is ever missing, leader access is off for
  everyone until it's restored.
- **Admin gate is a second, separate secret.** `isAdmin` (account approval/deactivation/
  PIN reset/fixing a wrong campus-dept, the Admin screen in `teams.html`) is deliberately
  not gated by the leader code above — Uriah asked for the two kept apart, since the
  dashboard is due for its own rework later and admin access shouldn't be tangled up in
  that. `grantAdmin` checks `process.env.GP_ADMIN_CODE` instead (`isAdminCode_` in
  `api.js`), same fail-closed shape. A Campus Leadership account spends it on itself once
  (Profile & settings → Admin access) or an existing admin spends it on someone else
  (the Admin screen) — `grantAdmin` only ever promotes a Campus Leadership account.
- *(Nov 2026: no screen writes objectives any more — rocks replaced them, and `canWriteRock_` carries the same campus-and-department-from-the-record rule. `saveObjective` / `deleteObjective` and this rule stay for anything old.)*
- **OKR writes have two doors** (`okrWriter_`): the leader code writes any objective, and
  a signed-in staff member (username + PIN) writes **their own campus and department
  only**. Two things make that a real boundary rather than a hopeful one — the campus and
  department are taken from the **staff record**, never from the payload, so a crafted
  request cannot claim another department; and an existing objective is only writable if it
  already belongs to that campus and department, so an id cannot be used to hijack another
  team's. 13 checks in the test suite cover it against the real handler.
  **Consequence to know:** this is department-level, so any staff member in a department
  can edit or delete that department's objectives — there is no per-person ownership,
  because the OKR record has no owner field. Narrowing it (to department leaders only, or
  per-ministry objectives) means adding a field to the record and to the dashboard's form.
- **One-time migration handler removed.** The Google-Sheet-to-Blobs migration used a
  secret-gated `adminSeed` handler in `api.js`; it's been deleted now that the migration
  is done. Never commit real staff/survey data (PIN hashes, photos, health-survey
  answers) to this repo — if a future migration needs it again, write a throwaway
  handler, use it once, and delete it.

## My Home's card stays one size while it loads (Oct 2026)
Uriah, twice: "the card on My Home is smaller and then gets big". Four causes, each fixed
and held by tests/test-hero-steady-ui.mjs:
- the base figures at its foot used to arrive with the boot — the strip is drawn from the
  start with a dash for each (`homeBaseHtml_`); a figure only counts up when it changes;
- this week's chore / cooking line (`schedHomeHtml_`) came from a second request after the
  card was drawn — **the boot carries `schedules`** (getMySchedules' answer, this week) and
  `applyBoot` adopts it when its week is this phone's `dutyWeekOf()`; so the kept copy has
  it too. Only without it does bindSched_ still ask;
- just signed in, the card was drawn before the boot landed — `afterLogin` keeps the
  "Impact Loading" coin up until it does (at most 3 s, then draws as before);
- the fonts came from Google Fonts after the first paint and Koulen grew every heading —
  **the fonts are the app's own**: `public/fonts/` (Koulen and Kantumruy Pro, Google's
  subsets, SIL OFL), `@font-face` with their unicode-ranges in teams.html's head,
  `font-display:block`, the Latin faces (and, for a Khmer reader, the Khmer body face)
  preloaded, all five in sw.js's PRECACHE. help.html and the portal still use Google Fonts.

## 360 reviews (☰ → 360 reviews, Oct 2026)
Uriah: "an anonymous 360 peer review option that we can send to a group of our peers or
leadership team and then store the results and create an action plan that comes from it
with quarterly reviews on progress." teams/10-review360.js; api.js "360 reviews" (`p360*`).
- **A staff member reviews themselves**: picks at least `P360_MIN_N` (3) people — anyone on
  staff on either campus, or an Advisory Board member with their own board login (board mode
  has the view to answer; BOARD_VIEWS) — with quick picks (their campus's leadership team,
  YWAM GP's, the board, their department, their mentor), a title, until when, a note. They
  answer the same questions about themselves (`self`). Nine areas, 1 rarely – 5 always or
  "don't know" (`P360_QS`: faith, vision, care, comms, team, reliable, humble, decide,
  culture), and keep / start / stop / anything else in words.
- **Anonymous by construction** (the server's, tests/test-p360.mjs): an answer is stored with
  no id and no time, spliced in at a random place; who has answered is a separate sorted
  `done` list (and `declined`), used only to stop a second answer and never sent to anyone —
  the person sees "4 of 6 answered". **Results only once closed** (by the person, or past
  its date — live results would let a change be matched to whoever just answered) **and from
  3+ answers**; an area rated by fewer than 3 shows no average; comments are shuffled per
  question on every read, so one person's answers can't be read across. Nobody in the app,
  an admin included, can see who said what. Honest limit: someone with direct access to the
  database and its nightly backups could compare snapshots in time — keep that access tight.
- **Results** (`p3ResultsHtml_`): each area, others' average (bar, `--vizIn`) against your
  own (mark, `--vizOut`), a table twin; strengths and to-grow-in (top / bottom 3); where you
  see yourself differently (|self − others| ≥ 1); the comments.
- **Action plan and quarterly reviews**: actions { area, what, measure (how I'll know), by
  (YYYY-Qn) } (`p360SavePlan`, ≤12), each suggested from a growth area; every quarter a
  review of every action — not started / on track / stuck / done, a note — and a reflection
  (`p360Review`, `plan.reviews['YYYY-Qn']`). My Home's tile (`p3TileHtml_`, boot `p360` from
  `p360Glance_`) says when feedback is waiting or a plan's review is due; the daily reminder
  carries both (`p360ask`, and on Mondays `p360plan`).
- **Sharing**: the person picks who else sees the results, their own answers and the plan
  (`p360Share`, ≤10; their mentor first) — read-only, never who was asked. They can delete it.
- **Asking more people, also after it has closed** (Nov 2026, Uriah: "send it to more people to get input even after
  it's been closed"): **＋ Ask more people** (`#p3More`, `p3MoreBtnHtml_`) on the person's own review, open or closed →
  the picker without the people already asked (`p3MoreHtml_`, `S.p3Draft.more`, `#p3MoreSend`) → `p360AskMore(id,
  {reviewers, due})`. An open review just gets the extra people. A closed one opens again (`gathering`, `#p3Gather`)
  with **the results exactly as they were**: once results have been seen, new answers go to `r.more.answers` (who was
  added: `r.more.ids`) and count only — all together — when it is closed again with at least `P360_MIN_N` of them
  (`p360Answers_`); fewer stay waiting (`held`, `#p3Held`, "2 new answers are waiting"), and asking again keeps them.
  So that round needs at least three new people (`moreNeed`, `too_few` + `need`); a review closed with too few answers
  to show anything wants just one more and opens plainly. Why: the person could otherwise compare the results before
  and after and read off what one new person said. Don't pour a later round straight into `r.answers`. Thirty people a
  review at most (`moreRoom`). Khmer: docs/khmer-needed.md §132.
- Store: `p360` (one list), written with `mutateKey_` (mutateStaff_'s write-and-check, for
  any key) so two answers at once can't lose one.
- Tests: tests/test-p360.mjs (the server, anonymity), test-p360-ui.mjs (the whole journey).

## Performance improvement plans (teams/33-pip.js, Nov 2026, Uriah)
"When people we're mentoring are having an issue, we can put them on a PIP where we don't see improvement, and then they can
kind of evaluate that improvement, and … understand that if they don't improve, that then they have to go home."
- **Where**: Mentorship → a mentee's page has a **📋 Performance improvement plan** card (`pipMenteeCardHtml_`, `#pipMentee`):
  a kind line and **Start a plan for {name}** (`#pipStartMentee`), or the open plan with Open. The Mentorship page leads with
  **📋 Your improvement plan** for the person on one (`pipMineTopHtml_`, `#pipMineTop`) and lists **Improvement plans you
  lead** (`pipLeadListHtml_`, `#pipLead`, closed ones folded); HR, admins and Campus Leadership also get "Start a plan for
  someone on staff" there (the people picker, key `pip`, `pipStartable_`). A plan is its own page, `S.view='pip'`
  (`pipPageHtml_`, `?view=pip&pip=<id>`, `[data-gopip]`): the person, status, start → end, days left, the rhythm; what isn't
  working; each goal with how we'll know, the help we'll give, the leader's last rating and the person's own side by side;
  the consequence in an amber box (`#pipConseq`: "If these goals are not met by {date}, your time on staff at YWAM GP will
  end and you will go home…" unless the leader wrote their own); read and understood (`#pipAck`); check-ins newest first.
  Leaders: Edit (`pipFormHtml_`, typing kept in `S.pipForm`: concern, 1–6 goals, 30 / 60 / 90 days or an end date, every
  week / two weeks, the consequence), Share, Delete the draft, Add a check-in (`#pipCkForm`: Met / Making progress / Not yet
  per goal, notes), and Close or extend (`[data-pipclose]`: ✅ improved, ⏳ extend to a later end, 🏠 not improved — they
  go home, through gpAsk_). The person: **I've read and understand** (`#pipAckBtn`, a comment) and their own rating per goal
  (`[data-pipself]`, `[data-pipselfsave]`). The bell (`pipNotifItems_`): unread, or a rating of their own due once a rhythm
  has passed.
- **Who sees what** (api.js `pipLeads_` / `pipCanStart_`): the person — only once shared, never a draft; its maker; the
  person's CURRENT approved mentor (a pending one nothing); **Campus Leadership on the person's own campus** — the Campus
  Directors and the director of the person's department (`pipClOf_`; not another department's director, not another campus;
  Uriah, Nov 2026); anyone with HR, and admins. Leaders start one only for active staff (never an applicant or someone
  archived) — a mentor only for their own mentees — and there is one open plan (draft / active / extended) per person.
  Nothing of it is on the roster, a profile, the board or anyone else's boot.
- **Store**: `pips` (one list, `mutateKey_`): {id, staffId, campus, by, start, end, every, concern, goals [{id, text, measure,
  support}], consequence, status draft | active | improved | extended | ended, shared, ack {at, note}, self {goalId: {rating,
  note, at}}, checkins [{id, date, by, ratings, notes, selfSnapshot}], extensions [{at, by, from, to, note}], outcome, at, updated}.
- **Handlers**: `pipList`, `pipSave` (create a draft / edit while open), `pipShare` (draft → active, push `pipShared`), `pipAck`
  and `pipSelf` (the person only, while active / extended; `pipSelf` pushes the maker), `pipCheckin` (leaders; not in the future;
  keeps the person's ratings as they were), `pipClose` (leaders; extended needs a later end and stays open; ended pushes the
  person and every HR person and admin on that campus, `pipEnded`), `pipDelete` (a draft only). Every write answers with the
  whole list. The boot carries a glance only (`pips`: my own open plan {id, status, acked, end, nextCheck, selfDue}, and how
  many I lead — no names; `pips` is in BOOT_KEYS); the list loads when Mentorship or a plan opens and the glance says there is
  something (`pipNeedLoad_`), so an ordinary open is still one call.
- tests/test-pip.mjs (server), tests/test-pip-ui.mjs. Khmer: docs/khmer-needed.md §165. sw.js SHELL v39.

## Jobs and the year's plan (teams/39-jobs.js, public/jobs.js, Dec 2026, Uriah)
"Every staff to look at all of the jobs available and to pick … their first, their second … for each quarter … whatever
they pick, they need to do it joyfully … if there's nothing for them to do, they either have to pioneer some ministry …
or go find another YWAM base … with EOS: do I get it, do I want it, do I have the capacity … and a function where
Myers-Briggs, Strengths and APEST tell us what staff are suited for which roles."
- **The job descriptions** are `public/jobs.js` (`GP_JOBS`, `gpJob(key)`), from Uriah's Google Doc "GonPreah Org Structure,
  Job Descriptions and EOS System" (30 Nov 2026): the two Campus Directors (`Campus Leadership|Campus Director#international`
  / `#national`), the four department directors (`Campus Leadership|<dept>`) and the ministry leaders, keyed 'Dept|Ministry'
  as taxonomy.js names them; `GP_JOB_SHARED` (campus / director / leader — what every one of that kind carries) and
  `GP_JOB_FIT_NOTE`. Each role's `fit` is the doc's "Ideal role profiles" row: `gifts` (APEST a/p/e/s/t), `mbti` letters
  and three GP Strengths ids (the doc's strength words were placeholders "to be swapped for GP strengths test categories").
  A ministry the doc doesn't describe (Worship, Intercession, Community Night, HR, Admin, the community schools, DBS / SMS /
  BCS / SOMD) is `draft: true`, written for the app, and the page says so. The doc's "Local Outreach Leader" has no ministry
  in the taxonomy and is left out. Every line is {en, km}; the Khmer is a draft (docs/khmer-needed.md §187). Loaded
  `data-optional`; the page reaches it only through `jpJob_` / `jpFitNote_`.
- **The page** (`S.view='jobs'`, `jobsHtml_`, ☰ → **Jobs & your plan**, a tile on Tests, `?view=jobs&tab=`): tabs (`S.jp.tab`)
  plan · jobs, and for `jpLeadsC_()` (the boot's `jobPlan.leads`) all · fit.
  - **My plan** (`jpPlanHtml_`, steps `S.jp.step` 0–5, `[data-jpstep]`): Start (`#jpIntro`: why, Colossians 3:23, the five
    rules `#jpRules` — a staff member without a job, or hiding from leadership, is asked to leave; half-hearted work may mean
    an improvement plan — EOS's three questions, and **Roles that fit how God made you** `#jpBest`); Q1–Q4 (`jpQuarterHtml_`:
    `#jpA` / `#jpB` from `jpSeats_(campus)` — every taxonomy ministry, the director seats, the two Campus Director seats —
    plus `JP_SPECIAL_C` pioneer / student / home assignment / another YWAM base with a note `#jpNote`; the three questions
    `[data-jpgwc="get|want|cap … |yes|unsure|no"]` for a ministry picked first, a No / Not sure → `#jpTalk`; the job
    description folded; `#jpSame`); Commit (`#jpSum`, `#jpWhy`, `#jpYes`, `#jpName`, `#jpSubmit`). Each Next saves a draft.
    Handed in: `#jpDone` with Change my plan (`#jpEdit`).
  - **Job descriptions** (`jpJobsHtml_`, `[data-jpjob]`, `#jpJob`): by department, each with its fit for me; a leader also
    gets **Who fits this best** (`#jpWhoFits`).
  - **Everyone's plans** (`jpAllHtml_`, `jobPlansAll`): tiles (handed in of N, started, not started), Not handed in
    (`#jpNotIn`), a quarter at a time (`[data-jpallq]`): each job's 1st / 2nd picks with names (`[data-jpalljob]`), Nobody's
    first choice (`#jpUnpicked`), the specials with their notes (`[data-jpspecial]`), **Worth a conversation** (`#jpFlags`:
    a No / Not sure on a first choice), CSV (`#jpCsv`). Admins pick the campus (`[data-jpcampus]`).
  - **Who fits where** (`jpFitHtml_`, `[data-jpfitmode]` person | role): each person's top three roles / each role's top
    four people, and who has shared no tests (`#jpNoTests`).
- **The fit** (`jpFit_(person, key)`, on the page — nothing stored): GP Strengths 50% (the role's three in their Top 5),
  fivefold 30% (the role's gift as their first 1, second 0.7, third 0.3), working style 20% (the role's letters in their
  type); only the tests a person has count, re-weighted. ≥70% Strong, ≥45% Good, else Possible. A person's own results come
  from their profile; a teammate's only from the roster's shared ones (type, Top 5, top two gifts) — so someone who hides
  their results isn't scored. Always shown as a guide, never the answer (`GP_JOB_FIT_NOTE`).
- **Server** (api.js "The year's plan"): blob `jobPlans` (in BOOT_KEYS) = [{staffId, campus, year, q:{'1'..'4': {a, b, note,
  gwc:{get, want, cap}}}, why, submitted:{at, name}|null, at, updated}]. `jpYear_()` = next year from October. `jobPlanGet`,
  `jobPlanSave(user, pin, year, plan, submit, commit)` (`jpClean_`: picks only 'Dept|Ministry[#seat]' or JP_SPECIAL, a 2nd
  equal to the 1st dropped; submit needs every quarter (`need_pick` + q), the three answers for a ministry first (`need_gwc`),
  what to pioneer (`need_note`), the commitment ticked with a name (`need_commit`); handing in again replaces it),
  `jobPlansAll(user, pin, campus, year)` (`jpLeads_` = Campus Leadership or HR / admins; only an admin may pass the other
  campus; `people` = the campus's active, unarchived staff). The boot's `jobPlan` {year, started, submitted, leads}; the
  bell (`jpNotifItems_`, `[data-gojobs]`, `bellOnly`: never the slide-down — fewer pop-ups) asks November to February until
  it is in. Staff only (not students: ☰ shows it to staff). Nothing on the roster or a profile.
- **Time off, a school or away, any quarter** (Dec 2026, Uriah: "any quarter where we want to take personal time off, or do a school,
  or be outside the base, or go serve at another base"): `JP_SPECIAL_C` adds `x:timeoff` (🌴 Personal time off; `x:home` now reads
  "Away from the base (home assignment, outreach, travel)"); the four away choices (`JP_AWAY_C`) are buttons above each quarter's
  lists (`#jpAway`, `[data-jpaway]`, a tap again clears) and the first group in both lists; Pioneer stays under "Something else".
  Time off says to ask with a Leave Request nearer the time (`#jpAwayLeave`). The server's `JP_SPECIAL` has `x:timeoff`. Khmer §205.
- **Our other campus, and why** (Dec 2026, Uriah: "take a quarter off … not there for the quarter … and then why, like doing a school outside or serving in another campus"): a fifth away choice, 🔁 **Serve at our other campus** (`x:campus`, in `JP_SPECIAL` / `JP_SPECIAL_C` / `JP_AWAY_C`), and each away choice's note asks why (`jpNoteLabel_`). **The life game's quarter cards offer the same** (`lgAwayHtml_` / `bindLgAway_` in 54-lifegame.js, `[data-lgawayq]`, `[data-lgaway="q|x:…"]`, `#lgAN_<q>`): a pick is the year's plan's first choice for that quarter and the why its note, saved to the plan as a draft (`lgJpSoon_` → `jobPlanSave`, not handed in). Khmer §260.
- **🤖 Copy for my AI** (Dec 2026, Uriah: "copy all of their test results and all of the job descriptions to an AI chatbot … Gemini or
  Claude or ChatGPT … what job would they be best for … how they could grow"): a card on My plan and on Job descriptions
  (`jpAiCardHtml_`, `#jpAi_plan` / `#jpAi_jobs`, `[data-jpai]`, links `[data-jpaisite]`). `jpAiPrompt_()` makes one English text on
  the phone: instructions for a career and calling coach (best fits and why, other roles good or hard, ask questions, how to grow,
  the three EOS questions, leadership decides), the person's own type with its bars, GP Strengths top 10, all five gifts, Energy
  at work, the tests not taken, the app's own best five, then every job on their campus (shared duties, purpose, responsibilities,
  measures, ideal fit) and the other options; in Khmer it asks the AI to answer in Khmer. Only their own results — never the season,
  never a teammate's; nothing is sent anywhere (copied with `gpCopyText_`). Khmer §204.
- tests/test-job-plan.mjs (server), tests/test-job-plan-ui.mjs. Khmer §188. sw.js SHELL v47.

## The coach on Jobs & your plan (teams/45-coach.js; api.js "The coach", Dec 2026, Uriah)
"Boom, talk to the coach, and the coach would be like, 'Hey, what are you doing in 2027? … I see your strength finders are these …
what about these jobs? … I'll put together a plan and send it to the leadership for you.'" — "I don't want to have them log into some
Claude … use this API for the app anytime we build interfaces with APIs or like having a Claude coach."
- **The base's own key**: `ANTHROPIC_API_KEY` in Netlify (the team account's key — set there, never in the repo or a chat); the same
  key GP Tasks' talk uses. Nobody signs in to Claude. Off (and no button) when it isn't set (`S.voiceOn`, the boot's `voice`).
- **The page** (`S.view='coach'`, `?view=coach`, `coachHtml_` / `bindCoach_`): **💬 Talk to the coach** on Jobs & your plan's intro
  and the job list (`coachBtnHtml_`, `#coachGo_plan` / `#coachGo_jobs`, `[data-coachgo]`). A chat (`#coachChat`, `.coMsg.ai` /
  `.coMsg.me`), the box (`#coachIn`, Enter sends, `#coachSend`), a line on privacy; the conversation lives on the phone for the visit
  (sessionStorage `gp-coach:<id>`); **Start again** (`#coachReset`). Once the coach and the person agree a plan for all four quarters it
  shows it (`#coachPlan`) with **Use this plan** (`#coachUse` → `coachUse_`: only picks the app knows, into the person's own draft
  through `jobPlanSave` with submit false, then their plan's last step) — **handing it in to leadership stays the person's own tap**,
  with the commitment, as ever.
- **What the coach is told** (`coachContext_`): the text "Copy for my AI" copies (`jpAiPrompt_`: their own results and every job), the
  picks it may suggest as `<picks>` (every seat's key and `JP_SPECIAL_C`), and their plan so far. Their first name and the year are in the
  system prompt (`coachSystem_`: warm, short, one question at a time, the three questions, the tests are a guide, Colossians 3:23,
  reply in Khmer when the app is in Khmer).
- **Server**: `coachTurn(user, pin, {messages, context, year, lang})` (staff only, `gptAuth_`): the conversation tidied (`coachMsgs_`: ≤40
  turns, ≤4000 each, starts with the person, two of theirs in a row joined), `COACH_MAX.day` (80) a person a day (`voiceUse.c`), one
  Claude call (`coachAsk_`: `claude-opus-5-5`, effort low, JSON schema `COACH_SCHEMA` {reply, plan {ready, why, quarters}}, the refusal
  fallback) → `{reply, plan}` (`coachPlan_`: ready only with all four quarters). Run in the background (voice-background.js, kind
  `coach` → `runCoachJob`, the answer in `voiceJob:<id>`), read with `voiceResult` every two seconds (`COACH_POLL_MS`); where the
  background door answers anything but 2xx the page asks `coachTurn` directly. Nothing of the conversation is kept once read.
- tests/test-coach.mjs (server and page, a stand-in for Claude). Khmer §212. sw.js SHELL v53.

## The life game — phase 1 of the game overhaul (teams/54-lifegame.js; api.js "The life game", Dec 2026, Uriah)
"Turn it a bit more into a life plan … everyone clear on what they would do if they were outside of YWAM … game of life, pick your 2
or 3 games … a retro gamey vibe … a character from their personality tests … a 10-year vision … voice it in … quarter by quarter."
- **Where**: Jobs & your plan → first tab **🎮 My life game** (`S.jp.tab='game'`, `?view=jobs&tab=game`, `lifeGameHtml_` /
  `bindLifeGame_`, `#lgScreen[data-lgstep]`; My plan's first screen has a banner to it, `#lgBanner`). Not in the preview, for
  students, guests or the board (`lgOn_`). Seven screens (`LG_STEPS`, dots `[data-lgstep]`, `#lgNext` / `#lgBack`): start
  (`#lgStart`) · **character** · **the map** · **games** · **vision** · **the year's quests** · **player card**.
- **The character** is worked out on the page from the four tests, nothing stored (`lgMe_`, `lgRank_`, `lgStats_`): one of ten
  classes (`LG_CLASSES`: Pioneer, Herald, Shepherd, Sage, Watchman, Builder, Strategist, Maker, Host, Captain — each weights the
  fivefold gifts .3, Energy at work .3, GP Strengths' groups in the Top 10 .25 and the type's letters .15, over the tests taken),
  six stat bars (`LG_STATS`: vision, voice, heart, wisdom, order, grit — `#lgStats [data-lgstat]`), special moves, weak spots,
  who to party up with; male / female picks the picture (`[data-lgsex]`). No tests → locked (`#lgNoChar`, `#lgGoTests`).
- **The map** (`LG_STAGES`, `[data-lgstage]`, the person's own decade marked from their birthday): character select → unlock
  your games (20s) → play your game (30s) → specialise and train new players (40s) → build your own console (50s) → legend mode
  (60s+). After Erik Erikson's stages, in our own words.
- **Games** (`LG_GAMES`, 18 skill sets that open doors inside and outside YWAM — the server's `LG_GAMES` holds the same ids,
  test-checked; `[data-lggame]`, three at most, the ones that fit the character first, each saying where to level it up at the
  base; a typed one is `c:<name>`), and "If I were not in YWAM, I would be…" (`#lgIn_outside`).
- **Vision** (`#lgIn_legacy` what I hope is said at the end, `#lgIn_v10`, `#lgIn_v5`, `#lgIn_v1`): each box can be **spoken**
  (`[data-lgmic]`, `lgMic_` → `voiceAudio` → voice-background `hear` → `voiceResult`, the Gemini path of Talk it through; only
  when `gvHearOk_()`).
- **The year's quests** (`[data-lgq]`): each quarter shows the job picked in My plan (`S.jp.draft`), the game it levels up
  (`#lgQG_<q>`), why (`#lgQW_<q>`) and a book from the Library on that game's topics (`#lgQB_<q>`, `lgBooksFor_`).
- **Player card** (`#lgPlayer`): the character, games, outside YWAM, 10 years, the four quarters, and **My rocks** = the
  rocks with my name on them this quarter (`lgMyRocks_`, read only); `#lgToPlan` goes on to hand in the year's plan.
- **Server**: blob `lifeGame` = {people: {staffId: {sex, games, outside, legacy, v10, v5, v1, q: {'1'..'4': {game, why, book}}, at,
  updated}}}, `mutateKey_`. `lifeGameGet(user, pin)` / `lifeGameSave(user, pin, rec)` (`cleanLifeGame_`; staff only).
  **The person and their campus's leadership see it** (Dec 2026, Uriah: "make it viewable to leadership"): `jobPlansAll` answers
  `games` {staffId: game} for the campus (`jpLeads_`: Campus Leadership, HR, admins), drawn folded in Everyone's plans
  (`lgAllHtml_`, `#lgAll`, `[data-lgall]`); the game says so on its start screen (`priv`). No boot, roster, mentor or other
  campus. Saved 900 ms after a change (`lgSoon_`).
- **Rocks stay "Rocks"** (Dec 2026): a short-lived rename to "Main quests" app-wide was taken back before it went live (it clashed with the EOS words leadership trains with). Only the life game calls its own yearly plan "quests".
- **The character is drawn, and its gear comes from the tests** (Dec 2026, Uriah: "helmet personality … weapons … the feet being the strengths"): `lgCharSvg_(gear, sex, w)` — one layered SVG (boy / girl), nothing stored. `lgGearOf_(me)`: **helmet** from the personality type's group (`lgHelmKey_`: NT / NF / SJ / SP, our own names), **weapon** from the first fivefold gift, **boots** from the strongest GP Strengths group, **shield** from the first Energy-at-work kind (`LG_GEAR`, 19 pieces, each {name, why, who}); a test not taken leaves its slot locked. The character screen shows the class's story (`LG_STORY`, `#lgStory`), the four pieces (`#lgGear`, `[data-lggear]` + `data-lggearkey`) and a folded armory of every piece with mine marked (`#lgArmory`, `[data-lgarm]`, `.mine`); the player card has the small drawing (`.lgHero.sm`). SVG colours are `fill` attributes from `LG_C`.
- **Squad roles, skills and the hero roster** (Dec 2026, Uriah: "integrate some Mobile Legends themes" — the genre's feel in our own words and art; never that game's heroes, names, ranks or art): each class has a squad role (`LG_ROLES` / `LG_ROLE_OF`: Vanguard, Striker, Support, Tactician, Sentinel, Crafter; `#lgRole[data-lgrole]`); a skills bar (`lgSkillsHtml_`, `#lgSkills`, `[data-lgskill]` + `data-lgskillslot`): passive ← helmet, skills 1–3 ← weapon, boots, shield (`LG_SKILL`), ultimate ← the class (`LG_ULT`), a tap reads one (`#lgSkillInfo`, `S.lg.skill`); and **All heroes** (`lgRosterHtml_`, `#lgRoster`, `[data-lghero]`, mine `.mine`, second-best tagged) — a tap looks at another hero with the gear it usually carries (`lgTypicalGear_`, `lgPeekHtml_`, `#lgPeek[data-lgpeek]`, `S.lg.peek`, `#lgPeekBack`). `lgCharSvg_`'s 5th argument is a viewBox for a portrait. Nothing stored. **Each hero has its own look** (`LG_LOOK`: a boy's and a girl's hairstyle — spiky, crop, swoop, curly / long, bob, pony, bun, braid — a skin tone `LG_SKINS` and a hair colour `LG_HAIRS`; `lgLookOf_`, `lgHairBack_` / `lgHairFront_`; the svg carries `data-lglook`). **Faces too**: `lgFaceSvg_` draws the look's eyes (7), brows (5), nose (3), mouth (6) and one extra (glasses, round glasses, freckles, studs, mole, plaster, face paint); `LG_LOOK` gives each hero its own. **🎨 Make it yours** (Dec 2026, Uriah: "change their hair color, skin color, face … customize your character"; `lgCustomHtml_` / `bindLgCustom_`, `#lgCustomOpen`, `#lgCustom`, parts `[data-lgcpart]` Hair · Colours · Face · Extras, choices `[data-lglk="key|value"]` drawn as small heads by `lgHeadSvg_`, `#lgLookReset`, `#lgCustomDone`): kept as `look` {hair, hairCol, skin, eyes, brows, mouth, extra} on the person's life game (`cleanLgLook_` in api.js; `LG_LOOK_OPTS` on both sides, test-compared); only their own hero wears it (`lgMyLook_`: the character, the player card, the YOU tile).
- The words are {en, km} in the file (`LG_TX`, `lg_()`), not km.js. **Next phases, not built**: rocks shown as quests and
  scorecards as the score across My Ministry; DTS students' weekly review of the week and their 1-on-1s; each person's score
  rolling up to their leader's; sharing a life plan with a mentor or leadership.
- tests/test-life-game.mjs (server and page; `LG_SHOTS=<folder>` saves pictures). Khmer §259. sw.js SHELL v65.

## What our tasks got done (api.js "What our tasks got done", teams/57-taskwins.js, Dec 2026, Uriah)
"Remove this [My week] from our leadership dashboard, but track these things for our end of the year metrics just based on our task
list … automatically infer from the different tasks what was accomplished … construction project finished, partners connected, gospel
being shared." Uriah chose everyone's tasks, counted at once and fixed if wrong.
- **Campus Leadership has no "My week" tab** (`LW_ROLES` tabs). Its code, `leadLog`, partners, base plants and the reflection are kept
  and still count; nothing on screen adds to them now.
- **Every finished GP Task is read once** by the hourly run (`runReminders` → `twRun_`, also `runTaskWins` exported): tasks done in the
  last `TW_MAX.look` (21) days not read yet, `TW_MAX.batch` (40) to a Claude call (`coachAsk_`, `TW_MODEL` = `GP_TW_MODEL` or
  `COACH_MODEL`, JSON `TW_SCHEMA`, `TW_SYSTEM`), at most `perRun` 120 an hour. Each gets kinds (`TW_KINDS`: partner, oneonone,
  church, base, teaching, meeting, gospel, salvation, baptism, healing, project, event, win) with a number, or none (`skip`). A 1-on-1's
  own task (`ooId`) is never read (1-on-1s count already). A task ticked back to not done stops counting on the next run (unless a
  person set it). Blob `taskWins` = {t: {taskId: {kinds, by, campus, dept, ministry, date, week, year, title, priv, src ai|person}},
  skip}; kept `keepDays` 500.
- **Where it counts** (`twPlace_`): a ministry list's task → that ministry; anything else → the main ministry of whoever ticked it.
  Campus Leadership's → its rows through `leadSync_` (which adds `twLeadRows_` to `leadLog`: the old "My week" kinds); everyone else's
  → `twSync_`: the first of each kind's metrics (`TW_KINDS[k].m`) that ministry **has logged before** (the server has no taxonomy), as
  `tool:tasks` rows (`toolSync_`, never over a typed number).
- **Fixing it**: a finished task in GP Tasks carries its tag (`twTagHtml_`, a `span[data-twtag]` inside the task's own button — never a
  nested button — from getGpTasks' `wins`); a tap opens `#twSheet` (kinds to toggle `[data-twk]`, a number `[data-twn]`, `#twSave`,
  `#twNope` "It doesn't count") → `taskWinSet(user, pin, taskId, kinds | [])` — whoever sees the task's list, did it, or was given it.
- **☰ → 🏆 Accomplishments** (`wins`, `S.view='wins'`, `twPageHtml_`, `taskWinsGet(user, pin, year)`): this year or last, totals by kind
  (`#twTiles`), each kind's tasks. Who sees what: their own; their ministries' (main, others, led) except tasks from someone's personal
  list (`priv`); Campus Leadership and admins the whole campus (`gptAll_`).
- What leaves the site: finished tasks' titles, notes and ticked steps, to Anthropic's API, on the base's own key. tests/test-task-wins.mjs
  (a stand-in for Claude). Khmer: inline {en, km} in `TW_K` / `TW_TX`. sw.js SHELL v68.
- My Home's life-game suggestion reads the boot's `lifeQ` (my game's quarters; `lifeGame` in BOOT_KEYS) — an open stays one call.

## My Home in three horizons (teams/56-home.js, Dec 2026, Uriah)
"See the breakdown between quarterly rocks, weekly tasks, and daily to-do list … all three on the page … moving the Santa and the Bible
down … reflect what your ministry is … I don't think we need the health thing in the bottom … I like the calendar tasks for the bottom
tab instead of health." This replaces "My Home — the layout" and the dashboard card's widgets where they differ.
- **The page** (`homeFocusHtml_`, from `homeHtml` while `hmOn_()`): the dark card (quick apps, this week's chores, the base) — **no
  widgets** unless the person added some (Days off, Mentor, Streak, Books…; `dashWLocked_()` is [] and `dashHide_(b, L)` hides an empty
  widgets block and the habit row) — then **🎯 This quarter** (`#hmQuarter`: my own rocks, then "With my name on them"), **this week**
  (the three weekly goals, `#sec-goals`, and `#hmWeekTasks` — tasks due later this week), **✅ Today** (`#hmToday`: to-dos due today or
  overdue `[data-hmtick]`, a quick add into the Inbox due today `#hmAddIn` / `#hmAddBtn`, "All my tasks", and the habit ticks), **your
  ministry** (`#hmMinistry`: its rocks on track, `#hmMinToday` Today's numbers, `#hmMinOpen`), Coming up, and last, quietly, the verse of
  the day and Secret Santa (`.hmQuiet`).
- **Rocks for everyone** (api.js `PERSONAL_ROCK_DEPT` '_me', `ME_ROCK` on the page): a rock in the one `rocks` store with dept `_me`,
  always the writer's own campus, no ministry, owned by them, five a quarter (`PERSONAL_ROCK_MAX`, `dept_full`). **Theirs alone**:
  `rocksSeen_(s, list)` strips everyone else's from the boot and every `saveRock` / `deleteRock` answer; nobody else can change or
  delete one (a save naming its id makes a rock of the caller's own); left out of Loose ends, the board's copy and its overview.
  **From the life game**: this quarter's quest (`hmGameQuest_`) is offered as "Make it a rock" (`#hmUseGame`).
- **Said briefly** (Uriah: "too wordy"): the goals card is `goalsCardHtml(wk, true)` — "🎯 Weekly Goals" and the dates, no "Week n" or
  empty-week sentence; a rock is one line (its name and slider; status buttons and notes are on the Rocks page); the quick apps five across.
- **By my name** (`.miniDashHead`): my health score as the ring and the number with "Health" under it (`hmHealthChipHtml_`,
  `.hmHealth#goMyHealth[data-gohealth]`, the weekly check-in's; — until there is one; a tap opens Health) — and right under it the verse of the day (`.hmVerse`). Secret Santa is on
  top, above the card (Dec 2026).
- **Synced with GP Tasks**: `hmTodo_` reads GP Tasks' own copy (`S.gpt`) once it is on the phone, else the boot's `gpTaskInfo`; a tick
  or an add on Home goes through `saveGpTask` and updates `S.gpt` (`gptTake_`).
- **The boot's `gpTaskInfo`** now carries `todo` (open tasks given to me, or unassigned in my Inbox, due within about a week or
  overdue, ≤40) and `inboxId`.
- **Bottom bar**: four, roomier — My Home · My Ministry · Team · Profile (Uriah: the tasks are on Home, ticked and added right there;
  "✅ Today" and "All tasks ›" open GP Tasks). Health is in ☰ (`health`); GP Calendar/Tasks left
  the dock and is in sight in ☰ (`menuQuiet_` answers false for it). A guest's bar is unchanged. The base keeps its four numbers.
- **Tuesday**: on `CHECKIN_DOW`, while this week's check-in isn't in, the app opens Health on this week's form by itself, once a day a
  person (`hmTuesday_`, `gp-tue-pop`); not under a test browser unless `gp-tue-test` is set.
- **The verse of the day sits under your photo, above the streak line** (Dec 2026, Andrew): `miniDashboardHtml` draws `votdStripHtml_()`
  right after `.miniDashHead`, before `gameHomeHtml_()` — for the live My Home, the classic one and the beta widgets alike (none of them draws
  it above the card any more).
- **The beta Tasks widget opens GP Tasks itself** (Dec 2026, Andrew: "when I click on tasks, have it open the all tasks part"): the same
  iPhone-style zoom (`hwOpenApp_` → `hwToTasks_`, `S.gptHw`), landing on the whole list; GP Tasks' ← My Home shrinks it back into the widget
  (`hwCloseApp_(k, leave)`).
- **Andrew's changes to it, Dec 2026** ("the beta mode is what Uriah puts his edits into … revert a little"): the **verse of the day is back
  on top**, above the card, in its own colours, as it was (`homeFocusHtml_` starts with `votdStripHtml_()`; no `.hmVerse` under my
  name). **The habit row is back in the card** (`dashHide_` hides only an empty widgets block) and out of ✅ Today. **The habit row is
  small and round** (`habitsDashRowHtml_`, `.dhSleek`, the beta's card too): "HABITS · n of m done" and a small ▾ (`#dhMore`,
  `aria-expanded`, `S.dhMore` for the visit, flipped without a redraw) that folds out the extras (`#dhLinks [data-dashhabit]`: Forgot
  one?, other days, Streaks, Choose); each habit a 42px circle (`.dhDot`) with its icon, its name under it (two lines) and its streak
  as a small badge on the circle's corner (`.dhStreak`, `🔥n`; a times-a-week habit's badge "2/3" and its week as a ring round the circle, `.dhDot.ring`), filled green with a ✓ (`.dhTick`) while done — the same `[data-habit]` tap, confetti and all. A test that clicks an extra
  opens `#dhMore` first. Rocks stay as they are. A thin line (`--onDarkBorder`) separates the card's parts — apps, this week's schedule, habits — as the base already had. tests/test-home-focus.mjs (`HF_SHOTS=<folder>` saves pictures). Khmer §264.
- **The base's rocks on every leader's My Home** (Dec 2026, Uriah: "push the base Q4 rocks into all of our leaders' home page"): in
  🪨 Qn rocks, under my own and the ones with my name, **🏛 {campus}'s rocks · Qn** (`hmBaseHtml_`, `#hmBase`, `hmBaseRocks_`): the
  leadership team's own rocks of my campus this quarter (dept Campus Leadership, no ministry; mine are already listed above), "n of m on
  track", each with its owner. For `hmIsLeader_()` — Campus Leadership and anyone who leads a ministry; Campus Leadership can move the
  slider there and has **Open the leadership rocks ›** (`#hmBaseOpen`), a ministry's leader reads. From the boot's `rocks`; nothing new
  fetched. The beta Rocks widget's page is the same section. tests/test-home-focus.mjs.
- **`HOME_FOCUS`** (56-home.js) false — or `gp-home-classic` on the phone — gives My Home as it was (widgets, the habit row, Health
  in the bar). test-quick-apps-ui and test-home-layout-ui set it to test the card's editing; a test opening Health uses
  `openHealth(page)` from tests/env.mjs. tests/test-home-focus.mjs. Khmer: inline {en, km} in `HM_TX`. sw.js SHELL v67.

## My UofN degree (teams/55-uofn.js; api.js "My UofN degree", Dec 2026, Uriah)
"A path to finish a U of N degree … what schools have they done so far, and then how far are they to completing … what other courses would
they need to do." The rules are UofN's own, read from uofn.edu → Academics → Degree Requirements (Dec 2026): one full week = one credit;
**AA/AS 77 credits, BA/BS 132**, both including the DTS (lecture ≥ 11 + field ≥ 8); field / practicum / internship 16–36 from two courses of
8+ (AA) or 24–36 from three (BA); live-learn ≥ 55 / 66; transfer ≤ 22 / 66; pass/fail ≤ 24; Core Curriculum (Bible, Communication, Applied
Christian Thinking, 12 each) for every BA and one core course for some AAs; two schools outside one's own zone for a BA; a Degree Programme
Planning Form with a College Academic Advisor. (Older catalogues said 84 for an AA; the current page says 77.) Each programme adds its own
courses — the page says so: a guide, the advisor decides.
- **Where**: Tests & strengths → 🎓 **My UofN degree** (`#testUofn`, its line `uoTileSub_`: "BA · 44 of 132 credits"), `?view=uofn`, search and
  the quick apps (`uofn` in ☰ is tucked away, `MENU_TUCK`). One page (`uofnHtml_` / `bindUofn_`, `#uoPage`, `S.uo`): AA | BA (`[data-uogoal]`),
  the credits and a bar (`#uoCredits`, `#uoMeter`; done solid, doing / planned faint — `#uoWithPlan`), **What the degree needs** (`#uoRules`,
  `uoRules_`, `[data-uorule]` ✅ / ⬜ / ℹ️), **What to do next** (`#uoNext`, `uoNext_`: a DTS first, a Bible core course — Discipleship Bible
  School is run at YWAM GP —, Communication and ACT for a BA, schools with an outreach, cross-cultural schools, about n more 12-week schools,
  the planning form), **My schools** (`[data-uoschool]`, `[data-uoedit]`, ＋ Add a school `#uoAdd` → `#uoEdit`: `#uoKind` — `UO_KINDS`, the five
  YWAM GP runs first, then UofN core and other schools, "Another UofN school or seminar" with a name —, `#uoYear`, `#uoWhere`, `#uoLec`,
  `#uoField`, status `[data-uostatus]` done / now / plan, `#uoLive`, `#uoTransfer`, `#uoCross` for a BA, `#uoSave`, `#uoDel` through gpAsk_),
  the planning form tick (`#uoFormDone`) and advisor (`#uoAdvisor`). Progress is worked out on the page (`uoProgress_`); nothing on the server.
- **Server**: blob `uofn` = {people: {staffId: rec}}, `uofnGet(user, pin)` / `uofnSave(user, pin, rec)` (`gptAuth_` — staff only; `cleanUofn_`:
  ≤40 schools, kinds from `UO_KINDS` — the page's list, test-compared — lecture ≤ 48, field ≤ 36, unique ids). **The person's alone** —
  no roster, leader view or boot. tests/test-uofn.mjs. Khmer §261 (the page's own words are {en, km} in `UO_TX`). sw.js SHELL v66.
- **📄 Read my transcript** (Dec 2026, Uriah: "let them log in to their U of N account and automatically pull the things" — UofN has no
  public door for another app, and nobody should type a UofN password here, so a transcript instead): on the page (`uoTrHtml_` /
  `bindUoTr_`, `#uoTr`, `#uoTrOpen` → `#uoTrFile`, a photo shrunk to 2200px JPEG on the phone, a PDF as it is; only with the base's
  Claude key, `S.voiceOn`). `uofnDoc(user, pin, id, b64, mime)` keeps the file a moment as `uofnDoc:<id>` (PDF / JPEG / PNG / WebP, ≤
  `HR_FILE_MAX_B64`, `UO_READ_DAY` 10 a person a day in `uofnReads`), the background function reads it (voice-background.js kind
  `uofn` → `runUofnJob` → `uofnReadNow` → `uoAsk_`: Claude, `COACH_MODEL`, JSON `UO_SCHEMA` — each course's kind from `UO_KINDS`,
  lecture and field assignment together as one school; cleaned by `cleanUofn_`), the file is deleted, and the answer waits in
  `voiceJob:<id>` for `voiceResult` (no background door → `uofnReadNow` directly). The page lists what was found to tick (`#uoTrFound`,
  `[data-uotrrow]`, `[data-uotrpick]`; one already in the list marked and unticked) → **Add n schools** (`#uoTrAdd`). Nothing is added
  without that tap. What leaves the site: the transcript, to Anthropic's API. tests/test-uofn.mjs (a stand-in for Claude).
  **Several screenshots at once** (Dec 2026, Uriah's transcript came as two): the file box takes up to 6 (`multiple`, `#uoTrMany`); the page
  sends them in order under one id (`uofnDoc(…, id, b64, mime, part, of)`, `UO_PARTS_MAX`; the doc keeps `parts` and `of`; later parts only
  in order and only by the owner; the day's cap counts the read once), `uofnReadNow` reads only a whole set (a half-sent one is dropped),
  and `uoAsk_` sends every picture in one Claude call, told they are one transcript. A 0-credit course is left out.
- **Leadership sees each person's progress** (Dec 2026, Uriah: "let leadership see everyone's U of N degree progress"): `jobPlansAll` also
  answers `uofn` {staffId: rec} (`cleanUofn_`, only people with schools listed; the same `jpLeads_` — Campus Leadership of the campus, HR,
  admins — as the life games), drawn in Everyone's plans as **🎓 UofN degrees · n** (`uoAllHtml_`, `#uoAll`, `[data-uoall]`): closest to a
  degree first, AA/BA and credits with a bar, each school, and their first next step. Both pages say "You, your campus leadership and HR
  see this". **📋 Copy a summary for my advisor** (`#uoCopy`, `uoSummary_`, English). SMS is the **Social Media School**.
- **Held together** (a review, Dec 2026): logging out resets `S.uo` / `S.lg` / `S.jp` (`uoFresh_`, `lgFresh_`, `jpFresh_` — a shared phone
  never shows or saves the last person's records; `uoLoad_` also starts again when the signed-in user differs); a transcript is always
  deleted — `uofnReadNow` in a `finally`, `uoDrop_`, and an hourly sweep (`uoSweep_`, from `runReminders` and each new upload) of any
  left over an hour (`uofnReads.docs`); asked directly (no background door) the read has 17 s, one try; degree saves go one at a time
  (`U.busy` / `U.again`), the life game's re-sends after a failed save; the life game's away chips ask first when the plan was handed in
  (`awayHanded`), keep the job picked as the second choice and put it back when the chip comes off, and say when a quarter is left
  with no first choice (`awayEmpty`); "Add n schools" says what didn't fit (40 at most); one school is edited at a time.

## Energy at work, and a fairer job fit (Dec 2026, Uriah)
"According to my personality profiles, I'm not a great fit for any of the jobs" → "Do them but create a free Working Genius
equivalent." (Changes "Jobs and the year's plan" above where they differ.)
- **⚡ Energy at work** (Tests, teams/17-tests.js: `WE_KINDS`, `WE_QS`, `weTestHtml_` / `weResHtml_`, `#testWE`, `[data-weq]`,
  `#weSubmit`, `#weBars`, `#weEnergy` / `#weCan` / `#weDrain`, `#weShare`): six kinds of work — 💡 dream, 🗺️ plan, ⚖️ weigh,
  📣 rally, 🤝 help, ✅ finish — 30 statements (five each, never two of a kind in a row), 1–5. **YWAM GP's own words**; nothing of
  the Working Genius® assessment is copied (test-tests checks its six names never appear), and the Tests page's fine print says
  so. Scored on the server (`saveMyWEnergy`, `weScore_`, `WE_ITEMS` = the page's order, test-checked): `staff.wenergy` {answers,
  scores, top (all six), takenAt, share}; the first two give energy, the middle two "you can do it", the last two drain. The
  owner's boot `profile.wenergy`; a teammate (`rosterStaff_`, `staffProfile`) only `{top: 2, low: 2}` while shared; the
  public roster nothing. A teammate's page shows it (`#wePerson`).
- **Each role names the two kinds of work it needs** (`fit.work` in public/jobs.js), shown on the job as "Work that gives energy".
- **The fit** (`jpFit_` in teams/39-jobs.js, weights re-spread over what a person has): what leaders have seen them do in that role
  0.4 (proven 1, growing 0.6); GP Strengths 0.3 (each of the role's three: Top 5 1, 6–10 0.6, one of the same group in the Top 5
  0.3); Energy at work 0.25 (gives energy 1, middle 0.5, drains 0 — named as "Drains"); the fivefold 0.2 (by place: 1, .75, .5,
  .25, 0); working style 0.1. Strong ≥ 70%, Good ≥ 50%. A person's own top three roles are marked ⭐ Best for you
  (`jpBestKeys_`) on My plan, the job list, a job and the choice drop-downs. The old version asked for three named strengths in a
  Top 5 of 34 and the top two gifts, so nearly everyone read "Possible fit".
- **What leaders get** (`jobPlansAll` → `fit` and `seen`): for each person on the campus, from the tests they share, their Top 10
  strengths (by score), all five gifts in order, energy and type (`jpFitProfile_`) — never answers or scores. **What we've seen
  them do** (Who fits where → a person, `jpSeenHtml_`, `[data-jpseen]`, `#jpSeenSel_<id>`, `[data-jpseenset="id|proven|growing"]`,
  `[data-jpseendel]`): `jobSeenSave(user, pin, staffId, roleKey, 'proven'|'growing'|'')` → blob `jobSeen` = {staffId: {roleKey:
  {v, by, byName, at}}}; Campus Leadership, HR and admins (`jpLeads_`), people on their own campus (an admin any). **The person
  is never sent it.** Someone with no tests but a mark still gets a fit.
- tests/test-tests.mjs, test-tests-ui.mjs, test-job-plan.mjs, test-job-plan-ui.mjs. Khmer §189.

## The Scorecard that counts itself (teams/81-scorecard.js, Dec 2026, Uriah: "keep improving … with great scorecards")
While nobody types numbers (`gpNoTyping_()`), `scoreBoardHtml_` hands over to `liveScoreHtml_` — on a ministry's Scorecard, its Today, My Home's
widget and the Advisory Board's look. The older board stays for typing and for test browsers without `gp-notype-test`.
- **Only numbers that live**: counted by the app (`toolMetricsFor` / `autoMetricsFor`), or a figure in the last 26 weeks, or a goal. A number nobody
  fills in isn't shown; one the app counts with nothing yet waits folded (`#lscWait`) with what it counts (`kpiGloss`). `CORE_METRICS` plays no part here.
- **The headline** (`#sbdHeadline`): "n of m on target so far this week · last week n of m"; with no goals, how many went up, down, stayed.
- **A row** (`.lscRow[data-sbdrow]`): the figure ("so far" for a sum in the week still going on), 13 weeks as bars (`lscBars_`) with the goal as a
  dashed line, and one line of words (`lscSay_`). **A week still going on is never missed**: "30 to go this week". A finished week with nothing in it
  is a 0 for a counted sum once it has started. A level or score stands until the next one ("from week n"). `LOWER_BETTER` turns good and bad round.
- **A tap** (`data-lsc="open|metric"`) opens 26 tappable bars, this quarter and last, the best (or lowest) week, a usual week, what it counts.
  Early in a year the bars reach back: a ministry's answer carries `last` (last year's weeks, only the ones the bars need), apart from `entries`.
- **Copy for the group chat** (`lscText_`): the last week that is over. **Goals** are the same ones, set the same way; the form offers the numbers that
  live, a usual week as the placeholder.
- **New numbers that count themselves**: Finances' Days Since Reconciled and Advances Still Open (the finance tool; never an amount), Culinary's People
  Cooked For (the fullest table of the week), Admin's Visas Processed (`adminStaff:<campus>.renewed`: a visa or permit moved to a later end — the first
  date typed in is not one), and the other schools' Outreach Locations Reached, Potential Staff and Teachers Confirmed (`STT_MORE`).
- **GP Music counts itself again** (`whubSync_`, `tool:whub`, hourly): Worship Nights Hosted (services with a team on Worship Hub's plan, and events,
  whose day has come) and People Serving in Worship (different people that week). `WORSHIP_AUTO_METRICS` is the old rota's list and stays for it;
  `toolMetricsFor` answers `WHUB_AUTO_METRICS`, and for GP Media `MED_AUTO_METRICS`. A plan book that can't be read changes nothing.
- tests/test-scorecard-live.mjs (server), test-scorecard-live-ui.mjs (`LSC_SHOTS=<folder>`). Khmer §297; the page's words inline (`LSC_TX`).

## A community school's Dashboard (teams/85-schoolhome.js, Dec 2026, Uriah: "keep improving the other ministry pages")
GP Education (Poipet) opened on a line saying its school tool was ready. Tabs now (`schTabs_` for an `optIn` school, `mmTopX_`): **Dashboard** (`skhome`,
`skhHtml_`) · **Roll** · **Students** · Our tools (Tests, Payments, Year and set-up = the old dashboard `scdash`) · Our plan. The shared Today isn't used there.
- **Dashboard**: the rolls to take today (one tap to each), else how many came, else the next class day; the share who came this month as the ring; three
  steps while there are no classes or children. Then today's classes; **who has stopped coming**; what else waits (fees, no class, no family phone, switching
  the count on); each class this month; eight weeks of attendance; birthdays in two weeks; the children (sponsored = fee 'free').
- **Who has stopped coming?** (`skhFollowHtml_`, `#schFollow`, on YDC's dashboard too, above its quick jobs): three missed in a row (`schMissedRun_`), Call the
  family, **I checked** → `schoolCheck(user, pin, scope, studentId, note)` (`schoolGate_`) keeps `check` {date, by, note ≤200} on the student, the last one
  only. Checked children fold away, and wait again after two more missed classes. A student edit keeps `check` and can't write it.
- Children's details stay in the school tool. Everything is drawn from one `schoolBoard`. Words inline (`SKH_TX`), Khmer a draft.
- tests/test-school.mjs, test-school-ui.mjs §4 (`SKH_SHOTS=<folder>`).

## Conventions / must-preserve
- **Khmer-first.** Khmer is never smaller/lighter than English. All KPI/ministry/department
  NAMES come from the reviewed `BUILTIN_KM` dictionary in `public/km.js`.
- **Khmer prose needs human review** (native speakers Sreilea / Leakha). The rule used
  to be "never machine-translate into km.js"; Uriah asked for the backlog to be
  translated anyway, having been told what that trades away, so the rule is now
  narrower and stricter about where things go: **never put an unreviewed string into
  `REVIEWED_KM`.** New strings go into `PENDING_KM`, and move up only once a native
  speaker has read them. `docs/khmer-needed.md` is the review checklist, with notes on
  how each string is used — several are labels with very little room, and a few are
  promises the app makes about privacy, which are worth checking first.
- **A translation nobody can see is not a translation.** `t()` falls back to the English
  key, so a `t('...')` whose string is missing from the dictionary renders English and
  nothing complains. Worse, a *literal* that was never wrapped in `t()` at all can never
  be translated. `test-khmer.mjs` walks the source for both cases and fails on either —
  it is what found ~50 strings the hand-written backlog had missed, and it catches
  `t(cond ? 'a' : 'b')`, which a naive scan does not.
- **Never regenerate the base64 blobs in `logo.js`** — they are the real brand assets, not
  placeholder art. Edit in place; don't "tidy" or re-encode them.
- Uploaded files from macOS TextEdit may arrive as RTF — convert to plain text first.
- Brand: Paper #FAF6F0, Ink #17150F, Cobalt #1F44FF, Marigold #FFB323. Fonts: Koulen +
  Kantumruy Pro (Khmer), Archivo + Hanken Grotesk (Latin). Motif: ✦ spark.

## The front door (index.html)
Anyone not signed in, who hasn't chosen to browse as a guest, gets a welcome screen
first: **Create my profile** → `teams.html?reg=1`, **I already have a profile** →
`teams.html`, or **View as guest** → `teams.html?guest=1`, My YWAM GP's guest mode (it used
to open this dashboard; see "Looking around without an account"). It renders before the data arrives, so the dashboard never flashes
behind it.

Guests get every reading screen. The two writing views — **Log Numbers** and
**Health** — show a "this part needs an account" panel instead of the form, and carry
a 🔒 in the tab bar. Locked tabs stay visible on purpose: a guest should see what an
account would get them.

**This is a UI gate, not a server one.** `saveEntries` in `api.js` still accepts an
unauthenticated POST. It stops the accident — a number logged by nobody, against
nobody's campus — not a determined person. Closing it properly means passing staff
credentials into `saveEntries` and checking them server-side.

**Campus is a default, not yet a lock.** `saveStaffCard` records your campus and the
dashboard opens on it (`myCampus()`), so a Siem Reap staff member doesn't land on
Poipet's log form. Still switchable — reading across campuses is normal. The hard
lock ("you may only log your own campus") waits until everyone has an account;
until then it would shut real people out.

## 1-on-1s: a check-in, a sheet, two a month (Oct 2026)
Uriah: "formalize one-on-ones just a little bit more". Same `oneOnOnes` store; a row now
also carries `menteeId`, the mentee's `prep`, and once it happened `heldOn`, `notes` and
`followUps` ([{text, done}]). Status: pending → accepted → **held** (or declined).
- **The mentee's check-in** (`prep`): six areas of life — `money` (fundraising &
  finances), `language`, `physical`, `emotional`, `relational`, `spiritual` — and YWAM GP's
  five values, **FIGHT**: `faithful`, `innovative`, `generous`, `humble`, `tenacious`,
  each 1-5 — the form shows each value's statement and three "I…" behaviours, with its
  verse and guardrail (what it is not) under a fold, and `OO_FLOW` (how the five build:
  Faithful → Innovative → Generous → Humble → Tenacious) under the heading. FIGHT v2
  (Oct 2026, with Uriah): unity and "nation over location" under Generous, walking in the
  light (1 John 1) under Humble, grit and hear-obey under Tenacious. English and Khmer
  side by side in `OO_VALUES` (not through t()); YWAM GP's Khmer value names stay as YWAM GP has
  them (ការចុះចូល = submitting to and honouring one another). The FIGHT guide in the
  Library follows the same v2 text; plus `helpWith`, `workingOn` (personal goals) and `other`. A mentee's ☕ opens
  the form and the request carries it; when the mentor asks, the mentee is taken to it
  on accepting (`ooAfterAccept_`) and the bell nudges until it is filled. It starts from
  their last answers, and the summary shows ▲▼ against last time. Only the mentee can
  write it (`saveOneOnOnePrep`), until it is held.
- **Mentorship page (Oct 2026, Uriah: "one area for easy access")**: `S.view='mentor'` with no
  mentee open is **Mentorship** (`mentorHtml`): away requests, mentor requests, **You
  mentor** (`.mentorRow`, tap → their page; ☕ "Ask {name} for a 1-on-1" or "Open the 1-on-1"),
  and **Your mentor** (`#myMentorCard`, ask button + your last 1-on-1s). The dashboard's Mentor
  row, My Home's short Mentorship card (`#goMentorshipHome`) and Team's `#goMentor` all open it
  (`[data-gomentorship]`). A mentee's page starts with **1-on-1 history** (`#ooHistory`,
  `ooHistRowHtml_`: coming up, then held newest first with notes and follow-ups done; Show all
  past 10) and "Ask {name} for a 1-on-1" / "Log one you already had" (`data-oolog`). The sheet
  says who is who ("You mentor Sokha" / "Andrew is your mentor") and whose request it is.
- **Each 1-on-1 sits with its relationship (Oct 2026, Uriah: "I'm mentoring Uriah and he's mentoring
  me — I don't know who asked whom")**: no separate "coming up" list. Under **👥 You mentor** each
  mentee's row, and under **🧭 Your mentor** the card, carry that pair's open 1-on-1 (`ooRelRow_` —
  matched by `menteeId`, so two people who mentor each other see two separate ones), in words
  (`ooRelHtml_`): "You asked X — waiting for them to set a time", "X asked you — pick a day and time"
  (date + time + **Set the time**), "📅 Tue 21 Oct, 3:00 pm · X set it" with Change the time.
  **The one asked sets the day and time — that is the yes**: `respondToOneOnOne(…, true, when)`;
  either of the pair moves it with `setOneOnOneTime` (only once accepted). `when` is
  `YYYY-MM-DDTHH:MM`, Cambodia's clock, yesterday to a year ahead (`ooWhen_`); rows carry `when`,
  `whenBy`, `whenAt` (`whenByMe` to the client). The bell says "X (you mentor them) asked you…" /
  "X, your mentor, asked you…" with **Set a time** (opens Mentorship), and "X set your 1-on-1 for …".
- **Right away on the phone** (`pushNow_(staffId, key, params, url)`): a 1-on-1 asked for, its time set
  or moved, declined; a mentor request; leave asked for and decided — sent the moment it happens to
  that person's phones (the same subscriptions as Reminders), unless they turn off "Right away"
  (`push.alerts`, Profile → Reminders). Texts in `PUSH_TEXT` (ooAsk, ooSet, ooDeclined, mentorAsk,
  leaveAsk, leaveDone). A notification opens `teams.html?view=mentor`. Never throws; no keys or no
  phones → nothing. tests/test-reminders.mjs §6 decrypts them as a phone would.
- **The sheet** (`S.view='oneonone'`, `oneOnOneHtml`, `ooGo_(id, withId)`): the
  check-in, the mentee's SMART goals for the year (the mentor's copy via
  getMenteeLogs), last time's follow-ups to tick (either of the pair), and for the
  mentor the date, notes and "to follow up next time" → **Mark as done**
  (`saveOneOnOneNotes`). A mentor can also **log** one that happened without a request
  (`logOneOnOne`). Drafts live on `S.ooDrafts` / `S.ooNotes`, so a re-render never loses
  typing.
- **Step by step (Nov 2026, Andrew: "a bit confusing … how asking for a 1 on 1 works … fill out the questions before
  … press begin 1 on 1 and add in notes and follow up")**: the sheet (`oneOnOneHtml`, 02-goals-okrs.js) has a strip on
  top, `#ooSteps` (`OO_STEPS`, `ooStepsHtml_`: Ask · Day & time · Check-in · Meet · Done, `[data-oostep]`, `.done` /
  `.now`), then ONE card saying what happens next with its one button (`#ooNext`): asked → pick a day and time right
  there (`ooTimePickHtml_` accept) or decline; waiting; the time + the check-in's state; for the mentor **▶ Begin
  1-on-1** (`#ooBegin`; "Carry on the 1-on-1" once notes were saved). A mentee asking does "Step 1 · Your check-in",
  "Step 2 · Send your request"; a mentee asked fills it in right after picking the time (`ooAfterAccept_`). Notes are
  written only in the meeting (`S.ooLive`, `#ooLive`): last time's follow-ups, the notes form, **✓ Finish 1-on-1**
  (`#ooFinish` → `saveOneOnOneNotes` with the day, held, confetti), **Save and carry on later** (`#ooSaveLater`, no
  day — stays accepted), Close; the check-in and goals folds below (`#ooPrepFold`, `#ooGoalsFold`). What is typed is
  kept on the phone (`gp-oo-notes` by 1-on-1, `ooNotesKeep_` / `ooNotesDrop_`), so closing the app mid-meeting
  loses nothing. Held: the notes, "Change the notes" (`#ooEditNotes` → the meeting again, Save changes). "Log one
  that already happened" is a fold (`#ooLogFold`). Mentorship: "How a 1-on-1 works" folded at the top (`#ooHow`), and
  each person's line (`ooRelHtml_`) gives the next step — the mentor ▶ Begin 1-on-1 (`[data-oobegin]` →
  `ooGo_(id, null, true)`), the mentee "Answer the check-in" until it is in. Khmer §106.
- **The one asking may suggest a day and time (Nov 2026, Andrew: "can that person set the date and time and the
  other person can accept it?")**: "Suggest a day and time (optional)" on the request (`ooSuggestFieldsHtml_`,
  `#ooSugDate` / `#ooSugTime` in the draft; both or neither) → `requestOneOnOne(…, note, prep, when)` keeps it as the
  pending row's `when` (`whenBy` = the asker; `ooWhen_`, `bad_when`) and pushes `ooAskWhen`. The one asked sees it
  (`ooSuggested_` — a day gone by counts as none; `ooSuggestTakeHtml_` on the sheet and on Mentorship's line): **✓ Accept
  this time** (`[data-ooacceptwhen]` → `ooAcceptSuggested_` → `respondToOneOnOne(id, true)`: a yes with no time, or
  the same time, takes the suggestion and keeps `whenBy` the asker's; push `ooYes`, bell "X said yes to your 1-on-1 on
  …") or **Pick another time** (`[data-oochange]` → the picker from the suggestion, `data-ooset` accept — a different
  time replaces it, set by the one asked). The bell's request line says the time with Accept / Pick another time. A
  suggestion is no GP Task until it is a yes (`gptFromOneOnOne_` skips pending); the strip's Day & time step is done
  only once accepted. The boot's own staff card now carries `mentorStatus` (the page read `S.me.mentorStatus`, which
  was only on the profile: every 1-on-1 with one's own mentor also showed in the top "Asking you" list, and Leave said
  "Save this request" instead of "Send to {mentor} for Approval"). Khmer §107.
- **How the people I mentor are doing with THEIR 1-on-1s** (Nov 2026, Uriah: "how many one-on-ones have they done and
  logged this month?"): `getMyMentees` (so the boot's `mentees` — no new call) gives a mentee who mentors other people
  `oo` = {held, met, people: [{id, name (first name), held}]} — their approved, active mentees and the 1-on-1s held with
  each this month (Cambodia's calendar, `heldOn`, the mentee as the mentor). Mentorship's row says "Their 1-on-1s this
  month: 3 held with 2 of 4 people" (`ooTheirsLineHtml_`, `[data-ootheirs]`); the mentee's page lists each first name with
  ●○ of 2 (`ooTheirsListHtml_`, `#ooTheirs`, `[data-ootheirsrow]`). Nothing for a mentee who mentors nobody. Counts and
  first names only, to that mentee's own approved mentor — never a check-in, a note or a follow-up. Khmer §146.
- **The check-in saves, whoever asked** (Dec 2026, Uriah: "my wife is clicking on her results, but not getting them"). Four causes,
  each fixed: (1) **two people who mentor each other** — `requestOneOnOne` always made the asker the mentee, while the page drew the
  mentor's ask; the button tapped now says which it is (`data-ooas` → `ooGo_(…, as)` → `S.ooAs` → `ooNewAsMentor_`, and the call's 7th
  argument `as` 'mentor' | 'mentee', used only when both mentor each other). (2) The form starts from the last check-in, and answers to
  questions that no longer exist were counted, so "rate each one first" never cleared: only today's ids are counted and sent (`pick`),
  and what is still to rate is named, outlined (`.ooQ.ooMissing`) and scrolled to. (3) What is tapped or typed is kept on the phone
  (`gp-oo-drafts`, a week, `ooDraftKeep_` / `ooDraftDrop_`), so a reload for a new version loses nothing. (4) The other person's side
  arrives by itself: while an open 1-on-1's sheet is in front, `getMyOneOnOnes` is asked every `OO_WATCH_MS` (20 s) and when the app comes
  back (`ooWatch_`; never while typing; not under a test browser unless `gp-oo-watch-test`). A refused save says why (`ooWhy`).
- **Two a month** (`OO_PER_MONTH`), counted by `heldOn`: ●○ dots on My Home's Mentorship
  card (each mentee, and your own), on the Mentor page and on a mentee's page (which also
  lists their 1-on-1s). The monthly health question "2 one-on-ones?" shows the count.
  Department pulse counts held ones by `heldOn` (accepted older rows by decision date).
- **Privacy:** the check-in, notes and follow-ups go to the mentee always and to the
  mentor only while still their approved mentor (`ooPairNow_`); nobody else gets the
  rows, and leadership only ever a count. tests/test-one-on-one.mjs (API, 30),
  tests/test-one-on-one-ui.mjs (27).

## Health lives on the staff page
The weekly health section sits on My YWAM GP's **Health** tab. Reading order: **my
check-in** for the chosen week, **against last week** question by question, **my
weeks** (every week I've answered, newest first), then **the base average** my week
feeds — score for the week and YTD, check-in rate, and the per-question averages
and shares.

**The weekly check-in is the only thing that scores a week (Uriah, Oct 2026).** The
eleven questions are a form on the Health tab (`saveMyWeek`), one survey row per person
per week keyed by their `surveyToken`. The daily roll-up is gone: `saveDaily` still
records a day's habits for the Habit Tracker but writes no survey row (`syncWeekSurvey_`,
`weekSurveyFrom_` and `MIN_WEEK_DAYS` were removed). Rows the old roll-up wrote stay as
history, tagged "from daily logs"; answering that week by hand replaces them. My Home's
health card and the top "My Health" figure read **weekly check-ins only**
(`weeklyCheckin_`, `homeHealth_`): this week's once answered, last week's until then,
never a rolled-up week. tests/test-weekly-health-only.mjs, test-weekly-health-home-ui.mjs.

**Who sees what — the token is the whole mechanism.** Survey rows carry a token and
never a name, so anything pooled base-wide is anonymous *by construction*, not by
policy. Only the person's own staff record maps that token back to them, and
`getMenteeLogs` is the one place that join happens — so their **ONE approved
mentor** sees their answers with their name on them, and nobody else does.
Leadership reads the base total; it never reads an individual's answers. A
teammate's page (`staffProfile`) carries no health answers at all. 15 checks cover
this against the real handler, including that a non-mentor and a *pending* mentor
request are both refused, and that `getData` survey rows are nameless.

**One sanctioned exception: department totals (Uriah, Oct 2026).** `getDeptPulse`
joins a department's staff to their tokens *on the server* and returns exactly two
numbers per week — how many answered, and the average health score
(`compositeOf_`, mirrored from taxonomy.js and test-checked) — never a row, a token,
a name or an answer, and **no score at all under `PULSE_MIN_N` (3) answers**, so a
small department cannot single anyone out. Only the department's own Campus
Leadership leader, the Campus Director and admins can call it. tests/test-dept-pulse.mjs
asserts nothing of a check-in leaves the server. Do not widen this: no per-question
breakdown, no per-ministry split, no lowering the minimum.

**Consequence to know:** the dashboard has no per-question health breakdown and no
all-campuses view of it — a staff member's Health tab shows their own campus. The
base health *score* is still on the dashboard hero and on Base. The anonymous
device survey is gone for good: it was keyed by a random device id rather than a
person, so it could neither be attributed to a mentor nor prevented from
double-counting someone who also logged days. `saveSurvey` has been removed: it
wrote to the health blob with no authentication at all and nothing called it.

## What the dashboard leads with
The dashboard answers the questions leadership actually asks, in this order — each
section is a roll-up over existing weekly entries, nothing new is stored:

1. **The hero** — Total Staff is the headline number, with check-in rate and health
   score under it. Salvations YTD sits in the same black card as the sub-figure,
   quarters and all. Staff leads because it is the number every other figure on the
   page is produced by; salvations were the headline before and stayed in the card
   rather than being demoted to a tile.
2. **Leadership Development schools** — schools running, students enrolled, graduated
   YTD, potential staff, plus Q1–Q4 enrolment chips. Rolls up
   `LD_SCHOOL_MINISTRIES` (GPDTS/DTS, DBS, SMS, BCS, SOMD).
3. **Community schools** — `CS_SCHOOL_MINISTRIES` (GP Education, Ponlork, LTN,
   Sry Noi) counting `Students Enrolled` + `YE_SCHOOL_MINISTRIES` (YDC) counting
   `Youth Enrolled`. **Poipet runs two** (GP Education = YWAM GP Kids, YDC); **Siem Reap
   four** (Ponlork, LTN, Sry Noi, YDC — GP Education is Poipet's only, since Oct 2026;
   the dashboard label names only the schools the campus on show has). A ministry reporting its own `Schools` number contributes that instead of 1,
   so a multi-site ministry counts honestly; otherwise any ministry with data at all
   counts as the one school it is — nobody should have to log "1" every week for YDC.
4. **Outreach teams** — `Teams Hosted`, volunteers, volunteer hours, people served,
   and outreach-scoped salvations / baptisms / church connections, plus Q1–Q4 chips.
5. **Local church partnerships** — `Partner Churches Supported` + `Churches Being Led`
   as one "Local Churches Partnered" figure, then congregation attendance, people
   connected to a local church, and `Spoke at Churches` from Campus Leadership.
6. **Across every ministry** — base-wide baptisms, gospel hearings, healings.

The group constants live in `taxonomy.js` so the log form and the dashboard cannot
drift apart. Adding a school means adding its ministry to one of those three arrays.
`ministryRollup` respects each metric's own `modeOf` rule, which is what keeps
enrolment from being summed week after week.

Two aggregation corrections came with this: `Partner Churches Supported` and
`Combined Congregation Attendance` moved into `LATEST_SET`. Both are levels, not
weekly events — summing them counted the same church (and the same congregation)
again every week it was re-entered.

`Teams Hosted` is a **new** metric on Community Service → Outreach Teams. It sums,
so it answers "how many teams did we host this year" directly rather than being
inferred from volunteer counts.

## Key behaviors
- **Health score** (`compositeOf` in Index.html): averages per-item scores; loneliness is
  INVERTED (`10 - lonely`) so lower loneliness raises the score. Porn/debt count as 0 when present.
- **Weekly trends:** ▲/▼ % vs the previous week; green = good, red = bad. "Lower is better"
  metrics (staff debt, expenses, loneliness, porn, students struggling) invert the color.
- **Photos** are stored inline (data URI) in the Staff sheet — no Google Drive (that avoids
  the scope/auth error and keeps them small, ~300px).
  **Lists carry a 160px copy** (Nov 2026): an upload sends `photoThumb` too (`photoThumbOf_` in
  08-team-profile.js), and every list — the boot's roster, teamRoster, org, 360s, required
  papers, students — sends `photoOf_(s)` = the small copy, else the full photo. The owner's own
  record (`selfStaff_`, with `hasThumb`) and a person's page (`staffProfile`) keep the full one.
  A photo saved before has no small copy until its owner's phone makes one after a good boot
  (`gpThumbBackfill_` → `savePhotoThumb`). Why: the roster held everyone's full photo, so a
  boot was ~1.5 MB, mostly photos — slow on a phone and too big to keep as the offline copy.
  tests/test-photo-thumbs.mjs, test-photo-thumbs-ui.mjs.
- **Sensitive Teams data** (loneliness, porn, debt) is returned by name only to the person and
  their ONE chosen mentor (server-enforced in getMenteeLogs); leadership sees aggregates only.
- The dashboard intentionally omits "New Churches Planted" and "Base Plants in Planning"
  (still loggable in their ministries, just not shown on the dashboard summary).
- **A weekly goal's progress is a percentage, not a tick.** Ministry work is rarely
  finished-or-not — you discipled two of the three students you meant to — and a
  checkbox made people round an honest 60% to one of two lies. With three goals, a
  week could also only ever read 0, 33, 67 or 100%. Each goal now stores `pct`
  (0-100, step 5 in the UI) and the week is the **average** of what moved. `done` is
  still returned, derived as `pct >= 100`.
  **Rows written before this store `done` and no `pct`** — always read them through
  `goalItemPct_` (server) / `goalItemPct` (client), which maps a ticked goal to 100
  and an unticked one to 0. Reading `.pct` directly would silently zero every goal
  the team has already completed; `test-goals.mjs` covers exactly that.
  Progress and colour are shared: `pctColor` grades amber → blue → green as the
  number climbs, `pctWord` says the same thing in words for anyone who cannot pick
  those colours apart, and `ringVars`/`ringHtml` drive both the ring and the slider
  track from one string. Dragging repaints locally and saves once on release —
  never re-render mid-drag, or the thumb jumps out from under a finger.
- **The app is locked to the edges of the phone.** All three pages ask for
  `viewport-fit=cover` and a `black-translucent` status bar, which hands them the
  notch and the home-indicator strip as well as the screen. Every page therefore
  pads by `env(safe-area-inset-*)`: header top, body bottom/left/right, the staff
  tab bar, and the pull-to-refresh coin. Without it the header sat under the notch
  and the chrome shifted every time iOS re-reported the insets — on rotation, on
  keyboard open/close, when the URL bar collapsed — which reads as the app
  wiggling. **Watch for media queries**: `index.html` re-declares `header` padding
  under `max-width:480px`, so the inset has to be in that rule too or the fix does
  nothing on the one class of device that has insets. `overflow-x:hidden` is on
  `html` as well as `body`, because on iOS `body` alone still lets the document
  rubber-band sideways. `test-chrome.mjs` asserts all of it.
- **Colours come from tokens; there is no raw palette hex left.** The theme block
  (`/* ==================== THEME TOKENS ====================`) is duplicated verbatim
  in **all three** pages and `test-theme.mjs` asserts the copies are byte-identical —
  **edit one, edit all**. It is read in `<head>` before the stylesheet, and the saved
  choice is applied there too, or the app flashes the wrong colours on every open.
  Three states: no `data-theme` attribute follows the system, `light`/`dark` is the
  reader's choice and wins both ways. That is why the media query is guarded with
  `:not([data-theme="light"])`. The control lives in **Profile & settings** on the
  staff page (Appearance: Auto / Light / Dark, stored in `gp-theme`).
  **Four pairs of tokens must never be collapsed**, because each value was doing two
  jobs in the old palette and a blind find-and-replace inverts them:
  `--ink` (body text) vs `--headerBg` (header, hero, coin — dark in BOTH themes);
  `--surface` (cards) vs `--onDark` (text on that dark header);
  `--faint` (tertiary text on paper) vs `--onDarkFaint` (tertiary text on the hero);
  and anything sitting on `--accent`/`--amber` needs `--accentInk`/`--amberInk`, not
  the page's text colour. Three of those four were found by the contrast audit, not
  by eye — the hero rings, the campus chip and the KPI guide's amber buttons all had
  light text on a light fill in one theme or the other.
  **`test-theme.mjs` walks every text node on every screen in both themes** and fails
  anything under WCAG AA, working out each element's real background by climbing until
  it finds an opaque one. It also caught three contrast failures that predated dark
  mode, so `--faint`, `--amberDeep` and `--warm` are darker than they used to be.
  Run it after any colour change; do not chase contrast by looking at screenshots.
- **Light mode follows the page (Dec 2026, Andrew: "on the white version it pops too much … have the top white as well, not
  just that black bar")** — end of teams.css. Tokens `--chrome*` (the header), `--panel*` (the big cards) and `--glow*` (the
  verse of the day and the Bible's plan tiles) are what they always were in dark mode and paper / white / washed in light
  (`:root[data-theme="light"]` and `@media (prefers-color-scheme: light)`, both written out). `header` and `.hero:not(.custom)`,
  `.focusCard`, `.allowCard`, `.gameIntroMe`, `.kfBudget` re-point `--headerBg` / `--onDark*` / `--amber` / `--onTint*` inside
  themselves, so everything drawn on them follows without each rule knowing; the white logo gets `filter:var(--chromeLogo)`
  (brightness(0) in light). White tints inside My Home's card are `--onTint` / `--onTint2` / `--onTintLine` / `--onTintDash`,
  never a raw rgba — a raw white tint vanishes on the light card. A card with the reader's own photo (`.custom`) stays dark.
  The splash, the loading coin, toasts and the scoreboard stay dark in both (brand moments). `html`'s background is
  `--chromeBg` (paper over-scroll) but dark while the splash is up (`html:has(#splash:not(.gone))`). **An iPhone Home Screen
  app always draws its clock in white** (`black-translucent`, and iOS keeps the style it was installed with), so teams.html's
  head marks it `html.iosApp` (`navigator.standalone`) and the light header keeps a dark band exactly the status bar's height
  (`--chromeBand`, `env(safe-area-inset-top)`). The `theme-color` metas follow a theme chosen in the app (`gpThemeColor_`, from
  the head script and `applyTheme`). tests/test-light-mode-ui.mjs.
- **Pull-to-refresh is `gpPullToRefresh(onRefresh, opts)` in `rollup.js`, once.** Both
  pages had their own copy and the copies drifted twice — first the staff coin had no
  mark in it, then it did not *turn* as you pulled, which is what made the gesture feel
  broken there. The rotation during the drag (`rotate(px * 3)deg`) is the part that
  makes the coin feel attached to your finger; on release the inline transform is
  **cleared** so the CSS spin animation can take over, which the dashboard's own copy
  had never done. `onRefresh` must return a promise or the coin never stops.
  **Only the page itself pulls** (Dec 2026, Andrew: the ☰ menu refreshed the page when its list was pulled down): no pull
  while a `.scrim`, `.drawer`, `[aria-modal]` or the drill sheet is open, and none from a touch inside a fixed layer or a box that
  scrolls on its own (`gpPullToRefresh._blockedAt(el)` says why); `.drawer`, `.gtSheet`, `.schedSheet` have
  `overscroll-behavior:contain` (fine on an inner box — never on html/body). Pulled far enough, the coin swells (`.ptr.armed`).
  tests/test-pull-jitter.mjs §4.
- **A figure opens a breakdown only if the breakdown would ADD UP to it.** That is the
  whole rule. Students, discipleship and partner churches are sums of rows, so they
  open and the sheet totals the tile exactly. "Schools" is a count of ministries
  reporting, and Total Volunteer Hours is Σ(hours × volunteers) — a sheet under either
  would show rows totalling something other than the headline, which is worse than not
  opening. `test-pull-drill.mjs` opens a group sheet and asserts its rows sum to the
  tile, so this cannot rot.
  Figures summed across a **set** of ministries or **two** metrics use
  `gpDrillGroupAttrs(metricOrMetrics, ids, ministries, label, quarter)` — community
  students spans two departments *and* two metrics (Students Enrolled + Youth Enrolled),
  which is why those tiles used to be closed for want of a filter rather than by choice.
- **Tappable figures must look tappable.** `.drillable` was `cursor:pointer` and nothing
  else, which is invisible on a phone — so which numbers opened was guesswork, and the
  ones deliberately closed looked identical to broken ones. Tappable numbers now carry a
  dotted accent underline and tiles a ▸ marker. A test asserts both, on both pages.
- **Shared UI atoms live at the bottom of `rollup.js`.** `gpRingHtml`/`gpRingVars`/
  `gpPctColor`/`gpPctWord` (the progress rings, `sm`/`lg` sizes, colour walking warm →
  amber → cobalt → green with a word saying the same thing), `gpTap` (haptics —
  Android buzzes, iOS Safari ignores `vibrate()`, so it can only ever be a bonus and
  must never carry meaning), `gpAnimateCounts` (the count-up, which was already
  written for the dashboard and only lived there), and `gpShareCard` (a week as a
  canvas PNG through the OS share sheet). teams.html keeps thin wrappers
  (`ringHtml` → `gpRingHtml`) so its call sites read unchanged.
  The rings' CSS is in the shared theme block, not per page, so a ring looks the same
  wherever it appears — including the override that makes its digits `--onDark` inside
  the black hero.
  `gpShareCard` checks `navigator.canShare({files})` rather than assuming: file
  sharing is missing on older browsers, and a `download` attribute does nothing on
  iOS, so the fallback opens the PNG to be long-pressed and the return value says
  which happened (`shared` / `cancelled` / `opened` / `blocked` / `unsupported`).
- **The launch splash is one block, duplicated verbatim in both pages.** Look for
  `<!-- ==================== SPLASH ====================` at the top of the body in
  `index.html` and `teams.html`; `test-splash.mjs` asserts the two copies are
  byte-identical, so **edit one, edit both**. It is inlined rather than pulled from
  a file because it must paint on the first frame, and an external stylesheet is
  another round trip — which is the very thing it exists to hide.
  Why it exists: `start_url` used to be `index.html`, so **every launch loaded the
  dashboard and then navigated to the staff page** — a second real network fetch. It now
  points at `teams.html`, so an installed app opens straight on the staff page and that
  hand-off does not happen at all. The splash still matters, because opening the
  dashboard *link* (or a leader tapping "Dashboard") can still cross between the two. No amount of script timing fixes that; the splash is in the
  markup from the first byte, `position:fixed`, opaque, `z-index:9999`, ahead of the
  header, so there is nothing to see underneath at any point on any engine. Its
  background is the manifest's `background_color`, so the iOS launch screen hands
  over with no flash of white or paper.
  The ring is a masked `conic-gradient` spinning from CSS alone, because `logo.js`
  is **77KB and must never block the head**; the real mark fades in via
  `gpSplashLogo(GP_LOGO)` the moment it lands. `gpSplashDone()` takes it down and is
  called from `render()` on both pages and from both error boundaries — and it also
  lifts itself after 8s, so a path that forgets to call it cannot trap a working app
  behind a splash.
  `window.gpLeaving` is set when the dashboard redirects: it makes `render()` return
  early (so the dashboard is never drawn or unveiled) and skips `fetchData()`, which
  would otherwise spend a Netlify invocation on a screen nobody sees, once per staff
  member per app open.
  **Testing note:** Chromium never paints the document it is navigating away from —
  `evaluate()` there throws "execution context destroyed" — so frame-timing
  assertions about the flash pass even with no splash present. WebKit on iOS *does*
  paint it, which is why the flash was visible on a phone and never in the harness.
  The assertions that actually hold the fix run with **scripts disabled** and check
  the splash covers the viewport and the header underneath is unreachable. Do not
  "simplify" those into timing checks.
- **The staff redirect lives in `<head>`.** A signed-in staff member opening
  `index.html` is sent to `teams.html`, and that check must run above every byte of
  body markup — it touches no DOM for exactly that reason. It used to sit in a
  script below the header, after the blocking `<script src>` tags, so the browser
  had already painted the dashboard chrome: staff saw the dashboard flash for
  ~200ms on every app open.
- **Every "we are loading" state is the spinning GP mark.** Boot screen, pull-to-refresh
  coin, and the header refresh button all use `@keyframes spin` on the real logo. The
  refresh button used to swap in a "…", which read as nothing happening and stayed
  there forever when a request failed, since only a successful render put the ↻ back.
  If you add a busy state, spin the mark and restore it in both branches.
  The staff boot coin is **built by JS** once `logo.js` is in, not written as body
  markup. As markup it was an `<img>` with no `src` until that script ran, so on a
  slow connection you watched an empty ring spin with a hole in it. An empty
  `<main>` for a few ms looks like nothing; a hollow coin looks broken. The
  dashboard already did it this way (it builds its loading box in `render()`), and
  the two now match — do not move either back into static markup.

## Known limits (real, not yet fixed)
- **Two people changing the SAME field of the same row in the same second: the later wins.** Different rows, or different
  parts of one row, are both kept (see "Saves that can't undo each other").
  - **A request reads its own writes, and that is load-bearing.** `readJSON`/`writeJSON`
    share a per-request scope (`AsyncLocalStorage` — see the comment on `readJSON`), so
    anything a request writes is what that same request reads back. Without it, a handler
    that answers by calling its matching read function — `saveMyKpiDay` ends with
    `getMyMinistry`, `saveTrip` with `getMyTrips` — can be served a version older than the
    write it just made, and the client faithfully paints the old value back. That was one
    root cause behind a family of reports that all sounded different: a habit tile
    unticking itself, a week total that stays put after you type today's figure, a leave
    request that only appears after a reload. Thirteen write paths were affected.
    `tests/test-read-your-writes.mjs` runs them all against a store whose reads
    deliberately lag its writes; a strongly-consistent fake hides the whole class, which
    is why every other test passed while this was broken. The scope must stay
    **per-request** — a module-level cache would let one invocation read another's writes
    on a warm instance, which is worse than the bug it fixes.
- **A week belongs to a week year, and late December can be next year's week 1.**
  The app's week 1 is the Monday–Sunday week holding 1 January (its own rule, not ISO
  8601), so 28–31 December 2026 are week 1 of **2027** — they used to compute as "week
  53" of 2026 and clamp onto the real week 52. `weekYearOf(d)` / `thisWeekYear()` in
  teams.html and `weekYear_` / `thisWeekYear_()` in api.js say which year a date's week is in; `isoWeekOf` still
  returns just the number, and `mondayOfWeek_(week, year)` / `weekRange_` /
  `weekBounds_` take an optional year that defaults to this week year. Anything that
  pairs a year with a week uses the week year; dates (leave, birthdays, contracts,
  SMART goals, the org chart's quarters) keep the calendar one. The server's
  `yearForWeek_(wk)` decides the year of a bare week the page sends: week 51/52 in
  weeks 1–2 is last year's (so backfilling the week just gone in early January no
  longer lands on the new year), week 1 on the Sunday before next year's week 1 is
  next year's (a phone slightly ahead), anything else this week year's — all on
  Cambodia's calendar (`baseToday_`), not UTC. Reads with no year (`getData`, goals,
  check-ins, My Ministry) default to this week year. **Still clamped, on purpose:**
  when next year's 1 January is a Monday (2023→2024, 2029→2030) the last seven days of
  December are a 53rd week that is nobody's week 1, and they stay on week 52 of their
  own year — rare, and week 53 exists nowhere in the app. "Last week" from week 1 is
  still week 0 (nothing), as every January. Test: `tests/test-week-year.mjs`.
- **~4,000 Khmer strings are translated but unreviewed** (`PENDING_KM` in `km.js`). They
  are on screen now rather than sitting in English, which was Uriah's call, but nobody
  who speaks Khmer has read them yet. **Khmer review** (below) is how they get read.

## Prayer requests (☰ → Prayer, Oct 2026)
- **OFF since Dec 2026** (Uriah: "get rid of the prayer thingy … don't even know how we would use it"): `PRAYER_ON=false` (01-core.js) takes
  ☰ → Prayer away, so search and the quick apps don't offer it, and Wednesday intercession no longer points to it. The page, the
  handlers and every request are kept (`S.view='prayer'` still draws it); set the flag to true to bring it back. A Library note's
  🙏 Ask for prayer is unchanged (its count and "I prayed" live on the note).
- Share a request with **my campus**, **all of YWAM GP**, or **only my mentor** (an accepted
  one); `prCanSee_` decides, and the server only ever returns what you may see. "I prayed"
  is a count (`prayedN`, `iPrayed`) — who prayed is never sent. The asker marks it answered
  (with an optional line of thanks) or deletes it; an admin can delete too. Five a day each.
- `prayers` blob; open requests show for 60 days, answered for 30 (your own always), rows
  older than a year drop on the next new request. Not in the roster or any report.
- tests/test-prayer-ui.mjs.

## The verse of the day (teams/37-bible.js, Dec 2026, Andrew — step 1 of the Bible section)
"The same for everyone each day … everyone can comment in it if they wanted to write something or an encouragement for everyone
to see live and people can like it and react to it." Steps still to come: reading plans (chronological, own pace, themed —
Prayer and fasting, Unity, Humility, Gratitude, Identity), then reading groups and the link to the habit tile and check-in.
- **The verse**: `VOTD_LIST` in api.js (281 references, USFM book codes, `VOTD_BOOKS` names them) — `votdFor_(date)` picks one by
  the day of the year on Cambodia's calendar, the same for everyone on both campuses. Kept inside api.js on purpose: 59 tests copy
  api.js's own files one by one, so a new module would need adding to each.
- **The words are the ESV's**, through Crossway's API (`GP_ESV_KEY` in Netlify's environment — never in the repo; `GP_ESV_URL` is
  only for tests' stand-in): asked once a day by `votdText_` and kept in `votdText` (7 days), the key in the Authorization header,
  never sent to a page. Without a key, or when the ESV refuses, the words are the **Berean Standard Bible**'s (public domain;
  `VOTD_BSB` in api.js, all 281 verses, psalm headings taken off), so the strip always shows the verse — the boot's glance
  carries them, no call; `tr` says ESV or BSB and the pop-up shows it beside the reference, with "Berean Standard Bible
  (BSB), public domain." as its fine print. The Bible app link stays (`https://www.bible.com/bible/59/JHN.15.5.ESV`). With words comes `VOTD_COPYRIGHT`, which Crossway asks
  to be shown. Khmer readers open it in the Bible app for now.
- **The wall** (blob `votdWall` = {days: {date: {react: {emoji: [ids]}, comments: [{id, staffId, campus, text, at, react}]}}},
  `mutateKey_`, ten days kept): `votdComment` (≤280, `VOTD_PER_DAY` 5 a person a day, 300 a day), `votdReact(id | '' for the
  verse, emoji)` (❤️ 🙏 🙌 🔥, a tap again takes it off), `votdDelete` (your own, or an admin). Answers carry names and campus
  but **never ids**, and reactions only as counts plus whether I reacted. Any active staff on either campus; not applicants,
  students, guests or the board.
- **The page**: My Home opens with a slim strip (`votdStripHtml_`, `#votdStrip`, `[data-votd]`) above the dashboard card, and
  `bible` is an extra widget (`DASH_W_EXTRA`). Either opens the pop-up (`#votdRoot`, drawn without a render): soft glows, the
  verse, its reactions, Open in the Bible app / Read the chapter / Copy, the copyright line, then the live wall — write
  (`#votdIn`, `#votdSend`), react, take your own down. While it is open `getVerseOfDay` is asked every `VOTD_POLL_MS` (15 s);
  a redraw keeps typing, focus and scroll. The boot carries only a glance (`votdGlance_`: reference, link, kept words, count).
- **The verse on the strip, today's reading in the pop-up** (Dec 2026, Uriah: "put the verse there … when you click on it …
  the boxes for today's Bible reading … to click off"): the strip shows the verse itself (five lines); when the boot's copy has
  no words yet (nobody opened it today) and the ESV is on, `votdFill_` asks `getVerseOfDay` once, quietly, and puts them in.
  Under the verse the pop-up has **📖 Today's reading** (`votdReadHtml_`, `#votdRead`): each plan you are on, its day, each
  passage a box (`[data-votdtick]`, the Bible page's `bibTick_`) and its name opening the reader (`[data-votdread]`); on no plan,
  **Start reading the Bible in a year** (`#votdBibStart` → the year plan's page). bible-plans.js loads when it opens. Khmer §190.
- **The strip's colours drift slowly** (Dec 2026, Andrew): its three colour layers are 200% wide and wander (`votdStripDrift`, 22 s), the grain
  shifts (`votdGrainDrift`); none under reduced motion. The pop-up's glows already drifted (`votdDrift`).
- tests/test-votd.mjs (server, a stand-in ESV), tests/test-votd-ui.mjs. Khmer §184. sw.js SHELL v43.

- **What God spoke to me, who read today, the NIV and the Khmer 2005** (24 Dec 2026, Uriah; this replaces what is above where it differs): the
  pop-up is the verse (a tap reads its whole chapter there, `votdChOpen_` / `votdChHtml_`, `#votdCh`; on bible.com while `whole` is false), its
  reactions, **The Bible Recap**'s boxes for today (`votdReadHtml_`; someone not on the plan sees the day's by the calendar, `votdRecap_`, and the first
  tick starts `chron` from 1 January), **Read today** (`votdReadersHtml_`, `#votdWho` ← `votdReaders_`: active staff of both campuses with a tick today —
  name and face, never what; the page says so; an untick takes one off the day's log) and the wall, titled "What God spoke to me". The Bible app, Read the
  chapter, Copy and Reading plans buttons are gone. **Words** (`votdWords_`, `bibleText(…, lang)`): the NIV (YouVersion 111) and in Khmer the Khmer
  Standard Version 2005 (85), from the YouVersion Platform with `GP_YOUVERSION_KEY` (`yvAsk_` / `yvWords_`; licences accepted there by whoever made the
  key), else the ESV, else the BSB. **Both are copyrighted: their words live only in the server's memory for the answer's own max-age, never in a blob
  (nor the backup), and always go with their copyright line.** The boot then carries no words (`yv`); the page asks once a day a language
  (`votdFill_`), and its polls ask for the wall alone (`have`). bible.com links are the NIV's (`bibKmLink_` → KHSV). Khmer §306.

## The Bible: reading plans (teams/37-bible.js, Dec 2026, Andrew — step 2 of the Bible section)
"Read it chronologically, or if you choose to do it manually and custom, you can just check off as you go … ESV if possible …
themed plans: prayer and fasting, unity, humility, gratitude, identity." Step 3 (reading groups, Tuesday's check-in) is next.
- **The plans are data**: `public/bible-plans.js` (`GP_BIBLE`: `books` [code, English, Khmer, chapters], `plans`), **built, never
  edited**: `python3 scripts/build-bible-plans.py` from `scripts/bible/themes.json`. The year plan (`chron`, 365 days) is every
  chapter once in our own arrangement of the order things happened (Job beside Genesis, the psalms beside David's life, the
  prophets beside the kings, Paul's letters beside Acts), split evenly by chapters; the themed plans (`prayer`, `unity`,
  `humility`, `gratitude`, `identity`) and their daily thoughts were written for YWAM GP, Khmer drafts beside the English. A part
  is "BOOK c", "BOOK c-c2" or "BOOK c:v-v2" (USFM codes). Loaded when the page first opens (`bibLoad_`; in sw.js's PRECACHE).
  tests/test-bible.mjs checks the file is whole, is what the script makes, and agrees with the server's `BIBLE_PLANS` / `BIBLE_CH`.
- **Each person's own reading**: `bibleRead` = {people: {staffId: {plans: {id: {start, done: {day: 1 | [parts]}}}, own: {BOOK:
  [chapters]}, log: {date: ticks}}}}, `mutateKey_`. `getBible`, `bibleSave(op: start | stop | tick | own)`; the boot's `bible`
  (`bibleGlance_`, null until they read anything; `bibleRead` in BOOT_KEYS). Nobody else is sent it. A plan's day is days since
  its start + 1; the year plan offers "Start on 1 January" in December (else "Read with everyone — Day n") and "Start today".
- **The words**: `bibleText(part)` — the ESV through the verse of the day's key, verse numbers and paragraphs kept, and at most
  `BIBLE_CACHE_VERSES` (450) verses kept in `bibleText` for others reading the same day, as Crossway's terms ask; without a key
  the reader says to read it in the Bible app (a link at the passage) and come back to tick it.
- **The page** (☰ → 📖 Bible, `S.view='bible'`, `bibleHtml_` / `bindBible_`, `S.bib`): Today (🔥 days in a row and the week's
  dots, the verse of the day, each plan's day with its parts ticked `[data-bibtick]` and read `[data-bibread]`, the day's thought,
  "n days behind — catch up from Day d", own-pace progress) · Plans (tiles; a plan's page lists its days, `#bibStart`, Stop) ·
  own pace (`[data-bibbook]` → chapter buttons `[data-bibch]` that tick as you go) · the reader (`#bibReader`, `#bibMark`,
  `#bibNextPart`). **Reading anything today ticks the Bible reading habit** when it is one of theirs (`bibHabit_`). The `bible`
  widget shows the streak and opens the page; the verse pop-up has "Reading plans" (`#votdPlans`); search finds it.
- **The year plan is The Bible Recap's order** (Dec 2026, Uriah, who sent their 365-day sheet: "add the schedule automatically"):
  `scripts/bible/year.txt`, one line a day ("Num 14-15; Ps 90"), read by build-bible-plans.py, which fails unless every chapter of
  the Bible is there exactly once and no day has more than six parts. It replaces the even split described above; Day 1 is
  1 January, as their podcast runs. Only the references — none of their own text.
- **Khmer readers** ("if they click it in Khmer, show the verse in Khmer also"): in Khmer the verse's reference is written in
  Khmer (`votdRef_`, the book names of bible-plans.js) and the buttons open the Bible app on the **Khmer Standard Version**
  (bible.com's 85, `bibKmLink_` / `bibLink_`: **Read it in Khmer** `#votdOpenKm`, the chapter link, the reader's Open in the Bible
  app). **The Khmer words themselves are not in the app**: both Khmer translations (1954 and 2005) are the Bible Society in
  Cambodia's copyright and no free Khmer Bible exists (checked eBible and Door43, Dec 2026). With their written leave, the 281
  verses of `VOTD_LIST` could be kept beside `VOTD_BSB` and shown.
- tests/test-bible.mjs (server), tests/test-bible-ui.mjs. Khmer §185, §225. sw.js SHELL v44.

## Support raising (☰ → Support raising, or a quick app; Oct 2026 — a My Home tile until Nov 2026)
- **A partner's status is four explained choices** (Dec 2026, Andrew: "not quite sure which one … if they're already supporting
  you or if they're starting to support you"): "Are they supporting you?" (`supStatusPickHtml_`, `SUP_STATUS_PICK`, `.supOpt`,
  still `[data-supstatus]` and `#supStatus`) — 💚 Giving "They give now, or have said yes", ⏳ Asked "You asked and are waiting
  to hear", 📝 To ask "Not asked yet", ⏸ Paused "They gave before but have stopped". Khmer §183.
- Each staff member's ministry partners and monthly goal (US$), on their own staff record
  (`support`: { goal, partners[{ id, name, amount, freq month|year|once, status
  giving|asked|toask|paused, last, note, channel }], giving[{ id, name, amount, freq,
  channel, location, note }], mentorVisible }), `getMySupport` /
  `saveMySupport` (whole list, via mutateStaff_; max 300). **Private like debt**: never in
  the roster, staffProfile, admin or HR lists, or anyone's boot but your own (your boot has
  only your totals, `supportSummary`, for the My Home tile).
- **The mentor sees totals only, and only with consent** (`mentorVisible`, "My mentor can see
  these totals — never the names"): getMenteeLogs' `support` is `supportSummary_` — goal,
  pledged a month, % of goal, counts giving / asked / to ask, and how many to thank or
  follow up. Partner names never leave the person's account. Leadership sees nothing.
- Pledged a month = giving partners: monthly as is, yearly / 12, once not counted.
  "To thank or follow up": not paused and not in touch for `SUP_FOLLOW_DAYS` (90), or asked
  with no contact date (a giving partner without one — e.g. just brought in — isn't flagged).
- **We support** (Oct 2026, Uriah: "make the support tab include who we're supporting
  monthly"): the second tab, `giving` — the people and ministries the person gives to, by
  channel (via GP, via ABA …) and place. The top card then shows coming in / going out /
  kept a month (`givenMonthly`, own page only). **As private as the partners, and more**:
  in no summary — the mentor's totals are the partners' alone.
- **Bringing in a tracker** ("can you automatically put this into my profile"): the
  person's own Giving & Support Tracker (a Google Sheets PDF export, or its rows pasted)
  is read on the page — `GP_FIN.parseSupportTracker` in finance.js, pdf.js via
  `finPdfRows_` — from its two lists, "Monthly Support Received" (Channel · Donor / Church ·
  Monthly $ · Notes) and "Monthly Support Given" (Channel · Recipient · Location · Monthly
  $), a list running on to the next page without headings, each ending at its TOTAL
  (checked); the month-by-month trackers after them are ignored. Previewed, then "Add to
  my lists": same channel + name updates, new ones are added (partners as giving, monthly).
  Never commit anyone's tracker — tests/fin-fixtures.mjs `supportTracker()` is made up.
- **One tracker for a husband and wife** (Nov 2026, Uriah: "for the husband and wives … a shared support finance tracker …
  automatically link across their profiles"): a card at the top of the page (`supShareHtml_`, `#supCouple[data-supshare]`,
  `#supShareOpen` → `#supShareWho` / `#supShareAsk`; `#supShareYes` / `#supShareNo`; `#supShareStop`). One asks
  (`supportShareAsk(user, pin, staffId)`, pushed `supShare` → `?view=support`), the other says yes or no
  (`supportShareAnswer(user, pin, yes)`, pushed `supShareYes`); then both carry `supportLink = {with, state:'on', holder}` and
  their two lists are merged (`supMerge_`: same name + channel once, goals added) onto the asker's record — `supRecOf_` is the
  one place that picks whose `support` to read and write, for getMySupport, saveMySupport, the boot's `supportSummary` and a
  mentor's totals (their `mentorVisible` is the shared list's). `supportShareStop` ends it, each keeping a copy, or takes back
  an ask / says no. While asking: `asked` on the asker, `invited` on the other; nobody can ask someone who shares or has an
  ask waiting (`they_share`), and one sharing can't ask anyone else (`already_shared`). Nothing reaches anyone else.
  tests/test-support-share.mjs (server), test-support-ui.mjs. Khmer §164.
- **Language** needed nothing new: the "Language study" habit tile streaks, the weekly
  check-in has language hours, and the 1-on-1 check-in rates language 1–5.
- tests/test-support-ui.mjs (and the tracker parser in test-finance-parse.mjs).

## My finances (☰ and the 💰 Finance quick app on My Home; teams/34-myfinance.js, Dec 2026, Uriah)
"Make one of the main buttons on the home dashboard … a finance one, and put the support tracker in there … a place where they
can pay the base for their staff fees, and also how much they owe, and they can see who gave them support each month … a
personal budget … easy click here to pay the base, where it'll go to … ABA."
- **Where**: `finance` is the first locked quick app (`QA_DEFAULT`; a layout saved before gets it put first, and an old
  `support` quick app becomes it, `dashLayout_`) and a ☰ item (it replaced "Support raising"; `MENU_WHO.finance`). One page,
  `S.view='finance'`, tabs `S.mfTab` (`[data-mftab]`): **Overview** (tiles `#mfOwedTile` / `#mfGaveTile` / `#mfBudTile` /
  `#mfSupTile`, `#mfPayNow`, six months of support `#mfStrip`) · **Support** (the support raising page as it was,
  `supportHtml_(true)`, every id unchanged) · **Who gave** (`mfGaveHtml_`: a month picker `#mfPrevM` / `#mfNextM` / `#mfThisM`,
  each giving partner with ✓ their pledge `[data-mfgave]` or a typed amount `[data-mfrcv]`, not-yet first) · **Budget**
  (`mfBudgetHtml_`: support that came in counts as income, your own lines planned a month and typed per month `[data-mfact]`,
  "Left", ✨ the usual lines `MF_STARTER`) · **Pay the base** (`mfBaseHtml_`). `?view=support` (the couple's push) opens the
  Support tab, `?view=finance&tab=base` a tab. One `getMyFinance` call per open.
- **Who gave and the budget ride on the support record** (`cleanSupport_`: `received` = {'YYYY-MM': {partnerId: amount}},
  `budget` = {lines: [{id, kind in|out, name, amount}], actual: {'YYYY-MM': {lineId: amount}}}, 36 months, `mfMonthMap_` /
  `mfBudget_`), saved with `saveMySupport` — so a husband and wife who share the tracker share them (`supMerge_` joins them),
  and they are as private as the partners: only `getMyFinance` / `getMySupport` for the person send them.
- **What is owed is the finance office's own**: the A/R Ageing report in the finance tool (`fin2:<campus>.state.debt.people`,
  each name linked there to a `staffId`). `mfOwed_` reads only the rows linked to this person — and their husband or wife
  while they share the tracker — with the report's "as of" day and the five age buckets; no report → "hasn't put balances in
  yet", never $0. Nothing here changes a balance: the next report does.
- **A balance finds its person by itself** (Dec 2026, Uriah: "how much people owe … automatically push it to their profile"): `debtRows_` gives
  each row of the A/R report to the person the office linked, a spelling it keeps for them, else their own whole name (two words or more, exactly,
  only one person on staff with it, on that campus). Anything less sure waits for the office's Link tab — nobody is shown someone else's
  balance. `myDebtSync_` (after `fin2Save`, and hourly) keeps the totals in `myDebt`; the boot sends each person only their own (`staffDebt`) →
  **Profile & settings → 🏦 Staff debt** (`mfDebtCardHtml_`, `#profDebt`), a tap opens Pay the base. With no row it says "no balance under your
  name", never "nothing owed". This replaces "reads only the rows linked" above.
- **Pay the base**: the office (`finCanEdit_`) sets the base's ABA account name and number, the payment link ABA gives (https
  only, opened in ABA Mobile), a KHQR picture (shrunk on the phone, ≤400 KB) and a note — `basePaySave`, blob
  `basePay:<campus>`.settings. Staff see **Pay with ABA** (`#mfAbaLink`), the account with Copy, the QR with Save, the note.
  **I've paid — tell the office** (`#mfPaidOpen` → `basePayReport` {amount, date (last year, not ahead), how aba|cash|other,
  ref}, 10 waiting each) pushes the Finances office (`basePaid`) and lists it as "Waiting for the office"; the person can take
  a waiting one back (`basePayDelete`); the office sees its campus's reports under **For the finance office** on the same page
  (`#mfOffice`, `[data-mfmark]` → `basePayMark`) and sets how to pay there (`#mfOfficeOpen`).
- **📣 Updates** (the sixth tab, `S.mfTab='news'`, `mfNewsHtml_` / `bindMfNews_`; Uriah: "a little scorecard … from their
  scorecard for their ministries … easily communicate to their supporters … based upon their scorecard"): each ministry the
  person is in (main, other, leads — `mfMins_` from `mmOptions_`, not Campus Leadership's rows) with every metric that has a
  figure in the month picked, core numbers first (`mfScore_`: the base's entries from the boot, `baseR` / `baseRFor` +
  `ensureBaseYear` for another year — nothing new fetched or stored; a week counts in a month when its Monday or Sunday falls
  in it; the metric's own rule; ▲/▼ on last month), each a tick (`[data-mfpick]`, all on by default). Under it an update
  (`mfNewsBuild_`): "Hi friends! Here is what God did through {ministry} in {month}: • Metric: n …", the story and prayer typed
  (`#mfNewsStory`, `#mfNewsPray`), "Thank you …", their first name — English or Khmer at a tap (`[data-mfnewslang]`,
  `MF_NEWS_TPL`, metric names through BUILTIN_KM), editable (`#mfNewsText`; once edited it stops following, ↺ starts again),
  Share / Copy / Telegram / Email (`#mfNewsTg`, `#mfNewsMail`, links following the text) and **Keep this update**
  (`support.updates`, the last 24, `mfUpdates_`; "Updates you kept", open / copy / delete). The Overview has the month's top
  numbers and a way in (`#mfNewsCard`).
- **Next** (Uriah: "we'll eventually build it out"): the budget is a first, simple one; one-off income lines, savings goals and
  bringing the bank's statement in could follow.
- tests/test-my-finance.mjs (server and page). Khmer: docs/khmer-needed.md §167. sw.js SHELL v40.

## Your first 30 days (My Home, Oct 2026)
- For someone whose account is under `F30_DAYS` (45) old (`created`, now in the boot's own
  staff card — not the roster): a card above the goals with what makes a good start, every
  item read from what the app already knows — profile (photo, kind of staff, country), a
  mentor who accepted, the papers signed (`S.required.finished`), a first daily check-in, a
  first 1-on-1 held, FIGHT and Keeping Each Other Safe read, strengths, personality type,
  and reminders on (when the app has them and the phone can). Each row goes where it's done.
  Gone when all done, after 45 days, or "Hide this" (this phone, `gp-f30-hidden`).
- tests/test-first30-ui.mjs.

## Reminders — web push (Oct 2026)
- **Off until an admin turns them on**: Admin → Reminders → "Turn on reminders for the app"
  (`adminSetUpPush`) makes a P-256 key pair once and keeps it in the `pushKeys` blob,
  server-side only. GP_VAPID_PUBLIC / GP_VAPID_PRIVATE (raw base64url) / GP_VAPID_SUBJECT in
  Netlify's environment win if set. No keys → the boot's `push` is null and nothing shows.
- **Per phone**: Profile & settings → Reminders. iPhone needs the app opened from the Home
  Screen (iOS 16.4+), and says so. Subscribing uses the boot's public key; the server keeps
  `{ staffId, endpoint, p256dh, auth, lang }` in `pushSubs`, only for push services in
  `PUSH_HOSTS` (FCM, Mozilla, Apple, Windows) over https — so a subscription can never point
  the server elsewhere. Max 5 phones each. Prefs on the staff record (`push`: hour 05–22,
  daily, oneonone, admin, hr) — never in the roster.
- **netlify/functions/reminders.js, hourly** → `runReminders` (exported from api.js): each
  person whose hour it is (Phnom Penh) gets ONE notification listing what applies — today's
  check-in not in (daily); a mentee with fewer than 2 1-on-1s held this month, Mondays from
  the 8th (oneonone); sign-ups / moves into Campus Leadership waiting (admins); contracts
  ending soon, Mondays (HR). Nothing to say → nothing sent. `pushRun` stops an hour sending
  twice; a 404/410 from the push service drops that subscription.
- **No library**: VAPID (RFC 8292, ES256 via node crypto, `vapidJwt_`) and aes128gcm payload
  encryption (RFC 8291, `pushEncrypt_`). The notification text is `PUSH_TEXT` in api.js (en +
  draft km, chosen by the phone's language at subscribe time) — not km.js.
- sw.js shows it (`push`) and opens/focuses the app on a tap (`notificationclick`).
- tests/test-reminders.mjs (decrypts as a phone would, verifies the signature),
  tests/test-reminders-ui.mjs (a stood-in PushManager).

## Khmer review (☰ → Language → Khmer review, Oct 2026)
- For staff an admin ticks as **Khmer reviewer** (`kmReviewer`, Admin → staff) and admins
  (`isKmReviewer_`). One draft at a time from PENDING_KM (minus anything already in
  REVIEWED_KM): the English, the draft Khmer, where it is used, ✓ **Reads right** or
  ✏️ **Fix it**; Back / Skip; filters Not checked yet · Fixed · Reads right · All; search.
- Server: `getKmReview` / `saveKmReview(key, 'ok'|'fix'|'clear', km)`, one row per string
  in the `kmReview` blob (`{ key, verdict, km, by, byName, at }`). A fix must contain Khmer
  and keep exactly the English's `{placeholders}` (`kmSlots_`) — checked on both sides.
- **A fix is live for everyone at once**: the boot's `kmFixes` → `gpKmFixes_` writes them
  over BUILTIN_KM. That is a correction made by a person who reads Khmer, so it beats the
  draft; it is still not in REVIEWED_KM until it is built in.
- **Building in** (what makes it permanent, and the only bulk way into REVIEWED_KM): an
  admin taps "Download the checked phrases" (khmer-review-<date>.json) and a developer runs
  `node scripts/apply-km-review.mjs <file>` — "reads right" moves the draft as it is, a fix
  moves the reviewer's Khmer; both leave PENDING_KM. Commit km.js after.
- **Gemini, run by hand** (Nov 2026, Uriah: "run all of the Khmer through Gemini"): `scripts/gemini-km.mjs` re-translates
  PENDING_KM with the person's own `GEMINI_API_KEY` on their own computer (`--list-models`, `--dry-run`, `--limit`, `--model`,
  `--redo`), REVIEWED_KM sent as the glossary and never touched; answers go to `km-gemini.json` (gitignored, resumable),
  refused when the {placeholders} differ or there is no Khmer; `--apply` writes them into PENDING_KM in the file's own
  spacing. Still unreviewed after it — nothing moves into REVIEWED_KM.
- **Gemini, on the server** (Dec 2026, Uriah: "retranslate the app with Gemini … the one that did the audio"): a one-time job with
  the base's own `GP_GEMINI_KEY`, as the Library's recordings are made. `netlify/functions/km-gemini-lib.js` (`runKmGemini`,
  `KM_GEM_RUN` names the job — raise it to run again), `km-gemini-background.js` (the run, 11 minutes, then it asks itself to carry
  on) and `km-gemini.js` (GET: where it stands; `?out=1` the answers). The hourly reminders start it and carry on a run gone quiet
  (`kmGeminiNudge`); Gemini's limit is waited out 25 minutes, never spun on. Only PENDING_KM is sent (REVIEWED_KM goes as the
  glossary), in batches of 40; an answer is kept only with Khmer in it and the English's exact {placeholders}. **It changes nothing
  phones show**: the answers wait in the 'gp-audio' store (`kmgem/out`); a developer saves `…/km-gemini?out=1`'s `out` as
  `km-gemini.json` ({en: {km, model}}) and runs `node scripts/gemini-km.mjs --apply`. Still unreviewed after it.
  tests/test-km-gemini.mjs (a stand-in Gemini).
- "Where it is used" comes from `public/km-notes.js`, built from docs/khmer-needed.md's
  headings by `node scripts/build-km-notes.mjs` (a hash of the English → section). Run it
  after adding a section to the doc. Loaded only on this screen.
- tests/test-km-review-ui.mjs.
- **The job-focus paragraphs are still English.** `public/jobfocus.js` (the KPI
  guide's one-line descriptions now have pending Khmer, in-app) carries 28 ministries' worth of prose — that is content rather
  than interface, it is long, and it reads as teaching material, so it wants a person
  writing it rather than a translation of the English.

**The habit grid is drawn from a config only the server can confirm.** The picker
writes the new list into `S.habits` and renders from it at once, but the server
only hears about it through `saveMyHabits`. If that never lands, the page is
drawing a habit the server has never heard of — and from there every daily save
cleans the tap against the config the *server* holds (`cleanHabitMap_`) and
answers with that same config, so the tile disappears from under the finger and
the next press lands on whatever slid into its place. So `_habitCfg` remembers
the last acknowledged list, `pushHabits()` puts it back and says so when a push
fails, and every response's habit config goes through `adoptHabits()` — which
declines while a change of our own is still in flight, because that answer is
older than what we asked for. `test-habit-config.mjs` holds it.

**A slider must not be a place the page won't scroll.** Every full-width control
is somewhere a thumb lands, so `touch-action` on one decides whether the page can
be scrolled from there. `none` forbids panning outright and `pan-x` permits only
the horizontal axis — both were in place, on the Health tab's 1-10 sliders and on
My Database's chip strip, and both read as "the app doesn't scroll on Android".
A horizontal control takes `pan-y`; a horizontal scroller takes `pan-x pan-y`.
Never `none`. The second half is that the browser moves a range input's value on
touch *down*, before it knows the gesture was a scroll — so scrolling past a
question answered it, and scrolling past Weekly Goals saved it. Every range input
goes through `gpSlideGuard()`, which puts the value and the caller's own state
back when the gesture turns out to have been a scroll. `test-touch-scroll.mjs` reads the
rules off computed style and drives the guard from the event sequence a real touch
produces. It also tries the gesture for real through CDP, but only after checking
that the same swipe can scroll plain page at all — Chromium 141 scrolls from a
dispatched touch sequence and 151 does not, so that layer reports skipped rather
than failing. A test that only passes on one browser build is the same problem as
one that only passes on one machine.

## Things that made the app fail to load (don't reintroduce)
Each of these looked harmless and took the whole page down. `test-degraded.mjs`,
`test-storage.mjs` and `test-firstrun.mjs` exist to keep them fixed.
- **A render-blocking font.** A pending stylesheet blocks script execution, so an
  `@import` of Google Fonts held JS for 8s on a slow connection. All three pages now load
  fonts with `media="print" onload="this.media='all'"`. `audit-paint.mjs` asserts first
  paint stays under ~200ms even with the CDN hanging for 12s.
- **A third `<script src>`.** The error boundary treats a failed script as fatal, so
  extracting `logo.js` broke production. Optional scripts carry `data-optional` and the
  boundary skips them — and anything they define must be reached through a guard
  (`logoImg()`), because a bare `GP_LOGO` in a string is a ReferenceError.
- **Reading `localStorage` unguarded.** With storage blocked, `getItem` and `setItem`
  *throw* rather than returning null. `state` was being built from a bare `getItem`, so
  the page rendered nothing at all; `afterLogin()` wrote the session before anything else,
  so logging in silently did nothing but show "Connection problem". Both pages now go
  through `lsGet`/`lsSet`/`lsDel` — losing a saved preference is fine, losing the page is not.
- **A dead cache key deciding the language.** Khmer used to be fetched into `gp-km-v2`;
  nothing writes that key any more, but the read was still there with an English fallback,
  so every data load quietly reset a Khmer reader to English while the toggle still read
  ខ្មែរ. The dictionary ships with the page now — there is nothing to wait for.
- **A malformed request body.** `HANDLERS[body.fn]` threw on a bare `null` body (500) and
  resolved `fn:"constructor"` to `Object` and called it. Dispatch now needs an own
  property that is actually a function, and anything else is a 400.

## Deliberately NOT built
- **No Bible reading plan.** The team works through The Bible Recap together in a
  dedicated Bible app, so tracking day-by-day readings here would only duplicate it.
  Bible reading is simply one of the habit tiles with its own streak. A `bible-plan.js`
  with position tracking existed briefly and was removed — don't rebuild it.

## On the horizon (not yet built)
- **One page instead of two.** `index.html` and `teams.html` are converging: they now
  share `logo.js`, `km.js` and `taxonomy.js`, the same loading coin, the same header
  mark, and the front door hands off between them. The end state is a single page where
  the dashboard and your own space are two views, not two files. Whenever you touch
  chrome on one page, do the same on the other — the visible gap between them is the
  thing being closed.
- **The campus lock.** Logging is currently *defaulted* to your own campus, not locked
  to it (see The front door). Turning the default into a rule is blocked on staff who
  have no account yet: today it would lock them out entirely. Revisit once the roster
  is close to complete.
- **Server-side auth on `saveEntries`.** The account gate is UI-only. Pass the staff
  username + PIN through `saveEntries` and check them in `api.js`, so an unattributed
  number can't reach the blob at all. This is also what makes the campus lock real
  rather than cosmetic.


**Dates in tests** (`tests/clock.mjs`): a browser test whose fixtures depend on today must
build them from `testNow()` and pin the page to the same moment with `pinClock(pageOrContext,
now)` before the first goto (time is shifted, not frozen). Count quarters the app's way —
`quarterOf(weekOf(now))`, 13-week blocks of the week number — never from the month: on
28 Sep (week 40) the app is in Q4. A test whose fixtures are one fixed scenario pins itself
(`testNow('2026-08-12')`, as test-base does); one that should hold on any day uses
`testNow()` and is checked at the edges with `GP_TEST_NOW=YYYY-MM-DD node tests/<file>`.
A fixture that pairs a year with a week takes it from `weekYearOf(now)`, not
`getFullYear()`: on 30 December 2026 `weekOf` is 1 and the year is 2027.
**Checked over the year end (Dec 2026)**: the whole suite was run with the clock moved to 27 and 29 December 2026 and
2 January 2027 (Node and every browser page shifted by a `--require` preload). Two app fixes came of it: a row with no
`year` and no date now counts in the week year when `GP_LEGACY_YEAR` is unset (`legacyYear_` → `thisWeekYear_()`; it was
the calendar year, so on 28–31 Dec those rows dropped out of every read), and the preview's made-up numbers and
check-ins include this week (`demoData_`; in week 1 it had none). Everything else was tests: ones counting weeks or years
by the calendar now use clock.mjs's `weekOf` / `weekYearOf`; ones that are one fixed scenario (dates written in, Q4 2026,
"last night") are pinned — `pinNodeClock(iso)` for a server test (before api.js is imported), `await pinAll(iso)` for a
browser test (the test and every browser page it opens) — to 20 Nov 2026, so they pass on any real date. A test that sets
the page's clock itself (`page.clock`, e.g. test-backup-ui) must not also use pinAll.
- **Structure: the next quarter can be saved early** (`nextQuarter_`, `structIsNext_`, `structIsLive_` in teams.html): it shows the live chart like the current quarter, with "Save Q{n} {year} structure early" for admins, so the base can set up a quarter while planning it a couple of weeks ahead. Q4's next is Q1 of next year (the year picker then offers next year). The server already took any quarter from an admin.
- **Structure: staff who are students for a quarter** (`saveStructurePlan`, blob `structurePlans`, one row per campus / year / quarter: `students: {staffId: 'dts'|'dbs'|'bcs'|'sms'}`): set by an admin from Structure on the current or next quarter ("🎓 Students in Q4 2026"), for that quarter only — profiles are untouched. The chart moves them out of their ministry into a "Students this quarter" box by school; `saveStructure` writes `student` onto each snapshot person, and changing the plan updates a snapshot already saved. `getStructure` answers with `plan`. Portal applicant accounts are never on the chart: `saveStructure` skips them and `structPeopleOnly_` drops them from snapshots saved before that rule.
- *(Nov 2026: now "Leadership's rocks" — `leadershipRocksHtml_`, `#leadRocks`, `[data-leadrocks="<campus>"]` — and "Every department's rocks" for admins, `rkAdminHtml_`.)*
- **Leadership OKRs for everyone (Oct 2026, Uriah)**: the OKR tab of My Ministry shows a read-only
  "🧭 Leadership OKRs" section (`leadershipOkrsHtml_`, `#leadOkrs`, `[data-leadokrs="<campus>"]`):
  Campus Leadership's objectives for this quarter, your campus first, drawn with
  `okrCardHtml(o, R, false)` — no slider, no − / +, no Edit or Delete. Not shown to Campus
  Leadership (theirs are editable above) or admins (every department's, editable, below). The server
  already sent every objective to everyone (`getData`), and `okrWriter_` keeps writes to your own
  campus and department, so nobody else can change them.
- **Admins write every OKR** (`okrWriter_`): an active `isAdmin` account has the leader code's reach, so `saveObjective` / `deleteObjective` take its payload's campus and department. On the OKR tab, "Every department's OKRs" is editable for admins: Edit / Delete and the hand-tracked % on each card (cards sit inside `[data-okradmin]`, which is how Edit knows to keep that objective's own campus / department in `S.okrAdmin`), plus "+ New objective" with a campus and department picker. Everyone else stays pinned to their own campus and department.
- **A 'people' question** (form type `people`: a list of `{name, email, phone}`, add as many; optional `addLabel`): the team form's `coLeaders` ("Co-leaders", "+ Add a co-leader"), right after the team leader. Server `cleanPeople_` keeps rows with a name (up to 20, trimmed and cut); required means at least one. Page `peopleInputHtml_` / `bindPeople_` write through `ansStore_` like the trip, so it works in the applicant's form and in staff answer editing.
- **Structure is its own arrangement, separate from profiles** (`place` in each `structurePlans` row: `{staffId: {dept, ministry}}`): an admin taps "✏️ Arrange Q4 2026" on the current or next quarter, then drags a person (pointer events — mouse or finger; chips get `touch-action:none` while arranging) onto a ministry (`[data-drop="Dept|Ministry"]`), the Campus Director box or a department's Overseer spot, or taps them for the Move picker (`structMoveHtml_`). Each move saves at once via `saveStructurePlan(…, students, place)` — pass `null` for the part you are not changing; moving someone back to their profile's place drops them from the map; "Back to profiles" clears it. Profiles are never written. A quarter with no plan starts from the latest earlier arrangement (`planFor_` → `inherited`, `from`); students never carry over. The chart (`orgChartHtml_(campus, roster, students, place, arranging)`) and `saveStructure` both apply the arrangement; changing it updates a snapshot already saved. Leads (crowns) still come from profiles.
- **A mentor looks back at any week** (`mentorHtml`, `S.menteeWeek`): a ‹ Week N › picker on the mentee page (opens on their newest check-in week; "Back to the latest check-in"; the list of weeks is tappable). The check-in (against the one before it), habits (that week's days against the week before), weekly goals and daily logs all follow the picked week; a week without one says so. The server already sent the whole year (`getMenteeLogs`).

## Students in the GP app (Oct 2026)
- **Profiles from SR Hospitality.** ☰ → Operations → 🎓 Students (`canStudents_`: admin, HR, Hospitality,
  portal staff) lists who is booked as `category:'student'` now (`studentsList`). **Make profile**
  (`studentMakeProfile`) makes a student candidate (stage arrived, `source:'hospitality'`) with
  `portal.invite.token`; **Copy invite** copies `portal.html?join=<token>`. On that page the student signs
  in with Google (`portalJoin`) → an applicant account linked to the profile; the invite is spent.
- **The portal** for a student is only their application and **📱 Go to GP app**, which saves
  `gp-student` and opens `teams.html?student=1` — no tabs (`studentPortal_()` hides `#applicantNav` and
  keeps the view on status; their team, strengths, schedules and resources are in the GP app).
- **Student mode is the real app**, same look, fewer parts: tabs My Home / Schedules / Library; My Home =
  hello + this week's schedule, weekly goals, habits, mentor, About me (strengths). No bell, no health,
  ministry, base, check-ins or support raising.
- **Their data never touches staff data.** Every call goes through one door, `studentCall(u,pin,fn,args)`,
  with an allowlist (`STUDENT_FNS`, mirrored client-side as `STUDENT_FNS_C`; anything else answers
  `{ok:false,err:'student'}` without a request). Writes go to the blob `stu:<accountId>` only. Schedules
  are read-only and published weeks only. Staff handlers still refuse applicants.
- **Mentors are Leadership Development only** (`STU_LD_DEPT`), names and photos only. A request sits in
  `stuIndex`; the mentor sees it on their Mentorship page (🎓 Students) and accepts or declines
  (`respondStudentMentor`). 1-on-1 forms for students are not built yet.
- *(Nov 2026: students are in **HR → 🎓 Students** now, for HR and admins — see "Admin looks after the app; HR the people on the base". "Admin → Students" below reads "HR → Students".)*
- **Admin → 🎓 Students is the one place for students** (admins only): who is staying now with Make
  profile / Copy invite (`stuStayingHtml_`, shared with ☰ → Students for HR/Hospitality), then each school,
  with **School finished? Archive these profiles** (`studentsArchive`: candidates archived, their GP app
  closes, the portal account stays). The old Arrivals & departures is split into two plain Admin cards:
  **Staff sign-up link** (`groups`) and **Archive several people** (`leaving`) — both staff only.
- **Admin → 🎓 Students** (admins only): every student profile by school (`studentsAdmin`), one student's
  mentor, goals (last/this/next week), habits, strengths and Library (`studentAdminView`), and **See their
  app**: their real student app, read only (`S.stuPreview` — `run()` sends nothing, Library marks are
  theirs and in memory; Back to Admin reloads as yourself, back on their profile via `gp-stu-back`).
  **👁 Preview the student app** at the top of Admin → Students opens the same read-only preview for a
  made-up Sample Student (`stuSampleView_()`: LD mentors from the roster, default habits, the schedules
  you already have; `gp-stu-back='sample'` brings you back to Students). In any preview, `getDuty`
  answers from the boot's published weeks, so Schedules show what the student would see.
- Tests: `tests/test-students.mjs` (server, the door and the access checks), `tests/test-student-app-ui.mjs`.

## GP Tasks (Oct 2026, Uriah: "much simpler, very much like Google Tasks")
- **A new task is made once** (Oct 2026, Uriah: "GP Tasks sometimes produces multiple tasks when
  creating a task"). Two ways it used to double: a second tap (or Enter, then Save) while the
  first was still on its way, and trying again after an answer the phone had given up on (the
  server had saved it). Now the form (`S.gtNew`, `S.gptAsk`) is marked `saving` until the
  answer comes — the button says "Saving…" and further taps do nothing — and it carries a
  one-time code `rid` for its life. `saveGpTask` keeps `rid` on the task it makes; the same
  `rid` from the same person again returns that task (`again: true`) instead of a new one.
  The code never goes out to a phone (`gptTaskOut_`). tests/test-gp-tasks.mjs and
  tests/test-gp-tasks-ui.mjs (a slow server; an answer lost on the way).
- **Oct 2026, second pass** (Uriah: "more fluid, like Google Tasks"): no "For me" tab — everyone has
  **My Tasks**, a personal list the server makes on first `getGpTasks` (`gptMain_()` = your oldest
  personal list — titled **Inbox** since Oct 2026, Uriah: "like an inbox"; whatever it was called
  before — "My Tasks", or one someone made, "Personal" — it is renamed once on the next load,
  `inboxKept` marking that, and the client always labels the main list Inbox; no Rename for it). **The Inbox is your own quick tasks plus everything given to you** from
  any list (and what you asked other ministries for), each with where it came from (`gptChipName_`
  chip); the task stays in its own list. **Filing**: drag a given task onto one of your own lists and
  it sits there for you alone — `fileGpTask(id, listId)` → `task.filed[you] = { list, order }`
  (`gptFiledIn_`, `gptGiven_`); `orderGpTasks` on your own list keeps given tasks' places in
  `filed` too. Lists you can't otherwise see are never tabs (`onlyAssigned` lists only carry names).
  **Sharing a whole list** (Oct 2026, Uriah: "so we can both be using it together"): the owner of a
  personal list names people in ⋮ → "Share list with someone…" (`#gtShareList`, a sheet with the people
  picker; `shareGpTaskList(id, members)`, owner only, campus people only, max 20, pushed `listShared`);
  `list.members` — they see it as a tab ("Shared by Cora"), add, tick off and give out tasks in it
  (`gptMember_` in `gptIn_`/`gptSees_`/`gptEdits_`), but cannot rename, recolour, share on or delete it.
  **The people picker with a search box** (`ppickHtml_`, `bindPeoplePick_`, `PPICK` by key, `S.ppick[key].q`;
  `ppickPeopleFor_(L)` = the campus, the list's own people `first` and grouped) replaces every staff
  `<select>` the app had for picking a person: GP Tasks assign (new task `key:'new'`, open task `'det'`),
  the share sheet (`'share'`), the leadership board's card owner (`'lead'`) and task owners
  (`'lt:<card>:<task>'`, via `window.gpLeadChangeTask_`), the Teams DB "who is walking with them"
  (`'cand'`). The old selects stay in the DOM hidden (`data-lf="owner"`, `data-ltowner`, `data-cf`) so
  the forms' field readers still work. Rows: `[data-ppickit="key|id"]`, chips `[data-ppickrm="key|id"]`,
  the box `[data-ppickq="key"]`; until you type, only the `first` group shows (or the first few).
  **A ministry's list shows only its own tasks** (Nov 2026, Andrew: "if I make a task in teams and assign it to someone,
  it only shows it in the teams task list"; this replaces October's "a ministry's page also shows what its people were
  given in other lists"): a task given to someone is in its own list and in that person's Inbox — never in the other
  ministries' lists they belong to.
  **The year shows on a day outside this year** (`gptDateFmt_`): task chips, day dividers, calendar labels.
  **‹ › on the list's head** (`#gtPrevList`/`#gtNextList`, `.gtListNav`, greyed at the ends) step through
  the lists like the swipe (Andrew, Oct 2026: "the slide isn't working the best — small arrows?").
  **An open task says where it came from** (`gptOriginText_`, `.gtOrigin`; Andrew, Oct 2026: "I didn't
  add that — who put that in?"): "Added by {name} · {date}", then "from a card on the Leadership board"
  (`leadId`/`cardId`), "from a mentor 1:1" (`ooId`) or "from {ministry}" (`from.label`).
  **No list is ever called "Tasks"** (Andrew, Oct 2026: "why 3 lists named Tasks?"): "Ask another
  ministry" into a ministry with no list makes its designated list through `gptMinList_` (named after
  it; it used to make one called "Tasks"), `gptEnsureLists_` renames any ministry or department list
  still called "Tasks" to its own name once, and "＋ New list" refuses an empty name.
  **Sheets and the phone keyboard** (Andrew, Oct 2026: "the keyboard covers the name"): the keyboard
  watcher in 11-bind-boot.js (`gpKeyboardWatch`, visualViewport) sets `--kb` on `<html>` to what the
  keyboard covers (innerHeight − vv.height − vv.offsetTop, 0 when it is down); `.gtSheet` and
  `.schedSheet` sit at `bottom:var(--kb)` and cap their height to fit above it, and a box focused inside
  a sheet is scrolled into the sheet's view once the keyboard is up. Tests set `--kb` by hand.
  **Day dividers** (Andrew, Oct 2026, "like Google Tasks"): `gptDayGroups_` splits a list's open tasks
  into Requests, Overdue, Today, Tomorrow, each later day ("Thu, 23 Oct"), then No date (`.gtDay`,
  `data-gptday`); a list with no dates at all stays plain. Within a day it is still your order. Dragging
  a task under another day's divider gives it that day (`Now due …`; under No date it loses its date) —
  the order is saved first, then the day, one after the other, so neither save loses the other.
  **Swipe** sideways anywhere on the tasks page (bound once on the box around `.gtBar`; the direction is
  locked within the first 10px — sideways keeps the browser from scrolling (`touchmove` non-passive,
  preventDefault) so it can't take the gesture and cancel the touch, and `touchcancel` still finishes;
  ≥50px; not from the tabs row, a grip, a sheet, the wheel or a field; the lists read at swipe time) for the next
  or previous tab (`gptGoList_(id, 'L'|'R')`, a short `.gtSlideL/R` animation). The row of tabs keeps its
  scroll across renders (`S.gtTabsScroll`, from its scroll events — it used to jump back to the start,
  hiding the highlight, and then to the front); only a tab off an edge is nudged just into view at that edge.
  **⋮ is a wheel** (`#gtWheel`, `gtWheelLayout_`, `bindGtWheel_`): the items sit on a half-circle arc along
  the right edge, the middle one grown, like the macOS dock; spin it with a finger or the mouse wheel
  (on the wheel or the scrim), a resting mouse grows the item under it. The items are placed by
  transform alone (`translate3d … scale`, never top/right — a layout per frame lagged); while a finger
  or the wheel moves it (`gtWheelSpin_`, one layout per animation frame, `.spinning`) there is no eased
  transition and the backdrop blur is paused (six moving blurs stuttered on phones); the snap at the
  end (`.snap`) eases and brings the glass back. Item ids are unchanged
  (`#gtRename`, `#gtShareList`, `#gptListDelete`, …) and all items are on screen when it opens. In tests,
  close it with `page.click('#gtMenuScrim', { position: { x: 16, y: 60 } })` — the middle of the screen
  is covered by the grown item. The round ＋ is left out while the wheel is open.
  **Inbox → This week** (Nov 2026, Andrew: "show the tasks for the current week from all of the task lists so that you
  can see which ones overlap"): the Inbox has an **Inbox | 📅 This week · n** switch (`#gtInboxSeg`, `[data-gptweek]`,
  `S.gptWeek`); This week (`gptWeekHtml_`, `#gtWeek`) is Monday to Sunday (`gptWeekRange_`), each day
  (`[data-gptweekday]`; a day gone by only while something is still open on it) with the open tasks due that day from
  every list you have as a tab (`gptLists_(null)`, leadership's filter applies) and what you were given
  (`gptWeekTasks_`), each with its list's chip; "n tasks" on a day with two or more (amber from four), "⚠️ Same time as
  another" when two share a time (`.gtClash`). Rows tick and open as anywhere; no grip (`gtItemHtml_(x, L, {noDrag})`).
  **Light or dark** (Andrew: "in the GP tasks, add a light or dark option"): a 🌗 / ☀️ / 🌙 button (`gptThemeBtnHtml_`,
  `[data-gptheme]`, `bindGptTheme_`) cycles Auto → Light → Dark — the same `gp-theme` as Profile → Appearance
  (`applyTheme`) — beside the Calendar | Tasks toggle (`.ctRow`) and in the GP Tasks app's header (it has no Profile).
  **Arrange lists…** (`#gtArrange` → `#gtArrangeSheet`, `data-gtarr="id|±1"`): ▲ ▼ per list, saved through
  `saveGpListOrder` like dragging a tab — for the many who won't know a tab can be held and dragged.
  **The red number** (`.gtBadge`) on the Inbox tab and My Home's GP Tasks row = `gptInboxCount_()` /
  `gpTaskInfo.inbox`: the Inbox's own open tasks plus what you were given and haven't filed elsewhere.
- **A ministry's GP Tasks is the same page** (Oct 2026, Uriah: "like the personal GP Tasks, just that
  ministry's tasks — for all of the ministries"): My Ministry's "Ministry Tasks (n) ›" row
  (`mtFoldHtml_`, `#mtToggle`) opens `S.view='tasks'` with `S.gptPageScope={dept,min}` (01-core
  renders `gptPageHtml_(S.gptPageScope)`), titled "GP Tasks · Cafe", only that ministry's list, the
  round ＋, ← My Ministry. `gptOpenPage_` clears the scope.
  **Subtasks** (`subs: [{id,text,done}]`, `gptSubs_`, max 20): added in the sheet (Enter adds), shown
  under the row, tickable there. **Drag and drop** (`gptDrag_`, mouse or finger): a task by its grip
  up or down — `orderGpTasks(listId, ids)` sets the list's `order` ("My order" sort, `gptSort_`) — or
  onto another list's tab (`saveGpTask {listId}`); a tab after a short hold — `saveGpListOrder(ids)`
  → `staff.taskListOrder`, each person's own, returned as `listOrder`. The leadership row has no
  Ministry Tasks tab any more — the Board is the place, and its tasks reach GP Tasks.
  **A mentorship 1:1 with its time set is a task in both people's My Tasks** (`gptFromOneOnOne_` on
  `respondToOneOnOne` with a time, `setOneOnOneTime`, `saveOneOnOneNotes` when held; `ooId`/`ooFor`
  on the task; "1:1 with Sokha", the day and time; done when held, gone when declined). **A personal list is its owner's alone** (Uriah: "it's only to assign tasks, not
  lists" — after Vannak's shared list showed up in his): no share option anywhere, `gptSees_` ignores
  the old `shared` flag, `saveGpTaskList` no longer sets it. What reaches someone else is a task
  assigned to them, in their My Tasks with the list it came from. ＋ adds into the open list (no list chooser); **＋ New list** is a small sheet (name,
  and whose it is — inside My Ministry's fold it is that ministry's, no choice). The fold shows only
  that ministry's lists (`gptLists_(scope)`: ministry lists for a ministry, dept lists for a dept —
  never personal). Icons are line SVGs (`GPT_SVG`, `gptIc_()`), not the ✅ emoji — also on My Home's
  row, the Weekly Goals button and the leadership tab. `body { min-height:100dvh }` in teams.html keeps
  a short page reaching the bottom bar (the dark page edge used to show above it).
- **One list a ministry, never two** (Dec 2026, Andrew: "why are there duplicates of the same ministry task lists?"): two phones
  opening GP Tasks at once could each make a ministry's list, and a list kept under an old name (Base Leadership, a ministry that
  moved department) became a second one. `gptMergeDupes_` (in `getGpt_`, so every read and write sees it; `getGpTasks` writes it
  back): lists of the same campus, kind, department and ministry that are the ministry's own (its name, "Tasks", Leadership team —
  or the same name as each other) are joined into the oldest, the others' tasks and anyone's filing moving into it, a colour taken
  over. A list someone named differently ("Cafe jobs") stays. `gptListsMoved_` now brings every ministry / department list up to
  today's names on every campus. An admin sees both campuses' lists, so the other campus's says so (`gptTitle_`: "Cafe · Poipet").
- **Designated lists (Oct 2026, Uriah: "each ministry has its own designated task list")**:
  `gptEnsureLists_` on `getGpTasks` makes My Tasks and, for each ministry the person is in or leads,
  that ministry's one list named after it (`gptMinList_`); Campus Leadership's is one department list,
  **Leadership team** (`GPT_LEAD_LIST`). The client offers ＋ New list for personal lists only; a
  ministry has its one list (no New list inside My Ministry's fold). Tabs and list heads carry a kind
  icon (lock = personal, people = ministry) and the ministry's head says "the ministry's list: add
  tasks and give them to its people". **Ask another ministry** picks the ministry from a list by
  department with a search box (`data-gptaskmin`), not a select.
- **A board card is for a department, not a ministry** (Oct 2026, Uriah): `taskMin` is `'Dept|'`,
  the card's task lands in the department's list (`gptMinList_`, named after it) given to the person;
  the department's director hands it on to a ministry leader in GP Tasks (it lands in their Inbox).
- **The leadership board's little tasks are GP Tasks** (`gptFromLeadTask_` on `saveLeadTask`, in the
  Leadership team list, `leadId` on the task; the board is the source for text, owner and day; done
  goes both ways — `gptLeadDone_`; `deleteLeadTask`/`deleteLeadCard` drop them, `deleteGpTask` on one
  drops it off the board — `leadDropTask_`). The tasks already on the board before this link are
  brought in once per campus on the next `getGpTasks` (`gptSyncLeadBoard_`, stamped in
  `gpTasks.leadSynced[campus]`, no pushes). So the owner sees it in My Tasks with its day.
- **teams/12-tasks.js** (loaded before 11-bind-boot.js; in sw.js's shell) and **GP Tasks** in api.js;
  one blob `gpTasks` = `{ lists, tasks }`. A list is a ministry's (`scope:'ministry'`, dept + ministry),
  a department's (`'dept'`), or personal (`ownerId`; `shared` is an old flag, no longer honoured). A task:
  title, notes, `due` + `time` (a time needs a day), `assignees` (`assignedAt` per person), `status`
  open | request | declined, `from {id,label}` when it came from outside the list, `cardId`.
- **Who sees what** (`gptSees_`): a ministry's list — its people and leaders (`memberOf_`, `leads`);
  a department's — the department; personal — the owner only; **Campus
  Leadership and admins every list on the campus** (`gptAll_` = `canLead_`), narrowed by their saved
  filter (`staff.taskFilter = {keys:['Dept|Ministry', 'Dept|']}`, `saveGpTaskFilter`, a view only — your
  own ministries' and personal lists always show). **Since Oct 2026 the default is only your own**
  (Andrew: "why are there random ministries I'm not part of on my list?"): with no saved filter (or
  `keys: []`) leadership's page shows just their lists; other ministries appear once ticked in ⋮ →
  Which lists to show ("Show everything" saves every key, "Only mine" saves none).
  **A tick is one campus's list** (Dec 2026, Andrew: "why does Outreach Teams Poipet show up in my tasks lists?"): an admin sees both
  campuses, and the key was 'Dept|Ministry' alone, so one tick showed both campuses' list. The other campus's key is
  'poipet:Dept|Ministry' (`gptKeyOf_`), listed under "Community Service · YWAM Poipet"; a key saved before matches our campus only. A task given to you, or one you asked for, shows
  wherever its list is (its list comes along as `onlyAssigned`).
- **Asking another ministry** (`askMin` on saveGpTask, or adding to a list you only see): a request
  (`status:'request'`, `from.label` = your ministry) its people accept or decline (`respondGpTask`);
  **Campus Leadership's tasks land straight in the list** — no request (Uriah). Its people, whoever is
  given a task, and the asker on a decline hear of it: the bell (`gpTaskInfo` in the boot —
  `{open, due, notices}`, `gptNotifItems_`) and the phone (`pushNow_`: taskAssigned, taskRequest,
  taskDeclined).
- **A Campus Leadership board card** with "A task for which ministry?" (`card.taskMin`) and a person
  becomes that ministry's task (its first list, made if none), given to them, from Campus Leadership
  (`gptFromCard_`); done on the board → done in the list; unlinked → the task goes.
- **Where it opens**: My Home's card (✅ GP Tasks · N open, `#goGpTasks`), a button on the Weekly Goals
  heading (gone, Oct 2026 — Andrew), the bell, `teams.html?view=tasks`; on My Ministry **✅ Ministry Tasks**,
  folded under the department and ministry (`mtFoldHtml_`, open/shut kept in `gp-mt-open`; that
  ministry's lists, `gptPageHtml_({dept,min}, true)`), and for Campus Leadership a **Ministry Tasks** LW
  tab (every list, with the ⚙️ filter).
- **My Ministry has no Numbers / OKRs / Tasks switch on top** (Uriah: "the numbers already show below"):
  the numbers simply show; **🎯 OKRs ›** is a small button by the title (`data-mmtab="okr"`), and the OKRs
  page has "← Back to the numbers".
- **Looks like Google Tasks (Oct 2026, Uriah: "simple, like Google Tasks — the only thing is you can assign
  people")**: list tabs (`.gtTab`: ⭐ For me, each list, ＋ New list) with **⋮** (`gtMenuHtml_`: rename,
  share, ask another ministry, which lists to show, delete); rows (`gtRowHtml_`: a circle, the title, the
  first line of details, chips for the day and the person); a round **＋** (`.gtFab`; inside My Ministry a
  plain "＋ Add a task" row) opening **New task** (`gtNewHtml_`: title, ≡ details, 🕒 date/time, 👤 assign —
  a real select behind the chip, one tap — and Save; Enter saves; on ⭐ For me it asks which list); a task
  opens in a sheet (`gtDetailHtml_`; ← keeps the changes, 🗑, Mark completed). ☰ has **GP Tasks** second.
- **Assigning** (`gptPeopleOptions_`): the add row has **👤 Assign to…** and a task's editor **＋ Add someone** —
  both list the list's own people first, under the ministry's (or department's) name, then "Everyone else".
- **A new task can have its day and time as it is made** (the add row's date + time and Add; Enter
  still adds); blank, they say "📅 Set date and time", and so does a task with no day in the list. The Goals & Tasks page's own ✅ Tasks (steps toward your annual
  goals) is separate and unchanged.
- tests/test-gp-tasks.mjs (server: the rules), tests/test-gp-tasks-ui.mjs.

## Talk it through → tasks (teams/21-voice.js, Nov 2026, Uriah)
"I want to add an api link into our app especially to voice stream of consciousness into our tasks app and then have
Claude build out tasks and calendar dates in line with our verbal processing."
- **The page**: GP Tasks (and tasks.html) has a microphone above the round ＋ (`gvFabHtml_`, `#gvOpen`, only when the
  boot's `voice` is true → `S.voiceOn`; not guests, students or previews). It opens a sheet (`S.gv`, `gvHtml_`,
  `#gvSheet`): a box (`#gvText`, ≤6,000 characters) and, where the browser has SpeechRecognition (`gvRec_`),
  **Tap to talk** (`#gvMic`, `gvListen_`: continuous, km-KH or en-US by the app's language, the words written into the
  box without a redraw); elsewhere a hint to use the keyboard's own microphone (`#gvKeyHint` — an iPhone Home Screen app
  usually has no SpeechRecognition). **Make my tasks** (`#gvGo`) → `voiceTasks`; the answer is a list to check
  (`#gvItems`: tick `[data-gvon]`, title / day / time / list `[data-gvf="i|field"]`, people as chips to take off
  `[data-gvrm]`, steps shown) and **Add n tasks** (`#gvAdd`, `gvAdd_`) saves the ticked ones through `saveGpTask`, one
  after another, each with its own `rid`. Nothing is saved before that. A task with a day is on the Calendar like any
  other (the campus's Google Calendar is still read-only — nothing is written to Google).
- **The server** (api.js "Talk it through → tasks"): `voiceTasks(user, pin, text, {lang})` — staff only (`gptAuth_`),
  40 asks a person a day (`voiceUse` blob, `VOICE_MAX`), then ONE call to Claude (`voiceAsk_`: the official
  `@anthropic-ai/sdk`, imported only when asked; `claude-opus-5-5`, effort low, a JSON schema `VOICE_SCHEMA` through
  `output_config.format`, the refusal fallback on; 24 s, no retries). `voiceClean_` holds the answer to what a task may
  be: a real day from today to three years out, a time only with a day, lists and people only by the codes it was given
  (L1…, P1… — never ids), ≤25 tasks. It answers `{tasks, note}` and writes nothing but the day's count.
- **The key is `ANTHROPIC_API_KEY` in Netlify's environment** — never in the repo, the chat or a commit. Unset → no
  microphone anywhere, and `voiceTasks` answers `not_set_up`. Usage is billed to that key's Anthropic account.
- **What leaves the site**: the words said, the names of the person's own task lists, and the names of their campus's
  active staff (so "ask Sokha" can become Sokha). The sheet says so. Never ids, usernames or anything else.
- **Never stuck, and Khmer** (Nov 2026, Uriah: "the voice mode to tasks … just freezes" / "how it might work in Khmer
  language"). The freeze was on the phone (no server errors): the browser's listening can start and then hang with no
  word or end, worst in an iPhone Home Screen app. Now: no in-app mic there (`gvRec_` → the keyboard-microphone hint);
  elsewhere a watchdog stops listening that has heard nothing in `GV_LISTEN_WAIT` (9 s) and every `onerror` ends it
  with a message; the ask has its own `GV_ASK_WAIT` (30 s) and a late answer is ignored (`V.ask`); Cancel works while
  it waits; `voiceTasks` is not held behind the kept copy's fresh boot (`run()`); the server answers in
  `VOICE_WAIT_MS` (17 s), before the page's own 20 s request limit, so slow says "too long", not "no connection".
  **I'm talking in ខ្មែរ / English** (`gvLangHtml_`, `[data-gvlang]`, `gp-gv-lang` on the phone; starts from the app's
  language) sets the listening language (km-KH) and goes to the server as `spoke`; with Khmer the instructions add
  `VOICE_KHMER` — Khmer days, the hour + part of the day (ម៉ោង ២ រសៀល = 14:00, កន្លះ = :30), Khmer digits, names matched
  by sound to the Latin roster with words of respect (បង, លោកគ្រូ…) dropped, "ប្រាប់ … ឲ្យ" as giving a task. Titles stay
  in the words they used (mixed stays mixed), the note in the app's language. On an iPhone, Apple's dictation has no
  Khmer, so the sheet points to Gboard's microphone (`gvKmHintHtml_`). Tried on the real model with a made-up mixed
  Khmer ramble: days, 3 pm after "2… no, 3", and both people came out right. Khmer: docs/khmer-needed.md §131.
- **In the background** (Dec 2026, Uriah: "that didn't work at all"): Netlify stops the API function after about 10 seconds, and
  Claude's answer (tasks, focus, a plan for the day) often takes longer, so the ask died before it answered. The page now posts
  the words to `netlify/functions/voice-background.js` (a background function: 202 at once, minutes to run) → `runVoiceJob`
  (signs the person in, calls `voiceTasks` with a 75 s wait and one retry, keeps the answer as `voiceJob:<id>` = {staffId,
  result}), and polls `voiceResult(user, pin, id)` every 2 s (`GV_POLL_MS`, up to `GV_JOB_WAIT` 95 s); only the person who
  asked can read it, and reading it deletes it. Where the background door answers anything but 2xx the page asks
  `voiceTasks` directly as before. A failure is logged (`voice job <err>`) in the function's log.
- **Written down by AI, Wispr Flow style** (Dec 2026, Uriah: "use AI to filter the language like Wispr Flow … in Khmer and in
  English"; the open-source Wispr Flow clones are desktop apps, so the same idea is built in): with `GP_GEMINI_KEY` in Netlify
  (boot `voiceHear`, on only with the Anthropic key too; `GP_GEMINI_MODEL`, default gemini-2.5-flash; `GP_GEMINI_URL` only for
  tests) the microphone **records** (MediaRecorder, `gvRecord_` — so an iPhone Home Screen app has an in-app mic too), three
  minutes at most (`GV_REC_MAX`), "Recording — tap to stop" with a clock (`#gvRecTime`); the recording goes to `voiceAudio(user,
  pin, id, b64, mime)` (audio types only, ≤4 MB base64, 60 a person a day in `voiceUse.hear`, kept as `voiceAudio:<id>` for
  that person) and then to the background function with `{kind:'hear', id, spoke}` → `runVoiceHear` → `voiceHear_`: one Gemini
  call (key in the `x-goog-api-key` header) to write it down and tidy it — fillers (um, អឺ…), false starts and repeats out, a
  self-correction kept as the correction, punctuation, digits, each part in the language spoken (Khmer in Khmer script, mixed
  stays mixed, never translated); the recording is deleted once read, and the words come back through `voiceResult` into
  `#gvText` (after anything typed) to read and change — Claude is asked only on Make my tasks. Without the key the browser's
  listening and the keyboard's microphone work as before. `#gvHearHint`, `#gvHearFine` (the recording goes to Google). Khmer §206.
- tests/test-voice-tasks.mjs (server), tests/test-voice-tasks-ui.mjs; both use tests/voice-fixtures.mjs, a stand-in
  for the SDK written into the test's own node_modules — no test calls Anthropic. Khmer: docs/khmer-needed.md §113.
  sw.js SHELL v26.

## The morning brain dump (end of teams/21-voice.js, Dec 2026, Uriah)
"Brain dump every morning … tell you the things I need to get done … automatically assign to-do lists and to focus today …
create kind of a day thing" — tried in GP Tasks first, to move to the main page later.
- **The microphone by the ＋ on every list, the Inbox too** (`#gvOpen`; Dec 2026, Andrew: "get rid of the brain dump thing and
  just have that mic button by the plus" — the big 🧠 Brain dump button and `gvDumpBtnHtml_` are gone). The sheet, "🎙 Talk
  it through", asks how the week is going too.
- **`voiceTasks` sends the person's open tasks** (`<open>`, O1…: their Inbox, what they were given, unassigned ones they
  made; ≤40, titles and due dates) so nothing is made twice, and asks for three more things (`VOICE_SCHEMA`): `focus` (≤3
  codes, T = new task by its place, O = open task — `voiceClean_(…, open)` turns them into `{n}` / `{id}`), `plan` (the
  day in order, `{time, text}`, ≤8, `cleanDayPlanRows_`) and `reflect` (one line back about how they said they are).
- **The review**: the line back (`#gvReflect`), "☀️ Focus today" (`gvFocusHtml_`, `#gvDay`: ☆ on each new task
  `[data-gvstar]`, the open ones it picked with ✕ `[data-gvoldrm]`, three at most) and "🗓 Your day" (`#gvPlan`,
  `[data-gvplanrm]`). Add saves the tasks one by one as before, then `saveDayPlan` with the starred tasks' new ids.
- **`saveDayPlan(user, pin, {focus, plan, reflect} | null)`**: the person's own record, `dayPlan` = {date (today,
  Cambodia), focus (task ids they can see, ≤3), plan, reflect, at}; empty or null clears it. `getGpTasks` answers
  `dayPlan` only on its day (`dayPlanOf_`). In DEMO_WRITES.
- **The ☀️ Today card** (`gvTodayHtml_`, `#gvToday`, above the Inbox): the focus tasks as rows (tick them there), "n of m
  done", the plan, the line, **Clear** (`#gvTodayClear`). Tasks with a day and time show on the GP Calendar as always;
  nothing is written to Google Calendar.
- tests/test-voice-tasks.mjs, test-voice-tasks-ui.mjs. Khmer §182.

## GP Tasks — an app of its own (tasks.html, Nov 2026, Andrew)
"A separate app for our tasks and calendar … like a separate download for it but it's synced and linked to
the main app." An installable web app, like the portal — not an App Store app.
- **`public/tasks.html` is built, never edited**: `node scripts/build-tasks-page.mjs` writes it from
  teams.html with its title / home-screen name (GP Tasks), its icons (`tasks-180.png`, `tasks-512.png`,
  `tasks-maskable-512.png`), its manifest (`tasks-manifest.json`, id and start_url tasks.html) and
  `<script>window.GP_APP='tasks';</script>` in the head. **After changing teams.html, run it again** —
  tests/test-tasks-app.mjs fails while tasks.html is out of date. The same scripts and styles load, so the two
  can't drift; stamp-assets.mjs stamps both pages, sw.js keeps tasks.html (SHELL v21).
- **The same code in a mode** (`gpTasksApp_()`, 01-core.js): render goes to `gpTaRender_` — Tasks or the
  Calendar (`GP_TA_VIEWS`, the last one kept as `gp-ta-view`), a two-tab bar (Tasks with the Inbox's red number),
  ☰ = Tasks · Calendar · Open the YWAM GP app · Log out, no bell; `ctSegHtml_` and the "← My Home" links are left
  out. No student, guest or board mode there; Create my profile goes to teams.html?reg=1; the sign-in screen
  says what it is (`loginHeadHtml_`, `#taLoginHead`).
- **One call per open**: `getTasksBoot(user, pin, calFrom)` (api.js, `bootStaffCard_` shared with getMyBoot) —
  the staff card, the roster, `gpTasks` (getGpTasks' answer), `gpTaskInfo`, kmFixes, and `cal` (that month,
  `from` = its first grid day) only when it opens on the Calendar (`gpBootFn_` / `gpBootArgs_` / `gpTaCalFrom_`;
  `applyBoot` takes both). While the kept copy is up neither page fetches on its own. Its kept copy is
  `gp-tasks-boot-cache` (`GP_BOOT_CACHE`), never the main app's; logging out or a refused PIN drops both.
  Pull to refresh boots it again; GP_VER_FILES checks tasks.html.
- **Same data, nothing to sync**: the same server and stores — a task ticked in one is ticked in the other.
  On Android the sign-in is shared with the main app (same site); an iPhone Home Screen app keeps its own, so
  people sign in once there (Google, one tap).
- **Getting it**: in the tasks app opened in a browser, a card at the top (`gpTaInstallHtml_`, `#taInstall`):
  the browser's install prompt (`beforeinstallprompt`, `#taInstallBtn`) or Safari's Share → Add to Home Screen;
  Not now (`gp-ta-install-hide`). In the main app, a quiet line under the GP Tasks list (`#gtGetApp`) opens a sheet
  with the link to tasks.html and the steps (`gtGetAppHtml_`, Copy / Open GP Tasks).
- **Google's page and back** only returns to teams.html (the one address in Google Cloud): `gp-ggl-redirect`
  carries `app:'tasks'` and teams.html sends the token on to tasks.html before it boots (`gglRedirectTake_` →
  'away'). Copy the link / Open in Chrome in the help box give tasks.html there (`gglPageUrl_`).
- tests/test-tasks-app.mjs (server and files), tests/test-tasks-app-ui.mjs (both apps, real api.js).
  Khmer: docs/khmer-needed.md §103.

## The Library read aloud with Gemini's voice (Admin → 🎧 Book audio, Dec 2026, Uriah: "use Google Gemini to actually create audible audio versions")
Azure's key in Netlify is refused (every word answers 503), so the books are recorded with the base's Gemini key
(GP_GEMINI_KEY), on the server — the key never leaves Netlify.
- **Admin → Messages & settings → 🎧 Book audio** (`bookaudio`, `baHtml_` / `baClick_` at the end of 03-library-org.js,
  `#baPage`): 1 · **Hear a sample** — a voice for each language (`[data-bavoice="en|gemini:Charon"]`, `GEM_BOOK_VOICES`:
  Charon, Kore, Sulafat, Achird, Aoede, Iapetus; defaults Charon / Kore), a book (`#baBook`), **Make a sample**
  (`[data-ba="sample"]`) → its first page in English and Khmer to play (`audio.js?sample=1&lang=`); 2 · **Record every
  book** — both languages or one (`[data-ba="start"][data-balangs]`), progress (`#baProg`), Stop / Carry on, books that
  failed. The page asks every 5–12 s while something is being made.
- **Server**: `adminBookAudio(user, pin, op, x)` (admins only; op status | sample | start | stop | resume) writes `sample`
  / `job` in the 'gp-audio' store and posts to `library-audio-background.js` (a background function, 15 minutes), which
  runs `runBookSample` / `runBookJob` (library-audio-lib.js): the first run lists every book in each language asked for,
  each run records for `BOOK_RUN_MS` (11 min) with `GP_BOOK_AUDIO_PAR` (8, up to 12) pages at a time and asks itself to carry on;
  a lease stops two runs at once; the hourly reminders ask again when a job has gone quiet (`bookJobNudge_`). Each page
  made is noted at once in the index (`done`), so a stopped run resumes mid-book; a book reaches phones (`n`) only when
  every page is made; recording again makes only what changed. A refused key stops the job (`gemini_key`).
- **The voice** (`synthesize` with a `gemini:<Name>` voice → `synthGem_`): each page in pieces of whole paragraphs ≤1,400
  characters (`gemPieces`), sent alone with nothing beside them (`gemPrompt`; see the reading notes below), models
  `gemini-3.8-flash-tts` then `-lite-tts` (`GP_GEMINI_BOOK_MODEL` first), 429 / 5xx waited for; the raw 24 kHz PCM joined
  with 0.7 s pauses and made into one 48 kbps MP3 with **lamejs** (`@breezystack/lamejs`, package.json — the one new
  dependency; ~20 MB an hour of listening).
- **The books' words on the server**: `loadLibrary` / `stepTexts` / `libraryWork` moved into library-audio-lib.js
  (scripts/record-library-audio.mjs re-exports them); km.js, library.js and library-km.js ride along with the background
  function only (`[functions."library-audio-background"]` in netlify.toml).
- **The player** (03-library-org.js): `LIB_AUDIO_ON` is true; 🎧 shows only on a book recorded in the language being read
  (`libAudioOk_`, `libRecLang_`), with 🎧 on its tile (`.libTileAudio`) and a **🎧 Ready to listen** row on the Library;
  `LIB_PHONE_VOICE` (false) brings back the phone's own voice for the rest. The index is asked once when the Library opens.
- **Gemini's limit is waited out, not fought** (Dec 2026: the free tier's speech limit gave ~3,000 429s a day and every book was
  skipped as failed): a `gemini_429` after `gemSay_`'s own retries sets `job.waitUntil` (+55 min, `BOOK_LIMIT_WAIT_MS`, `err:'limit'`)
  and the run ends with no kick and no book skipped; a run before then asks nothing; the hourly `bookJobNudge_` carries on after it.
  Admin → Book audio says until when (`#baWait`) with **Try again now** (`resume` clears it). Recording the whole Library needs the
  Gemini key on a paid (billing) tier.
- **Khmer read its instructions aloud** (Dec 2026, Uriah: "the Khmer books are reading the prompt first"): Khmer was still asked with a
  sentence before the text; it now has English's layout (`gemPrompt`: DIRECTOR'S NOTES, then `#### TRANSCRIPT`). Each language's way of
  asking has its own number in a Gemini page's hash (`GEM_PROMPT_LANG`, `pageVoiceKey`), so every Khmer page records again on the next
  Record (the spoken sentence is inside the old MP3s) and no English page does. A new Khmer voice costs nothing more: it re-records the same pages.
- **The player bar** (Dec 2026, Uriah: "speed it up and everything"): while a recording plays, a bar at the bottom of the reader
  (`libPlayerBar_`, `#libPlayer`, put in after the render): ⟲ 15 s (`#libBack15`; at a screen's start, the end of the one before),
  a slider of where it is on that screen with the time gone and left (`#libSeek`, `#libTNow` / `#libTEnd`), ⟳ 15 s (`#libFwd15`;
  past the end, the next screen), and the speed (`#libPRate`, `LIB_RATES` 0.75–2×, pitch kept, `gp-lib-rate`). The lock screen's
  skip buttons do the same (`seekbackward` / `seekforward`).
- **The noise at the end, cut off the pages recorded before** (Dec 2026, Uriah: "try trimming the books"): Gemini ended each piece
  with ~0.2 s of loud static (new recordings lose it in `gemTrimTail`). `netlify/functions/book-trim.js` cuts it out of the 1,374
  pages recorded before 18 Dec 2026 without recording again or decoding: a page is 144-byte, 24 ms MP3 frames, so whole frames are
  dropped (`trimMp3`) — the tail of every page, and the end of the first piece in a two-piece page. Where to cut is
  `book-trim-data.js` (`BOOK_TRIM`, measured once from the recordings with ffmpeg; rows `[bytes, tailFrame, [from, to]…]`). A page
  is touched only while the book's version and the page's size are the ones measured, so nothing is cut twice and a page recorded
  since is left alone; a changed book's `v` gets a `t` so phones fetch it again. `runBookTrim` ('trim-job' in 'gp-audio',
  `TRIM_RUN`) is started and carried on by the hourly reminders (`bookTrimNudge` → library-audio-background `{kind:'trim'}`); it
  stands down while books are recording.
- **The reading notes, clipped off as it plays** (Dec 2026, Uriah: "clip all the director's notes without re-recording"): Gemini read the
  DIRECTOR'S NOTES out at the start of many pages, again where two pieces were joined, and before most Learn Khmer words. Now only the
  words are sent (`gemPrompt` / `gemWordPrompt` return the text itself) — **`GEM_PROMPT_LANG`, `GEM_PROMPT_V` and `VOCAB_GEM_V` were not
  raised, so nothing records again**. What is recorded stays in the store untouched; audio.js clips it on the way out
  (`netlify/functions/audio-clip.js`, whole 144-byte frames): book pages by `book-clip-data.js` (`BOOK_CLIP` = {first 12 hex of the file's
  sha256: [[from, to]…]}, measured from the recordings, never edited by hand; a page recorded since is another file and plays whole),
  words by a rule (`clipWord`: over 11 s means the notes are in it, and the word follows the longest silence after them, read off each
  frame's gain). `CLIP_V` (library-audio-lib.js) is added to every book's version so phones fetch the clipped page; `&c=1` does it for words.
- **Started again by itself, once** (Dec 2026, Uriah: "Build and fix the audio books" — 21 English books had never been recorded and
  all 72 Khmer books were still the recordings that read the instructions aloud): `bookAudioAgain_` (hourly, flag `once:bookAudio2`)
  starts a recording of both languages in the voices chosen before; pages still right are skipped. A running one goes round from the
  start; one stopped by hand in Admin is left alone.
- tests/test-book-audio.mjs (server, a stand-in Gemini; CI's server job has no lamejs, so a stand-in encoder),
  test-library-audio-ui.mjs (a recorded book, the Admin page). Khmer §276.

## Learn Khmer — the KBC vocabulary book as flashcards (Oct 2026, Andrew)
- **☰ → Language → Learn Khmer / English** (`khOpen_`, view `khmer`, `teams/15-khmer.js`,
  `bindKhmer_`; the Language group is just this — Khmer review moved under Admin). The words are
  `public/khmer-vocab.js` (`GP_KHMER_VOCAB`: `levels` and `cats`, a word is `[en, km, note?, tl?]`),
  transcribed from "KBC Vocabulary" by Phy Chum and Andrew Potter — 3 levels (the book's sections:
  Essentials, Daily life, Deeper talk), 42 lists, ~1,100 words — plus level 0, **The script**
  (`script: true` lists: 33 consonants with their series, the vowel signs shown on ◌, the independent
  vowels; a card shows the letter first, the sound is the answer). Loaded on demand like the Library's
  (`khLoad_`; cached by sw.js, SHELL v18). The PDF's text layer scrambles Khmer, so the words came from
  the page images: fix a word in that file, in the book's order.
- **The Faith lists** (Oct 2026, Andrew: "more Christian words … a faith section … all the books of the
  Bible"): the last four lists of Deeper talk, named "Faith — …" so they read as one group like the
  book's "Small talk — …": the book's own **Christian words** (81, unchanged, renamed), then **church
  life** (38), **God & the Bible** (44) and **books of the Bible** (66, in order, each with a note Old
  Testament / New Testament; names as the Khmer Standard Version has them). The three new lists are not
  from the KBC book — written for YWAM GP, Khmer and readings unreviewed (docs/khmer-needed.md §78);
  their hand readings sit in `OVERRIDES` in scripts/khmer-translit.mjs. The Learn Khmer test holds the
  order and the 39 + 27.
- **Grammar** (Oct 2026, Andrew: "two separate areas, one for vocabulary, and one for grammar and sentence
  structure like past present future and continuous"): a **Vocabulary | Grammar** switch under "I'm
  learning" (`[data-kharea]`, `S.kh.area`, kept in `gp-kh-area`). The lessons are `public/khmer-grammar.js`
  (`GP_KHMER_GRAMMAR.lessons`, loaded on demand by `khGLoad_`, in sw.js's PRECACHE, SHELL v19): ten — word
  order, describing words, happening now (កំពុង), the past (បាន / ហើយ), the future (នឹង), saying no
  (មិន…ទេ), yes/no questions, question words, want/can/must, ever/never. Each has `title`, `idea`, `rule`
  (for someone learning Khmer) and `ruleEn` (learning English), `pattern` / `patternEn`, `key` / `keyEn`
  (the words it is about, marked), `extra` / `extraEn` (one tile that does not belong) and examples
  `{en, enT, km:[words], tl:[readings]}`. A lesson page (`khGLessonHtml_`) shows how it works, the pattern
  and the sentences with readings and 🔊; **Build the sentences** (`S.kh.gb`, `khGBuildHtml_`) asks each one
  in the language you know, the other's words as shuffled tiles (`[data-khgtile]`, take one back with
  `[data-khgans]`), Check / Clear / Show me the answer; 10 XP a right sentence, the finish bonus, the
  **Sentence builder** badge for a finished lesson. Built right is kept in `gp-kh-gram` ({id: {ok, done}}).
  The `tl` arrays are written by scripts/khmer-translit.mjs (it rewrites both files; hand readings for the
  grammar words are in its OVERRIDES); audio.js and scripts/record-khmer-vocab.mjs also record each whole
  example sentence (`grammarSentences`; the file rides along in netlify.toml's `included_files`). Written for
  YWAM GP, not from the KBC book; the Khmer is unreviewed (docs/khmer-needed.md §79).
- **Level test** (Oct 2026, Andrew: "a language test, to test the proficiency level of Khmer and/or
  English … to check and gauge where we are all at", reading and the letters optional): the third area
  (`[data-kharea="test"]`, `S.kh.lt`), in the language "I'm learning" is on. Part 1 — six "I can…"
  statements to tick (`KH_CAN`, `[data-khcan]`; a phone can't hear speaking); part 2 — 15 words, five from
  each level of the book (`khTestWordQs_`); part 3 — 8 sentences from the grammar lessons, each against
  three nearly right (`khTestNear_`: the lesson's wrong word, two words swapped, a key word moved — never a
  time word or "already", `KH_FLOAT`, since those can move and stay right; a short sentence is filled from
  the lesson's others); then, optional, reading — letters and words in the script with no reading under
  them (`khTestScriptQs_`; for English, letters and English words with no Khmer). Khmer answers show their
  reading on top, so parts 2–3 need no script. Every question has "I don't know yet" (`#khTestIdk`).
  `khTestScore_`: the words (1/2/3 points by level) and sentences (2–3) make 75%, the "I can"s 25% → one of
  `KH_LEVELS` (Just starting · Beginner · Getting around · Conversational · Confident); reading is beside
  the level as none / some / reads, never in it. The result names what to learn next (the levels whose
  words were missed, the lessons whose sentence was — `[data-khtestlevel]` / `[data-khtestlesson]`).
  **Server** (api.js "Language level test"): `saveLangLevel(user, pin, lang, result)` cleans it
  (`cleanLangResult_`: a known level, numbers in range, nothing extra) onto the person's own record
  (`langTests: {km:[…], en:[…]}`, ten kept); the boot's staff card carries their own `langLevel`
  (`langMine_`: latest and history) and `seeLangLevels`. **`getLangLevels`** — each person's latest on the
  campus, for its Campus Leadership, HR and admins only (`canSeeLangLevels_`; an admin may pass another
  campus): "See everyone's levels" (`S.kh.team`, `khTestTeamHtml_`) — how many at each level, Khmer and
  English, then each person. Nothing of it is on the roster or a profile. The test page says who sees the
  level before it starts. Khmer unreviewed (docs/khmer-needed.md §80). tests/test-lang-test.mjs (server)
  and the Level test part of tests/test-khmer-learn-ui.mjs.
- **Learning Khmer or English** (`[data-khlearn]`, `S.kh.front` = 'en' learning Khmer, 'km' learning
  English, kept in `gp-kh-front`; `khLearningEn_`, `khTitle_`): the switch on the home decides which side
  a card and a quiz ask with and which language 🔊 reads; the page is titled Learn English then.
- **Readings** (Andrew, Oct 2026: "for those who don't know how to read, transliterate the word"): every
  word's 4th place is a "sounds like" in Latin letters (ponman, khnhom, poa sor), made by
  `scripts/khmer-translit.mjs` — rule-based (series, finals, ្ clusters, two-sign vowels, where a word
  splits into syllables) with hand readings in its `OVERRIDES`; run it after changing a word (it
  rewrites the data file; tests/test-khmer-translit.mjs checks the file is what it makes). Shown under
  the Khmer on cards, in the list, on Match tiles (`.khTl`, `khTl_`); "Hide / Show readings" (`#khTl`,
  `S.kh.noTl`, `gp-kh-notl`). The script's own lists carry none.
- **The ABCs** for those learning English (`en: true` lists `abc` and `abclower`, level 0, each letter
  with how it is said in Khmer): `khCats_` shows them only when learning English, and the Khmer script's
  lists only when learning Khmer (`khLevelName_` names level 0 accordingly); a letter is always up first
  (`khFrontFor_`).
- **🔊** (`khSpeak_`, `[data-khsay="km|text"]`): the site's own recording first —
  `/.netlify/functions/audio?lang=km&say=<word>` (`vocab/<lang>/<hash>` in the 'gp-audio' store; one
  `<audio>` element unlocked on the first tap, `S.khAudio`; a 404 is remembered for the session and the
  phone's own voice speaks instead through the Library's `libSpeechOk_`/`libVoice_` — only the first
  alternative before " / " is read, ◌ stripped). iPhones have no Khmer voice yet — it says so once;
  Android phones with Google's voices do; English voices are everywhere. **Making the recordings**: with
  `AZURE_SPEECH_KEY` / `AZURE_SPEECH_REGION` in the site's environment, audio.js records a word the first
  time anyone taps it (Sreymom for Khmer, Ava for English; only words of khmer-vocab.js, which rides along
  through netlify.toml `included_files`, never typed text); or record them all at once with
  `scripts/record-khmer-vocab.mjs` (Azure + `NETLIFY_SITE_ID`/`NETLIFY_AUTH_TOKEN`; `--dry-run` counts).
  Browser tests skip the fetch (`navigator.webdriver`) unless `S.khAudio.test` is set.
- **The fun** (Andrew: "make it fun with confetti"): a burst on every right answer (`khBurst_`), a 🔥
  streak from 3 with toasts at 5 and 10, a shower at the end of any set (`khShower_`, bigger for a
  clean run), a cheer by score (`khCheer_`), 🏆 when a list is known through (`K.mastered`).
- **The game** (Uriah, Oct 2026: "more animated, more gamified — like the popular language apps"),
  all on the phone in `gp-kh-game` (`khGame_` = `{xp, days:{date:xp}, badges:{id:t}, goal:30, sound}`):
  **XP** per right answer (cards 5, quiz 10, match pair 5, lightning 5; ×2 from five in a row, the
  `.khCombo` tag) plus a finish bonus (10, +20 clean, +50 list mastered; `K.bonus` names it) —
  `khAddXp_` counts it for today, pops "+n XP" out of the tile (`khXpPop_`), and checks the **daily
  goal** (30 XP; toast + shower the moment it is reached), the **rank** (`KH_RANKS` Seed → Sprout →
  Leaf → Tree → Bamboo → Lotus → Elephant → Angkor by XP; a toast on rank-up) and the **badges**
  (`KH_BADGES`, `khBadgeCheck_`; a toast each, locked ones shown 🔒, tap for its description). The
  home shows **Kiri the elephant** 🐘 with a word for where you are (`khKiriSays_`; bounces on a right
  answer and wobbles on a miss in a set — `khKiri_`, `K.mood` applied after render), the **day streak**
  (`khDayStreak_`: days running the goal was reached; today counts once it is), the goal ring and the
  week's dots (`khWeekDots_`), a bar to the next rank, and **crowns** per list (`khCrowns_`: ⅓ / ⅔ /
  all known → ♛ 1–3, counted on each level). **Sounds** are made on the spot with WebAudio
  (`khSound_`: right, wrong, flip, win, levelup, badge; 🔈/🔇 `#khSound`, `G.sound`). **Lightning**
  (`mode 'lightning'`, `#khLightning` on the home once 8 words are known, or a list's fourth mode):
  60 s (`S.khLightMs` for tests) of four-choice questions round and round (`K.pool`), the clock and a
  draining bar (`khLightTick_`), "n right" at the end. The summary counts the XP up (`khCountUp_`) under
  a bouncing trophy and shows the goal ring. Animations: card slide-in and flip, staggered options, a
  pulse on the right one, Kiri's idle sway — all off under prefers-reduced-motion.
- **Three ways to learn a list**, like Quizlet: Flashcards (tap to flip, Got it / Still learning),
  Quiz (four choices, wrong ones from the same list or level), Match (six pairs against the clock, best
  time per list in `gp-kh-best`). "English first / Khmer first" (`S.kh.front`, `gp-kh-front`) decides
  which side a card and a quiz ask with.
- **What you know is on the phone**: `gp-kh-progress` = `{ "catId|en": { b: box 0–3, t } }`; a word is
  known at box 2 (`khKnown_`); the Daily mix (`khDue_`) is up to 20 words seen before, below box 3, old
  enough for their box (0, 1, 3 days). Confetti on a clean run or a finished Match (`gpConfetti`).
- tests/test-khmer-learn-ui.mjs — the data's integrity and the page end to end (readings, the ABCs,
  recorded audio first, the game: XP, combo, goal, streak, ranks, crowns, badges, Kiri, sounds, Lightning);
  tests/test-khmer-translit.mjs — the readings; tests/test-library-audio.mjs —
  audio.js `?say=` (records on the spot with the key, 404 without, only the book's words).

## Learn Khmer's 🔊, a harder level test, a harder couple check-up (Dec 2026, Uriah)
"When you click play on the Khmer, I don't think it's working … make the tests more challenging for the language, like some sort of a
speaking and listening. And for the marriage test also, it's too easy to pass a perfect score."
- **🔊 is Gemini's voice now.** audio.js only recorded a word with Azure, whose key is refused — so no word was ever recorded, and an
  iPhone (no Khmer voice of its own) played nothing. With `GP_GEMINI_KEY`, `?say=` makes the word on the spot with `synthWord`
  (library-audio-lib.js: `gemWordPrompt` — a teacher saying one word, slowly — one try a model, `VOCAB_SAY_MS` 8 s; voices
  `VOCAB_GEM_VOICE` Kore / Charon) and keeps it under `vocabGemKey` (`vocab/<lang>/g<hash>`; raise `VOCAB_GEM_V` to record all again);
  Azure only as the fallback; a failure is 503 `no-store`. Still only the words of khmer-vocab.js and the grammar's sentences.
  **All of it is recorded in the background**: `runVocabJob` (audio.js; library-audio-background.js `{kind:'vocab'}`, started and
  carried on by reminders.js → `vocabJobNudge`): Khmer first, three at a time, eleven minutes a run, `vocab-job` in 'gp-audio'
  ({state, have, made, failed, waitUntil}); it stands down while the books record, and waits 55 minutes on Gemini's limit.
  The page (`khSpeak_`): "Getting the sound…" after 0.9 s; only a 404 is remembered as "no recording" for the visit; any other
  failure with no phone voice says "Couldn't get the sound just now" instead of nothing.
- **The level test** (15-khmer.js): after Words and Sentences, **🎧 Listening** — 7 (`khTestListenQs_`: five words, two grammar
  sentences), only heard (`.khSay.khHear`, the question shows no words), four meanings in the language you know; "I can't hear the
  sound — skip listening" (`#khTestNoListen`, `T.noListen`) leaves it out. Then **🎙 Speaking** — 4 (`khTestSayQs_`, step `say`,
  `khTestSayHtml_`): shown in the language you know, said aloud (`#khSayRec` / `#khSayStop`, 7 s at most, `khRecStart_` → a 16 kHz
  WAV by 48-call.js's `callWavB64_`) → `langSay(user, pin, lang, expect, wavB64)`: staff only, `LANG_SAY_DAY` 60 a person a day, the
  expected words plain Khmer or plain English only, one Gemini hearing call → `{score 0–3, heard}`; nothing kept. One more try below
  a 3; "I can't say this yet"; "No microphone here — skip speaking". Only for signed-in staff where the site can hear
  (`khSayOk_`: `S.voiceHear`, a microphone; `S.khSayTest` for tests) — guests, students and teams have no speaking part.
  **The level** (`khTestScore_`): words 30, sentences 25, listening 20, speaking 15, what you say you can do 10 (it was 25); a part
  left out hands its share to the rest. `cleanLangResult_` keeps `listen` and `say` ({right, of}).
- **The couple check-up, version 2** (17-tests.js): one started now is `v: 2` — fifty statements (`MC_QS2`, built from `MC_KEEP`,
  three of each area's good ones, and `MC_REV`, two an area worded as something hard: "There are subjects we avoid…"), mixed
  good / hard. A hard one is keyed the other way (`mcKey_`), so "Very true" to everything lands near 60% with twenty things to
  grow in; an area's % is the LOWER of the two answers; the result says so (`#mcHow`), tags hard ones (`.mcHardTag`) and tells a
  partner who marked nine in ten as perfect, or gave one answer to nearly everything, to go through them together (`mcTooGood_`,
  `#mcHonest_a|b`). The server holds only the count (`MC_N2` 50, `mcN_(r)`); a check-up started before has no `v` and keeps its
  forty and its old scoring (`mcQs_(r)`).
- **Static after every word** (Dec 2026, Uriah: "a little static at the end of every word"): Gemini's speech ended with about
  0.2 s of full-volume noise after the word (in its PCM, not the MP3 step or the player). `gemTrimTail(pcm, rate)` (in `gemSay_`,
  so words and book pages alike) cuts a tail that is loud, clipped and noise-like at once and fades the end; speech, a soft "sss"
  included, is left alone. `VOCAB_GEM_V` is 2, so every word records again (the background job, or on the first tap). Book pages
  recorded before keep their audio until recorded again.
- tests/test-library-audio.mjs, test-lang-test.mjs, test-khmer-learn-ui.mjs, test-tests.mjs, test-tests-ui.mjs. Khmer: PENDING_KM
  (and the new statements inline in 17-tests.js) — drafts.

## A mentor's two 1-on-1 scores; leadership's rocks for every leader; staff debt that read 0 (Dec 2026, Uriah)
- **🤝 1-on-1s · last month** (`ooScoreHtml_` in 56-home.js, `#ooScore`, a tap opens Mentorship; words inline `OOS_TX`): for everyone
  with approved mentees, on My Home after the quarter's rocks (live), under the widgets and on top of the Scorecard widget's page
  (beta). `#ooScMine` — the 1-on-1s I held last month of two with each person I mentor (at most two counted a person);
  `#ooScTheirs` — the same for the people I mentor with THEIR people, added up, with each one's first name and % (`#ooScPeople`) —
  only when one of them mentors someone. The boot's `ooScore` (`ooScoreGlance_` in api.js: {month, per, mine {held, of, pct, n},
  mentees | null}); by `heldOn`, who mentors whom as it stands today, nobody whose account began after the month; nothing stored.
  Green from 80%, amber from 50%. tests/test-one-on-one.mjs, test-home-focus.mjs.
- **Leadership's rocks on a leader's My Home** (`hmIsLeader_` / `hmBaseRocks_`): also for someone whose job is YWAM GP itself
  (`gpHome` — they have no campus department, so they were left out), anyone holding a YWAM GP role, and admins. Shown: the campus
  leadership team's own rocks this quarter, a director's own department's, and YWAM GP's own for its team. The beta Rocks widget
  (`hwRocks_`) lists them after my own.
- **Staff debt on the scorecards**: they counted only rows the office had linked to a person in the finance tool, so with few linked
  they read 0 while the Finance tile (every row) did not. `fin2DebtWho_` now matches a row nobody linked by its name to the campus's
  active staff (`finMatch_`; '-' = not on staff stays out) — in `fin2DebtNow_` (the meeting's and a director's own scorecard),
  `fin2DeptDebt_` (each department's Staff Debt) and `dirScore_`. A week kept from the report that still stands (same "as of") is
  worked out again from it (`debtWeeks_`), so weeks saved as 0 heal. My finances still needs the office's link (one person's own
  balance is never guessed from a name). tests/test-dir-score.mjs.

## Calendar — the campus's Google Calendar, read-only (Oct 2026, Uriah)
- **Who leads what** (Campus Leadership overview, `leadBaseHtml_`, `#lbLeadsFold`): ＋ by a ministry
  (`[data-lbleadpick]`, `S.lbLeadPick`) opens the people picker (`lbLeadPeople_`, the ministry's own
  first); a pick calls `setMinistryLeader(dept, ministry, staffId, on)` — Campus Leadership and admins
  (`leadAuth_`), the same `leads` key as Admin sets on the profile, via `mutateStaff_`; × takes it off
  (Andrew, Oct 2026: "make it easy to add the name of who leads what").
- **Admin → 📅 Google Calendar** (`adminGcal`): paste each calendar's "Secret address in iCal format"
  (Google Calendar → Settings → the calendar → Integrate calendar) under a name; up to 6. Only
  `https://calendar.google.com/calendar/ical/…/….ics` is taken (`gcalUrlOk_`), so the server can't be
  pointed elsewhere. **The address is a password**: it lives in the `gcal` blob and is never sent to a
  page — admins see the name, colour, last read and whether it worked (`lastErr`).
- **Reading** (`getCalendar(from, days ≤ 120)`, any staff, not applicants): each calendar fetched at
  most every 30 minutes (`gcalCache`); a failed read keeps the last good events. `icsEvents_` unfolds
  lines, unescapes text, reads SUMMARY/LOCATION/DESCRIPTION/DTSTART/DTEND/RRULE/EXDATE/RECURRENCE-ID/
  STATUS; times in UTC (`Z`) move to Cambodia's clock (+7), TZID times are taken as written (Google
  writes the calendar's own clock). `icsOccurrences_` lays out repeats — DAILY, WEEKLY (BYDAY),
  MONTHLY, YEARLY (birthdays; 29 Feb only in leap years) with INTERVAL/COUNT/UNTIL — skipping EXDATEs
  and a repeat moved on its own (RECURRENCE-ID); cancelled ones drop out; a several-day event has its
  `endDate` (an all-day DTEND is the day after).
- **teams/13-calendar.js**: ☰ → **📅 Calendar** (`S.view='calendar'`, a month at a time, day by day,
  colour per calendar, tap for details, Earlier / Later / Back to today) and **📅 Coming up** on My Home
  (the next seven days, five at most, `calHomeCardHtml_`) — nothing at all until a calendar is connected.
  **Coming up moves on** (Nov 2026, Andrew: "once the day has passed, just move on to the next thing — right now it's
  still on the teams"): `calHomeUpcoming_` keeps only what starts today or later (a stay that began on an earlier day —
  which the server sends with its first day — is not "coming up") and drops today's timed things once they have ended;
  `calHomeLoad_` asks again when the day changes (`S.calHome.day`), so an app left open overnight moves on too.
- tests/test-gcal.mjs, tests/test-gcal-ui.mjs.- **Month view like Google Calendar (Oct 2026, redone later that month to match Google's own):**
  `S.calMonth` ('YYYY-MM'), six week rows from the Monday on or before the 1st (`calGridStart_`,
  fetched as 42 days), the ISO week number on the left (`calIsoWeek_`), **each thing a title bar
  across the days it spans** (`calGridHtml_`: segments per week, greedy lanes, `CAL_LANES`=4 then
  "+n"; timed things a dot + text, `.gcBar.timed`), tapping a bar selects its day and opens it under
  the month (`e.key`, `S.calOpen`); month chips along the top (`calMonthsHtml_`, `data-calmonth`)
  and ‹ › / Today. Today ringed, the tapped day (`S.calSel`) highlighted, the list under the grid
  runs from that day on. **Colours**: the palette `CAL_PALETTE` / `GCAL_COLORS` (12, `.cal-*`
  tokens); an admin picks each calendar's in Admin → Google Calendar (`adminGcal {id,color}`,
  `calSwatchesHtml_`); a task list's colour is picked in its ⋮ (`saveGpTaskList {color}`), and its
  tasks show in it (`calTaskEvents_`), else the accent. The palette is 16 since Oct 2026 (lavender,
  sky, mint, rose added — "teams can be light purple"); a list with a colour shows a small dot in it
  by its name (`gptColorDot_`, `.calDot.gtDot`) on its tab and its head.
- **Kinds of events (Andrew, Oct 2026)**: the campus calendar's events are sorted into kinds — Events
  (the catch-all, first), Birthdays & anniversaries, Schools, Teams, Guests & speakers
  (`GCAL_KINDS_DEFAULT`) — each with a colour and the words that mark it, matched anywhere in the
  title, any case (`gcalKindOf_`). Kept as `kinds` in the `gcal` blob; admins change them in Admin →
  Google Calendar (`adminGcal { kind:{id?, name, color, keywords} }`, `{ kindRemove }`; the first kind
  can't be removed, max 12; a kind with no colour takes the calendar's, so Events in a second
  calendar keep that calendar's colour). `getCalendar` returns each event's `kind` and its resolved
  `color`, plus `kinds` for the filter. The filter lives inside each calendar's chip (Andrew: "not a
  row of checks — within the campus calendar"): the chip is split, its ▾ (`[data-calkindsfor]`,
  `S.calKindsFor`, showing "4/5" when some are off) opens `calKindsHtml_` under the row — one chip
  per kind (`[data-calkind="calId|kindId"]`), "All kinds"; hidden ones per calendar in
  `gp-cal-hidekind` (`{calId: [kindIds]}`) on the phone. An event's row names its kind
  after the calendar ("Siem Reap events · Teams") unless it is a plain Event.
- **No Calendar | Tasks switch — in beta, part `calhome` (`calHomeOn_()`; Dec 2026, Uriah: "remove the calendar from the tasks … just add the click to the actual calendar in the Home Screen", then "push that to beta"); everyone else has the switch and the button as before**: `ctSegHtml_` now draws only the page's own name (`.ctHead`) and the 🌗 button; ☰'s `caltasks` item reads **GP Tasks** and opens GP Tasks (quick app "Tasks"); My Home's **Coming up** card is the way into the calendar — the whole card (`#goCalendar.calHome`, role button) opens it, a tick or a task inside still does its own thing; no "See the calendar" button. What follows is how it was.
- **GP Calendar/Tasks is one place**: ☰ has one entry (`caltasks`) that opens the calendar; both
  pages carry the Calendar | Tasks toggle on top (`ctSegHtml_`, `bindCtSeg_`, the Inbox's red number
  on the Tasks tab). A ministry's scoped tasks page keeps its own title instead. **GP Tasks with a day are on it** (`calTaskEvents_` from `S.gpt`, colour `cal-task`) — only yours
  (`calTaskMine_`: given to you, in a list of yours or shared with you, or in a list of the ministry or
  department you're in; never another ministry's, even for leadership and admins who can see every list —
  Andrew, Oct 2026: "what shows for everyone is the campus calendar"): a tick
  circle marks them done, tapping opens them in GP Tasks (← Calendar). The My Home "Coming up" card
  shows them too when the tasks are already loaded. The iCal feed is one way, re-read every 30 min
  (`GCAL_TTL_MS`): what is added in Google Calendar shows within the half hour; the app never writes.


## The Admin office: government reports, the staff list, documents, letters & MOUs (teams/67-govreport.js; api.js "The Admin office", Dec 2026, Uriah)
"Admin is a very separate, different job … make it separate to its own thing … right now, just leadership and admin can access this" — the
admin booklet ("Ywam_Admin_Year"), the MOU with the Government (MOFA, 2026–2029), the project agreements with the Ministry of Education
(SVI and YLT, 2026–2029: quarterly, mid-term and annual reports with "the number of expatriate and national staff and their roles") and
the tax certificate. The documents themselves are uploaded in the app, never committed.
- **Where**: Skills Training › Admin's My Ministry IS the Admin office (`isAdminMin_` → `aoHtml_(true)` in 06-numbers-contract.js, no
  ministry tabs), and ☰ → Admin → **🗂️ Admin office** (`adminoffice`, `S.view='adminoffice'`). **Who** (`govAuth_` / `aoCan_`): admins (any
  campus, `[data-aocampus]`), Campus Leadership of the campus, the Admin ministry's people (`canLogFor_` Skills Training|Admin). Not HR,
  not anyone else; applicants and the board never (test-applicant-walls / test-board-room cover the handlers).
- **Six tabs** (`[data-aotab]`): **This month** (`#aoDue`: the booklet's items for the month and every month — payroll, NSS, rent tax,
  staff list — ticked with who, `aoTick(…, 'YYYY-MM', id, on)`; `#aoPrep` what to start; letters expiring within a year `#aoLetSoon`;
  documents expiring soon `#aoDocSoon` — an MOU or project agreement 180 days ahead; what good looks like `#aoGood`) · **The year**
  (`#aoYearTbl`, `AO_YEAR`, and the five compliance areas `#aoComply`) · **Reports** (`govHtml_`: Q1–Q4 and the Year, calendar quarters;
  SVI · YLT · YDC · YAP each with what the app gathered — `govReport(user, pin, campus, from, to)`: teams, people, countries, hours; each
  school's students by sex and Khmer / international and its staff; YDC's locations, classes, students, levels, teachers and the quarter
  book; staff marked YAP — and the typed budget, actual, activities, sponsors, plans, challenges, `govReportSet`, kept per period in
  `govReport:<campus>.notes`; Export PDF `#govPdf`, Copy `#govCopy`) · **Staff** (below) · **Documents** (like a shared drive: by program
  SVI / YLT / YDC / YAP / Organization `[data-aodprog]`, search, ＋ Add a document — name, program, kind `AO_KINDS`: letter, MOU, project
  agreement, registration & tax, report, compliance, staff record, other — dates, a file up to ~4 MB; `aoDocSave` / `aoDocFile` /
  `aoDocDelete`, the list in `adminDocs:<campus>`, each file `admfile:<id>`; **🧭 What goes where** `#aoWhere`, `AO_WHERE`) · **Letters &
  MOUs** (our agreements with the government `#aoAgree` — documents of kind MOU / project agreement / registration with their end dates
  and "ask to renew by" 90 days before; then each program's three support letters Province → MoEYS → MOFA, `aoLetter`).
- **Staff** (`aosHtml_`, `S.aos`; Uriah: "tracks all of our campus staff … campus staff, YAP, outside ministry staff, SR ministry staff …
  who is YAP and who's not … the contract, their phone number"): `aoStaff(user, pin, campus)` — everyone active on the campus with their
  kind (`aoKind_`: campus, yap, ministry, srmin — Sry Noi, LTN, Ponlork School — or unset), Khmer / international, position, phone, the
  contract from HR (`contractState_`) and the program they count under (`aoAutoProj_`: YAP, Leadership Development → YLT, YDC, Outreach
  Teams / Evangelism / Community Night → SVI, else base support). Tiles that filter (`[data-aosgrp]`), **Staff on each program** —
  expatriate and local against the agreement's limits (`aoCapsSet`, typed by the office; `#aosCapsEdit`) — who needs a contract or work
  permit looked at (`#aosAtt`), search, **Download (CSV)** (the MOU's Article 15 fields first: full name, nationality, passport or ID,
  position, contract, work permit, family, address) and Print / PDF. A row opens the office's own record (`aoStaffSet`): counts under,
  position, passport or ID, started work, work permit until, visa until, family with them, address in Cambodia, note — **kept in
  `adminStaff:<campus>`, never on the staff record**, so nothing of it reaches a roster, a profile or a boot.
- **📨 Invitations** (Dec 2026, Andrew: "letter of invitations for them to apply for the e visa … synced … print do a wet stamp and then rescan
  … flag … india or other nations"): `aoInvTeams` lists the campus's team applications (not deleted, not closed, not gone more than 60 days)
  with their dates in Cambodia (`invDates_`: the itinerary's first arrival to last departure), every person (`teamPhotoPeople_`) with sex,
  nationality, passport number and position (`SVI Team Leader` / `SVI Project Intern`) — from what staff typed (`portal.invLetter.people`),
  else what the passport reading found (`portal.ppInfo`: **the birthday reading of a team's passports now also returns the passport number,
  nationality and sex**, `BDAY_SCHEMA`, kept unless typed), else the team list's sex — and `hard` for a nationality in `INV_HARD` (India,
  Pakistan, Bangladesh, Sri Lanka, Nepal, Nigeria…: "may be asked for more documents, or need to apply at an embassy — check before they
  book flights", with a link to the application's "needs additional documents"). The page (`aoiHtml_` / `aoiEdHtml_` / `bindAoi_`, `S.aoi`):
  the list (`[data-aoiteam]`: not made / made / ✓ stamped copy sent, passport numbers missing, the flag), the editor (dates `#aoiFrom` /
  `#aoiTo`, letter date, what they will do, a row a person `[data-aoipf="i|field"]`, 🔎 Read the passports `#aoiRead` → `aoInvRead` →
  the background reading), the letter drawn live under it (`aoiLetterHtml_`, the sample's wording, A4 on the letterhead), Save
  (`aoInvSave`), 🖨 Print (`#aoiPrint`: saves as made, prints the letter alone on A4, `body.aoiPrintOn`, `@page aoiletter`), **Upload the
  stamped copy** (`aoInvUpload` → a doc of kind `invitation` on the team's record, logged — which is what opens the team's e-visa steps in
  the portal; `aoInvDoc` opens it). **The letterhead and signer** are set once (`#aoiSet`: a PDF — its first page drawn to a picture on the
  phone with pdf.js — or a picture; signer, title, address, contact, the date SVI was approved) → `aoInvSettings`, kept in
  `aoLetterhead:<campus>`, **never in the code**. Same gate (`govAuth_`).
- **Reports** also have **Jan – Jun** and **Jul – Dec** (`h1` / `h2`), and SVI counts children (boys / girls) and people served, each team too.
- **📋 From the campus's own report** (Dec 2026, Andrew: Poipet's report "into the annual report and the impact app recap"): each program on
  Reports has a fold of numbers typed from the campus's report for that period (`govNumsHtml_`, `#govNums_<part>`, `[data-govf="part|n:key"]`;
  `GOV_NUMS` / `GOV_NUMS_C`: SVI teams, people, male, female; YLT students; YDC classes, students, community school classes / students,
  enrolled across the year, Facebook followers; YAP students; each with a year target) → `govReportSet(…, part, 'n:key', value)` (whole numbers,
  '' takes it away; kept as `notes[period][part].nums`). A typed target or figure moves the program's goal bar. **Our year reads them**
  (`govRecapNums_` → getRecap's `rep`; a level from the period that ends last, a whole-year entry first; SVI's counts added up over halves or
  quarters): recap.html's `withRep_` lays them over the app's rows as one more week of a level — YDC students on YDC's Youth Enrolled, a
  community school's on Poipet's GP Education (`REP_CS`), YLT students on the campus's DTS / GPDTS (`REP_LD`, less its other schools) — so
  a figure counts as the larger of the two, never both; YAP students get their own screen, YDC's followers a line. SVI's figures are kept for
  the report only (teams can stay on both campuses' lists). tests/test-recap.mjs, test-admin-office.mjs.
- Words inline {en, km} (`GOV_TX`), Khmer a draft. tests/test-admin-office.mjs (server and page; `AO_SHOTS=<folder>`). sw.js SHELL v80.

## Other YWAM bases run their own copy (Dec 2026, Uriah: "other YWAM bases … fork … they can do anything they want with it")
- **MIT licence** (`LICENSE`, `package.json`), with the parts it doesn't cover listed (vendor code, fonts, YWAM GP's marks, the KBC
  vocabulary book). **`docs/SETUP.md`** is the step-by-step guide: fork on GitHub, import into Netlify, set `GP_ADMIN_CODE` /
  `GP_LEADER_CODE`, become the first admin, every optional setting, "Sync fork" for YWAM GP's updates, what to change to make it
  theirs. The README points to it. **A new setting the functions read must be added to SETUP.md** — tests/test-fork-ready.mjs
  fails otherwise.
- **A copy starts empty** (`seedsOn_` in api.js): the imported teams (team-seed.js) and Siem Reap's rooms (HOSP_SEED) are laid in
  only when `URL` is YWAM GP's (gonpreah.org or the old Netlify address), on a computer with no `URL` (the tests), or with
  `GP_SEED_DATA=on`; `off` leaves them out anywhere. A test that sets `process.env.URL` to another address and needs them sets
  `GP_SEED_DATA='on'` (test-team-birthdays does).
- **The first admin of a new site**: while no active admin exists (`isActiveAdmin_`), the waiting page offers "Setting up this
  site?" (`awaitingBoot_` → `firstAdmin`, `S.firstAdmin`) and `staffJoinCode` with the site's `GP_ADMIN_CODE` makes that waiting
  account an active admin in Campus Leadership (Campus Director). Once any admin exists it is never offered or taken again.
- The redirects to impact.gonpreah.org (netlify.toml, sw.js, the pages' heads) only fire on YWAM GP's old Netlify address, so a
  copy on its own address is unaffected.

## Keeping Netlify's bill down (Dec 2026, Uriah: "our Netlify credits are burning too fast")
A week before this: ~180,000 requests, ~4.2 GB downloaded, ~17,000 `api` calls (median ~1.4 s, ~145 KB each); the app was
served at two addresses. Netlify charges for requests, bandwidth, function time and each production deploy — so batch
merges to `main` (each one is a deploy, and every phone then downloads whatever files changed, km.js above all).
- **One address** (netlify.toml, sw.js, the head of teams.html / portal.html): the app is impact.gonpreah.org. The site's
  own address (transcendent-crostata-c9b7f4.netlify.app) is a 301 to it, except `sw.js` and `/.netlify/*` — a phone
  installed from the old address must still fetch the new worker (a worker refuses a redirect) and a copy still open
  there must still reach the server. On the old address the worker keeps nothing and answers every page with
  `gpMoveHtml_`: it opens the same page on impact.gonpreah.org with the phone's `gp-*` keys in `#gpmove=…` (not the boot
  copies, ≤20 KB a key, 120 KB in all) — the sign-in and the offline queue. The page there takes them only when
  `document.referrer` is the old address, never over a key it already has, and takes the hash out of the address at once.
  iPhones that added the app to the Home Screen from the old address should add it again from impact.gonpreah.org (it
  opens with Safari's bar until then). Rules 1 and 2 can go once Netlify shows no traffic on the old address.
  tests/test-one-address.mjs.
- **Fewer calls per open** (`gpKeep_` / `gpKeepPut_` / `gpKeepDrop_` in 01-core.js, `gp-keep` on the phone, one person's at a
  time, dropped on log-out): who's here (`GP_KEEP_WHO_MS`, 30 min) and Coming up (`GP_KEEP_CAL_MS`, 2 h, keyed by the day)
  are asked only when the phone's copy is older; an open is then one call. **A pull to refresh is one `getMyBoot`** (it was
  ten separate calls — the roster and getData each carrying every photo) and asks those two afresh.
  tests/test-calls-per-open-ui.mjs.
- **A face in a list is a link** (`photoOf_` / `photoData_` / `photoServe_` in api.js): every roster, getData's included,
  carried each person's photo inside it (~1 MB for 72 people on every open; a picture can't be compressed, and Netlify
  already brotli-compresses the rest of an answer). Now it is `/.netlify/functions/api?p=<id>&h=<16 hex of the picture's
  sha256>`; a GET to it answers the picture (small copy, else full) with a year's `Cache-Control` and
  `Netlify-CDN-Cache-Control: … durable`, so each phone fetches a face once and Netlify's edge answers the rest. A wrong or
  missing hash, an applicant or an unknown id is a 404: a face can't be fetched from an id alone. A new photo is a new
  link. The owner's own record (`selfStaff_`) and a person's page still carry the picture itself; the worship hub's own
  copy keeps the picture (`photoData_`). **A test's little server must pass a GET to the API through as a GET**
  (test-photo-thumbs-ui does) — it used to treat every API request as a POST.
- **Static files** (netlify.toml `[[headers]]`): fonts a year (immutable), `vendor/` a month, `.png` / `.jpg` a week,
  `sw.js` always checked. Scripts and stylesheets keep Netlify's default (checked, 304 when unchanged) on purpose: the
  pages ask for them as `file?v=<hash>` and the worker keeps each version (`versioned_`), but a header rule can't see
  `?v=`, and a long cache on the plain name would freeze copies loaded without one. **portal.html is stamped at deploy
  too** (stamp-assets.mjs `PAGES`). **"Is there a new version?" is one HEAD** of the page on the site (it names every file
  by its contents, so any change changes the page — `GP_VER_FILES` shrinks to the page when the page is stamped); it was
  ~55 HEADs at every open and pull. The real cost of static files is each deploy: a phone downloads every file that
  changed (km.js, ~330 KB compressed, changes in most merges), so fewer, batched merges to `main` save the most.
- **A warm server keeps what it read** (`warmGet_` in api.js, used by `readJSON`): each blob's text with its ETag, in
  memory (≤ 60 MB a server instance, the least recently read dropped first); the next read is `getWithMetadata(key,
  {etag})`, so the store sends a body only when the blob changed — never stale, as the store is asked every time. Not in
  the preview, nor with a store that has no conditional reads (the tests' fakes). `mutateKey_` / `mutateStaff_` still read
  the store directly. **A PIN or password is checked once a call** (`verifyStaff_` keeps `__cred:<user>:<sha256 of the
  pin>` in the request's scope; `verifiedTail_`): a boot's dozen parts each verified it, each a try reserved and settled
  on the account's counter (~40 writes for one open) and, for a password, a PBKDF2 hash each. tests/test-warm-reads.mjs.
- **Not changed, worth trying by hand**: Netlify → Site configuration → Functions → Region. Functions run in the US by
  default and every user is in Cambodia; Singapore would cut each call's round trip, but only if the Blobs store is near
  it too — measure a few calls before and after.

## Saves that can't undo each other, and Admin → App problems (Dec 2026, Uriah: "start on the lost saves and error list")
- **What was wrong**: a save reads a whole list, changes one row and writes the list back; two in the same second and the second put
  the first one's row back. Forty at once in a test: 4 of 40 sets of goals kept, 22 of 40 check-ins, everyone told "saved".
- **`mutateKey_` / `mutateStaff_` now write only if nobody else has** (`casMutate_` in api.js: `onlyIfMatch` on the ETag it read, else
  read again and change THAT; up to `CAS_WAIT_MS`, then `busy`, which always means nothing was written). Reads carrying no ETag, or one
  that never matches → `casOffNow_` (a `safe saves:` line in the function log) and saves take turns with a lock (`oneAtATime_`,
  `saveLock:<key>`). The tests' plain fakes and the preview go the older way. `mutateKey_`'s 4th argument shapes the rows as the key's
  reader does (`mutateEntries_`, `mutateKpiDaily_`).
- **And every other list** (Dec 2026, Uriah: "Go all out"): `writeJSON` itself is safe now, so the ~200 places that read a list, change it and
  put it back (candidates, GP Tasks, leadership's board, 1-on-1s, leave, the Teams Database…) no longer undo each other. It writes only over
  exactly what the request read (`onlyIfMatch`; one write, as before, when nobody came in between); if somebody did, `merge3_` lays what THIS
  request changed over what they saved — rows matched by `id` at any depth, a log both added to keeps both, a plain list of values is merged, the
  same single value changed by both is ours — and writes that. What was read is found again from the very rows the handler holds
  (`SNAPS`, `snapOf_`), so nothing at the call sites changed. Can't get in for `CAS_WAIT_MS` → `busy`, nothing written. Rows WITHOUT an `id`
  can't be matched (ours wins, as before): **give new rows an `id`**, and use `mutateKey_` for anything that must be decided on the
  latest copy (a claim, a count, a limit) — a merge keeps both sides, so two people can both take the last bed.
- **The page** (`BUSY_AGAIN` in 01-core.js): `run()` asks a `busy` save again by itself, three times; a habit that can't be saved unticks and says
  so; a queued save turned away stays queued.
- **Admin → 🩺 App problems** (`problems`, teams/70-problems.js, `adminProblems`; blob `appErrors`, 80 rows, 45 days): what broke on phones
  (`reportProblem`, sent by the error boundary in teams.html; five a visit), server crashes and saves turned away (`errServer_`). One row a
  problem: message, file:line, times, how many people — never who; `errClean_` cuts out emails, numbers, keys, quoted text and Khmer.
- tests/test-safe-saves.mjs, test-problems-ui.mjs. Khmer §290. sw.js SHELL v83.

## The clean-through of Dec 2026 (Uriah: "a real high level clean through the app, finding any issues … only do one update")
Four read-throughs (the server's rights, the page code run as every role, the newer screens at 320 / 390px in both languages and
themes, and a second look at the cost work), each finding checked against the real code. Shipped with the cost work as one deploy.
- **Server** (tests/test-clean-through.mjs): "delete" with an empty id removes nothing — `cnInvite`, `localOutLog`, `localOutSave`,
  `cafeEventPlan` did `splice(-1)`, so anyone could delete the last invite or logged outreach (`not_found` now). **The access code
  never opens Campus Leadership** (`staffJoinCode`: a sign-up that named it is let in with the move kept as `cltRequest`). **A Connect
  Claude key can't change the email** (`viaClaudeKey_`, set by `claudeKeyOk_`; the email is how Google finds a profile, so it was a
  way to take the account over). A team's **leader place** can't be taken from the team link by a new account (`teamAppJoin`:
  `other_account`), and joining writes `candidates` through `mutateKey_`. A job plan saved with quarters missing after handing in is
  no longer "handed in".
- **The one-address move**: the sign-in is carried ONCE (`gp-moved` on the old address), smallest keys first, 60 KB at most; offline
  it still tries the new address. **Faces are kept by the worker** (`face_`, cache `gp-faces`, for `api?p=&h=`), so they show offline.
  `warmGet_` reads any body-less answer to a conditional read as "unchanged", never as "gone".
- **Pages**: Kitchen Finance's "Left" figure was invisible (`--goodInk` on paper → `--good`); the job rows were raw browser buttons;
  under 360px Campus Leadership's seven tabs are three a row and a ministry's five top tabs no longer break mid-word; local
  outreach's Day / From / To share the row (`.dateRow > div`); ☰ → Bible isn't offered where it can't open (the preview);
  thirteen strings had no Khmer (§254). ~170 lines of functions nothing called were removed.
- **My Home, shorter** (Uriah: "make the bible and Santa thing not take so much space"): the verse strip is two lines (a tap opens all
  of it) and Secret Santa one slim row — CSS only, at the end of teams.css; the markup and ids are as they were.
- **Light or dark behind My Home's ⚙️** (Uriah): the gear's panel ends with Appearance — Auto / Light / Dark (`#dashTheme`, the same
  `[data-theme-set]` buttons and `gp-theme` as Profile & settings).
- **Not changed, known**: `callHear` / `callSay` don't spend the daily cap (only `callTurn` does); `schoolAppJoin` trusts the name a
  student taps on the school link; dates are checked by shape (`2026-12-99` is stored by `cafeEventPlan`).
- **After the deploy, check by hand**: the old address's `/sw.js` answers 200 (not a 301), `/teams.html` a 301, and a POST to its
  `/.netlify/functions/api` still answers JSON; one iPhone installed from the old address opens signed in.

## The Library, simpler, and a slideshow on every book (Dec 2026, Uriah)
"I can't get access to the slideshow. Put the slideshow on all of the books … have it be one of the options, and also reduce the options … clean up the way
the library is organized … I like the covers, I like the layout mostly, but it's also a little too complicated." (Replaces what the Library notes above say
where they differ.)
- **A book** (`libBookHtml_`): the cover beside the title, then three ways in side by side, on a phone's first screen (`libWaysHtml_`, `#libWays`): 📖 Read
  (`#libStart`; Continue · Key idea n) · 🎧 Listen (`#libListenStart`; greyed "Coming soon" until it is recorded in the language being read) · 🖥️ Slideshow
  (`#tchGo`). The rest is one fold, **More options** (`libMoreHtml_`, `#libMore`, `S.libMore`): mark as read, slides as PowerPoint (both languages),
  the teacher's notes on paper, and recommend / book of the month for leaders. No topic chips, no Next book.
- **The slideshow is for everyone** (no longer beta part `teach`; guests and students too): one tap opens it, every idea, in the app's language; 🌐
  (`#tchLang`) turns Khmer → English → both. No card, language or length to choose first (`tchWhen_` gets the words for the PowerPoint and the notes).
- **The home** has two tabs (`#libTabs`, `S.libTab`): **Books** — search (titles, authors, topics), six places to jump to (`LIB_GROUPS`, `#libGroups`; the
  nine shelves stay in library.js, two that belong together share a row and a page: `g-faith`, `g-lead`, `g-work`), book of the month and
  recommendations when there are any, Continue reading (with the next book of each plan I'm on), Start here, a row a group; **My reading** — books read,
  goal and badges, reading plans, what encouraged us, what the campus reads. A shelf is a page of its own (`#libShelfTitle`). A tile says only the minutes and 🎧.
- **The books added since are recorded by themselves, once** (`bookAudioNew_`, hourly, flag `once:bookAudio3`): only books with no recording in a language
  (`job.onlyNew`, `job.has`); nothing already recorded is in the queue. It waits for a recording that is going; one stopped by hand is left.
- tests/test-library-ui.mjs, test-library-club-ui.mjs, test-teach.mjs, test-book-audio.mjs. Khmer §315.
