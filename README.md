# GP Impact — the YWAM GonPreah (កូនព្រះ) staff app

The app YWAM GonPreah (YWAM GP) runs its two campuses on, in **Siem Reap and Poipet,
Cambodia**. It works on a phone first, in English and Khmer, and installs to the Home
Screen like an app. Staff, students, short-term teams, applicants and the advisory board
each get their own view of it.

**Live:** https://impact.gonpreah.org · **Code:** https://github.com/gonpreah/YWAM-gp-impact

## What it does

**For every staff member**
- **My Home** — this quarter's rocks, this week's goals, today's tasks and habits, the
  verse of the day, and what is coming up.
- **Weekly health check-in** — eleven questions every Tuesday. Answers are private to the
  person and their one mentor; leadership only ever sees pooled totals.
- **Mentorship and 1-on-1s** — a check-in before each one, notes and follow-ups after,
  two a month.
- **GP Tasks and Calendar** — personal and ministry task lists, tasks given to other
  people, the campus calendar, and "talk it through" to turn spoken thoughts into tasks.
- **Leave requests**, **my contract** and the papers to sign, **my finances** (support
  raising, a simple budget, what is owed to the base).
- **Tests** — personality, strengths, fivefold gifts, Enneagram, energy at work — all
  written by YWAM GP — and a yearly plan of which job each person wants to do.
- **Library** — ten-minute summaries of about seventy books, in English and Khmer, with
  audio; Bible reading plans; Learn Khmer / Learn English.

**For each ministry**
- **My Ministry** — a page per ministry: what to do today, its tools, and its
  **Scorecard** of weekly numbers.
- **Tools that count the numbers themselves**, so nobody types a report: the Cafe's till,
  a school tool (roll, tests, payments), hospitality's rooms and beds, outreach team
  schedules, kitchen budget, worship plans, intercession, DTS schools, local outreach.

**For leadership**
- **Rocks and the Scorecard** — quarterly priorities and weekly numbers, in place of
  OKRs and KPIs.
- **The weekly leadership meeting** — run in the app in seven timed parts: scorecard,
  rocks, agenda items, tasks.
- **The quarter's structure** — who serves where, arranged on a whiteboard.
- **Finances** — the finance office's dashboard, allocations and staff debt.
- **Quarterly report** — ministry by ministry, for donors, the board and government.
- **Vision** — one plan for the whole organisation that rocks point to.

**For people who aren't staff**
- **The Portal** — applications for schools, staff, volunteers and short-term teams,
  with documents, e-visa steps and legal forms signed on a phone.
- **The team app and the student app** — a limited view for visiting teams and DTS
  students: schedules, outreach numbers, strengths, sharing the gospel.
- **The advisory board** — read-only oversight of both campuses, and its own meeting room.

**Behind it**
- **Admin and HR** — accounts, approvals, contracts, staff structure, app use.
- Works with no connection, backs itself up every night, and sends phone reminders.

## Running it for your own YWAM base

Any YWAM base is welcome to run its own copy: fork this repo, connect the fork to Netlify,
set two codes, and you have your own app with your own data. Your copy starts empty —
none of YWAM GP's people or numbers come with it. Pull in YWAM GP's later improvements
with GitHub's **Sync fork** button whenever you want them.

**Step-by-step guide: [`docs/SETUP.md`](docs/SETUP.md).** Free to use and change under the
MIT licence ([`LICENSE`](LICENSE) — it also lists the few parts that aren't ours to give).

## For developers

| File | What it tells you |
|---|---|
| **`CLAUDE.md`** | How every part works, the data and privacy rules, and the "do not break" list. Long, and the place to start. |
| **`docs/SETUP.md`** | Setting up a copy, and every optional setting. |
| **`tests/README.md`** | How to run the tests. |

### How it is built

No framework, no bundler, one deploy. Netlify serves `public/` as it is and runs the
backend as functions; all data is in Netlify Blobs.

```
public/
  teams.html          the app's page; its code is public/teams/*.js, loaded in order
  teams/teams.css     its styles
  portal.html         the application portal
  tasks.html          GP Tasks as its own installable app (built from teams.html)
  finance.html        the finance tool (built from docs/drafts)
  worship.html        the worship team's hub (built from docs/drafts)
  go.html             the invite page a QR code opens
  help.html           the guide to each ministry's numbers
  rollup.js           the maths behind every figure on every dashboard
  taxonomy.js         campuses, departments, ministries and their numbers
  km.js               the Khmer dictionary — reviewed and unreviewed kept apart
  library.js          the Library's books (library-km.js for Khmer)
  sw.js               offline copy and phone notifications
netlify/functions/
  api.js              the backend: one endpoint, a handler per call
  backup.js           the nightly backup, 30 nights kept
  reminders.js        hourly phone reminders
  …                   audio, QuickBooks, socials, voice and book-audio helpers
scripts/              build steps for the generated pages, and backup restore
tests/                about 270 test files; `node tests/run-all.mjs`
```

### Pushing to `main` deploys to production

Netlify builds `main` on every push and publishes it to the live address. There is no
staging step. A push to any other branch deploys nothing, so work on a branch.

CI runs the tests on every pull request and every push to `main`, as two checks:
`server tests` and `browser tests`. Run them yourself first:

```sh
node tests/run-all.mjs server   # the fast half, nothing to install
node tests/run-all.mjs          # everything; the browser half needs Playwright
npm install --no-save playwright && npx playwright install chromium
```

### Running it locally

```sh
npx http-server public -p 8899 -c-1
```

That serves the real pages. Anything that reads or writes data needs `netlify dev` or a
stubbed API; every browser test stubs it or runs the real `api.js` against an in-memory
store, so copy one of those. A local clone cannot reach the base's real data.

## This repo is public

No secrets, no passwords, no photos, no health answers and no real names are in it. All
of that lives in Netlify's storage and settings, never in git. Keys and codes
(`GP_ADMIN_CODE`, `GP_LEADER_CODE` and the optional ones in `docs/SETUP.md`) are set in
Netlify only.
