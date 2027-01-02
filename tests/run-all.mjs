/* Runs the whole suite and prints one line per file.

   Server tests import the real netlify/functions/api.js against a fake
   @netlify/blobs, so they are fast and need nothing installed. Browser tests need
   playwright and a Chromium; they are skipped with a message if it is missing,
   rather than failing the run for someone who only touched the API.

   Usage:  node tests/run-all.mjs           all of it
           node tests/run-all.mjs server    just the fast ones
*/
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const SERVER = [
  'test-fork-ready.mjs',     // another base's copy: starts empty, its first admin by the site's admin code, the licence, the setup guide names every setting
  'test-clean-through.mjs', 'test-secret-santa-rush.mjs',  // the clean-through's server fixes: deleting with no id, the access code and Campus Leadership, a Claude key and the email, a plan changed after handing in
  'test-safe-saves.mjs',     // saves that can't undo each other: forty at once (check-in, goals, habits, ministry numbers) all kept; the problems list keeps no names
  'test-warm-reads.mjs',     // a warm server keeps what it read and asks the store "changed since?"; a PIN is checked once a call
  'test-admin-add.mjs',
  'test-mbook.mjs',
  'test-ops.mjs',
  'test-support-share.mjs',  // support raising: one tracker for a husband and wife — nothing shared until the other says yes, both change one list, each keeps a copy on stopping
  'test-socials.mjs',        // GP Media's socials: followers from Facebook, Instagram and YouTube, a stand-in for Meta and Google; tokens never sent
  'test-srq.mjs',  // SR Ministries' quarter book (server): schools, their own age groups, a quarter cleaned, who may, what has numbers stays
  'test-hosp-fin.mjs', 'test-ydc-fin.mjs',      // Hospitality's finances: who opens it, a month's expenses, guest-nights from the bookings, cash and ABA advances
  'test-kitchen-fin.mjs',    // Kitchen Finance (Culinary): who opens it, people → the week's budget, the grocery bill, the cash advance given → handed in → checked, cook's pay and foreigner food only when ticked
  'test-worship.mjs',        // the Worship rota: who makes it, drafts hidden until published, cleaned weeks, its numbers as tool:worship rows never over a typed one
  'test-tests.mjs',          // Tests: the fivefold gifts are scored on the server; the couple check-up is only ever sent to the two partners and their counsellor
  'test-library-club.mjs',   // the Library, read together: book of the month, plans, notes, sharing only with a yes, recommendations, who may give a plan
  'test-lib-notes.mjs',      // the Library's highlights and notes: who sees them (me / my mentor / my campus), likes, comments, prayer requests
  'test-game.mjs',   // the week's board: points and streaks from what is stored, what others see, the doors
  'test-photo-thumbs.mjs',   // lists carry the small copy of a photo; the owner and a person's page the full one
  'test-library.mjs',   // the Library's books: every field, shelves, unique ids, valid ISBNs, no quotations
  'test-required.mjs',  // books read on your account; the papers everyone signs, who sees what, versions, the contract
  'test-ministry-tools.mjs', // Campus Leadership "My week" and the Cafe tool fill their weekly numbers; who may use them; server-side prices
  'test-pip.mjs',            // performance improvement plans: who may start one, the person sees it only once shared, ack / self-ratings theirs, check-ins and closing the leaders', nothing on the roster or a profile
  'test-job-plan.mjs',       // the year's plan: a 1st and 2nd choice each quarter, EOS's three questions, the commitment; everyone's plans only for Campus Leadership, HR and admins
  'test-p360.mjs',           // 360 reviews: answers kept with no name, counts not who, results only closed and from 3+, comments shuffled, plan and quarterly reviews the person's own
  'test-fin2.mjs',           // the finance tool's records: only the office saves, leadership reads, a save from an older copy is refused
  'test-fin2-att.mjs',       // the finance tool's Other attachments: the office adds files in parts, leadership opens them, others refused
  'test-finance.mjs',        // the finance tool: only the Finances office saves; leadership sees debt as totals only; shape checks; names matched; dept staff debt follows
  'test-qbo.mjs',            // QuickBooks: only the office connects; single-use state; tokens never leave the server or reach the backup; P&L + ageing come in as an upload's would; refresh, reconnect, Location, disconnect, nightly
  'test-finance-parse.mjs',  // finance.js reads the three reports (made-up PDFs' text): P&L lines and totals, the Burn Rate's tables, the ageing buckets, a spreadsheet paste
  'test-khmer-translit.mjs', // Khmer → Latin readings for Learn Khmer (scripts/khmer-translit.mjs): series, finals, clusters, where a word splits, hand readings; the data file carries what the script makes
  'test-lang-test.mjs',     // the language level test: each person's own results (cleaned, ten kept, Khmer and English apart), only their campus's leadership, HR and admins see everyone's latest, nothing on the roster or a profile
  'test-book-audio.mjs', // the Library recorded with Gemini's voice (Admin → 🎧 Book audio, a stand-in Gemini): sample, background runs that carry on, never twice, the key only in a header
  'test-km-gemini.mjs', // the app's unreviewed Khmer written again by Gemini on the server (a stand-in Gemini): only drafts sent, bad answers refused, waits on the limit, runs once
  'test-library-audio.mjs', // recording the Library by hand (scripts/record-library-audio.mjs, Azure stood in): each screen's words, only what changed, the key never printed, upload; audio.js / libAudioIndex read-only
  'test-firstrun.mjs',   // empty / junk / ragged store, malformed requests
  'test-boot.mjs',       // getMyBoot: one call per page open
  'test-access-fixes.mjs',
  'test-access-fixes-2.mjs',  // the access audit's smaller items (Nov 2026)  // the access audit's fixes and where someone serves (Nov 2026)
  'test-login-burst.mjs',  // the sign-in limit holds against a burst of guesses (access audit, Nov 2026)
  'test-week-auth.mjs',  // weekly health: anonymity + mentor visibility
  'test-okr-auth.mjs',   // OKR writes stay inside your campus + department
  'test-okr-easy.mjs',   // (was the OKR editor) the OKR pages are gone from the page's code and its words; the stored objectives and their handlers stay
  'test-rock-tasks.mjs', 'test-rock-left.mjs', 'test-projects.mjs', 'test-gp-tabs.mjs', 'test-deptmeet.mjs', 'test-workscore.mjs', 'test-starter-sets.mjs', 'test-dts-welcome.mjs',      // Rocks and tasks, joined (beta): a task under a rock, the rock's progress from its tasks, the meeting's task for a rock
  'test-rocks.mjs',      // Rocks: who writes which (campus and department from the staff record), every staff member reads; objectives and the meeting's rocks move across once; the Scorecard's goals
  'test-ministry-today.mjs',   // My Ministry → Today on the server: the win of the day (who writes, one line of 200, ten a day, 60 days), the day's own value saved twice is saved once, the days a ministry was active, a page open writes nothing
  'test-year.mjs',       // weeks belong to a year; writing numbers needs a name
  'test-week-year.mjs',  // 28–31 Dec 2026 are week 1 of 2027: both pages and the server agree, and a week 1 saved then lands in 2027
  'test-read-your-writes.mjs', // a save answers with what it saved, not a stale read
  'test-goals.mjs',      // weekly goals are percentages, and old ticked rows still read
  'test-smart-goals.mjs', // Annual Goals (SMART): year+category isolation, ownership
  'test-one-on-one.mjs', // 1-on-1 requests: mentor/mentee pairing, recipient-only response
  'test-admin.mjs',      // Campus Leadership sign-ups need approval; isAdmin gates account management
  'test-admin-race.mjs', // two admin writes to the same staff record at once don't let one silently undo the other
  'test-ministry-leader.mjs', // ministry leaders (admin-assigned) own the metric list; personal numbers; renaming a custom metric moves its history
  'test-leadership-rename.mjs', // Base Leadership → Campus Leadership (and its director row → Campus Director): old-name rows read back new, old-name accounts keep every right
  'test-team-count.mjs', // a team's head count includes its leader and co-leaders: the question says so, the Teams Database never counts fewer than the people listed, SR Hospitality's request says where the number comes from
  'test-outreach.mjs', // Outreach Teams: who reads and writes the ministries directory and the teams' schedules, repeating visits (the page and the server lay them on the same days), publishing onto the team's portal, the Calendar's visits
  'test-team-trips.mjs', // Outreach Teams: one record per team (seeded from the Lovable hub), campus-bound add/edit/delete, teams become weekly rows in the week they leave and replace hand-logged ones
  'test-hospitality.mjs', // SR Hospitality: Hospitality ministry + admins only; buildings, rooms, beds; bookings cleaned, no bed in two bookings a night, maintenance beds out; upcoming Teams Database teams are bed requests until booked; bed board moves / swaps / placing / taking off
  'test-admin-view-campus.mjs', // Admin → Look at a campus is only a view (the profile never moves; personal saves keep their own campus) and Campus Leadership → Mentors (their campus only)
  'test-hosp-simple.mjs', // SR Hospitality, simpler: move many at once (all or nothing, from tonight, undo), a team's head count follows into its booking, an arrived team's leaving day moves, teams that left free their beds hourly, a leader listed twice counted once
  'test-duty.mjs', // weekly schedules: Culinary makes the cooking schedule, Hospitality the morning chores (and admins); new weeks from the template then the week before; drafts hidden until published; names on offer (campus staff, other staff, teams here, guests, typed before); a team sees them in the portal once arrived
  'test-holidays.mjs', // national holidays aren't leave: Khmer New Year and Christmas week (Mon–Fri of their week, every year) and dated Pchum Ben, counted out of every request on file; admin keeps the dated list; schedules leave out staff on leave all week
  'test-lead-meeting.mjs', 'test-l10.mjs', // the leadership meeting: Campus Leadership + admins only; the meeting day; scorecard (typed / linked to a metric), rocks, headlines; the running state on the server; to-dos through the board into GP Tasks; issues solved through their card; the record
  'test-my-score.mjs', // a leader's own role scorecard, and the stars that put numbers and rocks on the leadership team's
  'test-dir-score.mjs', // the Campus Directors' scorecard: only what the app counts, international and Cambodian staff, nobody named
  'test-quarter-report.mjs', // the quarterly report, ministry by ministry: who opens what (whole campus / own ministries / the board), the one call, each tool's highlights, nothing private in any answer, the story's rights and caps, quarter edges, the bell's boot field
  'test-board-room.mjs',   // the Advisory Board: the invite link (hash only, one use, Google / PIN / a staff profile), the read matrix for both campuses, every handler walked with a board sign-in (no write outside its room), the room's blobs apart from a campus's, the privacy scan
  'test-lead-board.mjs', // the leadership meeting board: Campus Leadership + admins only, cards (agenda item / project, owner, due, OKR link) cleaned, Done stamped and cleared, campuses apart
  'test-structure.mjs', // quarterly org-structure snapshots: admin-only save built on the server from active staff, read exact / latest-earlier (copied) / none, per campus, replace on re-save
  'test-admin-leave.mjs', // Admin → Leave: only an admin reads everyone's requests (who, campus, dept, mentor, reason) and year totals; admin decides waiting/noted ones, not decided ones
  'test-staff-ids.mjs', // every staff record gets its own id on read: a missing one is minted, a duplicate re-minted for the later row, the repaired list written back once; repaired accounts work by their new id
  'test-hr.mjs', // Human Resources: only admin/hr may read or write; contracts (signed month + years, renewals as rows), attachments as their own blobs, old-CRM pre-fill, archive = deactivate, unarchive
  'test-hr-candidates.mjs', // HR → Candidates: the gate, a candidate is a name + type + stage, stage moves are logged, notes append, follow-ups due within a week count on boot, archive/unarchive
  'test-applicant-walls.mjs', // every handler tried with an applicant's sign-in: none of staff's or admin's opens, nothing of anyone else leaks
  'test-intercession.mjs',   // Intercession: who plans and reads, cleaning, prayer needs (private ones), the fast and its joins (counts only, never who), the weekly rows (tagged tool:intercession, never over a typed number)
  'test-worship-hub.mjs',    // Worship Hub: who opens it, what a member may save, profiles from the app, approved time off, the song import, a week's worship leader building its run sheet
  'test-dts.mjs',            // GPDTS: the board's gate and counts, the pipeline's weekly rows (tagged, never over a typed number), graduated / potential staff, lectures, contacts, a lead joined by sign-up, who sees what on the portal
  'test-school-pipe.mjs',    // DBS, BCS, SMS and Poipet's DTS count their students from the portal (tool:pipe), never over a typed number
  'test-cs-auto.mjs',
  'test-somd.mjs', 'test-learn-all.mjs', 'test-one-name.mjs', 'test-media.mjs', 'test-tech.mjs', 'test-school-tools.mjs', 'test-scorecard-live.mjs', 'test-team-hub.mjs', 'test-share-teams.mjs', 'test-cu-home.mjs', 'test-church-partners.mjs', 'test-sports.mjs', 'test-pray-hub.mjs', 'test-pray-words.mjs', 'test-cn-hub.mjs', 'test-hr-dash.mjs',        // Evangelism and Community Night count local outreach, QR scans and invites (tool:cs)
  'test-dts-advances.mjs',   // GPDTS → Finances → Advances: the Finance office's DTS advances on the board, the team's spends saved and cleaned, locked once settled, and settled spends turned into lecture expenses once
  'test-dts-budget.mjs',     // GPDTS → Finances → Budget: a school's plan line by line, saved whole and cleaned, expenses on its lines, the plan on the Finances office's card
  'test-dts-fees.mjs',       // GPDTS lecture fees: each student's A/B/C category from their country (any spelling), the school's total from the accepted students, the same on the Finances dashboard for the office and Campus Leadership only, nothing from the application
  'test-portal-outcome.mjs',  // the portal: Cancelled / Rejected from the stage list close an application into the archive (stage kept, logged, reopenable); a portal admin renames an application, its account and a team's name
  'test-app-use.mjs',        // Admin → App use: the days each person opened the app (once a day, 90 kept) and saved a habit; admins only; only dates; the campus's active staff
  'test-tasks-app.mjs',      // GP Tasks as an app of its own: getTasksBoot is its one call (who you are, the roster, the tasks, the month only when asked, nothing of the main page); tasks.html is built from teams.html; its manifest, icons, the worker and the deploy
  'test-signin-link.mjs',     // getting back in: an admin's one-time sign-in link (single use, runs out, replaced by a new one, no hash out), a PIN reset on a password account, an admin setting an email
  'test-demo.mjs',   // the preview (Look around): the app's own handlers on a made-up campus — the real store never opened, only the made-up person signs in, nothing kept
  'test-google-signin.mjs',   // signing in with Google: a Gmail written another way on the profile (capitals, dots, a +tag) still finds it, exact first; the email in the username box the same; whether Google's page-and-back way is on
  'test-ydc-parents.mjs', // YDC for parents (server): accounts, enrolling, the nearest class, in only once paid, no family sees another's
  'test-school.mjs', // the school tool (YDC): who may open it, set-up rights, every record cleaned, the roll replaced not added to, photos in their own blobs, nothing leaking, the numbers counting themselves without touching a typed one
  'test-dts-db.mjs', // GPDTS → Database: schools and what is filed under each, the policy, lectures' translator / MC / who finds the speaker, students from the portal with their 1-on-1, outreach teams' weeks counted
  'test-portal.mjs',     // YWAM GP Portal: applicant sign-up, applicants closed out of every staff handler and roster, own application only, portal access flags, timeline follows the CRM stage
  'test-portal-import.mjs', // importing applications from a spreadsheet: who may, applied on the form's day, answers cleaned and leftovers kept, nothing twice, the same email or phone skipped, a later sign-up takes it over
  'test-ministry-oversight.mjs', // department overseers can log for ministries they oversee, nobody else can
  'test-ministry-metrics.mjs', // a ministry's own staff (or its overseer, or an admin) can edit what it tracks
  'test-rollups.mjs',    // the roll-up maths
  'test-jobfocus.mjs',   // jobfocus.js and help.html agree
  'test-stafftype.mjs',  // kind of staff + home country: stored, carried, counted
  'test-personality.mjs', // personality types: scoring, and who can see a type, an avatar or a season
  'test-weekly-health-only.mjs', // a day scores nothing; only the weekly check-in writes a health row
  'test-archive-many.mjs', // archiving a group: admin or HR, never yourself, one write, the already-archived left alone
  'test-loose-ends.mjs', // Admin → Loose ends: admin only, markSeen once a day (never the boot), the facts the page needs
  'test-backup.mjs', // the nightly backup: stored once, thirty nights, a failed night, restoring; admins see when it ran
  'test-dept-pulse.mjs', // a department leader's pulse: who sees it, health as two numbers only, staff debt from Finance
  'test-numbers-people.mjs', // each ministry's main person and backup, due Friday: who may set them, the reminders' data
  'test-kpi-guide.mjs', // what each KPI means, and scores / percentages that cannot be out of range
  'test-gpstrengths.mjs', // the free GP Strengths test: content, fair pairs, server scoring, who sees what
  'test-staff-email.mjs', // one profile per email; adminMergeStaff cleans up a real duplicate
  'test-overscroll-behavior.mjs', // none of the three pages' html/body may go back to overscroll-behavior:none (confirmed live: it disabled scrolling entirely on real desktop Chrome)
  'test-bible.mjs',  // the Bible's reading plans (server): the plan file whole and agreeing with the server, start / stop / tick / own pace, only your own, the ESV kept under 450 verses
  'test-votd.mjs',  // the verse of the day (server): the same for everyone, the ESV words only with a key and kept a day, the wall, reactions as counts, who may
  'test-voice-tasks.mjs',  // Talk it through → tasks (server): off without the key, what is sent to Claude, the answer held to real days / lists / people, nothing saved, the day's limit
];

const BROWSER = [
  'test-worship-base-ui.mjs',   // GP Music: its leader adds people from the base to a plan's team by hand
  'test-problems-ui.mjs', 'test-popup-ui.mjs',    // Admin → App problems, and a phone whose save is turned away: asks again, says so, stays queued
  'test-student-login.mjs',  // students: sign-in set up by their staff (Gmail, username + PIN, a link), the GP app opens the student app, duplicates and merging
  'test-student-outreach.mjs', // the students' outreach numbers: own daily counters, a team moment logged once, the school's board, cheers, the follow-up list
  'test-dts-coach.mjs', // (it opens pages, so it needs the browser job) a DTS outreach team's strengths together: the coach view, a student's own team, their invite QR (Poipet)
  'test-beta-page.mjs', 'test-collab.mjs',   // Campus Collab: both campuses' leadership, and people of either campus in one project
  'test-team-app.mjs', 'test-team-hunt.mjs', 'test-staff-hunt.mjs',
  'test-team-birthdays.mjs',
  'test-invite.mjs',
  'test-admin-add-ui.mjs',
  'test-light-mode-ui.mjs',
  'test-mbook-ui.mjs',
  'test-ops-ui.mjs',
  'test-tech-ui.mjs', 'test-school-tools-ui.mjs', 'test-scorecard-live-ui.mjs', 'test-team-hub-ui.mjs', 'test-share-teams-ui.mjs', 'test-cu-home-ui.mjs', 'test-pray-hub-ui.mjs', 'test-pray-simple-ui.mjs', 'test-pray-words-ui.mjs', 'test-church-partners-ui.mjs', 'test-sports-ui.mjs', 'test-cn-hub-ui.mjs', 'test-hr-dash-ui.mjs',    // Technical: Dashboard, every A/C, the power tools
  'test-media-ui.mjs',    // GP Media: Dashboard, Posts, Gear, a story from another ministry
  'test-somd-ui.mjs', 'test-learn-all-ui.mjs',    // SOMD: the 90-day plan, the skill beside a name, HR's two lists
  'test-scorecheck-ui.mjs',    // Admin → Scorecard check, and Technical's repairs and projects counted apart
  'test-hunt-link.mjs',
  'test-admin-office.mjs',
  'test-srq-ui.mjs',  // SR Ministries on My Ministry: three tabs, schools and age groups, a quarter entered, the dashboard, read-only for leadership, Khmer, 320px
  'test-hosp-fin-ui.mjs', 'test-ydc-fin-ui.mjs',   // Hospitality's finances on its page: the tab, the four parts, no budget, Khmer, 320px
  'test-kitchen-fin-ui.mjs', // Kitchen Finance on Culinary's page: the tab between Today and Our tools, the week picker, the budget, every kind of spending, the office's steps, Khmer, 320px
  'test-fin2-frame-ui.mjs',  // the finance tool in My Ministry is one page with the app: the frame as tall as the page, the bar sticks, sheets on screen
  'test-fin2-page.mjs',      // the finance tool in Impact: loads from the server, saves, a clash shows the newer copy, leadership read-only, the demo's entries brought in
  'test-ux-ui.mjs',            // ☀️ Today on My Home, 🔍 search from the header, the app's own Yes / Cancel sheet, Undo on a deleted task
  'test-game-ui.mjs',          // the week's board on the page: My Home's line, Team → This week, Khmer
  'test-quick-apps-ui.mjs',    // My Home's dashboard: hold or ✎ to edit, wiggle, drag, ＋ widgets and apps; saveDashLayout
  'test-structure-board-ui.mjs', // the structure whiteboard: Campus Leadership arranges a quarter (drag faces, leaders, typed-in names), pinch and pan, Team → Structure shows it
  'test-polish-ui.mjs',        // a 320px phone and Khmer: profile / sign-up labels and pop-ups in Khmer, leave dates, Learn Khmer and the header fit, holiday names readable
  'test-library-club-ui.mjs',  // the Library, read together, on the page: search, topics, a plan, finishing a book, the month's book, recommending, a mentor's plan
  'test-lib-notes-ui.mjs',  // the Library's highlights and notes on the page: tap a paragraph, highlight, note, share, like, comment, pray
  'test-compare-ui.mjs',       // Tests → 🤝 Compare with someone: every pair in both languages, only what was shared
  'test-tests-ui.mjs',         // ☰ → Tests: the fivefold gifts, the couple check-up from start to results, who sees it
  'test-photo-thumbs-ui.mjs',  // an upload makes the small copy; an old photo gets one after a good boot
  'test-khmer-learn-ui.mjs',   // Learn Khmer: the data, cards / quiz / match, readings, the game, grammar, the level test
  'test-workscore-ui.mjs',   // Projects & tasks, by department, week by week, on the page
  'test-teach.mjs',       // Teach this book: every book's slide words, the slides on a phone and a TV, the PowerPoint, the notes on paper
  'test-library-ui.mjs',  // Menu → Library: loads when opened, covers or drawn ones, shelves, book page, read ticks, Khmer, retry
  'test-library-audio-ui.mjs', // 🎧 reads the screen aloud (phone's voice stood in), turns the page, ⏸, speed kept, stops on close, Khmer needs a Khmer voice
  'test-guest-ui.mjs',    // Look around without an account: the preview — the app itself on a made-up campus, the real Library, the real store untouched, no credentials ever sent
  'test-required-ui.mjs', // books-read tally, "Finish your profile", read + sign with a drawn signature, admin view, HR → Required
  'test-ministry-tools-ui.mjs', // My week: log, partners, reflection, base plants; Cafe: open, till, counters, expenses, rota, close, set up; Khmer at 320px
  'test-pip-ui.mjs',         // a performance improvement plan on the page: start from the mentee, goals, share, the person reads and rates, check-in, extend, close; fits 320px
  'test-job-plan-ui.mjs',    // the year's plan on the page: rules, roles that fit, four quarters with EOS's questions, hand in; job descriptions; leaders' views; 320px and Khmer
  'test-life-game.mjs', 'test-uofn.mjs', 'test-home-focus.mjs', 'test-xmas-ui.mjs', 'test-fast-look.mjs', 'test-task-wins.mjs', 'test-vision.mjs', 'test-feature-use.mjs',      // the life game: the server's rules (private, cleaned), then the page — character from the tests, the map, games, vision, the year's quests, the player card; Khmer and 320px
  'test-p360-ui.mjs',        // 360 reviews on the page: start with quick picks, answer (a board login too), close, results, plan from a growth area, the quarter's review, share
  'test-lead-roles-ui.mjs',  // each Campus Leadership role its own My Ministry: International, National, a department's Director, untitled; opens on Overview each time
  'test-pull-drill.mjs',    // the pull gesture on both pages, and which figures open
  'test-touch-scroll.mjs',  // a swipe over a slider or the chip strip scrolls the page, and answers nothing
  'test-number-entry.mjs',  // typing into a number box replaces what is in it, and no box starts at a 0 nobody typed
  'test-habit-config.mjs',  // a habit list the server refused never stays on the grid
  'test-khmer.mjs',         // Khmer reaches the screen, and does not overflow when it does
  'test-theme.mjs',         // dark mode, and a WCAG contrast audit of every screen
  'test-splash.mjs',        // launch shows the splash, never the dashboard; one shared block
  'test-frontdoor.mjs',     // gate -> guest -> signed in -> staff page, end to end
  'test-chrome.mjs',        // no dashboard flash, boot coin never hollow, safe-area insets
  'test-storage.mjs',       // language survives a reload; storage blocked
  'test-degraded.mjs',      // a missing optional script must not kill a page
  'test-base.mjs',          // the Base tab and the health form
  'test-admin-edit.mjs',    // editing a staff record in Admin keeps what you typed across an unrelated re-render
  'test-goals-edit.mjs',    // a weekly goal's wording can be edited in place, without losing its progress or KPI link
  'test-offline-queue.mjs', // a bad connection queues Weekly Goals/health check-in saves instead of losing them, and replays them once back online
  'test-ministry-redesign.mjs', // My Ministry: Numbers/OKRs tabs, dashboard tiles, the logged-weeks strip, one button unfolds the form, personal numbers, leader-only editor
  'test-org-chart.mjs', // Team → Structure: the campus as levels — Campus Leadership, a connector, one box per department with its ministries — built from profiles, nothing to edit or fetch
  'test-cafe-events.mjs', // the Cafe's events: planned by the cafe, I'll join / not this time for staff and teams (50-cafeev.js)
  'test-churches.mjs', // the churches we go to: Outreach Teams' list, "I go here", the team's ☰ → Churches without the contact line
  'test-ev-hub.mjs', // Evangelism's week: the shared team schedule, ministries to ask, transport to book (49-evhub.js)
  'test-outreach-ui.mjs', // Outreach schedules and the directory on the page: free / full / closed ministries in the picker, a weekly visit with a day left out, publishing to the portal (+ .ics), the Teams Database card, the Sports leader's Calendar, Khmer at 320px
  'test-outreach-teams.mjs', // Teams Database: month/quarter/year dashboard over finished teams, one form to add/edit/delete a team; My Ministry picker + banner, period toggle, personal numbers off the page
  'test-hospitality-page.mjs', // SR Hospitality page: menu + My Ministry door for Hospitality and admins only, tonight tiles, week/month/quarter bars, team requests fit / short, Book beds + Pick beds for me, bed clashes, rooms; the 14-day bed calendar; the bed board's tap-to-move, swap and drag; phone and desktop
  'test-hosp-simple-ui.mjs', // SR Hospitality, simpler: Move people (who, then the room, undo, make space), the how-to, ← SR Hospitality from inside, the booking form's steps, left / head-count lines
  'test-hosp-board-ui.mjs', // SR Hospitality: the bed board as the main place — nights gone by don't block a bed, placing a group (Put n here, Undo), who sleeps here, men's and women's rooms (toggle, filter, never the wrong room), beds taken later, more people than beds
  'test-lib-papers-ui.mjs', // the Library's Our papers row: HR's required papers for staff, signed ones ticked, a tap opens one; none uploaded → HR is told where
  'test-goals-widget-ui.mjs', // the weekly goals widget: a tap lights up the goals card on the live My Home, opens the goals page on the beta one
  'test-duty-page.mjs', // weekly schedules page: My Home card with your duties, the menu, the table (scrolls in its card), Share as image (a PNG), Culinary's draft from last week + name picker + rows + Publish, Hospitality's chores place by place; phone and desktop
  'test-holidays-page.mjs', // national holidays on the leave page (listed, left out of a new request's count, with why) and in Admin → Leave (dated ones edited and saved)
  'test-lead-meeting-ui.mjs', 'test-l10-ui.mjs', 'test-lead-kan-ui.mjs', 'test-minproj-ui.mjs', // Board → Meeting against the real api.js: set up, a whole meeting start to end on two phones, Past meetings, the weekday setting, Khmer, 320px, a wide screen
  'test-quarter-report-ui.mjs', // the quarterly report on the page, real api.js: ☰, a ministry page with ▲/▼ and tool highlights, writing a story, Donor and Government views, both languages, print rules, Khmer, 320px, a leader's own page, the board, the bell
  'test-board-room-ui.mjs', // the Advisory Board on the page, real api.js: an invite opened three ways, the Overview (390 / 320 / 1024), a ministry's Scorecard and Rocks to read, Finances, a board meeting in the Board room, Khmer, a staff member's ☰ entry
  'test-lead-board-page.mjs', // Campus Leadership on My Ministry: no weekly numbers, OKRs as the dashboard, the Monday meeting board (standing items, focus areas, cards with OKR links, arrows / drag, editing the board); phone and desktop
  'test-menu.mjs', // the hamburger menu by role, in sections: everyone (My Ministry, Leave, Operations → Weekly schedules), Hospitality (+ SR Hospitality), portal people (Applications → Portal), HR and admins (Admin); no Weekly Check-in or GP Dashboard
  'test-lead-mentors-ui.mjs', 'test-rocks-prev-ui.mjs', // Campus Leadership → Mentors; last quarter's unfinished rocks stay in GP Tasks for its first weeks
  'test-admin-select.mjs', 'test-admin-archive-ui.mjs', // Admin: home menu → Accounts (campus chips, search) → a row opens that person's page → Back keeps the search and the narrowed list
  'test-admin-mentors.mjs', // Admin → Mentors: one card per mentor with their people (Waiting when not yet accepted), everyone with no mentor, the home card's count, a person's header names their mentor
  'test-admin-leave-page.mjs', // Admin → Leave page: campus chips + year, tiles, waiting with Approve/Decline, away/coming up, days used vs cap, earlier folded, names open the person
  'test-health-export.mjs',  // Base health → Export as slides: the deck, its figures against the page, PNG, close
  'test-health-quarters.mjs', // Base health → Quarter by quarter: columns per quarter with ▲/▼, per-question minis, Siem Reap parity, the deck's By-quarter slides
  'test-portal-page.mjs',   // portal.html: front door + deep link, sign-up, the dashboard timeline, language toggle, desktop layout, the staff view and its gate
  'test-portal-campus.mjs',   // the portal for both campuses: Poipet's sign-up, forms, legal documents and contract as YWAM GP + location, two links, school dates, each campus's people told
  'test-portal-school.mjs',   // which DTS: the applicant's pick, the DTS tab by year and school; added to the GP app → the setup steps from the application
  'test-portal-staff-app.mjs',   // an accepted staff applicant opens the staff app from the portal themself
  'test-portal-import-ui.mjs', // portal ☰ → Import applications: a Google Form CSV matched to the DTS form, bilingual answers to options, phones' lost 0, preview, import, the record's notes
  'test-admin-portal-access.mjs', // Admin → Portal access: the card, campus chips, the two ticks call adminUpdateStaff
  'test-ministry-load-error.mjs', // My Ministry / Teams Database when the on-demand load crashes: the error card with the server's words and Try again, one request not a storm
  'test-hr-page.mjs', // the HR page: menu item + badge, home tiles and renewals due, status chips, a person's contracts, add a renewal, attach a file, old-CRM pre-fill, archive
  'test-hr-candidates-page.mjs', // the Candidates tab and the bell: reminders open HR, tiles + follow-ups due, type/stage chips + search, add, move stage, next step, note, archive
  'test-habit-taps.mjs',    // habit tiles stay responsive on a slow or dead connection
  'test-personality-ui.mjs', // the test, the type page and the directory avatars, driven for real
  'test-hero-steady-ui.mjs', 'test-one-address.mjs', 'test-calls-per-open-ui.mjs',  // My Home's card is one size while it loads; numbers don't re-count on a redraw
  'test-ywam-gp.mjs',     // YWAM GP: Campus Leadership titles, YWAM GP roles, the advisory board and its logins, moving into Campus Leadership waits for an admin
  'test-ywam-gp-ui.mjs',  // the YWAM GP page, Team views for YWAM GP and the board, the board's own sign-in, picking a title, approvals
  'test-one-on-one-ui.mjs', // 1-on-1s: the check-in, the mentor's sheet, follow-ups, the monthly dots
  'test-pull-update-ui.mjs', // pulling down brings in a new version of the app
  'test-prayer-ui.mjs',   // prayer requests: campus / all of YWAM GP / only my mentor, seen by exactly those; I prayed is a count; answered by the asker
  'test-support-ui.mjs',  // support raising: your partners and goal, private; the mentor sees totals only and only when shared
  'test-my-finance.mjs',  // My finances: the Home quick app, who gave each month, a budget, what is owed to the base (from the A/R report, only your own), Pay the base, I've paid → the office
  'test-localout.mjs',  // local outreach: Evangelism's calendar of outreaches into the city; sign-ups, a team or school on a day (and on the team's schedule), the bell, the Calendar
  'test-claude-key.mjs', 'test-connector.mjs', 'test-chat.mjs',  // Connect Claude: a personal key signs Claude in as its owner, never into its own settings; the card
  'test-cninvite.mjs', 'test-students-poipet.mjs',  // students added by an admin on either campus, the class link, the school's staff, My class
   // Community Night invites: who invited whom, who came, the door team, names kept to the inviter and the door, the bell
  'test-rota.mjs',  // the Community Night rota (Community Night, Evangelism, the LD director) and the Campus Directors' Friday staff development plan; the bell for who is on
  'test-first30-ui.mjs',  // My Home's first 30 days: ticked by itself from what the app knows, rows go where it's done, gone after 45 days or hidden
  'test-reminders.mjs',   // reminders: an admin's keys, only real push services, encrypted to the phone (RFC 8291) and signed (VAPID), the hourly run sends only what applies
  'test-reminders-ui.mjs', // Profile & settings → Reminders: on for this phone, the hour and kinds, a test, off; Admin → Reminders
  'test-km-review-ui.mjs',  // Khmer review: reviewers only, reads right / fix, a fix shows for everyone, the download builds into REVIEWED_KM
  'test-goals-page.mjs',   // Goals & Tasks: annual SMART goals with quarterly and monthly steps, and the task list
  'test-habit-schedule.mjs', // habits with a schedule (which days), and the streak that follows it
  'test-whos-here-ui.mjs',    // Base's On campus now and Who's here: staff (away dimmed), teams with portal people, students, guests
  'test-refresh-ui.mjs',      // a refresh stays on the page you are on
  'test-page-top-ui.mjs',     // one top for every page: the round back, the app's icon, the title
  'test-home-layout-ui.mjs',  // My Home: sections in order, said once; Updates capped; annual goals folded; tiles; 320px Khmer
  'test-gcal.mjs',  // Google Calendar: admins connect by the secret iCal address (never sent back), repeats/exceptions/stays, Cambodia's clock, 30-minute cache
  'test-gcal-ui.mjs',  // the Calendar in the browser: ☰ → Calendar, Admin → Google Calendar, My Home's Coming up
  'test-yeargoals.mjs', // YWAM GP's goals for the year: who sets them, what the app counts, the page and its form, the turn of the year
  'test-recap.mjs', // Our year: the recap story — beta only, the Cafe's till report, the SR Ministries' book, the song in parts; the page builds its story from the year
  'test-ydc-parents-ui.mjs', // ydc.html on a phone from the link to the child's page, and YDC's Parents tab
  'test-school-ui.mjs', // the school tool in the browser: set up, students with a photo, the roll online and offline, a paper test, a payment and its receipt, the report card, the dashboard, Khmer
  'test-intercession-ui.mjs',   // Intercession in the browser: its tabs, recording a Wednesday and the numbers filling in, copying last week's plan, a fast from the template, Numbers asking only the director's score; the fast in ☰ and the bell, joining and ticking, a need sent from the page and reaching Requests; Khmer at 320px
  'test-dts-advances-ui.mjs',   // GPDTS → Finances → Advances in the browser: the cards, a receipt tick saving at once, logging a spend, over the advance, the by-line bars, the settled fold, the Dashboard's line
  'test-dts-ui.mjs',   // GPDTS in the browser: its tabs, the pipeline and follow-ups due, the Database (a school, the speaker schedule, students and their profile and 1-on-1, events, the policy, an outreach team week by week, a responsibility, a resource; graduated together, potential staff), Numbers without the self-counting boxes; the portal for DTS staff (only DTS, Add a contact, Follow-ups due, Contacts with how, a lead's link and details); Admin → Portal access's Sees
  'test-app-use-ui.mjs',     // Admin → App use (bands, dots, filter, CSV, the note while the history is short) and the weekly health check-in on Tuesdays (My Home's card, the bell, the Health tab)
  'test-tasks-app-ui.mjs',  // GP Tasks as an app of its own: tasks.html opens on Tasks with one call, a two-tab bar, its own kept copy; a task added there is the main app's; the Calendar remembered; ☰ and Log out; the install card; the main app's way to it; back from Google's page on to it
  'test-signin-link-ui.mjs',  // getting back in: the whole email on Admin → a person, an Email box, Make a sign-in link; opening it signs them in and asks for Google with Not now; a bad link says so; the sign-in screen says to ask an admin
  'test-signup-setup-ui.mjs', // making an account is Google and a name; after an admin's yes, "Set up my profile" asks campus, ministry, kind of staff, country, mentor and the staff contract, one a screen
  'test-google-signin-ui.mjs', // signing in with Google made smoother: no profile for that Google account → connect it to theirs (no duplicate sign-up); Google won't open → help, the PIN, continue for today; inside Messenger → open in Chrome / copy the link; Google's page and back on an iPhone Home Screen app
  'test-gp-tasks.mjs',  // GP Tasks: ministry/department/personal lists, who sees and changes what, requests, Campus Leadership, the filter, board cards
  'test-gp-tasks-ui.mjs',  // GP Tasks in the browser: lists, Enter to add, day/time/person, the bell, asking another ministry, My Ministry's tab, the board card
  'test-gp-tasks-week-ui.mjs',  // GP Tasks: light / dark, the Inbox's This week across every list; the Portal as an app with its own icon
  'test-bible-ui.mjs',  // the Bible page: a plan started, today's reading ticked and read, the habit ticked, catching up, own pace, a themed plan, Khmer, 320px
  'test-votd-ui.mjs',  // the verse of the day: My Home's strip, the pop-up, writing and reacting, live on another phone, the Bible widget, Khmer, 320px
  'test-coach.mjs',  // the coach on Jobs & your plan: a chat with Claude in the background, the plan used as a draft only
  'test-secret-santa.mjs', 'test-secret-santa-start.mjs', 'test-secret-santa-who.mjs',  // Secret Santa: the draw (nobody themselves, nobody twice, locked in, secret), the button, the slot machine, the countdown
  'test-coach-call.mjs',  // call the coach: a voice call in the app — heard (Azure), answered (Claude), spoken (Azure); the week → tasks, the year → the coach's plan; Chromium's made-up microphone
  'test-voice-tasks-ui.mjs',  // Talk it through → tasks: the microphone, the words sent once, the tasks to check, Add, a phone that can't listen, Khmer
  'test-students.mjs',  // students: profiles from SR Hospitality, invite + Google join, the student door (own data only), LD-only mentors
  'test-student-app-ui.mjs',  // the student GP app: staff Students page + invite, portal Go to GP app, student mode tabs/home/menu, mentor accept
  'test-team-personality-ui.mjs',  // Team → Personalities: the team's mix from shared types only, by campus / department / ministry
  'test-weekly-health-home-ui.mjs',  // My Home health is the weekly check-in only; no daily inputs; habits stay
  'test-groups-ui.mjs',  // Arrivals & departures: the invite link through to a sign-up, archiving several with a confirm
  'test-loose-ends-ui.mjs',  // Admin → Loose ends: each list, taps through, the other campus, before 30 days of counting
  'test-fast-open-ui.mjs',  // the kept copy draws at once, calls held until the fresh boot, a refused PIN
  'test-load-fast-ui.mjs',   // files named by version (stamp-assets) and kept by sw.js: a reopen fetches none it has; a release only what changed; the card eases, no jump
  'test-install-card-ui.mjs',   // Profile & settings → Install this app: the browser's prompt, iPhone's steps, gone once installed
  'test-offline-open-ui.mjs',  // opening with no connection: the kept page and boot, ministry numbers queued and merged
  'test-backup-real.mjs',  // the backup against the real @netlify/blobs (needs npm install; no browser)
  'test-backup-ui.mjs',  // Admin home's "Last backup", the bell when a night is missed
  'test-dept-pulse-ui.mjs',  // the department leader's card, Finance's staff debt, the Campus Director's view
  'test-numbers-people-ui.mjs',  // numbers first on My Ministry, Friday/Saturday reminders, the department leader's list
  'test-gpstrengths-ui.mjs',  // taking the free test, results, the team strengths map, 320px
  'test-kpi-guide-ui.mjs',  // the ⓘ beside each KPI, and an out-of-range score caught before saving
  'test-bottom-bar.mjs',  // the bottom bar steps aside for the phone keyboard, and comes back
  'test-habit-stale.mjs',   // a tap survives a store that reads older than its own writes
  'test-ministry-kpis.mjs', // the ministry's whole log form on My week: which card, and carry-forward
  'test-mentor-health.mjs', // a mentor sees a mentee by name
  'test-mentor-weeks.mjs',  // a mentor can look back at any week: picker, check-in, habits, goals, logs
  'test-gp-finished-ui.mjs',   // finished tasks in a project: the fold, put back, clear, bring back
  'test-rock-tasks-ui.mjs', 'test-projects-ui.mjs', 'test-gp-todo-ui.mjs', 'test-gp-tasks-fit-ui.mjs', 'test-guide-ui.mjs', 'test-gp-tabs-ui.mjs', 'test-motion-ui.mjs', 'test-deptmeet-ui.mjs',      // Rocks and tasks, joined (beta) on the page: a rock opens to its tasks, a tick moves it, List | Board | Timeline, the task sheet's rock picker
  'test-rocks-ui.mjs',      // Rocks and the Scorecard on the page: a ministry's Rocks tab (add in a line, on / off / done, a note, next quarter), the Scorecard with goals and ✓ / ✗, Campus Leadership and its meeting, a teammate's page, Khmer, 320px, dark
  'test-ministry-today-ui.mjs',   // My Ministry opens on Today: tap +1 (three taps, one save), undo, a long press to type, faith numbers plain, the ring, the streak, the win of the day, the Friday wrap, offline then back, read-only, a tool ministry's strip, Khmer, 320px
  'test-notif-bell-actions.mjs', // an action button drawn in the bell drawer actually works, not just the inline card
  'test-notif-clear-ui.mjs',    // Clear all hides what it cleared, not what comes later; news that is over leaves the bell
  'test-okr-admin-view.mjs', // (was the admin's OKR view) an admin sees every department's rocks on both campuses, folded, and changes or adds any; a non-admin sees none of it
  'test-ministry-browse.mjs', // My Ministry's "jump to any ministry" picker: admin authorization, and Save Week uses the browsed ministry's own dept
  'test-personal-metrics-cadence.mjs', // Campus Leadership personal figures move to the weekly card; Total Staff/Staff Debt get their own Department Headcount section
  'test-metric-cadence.mjs', // admin-only monthly/quarterly cadence per metric; the monthly/quarterly section writes to its own anchor week
  'test-metric-okr-feeds.mjs', // (was “feeds an objective”) the box a number is typed in says the weekly goal it is held against, its own ministry's only
  'test-pull-jitter.mjs', // a scroll-down swipe's initial settling jitter must not get mistaken for a pull-to-refresh and cancel native scrolling
  'audit-load.mjs',         // one function invocation per page open
  'audit-paint.mjs',        // first paint even with the font CDN hanging
  'audit-allviews.mjs',     // every screen, no console errors
  'check-nav.mjs',          // the bottom tabs do not wrap at 320px
];

/* Pre-flight: every test file is in one of the two lists. Eight were not (Nov 2026) — written, passing on the
   machine that wrote them, and never run again by anyone, CI included. */
{
  const listed = new Set(SERVER.concat(BROWSER));
  const lost = fs.readdirSync(HERE).filter((f) => /^test-.*\.mjs$/.test(f) && !listed.has(f));
  if (lost.length) {
    console.log('FAIL test files that are in neither SERVER nor BROWSER, so nothing runs them:\n  ' + lost.join('\n  '));
    process.exit(1);
  }
}

/* Pre-flight: no test may hardcode one machine's browser.
   Five files did exactly that — executablePath:'/opt/pw-browsers/chromium' — and
   passed for months here while crashing instantly anywhere else, including CI and
   anyone else's clone. The browser comes from env.mjs (CHROMIUM), which honours
   GP_CHROMIUM first. This is cheap and runs in both halves, because the only
   reason that bug survived is that nothing looked. */
{
  const bad = [];
  for (const f of fs.readdirSync(HERE)) {
    if (!f.endsWith('.mjs') || f === 'env.mjs' || f === 'run-all.mjs') continue;
    const src = fs.readFileSync(path.join(HERE, f), 'utf8');
    const m = src.match(/executablePath\s*:\s*['"][^'"]+['"]/);
    if (m) bad.push(f + '  ' + m[0]);
  }
  if (bad.length) {
    console.log('FAIL a test hardcodes a browser path instead of using CHROMIUM from env.mjs:');
    for (const b of bad) console.log('        ' + b);
    process.exit(1);
  }
}

const only = process.argv[2];
/* `browser 2/4` (or GP_SHARD=2/4): the second of four groups of the browser tests, so CI can run the groups side by side
   (every fourth file, which spreads the long ones about evenly). Together the groups are exactly the BROWSER list. */
const shard = /^(\d+)\/(\d+)$/.exec(String(process.argv[3] || process.env.GP_SHARD || ''));
if ((process.argv[3] || process.env.GP_SHARD) && (!shard || +shard[1] < 1 || +shard[1] > +shard[2])) { console.log('FAIL bad shard: ' + (process.argv[3] || process.env.GP_SHARD)); process.exit(1); }
const part = function (l) { return shard ? l.filter(function (f, i) { return i % +shard[2] === +shard[1] - 1; }) : l; };
const files = only === 'server' ? SERVER : only === 'browser' ? part(BROWSER) : SERVER.concat(BROWSER);

let haveBrowser = true;
try { await import('playwright'); } catch (e) { haveBrowser = false; }

const failed = [];
const skipped = [];
for (const f of files) {
  if (BROWSER.indexOf(f) > -1 && !haveBrowser) { skipped.push(f); continue; }
  const r = spawnSync(process.execPath, [path.join(HERE, f)], { encoding: 'utf8' });
  const out = String(r.stdout || '') + String(r.stderr || '');
  const lines = out.trim().split('\n').filter(function (l) { return l.trim(); });
  const last = lines.length ? lines[lines.length - 1].trim() : '(no output)';
  const bad = r.status !== 0 || /\bFAIL\b|\bERR\b|errors: [1-9]/.test(out);
  if (bad) failed.push(f);
  console.log((bad ? 'FAIL ' : 'ok   ') + f.padEnd(24) + last.slice(0, 90));
  if (bad) {
    for (const l of lines) if (/\bFAIL\b|\bERR\b/.test(l)) console.log('        ' + l.trim().slice(0, 140));
    /* A test that crashed (an uncaught error, a timeout, a lost page) prints a stack trace and
       no FAIL line, so the lines above show nothing and the one-line summary ends in
       "Node.js v22…" — which is all CI ever showed. The tail of its output is the error. */
    if (r.status !== 0) {
      console.log('        --- last lines of ' + f + ' (exit ' + r.status + ') ---');
      for (const l of lines.slice(-25)) console.log('        ' + l.slice(0, 200));
    }
  }
}

if (skipped.length) {
  console.log('\nskipped (no playwright installed): ' + skipped.join(', '));
  console.log('  npm i -D playwright   # Chromium is found automatically, or set GP_CHROMIUM');
}
console.log('\n' + (files.length - failed.length - skipped.length) + ' passed, ' +
  failed.length + ' failed' + (skipped.length ? ', ' + skipped.length + ' skipped' : ''));
process.exit(failed.length ? 1 : 0);
