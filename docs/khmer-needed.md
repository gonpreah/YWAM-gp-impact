# Khmer review — everything now ships in Khmer

**Status: translated, not yet reviewed.** Uriah asked for the backlog to be
translated rather than left in English, so it was — by Claude, not by a person.
Every string below is live in the app right now.

They live in `PENDING_KM` in `public/km.js`, kept deliberately separate from
`REVIEWED_KM` (the 266 strings Sreilea and Leakha have already checked). The app
merges the two with reviewed last, so a checked string always wins.

**What this document is for now:** reading, not filling in. The Khmer column shows
what is on screen today.

**Sreilea / Leakha — how to use it:**
- Anything that reads wrong, tell Uriah and it gets corrected.
- Anything that reads right, it moves from `PENDING_KM` up into `REVIEWED_KM`,
  which is how we track what has actually been read by a person.
- The notes under each table say where the string appears and how much room it has.
  Several are labels in buttons with about 9-10 characters of space; a few are
  promises the app makes about privacy, and those are worth checking first —
  they are in sections 0c-3b and 0g.

A machine translation that nobody has read is not the same thing as a checked one,
which is the whole reason for the split. Nothing here is settled until you say so.

## 0. The front door — check these first

This is the **first screen anyone sees** who is not signed in, so it is the most
valuable thing on this list to get right — it is the app's first impression.

| English | ខ្មែរ |
|---|---|
| GP Impact | GP Impact |
| Ministry numbers for YWAM GonPreah — Poipet and Siem Reap. | ចំនួនកិច្ចការបម្រើព្រះរបស់ YWAM កូនព្រះ — ប៉ោយប៉ែត និងសៀមរាប។ |
| I already have a profile | ខ្ញុំមានប្រវត្តិរូបរួចហើយ |
| View as guest | មើលជាភ្ញៀវ |
| Guests can see everything. Logging numbers needs an account. | ភ្ញៀវអាចមើលឃើញអ្វីៗទាំងអស់។ ការកត់ត្រាចំនួនត្រូវការគណនី។ |
| This part needs an account | ផ្នែកនេះត្រូវការគណនី |
| Numbers are logged against a person and a campus, so we can tell whose week they are. | ចំនួននីមួយៗត្រូវបានកត់ត្រាភ្ជាប់ជាមួយបុគ្គល និងសាខា ដើម្បីឱ្យដឹងថាជាសប្តាហ៍របស់នរណា។ |
| The health check-in is tied to you, so your week can build a streak and reach your mentor. | ការរាយការណ៍សុខភាពត្រូវបានភ្ជាប់ជាមួយអ្នក ដើម្បីឱ្យសប្តាហ៍របស់អ្នកបង្កើតបានជាលំដាប់ជាប់ៗគ្នា និងទៅដល់អ្នកណែនាំរបស់អ្នក។ |
| STAFF | បុគ្គលិក |

_"STAFF" is the label above the big number on the dashboard — a short heading,
not a sentence. "Create my profile" is already in list 1 below._

## 0b. Dashboard section headings and new KPIs

Headings and metrics on the leadership dashboard. Everything else on that page
already translates.

| English | ខ្មែរ |
|---|---|
| Leadership Development schools | សាលារៀនផ្នែកការអភិវឌ្ឍថ្នាក់ដឹកនាំ |
| Community schools | សាលារៀនសហគមន៍ |
| Outreach teams | ក្រុមចេញផ្សព្វផ្សាយ |
| Local church partnerships | ភាពជាដៃគូជាមួយក្រុមជំនុំមូលដ្ឋាន |
| Across every ministry | ទូទាំងគ្រប់កិច្ចការបម្រើ |
| Teams Hosted | ក្រុមដែលបានទទួលរៀបចំ |
| Local Churches Partnered | ក្រុមជំនុំមូលដ្ឋានដែលបានចាប់ដៃគូ |

_Note: "Teams Hosted" is also a KPI leaders type into the log form, so it needs
to read naturally as a column label as well as on a dashboard tile._

These same headings now appear on the **Base tab of the staff page** as well —
the first screen a staff member sees after logging in — so they went from
"leadership reads them" to "everyone reads them, every day". That moves them up
the priority list, alongside list 0.

## 0c-0. Who the staff are — kind of staff, and where from

The staff number on Base and on the dashboard now breaks down two ways: what kind
of staff someone is, and where they are from. Both are asked when a profile is
created and changed from Profile & settings.

| English | ខ្មែរ |
|---|---|
| What kind of staff are you? | តើអ្នកជាបុគ្គលិកប្រភេទណា? |
| Campus staff | បុគ្គលិកសាខា |
| Ministry staff | បុគ្គលិកកិច្ចការបម្រើ |
| The base counts campus staff, YAP and ministry staff separately. | មូលដ្ឋានរាប់បុគ្គលិកសាខា YAP និងបុគ្គលិកកិច្ចការបម្រើដោយឡែកពីគ្នា។ |
| Home country | ប្រទេសកំណើត |
| Country | ប្រទេស |
| — choose — | — ជ្រើសរើស — |
| Other… | ផ្សេងទៀត… |
| Counted as how many Khmer, how many international, and how many countries. | រាប់ជាចំនួនខ្មែរ ចំនួនបរទេស និងចំនួនប្រទេស។ |
| Where we are from | យើងមកពីណាខ្លះ |
| Khmer | ខ្មែរ |
| international | បរទេស |
| Nobody has said where they are from yet. | មិនទាន់មាននរណាម្នាក់បានប្រាប់ថាមកពីណានៅឡើយទេ។ |
| Say what kind of staff you are and where you are from — it is what these numbers count. | សូមប្រាប់ថាអ្នកជាបុគ្គលិកប្រភេទណា និងមកពីប្រទេសណា — នេះជាអ្វីដែលចំនួនទាំងនេះរាប់។ |
| Add it to my profile | បញ្ចូលទៅក្នុងប្រវត្តិរូបរបស់ខ្ញុំ |

_Three things worth your eye here. **"YAP" is deliberately not in the dictionary** —
it is the programme's own name, so it stays as it is; tell Uriah if it should be
written in Khmer instead. **"Campus" and "Ministry" already have Khmer** (សាខា,
កិច្ចការបម្រើព្រះ) and are reused as the short chip labels next to the staff number —
worth checking they still read right as a count of people rather than of places.
**Country names are not translated at all**: the picker is a list of forty
Latin-script names, and a list half in Khmer would read worse than one that is
plainly not translated. If the team wants them in Khmer that is its own job._

## 0c-0c. The ministry numbers on My week

My week now carries every KPI the dashboard's log form asks of your ministry, in
two cards: what happened today (things you count) and what is true of the whole
week (headcounts and 1-10 scores, filled in from last week already).

| English | ខ្មែរ |
|---|---|
| Headcounts and scores for the week. The ones that rarely change are already filled in from last time — only change what changed. | ចំនួនមនុស្ស និងពិន្ទុសម្រាប់សប្តាហ៍នេះ។ អ្វីដែលកម្រផ្លាស់ប្តូរត្រូវបានបំពេញស្រាប់ពីលើកមុន — សូមកែតែអ្វីដែលបានផ្លាស់ប្តូរប៉ុណ្ណោះ។ |
| last week | សប្តាហ៍មុន |

_Everything else in those two cards reuses Khmer you have already checked: "week
total", "now", "avg", "carried from week", "Save today" and "Save Week" all come
from the dashboard's own log form, which is the point — it is the same form, on
the person's own page._

_"last week" appears in every row that has an earlier week to compare with —
"week total $140 · last week $120 ▲ 17%" — on My week and on the dashboard's log
form. When the previous figure is older than last week the row names the week
instead ("week 31"), so this phrase is only used when it is literally true._

## 0c-0b. The same, with numbers in them

| English template | ខ្មែរ |
|---|---|
| {n} Khmer | ខ្មែរ {n} នាក់ |
| {n} international | បរទេស {n} នាក់ |
| {n} countries | {n} ប្រទេស |
| {n} not said yet | {n} មិនទាន់បានប្រាប់ |
| {n} more staff have no profile yet | បុគ្គលិក {n} នាក់ទៀតមិនទាន់មានប្រវត្តិរូប |
| {n} still to say where they are from | {n} នាក់មិនទាន់បានប្រាប់ថាមកពីណា |

_The first three sit on one line under the big staff number — "5 Khmer · 4
international · 3 countries" — and that line is a button that opens the full list
of countries. The last two are the honest small print: the first when the base has
logged more staff than there are profiles, the second inside the country list._

## 0c. The Base tab

The staff page opens on the base's own figures. These are its labels.

| English | ខ្មែរ |
|---|---|
| Base | មូលដ្ឋាន |
| My week | សប្តាហ៍ខ្ញុំ |
| My health | សុខភាពរបស់ខ្ញុំ |
| WEEK | សប្តាហ៍ |
| yours | របស់អ្នក |
| Loading your base… | កំពុងផ្ទុកមូលដ្ឋានរបស់អ្នក… |
| See the full dashboard | មើលផ្ទាំងគ្រប់គ្រងពេញលេញ |
| week | សប្តាហ៍ |
| Tap any number to see which ministries and weeks it came from. | ចុចលើចំនួនណាមួយ ដើម្បីមើលថាវាមកពីកិច្ចការបម្រើ និងសប្តាហ៍ណាខ្លះ។ |
| Nothing logged for this yet. | មិនទាន់មានការកត់ត្រាសម្រាប់ចំណុចនេះនៅឡើយទេ។ |
| Close | បិទ |

_Lowercase "week" is the one in the profile card at the top ("YWAM Poipet · week 33");
uppercase "WEEK" is the heading next to the campus name in the black card — the two
may well want different Khmer. "Nothing logged for this yet." and "Close" belong to
the tap-a-number breakdown sheet, which is now on this page too._

_"WEEK" is a short heading next to the campus name (YWAM SIEM REAP · WEEK 33),
not a sentence. "yours" is the small tag marking which department is the reader's
own in the salvations list — so it needs to work as a label, not a pronoun.
"Base" and "My week" are bottom-tab labels with about 9 characters of room._

## 0c-2. OKRs on Me, and on a teammate's page

Objectives live on **Me** (your own) and on a **teammate's page** in Team (theirs).
Both open with the job the objectives belong to, so the same block is written twice —
once addressed to you, once about them.

| English | ខ្មែរ |
|---|---|
| OKRs | OKRs  _(already reviewed)_ |
| Your focus | ការផ្តោតសំខាន់របស់អ្នក |
| Their focus | ការផ្តោតសំខាន់របស់គាត់ |
| No objectives set for your department this quarter. | មិនទាន់មានគោលដៅសម្រាប់ផ្នែករបស់អ្នកក្នុងត្រីមាសនេះទេ។ |
| No objectives set for their department this quarter. | មិនទាន់មានគោលដៅសម្រាប់ផ្នែករបស់គាត់ក្នុងត្រីមាសនេះទេ។ |
| Nothing logged yet | មិនទាន់មានការកត់ត្រា |
| tracked by hand | តាមដានដោយផ្ទាល់ |
| Progress comes from what your ministry logs each week, not from ticking a box here. | វឌ្ឍនភាពកើតចេញពីអ្វីដែលកិច្ចការបម្រើរបស់អ្នកកត់ត្រាជារៀងរាល់សប្តាហ៍ មិនមែនពីការធីកប្រអប់នៅទីនេះទេ។ |

### The editor

Staff can now write their own department's objectives from Me. Every form label
the editor uses is already translated (Objective, Key result, Measure by, Target,
Cancel, Save changes, Add objective, Delete, Edit, Saved, Saving…) — these five
are the new ones.

| English | ខ្មែរ |
|---|---|
| What are we aiming at this quarter? | តើយើងកំពុងតម្រង់ទៅរកអ្វីក្នុងត្រីមាសនេះ? |
| Give the objective a name first. | សូមដាក់ឈ្មោះឱ្យគោលដៅជាមុនសិន។ |
| Add at least one key result. | សូមបន្ថែមលទ្ធផលគន្លឹះយ៉ាងហោចណាស់មួយ។ |
| Delete this objective? | លុបគោលដៅនេះមែនទេ? |
| That didn't save — try again. | រក្សាទុកមិនបានទេ — សូមព្យាយាមម្តងទៀត។ |

_The first is placeholder text inside the objective box. The next two are the
messages shown when someone taps Save with something missing. "Delete this
objective?" is a confirm dialog, so it has to read as a yes/no question. The last
appears when the server refuses a write._

_"OKRs" is already in km.js as an untranslated acronym — leave it as-is if that is
what the team says out loud. "Your focus" / "Their focus" is the label on the black
card naming the ministry; the focus paragraphs themselves live in `public/jobfocus.js`
and in the KPI guide, and are a much bigger translation job — worth doing, but
separately. "tracked by hand" marks a key result with no KPI behind it. The two
"No objectives set..." lines differ only in whose department it is, which Khmer may
well handle in one sentence — if so, use the same text twice._

## 0c-3b. The weekly check-in

The eleven weekly questions are back as a form, on the Health tab. The questions
themselves were already translated for the dashboard; these are the labels around
them, plus the mentor's view of a mentee's answers.

| English | ខ្មែរ |
|---|---|
| My check-in | ការរាយការណ៍របស់ខ្ញុំ  _(already reviewed)_ |
| Against last week | ធៀបនឹងសប្តាហ៍មុន |
| My weeks | សប្តាហ៍ទាំងឡាយរបស់ខ្ញុំ |
| From your weekly check-in | ពីការរាយការណ៍ប្រចាំសប្តាហ៍របស់អ្នក |
| Worked out from the days you logged | គណនាចេញពីថ្ងៃដែលអ្នកបានកត់ត្រា |
| Edit my answers | កែសម្រួលចម្លើយរបស់ខ្ញុំ |
| Hide the form | លាក់សំណុំបែបបទ |
| Clear this week | សម្អាតសប្តាហ៍នេះ |
| Clear this week's check-in? | សម្អាតការរាយការណ៍សប្តាហ៍នេះមែនទេ? |
| Answer the 1-10 questions first. | សូមឆ្លើយសំណួរ ១-១០ ជាមុនសិន។ |
| weekly check-in | ការរាយការណ៍ប្រចាំសប្តាហ៍ |
| from daily logs | ពីការកត់ត្រាប្រចាំថ្ងៃ |
| answer the week directly | ឆ្លើយសម្រាប់សប្តាហ៍ដោយផ្ទាល់ |
| Their weekly check-ins | ការរាយការណ៍ប្រចាំសប្តាហ៍របស់គាត់ |
| No check-ins yet. | មិនទាន់មានការរាយការណ៍នៅឡើយទេ។ |
| Base figures are totals only — no names. Your answers are shown by name to your mentor and to nobody else. | ចំនួនរបស់មូលដ្ឋានគឺជាចំនួនសរុបតែប៉ុណ្ណោះ — គ្មានឈ្មោះទេ។ ចម្លើយរបស់អ្នកត្រូវបានបង្ហាញជាមួយឈ្មោះទៅកាន់អ្នកណែនាំរបស់អ្នកតែម្នាក់គត់ ហើយគ្មាននរណាផ្សេងទៀតឡើយ។ |

_"weekly check-in" and "from daily logs" are small tags under a week, saying which
way that week was answered — lowercase on purpose. "Clear this week's check-in?" is
a confirm dialog, so it needs to read as a yes/no question. The last line is the
promise the page makes about who sees what; worth getting exactly right rather than
literal — the base total is nameless, and the reader's mentor is the one person who
sees their answers with their name on them._

## 0c-3. Health tab labels

What the Health tab needs beyond the weekly-check-in list above. The rest of its
labels — the eleven questions, the base-average rows, Staff Health Score, Checked in
this week — were already translated for the dashboard.

| English | ខ្មែរ |
|---|---|
| Health score out of 10 | ពិន្ទុសុខភាពលើ ១០ |
| this week | សប្តាហ៍នេះ |
| Loneliness (avg) | ភាពឯកោ (ជាមធ្យម) |
| Growth (avg) | ការរីកចម្រើន (ជាមធ្យម) |
| Language hours | ម៉ោងសិក្សាភាសា |
| Ministry hours | ម៉ោងកិច្ចការបម្រើ |

_The short "(avg)" labels are the reader's own figures — averaged across the days
they logged when a week came from daily logs, or simply their answer when they filled
the week in. The base section keeps the longer dashboard wording, which is an average
across people._

## 0d. One sentence for the Base tab

| English | ខ្មែរ |
|---|---|
| Every figure here is built from what each ministry logs each week — including yours. | រាល់ចំនួននៅទីនេះកើតចេញពីអ្វីដែលកិច្ចការបម្រើនីមួយៗកត់ត្រាជារៀងរាល់សប្តាហ៍ — រួមទាំងរបស់អ្នកផងដែរ។ |

_This is the line under the base figures that tells a staff member their own
weekly numbers are part of what they are looking at. Worth getting right rather
than literal._

## 0e. Goal progress, now a percentage

Weekly goals moved from a tick to a 0-100% slider, because ministry work is rarely
finished-or-not. These are the words under each slider — they say in words what the
colour says, for anyone who cannot tell the amber from the green.

| English | ខ្មែរ |
|---|---|
| End of week — how far did you get? | ចុងសប្តាហ៍ — តើអ្នកទៅដល់កម្រិតណាហើយ? |
| Drag each one — few weeks are all or nothing. | អូសនីមួយៗ — សប្តាហ៍ភាគច្រើនមិនមែនបានទាំងស្រុង ឬគ្មានទាល់តែសោះនោះទេ។ |
| Progress | វឌ្ឍនភាព |
| Not started | មិនទាន់ចាប់ផ្តើម |
| Just started | ទើបចាប់ផ្តើម |
| Under way | កំពុងដំណើរការ |
| Halfway | បានពាក់កណ្តាល |
| Almost there | ជិតដល់ហើយ |
| Done | រួចរាល់ |

_These six state words are read far more often than they are long, and each sits
directly under a number, so short beats literal — "Halfway" is labelling 50%, not
explaining it. "Progress" is the screen-reader label on the slider itself
("Progress: disciple two students"), so it needs to work as a noun. "Done" is
already in list 1 as a button label; if one Khmer word suits both, reuse it._

## 0f. Appearance, sharing and streaks

New controls from the dark-mode round. "Auto / Light / Dark" is a three-way choice
in Profile & settings; the rest are short one-line messages.

| English | ខ្មែរ |
|---|---|
| Appearance | រូបរាង |
| Auto | ស្វ័យប្រវត្តិ |
| Light | ភ្លឺ |
| Dark | ងងឹត |
| Auto follows your phone. | ស្វ័យប្រវត្តិនឹងតាមទូរស័ព្ទរបស់អ្នក។ |
| Share my week | ចែករំលែកសប្តាហ៍របស់ខ្ញុំ |
| goals | គោលដៅ |
| a week! | មួយសប្តាហ៍ហើយ! |
| a month! | មួយខែហើយ! |
| Card opened — press and hold to save it. | កាតត្រូវបានបើក — សូមចុចឱ្យជាប់ដើម្បីរក្សាទុក។ |
| Allow pop-ups to save the card. | សូមអនុញ្ញាតឱ្យបង្អួចលេចឡើង ដើម្បីរក្សាទុកកាតនេះ។ |
| This browser cannot make the card. | កម្មវិធីរុករកនេះមិនអាចបង្កើតកាតបានទេ។ |

_"Auto / Light / Dark" sit in a three-button row with roughly 10 characters each, so
short wins. "a week!" and "a month!" are appended to a streak chip that already reads
"🔥 7-day streak" — they are the celebration, not the count, so an exclamation that
sounds natural in Khmer matters more than a literal translation. The last three are
what shows after tapping Share my week on browsers that cannot hand the image
straight to the share sheet._

## 0g. When a save is refused

Logging ministry numbers now needs an account and is locked to your own campus, so
there are three new messages for when a save cannot go through.

| English | ខ្មែរ |
|---|---|
| You can only log numbers for your own campus. | អ្នកអាចកត់ត្រាចំនួនសម្រាប់តែសាខារបស់អ្នកផ្ទាល់ប៉ុណ្ណោះ។ |
| Your profile has no campus yet — add one on your profile page. | ប្រវត្តិរូបរបស់អ្នកមិនទាន់មានសាខាទេ — សូមបន្ថែមនៅទំព័រប្រវត្តិរូបរបស់អ្នក។ |
| Sign in again to save numbers. | សូមចូលគណនីម្តងទៀត ដើម្បីរក្សាទុកចំនួន។ |

_These appear in the orange bar at the top of the dashboard. The first is the common
one and should read as a rule rather than a telling-off — logging for the wrong campus
was an easy accident before, which is why the lock exists._

## 1. Words and labels

Fill the right column:

| English | ខ្មែរ |
|---|---|
| Your team can see these on your profile. Anything personal belongs in the private check-in instead. | ក្រុមរបស់អ្នកអាចមើលឃើញទាំងនេះនៅលើប្រវត្តិរូបរបស់អ្នក។ រឿងផ្ទាល់ខ្លួនគួរដាក់ក្នុងការរាយការណ៍ឯកជនវិញ។ |
| Home | ទំព័រដើម |
| Team | ក្រុម |
| Me | ខ្ញុំ |
| Done | រួចរាល់ |
| Save today | រក្សាទុកថ្ងៃនេះ |
| Save goals | រក្សាទុកគោលដៅ |
| Profile & settings | ប្រវត្តិរូប និងការកំណត់ |
| Log out | ចាកចេញ |
| My progress | វឌ្ឍនភាពរបស់ខ្ញុំ |
| Streaks | លំដាប់ជាប់ៗគ្នា |
| This week | សប្តាហ៍នេះ |
| Recent days | ថ្ងៃថ្មីៗ |
| Bible reading | ការអានព្រះគម្ពីរ |
| Quiet time / prayer | ពេលស្ងប់ស្ងាត់ / ការអធិស្ឋាន |
| Workout | ការហាត់ប្រាណ |
| Ate well | បរិភោគបានល្អ |
| Slept well | គេងបានល្អ |
| Language study | ការសិក្សាភាសា |
| Gratitude | ការដឹងគុណ |
| One-on-one | ការជួបជជែកផ្ទាល់ខ្លួន |
| Shared my faith | បានចែកចាយជំនឿរបស់ខ្ញុំ |
| Sabbath / rest | សប្ប័ទ / ការសម្រាក |
| moves | ជំរុញ |
| today | ថ្ងៃនេះ |
| Choose my habits | ជ្រើសរើសទម្លាប់របស់ខ្ញុំ |
| Set this week’s goals | កំណត់គោលដៅសម្រាប់សប្តាហ៍នេះ |
| Edit goals | កែសម្រួលគោលដៅ |
| Show all | បង្ហាញទាំងអស់ |
| Welcome back | សូមស្វាគមន៍ការត្រឡប់មកវិញ |
| Username | ឈ្មោះអ្នកប្រើ |
| PIN | លេខសម្ងាត់ (PIN) |
| Log in | ចូលគណនី |
| Create my profile | បង្កើតប្រវត្តិរូបរបស់ខ្ញុំ |
| Full name | ឈ្មោះពេញ |
| Campus | សាខា |
| Role / team | តួនាទី / ក្រុម |
| Phone | លេខទូរស័ព្ទ |
| Save profile | រក្សាទុកប្រវត្តិរូប |
| Update PIN | ធ្វើបច្ចុប្បន្នភាពលេខសម្ងាត់ |
| Good morning | អរុណសួស្តី |
| Good afternoon | ទិវាសួស្តី |
| Good evening | សាយណ្ហសួស្តី |
| Hours, mood & private | ម៉ោង អារម្មណ៍ និងរឿងឯកជន |
| Not logged yet | មិនទាន់បានកត់ត្រា |
| Language study today | ការសិក្សាភាសាថ្ងៃនេះ |
| Community ministry today | កិច្ចការបម្រើក្នុងសហគមន៍ថ្ងៃនេះ |
| Pick the ones I log daily | ជ្រើសរើសអ្វីដែលខ្ញុំកត់ត្រាជារៀងរាល់ថ្ងៃ |
| Change which I log daily | ប្តូរអ្វីដែលខ្ញុំកត់ត្រាជារៀងរាល់ថ្ងៃ |
| My mentees | អ្នកដែលខ្ញុំណែនាំ |
| Mentor requests | សំណើសុំអ្នកណែនាំ |
| Accept | ទទួលយក |
| Decline | បដិសេធ |

_Already translated, no action: Dashboard, Cancel, Department, Ministry_

## 2. Sentences with numbers in them

These used to be built by gluing fragments around a number, which meant there was
no sentence to hand a translator at all. The code now uses `gpT('...', {n: 4})`, so
each one is a whole sentence with {placeholders} that can move wherever Khmer wants
them. **Keep the {placeholders} exactly as they are** — a test fails if one is
dropped, because the number would vanish from the screen.

| English template | ខ្មែរ |
|---|---|
| My {n} goals · week {wk} | គោលដៅ {n} របស់ខ្ញុំ · សប្តាហ៍ {wk} |
| {done} of {total} done | រួចរាល់ {done} ក្នុងចំណោម {total} |
| {n} of 7 days logged | បានកត់ត្រា {n} ថ្ងៃ ក្នុងចំណោម ៧ ថ្ងៃ |
| {n} days logged · {m} more for your score | បានកត់ត្រា {n} ថ្ងៃ · ត្រូវការ {m} ថ្ងៃទៀត ដើម្បីបានពិន្ទុ |
| Health score out of 10, from the {n} days you logged | ពិន្ទុសុខភាពលើ ១០ គិតពី {n} ថ្ងៃដែលអ្នកបានកត់ត្រា |
| Show all {total} ({hidden} hidden) | បង្ហាញទាំង {total} ({hidden} ត្រូវបានលាក់) |
| {n}-day streak | ជាប់គ្នា {n} ថ្ងៃ |
| best {n} days | ល្អបំផុត {n} ថ្ងៃ |
| Week {wk} · {n} staff | សប្តាហ៍ {wk} · បុគ្គលិក {n} នាក់ |

## 3. My Database — the merged My week + Me tab

My week and Me are now one tab, "My Database," with a quick-jump chip bar at
the top so you can still get straight to one section instead of scrolling past
everything above it. These seven strings are the new tab label and six of the
chips — the "OKRs" chip reuses the term already reviewed in section 0c-2
above rather than adding a new entry. Each chip is a button with limited
width, so keep translations short — these are the shortest labels in the app
after the tab bar itself.

| English | ខ្មែរ |
|---|---|
| My Database | ទិន្នន័យរបស់ខ្ញុំ |
| Weekly Goals | គោលដៅប្រចាំសប្តាហ៍ |
| Habit Tracker | ការតាមដានទម្លាប់ |
| My Health | សុខភាពរបស់ខ្ញុំ |
| Leave | ការចាកឆ្ងាយ |
| Mentorship | ការណែនាំ |
| Account | គណនី |

## 4. Add-to-Home-Screen nudge

A small dismissible bar that appears under the header the first time someone
opens the app in a regular browser tab (not yet running as an installed,
full-screen app). It shows one of these two messages depending on the device,
plus a button and a dismiss "✕". "Install" is the button label — keep it
short, it's a pill button next to the message text.

| English | ខ្មែរ |
|---|---|
| Install | ដំឡើង |
| Dismiss | បិទ |
| Add this to your Home Screen: tap Share, then "Add to Home Screen". | បន្ថែមកម្មវិធីនេះទៅអេក្រង់ដើម៖ ចុច ចែករំលែក រួចជ្រើសរើស "បន្ថែមទៅអេក្រង់ដើម"។ |
| Install this app for the full-screen experience. | ដំឡើងកម្មវិធីនេះ ដើម្បីទទួលបទពិសោធន៍ពេញអេក្រង់។ |

## 5. Base health — quarter and year breakdown

The Base health card on the Health tab used to show only "this week" and a
running year-to-date figure. It now has a "View" picker — Week / Quarter /
Year — so someone can see the same stats grouped by quarter or by whole year
instead of just one week at a time. "View" labels the picker itself (a short
dropdown label, like "Quarter" already on the OKR screen). "Check-ins logged"
replaces the week-only "Checked in this week" stat once the view is a quarter
or a year, since "how many people checked in" only means something for one
specific week.

| English | ខ្មែរ |
|---|---|
| View | ទិដ្ឋភាព |
| Year | ឆ្នាំ |
| Check-ins logged | ការរាយការណ៍ដែលបានកត់ត្រា |

## 6. Base tab — collapsible sections, and Base Health added there too

Every section on Base below the profile/hero now collapses, matching the
redesign mockup: a closed row shows one summary line instead of its full
figures, and "Tap to collapse" is what an open row's summary line says instead.
Base also gets its own copy of Base Health (the same wellbeing stats already
on the Health tab), with a row of period chips — This Week, Q1–Q4, Year (YTD)
— instead of a dropdown, so it fits the accordion's tap-to-browse feel. It's a
second, independent view of the same data; nothing was removed from the
Health tab.

The summary lines are whole sentences with the count baked in ({n}, {d}, {s},
{p}, {f}) rather than English fragments glued together, so a translator gets
one line to work with and can put the number wherever Khmer sentence order
wants it — the same reason `gpT()` exists elsewhere in this app.

| English | ខ្មែរ |
|---|---|
| Tap to collapse | ចុចដើម្បីបិទ |
| Base Health | សុខភាពរបស់មូលដ្ឋាន |
| This Week | សប្តាហ៍នេះ |
| Year (YTD) | ឆ្នាំ (រហូតដល់បច្ចុប្បន្ន) |
| Score {n}/10 · {pct}% checked in | ពិន្ទុ {n}/10 · {pct}% បានរាយការណ៍ |
| Score {n}/10 | ពិន្ទុ {n}/10 |
| {n} YTD across {d} departments | {n} រហូតដល់បច្ចុប្បន្ន នៅទូទាំង {d} នាយកដ្ឋាន |
| {s} schools running · {n} enrolled | សាលា {s} កំពុងដំណើរការ · សិស្ស {n} នាក់ចុះឈ្មោះ |
| {n} teams hosted · {m} people served | ក្រុម {n} ដែលបានទទួលរៀបចំ · មនុស្ស {m} នាក់ដែលបានបម្រើ |
| {n} churches partnered | ក្រុមជំនុំ {n} ដែលបានចាប់ដៃគូ |
| {p} platforms · {f} followers | វេទិកា {p} · អ្នកតាមដាន {f} នាក់ |
| Department leaders' own figures | ចំនួនផ្ទាល់ខ្លួនរបស់ប្រធាននាយកដ្ឋាន |
| Browse any department's own numbers | រកមើលចំនួនផ្ទាល់ខ្លួនរបស់នាយកដ្ឋានណាមួយ |

"Base Leadership" (the accordion row for the department-leader KPIs — Staff
Debt, One-on-Ones Held, etc. — previously titled "Base health" on this
screen, renamed here to not collide with the new Base Health row) reuses the
department name already translated elsewhere in the app, so it isn't
repeated in this table.

A few section titles are also re-cased or renamed to match the mockup exactly
— the Khmer doesn't change (Khmer has no letter case), so these reuse an
existing translation under the new, differently-cased or reworded English key:

| English (new key on Base) | Reuses the Khmer already at… |
|---|---|
| Salvations by Department | "Salvations by department" |
| Leadership Development Schools | "Leadership Development schools" |
| Community Schools | "Community schools" |
| Local Church Partnerships | "Local church partnerships" |

Two are real renames, not just re-casing, and got their own new translation:

| English | ខ្មែរ |
|---|---|
| Gospel Totals | សរុបដំណឹងល្អ |
| Department Explorer | ការរុករកតាមផ្នែក |

(Both replace a heading that still exists, unchanged, on the leadership
dashboard — "Across every ministry" and "Department dashboards" respectively
— which this redesign pass didn't touch.)

## 7. My Database — reordered, plus a new Mentorship card

My Database's sections now follow a fixed order (Weekly Goals, Habit
Tracker, OKRs, Mentorship, My Health, Leave, Account) instead of the old
day-dependent one. The one genuinely new piece is a Mentorship card: who you
mentor, and who mentors you — previously that only lived on the Team tab's
own Mentor screen; now there's a summary here too, with an arrow to open a
mentee's full page.

| English | ខ្មែរ |
|---|---|
| You're Mentoring | អ្នកកំពុងណែនាំ |
| Your Mentor | អ្នកណែនាំរបស់អ្នក |
| Open their database | បើកទិន្នន័យរបស់គាត់ |
| You're not mentoring anyone yet. | អ្នកមិនទាន់កំពុងណែនាំនរណាម្នាក់នៅឡើយទេ។ |
| No mentor set yet. | មិនទាន់បានកំណត់អ្នកណែនាំនៅឡើយទេ។ |

## 8. Weekly Goals — mockup layout (week nav, Last/This week cards, add/remove)

Weekly Goals was rebuilt to match the mockup: a week-navigation card (prev
arrow / week pill with a "Current Week" tag / next arrow), a read-only
"Last week" card, and a "This week" card where each goal has a slider, a
"Mark Complete" button, and a remove button, plus an input to add a new goal
(up to three, matching the existing three-goal limit).

| English | ខ្មែរ |
|---|---|
| Previous week | សប្តាហ៍មុន |
| Next week | សប្តាហ៍ក្រោយ |
| Current Week | សប្តាហ៍បច្ចុប្បន្ន |
| Week {wk} | សប្តាហ៍ {wk} |
| Review last week, plan this week. | ពិនិត្យសប្តាហ៍មុន ហើយរៀបចំផែនការសប្តាហ៍នេះ។ |
| Jump back to this week | ត្រឡប់ទៅសប្តាហ៍នេះវិញ |
| Last week | សប្តាហ៍មុន |
| You didn't set goals last week. | អ្នកមិនបានកំណត់គោលដៅសម្រាប់សប្តាហ៍មុនទេ។ |
| Mark Complete | សម្គាល់ថារួចរាល់ |
| Remove goal | ដកគោលដៅចេញ |
| No goals set for this week yet. Three is the whole point — pick the three that matter. | មិនទាន់មានគោលដៅសម្រាប់សប្តាហ៍នេះនៅឡើយទេ។ បីគឺជាចំណុចសំខាន់ — សូមជ្រើសរើសបីដែលសំខាន់បំផុត។ |
| Add a goal for this week… | បន្ថែមគោលដៅសម្រាប់សប្តាហ៍នេះ… |
| Add goal | បន្ថែមគោលដៅ |

The old "Edit goals" flow (three always-shown text fields, a metric picker,
Save/Cancel) is gone — goals are added and removed one at a time now,
matching the mockup, so `"Edit goals"` and `"Set this week's goals"` are no
longer used anywhere in the code but stay in the dictionary as harmless
leftovers.

## 9. Leave Request — full screen, matching the mockup

Leave Request is now its own screen (reached from a tappable entry card on
My Database, like Profile & Settings already was) instead of the old inline
"Away from campus" card. It adds a Personal Time Off allowance tracker
(30 work days/year, with Working Outside Siem Reap and Special Condition
tracked separately and uncapped), a request form with a leave-type picker,
reason/coverage text fields, and an acknowledgement checkbox, plus an
"Awaiting Your Approval" section for mentors and a "My Requests" history.

This replaces the old two-kind (work/personal) trip model server-side; a
trip logged before this shipped still reads correctly (its `kind` maps onto
the new `type`), it just displays as "Working Outside Siem Reap" for a
former "work" trip.

| English | ខ្មែរ |
|---|---|
| Baked into My YWAM GP — nothing to fill out on another site. | បង្កប់នៅក្នុង My YWAM GP រួចហើយ — មិនចាំបាច់បំពេញនៅគេហទំព័រផ្សេងទៀតទេ។ |
| Personal Time Off | ថ្ងៃឈប់សម្រាកផ្ទាល់ខ្លួន |
| UofN Cambodia allocates a maximum of 6 weeks (30 work days) off per year for vacation, furlough, support raising and home visits. | UofN កម្ពុជា បម្រុងទុកអតិបរមា ៦ សប្តាហ៍ (៣០ ថ្ងៃធ្វើការ) ក្នុងមួយឆ្នាំ សម្រាប់ការឈប់សម្រាក ការត្រឡប់ទៅផ្ទះ ការរៃអង្គាសមូលនិធិ និងការទស្សនាគ្រួសារ។ |
| / {cap} days used | / {cap} ថ្ងៃបានប្រើ |
| Working Outside Siem Reap | ធ្វើការនៅក្រៅសៀមរាប |
| Special Condition | លក្ខខណ្ឌពិសេស |
| Not capped, tracked separately | មិនកំណត់ដែនកំណត់ទេ តាមដានដោយឡែក |
| Counts against your 30-day allowance | រាប់ចូលក្នុងកម្រិតកំណត់ ៣០ ថ្ងៃរបស់អ្នក |
| Awaiting Your Approval | កំពុងរង់ចាំការអនុម័តរបស់អ្នក |
| Pending | កំពុងរង់ចាំ |
| Deny | បដិសេធ |
| {n} work days | {n} ថ្ងៃធ្វើការ |
| New Request | សំណើថ្មី |
| Leave Dates | កាលបរិច្ឆេទឈប់សម្រាក |
| work days requested (Mon–Fri) | ថ្ងៃធ្វើការដែលបានស្នើ (ច័ន្ទ–សុក្រ) |
| Leave Type | ប្រភេទការឈប់សម្រាក |
| This request would put you over your 30-day Personal Time Off allowance for the year. | សំណើនេះនឹងធ្វើឱ្យអ្នកលើសកម្រិតកំណត់ ៣០ ថ្ងៃនៃការឈប់សម្រាកផ្ទាល់ខ្លួនប្រចាំឆ្នាំ។ |
| Why are you requesting this leave? | ហេតុអ្វីបានជាអ្នកស្នើសុំការឈប់សម្រាកនេះ? |
| Ministry Coverage | អ្នកគ្របដណ្តប់កិច្ចការបម្រើ |
| Who will cover your ministries while you're away? | នរណានឹងគ្របដណ្តប់កិច្ចការបម្រើរបស់អ្នក ខណៈពេលអ្នកចាកឆ្ងាយ? |
| In-country leave needs at least 1 week notice · out-of-country leave needs at least 1 month notice. | ការឈប់សម្រាកក្នុងប្រទេសត្រូវការជូនដំណឹងយ៉ាងតិច ១ សប្តាហ៍ · ការឈប់សម្រាកក្រៅប្រទេសត្រូវការជូនដំណឹងយ៉ាងតិច ១ ខែ។ |
| I understand the 6-week (30-day) allowance for personal time off. | ខ្ញុំយល់ដឹងអំពីកម្រិតកំណត់ ៦ សប្តាហ៍ (៣០ ថ្ងៃ) សម្រាប់ការឈប់សម្រាកផ្ទាល់ខ្លួន។ |
| Send to {name} for Approval | ផ្ញើទៅ {name} ដើម្បីអនុម័ត |
| Save this request | រក្សាទុកសំណើនេះ |
| My Requests | សំណើរបស់ខ្ញុំ |
| Denied / Approved / Noted | បានបដិសេធ / បានអនុម័ត / បានកត់ត្រា |
| No requests yet. | មិនទាន់មានសំណើនៅឡើយទេ។ |
| Pick both dates / Pick a leave type | សូមជ្រើសរើសកាលបរិច្ឆេទទាំងពីរ / សូមជ្រើសរើសប្រភេទការឈប់សម្រាក |
| Please confirm you understand the allowance. | សូមបញ្ជាក់ថាអ្នកយល់ដឹងអំពីកម្រិតកំណត់នេះ។ |

## 10. Weekly Goals layout fixes + ministry KPIs collapsed

Two fixes to the Weekly Goals rebuild from section 8: the progress slider
was rendering at the browser's tiny default size (no `input[type=range]`
styling existed yet) instead of the mockup's full-width track, and the week
pill/card headers showed a bare week number instead of an actual date
range. Both now match the mockup: full-width sliders with a colored fill,
and "Week of Aug 17 – 23, 2026"-style labels computed from the week number.

The "log your ministry's numbers" cards (daily counts + weekly levels) are
now collapsed into an accordion too, matching the Base tab's pattern,
instead of always sitting open and pushing everything else down the page.

| English | ខ្មែរ |
|---|---|
| Week of {range}, {year} | សប្តាហ៍នៃ {range}, {year} |
| {n} to log today | {n} ត្រូវកត់ត្រាថ្ងៃនេះ |
| {n} for week {wk} | {n} សម្រាប់សប្តាហ៍ {wk} |

## 11. Ministry Tracker jump chip, red→yellow→green slider

Two more from the same round: the goal-progress slider now uses a real
red→yellow→green gauge (a continuous hue sweep) instead of the discrete
warm/amber/cobalt/green bands the rings use — those stayed as-is, only the
slider changed. And the quick-jump bar gained a "Ministry Tracker" chip,
since the collapsible KPI card now needs one to reach it without scrolling.

| English | ខ្មែរ |
|---|---|
| Ministry Tracker | កម្មវិធីតាមដានកិច្ចការបម្រើ |
| {n} for {range} | {n} សម្រាប់ {range} |

## 12. Annual Goals (SMART) — new feature

A personal, year-and-category goal list, matching the mockup: a year
picker, six fixed categories (Faith, Health, Finance, Language, Skills,
Fun), and add/edit/delete for each goal (title, an optional freeform detail
line, and a percent). Nothing here feeds any base or ministry figure.

| English | ខ្មែរ |
|---|---|
| Annual Goals | គោលដៅប្រចាំឆ្នាំ |
| Annual Goals · SMART | គោលដៅប្រចាំឆ្នាំ · SMART |
| Previous year / Next year | ឆ្នាំមុន / ឆ្នាំក្រោយ |
| Faith / Finance / Language / Skills / Fun | ជំនឿ / ហិរញ្ញវត្ថុ / ភាសា / ជំនាញ / កម្សាន្ត |
| No goals set for this category yet. | មិនទាន់មានគោលដៅសម្រាប់ប្រភេទនេះនៅឡើយទេ។ |
| New goal / Goal / Detail (optional) | គោលដៅថ្មី / គោលដៅ / សេចក្តីលម្អិត (ស្រេចចិត្ត) |
| What are you aiming for this year? | តើអ្នកកំពុងសំដៅទៅរកអ្វីក្នុងឆ្នាំនេះ? |
| e.g. Measurable · by Dec 2026 | ឧ. អាចវាស់វែងបាន · មុនខែធ្នូ ២០២៦ |
| Give the goal a title first. | សូមដាក់ចំណងជើងឱ្យគោលដៅជាមុនសិន។ |
| Delete this goal? | លុបគោលដៅនេះមែនទេ? |

## 13. Mentors see the whole database, not just shared habits

A mentor relationship is now full consent, not partial: the per-habit
"private / mentor sees" toggle is gone (it always showed all habits to the
mentor from here on, so a toggle that did nothing would just be confusing).
A mentee's ministry KPI numbers, Annual Goals, and Leave history are now
visible on their mentor's mentee-detail page too, read-only.

| English | ខ្មែរ |
|---|---|
| Pick up to {n}. | ជ្រើសរើសបានរហូតដល់ {n}។ |
| {name}'s habits | ទម្លាប់របស់ {name} |
| previous 7 days | ៧ ថ្ងៃមុន |
| first week of data | សប្តាហ៍ដំបូងនៃទិន្នន័យ |

## 14. Personal dashboard — at the top of My Database

A small at-a-glance card now sits above everything else on My Database: a
greeting by first name, and four stats (streak, this week's goals done,
today's habits done, PTO days left). By default it matches the app's own
light/dark theme like any other card. A gear icon in the top-right hides a
customize panel — a free color wheel (any color, not a fixed palette) and
a background photo — for the one card that's actually yours. The moment
either is set, the text switches to a fixed light-on-dark pair so it stays
readable no matter what color or photo someone picks.

| English | ខ្មែរ |
|---|---|
| Welcome, {name}, to your database | សូមស្វាគមន៍ {name} មកកាន់ទិន្នន័យរបស់អ្នក |
| Customize dashboard | កែសម្រួលផ្ទាំងគ្រប់គ្រង |
| day streak / goals done / habits today / PTO days left | ថ្ងៃជាប់គ្នា / គោលដៅបានបញ្ចប់ / ទម្លាប់ថ្ងៃនេះ / ថ្ងៃឈប់សម្រាកនៅសល់ |
| Accent color / Background image | ពណ៌សំខាន់ / រូបភាពផ្ទៃខាងក្រោយ |
| Change image / Add image / Choose color | ប្តូររូបភាព / បន្ថែមរូបភាព / ជ្រើសរើសពណ៌ |
| Match app theme | តាមម៉ូតកម្មវិធី |
| Uploading image… / Dashboard updated | កំពុងផ្ទុករូបភាព… / បានធ្វើបច្ចុប្បន្នភាពផ្ទាំងគ្រប់គ្រង |
| That image type isn't supported | ប្រភេទរូបភាពនេះមិនគាំទ្រទេ |
| Image too large — try a smaller one | រូបភាពធំពេក — សូមសាកល្បងរូបតូចជាងនេះ |
| Upload failed | ការផ្ទុកឡើងបរាជ័យ |

## 15. 1-on-1 requests, and an Updates feed on the personal dashboard

Either side of an approved mentor/mentee relationship can now ask the other
for a 1-on-1 — a ☕ button next to their row in the Mentorship card, on both
"You're Mentoring" and "Your Mentor". The other person accepts or declines
from a small list in the same card. Separately, the personal dashboard now
carries an Updates card: leave decisions on your own requests, a mentee's
leave request waiting on you, and 1-on-1 activity — computed from state
already on the page, not a separately stored notification log.

| English | ខ្មែរ |
|---|---|
| Request a 1-on-1 | ស្នើសុំការជួបគ្នាមួយទល់មួយ |
| 1-on-1 Requests | សំណើសុំជួបគ្នាមួយទល់មួយ |
| {name} would like a 1-on-1 | {name} ចង់ជួបគ្នាមួយទល់មួយជាមួយអ្នក |
| Request sent | បានផ្ញើសំណើ |
| Updates | ព័ត៌មានថ្មី |
| Your {range} leave request was approved | សំណើសុំចាកឆ្ងាយរបស់អ្នកសម្រាប់ {range} ត្រូវបានអនុម័ត |
| Your {range} leave request was declined | សំណើសុំចាកឆ្ងាយរបស់អ្នកសម្រាប់ {range} ត្រូវបានបដិសេធ |
| {name} requested leave {range} | {name} បានស្នើសុំចាកឆ្ងាយ {range} |
| {name} requested a 1-on-1 | {name} បានស្នើសុំជួបគ្នាមួយទល់មួយ |
| {name} accepted your 1-on-1 request | {name} បានទទួលយកសំណើជួបគ្នារបស់អ្នក |
| {name} declined your 1-on-1 request | {name} បានបដិសេធសំណើជួបគ្នារបស់អ្នក |

## 16. Dashboard customize button restyled, quick-jump bar now scrolls

The dashboard's customize trigger is now an icon-over-label button matching
`nav.bottom button`'s shape (was a switch, then a gear-only icon button)
and each of the four stat tiles now carries an emoji matching its section
elsewhere in My Database (🔥 streak, 🎯 goals, ✅ habits, 🌴 leave). The
quick-jump chip row scrolls horizontally in one line instead of wrapping
onto several.

| English | ខ្មែរ |
|---|---|
| Customize | កែសម្រួល |

## 17. Habit Tracker: reordered, and "Hours, mood & private" renamed

"Choose my habits" now sits above the daily-entry disclosure instead of
below it. That disclosure is renamed "Daily check-in" (was "Hours, mood &
private") with a new line explaining what it actually does: once
MIN_WEEK_DAYS (3) days are logged in a week, the server rolls them into
that week's Health check-in automatically — filling in the Health tab's
form by hand always overrides that roll-up. This was already true; it just
wasn't visible anywhere in the UI.

| English | ខ្មែរ |
|---|---|
| Daily check-in | ការរាយការណ៍ប្រចាំថ្ងៃ |
| Log {n}+ days this week and it fills in your weekly Health check-in — submit that form any time to override it by hand. | កត់ត្រា {n}+ ថ្ងៃក្នុងសប្តាហ៍នេះ វានឹងបំពេញការរាយការណ៍សុខភាពប្រចាំសប្តាហ៍របស់អ្នកដោយស្វ័យប្រវត្តិ — អ្នកអាចដាក់ស្នើទម្រង់នោះដោយផ្ទាល់ ដើម្បីជំនួសវានៅពេលណាក៏បាន។ |

## 18. Weekly Health's 1-10 questions are now sliders

Matching the mockup: the loneliness/clarity/growth questions on the Health
tab's weekly check-in form are sliders with low/high captions and a live
readout, instead of a row of ten number buttons. Hour fields now show a
"hours" unit. A slider shows a default midpoint before you touch it, but
that default doesn't count as answered — submitting still asks you to
actually drag each one first, same as before.

| English | ខ្មែរ |
|---|---|
| hours | ម៉ោង |
| 1 · Very connected / 10 · Very lonely | 1 · ភ្ជាប់ចិត្តជាមួយគេ / 10 · ឯកោខ្លាំង |
| 1 · Unclear / 10 · Very clear | 1 · មិនច្បាស់ / 10 · ច្បាស់ណាស់ |
| 1 · Stagnant / 10 · Thriving | 1 · ឈប់នឹង / 10 · រីកចម្រើនល្អ |

## 19. Ministry Tracker: week navigation, so a missed week can be backfilled

The Ministry Tracker now has the same week picker as Weekly Goals (prev/
next arrows, "Jump back to this week"). "This week" (headcounts and
scores) already keyed off the week number, so navigating back now lets you
fill in a week you missed. "Today" (daily running totals like Salvations)
doesn't have a "today" in a past week, so backfilling a past week lands
the number on that week's last day instead, and the card's heading and
copy say so explicitly.

| English | ខ្មែរ |
|---|---|
| {n} to log for {range} | {n} ត្រូវកត់ត្រាសម្រាប់ {range} |
| Backfilling week {wk} — this lands on {date}. | កំពុងបំពេញត្រឡប់ក្រោយសម្រាប់សប្តាហ៍ {wk} — វានឹងចូលទៅក្នុងកាលបរិច្ឆេទ {date}។ |

## 20. My Database reordering, Updates inbox actions, and "My Ministry" as its own page

Habit Tracker now sits above Weekly Goals (was below it). The hamburger
menu's "Leave Request" item now opens the Leave Request page directly
instead of scrolling My Database to its entry card. The dashboard's
Updates card is now a small inbox: a mentee's leave request and an
incoming 1-on-1 request get inline Approve/Deny or Accept/Decline right
there, using the same handlers the full Leave Request page and Mentorship
card already call — nothing new on the backend. The Ministry Tracker is
no longer an inline accordion in My Database; it's its own full page
("My Ministry"), reached the same way Leave Request is — a tappable card
in My Database — showing the actual ministry name and confirming these
numbers already feed the GP Dashboard for both campuses (they always
did; this just makes it visible). Logging permission is unchanged: anyone
whose profile carries that ministry can log for it, same as before.

| English | ខ្មែរ |
|---|---|
| My Ministry | កិច្ចការបម្រើរបស់ខ្ញុំ |
| {ministry} — these numbers feed the GP Dashboard for both campuses. | {ministry} — ចំនួនទាំងនេះបញ្ចូលទៅក្នុងផ្ទាំងគ្រប់គ្រង GP សម្រាប់ទាំងពីរសាខា។ |

## 21. My Ministry: department overseers now see the ministries under them

"My Ministry" moved after OKRs (was before) and was added to the
hamburger menu. Bigger change: a department's "Base Leadership" role
(dept: Base Leadership, ministry: e.g. Community Service — the person
overseeing that whole department, not one front-line ministry in it) only
ever showed their own leadership-activity figures (one-on-ones held,
meetings led). It never showed the actual ministries they oversee
(Outreach Teams, Cafe, GP Education, Intercession, for Community
Service) — those were only reachable via the Base tab's Department
Explorer, several taps away and not defaulted to their own department.
"My Ministry" now adds a "Ministries You Oversee" section listing every
ministry under the department they lead, every metric each one tracks,
current figure and trend — read-only, the same ledger Department Explorer
already showed, just surfaced where a department leader actually looks.
Extracted the per-ministry rendering into one shared function
(`deptMinistriesHtml_`) so Department Explorer and My Ministry can't drift
apart on how a ministry's numbers are shown.

| English | ខ្មែរ |
|---|---|
| Ministries You Oversee · {dept} | កិច្ចការបម្រើដែលអ្នកគ្រប់គ្រង · {dept} |

## 22. Ministries You Oversee becomes loggable, by week; Individual vs Ministry labels; Mentorship gets its own heading; Health week picker matches Weekly Goals

The read-only "Ministries You Oversee" section from #21 can now be logged
into directly, the same day/week split and week-by-week navigation as a
person's own Ministry Tracker — a department overseer no longer has to
go through the Base tab to put in a number for a ministry they lead.
Each ministry gets its own card with its own week pointer and draft, so
logging Cafe's week 30 doesn't disturb what Outreach Teams' card is
showing. Saves go through new authorized endpoints
(`saveKpiDayFor`/`saveMinistryFor`/`getMinistryFor`) that let an overseer
write any ministry under the department they lead, in addition to their
own — the same rule the server already enforces, now reachable from the
UI. Added a plain-language label above each block on My Ministry: an
overseer's own figures are marked "Individual" (personal to them, not a
department rollup), and a regular ministry member's own ministry section
is marked "Ministry" (logged by anyone on the team). The "Ministries You
Oversee" section itself now says these numbers are normally logged by the
teams in them, with the overseer's own logging as a backup path.

Two smaller fixes: "Mentorship" (You're Mentoring / Your Mentor) sat right
under the "Annual Goals" card with no heading of its own, reading as if it
were still part of Annual Goals — it now gets its own section title. And
the Health tab's week picker was a plain dropdown; it now uses the same
arrow/pill week-navigation layout as Weekly Goals and My Ministry, so
switching or backfilling a week's health check-in looks and works the
same way everywhere in the app.

| English | ខ្មែរ |
|---|---|
| No KPIs are defined for {ministry} yet. | មិនទាន់មានការកំណត់សូចនាករសម្រាប់ {ministry} នៅឡើយទេ។ |
| Individual | បុគ្គល |
| Your own numbers as {dept} — logged by you, separate from the ministries you oversee below. | ចំនួនផ្ទាល់ខ្លួនរបស់អ្នកជា {dept} — កត់ត្រាដោយអ្នកផ្ទាល់ ដាច់ដោយឡែកពីកិច្ចការបម្រើដែលអ្នកគ្រប់គ្រងខាងក្រោម។ |
| {ministry}'s numbers — anyone on the team can log them, and they feed the GP Dashboard for both campuses. | ចំនួនរបស់ {ministry} — នរណាម្នាក់ក្នុងក្រុមអាចកត់ត្រាបាន ហើយវានឹងបញ្ចូលទៅផ្ទាំងគ្រប់គ្រង GP សម្រាប់ទាំងពីរសាខា។ |
| Ministry numbers — normally logged by the teams in them. You can log for any of these too, as their overseer. | ចំនួនកិច្ចការបម្រើ — ជាធម្មតាកត់ត្រាដោយក្រុមនៅក្នុងនោះ។ អ្នកក៏អាចកត់ត្រាសម្រាប់ណាមួយក្នុងចំណោមនេះបានដែរ ក្នុងនាមជាអ្នកគ្រប់គ្រងរបស់ពួកគេ។ |
| Saved — week {wk} updated | បានរក្សាទុក — សប្តាហ៍ {wk} ត្រូវបានធ្វើបច្ចុប្បន្នភាព |
| Saved — week total updated | បានរក្សាទុក — សរុបប្រចាំសប្តាហ៍ត្រូវបានធ្វើបច្ចុប្បន្នភាព |

## 23. Habit Tracker's two titles swapped; Streaks and Recent days collapse behind Load more

The section heading over the whole daily block used to say "Habit
Tracker", with the card underneath it titled "Today" — easy to misread
as "today's habit tracker" when actually the card itself IS the habit
tracker and the section is broader than just habits (it also holds the
Daily check-in disclosure). Swapped the two: the section heading is now
"Daily", and the card with the habit grid is titled "Habit Tracker". The
quick-jump chip that scrolls here was relabeled to match. Streaks and
Recent days — a look-back, not something to load on every visit — now
sit behind a "Load more" button under the Daily check-in, the same way
KPI counts already hide behind "show all".

| English | ខ្មែរ |
|---|---|
| Daily | ប្រចាំថ្ងៃ |
| Load more | មើលបន្ថែម |
| Show less | បង្ហាញតិចជាង |

## 24. My Ministry moved under Weekly Goals; OKRs page through multiple objectives (own dept + department you oversee); Ministries You Oversee log weekly only; OKR percent clamped at 100

My Ministry now sits directly under Weekly Goals instead of after OKRs —
both are "what am I aiming at," one personal, one for the ministry.

The OKR section on My Database (and on a teammate's page) used to show
only one department's objectives — for a "Base Leadership" department
overseer that meant their OWN leadership objectives, never the real
department they lead (e.g. Community Service). It now shows both: the
person's own department, plus, if they oversee one, that department's
objectives too. Edit/delete still only appear on the person's own
department's card — the server refuses a write against a department
someone merely oversees, the same boundary that protects every other
department's OKRs. When there's more than one objective to show (own
department, overseen department, or simply more than one objective in
the same department), they page one at a time with a "‹ 1 of 3 ›"
control instead of stacking every card at once.

"Ministries You Oversee" cards (added in #21/#22) no longer have a daily
"Today" log — only "This week." Day-by-day logging stays where it
belongs, on the ministry's own My Ministry page; an overseer typing here
is filling in a week nobody on the team logged day by day, not
duplicating that team's own daily habit.

Separately: a key result's percentage could read something like "7668%
complete" when its target was set far below what the ministry actually
logs — the progress bar/ring already capped its own width at 100%, so it
looked done while the number next to it did not. `krProgress` in
rollup.js now clamps the percentage itself at 100, the same ceiling
everything else in the app already uses.

| English | ខ្មែរ |
|---|---|
| Previous | មុន |
| Next | បន្ទាប់ |
| {n} of {total} | {n} នៃ {total} |
| Logged weekly only — day by day belongs to the ministry's own team on their My Ministry page. The ones that rarely change are already filled in from last time. | កត់ត្រាតែប្រចាំសប្តាហ៍ប៉ុណ្ណោះ — ការកត់ត្រាថ្ងៃនិមួយៗជាកម្មសិទ្ធិរបស់ក្រុមផ្ទាល់នៃកិច្ចការបម្រើនៅលើទំព័រ My Ministry របស់ពួកគេ។ អ្វីដែលកម្រផ្លាស់ប្តូរត្រូវបានបំពេញស្រាប់ពីលើកមុន។ |

## 25. A key result whose target is already passed now says so

#24 clamped the key-result percentage at 100 so nothing prints "7668%
complete" any more. On its own, though, the clamp hides the problem: a
target set below what the ministry already logs now shows a full bar
reading 100% for the whole quarter, which looks like an objective that
was met rather than a target that was typed wrong.

So `krProgress()` also returns the uncapped percentage, and two places
use it. Under the key result — on the GP Dashboard and on My Database —
a line in amber says how far past the target the ministry already is.
And in the OKR editor, the moment a target is typed under a metric, a
line under the box says what that metric has already logged this
quarter, so it can be got right where it is set instead of read wrong
for three months. Both lines come from one helper in `rollup.js`
(`gpKrWarnHtml` / `gpKrTargetNote`) so the two pages cannot word the
same wrong target two different ways.

Both strings carry numbers, so the placeholders have to survive
translation: `{n}` is a percentage, `{a}` and `{b}` are a metric's own
figures (already formatted).

| English | ខ្មែរ |
|---|---|
| Target looks too low — already at {n}% of it. | គោលដៅនេះទំនងជាទាបពេក — សម្រេចបាន {n}% នៃវារួចហើយ។ |
| Already {a} this quarter — a target of {b} is passed before you start. | ត្រីមាសនេះមាន {a} រួចហើយ — គោលដៅ {b} ត្រូវបានឆ្លងផុតមុនពេលចាប់ផ្តើម។ |

## 0h. When a habit tap cannot be saved

| English | ខ្មែរ |
|---|---|
| Not saved — check your connection and tap again. | មិនបានរក្សាទុកទេ — សូមពិនិត្យការតភ្ជាប់ រួចចុចម្តងទៀត។ |

_Shown when a habit tile was tapped but the save failed, at the moment the tile
goes back to how it was. It has to be believable in one glance on a bad
connection: the tap did not stick, try it again._

## 27. When a habit-picker change does not save

The habit picker used to keep a list the server had refused, which is what made
a later tap land on a tile that was about to vanish. It now puts the last
acknowledged list back and says so, so there is one new sentence.

| English | ខ្មែរ |
|---|---|
| Your habits didn’t save — check your connection and pick them again. | ទម្លាប់របស់អ្នកមិនបានរក្សាទុកទេ — សូមពិនិត្យការតភ្ជាប់ ហើយជ្រើសរើសម្តងទៀត។ |

## 28. Admin: approve Base Leadership sign-ups, manage accounts

A new screen, visible only to whoever holds `isAdmin` (only ever granted to a
Base Leadership account). Lets an admin approve a pending Base Leadership
sign-up, deactivate or reactivate any account, reset a PIN, and fix a wrong
campus/department/ministry/role for someone else.

Admin access is gated by its own secret (`GP_ADMIN_CODE`), separate from the
leader code the dashboard already uses — Uriah asked for the two kept apart,
since the dashboard is due for its own rework later. A Base Leadership
account spends the admin code on itself once (Profile & settings → Admin
access) or an existing admin spends it on someone else (this screen).

| English | ខ្មែរ |
|---|---|
| Admin | អ្នកគ្រប់គ្រង |
| Approve new leadership accounts, and manage everyone’s. | អនុម័តគណនីថ្នាក់ដឹកនាំថ្មី និងគ្រប់គ្រងគណនីរបស់អ្នកគ្រប់គ្នា។ |
| Waiting for approval | កំពុងរង់ចាំការអនុម័ត |
| All accounts | គណនីទាំងអស់ |
| Pending approval | រង់ចាំការអនុម័ត |
| Active | សកម្ម |
| you | អ្នក |
| Deactivate | បិទដំណើរការ |
| Activate | បើកដំណើរការ |
| Reset PIN | កំណត់លេខសម្ងាត់ឡើងវិញ |
| Save | រក្សាទុក |
| Fix campus / department / role | កែសម្រួល សាខា / ផ្នែក / តួនាទី |
| Revoke admin | ដកសិទ្ធិអ្នកគ្រប់គ្រង |
| Make admin | ផ្តល់សិទ្ធិអ្នកគ្រប់គ្រង |
| Admin access | សិទ្ធិអ្នកគ្រប់គ្រង |
| You have admin access — find it in the menu. | អ្នកមានសិទ្ធិជាអ្នកគ្រប់គ្រង — សូមរកមើលនៅក្នុងម៉ឺនុយ។ |
| Admin code | លេខកូដអ្នកគ្រប់គ្រង |
| Enter the admin code to unlock the Admin screen for this account. | បញ្ចូលលេខកូដអ្នកគ្រប់គ្រង ដើម្បីបើកទំព័រអ្នកគ្រប់គ្រងសម្រាប់គណនីនេះ។ |
| Unlock | ដោះសោ |

## 29. My Database's top card now matches Base's hero

Uriah wants staff spending more time on My Database, so its top card is now
literally Base's own hero (same look) with personal figures in place of the
base's — streak instead of staff count, Weekly Goals/Habits Today as ring
rows instead of check-in rate/health score, PTO days left instead of
salvations YTD. Each ring/sub row is a button that jumps straight to that
section further down the same page.

| English | ខ្មែរ |
|---|---|
| Welcome, {name} | សូមស្វាគមន៍ {name} |
| DAY STREAK | ថ្ងៃជាប់គ្នា |
| Habits Today | ទម្លាប់ថ្ងៃនេះ |
| PTO DAYS LEFT | ថ្ងៃឈប់សម្រាកនៅសល់ |

## 30. Admin: full profile fields, manual mentor assignment, grouped by campus

The Admin screen's edit form now covers everything account management was
missing — name, staff type, home country alongside campus/department/
ministry/role — and adds a manual mentor override: an admin can assign (or
clear) anyone's mentor directly and mark it approved immediately, instead of
waiting on the normal accept-in-Team flow. The "All accounts" list is now
grouped under YWAM Poipet / YWAM Siem Reap headings instead of one flat list.

| English | ខ្មែរ |
|---|---|
| Mentor | អ្នកណែនាំ |
| — none — | — គ្មាន — |
| Approved (skip the accept step) | បានយល់ព្រម (រំលងជំហានទទួលយក) |
| Save mentor | រក្សាទុកអ្នកណែនាំ |
| No accounts yet. | មិនទាន់មានគណនីនៅឡើយទេ។ |
| Other | ផ្សេងទៀត |

## 31. A notification bell, next to the hamburger menu

My Database's "🔔 Updates" card (leave decisions, incoming 1-on-1 requests)
now also has a header shortcut — a bell in the top-right corner that opens
the same list in a panel, so it's visible from any tab, not just My Database.
"Clear all" on either the bell or the card hides everything up to that
moment (a device-local cutoff, nothing server-side); anything still pending
keeps its own home on Leave Request, Mentorship or Team either way.

| English | ខ្មែរ |
|---|---|
| Notifications | ការជូនដំណឹង |
| Notifications ({n}) | ការជូនដំណឹង ({n}) |
| Clear all | សម្អាតទាំងអស់ |
| Nothing new. | មិនមានអ្វីថ្មីទេ។ |

## 32. My Database's hero: the greeting moved in, health and mentor added

The name-and-face greeting (name, ministry, department) used to open Base;
Base is ministry stats, not a personal page, so it now opens My Database's
hero card instead, next to the customize gear. The hero also gained two more
rows: My Health (this week's health-check score out of 10, same maths as the
Health tab) and Mentor (who it's set to, or "Not set" if it isn't) — both
buttons that jump straight to that section, like Weekly Goals and Habits
Today already do.

| English | ខ្មែរ |
|---|---|
| My Health | សុខភាពរបស់ខ្ញុំ |
| MENTOR | អ្នកណែនាំ |
| Not set | មិនទាន់កំណត់ |

## 33. Base: Siem Reap's historical weekly check-in (one-time import)

A separate app ("YWAM SR Weekly Check In") had its own weekly Yes/No
check-in, Siem Reap only, since January 2026. It stopped being used in
July, and every submission in it is anonymous — there's no way to tell
whose answer is whose, so this can only ever be a team-wide history, never
folded into anyone's personal health score. Imported once as a frozen
snapshot and shown on Base (Siem Reap staff only) as each question's
percentage then vs. now.

| English | ខ្មែរ |
|---|---|
| Siem Reap · Weekly Check-In History | សៀមរាប · ប្រវត្តិការឆែកអង់ប្រចាំសប្តាហ៍ |
| Imported from a separate check-in tool, Jan–Jul 2026 (it stopped being used after that). Team-wide and anonymous — not linked to any individual profile. | នាំចូលពីឧបករណ៍ឆែកអង់ផ្សេងមួយ ខែមករា–កក្កដា ២០២៦ (វាឈប់ប្រើប្រាស់បន្ទាប់ពីនោះ)។ ជាទិន្នន័យរួមក្រុម និងអនាមិក — មិនភ្ជាប់ជាមួយប្រវត្តិរូបនរណាម្នាក់ទេ។ |
| Bible & daily quiet time | ព្រះគម្ពីរ និងពេលស្ងប់ស្ងាត់ប្រចាំថ្ងៃ |
| Has a best friend on base | មានមិត្តភក្តិល្អបំផុតនៅមូលដ្ឋាន |
| Looked at porn this week | បានមើលរូបភាពអាសអាភាសសប្តាហ៍នេះ |
| Exercised 15+ min, 3 days | បានហាត់ប្រាណ ១៥នាទី+ ចំនួន ៣ថ្ងៃ |
| Currently in debt to the base | កំពុងជំពាក់បំណុលមូលដ្ឋាន |
| Fully honest in this report | ស្មោះត្រង់ទាំងស្រុងក្នុងរបាយការណ៍នេះ |
| Called family this month | បានទូរស័ព្ទទៅគ្រួសារខែនេះ |
| Often felt lonely this month | មានអារម្មណ៍ឯកកោញឹកញាប់ខែនេះ |
| Sent a ministry update this month | បានផ្ញើដំណឹងកិច្ចការបម្រើខែនេះ |
| Had 2+ one-on-ones this month | បានជួបគ្នាមួយទល់មួយ ២ដង+ ខែនេះ |

## 34. My Database's hero: filled in further, priority stats promoted

Mentor moved out of the small PTO-style row into a full ring row, matching
Weekly Goals/Habits/Health — Uriah asked those four to be the page's
priority. Two more figures were added alongside them: a habit's best-ever
streak under Habits Today, and a vs.-last-week trend arrow next to My
Health. The card now has a visible border of its own, and the customize
gear shrank to an icon-only button so it reads as a minor control, not a
competing headline.

| English | ខ្មែរ |
|---|---|
| best {n}d streak | កំពូល {n} ថ្ងៃជាប់គ្នា |

## 35. My Database: the day-streak chip under the hero is gone

The hero already leads with the day streak — repeating it as its own chip
right underneath, with its own celebration animation, was just noise.
Removed; the 7/30-day celebration now marks the hero's own number instead.
No new strings — this is a removal, not an addition.

## 36. Siem Reap check-in history: moved to Health, now a real chart

Moved off Base (it's health data, not a ministry stat) onto the Health tab,
Siem Reap staff only, right under the campus's own Base Health figures. A
quarter picker (same Q1-Q4 control Base Health already uses) replaces the
old flat "started here, ended here" list: for the selected quarter, a line
chart of the overall trend (each question's own good direction, so a
climbing line always means things got better) and a bar chart of that
quarter's raw percentage per question — both animate in on render. Each bar
is also a button: tapping a question opens its own trend line right under
it (one at a time), so comparing two questions is two taps, not ten charts
at once.

| English | ខ្មែរ |
|---|---|
| Not enough data points this quarter for a trend line. | មិនមានទិន្នន័យគ្រប់គ្រាន់សម្រាប់បន្ទាត់និន្នាការត្រីមាសនេះទេ។ |
| No data for this quarter. | គ្មានទិន្នន័យសម្រាប់ត្រីមាសនេះទេ។ |
| Trend, {a} to {b} | និន្នាការ ពី {a} ដល់ {b} |
| Overall trend (higher is better) | និន្នាការទាំងមូល (ខ្ពស់ជាងគឺល្អជាង) |
| This quarter, by question | ត្រីមាសនេះ តាមសំណួរនីមួយៗ |
| Tap a question to see its own trend. | ចុចលើសំណួរណាមួយ ដើម្បីមើលនិន្នាការផ្ទាល់របស់វា។ |

## 37. Weekly check-in: reworded to match history, monthly add-on, seamless chart

Three questions (exercise, quiet time, staff debt) reworded to match the
Siem Reap history's own wording exactly — same question going forward, so
an answer continues that historical line on the Health chart rather than
starting a new, disconnected one. A new "Monthly Check-In" section appears
only on the week that closes out a month (call family, felt lonely this
month, sent a ministry update, 2+ one-on-ones) — the same add-on the Siem
Reap tool used. Two questions with no ongoing equivalent (best friend on
base, honesty in the report) were dropped from the history chart — nothing
tracks them anymore, so there's nothing to continue. The chart itself now
appends live Siem Reap answers onto the same line the import stopped at,
instead of stopping in July forever.

| English | ខ្មែរ |
|---|---|
| Did I exercise at least 15 minutes, 3 days this week? | តើខ្ញុំបានហាត់ប្រាណយ៉ាងហោចណាស់ ១៥នាទី ចំនួន ៣ថ្ងៃទេក្នុងសប្តាហ៍នេះ? |
| Did I read the Bible and have daily quiet time every day this week? | តើខ្ញុំបានអានព្រះគម្ពីរ និងមានពេលស្ងប់ស្ងាត់ជារៀងរាល់ថ្ងៃទេក្នុងសប្តាហ៍នេះ? |
| Do I currently have debt toward the base? | តើខ្ញុំកំពុងជំពាក់បំណុលមូលដ្ឋានដែរឬទេ? |
| Monthly Check-In | ការឆែកអង់ប្រចាំខែ |
| Did I call my family at least once this month? | តើខ្ញុំបានទូរស័ព្ទទៅគ្រួសារយ៉ាងហោចណាស់ម្តងទេក្នុងខែនេះ? |
| Did I often feel lonely this month? | តើខ្ញុំមានអារម្មណ៍ឯកកោញឹកញាប់ទេក្នុងខែនេះ? |
| Did I send a ministry update to my supporters this month? | តើខ្ញុំបានផ្ញើដំណឹងកិច្ចការបម្រើទៅអ្នកគាំទ្រទេក្នុងខែនេះ? |
| Did I have at least 2 one-on-ones this month? | តើខ្ញុំបានជួបគ្នាមួយទល់មួយយ៉ាងហោចណាស់ ២ដងទេក្នុងខែនេះ? |
| Starts with a Jan–Jul 2026 import from a separate check-in tool, then continues from the weekly check-in below. Team-wide and anonymous — not linked to any individual profile. | ចាប់ផ្តើមដោយការនាំចូលពីខែមករា–កក្កដា ២០២៦ ពីឧបករណ៍ឆែកអង់ផ្សេងមួយ បន្ទាប់មកបន្តពីការឆែកអង់ប្រចាំសប្តាហ៍ខាងក្រោម។ ជាទិន្នន័យរួមក្រុម និងអនាមិក — មិនភ្ជាប់ជាមួយប្រវត្តិរូបនរណាម្នាក់ទេ។ |

## 38. Health tab: Siem Reap's Base Health merges with the check-in chart

Siem Reap used to see two sections back to back — the check-in history
chart, then Base Health's own list of averages and percentages right under
it. Too much to look at for one screen, so they're one now: the chart
became Base Health for this campus, expanded to cover every yes/no
question Base Health used to list (one-on-ones, shared faith, sabbath —
these never had an import, so their line is live-only, same mechanism,
just nothing before it). The 1-10 scales and hour totals (clarity, growth,
loneliness, language/ministry hours) have no percentage to plot and are
left out. Poipet has no import to merge with, so its Base Health stays the
plain list, unchanged.

| English | ខ្មែរ |
|---|---|
| Had a one-on-one this week | បានជួបគ្នាមួយទល់មួយសប្តាហ៍នេះ |
| Shared their faith this week | បានចែករំលែកជំនឿសប្តាហ៍នេះ |
| Took a sabbath this week | បានឈប់សម្រាកសប្ប័ទសប្តាហ៍នេះ |

## 39. Two reminders for a missed weekly check-in

Friday through the end of the week, if that week's check-in is still
unanswered, the notification bell and My Database's Updates card get a new
item ("Your weekly health check-in is due") with a button straight to
Health. Separately, Health itself now nudges about *last* week specifically,
from the moment it ends, until it's answered — a small banner above this
week's form, since the week-nav above it doesn't say anything is missing on
its own.

| English | ខ្មែរ |
|---|---|
| Your weekly health check-in is due | ការឆែកអង់សុខភាពប្រចាំសប្តាហ៍របស់អ្នកដល់ពេលហើយ |
| Answer it | ឆ្លើយឥឡូវនេះ |
| You haven’t answered week {n} yet. | អ្នកមិនទាន់បានឆ្លើយសប្តាហ៍ {n} នៅឡើយទេ។ |
| Fill it in | បំពេញវា |

## 40. Admin: delete an account

For a duplicate sign-up or a test account — not the normal way someone
leaves, which is still Deactivate (keeps their history, just blocks
login). This is permanent: an admin can't delete their own account, and
anyone who had the deleted person set as their mentor has that cleared
rather than left pointing at a ghost. What they logged stays part of the
base's history; only the account goes.

| English | ខ្មែរ |
|---|---|
| Delete account | លុបគណនី |
| Permanent — for a duplicate or test account, not someone leaving. Their logged history stays; only the account goes. | អចិន្ត្រៃយ៍ — សម្រាប់គណនីស្ទួន ឬគណនីសាកល្បង មិនមែនសម្រាប់អ្នកកំពុងចាកចេញទេ។ ប្រវត្តិដែលបានកត់ត្រានៅតែមាន មានតែគណនីទេដែលបាត់។ |
| Permanently delete {name}’s account? This can’t be undone. | លុបគណនីរបស់ {name} ជាអចិន្ត្រៃយ៍មែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។ |
| Account deleted | គណនីត្រូវបានលុប |
| Could not delete that account | មិនអាចលុបគណនីនោះបានទេ |

## 41. When a headcount has never been logged before

A headcount ("Students Enrolled", "Total Staff") is now carried forward across a
year boundary, not just within one year — so the only time the box is genuinely
empty is when nobody has ever logged that number. It says so instead of showing
nothing.

| English | ខ្មែរ |
|---|---|
| nothing logged before this week | គ្មានការកត់ត្រាមុនសប្តាហ៍នេះទេ |

_Sits in the small grey line under the metric's name, where "carried from week
50" normally sits. Lower-case on purpose: it is the tail of a sentence, not its
own heading._

## 42. Email, one profile per person, and merging a duplicate

Creating a profile now asks for an email, and a second sign-up with the
same one is refused — that's the new duplicate check, in place of name
(two people can share a name; nobody shares an inbox). Anyone whose
account predates this gets nudged from the notification bell until they
add one, and can from Profile. Admin also gets a "Merge duplicate
accounts" tool: pick which of two profiles to keep, and everything the
other logged that doesn't already overlap moves onto it before the
duplicate is deleted.

| English | ខ្មែរ |
|---|---|
| Add your email to your profile | បន្ថែមអុីមែលរបស់អ្នកទៅកាន់ប្រវត្តិរូបរបស់អ្នក |
| Add it | បន្ថែមវា |
| Merge duplicate accounts | បញ្ចូលគណនីស្ទួនចូលគ្នា |
| For one person who accidentally made two profiles. Pick which to keep — its history, plus whatever the other logged that doesn’t already overlap, moves onto it. The other account is then deleted. | សម្រាប់មនុស្សម្នាក់ដែលបានបង្កើតប្រវត្តិរូបពីរដោយចៃដន្យ។ ជ្រើសរើសមួយដើម្បីរក្សាទុក — ប្រវត្តិរបស់វា បូកនឹងអ្វីដែលមួយទៀតបានកត់ត្រា ដែលមិនទាន់ត្រួតគ្នា នឹងផ្លាស់ទីមកកាន់វា។ គណនីមួយទៀតនឹងត្រូវបានលុបបន្ទាប់មក។ |
| Keep | រក្សាទុក |
| Delete (merge from) | លុប (បញ្ចូលចេញពី) |
| Merge accounts | បញ្ចូលគណនីចូលគ្នា |
| Pick two different accounts. | សូមជ្រើសរើសគណនីពីរផ្សេងគ្នា។ |
| Merge {merge} into {keep}? {merge}’s history moves onto {keep} where it doesn’t already overlap, then {merge}’s account is permanently deleted. This can’t be undone. | បញ្ចូល {merge} ចូលទៅ {keep} មែនទេ? ប្រវត្តិរបស់ {merge} នឹងផ្លាស់ទីទៅ {keep} កន្លែងដែលមិនទាន់ត្រួតគ្នា បន្ទាប់មកគណនីរបស់ {merge} នឹងត្រូវបានលុបជាអចិន្ត្រៃយ៍។ សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។ |
| Accounts merged | គណនីត្រូវបានបញ្ចូលចូលគ្នា |
| Could not merge those accounts | មិនអាចបញ្ចូលគណនីទាំងនោះចូលគ្នាបានទេ |

## 43. Weekly Goals→KPI link, a Health label, and a Month view

A Weekly Goal can now be pointed at a live KPI number instead of a manual
percentage — the same picker the OKR key results already use, dropped into
each goal row. Health's "Against last week" section now says plainly that
it's a personal, private view (Base Health further down is the shared,
anonymous one). Base Health also gets a Month scope alongside Week/
Quarter/Year.

| English | ខ្មែរ |
|---|---|
| Not linked to a KPI | មិនបានភ្ជាប់ទៅនឹង KPI ទេ |
| Your personal health check-in — nobody else sees this breakdown. | ការរាយការណ៍សុខភាពផ្ទាល់ខ្លួនរបស់អ្នក — គ្មាននរណាម្នាក់ផ្សេងទៀតឃើញការបំបែកនេះឡើយ។ |
| Month | ខែ |

## 44. Weekly check-in: a clear confirmation on submit

Submitting used to just show the generic toast "Saved" for two seconds,
easy to miss since the form also closes and the base average refreshes at
the same moment. Health now also shows a banner naming the week, once,
right where the check-in card sits.

| English | ខ្មែរ |
|---|---|
| Week {wk}’s check-in is saved. | ការឆែកអង់សប្តាហ៍ {wk} របស់អ្នកត្រូវបានរក្សាទុករួចហើយ។ |

## 45. OKRs get their own page; admin can broadcast to everyone

OKRs used to be an inline accordion on My Database, same shape as My
Ministry before it got its own page — now it does too: a tappable card
that opens a full screen for your department's objectives. Separately,
an admin can now write a message and send it straight to everyone's
notification bell — no accept or decline, just an FYI.

| English | ខ្មែរ |
|---|---|
| Send an announcement | ផ្ញើសេចក្តីប្រកាស |
| Goes straight to everyone’s notification bell. | ទៅដល់ប្រអប់ជូនដំណឹងរបស់អ្នកគ្រប់គ្នាភ្លាមៗ។ |
| What do you want everyone to know? | តើអ្នកចង់ឱ្យអ្នកគ្រប់គ្នាដឹងអ្វី? |
| Send to everyone | ផ្ញើទៅអ្នកគ្រប់គ្នា |
| Sending… | កំពុងផ្ញើ… |
| Sent to everyone | បានផ្ញើទៅអ្នកគ្រប់គ្នា |
| Write something first. | សូមសរសេរអ្វីមួយសិន។ |
| Announcement | សេចក្តីប្រកាស |

## 46. Not every ministry tracks the same things

My Ministry now has an "Edit what we track" panel — turn off a baseline
metric that doesn't apply, or add one of your own (a count, a score out
of 10, or a percentage). Admin gets the same editor for any ministry,
from a new "Ministry KPIs" picker on the Admin page. Numbers typed
against a custom metric go through the exact same pipeline as any other
— they show up on the GP Dashboard the moment they're saved.

| English | ខ្មែរ |
|---|---|
| Edit what we track | កែសម្រួលអ្វីដែលយើងតាមដាន |
| Turn metrics on or off, or add your own | បើក ឬបិទសូចនាករ ឬបន្ថែមផ្ទាល់ខ្លួនរបស់អ្នក |
| Turn off what this ministry doesn’t track, or add something new below. | បិទអ្វីដែលកិច្ចការបម្រើនេះមិនបានតាមដាន ឬបន្ថែមអ្វីថ្មីខាងក្រោម។ |
| Hide | លាក់ |
| custom | ផ្ទាល់ខ្លួន |
| Hidden | បានលាក់ |
| Show | បង្ហាញ |
| Add a metric | បន្ថែមសូចនាករ |
| What do you want to track? | តើអ្នកចង់តាមដានអ្វី? |
| Type | ប្រភេទ |
| Count (adds up) | រាប់ (បូកសរុប) |
| Score out of 10 | ពិន្ទុពី 10 |
| Percentage | ភាគរយ |
| Add | បន្ថែម |
| Give it a name first. | សូមដាក់ឈ្មោះឱ្យវាសិន។ |
| Already tracking that. | កំពុងតាមដានវារួចហើយ។ |
| Ministry KPIs | សូចនាករកិច្ចការបម្រើ |
| Pick a ministry to edit what it tracks. | ជ្រើសរើសកិច្ចការបម្រើមួយ ដើម្បីកែសម្រួលអ្វីដែលវាតាមដាន។ |
| No ministries under this department. | គ្មានកិច្ចការបម្រើនៅក្រោមផ្នែកនេះទេ។ |

## 47. Admin sees every department's OKRs from the OKR page

Below your own department's objectives (still the only ones you can edit
here), an admin now gets every other department's OKRs too — grouped by
department and campus, collapsed by default so the page still opens on
what it's actually for: your own.

| English | ខ្មែរ |
|---|---|
| Every department’s OKRs | OKR របស់គ្រប់ផ្នែកទាំងអស់ |
| No objectives set anywhere yet this quarter. | គ្មានគោលដៅត្រូវបានកំណត់នៅកន្លែងណាមួយសម្រាប់ត្រីមាសនេះនៅឡើយទេ។ |
| 1 objective | គោលដៅ 1 |
| {n} objectives | គោលដៅ {n} |

## 48. My Ministry: a picker to jump to any ministry on the campus

Below your own numbers (and, if you oversee a department, the ministries
under it), everyone gets a "YWAM {campus} Ministries" department/ministry
picker. An admin can pick anything on the campus; everyone else's picker
resolves to just the one ministry they already work in — there for
consistency, but nothing else to pick. Picking a ministry already shown
elsewhere on the page (your own, or one you oversee) points back up rather
than showing it twice.

| English | ខ្មែរ |
|---|---|
| YWAM {campus} Ministries | កិច្ចការបម្រើ YWAM {campus} |
| Jump to any ministry’s numbers. | រំលងទៅមើលចំនួនរបស់កិច្ចការបម្រើណាមួយ។ |
| That’s your own ministry — see above. | នេះជាកិច្ចការបម្រើផ្ទាល់ខ្លួនរបស់អ្នក — សូមមើលខាងលើ។ |
| You oversee this — see “Ministries You Oversee” above. | អ្នកទទួលបន្ទុកមើលការខុសត្រូវលើវា — សូមមើល “កិច្ចការបម្រើដែលអ្នកមើលការខុសត្រូវ” ខាងលើ។ |

## 49. Personal Base Leadership figures move to weekly; headcount gets its own section

A department overseer's personal figures (one-on-ones, partner connections,
churches spoken at, and the rest of the BL_COMMON list) are now entered once
for the week, like the health check-in, instead of daily — there's no more
"Today" box for them. Total Staff and Staff Debt, which feed the base's
combined headcount, move into their own "Department Headcount" section
below, since they're about the department rather than the person.

| English | ខ្មែរ |
|---|---|
| One number per week — headcounts and scores carry forward until changed; the rest is logged fresh each week. | លេខមួយក្នុងមួយសប្តាហ៍ — ចំនួនបុគ្គលិក និងពិន្ទុនឹងបន្តពីលើកមុនរហូតដល់មានការផ្លាស់ប្តូរ ចំណែកឯផ្សេងទៀតត្រូវបញ្ចូលថ្មីរាល់សប្តាហ៍។ |
| Department Headcount | ចំនួនបុគ្គលិកប្រចាំផ្នែក |
| Feeds the base’s total headcount — carries forward from last time until changed. | ចំណែកចូលទៅក្នុងចំនួនបុគ្គលិកសរុបរបស់មូលដ្ឋាន — បន្តពីលើកមុនរហូតដល់មានការផ្លាស់ប្តូរ។ |

## 50. Monthly and quarterly cadence for a count metric

An admin can set any count metric (from "Edit what we track") to Monthly or
Quarterly instead of the default Weekly. A monthly/quarterly metric drops out
of the daily "Today" list entirely and gets its own "This month"/"This
quarter" section: one number for the whole period, entered whenever, not
built up from daily or weekly entries.

| English | ខ្មែរ |
|---|---|
| Weekly | រៀងរាល់សប្តាហ៍ |
| Monthly | រៀងរាល់ខែ |
| Quarterly | រៀងរាល់ត្រីមាស |
| This month | ខែនេះ |
| This quarter | ត្រីមាសនេះ |
| Save Month | រក្សាទុកទិន្នន័យប្រចាំខែ |
| Save Quarter | រក្សាទុកទិន្នន័យប្រចាំត្រីមាស |
| logged | បានកត់ត្រា |
| nothing logged yet | មិនទាន់មានការកត់ត្រានៅឡើយទេ |
| {n} for {month} | {n} សម្រាប់ {month} |
| {n} for Q{q} | {n} សម្រាប់ត្រីមាសទី {q} |
| Logged once for {month}, not built up from weekly entries. | កត់ត្រាតែម្តងសម្រាប់ {month} មិនមែនបូកបញ្ចូលពីការកត់ត្រាប្រចាំសប្តាហ៍ទេ។ |
| Logged once for Q{q}, not built up from weekly entries. | កត់ត្រាតែម្តងសម្រាប់ត្រីមាសទី {q} មិនមែនបូកបញ្ចូលពីការកត់ត្រាប្រចាំសប្តាហ៍ទេ។ |

## 51. A metric's row shows which OKR(s) it feeds

An OKR's key result can already link to a live KPI number (kr.metricKey);
this is the reverse — on the metric's own input row on My Ministry, a small
note now shows which objective(s), if any, that number feeds into.

| English | ខ្មែរ |
|---|---|
| feeds “{objective}” | ចូលរួមចំណែកដល់ “{objective}” |
| feeds {n} objectives | ចូលរួមចំណែកដល់គោលដៅចំនួន {n} |

## 52. Personality types (a new section of the app)

Every staff member can take a 40-statement questionnaire and get a four-letter
personality type, with a character drawn for their type and whether they are male
or female. The questions, type names, descriptions and tips were all written for
this app — none of it is copied from 16Personalities or the official MBTI® test —
and every word below was translated by Claude and has NOT been checked.

**Please read the questions first.** A personality question that means something
slightly different in Khmer gives people the wrong type, so the 40 statements
matter more than anything else on this list. The "Strongly agree … strongly
disagree" words and "Agree / Disagree" under the circles come next.

_"Extraverted / Introverted" are translated as ចេញក្រៅ / ក្នុងខ្លួន, and "Judging /
Perceiving" as មានផែនការ / បត់បែន (planned / flexible) — plainer than the textbook
terms. If a better standard Khmer term is in common use, prefer it._

### The 40 statements

| English | ខ្មែរ |
|---|---|
| I get energy from being around lots of people. | ខ្ញុំមានកម្លាំងពេលនៅជាមួយមនុស្សច្រើន។ |
| I trust what I have seen and done more than new ideas. | ខ្ញុំទុកចិត្តអ្វីដែលខ្ញុំបានឃើញ និងបានធ្វើ ច្រើនជាងគំនិតថ្មីៗ។ |
| When I decide, logic matters more to me than feelings. | ពេលខ្ញុំសម្រេចចិត្ត ហេតុផលសំខាន់សម្រាប់ខ្ញុំជាងអារម្មណ៍។ |
| I like to plan my week in advance. | ខ្ញុំចូលចិត្តរៀបផែនការសប្តាហ៍របស់ខ្ញុំជាមុន។ |
| After a busy day with people, I need quiet time alone to recharge. | ក្រោយថ្ងៃរវល់ជាមួយមនុស្ស ខ្ញុំត្រូវការពេលស្ងាត់ម្នាក់ឯងដើម្បីមានកម្លាំងឡើងវិញ។ |
| I often imagine how things could be in the future. | ខ្ញុំច្រើនស្រមៃថាអ្វីៗអាចនឹងទៅជាយ៉ាងណានៅថ្ងៃអនាគត។ |
| I think about how a decision will affect people's feelings. | ខ្ញុំគិតថាការសម្រេចចិត្តមួយនឹងប៉ះពាល់ដល់អារម្មណ៍មនុស្សយ៉ាងណា។ |
| I prefer to keep my options open rather than decide early. | ខ្ញុំចូលចិត្តទុកជម្រើសឱ្យនៅបើក ជាជាងសម្រេចចិត្តឆាប់ពេក។ |
| I usually think best by talking things through out loud. | ជាធម្មតាខ្ញុំគិតបានល្អបំផុត ដោយនិយាយរឿងនោះចេញមកឮៗ។ |
| I like clear, practical instructions. | ខ្ញុំចូលចិត្តការណែនាំច្បាស់លាស់ និងជាក់ស្តែង។ |
| I can give honest criticism even when it is uncomfortable. | ខ្ញុំអាចរិះគន់ដោយស្មោះត្រង់ សូម្បីតែពេលវាមិនស្រួល។ |
| I feel uneasy when plans change at the last minute. | ខ្ញុំមិនស្រួលចិត្តពេលផែនការផ្លាស់ប្តូរនៅនាទីចុងក្រោយ។ |
| I prefer to think carefully before I speak in a group. | ខ្ញុំចូលចិត្តគិតឱ្យបានល្អិតល្អន់ មុនពេលនិយាយក្នុងក្រុម។ |
| I enjoy talking about ideas and possibilities, even if they are not practical yet. | ខ្ញុំចូលចិត្តនិយាយពីគំនិត និងលទ្ធភាព ទោះបីវាមិនទាន់ជាក់ស្តែងក៏ដោយ។ |
| Keeping peace in the team is very important to me. | ការរក្សាសន្តិភាពក្នុងក្រុម គឺសំខាន់ណាស់សម្រាប់ខ្ញុំ។ |
| I often do my best work close to a deadline. | ខ្ញុំច្រើនធ្វើការបានល្អបំផុត ពេលជិតដល់ពេលកំណត់។ |
| I enjoy meeting new people and starting conversations. | ខ្ញុំចូលចិត្តជួបមនុស្សថ្មី និងចាប់ផ្តើមការសន្ទនា។ |
| I notice details that other people miss. | ខ្ញុំកត់សម្គាល់ព័ត៌មានលម្អិតដែលអ្នកដទៃមើលរំលង។ |
| Being fair and consistent matters more to me than making exceptions. | ភាពយុត្តិធម៌ និងស្មើៗគ្នា សំខាន់សម្រាប់ខ្ញុំជាងការធ្វើករណីលើកលែង។ |
| I like to finish one task before starting another. | ខ្ញុំចូលចិត្តបញ្ចប់ការងារមួយ មុនចាប់ផ្តើមការងារមួយទៀត។ |
| I would rather have a few deep friendships than many casual ones. | ខ្ញុំចូលចិត្តមានមិត្តភាពជ្រៅៗតិចតួច ជាជាងមិត្តធម្មតាច្រើន។ |
| I see patterns and connections that others don't see. | ខ្ញុំមើលឃើញលំនាំ និងទំនាក់ទំនងដែលអ្នកដទៃមើលមិនឃើញ។ |
| I easily feel what other people are feeling. | ខ្ញុំងាយដឹងពីអារម្មណ៍របស់អ្នកដទៃ។ |
| I am comfortable not knowing exactly what will happen tomorrow. | ខ្ញុំស្រួលចិត្ត ទោះមិនដឹងច្បាស់ថាថ្ងៃស្អែកនឹងមានអ្វីកើតឡើង។ |
| At a gathering, I talk with many different people. | នៅក្នុងការជួបជុំ ខ្ញុំនិយាយជាមួយមនុស្សផ្សេងៗគ្នាច្រើន។ |
| I would rather improve something that works than try something untested. | ខ្ញុំចូលចិត្តកែលម្អអ្វីដែលដំណើរការស្រាប់ ជាជាងសាកល្បងអ្វីដែលមិនទាន់បានសាក។ |
| I enjoy a good debate to find the best answer. | ខ្ញុំចូលចិត្តការជជែកដេញដោលល្អៗ ដើម្បីរកចម្លើយល្អបំផុត។ |
| My room or workspace is usually tidy and organized. | បន្ទប់ ឬកន្លែងធ្វើការរបស់ខ្ញុំ ជាធម្មតាស្អាត និងមានរបៀប។ |
| I often enjoy working on my own more than in a group. | ខ្ញុំច្រើនចូលចិត្តធ្វើការម្នាក់ឯង ជាងធ្វើក្នុងក្រុម។ |
| I get bored doing the same task the same way every time. | ខ្ញុំធុញទ្រាន់ពេលធ្វើការងារដដែល តាមរបៀបដដែលរាល់ដង។ |
| I find it hard to say no when someone asks me for help. | ខ្ញុំពិបាកបដិសេធ ពេលមាននរណាម្នាក់សុំឱ្យខ្ញុំជួយ។ |
| I enjoy being spontaneous. | ខ្ញុំចូលចិត្តធ្វើអ្វីៗដោយមិនបានគ្រោងទុក។ |
| Being alone for a long time leaves me restless. | ការនៅម្នាក់ឯងយូរ ធ្វើឱ្យខ្ញុំមិនស្ងប់។ |
| I remember facts and specific experiences well. | ខ្ញុំចាំការពិត និងបទពិសោធន៍ជាក់លាក់បានល្អ។ |
| In a conflict, I focus on the facts more than on people's emotions. | ពេលមានជម្លោះ ខ្ញុំផ្តោតលើការពិត ច្រើនជាងអារម្មណ៍របស់មនុស្ស។ |
| I like making lists and ticking things off. | ខ្ញុំចូលចិត្តធ្វើបញ្ជី ហើយគូសចេញនូវអ្វីដែលបានធ្វើរួច។ |
| People sometimes have to ask me what I am thinking. | ពេលខ្លះ មនុស្សត្រូវសួរខ្ញុំថាខ្ញុំកំពុងគិតអ្វី។ |
| I often read between the lines to find the deeper meaning. | ខ្ញុំច្រើនអានរវាងបន្ទាត់ ដើម្បីរកអត្ថន័យដែលជ្រៅជាង។ |
| I make decisions based on my values and what feels right. | ខ្ញុំសម្រេចចិត្តផ្អែកលើតម្លៃរបស់ខ្ញុំ និងអ្វីដែលមានអារម្មណ៍ថាត្រឹមត្រូវ។ |
| Rules and routines can feel limiting to me. | ច្បាប់ និងទម្លាប់ដដែលៗ អាចធ្វើឱ្យខ្ញុំមានអារម្មណ៍ថាត្រូវបានកំណត់ព្រំដែន។ |

### Screens, buttons and labels

| English | ខ្មែរ |
|---|---|
| Personality | បុគ្គលិកលក្ខណៈ |
| Discover your personality type | ស្វែងរកប្រភេទបុគ្គលិកលក្ខណៈរបស់អ្នក |
| 40 quick statements · about 5 minutes | សេចក្តីថ្លែងខ្លីៗ ៤០ · ប្រហែល ៥ នាទី |
| How to work well with {name} | របៀបធ្វើការល្អជាមួយ {name} |
| Personality types could not load. Pull down to refresh. | មិនអាចផ្ទុកប្រភេទបុគ្គលិកលក្ខណៈបានទេ។ ទាញចុះក្រោមដើម្បីផ្ទុកឡើងវិញ។ |
| Personality type | ប្រភេទបុគ្គលិកលក្ខណៈ |
| Forty short statements. Answer how you really are — not how you wish you were, or how your job needs you to be. | សេចក្តីថ្លែងខ្លីៗសែសិប។ ឆ្លើយតាមអ្វីដែលអ្នកពិតជាជា — មិនមែនអ្វីដែលអ្នកចង់ក្លាយជា ឬអ្វីដែលការងារត្រូវការឱ្យអ្នកជានោះទេ។ |
| There are no right answers, and no type is better than another. | គ្មានចម្លើយត្រូវទេ ហើយគ្មានប្រភេទណាល្អជាងប្រភេទណាទេ។ |
| Your character | តួអង្គរបស់អ្នក |
| Female | ស្រី |
| Male | ប្រុស |
| Carry on — {n} of 40 answered | បន្ត — បានឆ្លើយ {n} ក្នុងចំណោម ៤០ |
| Start | ចាប់ផ្តើម |
| Choose one to start. | ជ្រើសរើសមួយដើម្បីចាប់ផ្តើម។ |
| I already know my type | ខ្ញុំដឹងប្រភេទរបស់ខ្ញុំរួចហើយ |
| Choose your type | ជ្រើសរើសប្រភេទរបស់អ្នក |
| Already taken a test like this before? Pick the four letters you got. | ធ្លាប់ធ្វើតេស្តបែបនេះពីមុនមែនទេ? ជ្រើសរើសអក្សរបួនដែលអ្នកទទួលបាន។ |
| For your character — choose one first. | សម្រាប់តួអង្គរបស់អ្នក — ជ្រើសរើសមួយជាមុនសិន។ |
| Agree | យល់ស្រប |
| Disagree | មិនយល់ស្រប |
| See my type | មើលប្រភេទរបស់ខ្ញុំ |
| Strongly disagree | មិនយល់ស្របខ្លាំង |
| Slightly disagree | មិនយល់ស្របបន្តិច |
| Neutral | អព្យាក្រឹត |
| Slightly agree | យល់ស្របបន្តិច |
| Strongly agree | យល់ស្របខ្លាំង |
| Uses the same four letters as Myers–Briggs®. This is YWAM GP’s own short questionnaire, not the official MBTI® assessment. | ប្រើអក្សរបួនដូចគ្នានឹង Myers–Briggs®។ នេះជាកម្រងសំណួរខ្លីរបស់ YWAM GP ផ្ទាល់ មិនមែនការវាយតម្លៃ MBTI® ផ្លូវការទេ។ |
| A type describes what comes naturally to you — not what you are able to do. | ប្រភេទមួយពិពណ៌នាអ្វីដែលកើតឡើងដោយធម្មជាតិចំពោះអ្នក — មិនមែនអ្វីដែលអ្នកអាចធ្វើបាននោះទេ។ |
| No type chosen yet. | មិនទាន់បានជ្រើសរើសប្រភេទនៅឡើយ។ |
| {name}’s type | ប្រភេទរបស់ {name} |
| Strengths | ចំណុចខ្លាំង |
| Watch out for | ត្រូវប្រយ័ត្ន |
| For you, right now | សម្រាប់អ្នក នៅពេលនេះ |
| What season are you in? | តើអ្នកកំពុងនៅក្នុងរដូវកាលណា? |
| only you see this | មានតែអ្នកទេដែលឃើញ |
| How others can work well with you | របៀបដែលអ្នកដទៃអាចធ្វើការល្អជាមួយអ្នក |
| Working with {name} | ការធ្វើការជាមួយ {name} |
| Show my type to the team | បង្ហាញប្រភេទរបស់ខ្ញុំដល់ក្រុម |
| Your season always stays private. | រដូវកាលរបស់អ្នកតែងតែរក្សាជាឯកជន។ |
| Retake the test | ធ្វើតេស្តម្តងទៀត |
| Choose a different type | ជ្រើសរើសប្រភេទផ្សេង |
| Could not save — check your connection and try again. | មិនអាចរក្សាទុកបានទេ — សូមពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្តងទៀត។ |
| Answer every statement first. | សូមឆ្លើយសេចក្តីថ្លែងទាំងអស់ជាមុនសិន។ |
| Male or female | ប្រុស ឬស្រី |
| Used for your personality character. | ប្រើសម្រាប់តួអង្គបុគ្គលិកលក្ខណៈរបស់អ្នក។ |

### The sixteen type names, the four groups and the four pairs

_A type name is translated as one phrase ("The Guide" → អ្នកណែនាំ) — Khmer has no "the"._

| English | ខ្មែរ |
|---|---|
| The Strategist | អ្នកយុទ្ធសាស្ត្រ |
| The Thinker | អ្នកគិតពិចារណា |
| The Director | អ្នកដឹកនាំ |
| The Innovator | អ្នកច្នៃប្រឌិត |
| The Guide | អ្នកណែនាំ |
| The Dreamer | អ្នកស្រមៃ |
| The Encourager | អ្នកលើកទឹកចិត្ត |
| The Spark | អ្នកបំផុសចិត្ត |
| The Steward | អ្នកមើលខុសត្រូវ |
| The Carer | អ្នកមើលថែ |
| The Organizer | អ្នករៀបចំ |
| The Host | ម្ចាស់ផ្ទះ |
| The Fixer | អ្នកជួសជុល |
| The Artist | សិល្បករ |
| The Trailblazer | អ្នកត្រួសត្រាយ |
| The Energizer | អ្នកផ្តល់ថាមពល |
| The students need you. So does your own soul — keep your own time with God. | សិស្សត្រូវការអ្នក។ ព្រលឹងរបស់អ្នកក៏ដូច្នោះដែរ — រក្សាពេលផ្ទាល់ខ្លួនរបស់អ្នកជាមួយព្រះ។ |
| Minds | ក្រុមគំនិត |
| Hearts | ក្រុមចិត្ត |
| Anchors | ក្រុមយុថ្កា |
| Movers | ក្រុមសកម្ម |
| Energy | ថាមពល |
| Extraverted | ចេញក្រៅ |
| Introverted | ក្នុងខ្លួន |
| Information | ព័ត៌មាន |
| Sensing | ជាក់ស្តែង |
| Intuitive | វិចារណញាណ |
| Decisions | ការសម្រេចចិត្ត |
| Thinking | ហេតុផល |
| Feeling | អារម្មណ៍ |
| Structure | របៀបរស់នៅ |
| Judging | មានផែនការ |
| Perceiving | បត់បែន |

### Descriptions, strengths, watch-outs and tips

| English | ខ្មែរ |
|---|---|
| Big-picture thinkers who love ideas, systems and getting things right. | អ្នកគិតរូបភាពធំ ដែលស្រឡាញ់គំនិត ប្រព័ន្ធ និងការធ្វើអ្វីៗឱ្យបានត្រឹមត្រូវ។ |
| People-first idealists who see potential and care about meaning. | អ្នកដែលយកមនុស្សជាធំ មើលឃើញសក្តានុពល និងយកចិត្តទុកដាក់ចំពោះអត្ថន័យ។ |
| Steady, faithful people who hold a team together with care and order. | មនុស្សនឹងនរ និងស្មោះត្រង់ ដែលរក្សាក្រុមឱ្យនៅជាមួយគ្នា ដោយការយកចិត្តទុកដាក់ និងសណ្តាប់ធ្នាប់។ |
| Practical, present people who jump in and make things happen. | មនុស្សជាក់ស្តែង រស់នៅក្នុងពេលបច្ចុប្បន្ន ដែលចូលធ្វើភ្លាម ហើយធ្វើឱ្យកិច្ចការកើតឡើង។ |
| Sees the long road and plans the route. | មើលឃើញផ្លូវវែងឆ្ងាយ ហើយរៀបផែនការផ្លូវដើរ។ |
| Strategists think in years, not days. They see where things are heading, notice what will not work long before anyone else does, and quietly build a plan to get somewhere better. They are independent, driven and hard to rattle, and they would much rather do a few things excellently than many things halfway. | អ្នកយុទ្ធសាស្ត្រគិតជាឆ្នាំ មិនមែនជាថ្ងៃទេ។ ពួកគេមើលឃើញថាអ្វីៗកំពុងឆ្ពោះទៅណា ដឹងមុនគេថាអ្វីនឹងមិនដំណើរការ ហើយស្ងាត់ៗរៀបផែនការដើម្បីទៅដល់កន្លែងដែលល្អជាង។ ពួកគេឯករាជ្យ មានការតាំងចិត្ត និងមិនងាយរំខាន ហើយពួកគេចូលចិត្តធ្វើរឿងតិចតួចឱ្យបានល្អឥតខ្ចោះ ជាជាងធ្វើរឿងច្រើនពាក់កណ្តាលទី។ |
| Sees the big picture and plans ahead | មើលឃើញរូបភាពធំ ហើយរៀបផែនការជាមុន |
| Honest and clear about what needs to change | ស្មោះត្រង់ និងច្បាស់លាស់អំពីអ្វីដែលត្រូវផ្លាស់ប្តូរ |
| Keeps high standards and follows through | រក្សាស្តង់ដារខ្ពស់ ហើយធ្វើរហូតដល់ចប់ |
| Can seem cold or critical when focused | អាចមើលទៅត្រជាក់ ឬរិះគន់ នៅពេលកំពុងផ្តោតអារម្មណ៍ |
| May forget to explain the plan to everyone else | អាចភ្លេចពន្យល់ផែនការដល់អ្នកដទៃ |
| Can get impatient with people who move slowly | អាចអន្ទះសារជាមួយមនុស្សដែលធ្វើអ្វីយឺត |
| Give them the goal and the room to work out the route. | ប្រាប់ពួកគេពីគោលដៅ ហើយទុកឱកាសឱ្យពួកគេរកផ្លូវដោយខ្លួនឯង។ |
| Bring them a problem early — they would rather plan than rescue. | ប្រាប់ពួកគេពីបញ្ហាឱ្យបានឆាប់ — ពួកគេចូលចិត្តរៀបផែនការ ជាជាងដោះស្រាយពេលយឺតពេក។ |
| Asks why until the answer holds together. | សួរថាហេតុអ្វី រហូតដល់ចម្លើយសមហេតុផល។ |
| Thinkers want to understand how things really work. They question assumptions, spot the flaw in an argument, and love a problem nobody has solved yet. Quiet and curious, they often have their best ideas alone, and they are happiest when they have time to think something all the way through. | អ្នកគិតពិចារណាចង់យល់ថាអ្វីៗដំណើរការយ៉ាងដូចម្តេចពិតប្រាកដ។ ពួកគេសួរសំណួរលើការសន្មត់ រកឃើញកំហុសក្នុងអំណះអំណាង ហើយស្រឡាញ់បញ្ហាដែលគ្មាននរណាដោះស្រាយបាន។ ស្ងាត់ និងចង់ដឹងចង់ឃើញ ពួកគេច្រើនតែមានគំនិតល្អបំផុតពេលនៅម្នាក់ឯង ហើយសប្បាយចិត្តបំផុតពេលមានពេលគិតរឿងមួយឱ្យដល់ទីបញ្ចប់។ |
| Solves hard problems in fresh ways | ដោះស្រាយបញ្ហាពិបាកតាមរបៀបថ្មី |
| Fair-minded and open to any good idea | យុត្តិធម៌ និងបើកចិត្តទទួលគំនិតល្អណាមួយ |
| Calm and objective under pressure | ស្ងប់ស្ងាត់ និងមិនលម្អៀង នៅពេលមានសម្ពាធ |
| Can get lost in ideas and lose track of deadlines | អាចវង្វេងក្នុងគំនិត ហើយភ្លេចពេលកំណត់ |
| May leave feelings unspoken or unnoticed | អាចមិននិយាយ ឬមិនកត់សម្គាល់អារម្មណ៍ |
| Can find routine tasks draining | អាចហត់នឿយជាមួយការងារដដែលៗ |
| Ask for their thinking, not just their agreement. | សួររកគំនិតរបស់ពួកគេ មិនមែនគ្រាន់តែការយល់ព្រមទេ។ |
| Help them turn a good idea into a next step with a date on it. | ជួយពួកគេប្តូរគំនិតល្អ ទៅជាជំហានបន្ទាប់ដែលមានកាលបរិច្ឆេទ។ |
| Turns a vision into a plan and a plan into action. | ប្តូរចក្ខុវិស័យទៅជាផែនការ ហើយផែនការទៅជាសកម្មភាព។ |
| Directors are natural leaders who see what could be done and organize people to do it. They are decisive, confident and energized by a challenge. They make hard calls, set clear goals and push the team forward, and they are at their best when there is something big to build. | អ្នកដឹកនាំជាអ្នកដឹកនាំពីធម្មជាតិ ដែលមើលឃើញអ្វីដែលអាចធ្វើបាន ហើយរៀបចំមនុស្សឱ្យធ្វើវា។ ពួកគេសម្រេចចិត្តបានរហ័ស មានទំនុកចិត្ត ហើយមានកម្លាំងពេលជួបបញ្ហាប្រឈម។ ពួកគេសម្រេចរឿងពិបាក កំណត់គោលដៅច្បាស់ ហើយជំរុញក្រុមទៅមុខ ហើយពួកគេល្អបំផុតពេលមានអ្វីធំៗត្រូវកសាង។ |
| Decisive and clear in a crisis | សម្រេចចិត្តបាន និងច្បាស់លាស់ក្នុងគ្រាលំបាក |
| Organizes people and resources well | រៀបចំមនុស្ស និងធនធានបានល្អ |
| Brings energy and ambition to a team | នាំថាមពល និងមហិច្ឆតាមកក្រុម |
| Can push too hard and leave people behind | អាចជំរុញខ្លាំងពេក ហើយទុកមនុស្សនៅពីក្រោយ |
| May decide before everyone has been heard | អាចសម្រេចចិត្ត មុនពេលស្តាប់គ្រប់គ្នា |
| Can come across as blunt or demanding | អាចមើលទៅនិយាយត្រង់ពេក ឬទាមទារច្រើន |
| Be direct — they respect people who speak plainly. | និយាយត្រង់ៗ — ពួកគេគោរពមនុស្សដែលនិយាយច្បាស់។ |
| Tell them how the team is feeling; they may not have noticed. | ប្រាប់ពួកគេថាក្រុមមានអារម្មណ៍យ៉ាងណា ព្រោះពួកគេប្រហែលមិនបានកត់សម្គាល់។ |
| Finds a new way through every old problem. | រកផ្លូវថ្មីឆ្លងកាត់បញ្ហាចាស់ៗ។ |
| Innovators love new ideas and the debate that sharpens them. Quick-witted and curious, they see possibilities everywhere and enjoy questioning the way things have always been done. They bring energy to a brainstorm and are brilliant at finding a way around a problem that has everyone else stuck. | អ្នកច្នៃប្រឌិតស្រឡាញ់គំនិតថ្មី និងការជជែកដែលធ្វើឱ្យគំនិតកាន់តែមុត។ ឆ្លាតរហ័ស និងចង់ដឹងចង់ឃើញ ពួកគេមើលឃើញលទ្ធភាពគ្រប់ទីកន្លែង ហើយចូលចិត្តសួររបៀបដែលគេធ្លាប់ធ្វើ។ ពួកគេនាំថាមពលមកការបញ្ចេញគំនិត ហើយពូកែរកផ្លូវជុំវិញបញ្ហាដែលធ្វើឱ្យអ្នកដទៃជាប់គាំង។ |
| Creative and quick at finding solutions | មានការច្នៃប្រឌិត និងរហ័សក្នុងការរកដំណោះស្រាយ |
| Brings energy and humour to the team | នាំថាមពល និងភាពកំប្លែងមកក្រុម |
| Adapts easily when things change | សម្របខ្លួនបានងាយពេលអ្វីៗផ្លាស់ប្តូរ |
| Starts many things and finishes fewer | ចាប់ផ្តើមរឿងច្រើន តែបញ្ចប់បានតិច |
| Can argue for fun and upset people without meaning to | អាចជជែកដេញដោលលេង ហើយធ្វើឱ្យគេខកចិត្តដោយមិនចេតនា |
| May find details and routine boring | អាចធុញទ្រាន់នឹងព័ត៌មានលម្អិត និងការងារដដែលៗ |
| Give them a real problem to crack, not just a task list. | ឱ្យពួកគេនូវបញ្ហាពិតប្រាកដដើម្បីដោះស្រាយ មិនមែនគ្រាន់តែបញ្ជីការងារទេ។ |
| Pair them with someone who loves to finish things. | ដាក់ពួកគេជាមួយអ្នកដែលចូលចិត្តបញ្ចប់ការងារ។ |
| Quietly sees who people could become. | ស្ងាត់ៗមើលឃើញថាមនុស្សអាចក្លាយជាអ្វី។ |
| Guides combine deep care for people with a clear sense of purpose. They notice what others are feeling, often before it is said, and they have a gift for helping people grow. Quiet but determined, they are driven by values and meaning, and they want their work to make a real difference in people's lives. | អ្នកណែនាំរួមបញ្ចូលការយកចិត្តទុកដាក់យ៉ាងជ្រៅចំពោះមនុស្ស ជាមួយនឹងគោលបំណងច្បាស់លាស់។ ពួកគេដឹងពីអារម្មណ៍អ្នកដទៃ ជារឿយៗមុនពេលគេនិយាយ ហើយមានអំណោយទានក្នុងការជួយមនុស្សឱ្យលូតលាស់។ ស្ងាត់ តែមានការតាំងចិត្ត ពួកគេត្រូវបានជំរុញដោយតម្លៃ និងអត្ថន័យ ហើយចង់ឱ្យការងាររបស់ពួកគេធ្វើឱ្យជីវិតមនុស្សប្រែប្រួលពិតប្រាកដ។ |
| Deep insight into people | យល់ពីមនុស្សយ៉ាងជ្រៅ |
| Committed to what is right and meaningful | ប្តេជ្ញាចំពោះអ្វីដែលត្រឹមត្រូវ និងមានអត្ថន័យ |
| Encourages others to grow | លើកទឹកចិត្តអ្នកដទៃឱ្យលូតលាស់ |
| Takes on other people's burdens and burns out | យកបន្ទុករបស់អ្នកដទៃមកលីខ្លួនឯង រហូតអស់កម្លាំង |
| Can be too hard on themselves | អាចតឹងរ៉ឹងពេកចំពោះខ្លួនឯង |
| May hold back concerns to keep the peace | អាចលាក់ការព្រួយបារម្ភ ដើម្បីរក្សាសន្តិភាព |
| Give them time to think before asking for an answer. | ឱ្យពួកគេមានពេលគិត មុននឹងសួររកចម្លើយ។ |
| Check in on how they are doing — they rarely say when they are tired. | សួរសុខទុក្ខពួកគេ — ពួកគេកម្រនិយាយពេលហត់នឿយណាស់។ |
| Lives by deep values and hopes for a better world. | រស់នៅតាមតម្លៃជ្រៅ ហើយសង្ឃឹមលើពិភពលោកដែលល្អជាង។ |
| Dreamers are gentle, sincere people with a strong inner sense of right and wrong. They care deeply about people and about living with integrity. Creative and imaginative, they see the good in others and hope for a better world, and they give their whole heart to work that matters to them. | អ្នកស្រមៃជាមនុស្សទន់ភ្លន់ និងស្មោះស្ម័គ្រ ដែលមានការយល់ដឹងខាងក្នុងយ៉ាងមាំអំពីត្រូវនិងខុស។ ពួកគេយកចិត្តទុកដាក់យ៉ាងជ្រៅចំពោះមនុស្ស និងការរស់នៅដោយសុចរិត។ មានការច្នៃប្រឌិត និងការស្រមៃ ពួកគេមើលឃើញភាពល្អក្នុងអ្នកដទៃ សង្ឃឹមលើពិភពលោកដែលល្អជាង ហើយថ្វាយចិត្តទាំងស្រុងចំពោះការងារដែលសំខាន់សម្រាប់ពួកគេ។ |
| Compassionate and genuinely kind | មានចិត្តអាណិតអាសូរ និងចិត្តល្អពិតប្រាកដ |
| Creative and full of imagination | មានការច្នៃប្រឌិត និងពោរពេញដោយការស្រមៃ |
| Loyal to people and to their values | ស្មោះត្រង់ចំពោះមនុស្ស និងតម្លៃរបស់ខ្លួន |
| Takes criticism very personally | យកការរិះគន់មកគិតជារឿងផ្ទាល់ខ្លួនខ្លាំង |
| Can struggle with practical details and deadlines | អាចពិបាកជាមួយព័ត៌មានលម្អិតជាក់ស្តែង និងពេលកំណត់ |
| May withdraw instead of addressing conflict | អាចដកខ្លួនចេញ ជំនួសឱ្យការដោះស្រាយជម្លោះ |
| Show them why the work matters, not just what to do. | បង្ហាញពួកគេថាហេតុអ្វីការងារនេះសំខាន់ មិនមែនត្រឹមតែត្រូវធ្វើអ្វីទេ។ |
| Give feedback gently and in private. | ផ្តល់មតិយោបល់ដោយទន់ភ្លន់ និងដោយឡែក។ |
| Draws people together and calls out their best. | ប្រមូលមនុស្សឱ្យនៅជាមួយគ្នា ហើយទាញយកចំណុចល្អបំផុតរបស់ពួកគេ។ |
| Encouragers are warm, inspiring people who bring out the best in those around them. They notice what each person needs, speak life into them, and naturally gather people around a shared purpose. They are at home leading, teaching and mentoring, and a team feels more united when they are in it. | អ្នកលើកទឹកចិត្តជាមនុស្សកក់ក្តៅ និងបំផុសគំនិត ដែលទាញយកចំណុចល្អបំផុតរបស់អ្នកនៅជុំវិញ។ ពួកគេដឹងថាម្នាក់ៗត្រូវការអ្វី និយាយពាក្យផ្តល់ជីវិតដល់ពួកគេ ហើយប្រមូលមនុស្សជុំវិញគោលបំណងរួមដោយធម្មជាតិ។ ពួកគេស្ទាត់ក្នុងការដឹកនាំ បង្រៀន និងជាអ្នកណែនាំ ហើយក្រុមមានការរួបរួមជាងមុនពេលមានពួកគេ។ |
| Builds unity and team spirit | កសាងការរួបរួម និងស្មារតីក្រុម |
| Speaks encouragement and vision | និយាយពាក្យលើកទឹកចិត្ត និងចក្ខុវិស័យ |
| Reads people and situations well | យល់ពីមនុស្ស និងស្ថានភាពបានល្អ |
| Can overcommit to helping everyone | អាចសន្យាជួយគ្រប់គ្នាច្រើនពេក |
| Takes it hard when people are unhappy with them | ពិបាកចិត្តខ្លាំង ពេលមាននរណាម្នាក់មិនពេញចិត្តនឹងខ្លួន |
| May neglect their own needs | អាចធ្វេសប្រហែសតម្រូវការរបស់ខ្លួនឯង |
| Thank them — encouragement fuels them too. | អរគុណពួកគេ — ការលើកទឹកចិត្តក៏ផ្តល់កម្លាំងដល់ពួកគេដែរ។ |
| Help them say no to the extra thing. | ជួយពួកគេឱ្យហ៊ានបដិសេធរឿងបន្ថែម។ |
| Brings joy, ideas and possibility into the room. | នាំសេចក្តីអំណរ គំនិត និងលទ្ធភាពចូលមកក្នុងបន្ទប់។ |
| Sparks are enthusiastic, creative people who light up a room. They love people, new ideas and new experiences, and they see possibility everywhere. They connect easily with almost anyone and bring warmth and hope to a team, especially when something new is starting. | អ្នកបំផុសចិត្តជាមនុស្សមានភាពរីករាយ និងការច្នៃប្រឌិត ដែលធ្វើឱ្យបន្ទប់ភ្លឺស្វាង។ ពួកគេស្រឡាញ់មនុស្ស គំនិតថ្មី និងបទពិសោធន៍ថ្មី ហើយមើលឃើញលទ្ធភាពគ្រប់ទីកន្លែង។ ពួកគេភ្ជាប់ទំនាក់ទំនងបានងាយជាមួយស្ទើរតែគ្រប់គ្នា ហើយនាំភាពកក់ក្តៅ និងក្តីសង្ឃឹមមកក្រុម ជាពិសេសពេលមានអ្វីថ្មីកំពុងចាប់ផ្តើម។ |
| Enthusiastic and full of ideas | មានភាពរីករាយ និងពោរពេញដោយគំនិត |
| Connects easily with all kinds of people | ភ្ជាប់ទំនាក់ទំនងបានងាយជាមួយមនុស្សគ្រប់ប្រភេទ |
| Brings hope and energy to a team | នាំក្តីសង្ឃឹម និងថាមពលមកក្រុម |
| Gets distracted by the next exciting thing | ងាយរំខានដោយរឿងគួរឱ្យរំភើបបន្ទាប់ |
| Can find routine and follow-through hard | អាចពិបាកជាមួយការងារដដែលៗ និងការធ្វើរហូតដល់ចប់ |
| May overpromise and feel overwhelmed | អាចសន្យាច្រើនពេក ហើយមានអារម្មណ៍ថាធ្ងន់ពេក |
| Let them start things and bring others in. | ឱ្យពួកគេចាប់ផ្តើមរឿងថ្មី ហើយនាំអ្នកដទៃចូលរួម។ |
| Agree on one or two things they will finish this week. | ព្រមព្រៀងគ្នាលើរឿងមួយ ឬពីរដែលពួកគេនឹងបញ្ចប់នៅសប្តាហ៍នេះ។ |
| Faithful with the details, dependable to the end. | ស្មោះត្រង់ក្នុងរឿងលម្អិត និងអាចទុកចិត្តបានរហូតដល់ចប់។ |
| Stewards are responsible, careful people who do what they say they will do. They respect order, keep good records and make sure things are done properly. Practical and loyal, they are the ones a team relies on to keep the basics running well — quietly, faithfully and without needing to be thanked. | អ្នកមើលខុសត្រូវជាមនុស្សមានទំនួលខុសត្រូវ និងប្រុងប្រយ័ត្ន ដែលធ្វើអ្វីដែលខ្លួនបាននិយាយ។ ពួកគេគោរពសណ្តាប់ធ្នាប់ រក្សាកំណត់ត្រាបានល្អ ហើយធ្វើឱ្យប្រាកដថាអ្វីៗត្រូវបានធ្វើត្រឹមត្រូវ។ ជាក់ស្តែង និងស្មោះត្រង់ ពួកគេជាអ្នកដែលក្រុមពឹងផ្អែក ដើម្បីឱ្យរឿងមូលដ្ឋានដំណើរការបានល្អ — ដោយស្ងាត់ៗ ដោយស្មោះត្រង់ និងមិនត្រូវការឱ្យគេអរគុណ។ |
| Reliable and faithful with responsibility | អាចទុកចិត្តបាន និងស្មោះត្រង់ចំពោះទំនួលខុសត្រូវ |
| Careful with details, money and records | ប្រុងប្រយ័ត្នចំពោះព័ត៌មានលម្អិត លុយ និងកំណត់ត្រា |
| Calm, steady and practical | ស្ងប់ស្ងាត់ នឹងនរ និងជាក់ស្តែង |
| Can resist change even when it is needed | អាចទប់ទល់នឹងការផ្លាស់ប្តូរ សូម្បីតែពេលចាំបាច់ |
| May seem rigid about rules and process | អាចមើលទៅតឹងរ៉ឹងចំពោះច្បាប់ និងដំណើរការ |
| Can keep stress inside until it builds up | អាចទុកភាពតានតឹងនៅក្នុងខ្លួន រហូតដល់វាកើនឡើង |
| Explain changes early and give reasons. | ពន្យល់ពីការផ្លាស់ប្តូរឱ្យបានឆាប់ ហើយប្រាប់ពីមូលហេតុ។ |
| Tell them clearly what is expected and by when. | ប្រាប់ពួកគេឱ្យច្បាស់ថាគេរំពឹងអ្វី និងត្រូវរួចនៅពេលណា។ |
| Serves quietly and remembers what matters to people. | បម្រើដោយស្ងាត់ៗ ហើយចងចាំអ្វីដែលសំខាន់ចំពោះមនុស្ស។ |
| Carers are warm, humble people who love to look after others. They remember the small details — someone's birthday, how they like their coffee, what they were worried about last week. Faithful and hardworking, they serve without fuss, and people feel safe and cared for around them. | អ្នកមើលថែជាមនុស្សកក់ក្តៅ និងរាបសា ដែលចូលចិត្តមើលថែអ្នកដទៃ។ ពួកគេចងចាំរឿងតូចៗ — ថ្ងៃកំណើតរបស់នរណាម្នាក់ របៀបដែលគេចូលចិត្តកាហ្វេ អ្វីដែលគេព្រួយបារម្ភកាលពីសប្តាហ៍មុន។ ស្មោះត្រង់ និងឧស្សាហ៍ ពួកគេបម្រើដោយមិនត្អូញត្អែរ ហើយមនុស្សមានអារម្មណ៍សុវត្ថិភាព និងត្រូវបានយកចិត្តទុកដាក់នៅជុំវិញពួកគេ។ |
| Kind, patient and attentive | ចិត្តល្អ អត់ធ្មត់ និងយកចិត្តទុកដាក់ |
| Faithful and hardworking | ស្មោះត្រង់ និងឧស្សាហ៍ |
| Remembers what matters to people | ចងចាំអ្វីដែលសំខាន់ចំពោះមនុស្ស |
| Finds it hard to say no | ពិបាកនឹងបដិសេធ |
| May not speak up about their own needs | អាចមិននិយាយពីតម្រូវការរបស់ខ្លួនឯង |
| Can feel unappreciated and quietly tired | អាចមានអារម្មណ៍ថាគេមិនឱ្យតម្លៃ ហើយហត់នឿយដោយស្ងាត់ៗ |
| Notice and thank them for the unseen work. | កត់សម្គាល់ ហើយអរគុណពួកគេចំពោះការងារដែលគេមិនបានឃើញ។ |
| Ask directly what they need — they will not always say. | សួរត្រង់ៗថាពួកគេត្រូវការអ្វី — ពួកគេមិនតែងតែប្រាប់ទេ។ |
| Brings order, clear roles and follow-through. | នាំសណ្តាប់ធ្នាប់ តួនាទីច្បាស់លាស់ និងការធ្វើរហូតដល់ចប់។ |
| Organizers are practical, decisive people who like things done well and on time. They set clear expectations, create structure and make sure everyone knows their part. Honest and hardworking, they get projects finished and keep a team moving when things could easily fall apart. | អ្នករៀបចំជាមនុស្សជាក់ស្តែង និងសម្រេចចិត្តបានរហ័ស ដែលចូលចិត្តឱ្យអ្វីៗធ្វើបានល្អ និងទាន់ពេល។ ពួកគេកំណត់ការរំពឹងទុកឱ្យច្បាស់ បង្កើតរចនាសម្ព័ន្ធ ហើយធ្វើឱ្យប្រាកដថាគ្រប់គ្នាដឹងពីតួនាទីរបស់ខ្លួន។ ស្មោះត្រង់ និងឧស្សាហ៍ ពួកគេធ្វើឱ្យគម្រោងបានបញ្ចប់ ហើយរក្សាក្រុមឱ្យដើរទៅមុខ ពេលអ្វីៗអាចបែកបាក់បានយ៉ាងងាយ។ |
| Organizes people and tasks well | រៀបចំមនុស្ស និងការងារបានល្អ |
| Clear, honest and dependable | ច្បាស់លាស់ ស្មោះត្រង់ និងអាចទុកចិត្តបាន |
| Gets things finished on time | ធ្វើការងារឱ្យរួចទាន់ពេល |
| Can be controlling or impatient | អាចចូលចិត្តគ្រប់គ្រងពេក ឬអន្ទះសារ |
| May miss how others are feeling | អាចមិនកត់សម្គាល់ពីអារម្មណ៍អ្នកដទៃ |
| Can find it hard to adapt when plans change | អាចពិបាកសម្របខ្លួនពេលផែនការផ្លាស់ប្តូរ |
| Be clear, prepared and on time. | ឱ្យច្បាស់លាស់ ត្រៀមខ្លួនរួចរាល់ និងទាន់ពេល។ |
| Share the reasons behind a change, not just the change. | ប្រាប់ពីមូលហេតុនៃការផ្លាស់ប្តូរ មិនមែនត្រឹមតែការផ្លាស់ប្តូរទេ។ |
| Makes everyone feel welcome and looked after. | ធ្វើឱ្យគ្រប់គ្នាមានអារម្មណ៍ថាត្រូវបានស្វាគមន៍ និងមើលថែ។ |
| Hosts are caring, sociable people who make a place feel like home. They notice who is left out, bring people together and make sure everyone has what they need. Loyal and practical, they love serving others and help a community stay warm, connected and well organized. | ម្ចាស់ផ្ទះជាមនុស្សយកចិត្តទុកដាក់ និងរួសរាយរាក់ទាក់ ដែលធ្វើឱ្យកន្លែងមួយមានអារម្មណ៍ដូចផ្ទះ។ ពួកគេកត់សម្គាល់អ្នកដែលត្រូវគេទុកចោល នាំមនុស្សមកជាមួយគ្នា ហើយធ្វើឱ្យប្រាកដថាគ្រប់គ្នាមានអ្វីដែលខ្លួនត្រូវការ។ ស្មោះត្រង់ និងជាក់ស្តែង ពួកគេស្រឡាញ់ការបម្រើអ្នកដទៃ ហើយជួយសហគមន៍ឱ្យនៅតែកក់ក្តៅ ភ្ជាប់ទំនាក់ទំនង និងរៀបចំបានល្អ។ |
| Welcoming and hospitable | ស្វាគមន៍ និងទទួលភ្ញៀវដោយរាក់ទាក់ |
| Practical in caring for people | ជាក់ស្តែងក្នុងការមើលថែមនុស្ស |
| Builds harmony and belonging | កសាងភាពសុខដុម និងអារម្មណ៍ជាផ្នែកមួយ |
| Worries a lot about what others think | ព្រួយបារម្ភច្រើនពីអ្វីដែលអ្នកដទៃគិត |
| May avoid hard conversations | អាចជៀសវាងការសន្ទនាពិបាកៗ |
| Can take on too much to keep everyone happy | អាចទទួលយកច្រើនពេក ដើម្បីឱ្យគ្រប់គ្នាសប្បាយចិត្ត |
| Show appreciation — it means a lot to them. | បង្ហាញការដឹងគុណ — វាមានន័យច្រើនសម្រាប់ពួកគេ។ |
| Include them in plans that affect people. | ឱ្យពួកគេចូលរួមក្នុងផែនការដែលប៉ះពាល់ដល់មនុស្ស។ |
| Calm, hands-on and good in a crisis. | ស្ងប់ស្ងាត់ ធ្វើដោយដៃផ្ទាល់ និងពូកែក្នុងគ្រាលំបាក។ |
| Fixers are practical, independent people who like to understand how things work and make them work better. Calm under pressure, they stay steady when others panic and are often the first to find a practical solution. They learn by doing and prefer action to long discussion. | អ្នកជួសជុលជាមនុស្សជាក់ស្តែង និងឯករាជ្យ ដែលចូលចិត្តយល់ថាអ្វីៗដំណើរការយ៉ាងណា ហើយធ្វើឱ្យវាដំណើរការល្អជាងមុន។ ស្ងប់ស្ងាត់ពេលមានសម្ពាធ ពួកគេនៅតែនឹងនរពេលអ្នកដទៃភ័យស្លន់ស្លោ ហើយជារឿយៗជាអ្នកដំបូងដែលរកឃើញដំណោះស្រាយជាក់ស្តែង។ ពួកគេរៀនតាមរយៈការធ្វើ ហើយចូលចិត្តសកម្មភាពជាងការពិភាក្សាយូរ។ |
| Calm and capable in a crisis | ស្ងប់ស្ងាត់ និងមានសមត្ថភាពក្នុងគ្រាលំបាក |
| Practical and good with their hands | ជាក់ស្តែង និងពូកែធ្វើការដោយដៃ |
| Independent and adaptable | ឯករាជ្យ និងសម្របខ្លួនបាន |
| Can seem distant or hard to read | អាចមើលទៅឆ្ងាយ ឬពិបាកយល់ពីចិត្ត |
| May dislike long meetings and heavy planning | អាចមិនចូលចិត្តការប្រជុំយូរ និងការរៀបផែនការច្រើន |
| Can take risks without telling others | អាចប្រថុយប្រថាន ដោយមិនប្រាប់អ្នកដទៃ |
| Give them a real problem and let them get on with it. | ឱ្យពួកគេនូវបញ្ហាពិតប្រាកដ ហើយទុកឱ្យពួកគេដោះស្រាយ។ |
| Keep meetings short and practical. | ធ្វើការប្រជុំឱ្យខ្លី និងជាក់ស្តែង។ |
| Gentle, present, and quietly creative. | ទន់ភ្លន់ រស់នៅក្នុងពេលបច្ចុប្បន្ន និងច្នៃប្រឌិតដោយស្ងាត់ៗ។ |
| Artists are gentle, sensitive people who notice beauty and live in the present moment. They express themselves through what they make and do more than through words. Warm and accepting, they care deeply about people, and they bring kindness and creativity to a team without needing the spotlight. | សិល្បករជាមនុស្សទន់ភ្លន់ និងរសើប ដែលកត់សម្គាល់ភាពស្រស់ស្អាត ហើយរស់នៅក្នុងពេលបច្ចុប្បន្ន។ ពួកគេបង្ហាញខ្លួនតាមរយៈអ្វីដែលពួកគេបង្កើត និងធ្វើ ច្រើនជាងតាមពាក្យសម្តី។ កក់ក្តៅ និងទទួលយកអ្នកដទៃ ពួកគេយកចិត្តទុកដាក់យ៉ាងជ្រៅចំពោះមនុស្ស ហើយនាំចិត្តល្អ និងការច្នៃប្រឌិតមកក្រុម ដោយមិនត្រូវការការយកចិត្តទុកដាក់ពីគេ។ |
| Kind and accepting of others | ចិត្តល្អ និងទទួលយកអ្នកដទៃ |
| Creative and practical | ច្នៃប្រឌិត និងជាក់ស្តែង |
| Flexible and easy to work with | បត់បែន និងងាយធ្វើការជាមួយ |
| Can avoid conflict until it is too late | អាចជៀសវាងជម្លោះ រហូតដល់យឺតពេល |
| May struggle with long-term planning | អាចពិបាកជាមួយការរៀបផែនការរយៈពេលវែង |
| Can feel hurt but not say so | អាចឈឺចាប់ក្នុងចិត្ត តែមិននិយាយ |
| Give them freedom in how they do the work. | ឱ្យពួកគេមានសេរីភាពក្នុងរបៀបធ្វើការងារ។ |
| Ask for their opinion — they may not offer it. | សួររកមតិរបស់ពួកគេ — ពួកគេប្រហែលមិននិយាយឡើងដោយខ្លួនឯង។ |
| Jumps in, takes risks and gets things moving. | ចូលធ្វើភ្លាម ហ៊ានប្រថុយ ហើយធ្វើឱ្យអ្វីៗចាប់ផ្តើមដើរ។ |
| Trailblazers are bold, energetic people who love action. They think fast, read a situation quickly and are happy to try something new while others are still discussing it. Practical and confident, they bring momentum to a team and are at their best in the middle of things. | អ្នកត្រួសត្រាយជាមនុស្សក្លាហាន និងពោរពេញថាមពល ដែលស្រឡាញ់សកម្មភាព។ ពួកគេគិតលឿន យល់ពីស្ថានភាពបានរហ័ស ហើយរីករាយសាកល្បងអ្វីថ្មី ខណៈពេលអ្នកដទៃនៅតែពិភាក្សា។ ជាក់ស្តែង និងមានទំនុកចិត្ត ពួកគេនាំសន្ទុះមកក្រុម ហើយល្អបំផុតពេលនៅកណ្តាលសកម្មភាព។ |
| Quick to act and solve problems | រហ័សក្នុងការធ្វើ និងដោះស្រាយបញ្ហា |
| Confident and persuasive | មានទំនុកចិត្ត និងពូកែបញ្ចុះបញ្ចូល |
| Adapts easily to change | សម្របខ្លួនបានងាយនឹងការផ្លាស់ប្តូរ |
| Can act before thinking it through | អាចធ្វើមុនពេលគិតឱ្យបានល្អិតល្អន់ |
| May get bored with routine and details | អាចធុញទ្រាន់នឹងការងារដដែលៗ និងព័ត៌មានលម្អិត |
| Can be blunt without meaning harm | អាចនិយាយត្រង់ពេក ដោយគ្មានចេតនាធ្វើឱ្យឈឺចាប់ |
| Give them something to do, not just something to discuss. | ឱ្យពួកគេមានអ្វីត្រូវធ្វើ មិនមែនគ្រាន់តែអ្វីត្រូវពិភាក្សាទេ។ |
| Talk through the risks together before they launch. | ពិភាក្សាពីហានិភ័យជាមួយគ្នា មុនពេលពួកគេចាប់ផ្តើម។ |
| Lights up the room and lives in the moment. | ធ្វើឱ្យបន្ទប់ភ្លឺស្វាង ហើយរស់នៅក្នុងពេលបច្ចុប្បន្ន។ |
| Energizers are fun, warm and spontaneous. They love people, enjoy life and have a gift for making others feel welcome and happy. They are practical helpers who notice what someone needs right now, and a team is more joyful and more connected when they are around. | អ្នកផ្តល់ថាមពលជាមនុស្សសប្បាយ កក់ក្តៅ និងធ្វើអ្វីដោយស្វ័យប្រវត្តិ។ ពួកគេស្រឡាញ់មនុស្ស រីករាយនឹងជីវិត ហើយមានអំណោយទានធ្វើឱ្យអ្នកដទៃមានអារម្មណ៍ថាត្រូវបានស្វាគមន៍ និងសប្បាយចិត្ត។ ពួកគេជាអ្នកជួយជាក់ស្តែង ដែលកត់សម្គាល់ថានរណាម្នាក់ត្រូវការអ្វីនៅពេលនេះ ហើយក្រុមកាន់តែរីករាយ និងស្និទ្ធស្នាលពេលមានពួកគេ។ |
| Brings joy and energy to a team | នាំសេចក្តីអំណរ និងថាមពលមកក្រុម |
| Warm, generous and practical | កក់ក្តៅ ចិត្តទូលាយ និងជាក់ស្តែង |
| Great with people and new situations | ពូកែជាមួយមនុស្ស និងស្ថានភាពថ្មីៗ |
| Can avoid planning ahead | អាចជៀសវាងការរៀបផែនការជាមុន |
| May find serious or slow tasks hard | អាចពិបាកជាមួយការងារធ្ងន់ធ្ងរ ឬយឺត |
| Can struggle with long-term commitments | អាចពិបាកជាមួយការប្តេជ្ញារយៈពេលវែង |
| Let them bring energy to events and welcoming. | ឱ្យពួកគេនាំថាមពលមកកម្មវិធី និងការស្វាគមន៍ភ្ញៀវ។ |
| Help them plan the next step before the excitement fades. | ជួយពួកគេរៀបផែនការជំហានបន្ទាប់ មុនពេលភាពរំភើបរលាយបាត់។ |
| front-line work with people all day | ធ្វើការផ្ទាល់ជាមួយមនុស្សពេញមួយថ្ងៃ |
| teaching and discipling in a school | បង្រៀន និងបង្ហាត់សិស្សក្នុងសាលា |
| leading people and the base | ដឹកនាំមនុស្ស និងមូលដ្ឋាន |
| money, systems and details | លុយ ប្រព័ន្ធ និងព័ត៌មានលម្អិត |
| practical, hands-on service | ការបម្រើជាក់ស្តែងដោយដៃផ្ទាល់ |
| creative work — media and worship | ការងារច្នៃប្រឌិត — ប្រព័ន្ធផ្សព្វផ្សាយ និងការថ្វាយបង្គំ |
| prayer and intercession | ការអធិស្ឋាន និងការទូលអង្វរ |
| Ordinary rhythm | ចង្វាក់ធម្មតា |
| Normal weeks on base. | សប្តាហ៍ធម្មតានៅមូលដ្ឋាន។ |
| A school is running | សាលាកំពុងដំណើរការ |
| Lecture phase — teaching and pastoral care are heavy. | ដំណាក់កាលបង្រៀន — ការបង្រៀន និងការថែរក្សាខាងព្រលឹងវិញ្ញាណមានច្រើន។ |
| Outreach | បេសកកម្មចេញក្រៅ |
| Travel, change and living as a team. | ការធ្វើដំណើរ ការផ្លាស់ប្តូរ និងការរស់នៅជាក្រុម។ |
| Between seasons | ចន្លោះរដូវកាល |
| Debriefing, planning and changing roles. | ការពិភាក្សាក្រោយបេសកកម្ម ការរៀបផែនការ និងការប្តូរតួនាទី។ |
| Holidays & hosting | ថ្ងៃបុណ្យ និងការទទួលភ្ញៀវ |
| Khmer New Year, Pchum Ben, Christmas, visitors. | ចូលឆ្នាំខ្មែរ ភ្ជុំបិណ្ឌ បុណ្យណូអែល ភ្ញៀវមកលេង។ |
| A stretched season | រដូវកាលតានតឹង |
| Tired, under pressure, or carrying something heavy. | ហត់នឿយ មានសម្ពាធ ឬកំពុងលីបន្ទុកធ្ងន់។ |
| Your work is people all day. Plan real quiet time to recharge — it is not selfish, it is how you keep giving. | ការងាររបស់អ្នកគឺជាមួយមនុស្សពេញមួយថ្ងៃ។ រៀបចំពេលស្ងាត់ពិតប្រាកដ ដើម្បីមានកម្លាំងឡើងវិញ — វាមិនមែនអាត្មានិយមទេ វាជារបៀបដែលអ្នកអាចបន្តផ្តល់ឱ្យ។ |
| You are made for this kind of work. Just make sure the quieter people get heard too. | អ្នកកើតមកសម្រាប់ការងារប្រភេទនេះ។ គ្រាន់តែធ្វើឱ្យប្រាកដថា មនុស្សស្ងាត់ៗក៏ត្រូវបានស្តាប់ដែរ។ |
| People here need warmth before solutions. Ask how someone is before you fix the problem. | មនុស្សនៅទីនេះត្រូវការភាពកក់ក្តៅ មុនដំណោះស្រាយ។ សួរសុខទុក្ខគេ មុនពេលអ្នកដោះស្រាយបញ្ហា។ |
| You will feel people's struggles deeply. Share the weight with your team and your mentor. | អ្នកនឹងមានអារម្មណ៍យ៉ាងជ្រៅចំពោះការលំបាករបស់មនុស្ស។ ចែករំលែកបន្ទុកជាមួយក្រុម និងអ្នកណែនាំរបស់អ្នក។ |
| People rarely run on schedule. Plan, but leave space for the conversation that could not wait. | មនុស្សកម្រដើរតាមកាលវិភាគណាស់។ រៀបផែនការ តែទុកចន្លោះសម្រាប់ការសន្ទនាដែលមិនអាចរង់ចាំបាន។ |
| Your flexibility is a gift here. Write down what you promised so nobody falls through the cracks. | ភាពបត់បែនរបស់អ្នកជាអំណោយទាននៅទីនេះ។ សរសេរអ្វីដែលអ្នកបានសន្យា ដើម្បីកុំឱ្យនរណាម្នាក់ត្រូវបានភ្លេច។ |
| Teaching uses up your energy fast. Protect your preparation time and your recovery time. | ការបង្រៀនប្រើកម្លាំងអ្នកយ៉ាងលឿន។ ការពារពេលរៀបចំ និងពេលសម្រាករបស់អ្នក។ |
| Leave space in class for others to think and answer — silence can be where learning happens. | ទុកចន្លោះក្នុងថ្នាក់ឱ្យអ្នកដទៃគិត និងឆ្លើយ — ភាពស្ងៀមស្ងាត់អាចជាពេលដែលការរៀនកើតឡើង។ |
| Your big ideas inspire students. Add examples and practical steps so everyone can follow. | គំនិតធំៗរបស់អ្នកបំផុសសិស្ស។ បន្ថែមឧទាហរណ៍ និងជំហានជាក់ស្តែង ដើម្បីឱ្យគ្រប់គ្នាអាចតាមបាន។ |
| Your clear, practical teaching helps people. Remember to share the why, not only the how. | ការបង្រៀនច្បាស់លាស់ និងជាក់ស្តែងរបស់អ្នកជួយមនុស្ស។ កុំភ្លេចប្រាប់ពីហេតុអ្វី មិនមែនត្រឹមតែរបៀបធ្វើទេ។ |
| Correct gently. Students need to feel safe with you before they can hear hard feedback. | កែតម្រូវដោយទន់ភ្លន់។ សិស្សត្រូវមានអារម្មណ៍សុវត្ថិភាពជាមួយអ្នក មុនពេលពួកគេអាចស្តាប់មតិយោបល់ពិបាកៗ។ |
| You will care about every student. You cannot carry all of them — trust God and the team. | អ្នកនឹងយកចិត្តទុកដាក់ចំពោះសិស្សគ្រប់រូប។ អ្នកមិនអាចលីពួកគេទាំងអស់បានទេ — ទុកចិត្តលើព្រះ និងក្រុម។ |
| People may not know what you are thinking. Say your thoughts and your appreciation out loud. | មនុស្សប្រហែលមិនដឹងថាអ្នកកំពុងគិតអ្វីទេ។ និយាយគំនិត និងការដឹងគុណរបស់អ្នកចេញមកឱ្យឮ។ |
| Before you decide, ask the quiet people in the room what they think. | មុនពេលអ្នកសម្រេចចិត្ត សួរមនុស្សស្ងាត់ៗក្នុងបន្ទប់ថាពួកគេគិតយ៉ាងណា។ |
| Keep sharing the vision, and pair it with a clear next step for this week. | បន្តចែករំលែកចក្ខុវិស័យ ហើយភ្ជាប់វាជាមួយជំហានបន្ទាប់ច្បាស់លាស់សម្រាប់សប្តាហ៍នេះ។ |
| Your steadiness helps the base. Make room for people who see new possibilities. | ភាពនឹងនររបស់អ្នកជួយមូលដ្ឋាន។ ទុកកន្លែងសម្រាប់មនុស្សដែលមើលឃើញលទ្ធភាពថ្មីៗ។ |
| Your clear decisions help. Explain them with care — people remember how they were treated. | ការសម្រេចចិត្តច្បាស់លាស់របស់អ្នកមានប្រយោជន៍។ ពន្យល់វាដោយយកចិត្តទុកដាក់ — មនុស្សចងចាំពីរបៀបដែលពួកគេត្រូវបានប្រព្រឹត្ត។ |
| You will want everyone happy. Some decisions are still right when they are hard. | អ្នកនឹងចង់ឱ្យគ្រប់គ្នាសប្បាយចិត្ត។ ការសម្រេចចិត្តខ្លះនៅតែត្រឹមត្រូវ ទោះបីវាពិបាកក៏ដោយ។ |
| Your plans give people security. Hold them loosely when God or the situation changes them. | ផែនការរបស់អ្នកផ្តល់សុវត្ថិភាពដល់មនុស្ស។ កាន់វាដោយបន្ធូរ ពេលព្រះ ឬស្ថានភាពផ្លាស់ប្តូរវា។ |
| Your flexibility keeps the base agile. Make sure decisions are written down and followed up. | ភាពបត់បែនរបស់អ្នកធ្វើឱ្យមូលដ្ឋានរហ័សរហួន។ ធ្វើឱ្យប្រាកដថាការសម្រេចចិត្តត្រូវបានសរសេរទុក និងតាមដាន។ |
| Details can feel draining for you. Build simple checklists so the important things are never missed. | ព័ត៌មានលម្អិតអាចធ្វើឱ្យអ្នកហត់នឿយ។ បង្កើតបញ្ជីត្រួតពិនិត្យសាមញ្ញ ដើម្បីកុំឱ្យភ្លេចរឿងសំខាន់ៗ។ |
| You are good with detail. Step back sometimes to explain the bigger picture to others. | អ្នកពូកែខាងព័ត៌មានលម្អិត។ ពេលខ្លះ ដើរថយក្រោយបន្តិច ដើម្បីពន្យល់រូបភាពធំដល់អ្នកដទៃ។ |
| Your accuracy protects the base. Soften how you point out other people's mistakes. | ភាពត្រឹមត្រូវរបស់អ្នកការពារមូលដ្ឋាន។ ធ្វើឱ្យទន់ភ្លន់ពេលអ្នកចង្អុលបង្ហាញកំហុសរបស់អ្នកដទៃ។ |
| Saying no about money can feel hard. Remember that clear rules protect people too. | ការបដិសេធរឿងលុយអាចពិបាក។ ចងចាំថាច្បាប់ច្បាស់លាស់ក៏ការពារមនុស្សដែរ។ |
| Set a regular time each week for records and receipts, so they never pile up. | កំណត់ពេលទៀងទាត់ជារៀងរាល់សប្តាហ៍សម្រាប់កំណត់ត្រា និងវិក្កយបត្រ ដើម្បីកុំឱ្យវាគរច្រើន។ |
| You may prefer to work quietly. Let people know what you did, so they can thank you and help. | អ្នកប្រហែលចូលចិត្តធ្វើការដោយស្ងាត់ៗ។ ប្រាប់មនុស្សពីអ្វីដែលអ្នកបានធ្វើ ដើម្បីឱ្យពួកគេអាចអរគុណ និងជួយអ្នក។ |
| Practical work can feel repetitive. Look for small ways to improve how it is done. | ការងារជាក់ស្តែងអាចមានអារម្មណ៍ដដែលៗ។ រកវិធីតូចៗដើម្បីកែលម្អរបៀបធ្វើ។ |
| Your service is love in action. Ask for help before you are exhausted. | ការបម្រើរបស់អ្នកគឺជាសេចក្តីស្រឡាញ់ក្នុងសកម្មភាព។ សុំជំនួយមុនពេលអ្នកអស់កម្លាំង។ |
| Unexpected jobs will come up. Leave a little room in your day for them. | ការងារដែលមិនបានរំពឹងទុកនឹងកើតឡើង។ ទុកចន្លោះបន្តិចក្នុងថ្ងៃរបស់អ្នកសម្រាប់វា។ |
| You are great at handling what comes up. Keep a short list so the regular jobs still get done. | អ្នកពូកែដោះស្រាយអ្វីដែលកើតឡើងភ្លាមៗ។ រក្សាបញ្ជីខ្លីមួយ ដើម្បីឱ្យការងារប្រចាំនៅតែបានធ្វើ។ |
| Creative work does not always fit a schedule. Plan the deadline, not every step on the way to it. | ការងារច្នៃប្រឌិតមិនតែងតែសមនឹងកាលវិភាគទេ។ រៀបផែនការពេលកំណត់ មិនមែនគ្រប់ជំហានទៅដល់វាទេ។ |
| Ideas flow easily for you. Agree on deadlines early so the work gets finished and shared. | គំនិតហូរមកងាយសម្រាប់អ្នក។ ព្រមព្រៀងលើពេលកំណត់ឱ្យបានឆាប់ ដើម្បីឱ្យការងាររួចរាល់ និងបានចែករំលែក។ |
| Your eye for detail makes the work excellent. Share drafts early instead of waiting for perfect. | ភ្នែកមើលព័ត៌មានលម្អិតរបស់អ្នកធ្វើឱ្យការងារល្អឥតខ្ចោះ។ ចែករំលែកសេចក្តីព្រាងឱ្យបានឆាប់ ជាជាងរង់ចាំឱ្យល្អឥតខ្ចោះ។ |
| Feedback on your work can feel personal. It is about the work, not about you. | មតិយោបល់លើការងាររបស់អ្នកអាចមានអារម្មណ៍ដូចជារឿងផ្ទាល់ខ្លួន។ វាគឺអំពីការងារ មិនមែនអំពីអ្នកទេ។ |
| Remember the people the work is for — let it move hearts as well as minds. | ចងចាំមនុស្សដែលការងារនេះធ្វើសម្រាប់ — ឱ្យវាប៉ះពាល់ចិត្ត ក៏ដូចជាគំនិតផងដែរ។ |
| You may pray best out loud and with others. Find a prayer partner as well as quiet time. | អ្នកប្រហែលអធិស្ឋានបានល្អបំផុតដោយឮៗ និងជាមួយអ្នកដទៃ។ រកដៃគូអធិស្ឋាន ក៏ដូចជាពេលស្ងាត់ផងដែរ។ |
| Long quiet prayer suits you. Share what you are sensing — the team needs to hear it. | ការអធិស្ឋានស្ងាត់ៗយូរសមនឹងអ្នក។ ចែករំលែកអ្វីដែលអ្នកកំពុងយល់ឃើញ — ក្រុមត្រូវការស្តាប់វា។ |
| You may sense big themes in prayer. Test them with others and keep them grounded. | អ្នកប្រហែលយល់ឃើញប្រធានបទធំៗក្នុងការអធិស្ឋាន។ ពិនិត្យវាជាមួយអ្នកដទៃ ហើយរក្សាវាឱ្យជាក់ស្តែង។ |
| You will carry people's pain in prayer. Remember to give it to God and not hold it yourself. | អ្នកនឹងលីការឈឺចាប់របស់មនុស្សក្នុងការអធិស្ឋាន។ កុំភ្លេចប្រគល់វាទៅព្រះ ហើយកុំកាន់វាដោយខ្លួនឯង។ |
| A prayer rhythm helps you. Leave room for the Spirit to change the plan. | ចង្វាក់អធិស្ឋានជួយអ្នក។ ទុកកន្លែងឱ្យព្រះវិញ្ញាណផ្លាស់ប្តូរផែនការ។ |
| A good week to build habits that will carry you through busier seasons. | សប្តាហ៍ល្អសម្រាប់កសាងទម្លាប់ ដែលនឹងជួយអ្នកឆ្លងកាត់រដូវកាលរវល់ជាងនេះ។ |
| Use the calm to plan ahead — the next busy season will be easier for it. | ប្រើពេលស្ងប់នេះដើម្បីរៀបផែនការជាមុន — រដូវកាលរវល់បន្ទាប់នឹងស្រួលជាងមុន។ |
| Try one new idea while you have the space for it. | សាកល្បងគំនិតថ្មីមួយ ខណៈពេលអ្នកមានពេលសម្រាប់វា។ |
| Students will want your time constantly. Plan an hour a day that is yours. | សិស្សនឹងចង់បានពេលរបស់អ្នកជានិច្ច។ រៀបចំមួយម៉ោងក្នុងមួយថ្ងៃដែលជារបស់អ្នក។ |
| You may love this season. Watch that you still rest on your day off. | អ្នកប្រហែលស្រឡាញ់រដូវកាលនេះ។ ប្រយ័ត្នឱ្យនៅតែសម្រាកនៅថ្ងៃឈប់សម្រាករបស់អ្នក។ |
| Pastoral needs will be heavy. You are not everyone's counselor — refer people on when you need to. | តម្រូវការខាងព្រលឹងវិញ្ញាណនឹងមានច្រើន។ អ្នកមិនមែនជាអ្នកប្រឹក្សារបស់គ្រប់គ្នាទេ — បញ្ជូនមនុស្សទៅអ្នកផ្សេង ពេលចាំបាច់។ |
| Students can be fragile in this season. Lead with encouragement, then correction. | សិស្សអាចងាយរងរបួសចិត្តក្នុងរដូវកាលនេះ។ ចាប់ផ្តើមដោយការលើកទឹកចិត្ត បន្ទាប់មកការកែតម្រូវ។ |
| Outreach tests everyone. Grace for your team — and for yourself. | បេសកកម្មចេញក្រៅសាកល្បងគ្រប់គ្នា។ មានព្រះគុណចំពោះក្រុមរបស់អ្នក — និងចំពោះខ្លួនអ្នកផង។ |
| There is little time alone on outreach. Protect twenty quiet minutes a day. | មានពេលនៅម្នាក់ឯងតិចណាស់ក្នុងបេសកកម្ម។ ការពារពេលស្ងាត់ម្ភៃនាទីក្នុងមួយថ្ងៃ។ |
| You will bring energy to the team. Notice who needs a quieter day. | អ្នកនឹងនាំថាមពលមកក្រុម។ កត់សម្គាល់អ្នកណាដែលត្រូវការថ្ងៃស្ងាត់ជាងនេះ។ |
| Plans change daily on outreach. Decide the one or two things that must happen, and hold the rest loosely. | ផែនការផ្លាស់ប្តូររាល់ថ្ងៃក្នុងបេសកកម្ម។ សម្រេចរឿងមួយ ឬពីរដែលត្រូវតែកើតឡើង ហើយកាន់រឿងផ្សេងទៀតដោយបន្ធូរ។ |
| You will adapt well. Help the planners on the team by confirming details early. | អ្នកនឹងសម្របខ្លួនបានល្អ។ ជួយអ្នករៀបផែនការក្នុងក្រុម ដោយបញ្ជាក់ព័ត៌មានលម្អិតឱ្យបានឆាប់។ |
| Unfamiliar places can wear you down. Keep a few small routines that feel like home. | កន្លែងមិនធ្លាប់ស្គាល់អាចធ្វើឱ្យអ្នកអស់កម្លាំង។ រក្សាទម្លាប់តូចៗខ្លះ ដែលមានអារម្មណ៍ដូចនៅផ្ទះ។ |
| Your ideas can inspire the team. Make sure everyone understands the plan for today. | គំនិតរបស់អ្នកអាចបំផុសក្រុម។ ធ្វើឱ្យប្រាកដថាគ្រប់គ្នាយល់ពីផែនការសម្រាប់ថ្ងៃនេះ។ |
| Endings and beginnings are both hard. Take time to reflect and to grieve what is finishing. | ការបញ្ចប់ និងការចាប់ផ្តើមសុទ្ធតែពិបាក។ ចំណាយពេលពិចារណា និងកាន់ទុក្ខចំពោះអ្វីដែលកំពុងបញ្ចប់។ |
| Not having a clear plan yet may unsettle you. Write down what you do know. | ការមិនទាន់មានផែនការច្បាស់ អាចធ្វើឱ្យអ្នកមិនស្ងប់។ សរសេរអ្វីដែលអ្នកដឹងច្បាស់។ |
| You may enjoy the open space. Set a few deadlines so the next season actually starts. | អ្នកប្រហែលរីករាយនឹងពេលទំនេរ។ កំណត់ពេលកំណត់ខ្លះ ដើម្បីឱ្យរដូវកាលបន្ទាប់ពិតជាចាប់ផ្តើម។ |
| Change can feel unsettling. Hold on to what is staying the same. | ការផ្លាស់ប្តូរអាចធ្វើឱ្យមិនស្ងប់។ កាន់ខ្ជាប់នូវអ្វីដែលនៅតែដដែល។ |
| You may already be dreaming about what is next. Finish this season well first. | អ្នកប្រហែលកំពុងស្រមៃពីអ្វីបន្ទាប់ហើយ។ បញ្ចប់រដូវកាលនេះឱ្យបានល្អជាមុនសិន។ |
| Rest is part of the rhythm God gave us. Enjoy it without guilt. | ការសម្រាកជាផ្នែកមួយនៃចង្វាក់ដែលព្រះប្រទានមកយើង។ រីករាយនឹងវាដោយគ្មានអារម្មណ៍ខុស។ |
| Holidays can mean more people, not fewer. Plan quiet time within the celebrations. | ថ្ងៃបុណ្យអាចមានន័យថាមានមនុស្សច្រើនជាងមុន មិនមែនតិចជាងទេ។ រៀបចំពេលស្ងាត់ក្នុងចំណោមការប្រារព្ធ។ |
| Enjoy the gatherings. Rest still counts, even when you love being with people. | រីករាយនឹងការជួបជុំ។ ការសម្រាកនៅតែសំខាន់ ទោះបីអ្នកស្រឡាញ់ការនៅជាមួយមនុស្សក៏ដោយ។ |
| Family time can bring up feelings. Be kind to yourself. | ពេលវេលាជាមួយគ្រួសារអាចធ្វើឱ្យមានអារម្មណ៍ផ្សេងៗកើតឡើង។ មានចិត្តល្អចំពោះខ្លួនឯង។ |
| Holidays rarely go to plan. Choose what matters most and let the rest go. | ថ្ងៃបុណ្យកម្រដើរតាមផែនការណាស់។ ជ្រើសរើសអ្វីដែលសំខាន់បំផុត ហើយទុករឿងផ្សេងទៀតចោល។ |
| Tell your mentor how you are really doing. This season will not last forever. | ប្រាប់អ្នកណែនាំរបស់អ្នកពីស្ថានភាពពិតរបស់អ្នក។ រដូវកាលនេះនឹងមិនស្ថិតស្ថេររហូតទេ។ |
| Under stress you may pull away. Let at least one person in. | ពេលតានតឹង អ្នកប្រហែលដកខ្លួនចេញ។ ឱ្យមនុស្សយ៉ាងហោចណាស់ម្នាក់ចូលមកជិតអ្នក។ |
| Under stress you may keep busy so you do not have to stop. Make space to stop. | ពេលតានតឹង អ្នកប្រហែលធ្វើខ្លួនឱ្យរវល់ ដើម្បីកុំឱ្យត្រូវឈប់។ ទុកពេលដើម្បីឈប់។ |
| Under stress you may fix small details instead of the real problem. Name the real problem. | ពេលតានតឹង អ្នកប្រហែលជួសជុលរឿងតូចៗ ជំនួសឱ្យបញ្ហាពិត។ និយាយឈ្មោះបញ្ហាពិតឱ្យច្បាស់។ |
| Under stress you may imagine the worst. Write down what is actually true. | ពេលតានតឹង អ្នកប្រហែលស្រមៃរឿងអាក្រក់បំផុត។ សរសេរអ្វីដែលពិតប្រាកដ។ |
| Under stress you may become harsh or critical. Be gentle with people, and with yourself. | ពេលតានតឹង អ្នកប្រហែលក្លាយជាឃោរឃៅ ឬរិះគន់។ ទន់ភ្លន់ជាមួយមនុស្ស និងជាមួយខ្លួនឯង។ |
| Under stress you may take everything personally. Not every problem is yours to carry. | ពេលតានតឹង អ្នកប្រហែលយកអ្វីៗទាំងអស់មកគិតជារឿងផ្ទាល់ខ្លួន។ មិនមែនគ្រប់បញ្ហាសុទ្ធតែជាបន្ទុករបស់អ្នកទេ។ |
| Under stress you may try to control more. Let go of one thing this week. | ពេលតានតឹង អ្នកប្រហែលព្យាយាមគ្រប់គ្រងច្រើនជាងមុន។ ទុកចោលរឿងមួយនៅសប្តាហ៍នេះ។ |
| Under stress you may avoid decisions. Make one small decision today. | ពេលតានតឹង អ្នកប្រហែលជៀសវាងការសម្រេចចិត្ត។ ធ្វើការសម្រេចចិត្តតូចមួយនៅថ្ងៃនេះ។ |

## 53. GP Strengths (the free strengths test)

YWAM GP's own strengths finder: 102 pairs of statements ("Which is more like you?"),
then a Top 5 of 34 strengths in four groups (Doing, Leading, Relating,
Thinking), with what each means for work. Every word is YWAM GP's own,
so all of it is translated. The statements matter
most — each pair is two good things, and the Khmer should keep them equally
attractive, so neither side sounds better. Strength names should read as a
kind of person ("អ្នក…").

### Screens

| English | Khmer (pending) |
|---|---|
| Strengths could not load. Pull down to refresh. | មិនអាចផ្ទុកចំណុចខ្លាំងបានទេ។ ទាញចុះក្រោមដើម្បីផ្ទុកឡើងវិញ។ |
| My Home | ផ្ទះរបស់ខ្ញុំ |
| Move up | ផ្លាស់ឡើងលើ |
| Move down | ផ្លាស់ចុះក្រោម |
| Remove | ដកចេញ |
| Nobody here has found their strengths yet. Take the free test from My Home. | មិនទាន់មាននរណាម្នាក់នៅទីនេះរកឃើញចំណុចខ្លាំងរបស់ខ្លួនទេ។ ធ្វើតេស្តឥតគិតថ្លៃពីទំព័រដើមរបស់ខ្ញុំ។ |
| {n} people have shared their Top 5 | មនុស្ស {n} នាក់បានចែករំលែក Top 5 របស់ខ្លួន |
| Share of the team’s Top 5 strengths in each group. | ចំណែកនៃចំណុចខ្លាំង Top 5 របស់ក្រុម ក្នុងក្រុមនីមួយៗ។ |
| Not in anyone’s Top 5 yet: | មិនទាន់មានក្នុង Top 5 របស់នរណាម្នាក់ទេ៖ |
| Could not save — check your connection and try again. | មិនអាចរក្សាទុកបានទេ — សូមពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្តងទៀត។ |
| A strength is what comes naturally to you — everyone can grow in all {n}. | ចំណុចខ្លាំង គឺជាអ្វីដែលកើតឡើងដោយធម្មជាតិចំពោះអ្នក — មនុស្សគ្រប់គ្នាអាចលូតលាស់បានក្នុងទាំង {n}។ |
| Strengths | ចំណុចខ្លាំង |
| Find your top 5 strengths | ស្វែងរកចំណុចខ្លាំង Top 5 របស់អ្នក |
| {n} quick choices · free · about 15 minutes | ជម្រើសរហ័ស {n} · ឥតគិតថ្លៃ · ប្រហែល ១៥ នាទី |
| Tap to see what your strengths mean for your work. | ចុចដើម្បីមើលថាចំណុចខ្លាំងរបស់អ្នកមានន័យយ៉ាងណាសម្រាប់ការងាររបស់អ្នក។ |
| How to make the most of {name}’s strengths | របៀបប្រើចំណុចខ្លាំងរបស់ {name} ឱ្យបានល្អបំផុត |
| GP Strengths | ចំណុចខ្លាំង GP |
| {n} pairs of statements. For each pair, choose which one is more like you — even when both are. | ឃ្លាចំនួន {n} គូ។ សម្រាប់គូនីមួយៗ សូមជ្រើសរើសមួយណាដែលដូចអ្នកជាង — ទោះបីជាទាំងពីរដូចអ្នកក៏ដោយ។ |
| Go with your first answer. Think about what you enjoy and what comes easily, not what your job needs. | ជ្រើសចម្លើយដំបូងរបស់អ្នក។ គិតពីអ្វីដែលអ្នកចូលចិត្ត និងអ្វីដែលងាយស្រួលសម្រាប់អ្នក មិនមែនអ្វីដែលការងាររបស់អ្នកត្រូវការនោះទេ។ |
| At the end you get your top 5 of {n} strengths, and what they mean for your work. | នៅចុងបញ្ចប់ អ្នកនឹងទទួលបានចំណុចខ្លាំង Top 5 ក្នុងចំណោម {n} និងអត្ថន័យរបស់វាសម្រាប់ការងាររបស់អ្នក។ |
| Carry on — {n} of {total} answered | បន្ត — បានឆ្លើយ {n} ក្នុងចំណោម {total} |
| Start | ចាប់ផ្តើម |
| {n} of {total} | {n} នៃ {total} |
| Which is more like you? | មួយណាដូចអ្នកជាង? |
| More like me | ដូចខ្ញុំជាង |
| Back | ត្រឡប់ |
| See my strengths | មើលចំណុចខ្លាំងរបស់ខ្ញុំ |
| Next | បន្ទាប់ |
| No strengths yet. | មិនទាន់មានចំណុចខ្លាំងនៅឡើយទេ។ |
| Your top 5 strengths | ចំណុចខ្លាំង Top 5 របស់អ្នក |
| {name}’s top 5 strengths | ចំណុចខ្លាំង Top 5 របស់ {name} |
| Mostly {group}: {blurb} | ភាគច្រើនជា {group}៖ {blurb} |
| For the team: | សម្រាប់ក្រុម៖ |
| Working together: | ធ្វើការជាមួយគ្នា៖ |
| Your top 10, by group | Top 10 របស់អ្នក តាមក្រុម |
| Most people lead from one or two groups. No group is better than another. | មនុស្សភាគច្រើនមានចំណុចខ្លាំងនៅក្នុងក្រុមមួយ ឬពីរ។ គ្មានក្រុមណាល្អជាងក្រុមណាទេ។ |
| All {n} | ទាំង {n} |
| The ones lower down are not weaknesses — just what comes less naturally. | អ្វីដែលនៅខាងក្រោម មិនមែនជាចំណុចខ្សោយទេ — គ្រាន់តែជាអ្វីដែលមិនសូវកើតឡើងដោយធម្មជាតិប៉ុណ្ណោះ។ |
| Show my top 5 to the team | បង្ហាញ Top 5 របស់ខ្ញុំដល់ក្រុម |
| Your answers and the full list always stay private. | ចម្លើយរបស់អ្នក និងបញ្ជីពេញលេញ តែងតែនៅជាឯកជន។ |
| Retake the test | ធ្វើតេស្តម្តងទៀត |
| Answer every pair first. | សូមឆ្លើយគ្រប់គូជាមុនសិន។ |

| GP Strengths is YWAM GP’s own free questionnaire. | GP Strengths គឺជាកម្រងសំណួរឥតគិតថ្លៃរបស់ YWAM GP ផ្ទាល់។ |

### Groups, strengths, descriptions and the 204 statements

| English | Khmer (pending) |
|---|---|
| Doing | ការធ្វើ |
| People who get it done — plans, follow-through and results. | អ្នកដែលធ្វើឱ្យការងារសម្រេច — ផែនការ ការធ្វើរហូតដល់ចប់ និងលទ្ធផល។ |
| Leading | ការដឹកនាំ |
| People who move others — starting, speaking, deciding, rallying. | អ្នកដែលជំរុញអ្នកដទៃ — ការចាប់ផ្តើម ការនិយាយ ការសម្រេចចិត្ត ការប្រមូលផ្តុំ។ |
| Relating | ទំនាក់ទំនង |
| People who hold people together — care, trust, welcome and peace. | អ្នកដែលរក្សាមនុស្សឱ្យនៅជាមួយគ្នា — ការយកចិត្តទុកដាក់ ការទុកចិត្ត ការស្វាគមន៍ និងសន្តិភាព។ |
| Thinking | ហេតុផល |
| People who see further — curiosity, questions, vision and the way ahead. | អ្នកដែលមើលឃើញឆ្ងាយ — ការចង់ដឹង សំណួរ ចក្ខុវិស័យ និងផ្លូវទៅមុខ។ |
| Hard Worker | អ្នកឧស្សាហ៍ព្យាយាម |
| Works hard and loves getting things done. | ធ្វើការយ៉ាងឧស្សាហ៍ ហើយស្រឡាញ់ការធ្វើឱ្យការងារសម្រេច។ |
| Hard workers have a steady drive to get things done. Every day starts at zero and they feel good when they have been busy and productive. They keep going after the excitement has worn off, and they are often the reason a project actually closes. | អ្នកឧស្សាហ៍ព្យាយាម មានកម្លាំងជំរុញជាប់លាប់ដើម្បីធ្វើឱ្យការងារសម្រេច។ ថ្ងៃនីមួយៗចាប់ផ្តើមពីសូន្យ ហើយពួកគេពេញចិត្តនៅពេលពួកគេបានរវល់ និងធ្វើការបានច្រើន។ ពួកគេបន្តធ្វើ ទោះបីភាពរំភើបបានបាត់ទៅហើយក៏ដោយ ហើយជាញឹកញាប់ ពួកគេជាមូលហេតុដែលគម្រោងមួយបានបិទបញ្ចប់ពិតប្រាកដ។ |
| Brings projects to a real finish | នាំគម្រោងទៅដល់ការបញ្ចប់ពិតប្រាកដ |
| Keeps going when others lose steam | បន្តធ្វើ នៅពេលអ្នកដទៃអស់កម្លាំង |
| Can push on when rest is needed | អាចបន្តធ្វើ នៅពេលដែលត្រូវការសម្រាក |
| May feel restless on a day with nothing to tick off | អាចមានអារម្មណ៍មិនស្ងប់ នៅថ្ងៃដែលគ្មានអ្វីត្រូវបញ្ចប់ |
| Give them a clear finish line, and tell them when they have crossed it. | ផ្តល់ឱ្យពួកគេនូវគោលដៅបញ្ចប់ច្បាស់លាស់ ហើយប្រាប់ពួកគេនៅពេលពួកគេបានសម្រេចវា។ |
| I feel satisfied when I finish a task completely. | ខ្ញុំពេញចិត្ត នៅពេលខ្ញុំបញ្ចប់ការងារមួយទាំងស្រុង។ |
| I keep working on something until it is really done. | ខ្ញុំបន្តធ្វើការលើអ្វីមួយ រហូតដល់វាចប់ពិតប្រាកដ។ |
| An unfinished job bothers me until I complete it. | ការងារដែលមិនទាន់ចប់ រំខានខ្ញុំ រហូតដល់ខ្ញុំបញ្ចប់វា។ |
| I like to see real results at the end of the day. | ខ្ញុំចូលចិត្តឃើញលទ្ធផលពិតប្រាកដ នៅចុងថ្ងៃ។ |
| I make a list and feel good when I tick everything off. | ខ្ញុំសរសេរបញ្ជី ហើយពេញចិត្តនៅពេលខ្ញុំគូសធីកបានគ្រប់យ៉ាង។ |
| I work hard even when nobody is checking on me. | ខ្ញុំធ្វើការយ៉ាងសកម្ម ទោះបីជាគ្មាននរណាពិនិត្យមើលខ្ញុំក៏ដោយ។ |
| Coordinator | អ្នកសម្របសម្រួល |
| Fits the people and pieces together. | ភ្ជាប់មនុស្ស និងផ្នែកនានាឱ្យចូលគ្នា។ |
| Coordinators can juggle many things at once and still see how they fit. When plans change, they rearrange people, tasks and resources quickly, and a busy day runs more smoothly because they are in it. | អ្នកសម្របសម្រួល អាចធ្វើរឿងច្រើនក្នុងពេលតែមួយ ហើយនៅតែឃើញពីរបៀបដែលវាភ្ជាប់គ្នា។ នៅពេលផែនការផ្លាស់ប្តូរ ពួកគេរៀបចំមនុស្ស ការងារ និងធនធានឡើងវិញយ៉ាងរហ័ស ហើយថ្ងៃដែលរវល់ដំណើរការរលូនជាង ដោយសារពួកគេនៅទីនោះ។ |
| Keeps many moving parts working together | ធ្វើឱ្យផ្នែកជាច្រើនដំណើរការជាមួយគ្នា |
| Adjusts quickly when plans change | កែតម្រូវយ៉ាងរហ័ស នៅពេលផែនការផ្លាស់ប្តូរ |
| Can keep changing things others want settled | អាចបន្តផ្លាស់ប្តូររឿងដែលអ្នកដទៃចង់ឱ្យនៅនឹង |
| May take on the organizing of everything | អាចទទួលយកការរៀបចំគ្រប់យ៉ាងដោយខ្លួនឯង |
| Give them the busy event or the messy week to arrange. | ឱ្យពួកគេរៀបចំកម្មវិធីរវល់ ឬសប្តាហ៍ដែលច្របូកច្របល់។ |
| I can keep track of many tasks at the same time. | ខ្ញុំអាចតាមដានការងារច្រើនក្នុងពេលតែមួយ។ |
| When plans change, I quickly work out a new arrangement. | នៅពេលផែនការផ្លាស់ប្តូរ ខ្ញុំរកឃើញការរៀបចំថ្មីយ៉ាងរហ័ស។ |
| I like working out who should do which job. | ខ្ញុំចូលចិត្តគិតថានរណាគួរធ្វើការងារណា។ |
| I enjoy putting people and things in the right place so the work flows. | ខ្ញុំចូលចិត្តដាក់មនុស្ស និងរបស់របរនៅកន្លែងត្រឹមត្រូវ ដើម្បីឱ្យការងាររលូន។ |
| A busy day with lots going on gives me energy. | ថ្ងៃដែលរវល់ និងមានរឿងច្រើន ផ្តល់ថាមពលដល់ខ្ញុំ។ |
| I find a way to make things work with what we have. | ខ្ញុំរកវិធីធ្វើឱ្យការងារដំណើរការ ជាមួយអ្វីដែលយើងមាន។ |
| Values-Driven | អ្នកកាន់តម្លៃ |
| Lives from deep values and a clear calling. | រស់នៅតាមតម្លៃជ្រាលជ្រៅ និងការត្រាស់ហៅច្បាស់លាស់។ |
| Values-driven people have a few core values that do not move. Their work has to mean something, and they give themselves fully to what they believe God has called them to. Their conviction steadies a team when things are hard. | អ្នកកាន់តម្លៃ មានតម្លៃស្នូលមួយចំនួនដែលមិនរង្គើ។ ការងាររបស់ពួកគេត្រូវតែមានអត្ថន័យ ហើយពួកគេថ្វាយខ្លួនទាំងស្រុងចំពោះអ្វីដែលពួកគេជឿថាព្រះបានត្រាស់ហៅពួកគេឱ្យធ្វើ។ ជំនឿមុតមាំរបស់ពួកគេ ធ្វើឱ្យក្រុមនៅនឹងនរ នៅពេលមានការលំបាក។ |
| Steady, faithful and committed | នឹងនរ ស្មោះត្រង់ និងប្តេជ្ញាចិត្ត |
| Reminds the team why the work matters | រំលឹកក្រុមពីមូលហេតុដែលការងារសំខាន់ |
| Can struggle with work that seems to have no purpose | អាចពិបាកជាមួយការងារដែលហាក់ដូចជាគ្មានគោលបំណង |
| May find it hard to bend on things that are not core | អាចពិបាកបត់បែនលើរឿងដែលមិនមែនជាស្នូល |
| Connect their tasks to the mission, and let them hold the team to its values. | ភ្ជាប់ការងាររបស់ពួកគេទៅនឹងបេសកកម្ម ហើយឱ្យពួកគេជួយក្រុមរក្សាតម្លៃរបស់ខ្លួន។ |
| My values guide the choices I make every day. | តម្លៃរបស់ខ្ញុំណែនាំជម្រើសដែលខ្ញុំធ្វើរាល់ថ្ងៃ។ |
| I need my work to have a clear purpose. | ខ្ញុំត្រូវការឱ្យការងាររបស់ខ្ញុំមានគោលបំណងច្បាស់លាស់។ |
| I would rather earn less and do work that matters. | ខ្ញុំសុខចិត្តរកបានតិច ហើយធ្វើការងារដែលមានតម្លៃ។ |
| I stay committed to what I believe, even when it costs me. | ខ្ញុំនៅតែប្តេជ្ញាចំពោះអ្វីដែលខ្ញុំជឿ ទោះបីវាធ្វើឱ្យខ្ញុំខាតបង់ក៏ដោយ។ |
| I feel called to the work I do. | ខ្ញុំមានអារម្មណ៍ថាត្រូវបានត្រាស់ហៅឱ្យធ្វើការងារដែលខ្ញុំធ្វើ។ |
| People know what I stand for. | មនុស្សដឹងថាខ្ញុំឈរលើអ្វី។ |
| Fair-Minded | អ្នកយុត្តិធម៌ |
| Treats everyone the same way. | ប្រព្រឹត្តចំពោះមនុស្សគ្រប់គ្នាដូចៗគ្នា។ |
| Fair-minded people notice when someone is treated differently and want the same rules for everyone. They build clear, steady ways of working, and people trust them because they do not play favourites. | អ្នកយុត្តិធម៌ កត់សម្គាល់នៅពេលនរណាម្នាក់ត្រូវបានប្រព្រឹត្តខុសពីគេ ហើយចង់ឱ្យមានច្បាប់ដូចគ្នាសម្រាប់មនុស្សគ្រប់គ្នា។ ពួកគេបង្កើតរបៀបធ្វើការច្បាស់លាស់ និងទៀងទាត់ ហើយមនុស្សទុកចិត្តពួកគេ ព្រោះពួកគេមិនរើសមុខ។ |
| Makes sure everyone is treated fairly | ធ្វើឱ្យប្រាកដថាមនុស្សគ្រប់គ្នាត្រូវបានប្រព្រឹត្តដោយយុត្តិធម៌ |
| Builds clear, steady ways of working | បង្កើតរបៀបធ្វើការច្បាស់លាស់ និងទៀងទាត់ |
| Can hold to a rule when a person needs an exception | អាចកាន់ច្បាប់តឹង នៅពេលមនុស្សម្នាក់ត្រូវការការលើកលែង |
| May be slow to accept a change in how things are done | អាចយឺតក្នុងការទទួលយកការផ្លាស់ប្តូររបៀបធ្វើការ |
| Ask them to help set fair rules and systems for the team. | សុំឱ្យពួកគេជួយកំណត់ច្បាប់ និងប្រព័ន្ធដែលយុត្តិធម៌សម្រាប់ក្រុម។ |
| I believe the same rules should apply to everyone. | ខ្ញុំជឿថាច្បាប់ដូចគ្នាគួរតែអនុវត្តចំពោះមនុស្សគ្រប់គ្នា។ |
| It bothers me when someone gets special treatment. | ខ្ញុំមិនស្រួលចិត្ត នៅពេលនរណាម្នាក់ទទួលបានការអនុគ្រោះពិសេស។ |
| I like clear, steady ways of doing things. | ខ្ញុំចូលចិត្តរបៀបធ្វើអ្វីៗដែលច្បាស់លាស់ និងទៀងទាត់។ |
| I treat everyone the same, whoever they are. | ខ្ញុំប្រព្រឹត្តចំពោះមនុស្សគ្រប់គ្នាដូចគ្នា មិនថាពួកគេជានរណាទេ។ |
| I speak up when something is not fair. | ខ្ញុំនិយាយឡើង នៅពេលមានអ្វីមួយមិនយុត្តិធម៌។ |
| I like to know what is expected, and I expect the same of others. | ខ្ញុំចូលចិត្តដឹងពីអ្វីដែលគេរំពឹងពីខ្ញុំ ហើយខ្ញុំរំពឹងដូចគ្នាពីអ្នកដទៃ។ |
| Careful | អ្នកប្រុងប្រយ័ត្ន |
| Thinks it through before acting. | គិតឱ្យល្អិតល្អន់ មុនពេលធ្វើ។ |
| Careful people see the risks others miss. They take time before a big decision, choose their words and their commitments with thought, and protect a team from rushing into trouble. | អ្នកប្រុងប្រយ័ត្ន មើលឃើញហានិភ័យដែលអ្នកដទៃមើលរំលង។ ពួកគេចំណាយពេល មុនពេលធ្វើការសម្រេចចិត្តធំ ជ្រើសរើសពាក្យសម្តី និងការសន្យារបស់ពួកគេដោយការគិត ហើយការពារក្រុមពីការប្រញាប់ប្រញាល់ចូលទៅក្នុងបញ្ហា។ |
| Spots risks early | រកឃើញហានិភ័យតាំងពីដំបូង |
| Makes wise, well-thought-out decisions | ធ្វើការសម្រេចចិត្តដោយប្រាជ្ញា និងគិតបានល្អ |
| Can seem slow or hesitant to others | អាចមើលទៅយឺត ឬស្ទាក់ស្ទើរចំពោះអ្នកដទៃ |
| May hold back from trying something new | អាចស្ទាក់ស្ទើរមិនសាកល្បងអ្វីថ្មី |
| Ask them what could go wrong before a big decision. | សួរពួកគេថាអ្វីអាចខុស មុនពេលធ្វើការសម្រេចចិត្តធំ។ |
| I think carefully before I make a big decision. | ខ្ញុំគិតយ៉ាងប្រុងប្រយ័ត្ន មុនពេលធ្វើការសម្រេចចិត្តធំ។ |
| I notice the risks in a plan before others do. | ខ្ញុំកត់សម្គាល់ហានិភ័យក្នុងផែនការ មុនអ្នកដទៃ។ |
| I choose my words carefully. | ខ្ញុំជ្រើសរើសពាក្យសម្តីរបស់ខ្ញុំដោយប្រុងប្រយ័ត្ន។ |
| I would rather be safe than sorry. | ខ្ញុំចូលចិត្តប្រុងប្រយ័ត្ន ជាជាងស្តាយក្រោយ។ |
| I take my time before I trust someone with something important. | ខ្ញុំចំណាយពេល មុនពេលខ្ញុំទុកចិត្តនរណាម្នាក់លើរឿងសំខាន់។ |
| I do not like to rush into things. | ខ្ញុំមិនចូលចិត្តប្រញាប់ប្រញាល់ធ្វើអ្វីទេ។ |
| Orderly | អ្នកមានសណ្តាប់ធ្នាប់ |
| Brings order and routine to the work. | នាំសណ្តាប់ធ្នាប់ និងទម្លាប់មកក្នុងការងារ។ |
| Orderly people bring structure: a clear plan, a steady routine and things in their place. They turn a messy goal into ordered steps, and a team feels calmer when someone orderly has mapped the way. | អ្នកមានសណ្តាប់ធ្នាប់ នាំមកនូវរចនាសម្ព័ន្ធ៖ ផែនការច្បាស់លាស់ ទម្លាប់ទៀងទាត់ និងរបស់របរនៅកន្លែងរបស់វា។ ពួកគេប្តូរគោលដៅដែលច្របូកច្របល់ ឱ្យទៅជាជំហានតាមលំដាប់ ហើយក្រុមមានអារម្មណ៍ស្ងប់ជាង នៅពេលអ្នកមានសណ្តាប់ធ្នាប់បានគូសផ្លូវរួច។ |
| Makes a clear plan out of a messy goal | ធ្វើផែនការច្បាស់លាស់ ពីគោលដៅដែលច្របូកច្របល់ |
| Thinks ahead to what will be needed | គិតទុកជាមុនពីអ្វីដែលនឹងត្រូវការ |
| Can be thrown when the plan changes | អាចភាន់ច្រឡំ នៅពេលផែនការផ្លាស់ប្តូរ |
| May over-plan something that could just be tried | អាចរៀបផែនការហួសហេតុ លើអ្វីដែលគ្រាន់តែសាកល្បងក៏បាន |
| Involve them early, before the plan is fixed. | ឱ្យពួកគេចូលរួមតាំងពីដំបូង មុនពេលផែនការត្រូវបានកំណត់។ |
| I like to plan the steps before I start. | ខ្ញុំចូលចិត្តរៀបផែនការជំហាននានា មុនពេលចាប់ផ្តើម។ |
| I think ahead about what we will need. | ខ្ញុំគិតទុកជាមុនពីអ្វីដែលយើងនឹងត្រូវការ។ |
| I enjoy putting tasks in the right order. | ខ្ញុំចូលចិត្តរៀបការងារតាមលំដាប់ត្រឹមត្រូវ។ |
| I make a plan for my week before it begins. | ខ្ញុំធ្វើផែនការសម្រាប់សប្តាហ៍របស់ខ្ញុំ មុនពេលវាចាប់ផ្តើម។ |
| I like having a daily routine. | ខ្ញុំចូលចិត្តមានទម្លាប់ប្រចាំថ្ងៃ។ |
| I keep my things and my schedule in order. | ខ្ញុំរក្សារបស់របរ និងកាលវិភាគរបស់ខ្ញុំឱ្យមានសណ្តាប់ធ្នាប់។ |
| Goal-Setter | អ្នកកំណត់គោលដៅ |
| Knows where they are going and stays on track. | ដឹងថាខ្លួនកំពុងទៅណា ហើយនៅលើផ្លូវត្រូវ។ |
| Goal-setters choose a clear target and keep moving towards it. They know what matters most today, say no to distractions, and help a team stop drifting and get where it said it would go. | អ្នកកំណត់គោលដៅ ជ្រើសរើសគោលដៅច្បាស់លាស់មួយ ហើយបន្តឆ្ពោះទៅរកវា។ ពួកគេដឹងពីអ្វីដែលសំខាន់បំផុតនៅថ្ងៃនេះ និយាយថាទេចំពោះការរំខាន ហើយជួយក្រុមឱ្យឈប់វង្វេង ហើយទៅដល់កន្លែងដែលខ្លួនបាននិយាយថានឹងទៅ។ |
| Keeps the team on track | ធ្វើឱ្យក្រុមនៅលើផ្លូវត្រូវ |
| Knows what matters most right now | ដឹងពីអ្វីដែលសំខាន់បំផុតនៅពេលនេះ |
| Can seem impatient with side conversations | អាចមើលទៅមិនអត់ធ្មត់ជាមួយការនិយាយក្រៅប្រធានបទ |
| May push past people to reach the goal | អាចរំលងមនុស្ស ដើម្បីទៅដល់គោលដៅ |
| Give them a clear goal, and let them help the team set priorities. | ផ្តល់ឱ្យពួកគេនូវគោលដៅច្បាស់លាស់ ហើយឱ្យពួកគេជួយក្រុមកំណត់អាទិភាព។ |
| I set clear goals for myself. | ខ្ញុំកំណត់គោលដៅច្បាស់លាស់សម្រាប់ខ្លួនឯង។ |
| I know what is most important for me to do today. | ខ្ញុំដឹងពីអ្វីដែលសំខាន់បំផុតសម្រាប់ខ្ញុំត្រូវធ្វើនៅថ្ងៃនេះ។ |
| I get frustrated when a meeting drifts off topic. | ខ្ញុំធុញថប់ នៅពេលការប្រជុំវង្វេងចេញពីប្រធានបទ។ |
| I say no to things that pull me away from my main goal. | ខ្ញុំនិយាយថាទេ ចំពោះអ្វីដែលទាញខ្ញុំចេញពីគោលដៅចម្បង។ |
| I check my progress towards my goals often. | ខ្ញុំពិនិត្យវឌ្ឍនភាពឆ្ពោះទៅគោលដៅរបស់ខ្ញុំជាញឹកញាប់។ |
| I keep going in one direction until I get there. | ខ្ញុំបន្តទៅមុខក្នុងទិសដៅតែមួយ រហូតដល់ខ្ញុំទៅដល់។ |
| Dependable | អ្នកគួរឱ្យទុកចិត្ត |
| Does what they said they would. | ធ្វើអ្វីដែលខ្លួនបាននិយាយថានឹងធ្វើ។ |
| Dependable people keep their word. When they say yes, it happens — on time and done properly. Others trust them with important things, because nothing falls through their hands. | អ្នកគួរឱ្យទុកចិត្ត រក្សាពាក្យសន្យា។ នៅពេលពួកគេនិយាយថាបាទ/ចាស វាកើតឡើង — ទាន់ពេល និងធ្វើបានត្រឹមត្រូវ។ អ្នកដទៃទុកចិត្តពួកគេលើរឿងសំខាន់ៗ ព្រោះគ្មានអ្វីធ្លាក់ចេញពីដៃពួកគេទេ។ |
| Keeps promises, big and small | រក្សាពាក្យសន្យា ទាំងធំទាំងតូច |
| Can be trusted with important things | អាចទុកចិត្តបានលើរឿងសំខាន់ៗ |
| Finds it hard to say no | ពិបាកនឹងបដិសេធ |
| Can carry too much without saying so | អាចទទួលបន្ទុកច្រើនពេក ដោយមិននិយាយប្រាប់ |
| Trust them with responsibility — and check they are not carrying too much. | ទុកចិត្តពួកគេនូវការទទួលខុសត្រូវ — ហើយពិនិត្យមើលថាពួកគេមិនទទួលបន្ទុកច្រើនពេក។ |
| When I say I will do something, I do it. | នៅពេលខ្ញុំនិយាយថានឹងធ្វើអ្វីមួយ ខ្ញុំធ្វើវា។ |
| People trust me with important responsibilities. | មនុស្សទុកចិត្តខ្ញុំលើការទទួលខុសត្រូវសំខាន់ៗ។ |
| I am usually on time and prepared. | ជាធម្មតា ខ្ញុំមកទាន់ពេល ហើយត្រៀមខ្លួនរួចរាល់។ |
| I keep my promises, even the small ones. | ខ្ញុំរក្សាពាក្យសន្យារបស់ខ្ញុំ ទោះបីជារឿងតូចៗក៏ដោយ។ |
| I feel responsible for what I have agreed to do. | ខ្ញុំមានអារម្មណ៍ទទួលខុសត្រូវចំពោះអ្វីដែលខ្ញុំបានយល់ព្រមធ្វើ។ |
| If I make a mistake, I make it right. | បើខ្ញុំធ្វើខុស ខ្ញុំកែវាឱ្យត្រូវវិញ។ |
| Problem-Solver | អ្នកដោះស្រាយបញ្ហា |
| Finds what is broken and makes it work. | រកឃើញអ្វីដែលខូច ហើយធ្វើឱ្យវាដំណើរការ។ |
| Problem-solvers are drawn to what is not working. They stay calm, find the real cause and fix it, and they feel most useful when something has gone wrong and needs sorting out. | អ្នកដោះស្រាយបញ្ហា ត្រូវបានទាក់ទាញទៅរកអ្វីដែលមិនដំណើរការ។ ពួកគេនៅស្ងប់ រកឃើញមូលហេតុពិត ហើយជួសជុលវា ហើយពួកគេមានអារម្មណ៍ថាមានប្រយោជន៍បំផុត នៅពេលមានអ្វីមួយខុស ហើយត្រូវការដោះស្រាយ។ |
| Stays calm and practical when things break | នៅស្ងប់ និងជាក់ស្តែង នៅពេលអ្វីៗខូច |
| Finds the real cause, not just the symptom | រកឃើញមូលហេតុពិត មិនមែនត្រឹមតែរោគសញ្ញា |
| Can see only problems and miss what is going well | អាចឃើញតែបញ្ហា ហើយមើលរំលងអ្វីដែលកំពុងដំណើរការល្អ |
| May fix things for someone who needed to be listened to | អាចជួសជុលរឿងឱ្យនរណាម្នាក់ ដែលគ្រាន់តែត្រូវការឱ្យគេស្តាប់ |
| Bring them the hard problem, not just the easy task. | នាំបញ្ហាពិបាកមកឱ្យពួកគេ មិនមែនត្រឹមតែការងារងាយៗ។ |
| I like finding out why something is not working. | ខ្ញុំចូលចិត្តស្វែងរកមូលហេតុដែលអ្វីមួយមិនដំណើរការ។ |
| I stay calm when something goes wrong. | ខ្ញុំនៅស្ងប់ នៅពេលមានអ្វីមួយខុស។ |
| I enjoy fixing problems other people have given up on. | ខ្ញុំចូលចិត្តដោះស្រាយបញ្ហា ដែលអ្នកដទៃបានបោះបង់ចោល។ |
| When there is a problem, I look for the real cause. | នៅពេលមានបញ្ហា ខ្ញុំស្វែងរកមូលហេតុពិត។ |
| I enjoy repairing what is broken — a machine, a plan or a relationship. | ខ្ញុំចូលចិត្តជួសជុលអ្វីដែលខូច — ម៉ាស៊ីន ផែនការ ឬទំនាក់ទំនង។ |
| I like to be the one people call when something breaks. | ខ្ញុំចូលចិត្តជាអ្នកដែលមនុស្សហៅ នៅពេលមានអ្វីមួយខូច។ |
| Starter | អ្នកចាប់ផ្តើម |
| Gets things moving. | ធ្វើឱ្យអ្វីៗចាប់ផ្តើមដំណើរការ។ |
| Starters would rather begin than keep discussing. They turn talk into action, get the first step taken, and give a team the push it needs to stop waiting and start. | អ្នកចាប់ផ្តើម ចូលចិត្តចាប់ផ្តើមធ្វើ ជាជាងបន្តពិភាក្សា។ ពួកគេប្តូរការនិយាយទៅជាសកម្មភាព ធ្វើឱ្យជំហានដំបូងកើតឡើង ហើយផ្តល់ឱ្យក្រុមនូវការជំរុញដែលវាត្រូវការ ដើម្បីឈប់រង់ចាំ ហើយចាប់ផ្តើម។ |
| Turns talk into action | ប្តូរការនិយាយទៅជាសកម្មភាព |
| Gives a stuck team momentum | ផ្តល់សន្ទុះដល់ក្រុមដែលជាប់គាំង |
| Can start before the plan is ready | អាចចាប់ផ្តើម មុនពេលផែនការរួចរាល់ |
| May lose interest once the start is over | អាចបាត់ចំណាប់អារម្មណ៍ នៅពេលការចាប់ផ្តើមបានកន្លងផុត |
| Let them launch things — and pair them with someone who finishes well. | ឱ្យពួកគេចាប់ផ្តើមគម្រោង — ហើយផ្គូផ្គងពួកគេជាមួយអ្នកដែលចេះបញ្ចប់ការងារបានល្អ។ |
| I would rather start doing something than keep talking about it. | ខ្ញុំចូលចិត្តចាប់ផ្តើមធ្វើអ្វីមួយ ជាជាងបន្តនិយាយពីវា។ |
| I get things moving when a group is stuck. | ខ្ញុំធ្វើឱ្យអ្វីៗចាប់ផ្តើម នៅពេលក្រុមជាប់គាំង។ |
| I like being the first to try something new. | ខ្ញុំចូលចិត្តជាអ្នកដំបូងដែលសាកល្បងអ្វីថ្មី។ |
| I get impatient when we wait too long to begin. | ខ្ញុំអន្ទះអន្ទែង នៅពេលយើងរង់ចាំយូរពេកមុននឹងចាប់ផ្តើម។ |
| Once a decision is made, I want to act on it now. | នៅពេលការសម្រេចចិត្តត្រូវបានធ្វើរួច ខ្ញុំចង់ធ្វើសកម្មភាពភ្លាម។ |
| I learn by starting, then adjusting as I go. | ខ្ញុំរៀនដោយចាប់ផ្តើមធ្វើ រួចកែតម្រូវតាមផ្លូវ។ |
| Take-Charge | អ្នកទទួលបន្ទុកដឹកនាំ |
| Steps up and leads when a call is needed. | ឈានមុខ ហើយដឹកនាំ នៅពេលត្រូវការការសម្រេចចិត្ត។ |
| Take-charge people are comfortable leading and making decisions, even hard ones, even without every answer. When a team is stuck, they step forward, weigh the options quickly and choose, so everyone can move. | អ្នកទទួលបន្ទុកដឹកនាំ មានភាពស្រួលក្នុងការដឹកនាំ និងការសម្រេចចិត្ត ទោះបីជាការសម្រេចចិត្តពិបាក ហើយទោះបីជាមិនមានចម្លើយគ្រប់យ៉ាងក៏ដោយ។ នៅពេលក្រុមជាប់គាំង ពួកគេឈានមុខ ថ្លឹងថ្លែងជម្រើសយ៉ាងរហ័ស ហើយជ្រើសរើស ដើម្បីឱ្យមនុស្សគ្រប់គ្នាអាចបន្តទៅមុខ។ |
| Makes hard calls under pressure | សម្រេចចិត្តលើរឿងពិបាក ក្រោមសម្ពាធ |
| Helps a stuck team choose | ជួយក្រុមដែលជាប់គាំងឱ្យជ្រើសរើស |
| Can decide before others feel heard | អាចសម្រេចចិត្ត មុនពេលអ្នកដទៃមានអារម្មណ៍ថាគេបានស្តាប់ |
| May come across as forceful | អាចមើលទៅដូចជាខ្លាំងពេក |
| Give them the decision — and ask them to explain it with care. | ឱ្យពួកគេធ្វើការសម្រេចចិត្ត — ហើយសុំឱ្យពួកគេពន្យល់វាដោយយកចិត្តទុកដាក់។ |
| I am comfortable making hard decisions. | ខ្ញុំមានភាពស្រួលក្នុងការសម្រេចចិត្តលើរឿងពិបាក។ |
| When a group cannot decide, I help them choose. | នៅពេលក្រុមមិនអាចសម្រេចចិត្តបាន ខ្ញុំជួយពួកគេជ្រើសរើស។ |
| I can make a decision without having every answer. | ខ្ញុំអាចសម្រេចចិត្ត ដោយមិនចាំបាច់មានចម្លើយគ្រប់យ៉ាង។ |
| People look to me to make the call. | មនុស្សរំពឹងឱ្យខ្ញុំធ្វើការសម្រេចចិត្ត។ |
| I am not afraid to take charge. | ខ្ញុំមិនខ្លាចទទួលបន្ទុកដឹកនាំទេ។ |
| I tell people what I really think, even when it is hard to hear. | ខ្ញុំប្រាប់មនុស្សពីអ្វីដែលខ្ញុំគិតពិតប្រាកដ ទោះបីជាវាពិបាកស្តាប់ក៏ដោយ។ |
| Voice | សំឡេង |
| Says what needs saying, clearly. | និយាយអ្វីដែលត្រូវនិយាយ យ៉ាងច្បាស់។ |
| Voices put things into words. They explain clearly, speak up when something needs to be said, and help a room understand what is going on. People often remember what a Voice said. | អ្នកជាសំឡេង ដាក់អ្វីៗជាពាក្យសម្តី។ ពួកគេពន្យល់យ៉ាងច្បាស់ និយាយឡើង នៅពេលមានអ្វីត្រូវនិយាយ ហើយជួយឱ្យមនុស្សក្នុងបន្ទប់យល់ពីអ្វីដែលកំពុងកើតឡើង។ មនុស្សជាញឹកញាប់ចងចាំអ្វីដែលអ្នកជាសំឡេងបាននិយាយ។ |
| Explains things clearly | ពន្យល់អ្វីៗយ៉ាងច្បាស់ |
| Speaks up when others stay quiet | និយាយឡើង នៅពេលអ្នកដទៃនៅស្ងៀម |
| Can talk before listening | អាចនិយាយមុនពេលស្តាប់ |
| May fill a silence someone else needed | អាចបំពេញភាពស្ងៀមស្ងាត់ ដែលនរណាម្នាក់ផ្សេងទៀតត្រូវការ |
| Give them the message to carry — and time to listen first. | ឱ្យពួកគេនាំសារ — ហើយឱ្យពេលពួកគេស្តាប់ជាមុនសិន។ |
| I can explain things clearly so people understand. | ខ្ញុំអាចពន្យល់អ្វីៗឱ្យច្បាស់ ដើម្បីឱ្យមនុស្សយល់។ |
| I speak up when something needs to be said. | ខ្ញុំនិយាយឡើង នៅពេលមានអ្វីមួយត្រូវនិយាយ។ |
| I enjoy speaking in front of a group. | ខ្ញុំចូលចិត្តនិយាយនៅមុខក្រុម។ |
| People often remember what I said. | មនុស្សជាញឹកញាប់ចងចាំអ្វីដែលខ្ញុំបាននិយាយ។ |
| I enjoy telling people about our work. | ខ្ញុំចូលចិត្តប្រាប់មនុស្សអំពីការងាររបស់យើង។ |
| I like putting ideas into words people will remember. | ខ្ញុំចូលចិត្តដាក់គំនិតជាពាក្យសម្តីដែលមនុស្សនឹងចងចាំ។ |
| Pace-Setter | អ្នកកំណត់ល្បឿន |
| Measures up and aims to be the best. | វាស់វែងខ្លួនឯង ហើយប្រាថ្នាធ្វើឱ្យល្អបំផុត។ |
| Pace-setters notice how they measure up and want to do better than before, and often better than others. They love a clear score and a challenge, and their drive lifts the standard for everyone around them. | អ្នកកំណត់ល្បឿន កត់សម្គាល់ពីរបៀបដែលពួកគេប្រៀបធៀប ហើយចង់ធ្វើបានល្អជាងមុន ហើយជាញឹកញាប់ល្អជាងអ្នកដទៃ។ ពួកគេស្រឡាញ់ពិន្ទុច្បាស់លាស់ និងការប្រកួតប្រជែង ហើយកម្លាំងជំរុញរបស់ពួកគេ លើកកម្ពស់ស្តង់ដារសម្រាប់មនុស្សគ្រប់គ្នាជុំវិញពួកគេ។ |
| Raises the standard for the team | លើកកម្ពស់ស្តង់ដារសម្រាប់ក្រុម |
| Thrives on a challenge | រីកចម្រើនដោយការប្រកួតប្រជែង |
| Can take a loss too personally | អាចយកការចាញ់មកគិតជារឿងផ្ទាល់ខ្លួនពេក |
| May turn teamwork into a contest | អាចប្តូរការធ្វើការជាក្រុមទៅជាការប្រកួត |
| Give them a clear measure and a worthy challenge — and let them celebrate the team’s wins. | ផ្តល់ឱ្យពួកគេនូវរង្វាស់ច្បាស់លាស់ និងការប្រកួតប្រជែងដែលមានតម្លៃ — ហើយឱ្យពួកគេអបអរជ័យជម្នះរបស់ក្រុម។ |
| I like to know how my work compares with others. | ខ្ញុំចូលចិត្តដឹងថាការងាររបស់ខ្ញុំប្រៀបធៀបនឹងអ្នកដទៃយ៉ាងដូចម្តេច។ |
| I want to be the best at what I do. | ខ្ញុំចង់ពូកែបំផុតក្នុងអ្វីដែលខ្ញុំធ្វើ។ |
| I enjoy a challenge with a clear score. | ខ្ញុំចូលចិត្តការប្រកួតប្រជែងដែលមានពិន្ទុច្បាស់លាស់។ |
| I work harder when there is something to win. | ខ្ញុំធ្វើការខ្លាំងជាង នៅពេលមានអ្វីមួយត្រូវឈ្នះ។ |
| I keep track of my results. | ខ្ញុំតាមដានលទ្ធផលរបស់ខ្ញុំ។ |
| I do not like to lose. | ខ្ញុំមិនចូលចិត្តចាញ់ទេ។ |
| Improver | អ្នកកែលម្អ |
| Makes good things better. | ធ្វើឱ្យរបស់ល្អកាន់តែល្អ។ |
| Improvers notice how something could work better, and they cannot leave it alone. They polish, refine and raise the standard, and they help a team move from good enough to excellent. | អ្នកកែលម្អ កត់សម្គាល់ពីរបៀបដែលអ្វីមួយអាចដំណើរការល្អជាងនេះ ហើយពួកគេមិនអាចទុកវាចោលបានទេ។ ពួកគេខាត់ កែលម្អ និងលើកកម្ពស់ស្តង់ដារ ហើយពួកគេជួយក្រុមឱ្យផ្លាស់ពី "ល្អគ្រប់គ្រាន់" ទៅ "ល្អឥតខ្ចោះ"។ |
| Raises the quality of what the team does | លើកកម្ពស់គុណភាពនៃអ្វីដែលក្រុមធ្វើ |
| Sees small changes that make a big difference | ឃើញការផ្លាស់ប្តូរតូចៗដែលធ្វើឱ្យមានភាពខុសគ្នាធំ |
| Can struggle to call something finished | អាចពិបាកនិយាយថាអ្វីមួយបានចប់ហើយ |
| May seem critical of other people's work | អាចមើលទៅដូចជារិះគន់ការងាររបស់អ្នកដទៃ |
| Ask them to make one thing excellent. | សុំឱ្យពួកគេធ្វើឱ្យរបស់មួយល្អឥតខ្ចោះ។ |
| I notice how things could be done better. | ខ្ញុំកត់សម្គាល់ពីរបៀបដែលអ្វីៗអាចធ្វើបានល្អជាងនេះ។ |
| I like to take something good and make it excellent. | ខ្ញុំចូលចិត្តយករបស់ល្អមួយ ហើយធ្វើឱ្យវាល្អឥតខ្ចោះ។ |
| I care a lot about quality. | ខ្ញុំយកចិត្តទុកដាក់ខ្លាំងលើគុណភាព។ |
| I enjoy polishing work until it is just right. | ខ្ញុំចូលចិត្តខាត់ការងារ រហូតដល់វាត្រឹមត្រូវល្អ។ |
| I would rather grow what I am good at than fix what I am weak at. | ខ្ញុំចូលចិត្តពង្រីកអ្វីដែលខ្ញុំពូកែ ជាជាងជួសជុលអ្វីដែលខ្ញុំខ្សោយ។ |
| Average is not good enough for me. | កម្រិតមធ្យម មិនគ្រប់គ្រាន់សម្រាប់ខ្ញុំទេ។ |
| Confident | អ្នកមានទំនុកចិត្ត |
| Steady and sure of their direction. | នឹងនរ និងប្រាកដពីទិសដៅរបស់ខ្លួន។ |
| Confident people trust their own judgment. They can step into the unknown, make up their mind without needing others to agree, and stay steady under pressure — which helps others feel steady too. | អ្នកមានទំនុកចិត្ត ទុកចិត្តលើការវិនិច្ឆ័យរបស់ខ្លួន។ ពួកគេអាចឈានចូលទៅក្នុងអ្វីដែលមិនស្គាល់ សម្រេចចិត្តដោយមិនចាំបាច់ឱ្យអ្នកដទៃយល់ព្រម ហើយនៅនឹងនរក្រោមសម្ពាធ — ដែលជួយឱ្យអ្នកដទៃមានអារម្មណ៍នឹងនរដែរ។ |
| Steady under pressure | នឹងនរក្រោមសម្ពាធ |
| Willing to step into the unknown | ហ៊ានឈានចូលទៅក្នុងអ្វីដែលមិនស្គាល់ |
| Can seem not to need others' input | អាចមើលទៅដូចជាមិនត្រូវការយោបល់ពីអ្នកដទៃ |
| May find it hard to admit being unsure | អាចពិបាកទទួលស្គាល់ថាមិនប្រាកដ |
| Let them go first into the new and uncertain — and ask them to invite others’ views. | ឱ្យពួកគេទៅមុនគេក្នុងអ្វីដែលថ្មី និងមិនប្រាកដ — ហើយសុំឱ្យពួកគេអញ្ជើញយោបល់ពីអ្នកដទៃ។ |
| I trust my own judgment. | ខ្ញុំទុកចិត្តលើការវិនិច្ឆ័យរបស់ខ្ញុំ។ |
| I stay calm and sure of myself under pressure. | ខ្ញុំនៅស្ងប់ និងប្រាកដក្នុងខ្លួនឯងក្រោមសម្ពាធ។ |
| I am willing to try something no one has done before. | ខ្ញុំហ៊ានសាកល្បងអ្វីដែលគ្មាននរណាធ្លាប់ធ្វើ។ |
| I do not need others to agree with me before I act. | ខ្ញុំមិនចាំបាច់ឱ្យអ្នកដទៃយល់ស្របជាមួយខ្ញុំ មុនពេលខ្ញុំធ្វើទេ។ |
| I know what I am good at. | ខ្ញុំដឹងថាខ្ញុំពូកែអ្វី។ |
| I feel sure God can use me, even in hard places. | ខ្ញុំប្រាកដថាព្រះអាចប្រើខ្ញុំ ទោះនៅកន្លែងពិបាកក៏ដោយ។ |
| Difference-Maker | អ្នកបង្កើតភាពខុសគ្នា |
| Wants their life to count. | ចង់ឱ្យជីវិតរបស់ខ្លួនមានតម្លៃ។ |
| Difference-makers want to do work that matters and that people will remember. They aim high, take on big responsibility, and are willing to be seen, because they want their life to make a real mark for good. | អ្នកបង្កើតភាពខុសគ្នា ចង់ធ្វើការងារដែលសំខាន់ ហើយដែលមនុស្សនឹងចងចាំ។ ពួកគេប្រាថ្នាខ្ពស់ ទទួលយកការទទួលខុសត្រូវធំ ហើយហ៊ានឱ្យគេឃើញ ព្រោះពួកគេចង់ឱ្យជីវិតរបស់ពួកគេបន្សល់ទុកស្នាមល្អពិតប្រាកដ។ |
| Takes on big, important work | ទទួលយកការងារធំ និងសំខាន់ |
| Brings courage and ambition | នាំមកនូវភាពក្លាហាន និងមហិច្ឆតា |
| Can depend too much on praise | អាចពឹងលើការសរសើរច្រើនពេក |
| May feel low when their work goes unnoticed | អាចមានអារម្មណ៍ធ្លាក់ចុះ នៅពេលការងាររបស់ពួកគេមិនត្រូវបានគេកត់សម្គាល់ |
| Give them something big that matters — and thank them for it by name. | ផ្តល់ឱ្យពួកគេនូវអ្វីធំដែលសំខាន់ — ហើយអរគុណពួកគេដោយហៅឈ្មោះ។ |
| I want my life to make a real difference. | ខ្ញុំចង់ឱ្យជីវិតរបស់ខ្ញុំបង្កើតភាពខុសគ្នាពិតប្រាកដ។ |
| I want to be known for doing important work. | ខ្ញុំចង់ត្រូវបានគេស្គាល់ថាធ្វើការងារសំខាន់។ |
| I aim high in what I try to do. | ខ្ញុំប្រាថ្នាខ្ពស់ក្នុងអ្វីដែលខ្ញុំព្យាយាមធ្វើ។ |
| I like to be trusted with big responsibility. | ខ្ញុំចូលចិត្តត្រូវបានគេទុកចិត្តលើការទទួលខុសត្រូវធំ។ |
| It matters to me that my work is noticed. | វាសំខាន់សម្រាប់ខ្ញុំ ដែលការងាររបស់ខ្ញុំត្រូវបានគេកត់សម្គាល់។ |
| I want to leave something that lasts. | ខ្ញុំចង់បន្សល់ទុកអ្វីមួយដែលស្ថិតស្ថេរ។ |
| Friend-Maker | អ្នករកមិត្ត |
| Turns strangers into friends. | ប្តូរមនុស្សចម្លែកឱ្យក្លាយជាមិត្ត។ |
| Friend-makers love meeting new people. They break the ice, remember names, and win people over quickly, and doors open for a team because a Friend-Maker walked through them first. | អ្នករកមិត្ត ស្រឡាញ់ការជួបមនុស្សថ្មី។ ពួកគេបំបែកភាពស្ងៀមស្ងាត់ ចងចាំឈ្មោះ ហើយទាក់ទាញចិត្តមនុស្សបានយ៉ាងរហ័ស ហើយទ្វារបើកចំហសម្រាប់ក្រុម ព្រោះអ្នករកមិត្តបានដើរចូលមុនគេ។ |
| Builds new connections quickly | បង្កើតទំនាក់ទំនងថ្មីៗយ៉ាងរហ័ស |
| Makes visitors and partners feel at ease | ធ្វើឱ្យភ្ញៀវ និងដៃគូមានអារម្មណ៍ស្រួល |
| Can have many friends but few deep ones | អាចមានមិត្តច្រើន តែមិត្តជិតស្និទ្ធតិច |
| May lose energy with no new people around | អាចអស់កម្លាំង នៅពេលគ្មានមនុស្សថ្មីនៅជុំវិញ |
| Send them to meet new people — visitors, churches, partners. | ផ្ញើពួកគេទៅជួបមនុស្សថ្មី — ភ្ញៀវ ព្រះវិហារ ដៃគូ។ |
| I enjoy meeting new people. | ខ្ញុំចូលចិត្តជួបមនុស្សថ្មី។ |
| I can start a conversation with a stranger easily. | ខ្ញុំអាចចាប់ផ្តើមការសន្ទនាជាមួយមនុស្សចម្លែកបានយ៉ាងងាយ។ |
| I remember people’s names. | ខ្ញុំចងចាំឈ្មោះមនុស្ស។ |
| I like to win people over. | ខ្ញុំចូលចិត្តទាក់ទាញចិត្តមនុស្ស។ |
| I feel at home at a big event full of people. | ខ្ញុំមានអារម្មណ៍ដូចនៅផ្ទះ នៅក្នុងកម្មវិធីធំដែលមានមនុស្សច្រើន។ |
| I know people in many different places. | ខ្ញុំស្គាល់មនុស្សនៅកន្លែងផ្សេងៗជាច្រើន។ |
| Flexible | អ្នកបត់បែន |
| Goes with the flow. | ដើរតាមលំហូរ។ |
| Flexible people live in the present and adjust easily. When the day changes — and in ministry it often does — they take it in their stride, stay calm and help others keep going. | អ្នកបត់បែន រស់នៅក្នុងពេលបច្ចុប្បន្ន ហើយកែតម្រូវខ្លួនបានយ៉ាងងាយ។ នៅពេលថ្ងៃមួយផ្លាស់ប្តូរ — ហើយក្នុងការងារបម្រើ វាតែងតែផ្លាស់ប្តូរ — ពួកគេទទួលយកវាដោយស្ងប់ស្ងាត់ ហើយជួយអ្នកដទៃឱ្យបន្តទៅមុខ។ |
| Calm when plans change | ស្ងប់ស្ងាត់ នៅពេលផែនការផ្លាស់ប្តូរ |
| Responds well to what each moment needs | ឆ្លើយតបបានល្អចំពោះអ្វីដែលពេលនីមួយៗត្រូវការ |
| Can find long-term planning dull | អាចយល់ថាការរៀបផែនការរយៈពេលវែងគួរឱ្យធុញ |
| May let others’ plans fill their whole day | អាចឱ្យផែនការរបស់អ្នកដទៃពេញថ្ងៃទាំងមូលរបស់ពួកគេ |
| Put them where the day is unpredictable. | ដាក់ពួកគេនៅកន្លែងដែលថ្ងៃមិនអាចទាយទុកបាន។ |
| I am comfortable when plans change at the last minute. | ខ្ញុំមានភាពស្រួល នៅពេលផែនការផ្លាស់ប្តូរនៅនាទីចុងក្រោយ។ |
| I take each day as it comes. | ខ្ញុំទទួលយកថ្ងៃនីមួយៗតាមដែលវាមក។ |
| I stay calm when things are unpredictable. | ខ្ញុំនៅស្ងប់ នៅពេលអ្វីៗមិនអាចទាយទុកបាន។ |
| I can change what I am doing quickly when something else is needed. | ខ្ញុំអាចប្តូរអ្វីដែលខ្ញុំកំពុងធ្វើបានយ៉ាងរហ័ស នៅពេលត្រូវការអ្វីផ្សេង។ |
| I do not mind interruptions. | ខ្ញុំមិនខ្វល់នឹងការរំខានទេ។ |
| I enjoy days when I do not know what will happen. | ខ្ញុំចូលចិត្តថ្ងៃដែលខ្ញុំមិនដឹងថានឹងមានអ្វីកើតឡើង។ |
| Weaver | អ្នកតភ្ជាប់ |
| Sees how everything is connected. | ឃើញពីរបៀបដែលអ្វីៗទាំងអស់ភ្ជាប់គ្នា។ |
| Weavers believe things happen for a reason and that people are joined in ways we cannot always see. They notice God’s hand across different lives and events, and they help a team feel part of something bigger than itself. | អ្នកតភ្ជាប់ ជឿថាអ្វីៗកើតឡើងដោយមានហេតុផល ហើយមនុស្សត្រូវបានភ្ជាប់គ្នាតាមរបៀបដែលយើងមិនតែងតែមើលឃើញ។ ពួកគេកត់សម្គាល់ព្រះហស្តរបស់ព្រះ ក្នុងជីវិត និងព្រឹត្តិការណ៍ផ្សេងៗ ហើយជួយក្រុមឱ្យមានអារម្មណ៍ថាជាផ្នែកមួយនៃអ្វីដែលធំជាងខ្លួន។ |
| Helps people see they belong to something bigger | ជួយមនុស្សឱ្យឃើញថាពួកគេជាផ្នែកមួយនៃអ្វីដែលធំជាង |
| Brings hope and faith in hard times | នាំក្តីសង្ឃឹម និងជំនឿក្នុងពេលលំបាក |
| Can be hard to pin down to practical details | អាចពិបាកផ្តោតលើព័ត៌មានលម្អិតជាក់ស្តែង |
| May accept things that should be challenged | អាចទទួលយករឿងដែលគួរតែជំទាស់ |
| Ask them to help the team see God’s bigger story in the work. | សុំឱ្យពួកគេជួយក្រុមឱ្យឃើញរឿងរ៉ាវដ៏ធំរបស់ព្រះក្នុងការងារ។ |
| I believe things happen for a reason. | ខ្ញុំជឿថាអ្វីៗកើតឡើងដោយមានហេតុផល។ |
| I see how different people and events are connected. | ខ្ញុំឃើញពីរបៀបដែលមនុស្ស និងព្រឹត្តិការណ៍ផ្សេងៗភ្ជាប់គ្នា។ |
| I often notice God at work in ordinary moments. | ខ្ញុំតែងតែកត់សម្គាល់ឃើញព្រះកំពុងធ្វើការក្នុងពេលវេលាធម្មតា។ |
| I feel connected to people I have never met. | ខ្ញុំមានអារម្មណ៍ភ្ជាប់ជាមួយមនុស្សដែលខ្ញុំមិនធ្លាប់ជួប។ |
| I believe we all need each other. | ខ្ញុំជឿថាយើងទាំងអស់គ្នាត្រូវការគ្នាទៅវិញទៅមក។ |
| I see small things as part of a bigger story. | ខ្ញុំមើលឃើញរឿងតូចៗជាផ្នែកមួយនៃរឿងរ៉ាវដ៏ធំ។ |
| Mentor | អ្នកណែនាំ |
| Helps people grow, step by step. | ជួយមនុស្សឱ្យលូតលាស់ មួយជំហានម្តងៗ។ |
| Mentors see potential in people and love helping it grow. They notice small progress, give patient guidance, and find deep joy in watching someone become more than they were. | អ្នកណែនាំ ឃើញសក្តានុពលក្នុងមនុស្ស ហើយស្រឡាញ់ការជួយឱ្យវាលូតលាស់។ ពួកគេកត់សម្គាល់វឌ្ឍនភាពតូចៗ ផ្តល់ការណែនាំដោយអត់ធ្មត់ ហើយរកឃើញអំណរដ៏ជ្រាលជ្រៅ ក្នុងការមើលនរណាម្នាក់ក្លាយជាច្រើនជាងអ្វីដែលពួកគេធ្លាប់ជា។ |
| Sees and grows potential in people | ឃើញ ហើយបណ្តុះសក្តានុពលក្នុងមនុស្ស |
| Patient with slow progress | អត់ធ្មត់ជាមួយវឌ្ឍនភាពយឺត |
| Can keep investing in someone who is not ready | អាចបន្តវិនិយោគលើនរណាម្នាក់ដែលមិនទាន់រួចរាល់ |
| May neglect their own growth | អាចមិនយកចិត្តទុកដាក់លើការលូតលាស់ផ្ទាល់ខ្លួន |
| Give them someone to walk with. | ឱ្យពួកគេមាននរណាម្នាក់ដើម្បីដើរជាមួយ។ |
| I enjoy helping someone grow over time. | ខ្ញុំចូលចិត្តជួយនរណាម្នាក់ឱ្យលូតលាស់តាមពេលវេលា។ |
| I notice small progress in people. | ខ្ញុំកត់សម្គាល់វឌ្ឍនភាពតូចៗក្នុងមនុស្ស។ |
| I am patient when someone learns slowly. | ខ្ញុំអត់ធ្មត់ នៅពេលនរណាម្នាក់រៀនយឺត។ |
| It gives me joy to see someone become more capable. | វាផ្តល់អំណរដល់ខ្ញុំ ក្នុងការឃើញនរណាម្នាក់កាន់តែមានសមត្ថភាព។ |
| I encourage people to try things they think they cannot do. | ខ្ញុំលើកទឹកចិត្តមនុស្សឱ្យសាកល្បងអ្វីដែលពួកគេគិតថាធ្វើមិនបាន។ |
| I love to see people discover what they are good at. | ខ្ញុំស្រឡាញ់ការឃើញមនុស្សរកឃើញអ្វីដែលពួកគេពូកែ។ |
| Comforter | អ្នកលួងលោម |
| Feels what others are feeling. | មានអារម្មណ៍ពីអ្វីដែលអ្នកដទៃកំពុងមានអារម្មណ៍។ |
| Comforters sense other people’s feelings almost as their own. They know when someone is hurting, find the right words or simply stay close, and people feel understood with them. | អ្នកលួងលោម ដឹងពីអារម្មណ៍របស់អ្នកដទៃស្ទើរតែដូចជាអារម្មណ៍របស់ខ្លួនឯង។ ពួកគេដឹងនៅពេលនរណាម្នាក់កំពុងឈឺចាប់ រកពាក្យត្រឹមត្រូវ ឬគ្រាន់តែនៅក្បែរ ហើយមនុស្សមានអារម្មណ៍ថាត្រូវបានយល់ចិត្ត នៅពេលនៅជាមួយពួកគេ។ |
| Senses how people really feel | ដឹងពីអារម្មណ៍ពិតរបស់មនុស្ស |
| Brings comfort in hard times | នាំការលួងលោមក្នុងពេលលំបាក |
| Can carry other people’s pain as their own | អាចទទួលយកការឈឺចាប់របស់អ្នកដទៃដូចជារបស់ខ្លួន |
| May find hard decisions painful because of how others will feel | អាចយល់ថាការសម្រេចចិត្តពិបាកគឺឈឺចាប់ ដោយសារអារម្មណ៍របស់អ្នកដទៃ |
| Send them to the person who is hurting — and make sure they are cared for too. | ផ្ញើពួកគេទៅកាន់មនុស្សដែលកំពុងឈឺចាប់ — ហើយធ្វើឱ្យប្រាកដថាពួកគេក៏ត្រូវបានគេយកចិត្តទុកដាក់ដែរ។ |
| I can feel what other people are feeling. | ខ្ញុំអាចមានអារម្មណ៍ពីអ្វីដែលអ្នកដទៃកំពុងមានអារម្មណ៍។ |
| I often know someone is hurting before they say it. | ខ្ញុំតែងតែដឹងថានរណាម្នាក់កំពុងឈឺចាប់ មុនពេលពួកគេនិយាយ។ |
| I laugh or cry easily with others. | ខ្ញុំងាយនឹងសើច ឬយំជាមួយអ្នកដទៃ។ |
| People come to me when they are sad. | មនុស្សមករកខ្ញុំ នៅពេលពួកគេកើតទុក្ខ។ |
| I find the right words to comfort someone. | ខ្ញុំរកពាក្យត្រឹមត្រូវដើម្បីលួងលោមនរណាម្នាក់។ |
| I understand why people feel the way they do. | ខ្ញុំយល់ពីមូលហេតុដែលមនុស្សមានអារម្មណ៍បែបនោះ។ |
| Peacemaker | អ្នកផ្សះផ្សា |
| Brings people back together. | នាំមនុស្សឱ្យត្រឡប់មករួមគ្នាវិញ។ |
| Peacemakers notice tension early and work to heal it. They look for common ground, calm hard conversations, and help people who disagree keep working and living together. | អ្នកផ្សះផ្សា កត់សម្គាល់ភាពតានតឹងតាំងពីដំបូង ហើយខិតខំព្យាបាលវា។ ពួកគេស្វែងរកចំណុចរួម ធ្វើឱ្យការសន្ទនាពិបាកៗស្ងប់ ហើយជួយមនុស្សដែលមិនយល់ស្របគ្នា ឱ្យបន្តធ្វើការ និងរស់នៅជាមួយគ្នា។ |
| Calms tension and finds common ground | ធ្វើឱ្យភាពតានតឹងស្ងប់ ហើយរកចំណុចរួម |
| Helps people repair relationships | ជួយមនុស្សជួសជុលទំនាក់ទំនង |
| Can avoid a conflict that needs facing | អាចជៀសវាងជម្លោះដែលត្រូវតែប្រឈមមុខ |
| May keep the peace at their own cost | អាចរក្សាសន្តិភាព ដោយខាតបង់ខ្លួនឯង |
| Include them in hard conversations — and let them say hard things too. | ឱ្យពួកគេចូលរួមក្នុងការសន្ទនាពិបាកៗ — ហើយឱ្យពួកគេនិយាយរឿងពិបាកៗផងដែរ។ |
| I notice tension between people quickly. | ខ្ញុំកត់សម្គាល់ភាពតានតឹងរវាងមនុស្សយ៉ាងរហ័ស។ |
| I help people who disagree understand each other. | ខ្ញុំជួយមនុស្សដែលមិនយល់ស្របគ្នា ឱ្យយល់ពីគ្នាទៅវិញទៅមក។ |
| I work to restore relationships after a conflict. | ខ្ញុំខិតខំស្តារទំនាក់ទំនងឡើងវិញ បន្ទាប់ពីមានជម្លោះ។ |
| I look for what people agree on. | ខ្ញុំស្វែងរកអ្វីដែលមនុស្សយល់ស្របគ្នា។ |
| I do not like arguments. | ខ្ញុំមិនចូលចិត្តការឈ្លោះប្រកែកគ្នាទេ។ |
| I help a group find a way forward everyone can accept. | ខ្ញុំជួយក្រុមរកផ្លូវទៅមុខ ដែលមនុស្សគ្រប់គ្នាអាចទទួលយកបាន។ |
| Welcomer | អ្នកស្វាគមន៍ |
| Makes sure nobody is left out. | ធ្វើឱ្យប្រាកដថាគ្មាននរណាម្នាក់ត្រូវបានទុកចោល។ |
| Welcomers notice who is on the edge and bring them in. New people, shy people, visitors — a Welcomer makes each one feel they belong, and a community is warmer because of them. | អ្នកស្វាគមន៍ កត់សម្គាល់អ្នកដែលនៅខាងក្រៅ ហើយនាំពួកគេចូលមក។ មនុស្សថ្មី មនុស្សខ្មាស់អៀន ភ្ញៀវ — អ្នកស្វាគមន៍ធ្វើឱ្យម្នាក់ៗមានអារម្មណ៍ថាពួកគេជាផ្នែកមួយ ហើយសហគមន៍កក់ក្តៅជាងមុន ដោយសារពួកគេ។ |
| Notices and includes the person on the edge | កត់សម្គាល់ ហើយនាំអ្នកដែលនៅខាងក្រៅចូលមក |
| Makes newcomers feel at home | ធ្វើឱ្យអ្នកមកថ្មីមានអារម្មណ៍ដូចនៅផ្ទះ |
| Can spread themselves too thin | អាចបែងចែកខ្លួនឯងស្តើងពេក |
| May feel hurt when others do not include people | អាចឈឺចិត្ត នៅពេលអ្នកដទៃមិនរាប់បញ្ចូលមនុស្ស |
| Put them where new people arrive. | ដាក់ពួកគេនៅកន្លែងដែលមនុស្សថ្មីមកដល់។ |
| I notice when someone is left out. | ខ្ញុំកត់សម្គាល់ នៅពេលនរណាម្នាក់ត្រូវបានទុកចោល។ |
| I enjoy making new people feel welcome. | ខ្ញុំចូលចិត្តធ្វើឱ្យមនុស្សថ្មីមានអារម្មណ៍ថាត្រូវបានស្វាគមន៍។ |
| I invite others to join in. | ខ្ញុំអញ្ជើញអ្នកដទៃឱ្យចូលរួម។ |
| I want everyone in a group to feel they belong. | ខ្ញុំចង់ឱ្យមនុស្សគ្រប់គ្នាក្នុងក្រុម មានអារម្មណ៍ថាពួកគេជាផ្នែកមួយ។ |
| I include people who are different from me. | ខ្ញុំរាប់បញ្ចូលមនុស្សដែលខុសពីខ្ញុំ។ |
| There is always room for one more with me. | ជាមួយខ្ញុំ តែងតែមានកន្លែងសម្រាប់ម្នាក់ទៀត។ |
| Noticer | អ្នកសង្កេត |
| Sees what is special in each person. | ឃើញអ្វីដែលពិសេសក្នុងមនុស្សម្នាក់ៗ។ |
| Noticers see each person as different. They pick up what makes someone tick — what they love, how they learn, what they need — and they help a team put the right person in the right place. | អ្នកសង្កេត មើលឃើញមនុស្សម្នាក់ៗថាខុសៗគ្នា។ ពួកគេដឹងពីអ្វីដែលជំរុញនរណាម្នាក់ — អ្វីដែលពួកគេស្រឡាញ់ របៀបដែលពួកគេរៀន អ្វីដែលពួកគេត្រូវការ — ហើយពួកគេជួយក្រុមដាក់មនុស្សត្រឹមត្រូវនៅកន្លែងត្រឹមត្រូវ។ |
| Sees each person’s gifts and needs | ឃើញអំណោយទាន និងតម្រូវការរបស់មនុស្សម្នាក់ៗ |
| Helps the right person find the right role | ជួយមនុស្សត្រឹមត្រូវរកតួនាទីត្រឹមត្រូវ |
| Can find it hard when people are treated as one group | អាចពិបាកចិត្ត នៅពេលមនុស្សត្រូវបានចាត់ទុកជាក្រុមតែមួយ |
| May spend a long time on one person’s needs | អាចចំណាយពេលយូរលើតម្រូវការរបស់មនុស្សម្នាក់ |
| Ask them who would be best for a job, and how to encourage each person. | សួរពួកគេថានរណាល្អបំផុតសម្រាប់ការងារមួយ ហើយរបៀបលើកទឹកចិត្តមនុស្សម្នាក់ៗ។ |
| I notice what makes each person different. | ខ្ញុំកត់សម្គាល់អ្វីដែលធ្វើឱ្យមនុស្សម្នាក់ៗខុសគ្នា។ |
| I know what encourages each of my friends. | ខ្ញុំដឹងពីអ្វីដែលលើកទឹកចិត្តមិត្តភក្តិម្នាក់ៗរបស់ខ្ញុំ។ |
| I can tell which job would suit which person. | ខ្ញុំអាចដឹងថាការងារណាសមនឹងមនុស្សណា។ |
| I do not like it when everyone is treated as the same. | ខ្ញុំមិនចូលចិត្ត នៅពេលមនុស្សគ្រប់គ្នាត្រូវបានចាត់ទុកដូចគ្នា។ |
| I pay attention to how each person learns best. | ខ្ញុំយកចិត្តទុកដាក់ពីរបៀបដែលមនុស្សម្នាក់ៗរៀនបានល្អបំផុត។ |
| I remember what matters to each person. | ខ្ញុំចងចាំអ្វីដែលសំខាន់ចំពោះមនុស្សម្នាក់ៗ។ |
| Optimist | អ្នកសុទិដ្ឋិនិយម |
| Brings joy and lifts the mood. | នាំអំណរ និងលើកស្ទួយអារម្មណ៍។ |
| Optimists carry an enthusiasm people can feel. They laugh easily, celebrate small wins, and see the good in hard days, and a team finds new energy when an Optimist is with them. | អ្នកសុទិដ្ឋិនិយម មានភាពរីករាយដែលមនុស្សអាចមានអារម្មណ៍បាន។ ពួកគេងាយសើច អបអរជ័យជម្នះតូចៗ ហើយឃើញរឿងល្អក្នុងថ្ងៃលំបាក ហើយក្រុមរកឃើញថាមពលថ្មី នៅពេលអ្នកសុទិដ្ឋិនិយមនៅជាមួយ។ |
| Brings energy and hope | នាំថាមពល និងក្តីសង្ឃឹម |
| Celebrates people and small wins | អបអរមនុស្ស និងជ័យជម្នះតូចៗ |
| Can seem to skip over real pain | អាចមើលទៅដូចជារំលងការឈឺចាប់ពិតប្រាកដ |
| May find heavy, serious moments hard | អាចពិបាកជាមួយពេលវេលាធ្ងន់ធ្ងរ |
| Let them lead the celebrations — and give them room to be sad too. | ឱ្យពួកគេដឹកនាំការអបអរ — ហើយផ្តល់កន្លែងឱ្យពួកគេកើតទុក្ខផងដែរ។ |
| I make people laugh. | ខ្ញុំធ្វើឱ្យមនុស្សសើច។ |
| I find something good even on a hard day. | ខ្ញុំរកឃើញរឿងល្អ ទោះបីជាថ្ងៃលំបាកក៏ដោយ។ |
| I love to celebrate other people. | ខ្ញុំស្រឡាញ់ការអបអរអ្នកដទៃ។ |
| My energy lifts a group. | ថាមពលរបស់ខ្ញុំលើកទឹកចិត្តក្រុម។ |
| I help people have fun together. | ខ្ញុំជួយមនុស្សឱ្យសប្បាយជាមួយគ្នា។ |
| I am quick to praise people. | ខ្ញុំឆាប់សរសើរមនុស្ស។ |
| Loyal Friend | មិត្តស្មោះត្រង់ |
| Goes deep with a few people. | ស្និទ្ធស្នាលយ៉ាងជ្រៅជាមួយមនុស្សមួយចំនួន។ |
| Loyal friends would rather have a few close friendships than many easy ones. They give time, trust and honesty to the people close to them, and they stay — through hard seasons and over many years. | មិត្តស្មោះត្រង់ ចូលចិត្តមានមិត្តភាពជិតស្និទ្ធពីរបីនាក់ ជាជាងមិត្តភាពងាយៗច្រើន។ ពួកគេផ្តល់ពេលវេលា ការទុកចិត្ត និងភាពស្មោះត្រង់ដល់មនុស្សជិតស្និទ្ធ ហើយពួកគេនៅជាប់ — ឆ្លងកាត់រដូវលំបាក និងអស់រយៈពេលជាច្រើនឆ្នាំ។ |
| Builds deep, lasting trust | បង្កើតការទុកចិត្តជ្រៅ និងយូរអង្វែង |
| Stays faithful through hard seasons | នៅស្មោះត្រង់ ឆ្លងកាត់រដូវលំបាក |
| Can seem slow to let new people in | អាចមើលទៅយឺតក្នុងការទទួលមនុស្សថ្មី |
| May be deeply hurt when trust is broken | អាចឈឺចាប់ខ្លាំង នៅពេលការទុកចិត្តត្រូវបានបំបែក |
| Give them time to build trust — and a small team to belong to. | ផ្តល់ពេលឱ្យពួកគេបង្កើតការទុកចិត្ត — និងក្រុមតូចមួយដើម្បីជាផ្នែកមួយ។ |
| I would rather have a few close friends than many friends. | ខ្ញុំចូលចិត្តមានមិត្តជិតស្និទ្ធពីរបីនាក់ ជាជាងមិត្តច្រើន។ |
| I stay friends with people for many years. | ខ្ញុំនៅជាមិត្តជាមួយមនុស្សអស់រយៈពេលជាច្រើនឆ្នាំ។ |
| I am honest with the people close to me. | ខ្ញុំស្មោះត្រង់ជាមួយមនុស្សដែលជិតស្និទ្ធនឹងខ្ញុំ។ |
| I trust people slowly, but deeply. | ខ្ញុំទុកចិត្តមនុស្សយឺតៗ ប៉ុន្តែយ៉ាងជ្រៅ។ |
| I enjoy working with people I know well. | ខ្ញុំចូលចិត្តធ្វើការជាមួយមនុស្សដែលខ្ញុំស្គាល់ច្បាស់។ |
| My friends know they can count on me. | មិត្តភក្តិរបស់ខ្ញុំដឹងថាពួកគេអាចពឹងលើខ្ញុំបាន។ |
| Fact-Finder | អ្នកស្វែងរកការពិត |
| Wants the facts before trusting an idea. | ចង់បានការពិត មុនពេលទុកចិត្តលើគំនិតមួយ។ |
| Fact-finders test an idea before it is trusted. They look for the evidence and the gap in the plan, ask "how do we know?", and they save a team from mistakes that were easy to miss. | អ្នកស្វែងរកការពិត សាកល្បងគំនិតមួយ មុនពេលវាត្រូវបានទុកចិត្ត។ ពួកគេស្វែងរកភស្តុតាង និងចន្លោះក្នុងផែនការ សួរថា "តើយើងដឹងយ៉ាងដូចម្តេច?" ហើយពួកគេជួយក្រុមឱ្យរួចពីកំហុសដែលងាយនឹងមើលរំលង។ |
| Spots the weak point in a plan | រកឃើញចំណុចខ្សោយក្នុងផែនការ |
| Helps a team think more clearly | ជួយក្រុមឱ្យគិតកាន់តែច្បាស់ |
| Can sound negative when they mean to help | អាចស្តាប់ទៅអវិជ្ជមាន ទោះបីពួកគេចង់ជួយក៏ដោយ |
| May slow a decision down | អាចធ្វើឱ្យការសម្រេចចិត្តយឺត |
| Ask for their questions early, while changes are still easy. | សុំសំណួររបស់ពួកគេតាំងពីដំបូង ខណៈពេលដែលការផ្លាស់ប្តូរនៅងាយស្រួល។ |
| I like to test an idea before I accept it. | ខ្ញុំចូលចិត្តសាកល្បងគំនិតមួយ មុនពេលខ្ញុំទទួលយកវា។ |
| I notice weak points in a plan. | ខ្ញុំកត់សម្គាល់ចំណុចខ្សោយក្នុងផែនការ។ |
| I often ask, "How do we know this is true?" | ខ្ញុំតែងតែសួរថា "តើយើងដឹងយ៉ាងដូចម្តេចថារឿងនេះពិត?" |
| I want to see the facts before I believe something. | ខ្ញុំចង់ឃើញការពិត មុនពេលខ្ញុំជឿអ្វីមួយ។ |
| I like finding patterns in numbers and information. | ខ្ញុំចូលចិត្តស្វែងរកលំនាំក្នុងលេខ និងព័ត៌មាន។ |
| I ask for the reason behind a decision. | ខ្ញុំសួររកហេតុផលនៅពីក្រោយការសម្រេចចិត្ត។ |
| Historian | អ្នកប្រវត្តិសាស្ត្រ |
| Learns from what came before. | រៀនពីអ្វីដែលបានកើតឡើងពីមុន។ |
| Historians look back to understand the present. They want to know how something started and what has happened before, and they help a team learn from its history instead of repeating it. | អ្នកប្រវត្តិសាស្ត្រ ក្រឡេកមើលក្រោយ ដើម្បីយល់ពីបច្ចុប្បន្ន។ ពួកគេចង់ដឹងថាអ្វីមួយបានចាប់ផ្តើមយ៉ាងដូចម្តេច និងអ្វីដែលបានកើតឡើងពីមុន ហើយពួកគេជួយក្រុមឱ្យរៀនពីប្រវត្តិរបស់ខ្លួន ជាជាងធ្វើម្តងទៀត។ |
| Brings the lessons of the past | នាំមកនូវមេរៀនពីអតីតកាល |
| Helps new people understand how things came to be | ជួយមនុស្សថ្មីឱ្យយល់ពីរបៀបដែលអ្វីៗបានកើតឡើង |
| Can hold on to the way things used to be | អាចប្រកាន់ខ្ជាប់នឹងរបៀបដែលអ្វីៗធ្លាប់ជា |
| May be slow to trust a new idea with no history | អាចយឺតក្នុងការទុកចិត្តគំនិតថ្មីដែលគ្មានប្រវត្តិ |
| Ask them to tell new staff how the ministry began. | សុំឱ្យពួកគេប្រាប់បុគ្គលិកថ្មីពីរបៀបដែលក្រសួងបម្រើបានចាប់ផ្តើម។ |
| I like to know how something started. | ខ្ញុំចូលចិត្តដឹងថាអ្វីមួយបានចាប់ផ្តើមយ៉ាងដូចម្តេច។ |
| I learn a lot from looking at what has happened before. | ខ្ញុំរៀនបានច្រើន ពីការមើលអ្វីដែលបានកើតឡើងពីមុន។ |
| I enjoy history and people’s life stories. | ខ្ញុំចូលចិត្តប្រវត្តិសាស្ត្រ និងរឿងរ៉ាវជីវិតរបស់មនុស្ស។ |
| Before I decide, I ask what we did last time. | មុនពេលខ្ញុំសម្រេចចិត្ត ខ្ញុំសួរថាយើងបានធ្វើអ្វីលើកមុន។ |
| I remember what happened in the past, and why. | ខ្ញុំចងចាំអ្វីដែលបានកើតឡើងពីមុន និងមូលហេតុ។ |
| I understand people better when I know where they come from. | ខ្ញុំយល់ពីមនុស្សបានច្បាស់ជាង នៅពេលខ្ញុំដឹងថាពួកគេមកពីណា។ |
| Visionary | អ្នកមានចក្ខុវិស័យ |
| Imagines what could be. | ស្រមៃពីអ្វីដែលអាចកើតឡើង។ |
| Visionaries see a future that does not exist yet and help others see it too. They dream about what God could do, paint a picture people want to join, and give a team hope and direction. | អ្នកមានចក្ខុវិស័យ មើលឃើញអនាគតដែលមិនទាន់មាន ហើយជួយអ្នកដទៃឱ្យមើលឃើញវាដែរ។ ពួកគេស្រមៃពីអ្វីដែលព្រះអាចធ្វើ គូររូបភាពដែលមនុស្សចង់ចូលរួម ហើយផ្តល់ឱ្យក្រុមនូវក្តីសង្ឃឹម និងទិសដៅ។ |
| Paints a hopeful picture of the future | គូររូបភាពអនាគតដែលពោរពេញដោយក្តីសង្ឃឹម |
| Gives a team direction | ផ្តល់ទិសដៅដល់ក្រុម |
| Can overlook what it takes to get there | អាចមើលរំលងអ្វីដែលត្រូវការដើម្បីទៅដល់ទីនោះ |
| May be frustrated by slow progress | អាចខកចិត្តនឹងវឌ្ឍនភាពយឺត |
| Let them share the dream — then plan the first step together. | ឱ្យពួកគេចែករំលែកក្តីស្រមៃ — បន្ទាប់មករៀបផែនការជំហានដំបូងជាមួយគ្នា។ |
| I often imagine what the future could look like. | ខ្ញុំតែងតែស្រមៃពីអនាគតដែលអាចមានរូបរាង។ |
| I can describe a dream in a way that excites others. | ខ្ញុំអាចរៀបរាប់ពីក្តីស្រមៃ តាមរបៀបដែលធ្វើឱ្យអ្នកដទៃរំភើប។ |
| I believe things can be much better than they are now. | ខ្ញុំជឿថាអ្វីៗអាចល្អប្រសើរជាងពេលនេះច្រើន។ |
| I think a lot about what God could do through our work. | ខ្ញុំគិតច្រើនពីអ្វីដែលព្រះអាចធ្វើតាមរយៈការងាររបស់យើង។ |
| I like to picture where we could be in five years. | ខ្ញុំចូលចិត្តស្រមៃថាយើងអាចនៅទីណាក្នុងរយៈពេលប្រាំឆ្នាំទៀត។ |
| Big dreams give me energy. | ក្តីស្រមៃធំៗ ផ្តល់ថាមពលដល់ខ្ញុំ។ |
| Inventor | អ្នកច្នៃប្រឌិត |
| Comes up with fresh ideas. | បង្កើតគំនិតថ្មីៗ។ |
| Inventors come up with new ideas easily. They see a different way to do almost anything, connect ideas nobody else put together, and bring creativity to problems that seemed fixed. | អ្នកច្នៃប្រឌិត បង្កើតគំនិតថ្មីៗបានយ៉ាងងាយ។ ពួកគេឃើញវិធីផ្សេងដើម្បីធ្វើស្ទើរតែគ្រប់យ៉ាង ភ្ជាប់គំនិតដែលគ្មាននរណាម្នាក់បានភ្ជាប់ ហើយនាំភាពច្នៃប្រឌិតមកកាន់បញ្ហាដែលហាក់ដូចជាមិនអាចផ្លាស់ប្តូរបាន។ |
| Full of fresh, creative ideas | ពោរពេញដោយគំនិតថ្មី និងច្នៃប្រឌិត |
| Finds new ways around old problems | រកឃើញវិធីថ្មីដើម្បីដោះស្រាយបញ្ហាចាស់ៗ |
| Can have more ideas than the team can use | អាចមានគំនិតច្រើនជាងអ្វីដែលក្រុមអាចប្រើបាន |
| May lose interest once an idea is chosen | អាចបាត់ចំណាប់អារម្មណ៍ នៅពេលគំនិតមួយត្រូវបានជ្រើសរើសរួច |
| Invite them to brainstorm — then let others help choose. | អញ្ជើញពួកគេឱ្យបញ្ចេញគំនិត — បន្ទាប់មកឱ្យអ្នកដទៃជួយជ្រើសរើស។ |
| New ideas come to me easily. | គំនិតថ្មីៗមកដល់ខ្ញុំយ៉ាងងាយ។ |
| I often think of a different way to do things. | ខ្ញុំតែងតែគិតពីវិធីផ្សេងដើម្បីធ្វើអ្វីៗ។ |
| I enjoy brainstorming. | ខ្ញុំចូលចិត្តការបញ្ចេញគំនិត។ |
| I connect ideas that others do not put together. | ខ្ញុំភ្ជាប់គំនិតដែលអ្នកដទៃមិនបានភ្ជាប់។ |
| I enjoy thinking up new names, designs or plans. | ខ្ញុំចូលចិត្តគិតបង្កើតឈ្មោះ ការរចនា ឬផែនការថ្មីៗ។ |
| I get bored doing things the same way every time. | ខ្ញុំធុញ នៅពេលធ្វើអ្វីៗតាមរបៀបដដែលរាល់ដង។ |
| Collector | អ្នកប្រមូល |
| Gathers what might be useful. | ប្រមូលអ្វីដែលអាចមានប្រយោជន៍។ |
| Collectors love to gather — information, ideas, stories, resources and contacts. They keep what they find, and when the team needs something, the Collector often already has it. | អ្នកប្រមូល ស្រឡាញ់ការប្រមូល — ព័ត៌មាន គំនិត រឿងរ៉ាវ ធនធាន និងទំនាក់ទំនង។ ពួកគេរក្សាទុកអ្វីដែលពួកគេរកឃើញ ហើយនៅពេលក្រុមត្រូវការអ្វីមួយ អ្នកប្រមូលជាញឹកញាប់មានវារួចហើយ។ |
| Finds and keeps useful information and resources | រកឃើញ និងរក្សាទុកព័ត៌មាន និងធនធានដែលមានប្រយោជន៍ |
| Often has what the team needs | ជាញឹកញាប់មានអ្វីដែលក្រុមត្រូវការ |
| Can gather more than they use | អាចប្រមូលច្រើនជាងអ្វីដែលពួកគេប្រើ |
| May find it hard to let things go | អាចពិបាកបោះបង់ចោលរបស់របរ |
| Ask them to find things out — and to keep the team’s resources in order. | សុំឱ្យពួកគេស្វែងរកព័ត៌មាន — និងរក្សាធនធានរបស់ក្រុមឱ្យមានសណ្តាប់ធ្នាប់។ |
| I collect useful information, ideas or things. | ខ្ញុំប្រមូលព័ត៌មាន គំនិត ឬរបស់របរដែលមានប្រយោជន៍។ |
| I save notes and links in case they are useful later. | ខ្ញុំរក្សាទុកកំណត់ត្រា និងតំណភ្ជាប់ ក្រែងលោមានប្រយោជន៍នៅពេលក្រោយ។ |
| I like to have resources ready before someone needs them. | ខ្ញុំចូលចិត្តត្រៀមធនធានរួចរាល់ មុនពេលនរណាម្នាក់ត្រូវការវា។ |
| I enjoy researching a question. | ខ្ញុំចូលចិត្តស្រាវជ្រាវសំណួរមួយ។ |
| People ask me where to find things. | មនុស្សសួរខ្ញុំថាត្រូវរករបស់នៅឯណា។ |
| I keep things that might be useful one day. | ខ្ញុំរក្សាទុករបស់ដែលអាចមានប្រយោជន៍នៅថ្ងៃណាមួយ។ |
| Deep Thinker | អ្នកគិតជ្រៅ |
| Loves time to think. | ស្រឡាញ់ពេលវេលាសម្រាប់គិត។ |
| Deep thinkers enjoy the work of thinking itself. They need quiet time to reflect, ask big questions, and turn ideas over until they are clear, and they bring depth and wisdom to a team’s conversations. | អ្នកគិតជ្រៅ ចូលចិត្តការគិតដោយខ្លួនវាផ្ទាល់។ ពួកគេត្រូវការពេលស្ងាត់ដើម្បីពិចារណា សួរសំណួរធំៗ ហើយគិតពីគំនិតម្តងហើយម្តងទៀត រហូតដល់វាច្បាស់ ហើយពួកគេនាំមកនូវភាពជ្រាលជ្រៅ និងប្រាជ្ញាក្នុងការសន្ទនារបស់ក្រុម។ |
| Brings depth and wisdom | នាំមកនូវភាពជ្រាលជ្រៅ និងប្រាជ្ញា |
| Thinks hard questions through clearly | គិតពីសំណួរពិបាកៗបានយ៉ាងច្បាស់ |
| Can seem distant while thinking | អាចមើលទៅដូចជានៅឆ្ងាយ ពេលកំពុងគិត |
| May need time before sharing an opinion | អាចត្រូវការពេល មុនពេលចែករំលែកយោបល់ |
| Give them the question in advance, and time alone to think. | ផ្តល់សំណួរឱ្យពួកគេជាមុន និងពេលវេលានៅម្នាក់ឯងដើម្បីគិត។ |
| I enjoy time alone to think. | ខ្ញុំចូលចិត្តពេលវេលានៅម្នាក់ឯងដើម្បីគិត។ |
| I like big questions about life and faith. | ខ្ញុំចូលចិត្តសំណួរធំៗអំពីជីវិត និងជំនឿ។ |
| I think things over for a long time. | ខ្ញុំគិតពីអ្វីៗអស់រយៈពេលយូរ។ |
| I enjoy deep conversations more than small talk. | ខ្ញុំចូលចិត្តការសន្ទនាជ្រាលជ្រៅ ជាងការនិយាយលេងតិចតួច។ |
| I need time to think before I answer a hard question. | ខ្ញុំត្រូវការពេលគិត មុនពេលឆ្លើយសំណួរពិបាក។ |
| Writing or journaling helps me think. | ការសរសេរ ឬកត់ត្រាប្រចាំថ្ងៃ ជួយខ្ញុំឱ្យគិត។ |
| Curious | អ្នកចង់ដឹង |
| Always wants to know more. | តែងតែចង់ដឹងបន្ថែម។ |
| Curious people love to learn. They ask questions, read, try things out and collect ideas, and they bring fresh knowledge into a team that keeps everyone growing. | អ្នកចង់ដឹង ស្រឡាញ់ការរៀន។ ពួកគេសួរសំណួរ អាន សាកល្បងអ្វីៗ និងប្រមូលគំនិត ហើយពួកគេនាំចំណេះដឹងថ្មីៗចូលក្នុងក្រុម ដែលធ្វើឱ្យមនុស្សគ្រប់គ្នាបន្តលូតលាស់។ |
| Learns quickly and loves new knowledge | រៀនបានលឿន ហើយស្រឡាញ់ចំណេះដឹងថ្មី |
| Brings fresh ideas and information | នាំមកនូវគំនិត និងព័ត៌មានថ្មីៗ |
| Can learn things without using them | អាចរៀនអ្វីៗ ដោយមិនយកវាទៅប្រើ |
| May get pulled away by the next interesting thing | អាចត្រូវបានទាញចេញដោយរឿងគួរឱ្យចាប់អារម្មណ៍បន្ទាប់ |
| Give them something new to learn about — and ask them to teach it back. | ផ្តល់ឱ្យពួកគេនូវអ្វីថ្មីដើម្បីរៀន — ហើយសុំឱ្យពួកគេបង្រៀនវាត្រឡប់មកវិញ។ |
| I love learning new things. | ខ្ញុំស្រឡាញ់ការរៀនអ្វីថ្មីៗ។ |
| I ask a lot of questions. | ខ្ញុំសួរសំណួរច្រើន។ |
| I read or look things up just because I want to know. | ខ្ញុំអាន ឬស្វែងរកព័ត៌មាន ដោយគ្រាន់តែចង់ដឹង។ |
| I enjoy learning a new skill. | ខ្ញុំចូលចិត្តរៀនជំនាញថ្មី។ |
| I enjoy taking a class or a training. | ខ្ញុំចូលចិត្តចូលរៀនថ្នាក់ ឬវគ្គបណ្តុះបណ្តាល។ |
| I like to learn from people who know more than me. | ខ្ញុំចូលចិត្តរៀនពីមនុស្សដែលចេះច្រើនជាងខ្ញុំ។ |
| Pathfinder | អ្នករកផ្លូវ |
| Finds the best way forward. | រកឃើញផ្លូវល្អបំផុតទៅមុខ។ |
| Pathfinders see many possible routes and quickly pick the best one. When a team is stuck, they see the options, think through where each leads, and find a way through that others missed. | អ្នករកផ្លូវ មើលឃើញផ្លូវជាច្រើនដែលអាចទៅបាន ហើយជ្រើសរើសផ្លូវល្អបំផុតយ៉ាងរហ័ស។ នៅពេលក្រុមជាប់គាំង ពួកគេឃើញជម្រើសនានា គិតពីកន្លែងដែលជម្រើសនីមួយៗនាំទៅ ហើយរកឃើញផ្លូវឆ្លងកាត់ដែលអ្នកដទៃមើលរំលង។ |
| Sees options others miss | ឃើញជម្រើសដែលអ្នកដទៃមើលរំលង |
| Finds a way through when the team is stuck | រកឃើញផ្លូវឆ្លងកាត់ នៅពេលក្រុមជាប់គាំង |
| Can move on before others see the path | អាចបន្តទៅមុខ មុនពេលអ្នកដទៃឃើញផ្លូវ |
| May seem to skip steps when explaining | អាចមើលទៅដូចជារំលងជំហាន ពេលពន្យល់ |
| Bring them in when the team cannot see a way forward. | ហៅពួកគេចូលមក នៅពេលក្រុមមើលមិនឃើញផ្លូវទៅមុខ។ |
| I can quickly see different ways to reach a goal. | ខ្ញុំអាចឃើញវិធីផ្សេងៗដើម្បីទៅដល់គោលដៅបានយ៉ាងរហ័ស។ |
| When one way is blocked, I find another. | នៅពេលផ្លូវមួយត្រូវបានបិទ ខ្ញុំរកឃើញផ្លូវមួយទៀត។ |
| I think about where each choice will lead. | ខ្ញុំគិតពីកន្លែងដែលជម្រើសនីមួយៗនឹងនាំទៅ។ |
| I can see the best path when others are confused. | ខ្ញុំអាចឃើញផ្លូវល្អបំផុត នៅពេលអ្នកដទៃភាន់ច្រឡំ។ |
| I like to think a few steps ahead. | ខ្ញុំចូលចិត្តគិតទុកជាមុនពីរបីជំហាន។ |
| I quickly spot the options in a situation. | ខ្ញុំឆាប់រកឃើញជម្រើសនានាក្នុងស្ថានភាពមួយ។ |

## 54. Numbers people — who enters a ministry's weekly numbers, due Friday

Each ministry now has a main person and a backup for its weekly numbers, due by
Friday. These are the labels on My Ministry, the Friday "due today" and
Saturday "overdue" reminders, and the department leader's done / not done list.
"Numbers" here means the ministry's weekly KPI figures, not phone numbers.

| English | Khmer (pending) |
|---|---|
| Enter them | បញ្ចូលវា |
| {ministry} numbers for week {wk} are overdue | លេខរបស់ {ministry} សម្រាប់សប្តាហ៍ទី {wk} ហួសកំណត់ហើយ |
| {ministry} numbers for week {wk} are due today | លេខរបស់ {ministry} សម្រាប់សប្តាហ៍ទី {wk} ត្រូវបញ្ចូលនៅថ្ងៃនេះ |
| See them | មើលវា |
| {dept} week {wk}: {n} of {total} ministries have their numbers in. | {dept} សប្តាហ៍ទី {wk}៖ ក្រសួងបម្រើ {n} ក្នុងចំណោម {total} បានបញ្ចូលលេខរួចហើយ។ |
| Not yet: {list} | មិនទាន់៖ {list} |
| {dept} week {wk}: still missing {list} | {dept} សប្តាហ៍ទី {wk}៖ នៅខ្វះ {list} |
| Numbers are in · {n} of {total} entered | លេខបានបញ្ចូលរួច · បានបញ្ចូល {n} ក្នុងចំណោម {total} |
| Due today · {n} of {total} entered | ត្រូវបញ្ចូលថ្ងៃនេះ · បានបញ្ចូល {n} ក្នុងចំណោម {total} |
| Overdue — was due Friday, {date} · {n} of {total} entered | ហួសកំណត់ — ត្រូវបញ្ចូលនៅថ្ងៃសុក្រ {date} · បានបញ្ចូល {n} ក្នុងចំណោម {total} |
| Due Friday, {date} · {n} of {total} entered | ត្រូវបញ្ចូលនៅថ្ងៃសុក្រ {date} · បានបញ្ចូល {n} ក្នុងចំណោម {total} |
| Week {wk} numbers | លេខសប្តាហ៍ទី {wk} |
| Numbers: {name} | អ្នកបញ្ចូលលេខ៖ {name} |
| Numbers: {name} (ministry leader) | អ្នកបញ្ចូលលេខ៖ {name} (អ្នកដឹកនាំក្រសួងបម្រើ) |
| Nobody is responsible for these numbers yet | មិនទាន់មាននរណាម្នាក់ទទួលខុសត្រូវលើលេខទាំងនេះទេ |
| Backup: {name} | អ្នកជំនួស៖ {name} |
| Change | ប្តូរ |
| Choose | ជ្រើសរើស |
| Main person | អ្នកទទួលខុសត្រូវចម្បង |
| Nobody — the ministry leader | គ្មាន — អ្នកដឹកនាំក្រសួងបម្រើ |
| Backup | អ្នកជំនួស |
| No backup | គ្មានអ្នកជំនួស |
| They get a reminder on Friday if the week’s numbers aren’t in, and again on Saturday. Anyone on the ministry can still enter them. | ពួកគេនឹងទទួលបានការរំលឹកនៅថ្ងៃសុក្រ ប្រសិនបើលេខប្រចាំសប្តាហ៍មិនទាន់បានបញ្ចូល ហើយម្តងទៀតនៅថ្ងៃសៅរ៍។ អ្នកណាម្នាក់ក្នុងក្រសួងបម្រើនៅតែអាចបញ្ចូលបាន។ |
| nobody set | មិនទាន់កំណត់ |
| {dept} numbers | លេខរបស់ {dept} |
| {n} of {total} in | បានបញ្ចូល {n} ក្នុងចំណោម {total} |
| overdue | ហួសកំណត់ |
| due today | ត្រូវបញ្ចូលថ្ងៃនេះ |
| due Friday, {date} | ត្រូវបញ្ចូលនៅថ្ងៃសុក្រ {date} |
| Pick two different people | សូមជ្រើសរើសមនុស្សពីរនាក់ផ្សេងគ្នា |
| Choose a main person first | សូមជ្រើសរើសអ្នកទទួលខុសត្រូវចម្បងជាមុនសិន |

## 55. Campus Leadership — the department pulse, the Director's quarter, staff debt

A department leader's page now opens with six figures about their department
(numbers in, staff and who is away, health, 1-on-1s, OKRs, staff debt); the
Campus Director enters three scores once a quarter; Finance enters staff debt
monthly. "Health" is a department average — the note under it promises nobody's
answers are shown, so please make sure the Khmer says exactly that.

| English | Khmer (pending) |
|---|---|
| {dept} this week | {dept} សប្តាហ៍នេះ |
| Couldn’t load this — pull down to try again. | មិនអាចផ្ទុកបានទេ — ទាញចុះក្រោមដើម្បីសាកល្បងម្តងទៀត។ |
| Numbers in | លេខបានបញ្ចូល |
| all in | បញ្ចូលរួចទាំងអស់ |
| {n} away this week | {n} នាក់អវត្តមានសប្តាហ៍នេះ |
| nobody away this week | គ្មាននរណាអវត្តមានសប្តាហ៍នេះទេ |
| {n} of {total} answered · week {wk} | បានឆ្លើយ {n} ក្នុងចំណោម {total} · សប្តាហ៍ទី {wk} |
| {n} answered — too few to show | បានឆ្លើយ {n} — តិចពេកដើម្បីបង្ហាញ |
| 1-on-1s | ការជួបម្នាក់ទល់ម្នាក់ |
| {n} objectives · Q{q} | គោលបំណង {n} · ត្រីមាសទី {q} |
| none this quarter | គ្មាននៅត្រីមាសនេះទេ |
| Staff debt | បំណុលបុគ្គលិក |
| not entered yet | មិនទាន់បញ្ចូលនៅឡើយ |
| Away: | អវត្តមាន៖ |
| Health is the department’s average check-in score, never anyone’s answers — hidden when fewer than {n} answered. | សុខភាព គឺជាពិន្ទុជាមធ្យមនៃការឆែកសុខភាពរបស់ផ្នែក មិនមែនជាចម្លើយរបស់នរណាម្នាក់ទេ — លាក់ទុកនៅពេលមានអ្នកឆ្លើយតិចជាង {n} នាក់។ |
| Which ministries are in | ក្រសួងបម្រើណាខ្លះបានបញ្ចូលរួច |
| Q{q} check-in | ការពិនិត្យត្រីមាសទី {q} |
| Once a quarter: how the base is doing, in your own honest view. | ម្តងក្នុងមួយត្រីមាស៖ មូលដ្ឋានកំពុងដំណើរការយ៉ាងដូចម្តេច តាមទស្សនៈស្មោះត្រង់របស់អ្នក។ |
| Save Q{q} | រក្សាទុកត្រីមាសទី {q} |
| Once a month, from the Finance office. Department leaders see it on their page. | ម្តងក្នុងមួយខែ ពីការិយាល័យហិរញ្ញវត្ថុ។ អ្នកដឹកនាំផ្នែកមើលឃើញវានៅលើទំព័ររបស់ពួកគេ។ |
| Save staff debt | រក្សាទុកបំណុលបុគ្គលិក |
| {metric} goes from {min} to {max} — check the number you typed. | {metric} គឺពី {min} ដល់ {max} — សូមពិនិត្យលេខដែលអ្នកបានវាយ។ |
| from Finance, {date} | ពីហិរញ្ញវត្ថុ {date} |
| last entered {date} | បញ្ចូលចុងក្រោយ {date} |

## 56. What each KPI means (the ⓘ beside every box)

Staff can now tap ⓘ beside any metric they log to read one line on what to
count. These are the KPI guide's own English lines (help.html), so the Khmer
should say exactly the same thing — what to count, and for how long ("this
week", "right now — latest count"). Short is better: it sits under the metric
name on a phone.

| English | Khmer (pending) |
|---|---|
| What to count | អ្វីដែលត្រូវរាប់ |
| {metric} goes from {min} to {max} — check the number you typed. | {metric} គឺពី {min} ដល់ {max} — សូមពិនិត្យលេខដែលអ្នកបានវាយ។ |
| Days the café was open this week. | ចំនួនថ្ងៃដែលហាងកាហ្វេបានបើកនៅសប្តាហ៍នេះ។ |
| Drinks sold this week. | ភេសជ្ជៈដែលបានលក់នៅសប្តាហ៍នេះ។ |
| Customers served this week. | អតិថិជនដែលបានបម្រើនៅសប្តាហ៍នេះ។ |
| Meaningful faith conversations you had with customers. | ការសន្ទនាអំពីជំនឿដែលមានអត្ថន័យ ដែលអ្នកបានធ្វើជាមួយអតិថិជន។ |
| People who prayed to receive Jesus for the first time this week. | មនុស្សដែលបានអធិស្ឋានទទួលព្រះយេស៊ូវជាលើកដំបូងនៅសប្តាហ៍នេះ។ |
| Income minus expenses this week, in dollars. | ចំណូលដកចំណាយនៅសប្តាហ៍នេះ គិតជាដុល្លារ។ |
| Total money spent running the café this week. | ប្រាក់សរុបដែលបានចំណាយលើការដំណើរការហាងកាហ្វេនៅសប្តាហ៍នេះ។ |
| Current balance — enter the latest number, not a weekly total. | សមតុល្យបច្ចុប្បន្ន — បញ្ចូលលេខចុងក្រោយ មិនមែនសរុបប្រចាំសប្តាហ៍ទេ។ |
| Number of schools you're currently running. | ចំនួនសាលាដែលអ្នកកំពុងដំណើរការ។ |
| Staff serving in this ministry right now. | បុគ្គលិកដែលកំពុងបម្រើក្នុងក្រសួងបម្រើនេះពេលនេះ។ |
| Students currently enrolled — enter the latest count. | សិស្សដែលកំពុងចុះឈ្មោះរៀន — បញ្ចូលចំនួនចុងក្រោយ។ |
| Students whose fees/costs you help cover. | សិស្សដែលអ្នកជួយបង់ថ្លៃសិក្សា/ថ្លៃចំណាយ។ |
| Students you provide food and/or housing for. | សិស្សដែលអ្នកផ្តល់អាហារ និង/ឬកន្លែងស្នាក់នៅ។ |
| Students actively being discipled, not just attending. | សិស្សដែលកំពុងត្រូវបានបង្ហាត់បង្រៀនជាសិស្សព្រះគ្រីស្ទយ៉ាងសកម្ម មិនមែនគ្រាន់តែចូលរៀនទេ។ |
| People baptised this week. | មនុស្សដែលបានទទួលបុណ្យជ្រមុជទឹកនៅសប្តាហ៍នេះ។ |
| Total hours of prayer covered this week. | ម៉ោងអធិស្ឋានសរុបដែលបានបំពេញនៅសប្តាហ៍នេះ។ |
| Prayer meetings you held this week. | ការប្រជុំអធិស្ឋានដែលអ្នកបានធ្វើនៅសប្តាហ៍នេះ។ |
| How many ministries you specifically prayed over. | ចំនួនក្រសួងបម្រើដែលអ្នកបានអធិស្ឋានឱ្យជាពិសេស។ |
| Answered-prayer stories reported this week. | រឿងចម្លើយនៃការអធិស្ឋាន ដែលបានរាយការណ៍នៅសប្តាហ៍នេះ។ |
| Your own honest 1–10 sense of how the week went. | ការវាយតម្លៃដោយស្មោះត្រង់របស់អ្នក ១–១០ អំពីរបៀបដែលសប្តាហ៍នេះបានកន្លងទៅ។ |
| Training sessions or league fixtures you ran. | វគ្គហ្វឹកហាត់ ឬការប្រកួតលីគដែលអ្នកបានដំណើរការ។ |
| Games played this week. | ការប្រកួតដែលបានលេងនៅសប្តាហ៍នេះ។ |
| Games won this week. | ការប្រកួតដែលបានឈ្នះនៅសប្តាហ៍នេះ។ |
| Young people who took part this week. | យុវជនដែលបានចូលរួមនៅសប្តាហ៍នេះ។ |
| Active coaches right now — latest count. | គ្រូបង្វឹកសកម្មពេលនេះ — ចំនួនចុងក្រោយ។ |
| People you're developing into coaches. | មនុស្សដែលអ្នកកំពុងអភិវឌ្ឍឱ្យក្លាយជាគ្រូបង្វឹក។ |
| Players you're intentionally discipling. | អ្នកលេងដែលអ្នកកំពុងបង្ហាត់បង្រៀនជាសិស្សព្រះគ្រីស្ទដោយចេតនា។ |
| Number of Instagram pages/accounts you run — latest count. | ចំនួនទំព័រ/គណនី Instagram ដែលអ្នកគ្រប់គ្រង — ចំនួនចុងក្រោយ។ |
| Total Instagram followers — latest count. | អ្នកតាមដាន Instagram សរុប — ចំនួនចុងក្រោយ។ |
| Total Instagram views this week. | ការមើលសរុបនៅលើ Instagram នៅសប្តាហ៍នេះ។ |
| Posts published on Instagram this week. | ការបង្ហោះនៅលើ Instagram នៅសប្តាហ៍នេះ។ |
| Comments you replied to on Instagram. | មតិយោបល់ដែលអ្នកបានឆ្លើយតបនៅលើ Instagram។ |
| Messages you replied to on Instagram. | សារដែលអ្នកបានឆ្លើយតបនៅលើ Instagram។ |
| Potential students who came in via Instagram. | សិស្សដែលមានសក្តានុពល ដែលបានមកតាមរយៈ Instagram។ |
| Number of Facebook pages/accounts you run — latest count. | ចំនួនទំព័រ/គណនី Facebook ដែលអ្នកគ្រប់គ្រង — ចំនួនចុងក្រោយ។ |
| Total Facebook followers — latest count. | អ្នកតាមដាន Facebook សរុប — ចំនួនចុងក្រោយ។ |
| Total Facebook views this week. | ការមើលសរុបនៅលើ Facebook នៅសប្តាហ៍នេះ។ |
| Posts published on Facebook this week. | ការបង្ហោះនៅលើ Facebook នៅសប្តាហ៍នេះ។ |
| Comments you replied to on Facebook. | មតិយោបល់ដែលអ្នកបានឆ្លើយតបនៅលើ Facebook។ |
| Messages you replied to on Facebook. | សារដែលអ្នកបានឆ្លើយតបនៅលើ Facebook។ |
| Potential students who came in via Facebook. | សិស្សដែលមានសក្តានុពល ដែលបានមកតាមរយៈ Facebook។ |
| Number of YouTube pages/accounts you run — latest count. | ចំនួនទំព័រ/គណនី YouTube ដែលអ្នកគ្រប់គ្រង — ចំនួនចុងក្រោយ។ |
| Total YouTube followers — latest count. | អ្នកតាមដាន YouTube សរុប — ចំនួនចុងក្រោយ។ |
| Total YouTube views this week. | ការមើលសរុបនៅលើ YouTube នៅសប្តាហ៍នេះ។ |
| Posts published on YouTube this week. | ការបង្ហោះនៅលើ YouTube នៅសប្តាហ៍នេះ។ |
| Comments you replied to on YouTube. | មតិយោបល់ដែលអ្នកបានឆ្លើយតបនៅលើ YouTube។ |
| Messages you replied to on YouTube. | សារដែលអ្នកបានឆ្លើយតបនៅលើ YouTube។ |
| Potential students who came in via YouTube. | សិស្សដែលមានសក្តានុពល ដែលបានមកតាមរយៈ YouTube។ |
| Number of TikTok pages/accounts you run — latest count. | ចំនួនទំព័រ/គណនី TikTok ដែលអ្នកគ្រប់គ្រង — ចំនួនចុងក្រោយ។ |
| Total TikTok followers — latest count. | អ្នកតាមដាន TikTok សរុប — ចំនួនចុងក្រោយ។ |
| Total TikTok views this week. | ការមើលសរុបនៅលើ TikTok នៅសប្តាហ៍នេះ។ |
| Posts published on TikTok this week. | ការបង្ហោះនៅលើ TikTok នៅសប្តាហ៍នេះ។ |
| Comments you replied to on TikTok. | មតិយោបល់ដែលអ្នកបានឆ្លើយតបនៅលើ TikTok។ |
| Messages you replied to on TikTok. | សារដែលអ្នកបានឆ្លើយតបនៅលើ TikTok។ |
| Potential students who came in via TikTok. | សិស្សដែលមានសក្តានុពល ដែលបានមកតាមរយៈ TikTok។ |
| Days you ran classes this week. | ចំនួនថ្ងៃដែលអ្នកបានបង្រៀននៅសប្តាហ៍នេះ។ |
| Youth currently enrolled — latest count. | យុវជនដែលកំពុងចុះឈ្មោះរៀន — ចំនួនចុងក្រោយ។ |
| Tests or assessments given this week. | ការប្រឡង ឬការវាយតម្លៃដែលបានធ្វើនៅសប្តាហ៍នេះ។ |
| Percent of students who passed — enter 0–100. | ភាគរយនៃសិស្សដែលបានជាប់ — បញ្ចូល ០–១០០។ |
| Celebrations or events held this week. | ការអបអរ ឬកម្មវិធីដែលបានធ្វើនៅសប្តាហ៍នេះ។ |
| Competitions run this week. | ការប្រកួតប្រជែងដែលបានដំណើរការនៅសប្តាហ៍នេះ។ |
| Students you brought along to a local church. | សិស្សដែលអ្នកបាននាំទៅក្រុមជំនុំមូលដ្ឋាន។ |
| Worship nights you hosted this week. | រាត្រីថ្វាយបង្គំដែលអ្នកបានរៀបចំនៅសប្តាហ៍នេះ។ |
| Total people at your worship gatherings. | ចំនួនមនុស្សសរុបនៅក្នុងការជួបជុំថ្វាយបង្គំរបស់អ្នក។ |
| Musicians you're currently training. | តន្ត្រីករដែលអ្នកកំពុងបង្ហាត់បង្រៀន។ |
| Total practice hours this week. | ម៉ោងហាត់សមសរុបនៅសប្តាហ៍នេះ។ |
| New songs written this week. | បទចម្រៀងថ្មីដែលបានសរសេរនៅសប្តាហ៍នេះ។ |
| Songs recorded this week. | បទចម្រៀងដែលបានថតនៅសប្តាហ៍នេះ។ |
| Songs posted to social media this week. | បទចម្រៀងដែលបានបង្ហោះលើបណ្តាញសង្គមនៅសប្តាហ៍នេះ។ |
| Students who graduated this week/period. | សិស្សដែលបានបញ្ចប់ការសិក្សានៅសប្តាហ៍/រយៈពេលនេះ។ |
| Average student feedback on teaching, 1–10. | មតិយោបល់ជាមធ្យមរបស់សិស្សលើការបង្រៀន ១–១០។ |
| Students you're concerned about and watching closely. | សិស្សដែលអ្នកព្រួយបារម្ភ ហើយកំពុងតាមដានយ៉ាងដិតដល់។ |
| Students who could become future staff. | សិស្សដែលអាចក្លាយជាបុគ្គលិកនៅពេលអនាគត។ |
| Distinct places your outreach reached. | ទីកន្លែងផ្សេងៗគ្នាដែលការចេញផ្សព្វផ្សាយរបស់អ្នកបានទៅដល់។ |
| Total people who heard a gospel message this week. | ចំនួនមនុស្សសរុបដែលបានឮសារដំណឹងល្អនៅសប្តាហ៍នេះ។ |
| Testimonies of physical or emotional healing you saw or heard reported. | ទីបន្ទាល់នៃការប្រោសឱ្យជាផ្លូវកាយ ឬផ្លូវចិត្ត ដែលអ្នកបានឃើញ ឬបានឮរាយការណ៍។ |
| For the next school intake: intl students contacted. | សម្រាប់ការចូលរៀនសាលាបន្ទាប់៖ សិស្សអន្តរជាតិដែលបានទាក់ទង។ |
| For the next school intake: local students contacted. | សម្រាប់ការចូលរៀនសាលាបន្ទាប់៖ សិស្សក្នុងស្រុកដែលបានទាក់ទង។ |
| For the next school intake: intl students applied. | សម្រាប់ការចូលរៀនសាលាបន្ទាប់៖ សិស្សអន្តរជាតិដែលបានដាក់ពាក្យ។ |
| For the next school intake: local students applied. | សម្រាប់ការចូលរៀនសាលាបន្ទាប់៖ សិស្សក្នុងស្រុកដែលបានដាក់ពាក្យ។ |
| For the next school intake: intl students enrolled. | សម្រាប់ការចូលរៀនសាលាបន្ទាប់៖ សិស្សអន្តរជាតិដែលបានចុះឈ្មោះ។ |
| For the next school intake: local students enrolled. | សម្រាប់ការចូលរៀនសាលាបន្ទាប់៖ សិស្សក្នុងស្រុកដែលបានចុះឈ្មោះ។ |
| For the next school intake: teachers confirmed. | សម្រាប់ការចូលរៀនសាលាបន្ទាប់៖ គ្រូដែលបានបញ្ជាក់។ |
| For the next school intake: staff confirmed. | សម្រាប់ការចូលរៀនសាលាបន្ទាប់៖ បុគ្គលិកដែលបានបញ្ជាក់។ |
| New social pages/channels launched. | ទំព័រ/ឆានែលសង្គមថ្មីដែលបានបើកដំណើរការ។ |
| New followers gained this week across pages. | អ្នកតាមដានថ្មីដែលទទួលបាននៅសប្តាហ៍នេះ គ្រប់ទំព័រ។ |
| Views on your top-performing video — latest number. | ការមើលលើវីដេអូដែលល្អបំផុតរបស់អ្នក — លេខចុងក្រោយ។ |
| Total filming hours this week. | ម៉ោងថតសរុបនៅសប្តាហ៍នេះ។ |
| Pieces of content published this week. | មាតិកាដែលបានបង្ហោះនៅសប្តាហ៍នេះ។ |
| One-to-one counseling sessions completed. | វគ្គប្រឹក្សាយោបល់ម្នាក់ទល់ម្នាក់ដែលបានបញ្ចប់។ |
| Your read of students' average English level, 1–10. | ការវាយតម្លៃរបស់អ្នកលើកម្រិតភាសាអង់គ្លេសជាមធ្យមរបស់សិស្ស ១–១០។ |
| Your read of students' average Khmer level, 1–10. | ការវាយតម្លៃរបស់អ្នកលើកម្រិតភាសាខ្មែរជាមធ្យមរបស់សិស្ស ១–១០។ |
| Outreach/evangelism events held this week. | កម្មវិធីចេញផ្សព្វផ្សាយ/ប្រកាសដំណឹងល្អដែលបានធ្វើនៅសប្តាហ៍នេះ។ |
| Faith conversations you started this week. | ការសន្ទនាអំពីជំនឿដែលអ្នកបានចាប់ផ្តើមនៅសប្តាហ៍នេះ។ |
| People who heard the gospel through your work. | មនុស្សដែលបានឮដំណឹងល្អតាមរយៈការងាររបស់អ្នក។ |
| People you helped plug into a local church (not just a one-time visit). | មនុស្សដែលអ្នកបានជួយឱ្យចូលរួមក្នុងក្រុមជំនុំមូលដ្ឋាន (មិនមែនគ្រាន់តែទៅលេងម្តងទេ)។ |
| Partner churches you actively supported. | ក្រុមជំនុំដៃគូដែលអ្នកបានគាំទ្រយ៉ាងសកម្ម។ |
| Churches you are currently leading. | ក្រុមជំនុំដែលអ្នកកំពុងដឹកនាំ។ |
| Total attendance across the churches you lead. | ចំនួនអ្នកចូលរួមសរុបនៅគ្រប់ក្រុមជំនុំដែលអ្នកដឹកនាំ។ |
| New churches started this week/period. | ក្រុមជំនុំថ្មីដែលបានចាប់ផ្តើមនៅសប្តាហ៍/រយៈពេលនេះ។ |
| Hours of training you delivered this week. | ម៉ោងបណ្តុះបណ្តាលដែលអ្នកបានផ្តល់នៅសប្តាហ៍នេះ។ |
| People currently in your training track. | មនុស្សដែលកំពុងស្ថិតក្នុងកម្មវិធីបណ្តុះបណ្តាលរបស់អ្នក។ |
| Reports you submitted on time this week. | របាយការណ៍ដែលអ្នកបានដាក់ជូនទាន់ពេលនៅសប្តាហ៍នេះ។ |
| How clear and healthy the finance system feels, 1–10. | ប្រព័ន្ធហិរញ្ញវត្ថុមានភាពច្បាស់លាស់ និងល្អប៉ុណ្ណា ១–១០។ |
| Total funds brought together/reconciled — latest number. | មូលនិធិសរុបដែលបានប្រមូលផ្តុំ/ផ្ទៀងផ្ទាត់ — លេខចុងក្រោយ។ |
| Cash reserve on hand — latest number. | ប្រាក់បម្រុងដែលមាននៅក្នុងដៃ — លេខចុងក្រោយ។ |
| Guest beds prepared this week. | គ្រែភ្ញៀវដែលបានរៀបចំនៅសប្តាហ៍នេះ។ |
| Guests you welcomed and settled in. | ភ្ញៀវដែលអ្នកបានស្វាគមន៍ និងជួយឱ្យតាំងលំនៅ។ |
| Welcome gifts handed out. | កាដូស្វាគមន៍ដែលបានចែក។ |
| How welcoming the base felt this week, 1–10. | មូលដ្ឋានមានអារម្មណ៍ស្វាគមន៍ប៉ុណ្ណានៅសប្តាហ៍នេះ ១–១០។ |
| Hospitality improvement projects underway. | គម្រោងកែលម្អបដិសណ្ឋារកិច្ចដែលកំពុងដំណើរការ។ |
| Technical projects finished this week. | គម្រោងបច្ចេកទេសដែលបានបញ្ចប់នៅសប្តាហ៍នេះ។ |
| Technical projects currently underway. | គម្រោងបច្ចេកទេសដែលកំពុងដំណើរការ។ |
| Overall condition/upkeep of the base, 1–10. | ស្ថានភាព/ការថែទាំទូទៅរបស់មូលដ្ឋាន ១–១០។ |
| People you cooked for this week. | មនុស្សដែលអ្នកបានចម្អិនឱ្យនៅសប្តាហ៍នេះ។ |
| Breakfasts served this week. | អាហារពេលព្រឹកដែលបានបម្រើនៅសប្តាហ៍នេះ។ |
| Lunches served this week. | អាហារថ្ងៃត្រង់ដែលបានបម្រើនៅសប្តាហ៍នេះ។ |
| Dinners served this week. | អាហារពេលល្ងាចដែលបានបម្រើនៅសប្តាហ៍នេះ។ |
| New dishes you introduced this week. | មុខម្ហូបថ្មីដែលអ្នកបានណែនាំនៅសប្តាហ៍នេះ។ |
| How the food tasted, 1–10. | រសជាតិអាហារ ១–១០។ |
| How reliably meals were on time, 1–10. | អាហាររួចរាល់ទាន់ពេលបានទៀងទាត់ប៉ុណ្ណា ១–១០។ |
| How well food stayed on budget, 1–10. | អាហារនៅក្នុងថវិកាបានល្អប៉ុណ្ណា ១–១០។ |
| One-to-one discipleship/support meetings you held with your leaders. | ការជួបបង្ហាត់បង្រៀន/គាំទ្រម្នាក់ទល់ម្នាក់ ដែលអ្នកបានធ្វើជាមួយអ្នកដឹកនាំរបស់អ្នក។ |
| Meaningful connections made with partners/supporters. | ទំនាក់ទំនងដែលមានអត្ថន័យ ដែលបានបង្កើតជាមួយដៃគូ/អ្នកគាំទ្រ។ |
| Times you preached or shared at a church. | ចំនួនដងដែលអ្នកបានអធិប្បាយ ឬចែកចាយនៅក្រុមជំនុំ។ |
| Times you spoke at a YWAM base. | ចំនួនដងដែលអ្នកបាននិយាយនៅមូលដ្ឋាន YWAM។ |
| Your own hours spent sharing the gospel this week. | ម៉ោងផ្ទាល់ខ្លួនរបស់អ្នកក្នុងការចែកចាយដំណឹងល្អនៅសប្តាហ៍នេះ។ |
| Department meetings you led this week. | ការប្រជុំផ្នែកដែលអ្នកបានដឹកនាំនៅសប្តាហ៍នេះ។ |
| Teachings/lessons you prepared this week. | ការបង្រៀន/មេរៀនដែលអ្នកបានរៀបចំនៅសប្តាហ៍នេះ។ |
| Meetings you led this week. | ការប្រជុំដែលអ្នកបានដឹកនាំនៅសប្តាហ៍នេះ។ |
| Staff under your care right now — latest count. | បុគ្គលិកក្រោមការថែទាំរបស់អ្នកពេលនេះ — ចំនួនចុងក្រោយ។ |
| Total outstanding support/debt your staff are carrying. | ការគាំទ្រ/បំណុលសរុបដែលបុគ្គលិករបស់អ្នកកំពុងជំពាក់។ |
| Money raised this week toward your department. | ប្រាក់ដែលបានរៃអង្គាសនៅសប្តាហ៍នេះសម្រាប់ផ្នែករបស់អ្នក។ |
| How clear and alive the base vision feels, 1–10. | ចក្ខុវិស័យមូលដ្ឋានមានភាពច្បាស់លាស់ និងរស់រវើកប៉ុណ្ណា ១–១០។ |
| How well communication is flowing, 1–10. | ការប្រាស្រ័យទាក់ទងកំពុងដំណើរការល្អប៉ុណ្ណា ១–១០។ |
| Health of your partner relationships, 1–10. | សុខភាពនៃទំនាក់ទំនងជាមួយដៃគូរបស់អ្នក ១–១០។ |
| New bases you're planning/preparing to plant. | មូលដ្ឋានថ្មីដែលអ្នកកំពុងគ្រោង/ត្រៀមដើម្បីបង្កើត។ |
| Overall base finances — latest number. | ហិរញ្ញវត្ថុមូលដ្ឋានទាំងមូល — លេខចុងក្រោយ។ |

## 57. Nightly backup — what admins see

Every night the app now copies all its data to a safe second place. Only admins
see these lines: on Admin home, and in the bell if a night is missed. "Backup"
means a saved copy of the app's data.

| English | Khmer (pending) |
|---|---|
| Open Admin | បើកផ្នែកអ្នកគ្រប់គ្រង |
| The nightly backup has not run since {date}. | ការបម្រុងទុកទិន្នន័យប្រចាំយប់ មិនបានដំណើរការទេតាំងពី {date}។ |
| No backup has run yet — the first one runs tonight at 3:00. | មិនទាន់មានការបម្រុងទុកទិន្នន័យនៅឡើយទេ — លើកដំបូងនឹងដំណើរការយប់នេះ ម៉ោង 3:00។ |
| Last error: {msg} | កំហុសចុងក្រោយ៖ {msg} |
| Last backup: {date} · {n} items · {days} nights kept | ការបម្រុងទុកចុងក្រោយ៖ {date} · {n} ធាតុ · រក្សាទុក {days} យប់ |

## 58. Opening the app with no connection

The app now opens without internet and shows the page as it was the last time
it loaded. This line sits at the top of every screen while that is happening.

| English | Khmer (pending) |
|---|---|
| No connection — this is your page as it was on {date}. Numbers, goals and check-ins you save will send when you’re back online. | គ្មានការតភ្ជាប់ — នេះជាទំព័ររបស់អ្នក ដូចដែលវាមាននៅ {date}។ លេខ គោលដៅ និងការឆែកសុខភាពដែលអ្នករក្សាទុក នឹងផ្ញើទៅ នៅពេលអ្នកមានអ៊ីនធឺណិតវិញ។ |
| No connection — your page will load once you’re back online. | គ្មានការតភ្ជាប់ — ទំព័ររបស់អ្នកនឹងផ្ទុក នៅពេលអ្នកមានអ៊ីនធឺណិតវិញ។ |

## 59. Admin → Loose ends

An admin-only page listing small gaps to fix: ministries with nobody set to enter
numbers, people who have not opened the app in a month, and so on. "Loose ends"
means small unfinished things, not anything broken.

| English | Khmer (pending) |
|---|---|
| Loose ends | ចំណុចដែលនៅខ្វះ |
| Small gaps that quietly make the totals wrong — and who to nudge | ចន្លោះតូចៗដែលធ្វើឱ្យតួលេខសរុបខុសដោយស្ងាត់ៗ — និងអ្នកដែលត្រូវរំលឹក |
| Nothing here | គ្មានអ្វីនៅទីនេះទេ |
| someone | នរណាម្នាក់ |
| {name} is set to enter these but is no longer active | {name} ត្រូវបានកំណត់ឱ្យបញ្ចូលលេខទាំងនេះ ប៉ុន្តែលែងសកម្មហើយ |
| nobody set — {name} covers it as its leader | មិនទាន់កំណត់នរណាម្នាក់ — {name} ទទួលខុសត្រូវជាអ្នកដឹកនាំ |
| nobody set, and no leader to cover it | មិនទាន់កំណត់នរណាម្នាក់ ហើយគ្មានអ្នកដឹកនាំទទួលខុសត្រូវ |
| Nobody set to enter the numbers | មិនទាន់មាននរណាម្នាក់ត្រូវបានកំណត់ឱ្យបញ្ចូលលេខ |
| Each ministry needs a main person for its Friday numbers. Open the ministry and choose one. | ក្រសួងបម្រើនីមួយៗត្រូវការអ្នកទទួលខុសត្រូវចម្បងសម្រាប់លេខថ្ងៃសុក្រ។ សូមបើកក្រសួងបម្រើនោះ ហើយជ្រើសរើសម្នាក់។ |
| last numbers: week {wk} | លេខចុងក្រោយ៖ សប្តាហ៍ទី {wk} |
| no numbers yet this year | មិនទាន់មានលេខនៅឆ្នាំនេះទេ |
| No numbers for three weeks or more | គ្មានលេខរយៈពេលបីសប្តាហ៍ ឬច្រើនជាងនេះ |
| The base’s totals are missing these ministries. | តួលេខសរុបរបស់មូលដ្ឋាន ខ្វះក្រសួងបម្រើទាំងនេះ។ |
| last opened {date} | បើកចុងក្រោយ {date} |
| not since {date} | មិនបានបើកតាំងពី {date} |
| Counting since {date} — this fills in from {date2}. | កំពុងរាប់តាំងពី {date} — ផ្នែកនេះនឹងបង្ហាញចាប់ពី {date2}។ |
| Counting starts the next time someone opens the app. | ការរាប់ចាប់ផ្តើមនៅពេលបន្ទាប់ដែលនរណាម្នាក់បើកកម្មវិធី។ |
| Not opened the app in 30 days | មិនបានបើកកម្មវិធីរយៈពេល 30 ថ្ងៃ |
| They may have a new phone, a forgotten PIN, or have left. | ពួកគេប្រហែលជាមានទូរស័ព្ទថ្មី ភ្លេចលេខ PIN ឬបានចាកចេញ។ |
| no department | គ្មាននាយកដ្ឋាន |
| no ministry | គ្មានក្រសួងបម្រើ |
| No department or ministry | គ្មាននាយកដ្ឋាន ឬក្រសួងបម្រើ |
| Their numbers and check-ins count for nobody until this is set. | លេខ និងការឆែកសុខភាពរបស់ពួកគេ មិនត្រូវបានរាប់សម្រាប់នរណាទេ រហូតដល់ចំណុចនេះត្រូវបានកំណត់។ |
| No mentor | គ្មានអ្នកណែនាំ |
| Everyone should have someone walking with them. | មនុស្សគ្រប់គ្នាគួរតែមាននរណាម្នាក់ដើរជាមួយពួកគេ។ |
| Open Mentors | បើកអ្នកណែនាំ |
| last edited {date} | កែចុងក្រោយ {date} |
| never edited | មិនដែលកែ |
| Q{q} objectives nobody has touched in 30 days | គោលបំណងត្រីមាសទី {q} ដែលគ្មាននរណាកែរយៈពេល 30 ថ្ងៃ |
| Ones fed by a ministry’s numbers move by themselves and are not listed. | គោលបំណងដែលទទួលលេខពីក្រសួងបម្រើ ផ្លាស់ទីដោយខ្លួនឯង ហើយមិនត្រូវបានរាយបញ្ជីទេ។ |
| {n} loose ends at {campus} | ចំណុចខ្វះ {n} នៅ {campus} |
| Nothing loose at {campus} | គ្មានចំណុចខ្វះនៅ {campus} ទេ |
| Show all {n} | បង្ហាញទាំងអស់ {n} |

## 60. Admin → Arrivals & departures

A sign-up link for a new school or team, and archiving several people at once when
a group leaves. "Archive" means the account is switched off and kept, not deleted.

| English | Khmer (pending) |
|---|---|
| Arrivals & departures | ការមកដល់ និងការចាកចេញ |
| A sign-up link for a new school or team, and archiving several people at once | តំណចុះឈ្មោះសម្រាប់សាលា ឬក្រុមថ្មី និងការដាក់ប័ណ្ណសារមនុស្សច្រើននាក់ក្នុងពេលតែមួយ |
| You’re joining {where}. Check it below, then make your profile. | អ្នកកំពុងចូលរួមជាមួយ {where}។ សូមពិនិត្យខាងក្រោម រួចបង្កើតប្រវត្តិរូបរបស់អ្នក។ |
| Invite a new group | អញ្ជើញក្រុមថ្មី |
| Everyone opens the link on their own phone and makes their own profile and PIN — with where they are joining already chosen. | មនុស្សគ្រប់គ្នាបើកតំណនៅលើទូរស័ព្ទរបស់ខ្លួន ហើយបង្កើតប្រវត្តិរូប និងលេខ PIN ផ្ទាល់ខ្លួន — ដោយកន្លែងដែលពួកគេចូលរួមត្រូវបានជ្រើសរើសរួចហើយ។ |
| — they choose — | — ពួកគេជ្រើសរើស — |
| The link | តំណ |
| Share | ចែករំលែក |
| Campus Leadership sign-ups still wait for an admin to approve them. | ការចុះឈ្មោះក្នុងថ្នាក់ដឹកនាំមូលដ្ឋាន នៅតែរង់ចាំអ្នកគ្រប់គ្រងអនុម័ត។ |
| Archive several people | ដាក់ប័ណ្ណសារមនុស្សច្រើននាក់ |
| When a school or team leaves: they can no longer log in, and drop off the lists. HR can bring anyone back. | នៅពេលសាលា ឬក្រុមណាមួយចាកចេញ៖ ពួកគេមិនអាចចូលបានទៀតទេ ហើយត្រូវដកចេញពីបញ្ជី។ ផ្នែកធនធានមនុស្សអាចនាំនរណាម្នាក់ត្រឡប់មកវិញបាន។ |
| Find by name, ministry or role… | ស្វែងរកតាមឈ្មោះ ក្រសួងបម្រើ ឬតួនាទី… |
| Select all shown ({n}) | ជ្រើសរើសទាំងអស់ដែលបង្ហាញ ({n}) |
| Clear | សម្អាត |
| Leaving on | ចាកចេញនៅថ្ងៃ |
| Why (optional) | មូលហេតុ (ស្រេចចិត្ត) |
| e.g. DTS finished | ឧ. DTS បានបញ្ចប់ |
| Archive {n} people | ដាក់ប័ណ្ណសារ {n} នាក់ |
| Archive {n} people? They will not be able to log in. | ដាក់ប័ណ្ណសារ {n} នាក់? ពួកគេនឹងមិនអាចចូលបានទេ។ |
| Yes, archive {n} | បាទ/ចាស ដាក់ប័ណ្ណសារ {n} |
| Link copied | បានចម្លងតំណ |
| {n} archived | បានដាក់ប័ណ្ណសារ {n} |

## 61. Opening faster

The app now shows your page from last time straight away and refreshes it a
moment later; this small label sits at the top while it does.

| English | Khmer (pending) |
|---|---|
| Updating… | កំពុងធ្វើបច្ចុប្បន្នភាព… |

## 62. My Home's health card (weekly check-in only)

| English | Khmer (pending) |
|---|---|
| Your score comes from the weekly check-in. | ពិន្ទុរបស់អ្នកបានមកពីការឆែកសុខភាពប្រចាំសប្តាហ៍។ |
| Open Health | បើកសុខភាព |

## 63. Team → Personalities

The team's mix of personality types, added up from the types people share. The
"Mostly …" lines describe a whole team, not a person; keep them gentle.

| English | Khmer (pending) |
|---|---|
| Personalities | បុគ្គលិកលក្ខណៈ |
| The team’s mix of personality types, from the types people have shared. | ការលាយបញ្ចូលគ្នានៃប្រភេទបុគ្គលិកលក្ខណៈរបស់ក្រុម ពីប្រភេទដែលមនុស្សបានចែករំលែក។ |
| Which team | ក្រុមណា |
| Everyone at {campus} | មនុស្សគ្រប់គ្នានៅ {campus} |
| All of {dept} | ទាំងអស់នៃ {dept} |
| {n} of {total} people have shared their type | មនុស្ស {n} នាក់ក្នុងចំណោម {total} នាក់ បានចែករំលែកប្រភេទរបស់ពួកគេ |
| Nobody here has shared a personality type yet. Take the test from My Home. | មិនទាន់មាននរណាម្នាក់នៅទីនេះចែករំលែកប្រភេទបុគ្គលិកលក្ខណៈនៅឡើយទេ។ សូមធ្វើតេស្តពីទំព័រដើមរបស់ខ្ញុំ។ |
| The four groups | ក្រុមទាំងបួន |
| How this team leans | ក្រុមនេះមានទំនោរយ៉ាងដូចម្តេច |
| Who has which type | អ្នកណាមានប្រភេទណា |
| Not on this team yet: | មិនទាន់មាននៅក្នុងក្រុមនេះទេ៖ |
| Mostly Extraverted — this team talks things through and gets its energy from people. Make room for the quieter voices to speak first. | ភាគច្រើនជាអ្នកបើកចំហ — ក្រុមនេះពិភាក្សារឿងនានា ហើយទទួលបានថាមពលពីមនុស្ស។ សូមទុកឱកាសឱ្យអ្នកស្ងប់ស្ងាត់និយាយមុន។ |
| Mostly Introverted — this team thinks before it speaks and does deep, focused work. Say out loud what you are thinking, so plans don’t stay in heads. | ភាគច្រើនជាអ្នកស្ងប់ស្ងាត់ — ក្រុមនេះគិតមុននឹងនិយាយ ហើយធ្វើការយ៉ាងស៊ីជម្រៅ និងផ្តោតអារម្មណ៍។ សូមនិយាយចេញនូវអ្វីដែលអ្នកកំពុងគិត ដើម្បីកុំឱ្យផែនការនៅតែក្នុងក្បាល។ |
| Mostly Sensing — practical and grounded, good with what is real today. Set aside time now and then for the bigger picture. | ភាគច្រើនជាអ្នកផ្អែកលើការពិត — ជាក់ស្តែង និងមានមូលដ្ឋាន ពូកែជាមួយអ្វីដែលពិតប្រាកដនាពេលនេះ។ សូមទុកពេលម្តងម្កាលសម្រាប់រូបភាពធំ។ |
| Mostly Intuitive — full of ideas and possibilities. Pin down the details and the next small step, or ideas may stay ideas. | ភាគច្រើនជាអ្នកមើលឃើញលទ្ធភាព — ពោរពេញដោយគំនិត និងលទ្ធភាព។ សូមកំណត់ព័ត៌មានលម្អិត និងជំហានតូចបន្ទាប់ បើមិនដូច្នោះទេ គំនិតអាចនៅតែជាគំនិត។ |
| Mostly Thinking — clear, honest and fair in decisions. Check how a decision lands on people, not only whether it is right. | ភាគច្រើនជាអ្នកសម្រេចចិត្តដោយហេតុផល — ច្បាស់លាស់ ស្មោះត្រង់ និងយុត្តិធម៌ក្នុងការសម្រេចចិត្ត។ សូមពិនិត្យមើលថាការសម្រេចចិត្តប៉ះពាល់ដល់មនុស្សយ៉ាងដូចម្តេច មិនមែនត្រឹមតែថាវាត្រឹមត្រូវឬអត់នោះទេ។ |
| Mostly Feeling — warm and people-first; everyone is cared for. Don’t put off the hard conversation — kindness includes honesty. | ភាគច្រើនជាអ្នកសម្រេចចិត្តដោយចិត្ត — កក់ក្តៅ និងគិតពីមនុស្សមុន ហើយមនុស្សគ្រប់គ្នាត្រូវបានយកចិត្តទុកដាក់។ កុំពន្យារការសន្ទនាដ៏លំបាក — សេចក្តីសប្បុរសរួមបញ្ចូលទាំងភាពស្មោះត្រង់។ |
| Mostly Judging — organised, plans ahead and finishes. Leave a little room for the unexpected, and for people who need it. | ភាគច្រើនជាអ្នករៀបចំផែនការ — មានរបៀបរៀបរយ គិតទុកជាមុន និងបញ្ចប់ការងារ។ សូមទុកកន្លែងបន្តិចសម្រាប់រឿងដែលមិននឹកស្មានដល់ និងសម្រាប់មនុស្សដែលត្រូវការវា។ |
| Mostly Perceiving — flexible and quick to adapt. Agree deadlines and who owns what, so things get finished. | ភាគច្រើនជាអ្នកបត់បែន — បត់បែន និងសម្របខ្លួនបានលឿន។ សូមព្រមព្រៀងគ្នាលើថ្ងៃផុតកំណត់ និងអ្នកទទួលខុសត្រូវលើអ្វី ដើម្បីឱ្យការងារបានបញ្ចប់។ |
| Evenly mixed — the team has both. Let each side lead where it is strongest. | លាយស្មើគ្នា — ក្រុមមានទាំងពីរ។ សូមឱ្យភាគីនីមួយៗដឹកនាំនៅកន្លែងដែលខ្លួនខ្លាំងបំផុត។ |

## 64. My Home, reorganised

Short labels for the reorganised home page: the tiles, the folded annual goals
and the Last week / This week switch on Weekly Goals.

| English | Khmer (pending) |
|---|---|
| See all {n} | មើលទាំងអស់ {n} |
| Week {n} | សប្តាហ៍ទី {n} |
| Show streaks | បង្ហាញការធ្វើជាប់ៗគ្នា |
| Hide streaks | លាក់ការធ្វើជាប់ៗគ្នា |
| Q{q} goals | គោលដៅត្រីមាសទី {q} |
| Week {wk} numbers are in | លេខសប្តាហ៍ទី {wk} បានបញ្ចូលរួច |
| Week {wk} numbers due Friday | លេខសប្តាហ៍ទី {wk} ត្រូវបញ្ចូលនៅថ្ងៃសុក្រ |
| {year} goals | គោលដៅឆ្នាំ {year} |
| 1 goal · {pct}% | គោលដៅ 1 · {pct}% |
| {n} goals · {pct}% on average | គោលដៅ {n} · ជាមធ្យម {pct}% |
| No goals set for this year yet. | មិនទាន់មានគោលដៅសម្រាប់ឆ្នាំនេះនៅឡើយទេ។ |
| About me | អំពីខ្ញុំ |
| {n} days off left this year | នៅសល់ថ្ងៃឈប់សម្រាក {n} ថ្ងៃក្នុងឆ្នាំនេះ |
| No score yet | មិនទាន់មានពិន្ទុ |
| Link to a KPI | ភ្ជាប់ទៅ KPI |
| How did last week go? Move each slider to where it ended. | សប្តាហ៍មុនទៅយ៉ាងម៉េចដែរ? សូមរំកិលគ្រាប់រំកិលនីមួយៗទៅកន្លែងដែលវាបានបញ្ចប់។ |
| You didn’t set goals that week. | អ្នកមិនបានកំណត់គោលដៅសម្រាប់សប្តាហ៍នោះទេ។ |

## 65. The Library

The screens around the book summaries (the summaries themselves are English for
now). "Read" means "I have read this book".

| English | Khmer (pending) |
|---|---|
| Library | បណ្ណាល័យ |
| The library could not load. Check your connection and try again. | មិនអាចផ្ទុកបណ្ណាល័យបានទេ។ សូមពិនិត្យការតភ្ជាប់ ហើយសាកល្បងម្តងទៀត។ |
| Five-minute reads of the best books on leading, culture, habits and creativity — the big ideas, made for us. | ការអានរយៈពេលប្រាំនាទីពីសៀវភៅល្អបំផុតស្តីពីការដឹកនាំ វប្បធម៌ ទម្លាប់ និងការច្នៃប្រឌិត — គំនិតធំៗ រៀបចំសម្រាប់យើង។ |
| read | បានអាន |
| Lead & grow | ដឹកនាំ និងរីកចម្រើន |
| People & culture | មនុស្ស និងវប្បធម៌ |
| Habits & goals | ទម្លាប់ និងគោលដៅ |
| Create & communicate | ច្នៃប្រឌិត និងទំនាក់ទំនង |
| {n} min | {n} នាទី |
| Summaries written for YWAM GP in our own words — not by the authors or publishers. Love one? Read the whole book. | សេចក្តីសង្ខេបសរសេរសម្រាប់ YWAM GP ដោយពាក្យរបស់យើងផ្ទាល់ — មិនមែនដោយអ្នកនិពន្ធ ឬអ្នកបោះពុម្ពទេ។ ចូលចិត្តសៀវភៅណាមួយ? សូមអានសៀវភៅទាំងមូល។ |
| Covers from Open Library. | ក្របសៀវភៅពី Open Library។ |
| {n}-minute read | ការអាន {n} នាទី |
| The big idea | គំនិតធំ |
| {n} key insights | ចំណុចសំខាន់ៗ {n} |
| Try this week | សាកល្បងសប្តាហ៍នេះ |
| For us at YWAM GP | សម្រាប់យើងនៅ YWAM GP |
| In one line | ក្នុងមួយបន្ទាត់ |
| Read | បានអាន |
| Mark as read | សម្គាល់ថាបានអាន |
| Next book | សៀវភៅបន្ទាប់ |
| Summary written for YWAM GP in our own words — not by the author or publisher. | សេចក្តីសង្ខេបសរសេរសម្រាប់ YWAM GP ដោយពាក្យរបស់យើងផ្ទាល់ — មិនមែនដោយអ្នកនិពន្ធ ឬអ្នកបោះពុម្ពទេ។ |
| Start here | ចាប់ផ្តើមនៅទីនេះ |
| {n} books to read first for leading at YWAM GP: culture, teams, hard conversations, vision, systems and getting things done. | សៀវភៅ {n} ក្បាលដែលគួរអានមុនគេ សម្រាប់ការដឹកនាំនៅ YWAM GP៖ វប្បធម៌ ក្រុមការងារ ការសន្ទនាពិបាកៗ ចក្ខុវិស័យ ប្រព័ន្ធ និងការធ្វើការងារឱ្យបានសម្រេច។ |
| Continue reading | បន្តអាន |
| See all | មើលទាំងអស់ |
| What’s it about? | និយាយអំពីអ្វី? |
| What’s inside | មានអ្វីខ្លះនៅខាងក្នុង |
| Start reading | ចាប់ផ្តើមអាន |
| Read again | អានម្តងទៀត |
| Intro | សេចក្តីផ្តើម |
| Final summary | សេចក្តីសង្ខេបចុងក្រោយ |
| Done — mark as read | រួចរាល់ — សម្គាល់ថាបានអាន |
| {n} key ideas | គំនិតសំខាន់ៗ {n} |
| Key idea {n} of {m} | គំនិតសំខាន់ទី {n} នៃ {m} |
| Continue — key idea {n} | បន្ត — គំនិតសំខាន់ទី {n} |
| Made at YWAM GP | បង្កើតនៅ YWAM GP |
| Original GP guide | មគ្គុទ្ទេសក៍ដើមរបស់ YWAM GP |
| An original guide written for YWAM GP — not a published book. Every person is different: use it to start conversations, not to put people in boxes. | មគ្គុទ្ទេសក៍ដើមដែលសរសេរសម្រាប់ YWAM GP — មិនមែនជាសៀវភៅបោះពុម្ពទេ។ មនុស្សម្នាក់ៗខុសៗគ្នា៖ ប្រើវាដើម្បីចាប់ផ្តើមការសន្ទនា មិនមែនដើម្បីដាក់មនុស្សក្នុងប្រអប់ទេ។ |

## 66. Books read and required documents (signatures)

| English | Khmer (pending) |
|---|---|
| {n} books read | បានអានសៀវភៅ {n} ក្បាល |
| Five-minute reads | ការអានរយៈពេលប្រាំនាទី |
| On file — runs to {date} | មានក្នុងឯកសារ — ដល់ {date} |
| Your contract has run out — talk to HR | កិច្ចសន្យារបស់អ្នកផុតកំណត់ហើយ — សូមនិយាយជាមួយផ្នែកធនធានមនុស្ស |
| No contract on file yet — talk to HR | មិនទាន់មានកិច្ចសន្យាក្នុងឯកសារនៅឡើយ — សូមនិយាយជាមួយផ្នែកធនធានមនុស្ស |
| New version — read and sign again | កំណែថ្មី — សូមអាន និងចុះហត្ថលេខាម្តងទៀត |
| Read and sign | អាន និងចុះហត្ថលេខា |
| Staff contract | កិច្ចសន្យាបុគ្គលិក |
| View signature | មើលហត្ថលេខា |
| Finish your profile | បំពេញប្រវត្តិរូបរបស់អ្នកឲ្យចប់ |
| {n} of {m} done — every staff member signs these | រួចរាល់ {n} ក្នុងចំណោម {m} — បុគ្គលិកគ្រប់រូបចុះហត្ថលេខាលើឯកសារទាំងនេះ |
| Profile complete | ប្រវត្តិរូបពេញលេញ |
| Profile unfinished | ប្រវត្តិរូបមិនទាន់ពេញលេញ |
| {n} of {m} done | រួចរាល់ {n} ក្នុងចំណោម {m} |
| This document is no longer on the list. | ឯកសារនេះលែងមាននៅក្នុងបញ្ជីហើយ។ |
| Read it again | អានម្តងទៀត |
| View my signature | មើលហត្ថលេខារបស់ខ្ញុំ |
| There is a new version. Please read it again and sign. | មានកំណែថ្មី។ សូមអានវាម្តងទៀត ហើយចុះហត្ថលេខា។ |
| Every staff member reads this and signs it. It takes a few minutes. | បុគ្គលិកគ្រប់រូបអានឯកសារនេះ ហើយចុះហត្ថលេខា។ វាចំណាយពេលតែប៉ុន្មាននាទីប៉ុណ្ណោះ។ |
| Open it again | បើកវាម្តងទៀត |
| Open the document | បើកឯកសារ |
| Agree and sign | យល់ព្រម និងចុះហត្ថលេខា |
| I have read and understood the {title}, and I agree to follow it. | ខ្ញុំបានអាន និងយល់ពី {title} ហើយខ្ញុំយល់ព្រមអនុវត្តតាម។ |
| Your full name | ឈ្មោះពេញរបស់អ្នក |
| Your signature | ហត្ថលេខារបស់អ្នក |
| Sign here with your finger | ចុះហត្ថលេខានៅទីនេះដោយម្រាមដៃរបស់អ្នក |
| Sign | ចុះហត្ថលេខា |
| Your signature is kept with the date and your name. Only you, admins and HR can see it. | ហត្ថលេខារបស់អ្នកត្រូវបានរក្សាទុកជាមួយកាលបរិច្ឆេទ និងឈ្មោះរបស់អ្នក។ មានតែអ្នក អ្នកគ្រប់គ្រង និងផ្នែកធនធានមនុស្សទេដែលអាចមើលឃើញ។ |
| Open the document first. | សូមបើកឯកសារជាមុនសិន។ |
| Tick the box to say you have read it. | សូមធីកប្រអប់ ដើម្បីបញ្ជាក់ថាអ្នកបានអានរួចហើយ។ |
| Type your full name. | សូមវាយឈ្មោះពេញរបស់អ្នក។ |
| Draw your signature in the box. | សូមគូរហត្ថលេខារបស់អ្នកក្នុងប្រអប់។ |
| Signed — thank you | បានចុះហត្ថលេខា — សូមអរគុណ |
| This document was just updated — please open it again. | ឯកសារនេះទើបតែត្រូវបានធ្វើបច្ចុប្បន្នភាព — សូមបើកវាម្តងទៀត។ |
| Could not sign — try again. | មិនអាចចុះហត្ថលេខាបានទេ — សូមព្យាយាមម្តងទៀត។ |
| No connection — your signature was not sent. Try again when you are online. | គ្មានអ៊ីនធឺណិត — ហត្ថលេខារបស់អ្នកមិនទាន់បានផ្ញើទេ។ សូមព្យាយាមម្តងទៀតពេលមានអ៊ីនធឺណិត។ |
| Could not load the signature. | មិនអាចបើកហត្ថលេខាបានទេ។ |
| Papers every staff member reads and signs in the app. With a current staff contract, they are what makes a profile complete. | ឯកសារដែលបុគ្គលិកគ្រប់រូបអាន និងចុះហត្ថលេខាក្នុងកម្មវិធី។ រួមជាមួយកិច្ចសន្យាបុគ្គលិកដែលនៅមានសុពលភាព ទាំងនេះធ្វើឲ្យប្រវត្តិរូបពេញលេញ។ |
| Couldn’t load the list. | មិនអាចបើកបញ្ជីបានទេ។ |
| No file yet | មិនទាន់មានឯកសារ |
| {n} of {m} signed | បានចុះហត្ថលេខា {n} ក្នុងចំណោម {m} |
| Add the PDF or a link so people can read it. | បន្ថែម PDF ឬតំណ ដើម្បីឲ្យមនុស្សអាចអានបាន។ |
| Or a link instead of a file | ឬតំណជំនួសឲ្យឯកសារ |
| Replace file | ប្តូរឯកសារ |
| Upload PDF | ផ្ទុក PDF ឡើង |
| A new file asks everyone to sign again | ឯកសារថ្មីនឹងស្នើឲ្យគ្រប់គ្នាចុះហត្ថលេខាម្តងទៀត |
| Add a document | បន្ថែមឯកសារ |
| Document title | ចំណងជើងឯកសារ |
| Contract has run out | កិច្ចសន្យាផុតកំណត់ហើយ |
| No contract on file | មិនមានកិច្ចសន្យាក្នុងឯកសារ |
| Profiles complete | ប្រវត្តិរូបពេញលេញ |
| Unfinished ({n}) | មិនទាន់រួច ({n}) |
| Everyone ({n}) | គ្រប់គ្នា ({n}) |
| Everyone is finished. | គ្រប់គ្នាបានបញ្ចប់រួចហើយ។ |
| Complete | ពេញលេញ |
| {n} of {m} | {n} ក្នុងចំណោម {m} |
| Could not read that file | មិនអាចអានឯកសារនោះបានទេ |
| That file is too big — up to about 4 MB. Try a smaller PDF, or a link. | ឯកសារនោះធំពេក — អតិបរមាប្រហែល 4 MB។ សូមសាកល្បង PDF តូចជាងនេះ ឬតំណ។ |
| A PDF or a picture, please. | សូមប្រើ PDF ឬរូបភាព។ |
| That link does not look right — it starts with https:// | តំណនោះហាក់ដូចជាមិនត្រឹមត្រូវ — វាចាប់ផ្តើមដោយ https:// |
| Remove “{title}”? It will no longer be asked of anyone. | លុប “{title}” ចេញ? វានឹងលែងត្រូវបានស្នើពីនរណាម្នាក់ទៀតហើយ។ |
| Child Protection Policy | គោលនយោបាយការពារកុមារ |
| Staff Manual | សៀវភៅណែនាំបុគ្គលិក |
| Signed {date} | បានចុះហត្ថលេខា {date} |
| You signed this on {date}. | អ្នកបានចុះហត្ថលេខាលើឯកសារនេះនៅ {date}។ |

## 67. Looking around without an account (guest)

| English | Khmer (pending) |
|---|---|
| You’re looking around | អ្នកកំពុងមើលជុំវិញ |
| This is the GP app, as a guest. Read the Library, see how the base is doing, and see what every tool does. Nothing here is saved to an account. | នេះជាកម្មវិធី GP ក្នុងនាមជាភ្ញៀវ។ អានបណ្ណាល័យ មើលថាមូលដ្ឋានកំពុងដំណើរការយ៉ាងណា និងមើលថាឧបករណ៍នីមួយៗធ្វើអ្វីខ្លះ។ គ្មានអ្វីនៅទីនេះត្រូវបានរក្សាទុកក្នុងគណនីទេ។ |
| How the base is doing this week — ministry numbers for Siem Reap and Poipet. | មូលដ្ឋានកំពុងដំណើរការយ៉ាងណាសប្តាហ៍នេះ — តួលេខកិច្ចការបម្រើសម្រាប់សៀមរាប និងប៉ោយប៉ែត។ |
| What staff use the app for | អ្វីដែលបុគ្គលិកប្រើកម្មវិធីនេះសម្រាប់ |
| Needs a profile | ត្រូវការប្រវត្តិរូប |
| Staff at YWAM GonPreah use all of this with their own profile. It takes a minute to make one. | បុគ្គលិកនៅ YWAM GonPreah ប្រើទាំងអស់នេះជាមួយប្រវត្តិរូបផ្ទាល់ខ្លួន។ ចំណាយពេលតែមួយនាទីប៉ុណ្ណោះដើម្បីបង្កើតមួយ។ |
| This part is for staff with a profile | ផ្នែកនេះសម្រាប់បុគ្គលិកដែលមានប្រវត្តិរូប |
| The team directory shows people’s names, photos and goals, so it is only for people on the base. | បញ្ជីក្រុមបង្ហាញឈ្មោះ រូបថត និងគោលដៅរបស់មនុស្ស ដូច្នេះវាសម្រាប់តែមនុស្សនៅលើមូលដ្ឋានប៉ុណ្ណោះ។ |
| The weekly check-in is private — only you and your mentor ever see your answers. It needs your own profile. | ការពិនិត្យប្រចាំសប្តាហ៍គឺឯកជន — មានតែអ្នក និងអ្នកណែនាំរបស់អ្នកទេដែលឃើញចម្លើយរបស់អ្នក។ វាត្រូវការប្រវត្តិរូបផ្ទាល់ខ្លួនរបស់អ្នក។ |
| Look around without an account | មើលជុំវិញដោយមិនចាំបាច់មានគណនី |
| Read the Library and see the app first — no username needed. | អានបណ្ណាល័យ និងមើលកម្មវិធីជាមុនសិន — មិនចាំបាច់មានឈ្មោះអ្នកប្រើទេ។ |
| Look around | មើលជុំវិញ |
| Write a few goals each week and tick them off — your team can cheer you on. | សរសេរគោលដៅពីរបីរៀងរាល់សប្តាហ៍ ហើយធីកវាពេលធ្វើរួច — ក្រុមរបស់អ្នកអាចលើកទឹកចិត្តអ្នក។ |
| Habit tracker | កម្មវិធីតាមដានទម្លាប់ |
| Small daily habits — prayer, the Bible, exercise, rest — and your streaks. | ទម្លាប់តូចៗប្រចាំថ្ងៃ — ការអធិស្ឋាន ព្រះគម្ពីរ ការហាត់ប្រាណ ការសម្រាក — និងចំនួនថ្ងៃជាប់ៗគ្នារបស់អ្នក។ |
| Weekly health check-in | ការពិនិត្យសុខភាពប្រចាំសប្តាហ៍ |
| A few honest questions each week. Private: only you and your mentor see your answers. | សំណួរស្មោះត្រង់ពីរបីរៀងរាល់សប្តាហ៍។ ឯកជន៖ មានតែអ្នក និងអ្នកណែនាំរបស់អ្នកទេដែលឃើញចម្លើយ។ |
| Log your ministry’s numbers each week and watch them add up for the whole base. | កត់ត្រាតួលេខកិច្ចការបម្រើរបស់អ្នករៀងរាល់សប្តាហ៍ ហើយមើលវាបូកបញ្ចូលគ្នាសម្រាប់មូលដ្ឋានទាំងមូល។ |
| A forty-question test, your type, and how to work well with every type on your team. | តេស្តសែសិបសំណួរ ប្រភេទរបស់អ្នក និងរបៀបធ្វើការល្អជាមួយប្រភេទនីមួយៗក្នុងក្រុមរបស់អ្នក។ |
| Find your top five strengths and see the mix on your team. | ស្វែងរកចំណុចខ្លាំងកំពូលទាំងប្រាំរបស់អ្នក ហើយមើលការលាយបញ្ចូលគ្នាក្នុងក្រុមរបស់អ្នក។ |
| Choose a mentor to walk with you, and meet one-on-one. | ជ្រើសរើសអ្នកណែនាំម្នាក់ឲ្យដើរជាមួយអ្នក ហើយជួបគ្នាមួយទល់មួយ។ |
| Leave requests | សំណើសុំច្បាប់ |
| Ask for days away, and see who is covering. | សុំថ្ងៃឈប់ ហើយមើលថាអ្នកណាជួសជំនួស។ |
| Team directory | បញ្ជីក្រុម |
| Everyone on the base: their ministries, goals, types and strengths. | មនុស្សគ្រប់គ្នានៅលើមូលដ្ឋាន៖ កិច្ចការបម្រើ គោលដៅ ប្រភេទ និងចំណុចខ្លាំងរបស់ពួកគេ។ |

### Ministry tools: Campus Leadership “My week” and the Cafe tool

| English | Khmer (draft) |
|---|---|
| Couldn’t load your week. | មិនអាចផ្ទុកសប្តាហ៍របស់អ្នកបានទេ។ |
| These are your leadership numbers for the week — counted from what you log here. | ទាំងនេះជាលេខដឹកនាំរបស់អ្នកសម្រាប់សប្តាហ៍នេះ — រាប់ចេញពីអ្វីដែលអ្នកកត់ត្រានៅទីនេះ។ |
| Log something | កត់ត្រាអ្វីមួយ |
| With whom? | ជាមួយអ្នកណា? |
| Which partner? | ដៃគូមួយណា? |
| Someone new | អ្នកថ្មី |
| Their name | ឈ្មោះរបស់គាត់ |
| How many hours? | ប៉ុន្មានម៉ោង? |
| When? | ពេលណា? |
| Nothing logged this week yet. Tap above as things happen — it takes a second. | មិនទាន់មានអ្វីកត់ត្រាក្នុងសប្តាហ៍នេះនៅឡើយទេ។ ចុចខាងលើពេលមានរឿងកើតឡើង — ចំណាយតែមួយវិនាទីប៉ុណ្ណោះ។ |
| End-of-week reflection | ការពិចារណាចុងសប្តាហ៍ |
| How did the week go? 1 is poor, 10 is excellent. | សប្តាហ៍នេះយ៉ាងម៉េចដែរ? ១ គឺខ្សោយ ១០ គឺល្អឥតខ្ចោះ។ |
| A line about the week (optional) | មួយបន្ទាត់អំពីសប្តាហ៍នេះ (មិនចាំបាច់) |
| Update | ធ្វើបច្ចុប្បន្នភាព |
| My partners | ដៃគូរបស់ខ្ញុំ |
| Churches, supporters and friends of the base you keep in touch with. Add them once; tap “Connected” when you do. | ក្រុមជំនុំ អ្នកគាំទ្រ និងមិត្តភក្តិរបស់មូលដ្ឋាន ដែលអ្នករក្សាទំនាក់ទំនងជាមួយ។ បន្ថែមពួកគេម្តង រួចចុច “បានទាក់ទង” ពេលអ្នកទាក់ទង។ |
| {n} days ago | {n} ថ្ងៃមុន |
| Connected | បានទាក់ទង |
| Church or organisation | ក្រុមជំនុំ ឬអង្គការ |
| Base plants | ការបង្កើតមូលដ្ឋានថ្មី |
| Places you are praying about or planning a new base. Those not yet launched count as Base Plants in Planning. | កន្លែងដែលអ្នកកំពុងអធិស្ឋាន ឬរៀបចំផែនការបង្កើតមូលដ្ឋានថ្មី។ កន្លែងដែលមិនទាន់ចាប់ផ្តើម រាប់ជាការរៀបចំផែនការបង្កើតមូលដ្ឋានថ្មី។ |
| Name, e.g. YWAM Battambang | ឈ្មោះ ឧ. YWAM បាត់ដំបង |
| No connection — try again when you are online. | គ្មានអ៊ីនធឺណិត — សូមព្យាយាមម្តងទៀតពេលអ្នកមានអ៊ីនធឺណិត។ |
| Choose who it was with. | ជ្រើសរើសថាជាមួយអ្នកណា។ |
| Choose the partner. | ជ្រើសរើសដៃគូ។ |
| Type their name. | វាយឈ្មោះរបស់គាត់។ |
| Remove this partner from your list? | ដកដៃគូនេះចេញពីបញ្ជីរបស់អ្នក? |
| Remove this from the list? | ដកនេះចេញពីបញ្ជី? |
| Type a name. | វាយឈ្មោះមួយ។ |
| The cafe tool is for the cafe team. | ឧបករណ៍ហាងកាហ្វេ គឺសម្រាប់ក្រុមហាងកាហ្វេ។ |
| Couldn’t load the cafe. | មិនអាចផ្ទុកហាងកាហ្វេបានទេ។ |
| Open the cafe | បើកហាងកាហ្វេ |
| We’re open | យើងបើកហើយ |
| Closed at {time} | បានបិទនៅម៉ោង {time} |
| cash {amount} | សាច់ប្រាក់ {amount} |
| Open since {time} | បើកតាំងពីម៉ោង {time} |
| Customers | អតិថិជន |
| Cups | កែវ |
| Takings | ចំណូល |
| Expenses | ចំណាយ |
| Go to the till | ទៅកន្លែងគិតលុយ |
| Close for the day | បិទសម្រាប់ថ្ងៃនេះ |
| Cash in the drawer ($) | សាច់ប្រាក់ក្នុងថត ($) |
| Close for today | បិទថ្ងៃនេះ |
| Open again | បើកម្តងទៀត |
| Opening the cafe counts the day as open. Every sale, conversation and expense fills this week’s cafe numbers by itself. | ការបើកហាងកាហ្វេ រាប់ថ្ងៃនេះជាថ្ងៃបើកទ្វារ។ រាល់ការលក់ ការសន្ទនា និងការចំណាយ បំពេញលេខហាងកាហ្វេសប្តាហ៍នេះដោយខ្លួនឯង។ |
| The cafe isn’t open yet today — open it on the Today tab first. | ហាងកាហ្វេមិនទាន់បើកថ្ងៃនេះនៅឡើយទេ — សូមបើកវានៅផ្ទាំង ថ្ងៃនេះ ជាមុនសិន។ |
| Tap the menu to start an order. | ចុចលើម៉ឺនុយ ដើម្បីចាប់ផ្តើមការកុម្ម៉ង់។ |
| Total | សរុប |
| Charge | គិតលុយ |
| Today’s orders | ការកុម្ម៉ង់ថ្ងៃនេះ |
| Undo | មិនធ្វើវិញ |
| No orders yet today. | មិនទាន់មានការកុម្ម៉ង់ថ្ងៃនេះនៅឡើយទេ។ |
| Expense | ចំណាយ |
| What for? e.g. milk, ice | សម្រាប់អ្វី? ឧ. ទឹកដោះគោ ទឹកកក |
| Who is working the week of {date}. Tap a box to choose. | អ្នកណាធ្វើការក្នុងសប្តាហ៍ {date}។ ចុចលើប្រអប់ ដើម្បីជ្រើសរើស។ |
| Week {n} — these are the numbers the cafe tool fills in. | សប្តាហ៍ទី {n} — ទាំងនេះជាលេខដែលឧបករណ៍ហាងកាហ្វេបំពេញឱ្យ។ |
| Days open | ថ្ងៃបើកទ្វារ |
| Cups sold | កែវដែលបានលក់ |
| Profit | ប្រាក់ចំណេញ |
| Gospel conversations | ការសន្ទនាអំពីដំណឹងល្អ |
| Cups each day | កែវក្នុងមួយថ្ងៃៗ |
| Best sellers | លក់ដាច់ជាងគេ |
| Price | តម្លៃ |
| cup | កែវ |
| Add an item | បន្ថែមមុខទំនិញ |
| Items ticked “cup” count as Cups Sold. | មុខទំនិញដែលបានធីក “កែវ” រាប់ជាកែវដែលបានលក់។ |
| Opening checklist | បញ្ជីត្រួតពិនិត្យពេលបើក |
| Closing checklist | បញ្ជីត្រួតពិនិត្យពេលបិទ |
| Shifts (separated by commas) | វេនការងារ (បំបែកដោយសញ្ញាក្បៀស) |
| The order is empty. | ការកុម្ម៉ង់នៅទទេ។ |
| Only the cafe’s leader can change the menu. | មានតែអ្នកដឹកនាំហាងកាហ្វេទេ ដែលអាចផ្លាស់ប្តូរម៉ឺនុយបាន។ |
| Sold | បានលក់ |
| Undo this order? | បោះបង់ការកុម្ម៉ង់នេះ? |
| Type the amount. | វាយចំនួនទឹកប្រាក់។ |
| Leadership board | ផ្ទាំងដឹកនាំ |
| Cafe tool | ឧបករណ៍ហាងកាហ្វេ |
| The numbers | លេខ |
| When the cafe tool is used, these numbers fill themselves in from it. | ពេលប្រើឧបករណ៍ហាងកាហ្វេ លេខទាំងនេះបំពេញដោយខ្លួនឯងពីវា។ |
| Partner connection | ការទាក់ទងជាមួយដៃគូ |
| Spoke at a church | បានចែកចាយនៅក្រុមជំនុំ |
| Spoke at a YWAM base | បានចែកចាយនៅមូលដ្ឋាន YWAM |
| Shared the gospel | បានចែកចាយដំណឹងល្អ |
| Teaching prepped | បានរៀបចំការបង្រៀន |
| Meeting led | បានដឹកនាំការប្រជុំ |
| Department meeting | ការប្រជុំផ្នែក |
| What you talked about (optional) | អ្វីដែលអ្នកបាននិយាយគ្នា (មិនចាំបាច់) |
| Which church? | ក្រុមជំនុំណា? |
| Which base? | មូលដ្ឋានណា? |
| Where, and with whom? (optional) | នៅឯណា និងជាមួយអ្នកណា? (មិនចាំបាច់) |
| Topic | ប្រធានបទ |
| Which meeting? | ការប្រជុំណា? |
| Which department? | ផ្នែកណា? |
| Praying | កំពុងអធិស្ឋាន |
| Exploring | កំពុងស្វែងយល់ |
| Planning | កំពុងរៀបចំផែនការ |
| Preparing | កំពុងត្រៀម |
| Launched | បានចាប់ផ្តើម |
| Base vision | ចក្ខុវិស័យមូលដ្ឋាន |
| Communications | ការទំនាក់ទំនង |
| Partner relationships | ទំនាក់ទំនងជាមួយដៃគូ |
| Till | កន្លែងគិតលុយ |
| Rota | តារាងវេន |
| Set up | រៀបចំ |

### Leadership Overview, the Tuesday meeting, the money ahead, and HangPopok at the cafe

| English | Khmer (draft) |
|---|---|
| HangPopok totals are in for today. | ចំនួនសរុបពី HangPopok សម្រាប់ថ្ងៃនេះ បានបញ្ចូលហើយ។ |
| HangPopok totals not entered yet — on the Till tab, at closing. | មិនទាន់បញ្ចូលចំនួនសរុបពី HangPopok នៅឡើយទេ — នៅផ្ទាំងកន្លែងគិតលុយ ពេលបិទ។ |
| Enter the HangPopok totals | បញ្ចូលចំនួនសរុបពី HangPopok |
| Today’s totals from HangPopok | ចំនួនសរុបថ្ងៃនេះពី HangPopok |
| HangPopok is our till. At closing, copy these from its daily sales report — they count as this week’s sales. | HangPopok គឺជាកន្លែងគិតលុយរបស់យើង។ ពេលបិទ សូមចម្លងលេខទាំងនេះពីរបាយការណ៍លក់ប្រចាំថ្ងៃរបស់វា — វារាប់ជាការលក់ប្រចាំសប្តាហ៍នេះ។ |
| Sales ($) | ការលក់ ($) |
| Receipts | វិក្កយបត្រ |
| Save the totals | រក្សាទុកចំនួនសរុប |
| Saved at {time} by {name} | បានរក្សាទុកនៅម៉ោង {time} ដោយ {name} |
| Our till | កន្លែងគិតលុយរបស់យើង |
| This app | កម្មវិធីនេះ |
| The till tab asks for the day’s totals from HangPopok. The menu below is only used when selling in this app. | ផ្ទាំងកន្លែងគិតលុយ សុំចំនួនសរុបប្រចាំថ្ងៃពី HangPopok។ ម៉ឺនុយខាងក្រោម ប្រើតែពេលលក់ក្នុងកម្មវិធីនេះប៉ុណ្ណោះ។ |
| Sell from the menu here. If the cafe rings up sales in HangPopok, choose it — then the day’s totals are typed in at closing. | លក់ពីម៉ឺនុយនៅទីនេះ។ ប្រសិនបើហាងកាហ្វេគិតលុយក្នុង HangPopok សូមជ្រើសរើសវា — បន្ទាប់មកវាយបញ្ចូលចំនួនសរុបប្រចាំថ្ងៃពេលបិទ។ |
| Type the totals first. | សូមវាយចំនួនសរុបជាមុនសិន។ |
| Clear leaders | អ្នកដឹកនាំច្បាស់លាស់ |
| Tuesday {date} | ថ្ងៃអង្គារ {date} |
| Money ahead | ថវិកាខាងមុខ |
| short in {month} | ខ្វះនៅខែ {month} |
| ministries have a clear leader | កិច្ចការបម្រើមានអ្នកដឹកនាំច្បាស់លាស់ |
| No leader yet: | មិនទាន់មានអ្នកដឹកនាំ៖ |
| Every ministry has a leader. | កិច្ចការបម្រើនីមួយៗមានអ្នកដឹកនាំហើយ។ |
| Who leads what | អ្នកណាដឹកនាំអ្វី |
| A leader is set on each person’s profile by an admin. | អ្នកគ្រប់គ្រង (admin) កំណត់អ្នកដឹកនាំនៅលើប្រវត្តិរូបរបស់បុគ្គលម្នាក់ៗ។ |
| Facilitating | សម្របសម្រួល |
| Nobody yet | មិនទាន់មាននរណាម្នាក់ |
| Translating | បកប្រែ |
| Plan the Tuesdays | រៀបចំផែនការថ្ងៃអង្គារ |
| Departments this week | ផ្នែកនានាក្នុងសប្តាហ៍នេះ |
| At this rate the money runs short in {month}. | តាមល្បឿននេះ ថវិកានឹងខ្វះនៅខែ {month}។ |
| In six months: {money} | ក្នុងរយៈពេលប្រាំមួយខែ៖ {money} |
| That leadership code didn’t work. | កូដថ្នាក់ដឹកនាំនោះមិនត្រឹមត្រូវទេ។ |
| Base finances need the leadership code. | ហិរញ្ញវត្ថុមូលដ្ឋាន ត្រូវការកូដថ្នាក់ដឹកនាំ។ |
| Enter the leadership code | បញ្ចូលកូដថ្នាក់ដឹកនាំ |
| Base finances | ហិរញ្ញវត្ថុមូលដ្ឋាន |
| Cash reserve | ទុនបម្រុងសាច់ប្រាក់ |
| Coming in | ចំណូល |
| Going out | ចំណាយ |
| Balance | សមតុល្យ |
| Type what you expect to come in and go out each month. It starts from the latest Base Finances. | វាយអ្វីដែលអ្នករំពឹងថានឹងចូល និងចេញក្នុងមួយខែៗ។ វាចាប់ផ្តើមពីហិរញ្ញវត្ថុមូលដ្ឋានចុងក្រោយបំផុត។ |
| The Tuesday morning meeting: who facilitates, who translates, and the topics to hit. | ការប្រជុំព្រឹកថ្ងៃអង្គារ៖ អ្នកណាសម្របសម្រួល អ្នកណាបកប្រែ និងប្រធានបទដែលត្រូវលើកឡើង។ |
| next | បន្ទាប់ |
| Someone else… | អ្នកផ្សេងទៀត… |
| Facilitator | អ្នកសម្របសម្រួល |
| Translator | អ្នកបកប្រែ |
| Topics to hit | ប្រធានបទដែលត្រូវលើកឡើង |
| e.g. Outreach week, prayer for the DTS | ឧ. សប្តាហ៍ចេញផ្សព្វផ្សាយ ការអធិស្ឋានសម្រាប់ DTS |
| That’s plenty for one meeting. | នេះគ្រប់គ្រាន់ហើយសម្រាប់ការប្រជុំមួយ។ |
| Tuesday morning meeting | ការប្រជុំព្រឹកថ្ងៃអង្គារ |

### The Library is now ten-minute reads

| English | Khmer (draft) |
|---|---|
| Ten-minute reads | ការអានរយៈពេលដប់នាទី |
| Ten-minute reads of the best books on leading, culture, habits and creativity — the big ideas, made for us. | ការអានរយៈពេលដប់នាទីពីសៀវភៅល្អបំផុតស្តីពីការដឹកនាំ វប្បធម៌ ទម្លាប់ និងការច្នៃប្រឌិត — គំនិតធំៗ រៀបចំសម្រាប់យើង។ |

### Bottom bar: a short label where the full Khmer does not fit

| English | Khmer (draft) |
|---|---|
| Tab: My Ministry (the bottom-bar tab only; elsewhere My Ministry stays កិច្ចការបម្រើរបស់ខ្ញុំ) | ការបម្រើ |

### The Library read aloud

| English | Khmer (draft) |
|---|---|
| Listen | ស្តាប់ |
| Pause | ផ្អាក |
| Speed | ល្បឿន |
| This phone has no Khmer voice yet. Switch the app to English to listen, or add a Khmer voice in your phone’s settings. | ទូរស័ព្ទនេះមិនទាន់មានសំឡេងភាសាខ្មែរនៅឡើយទេ។ ប្តូរកម្មវិធីទៅជាភាសាអង់គ្លេសដើម្បីស្តាប់ ឬបន្ថែមសំឡេងខ្មែរនៅក្នុងការកំណត់ទូរស័ព្ទរបស់អ្នក។ |

### Library audio (the player)

| English | Khmer (draft) |
|---|---|
| This book has no recording yet, and this phone cannot read aloud. | សៀវភៅនេះមិនទាន់មានការថតសំឡេងនៅឡើយទេ ហើយទូរស័ព្ទនេះមិនអាចអានឮៗបានទេ។ |
| Tap 🎧 to start listening. | ចុច 🎧 ដើម្បីចាប់ផ្តើមស្តាប់។ |
| GP Library | បណ្ណាល័យ GP |


### The Library follows the app's language: Khmer covers, titles and authors

The Library no longer has its own English / ខ្មែរ switch: when the app is in Khmer, every
book's cover, title, author and summary is Khmer. Pages turn by swiping, with a short hint
the first few times.

| English | Khmer (draft) |
|---|---|
| Swipe to turn the page | អូសដើម្បីបើកទំព័រ |

Book titles and authors (in `public/library-km.js`; authors are sounded out in Khmer letters):

| English | Khmer (draft) |
|---|---|
| Developing the Leader Within You — John C. Maxwell | អភិវឌ្ឍអ្នកដឹកនាំនៅក្នុងខ្លួនអ្នក — ចន ស៊ី. ម៉ាក់ស្វែល |
| First, Break All the Rules — Marcus Buckingham & Curt Coffman | ដំបូង ចូរបំបែកច្បាប់ទាំងអស់ — ម៉ាកឃឹស ប៊ុកឃីងហាំ និង ឃឺត ខូហ្វមែន |
| Good to Great — Jim Collins | ពីល្អ ទៅអស្ចារ្យ — ជីម ខូលីនស៍ |
| Never Split the Difference — Chris Voss (with Tahl Raz) | កុំចែកពាក់កណ្ដាលឲ្យសោះ — គ្រីស វ៉ូស (ជាមួយ តាល់ រ៉ាស) |
| Predictable Success — Les McKeown | ជោគជ័យដែលអាចទាយទុកបាន — ឡេស ម៉ាក់ឃីអូន |
| The 4 Disciplines of Execution — Chris McChesney, Sean Covey & Jim Huling | វិន័យទាំង 4 នៃការអនុវត្ត — គ្រីស ម៉ាក់ឆេសនី, ស៊ន ខូវី និង ជីម ហ៊ូលីង |
| Thou Shall Prosper — Rabbi Daniel Lapin | ចូរចម្រើនរុងរឿង — រ៉ាប៊ី ដានីយ៉ែល ឡាពីន |
| The E-Myth Revisited — Michael E. Gerber | ទេវកថាសហគ្រិន ពិនិត្យឡើងវិញ — ម៉ៃឃើល អ៊ី. ហ្គឺប័រ |
| The Tipping Point — Malcolm Gladwell | ចំណុចរបត់ — ម៉ាល់ខម ហ្គ្លែដវែល |
| The 21 Irrefutable Laws of Leadership — John C. Maxwell | ច្បាប់ 21 នៃភាពជាអ្នកដឹកនាំ ដែលមិនអាចប្រកែកបាន — ចន ស៊ី. ម៉ាក់ស្វែល |
| How to Win Friends & Influence People — Dale Carnegie | របៀបរាប់អានមិត្ត និងមានឥទ្ធិពលលើមនុស្ស — ដេល ខាណេហ្គី |
| Extreme Ownership — Jocko Willink & Leif Babin | ការទទួលខុសត្រូវទាំងស្រុង — ចូកូ វីលលីង និង លីហ្វ បាប៊ីន |
| Thanks for the Feedback — Douglas Stone & Sheila Heen | អរគុណសម្រាប់មតិកែលម្អ — ដាក់ក្លាស ស្តូន និង ស៊ីឡា ហ៊ីន |
| The Five Dysfunctions of a Team — Patrick Lencioni | ចំណុចខ្សោយទាំង 5 នៃក្រុមការងារ — ផាទ្រីក លេនស៊ីអូនី |
| Emotional Intelligence — Daniel Goleman | បញ្ញាផ្លូវអារម្មណ៍ — ដានីយ៉ែល ហ្គោលមែន |
| Leaders Eat Last — Simon Sinek | អ្នកដឹកនាំញ៉ាំក្រោយគេ — ស៊ីម៉ូន ស៊ីណេក |
| Lean In — Sheryl Sandberg | ហ៊ានឈានចូល — ស៊ែរីល សេនប៊ឺក |
| Start with Why — Simon Sinek | ចាប់ផ្តើមពីហេតុអ្វី — ស៊ីម៉ូន ស៊ីណេក |
| Boundaries — Henry Cloud & John Townsend | ព្រំដែន — ហេនរី ក្លោដ និង ចន តោនសិន |
| The Power of Moments — Chip Heath & Dan Heath | អំណាចនៃគ្រាពិសេស — ឈីប ហ៊ីធ និង ដេន ហ៊ីធ |
| The Advantage — Patrick Lencioni | គុណសម្បត្តិឈ្នះ — ផាទ្រីក លេនស៊ីអូនី |
| Multipliers — Liz Wiseman (with Greg McKeown) | អ្នកពង្រីកសមត្ថភាព — លីស វ៉ាយស៍មែន (ជាមួយ ហ្គ្រេក ម៉ាក់ឃីអូន) |
| Crucial Conversations — Kerry Patterson, Joseph Grenny, Ron McMillan & Al Switzler | ការសន្ទនាដ៏សំខាន់ — ឃែរី ផាត់ធើសិន, យ៉ូសែប គ្រេននី, រ៉ុន ម៉ាក់មីឡាន និង អាល់ ស្វីតស្លឺរ |
| The Ideal Team Player — Patrick Lencioni | សមាជិកក្រុមដ៏ល្អឥតខ្ចោះ — ផាទ្រីក លេនស៊ីអូនី |
| Atomic Habits — James Clear | ទម្លាប់តូចៗ ផលធំៗ — ជេមស៍ ក្លៀរ |
| Decisive — Chip Heath & Dan Heath | ការសម្រេចចិត្តដ៏មុតមាំ — ឈីប ហ៊ីធ និង ដេន ហ៊ីធ |
| Drive — Daniel H. Pink | កម្លាំងជំរុញ — ដានីយ៉ែល អេច. ភីង |
| Getting Things Done — David Allen | ធ្វើការងារឲ្យបានសម្រេច — ដេវីដ អាឡែន |
| Grit — Angela Duckworth | ការតស៊ូ — អេនជេឡា ដាក់វឺត |
| Mindset — Carol S. Dweck | ផ្នត់គំនិត — ខារ៉ុល អេស. ដវែក |
| Rich Dad Poor Dad — Robert T. Kiyosaki | ឪពុកអ្នកមាន ឪពុកអ្នកក្រ — រ៉ូប៊ឺត ធី. គីយ៉ូសាគី |
| Think Like a Freak — Steven D. Levitt & Stephen J. Dubner | គិតឲ្យប្លែកពីគេ — ស្ទីវិន ឌី. លេវីត និង ស្ទីវិន ជេ. ដាប់ណឺ |
| Lead Like Jesus — Ken Blanchard & Phil Hodges | ដឹកនាំដូចព្រះយេស៊ូវ — ខេន ប្លែនឆាដ និង ហ្វីល ហដជីស |
| The 4-Hour Workweek — Tim Ferriss | ធ្វើការ 4 ម៉ោងក្នុងមួយសប្តាហ៍ — ធីម ហ្វែរីស |
| The 7 Habits of Highly Effective People — Stephen R. Covey | ទម្លាប់ទាំង 7 របស់មនុស្សដែលមានប្រសិទ្ធភាពខ្ពស់ — ស្ទីវិន អរ. ខូវី |
| The Compound Effect — Darren Hardy | ឥទ្ធិពលបូកបន្ថែម — ដារិន ហាឌី |
| The Power of Habit — Charles Duhigg | អំណាចនៃទម្លាប់ — ឆាលស៍ ឌូហ៊ីក |
| Deep Work — Cal Newport | ការងារផ្ចង់អារម្មណ៍ជ្រៅ — ខាល់ ញូវផត |
| The Psychology of Money — Morgan Housel | ចិត្តវិទ្យានៃលុយកាក់ — ម៉ក់ហ្គិន ហៅស៍ល |
| Made to Stick — Chip Heath & Dan Heath | គំនិតដែលចាំមិនភ្លេច — ឈីប ហ៊ីធ និង ដេន ហ៊ីធ |
| Purple Cow — Seth Godin | គោពណ៌ស្វាយ — សេត ហ្គូឌីន |
| Switch On Your Brain — Dr. Caroline Leaf | បើកដំណើរការខួរក្បាលរបស់អ្នក — វេជ្ជបណ្ឌិត ខារ៉ូឡាញ លីហ្វ |
| Building a StoryBrand — Donald Miller | កសាងម៉ាកតាមរយៈរឿង (StoryBrand) — ដូណាល់ មីល័រ |
| The War of Art — Steven Pressfield | សង្គ្រាមនៃសិល្បៈ — ស្ទីវិន ប្រេសហ្វៀល |
| Working Well with Westerners — GP Library | ធ្វើការជាមួយជនជាតិលោកខាងលិចឲ្យបានល្អ — បណ្ណាល័យ GP |
| Working Well with Cambodians — GP Library | ធ្វើការជាមួយជនជាតិខ្មែរឱ្យបានល្អ — បណ្ណាល័យ GP |


### The YWAM classics shelf (ten books, whole text in Khmer)

The whole Khmer text of each book is in `public/library-km.js` (ids below the GP guides). Please check especially the Christian terms (ការកោតខ្លាចព្រះអម្ចាស់, ការអធិស្ឋានអង្វរ, ឆ្នាំយូបេល) against the Khmer Bible we use.

| English | Khmer (draft) |
|---|---|
| YWAM classics | សៀវភៅសំខាន់ៗរបស់ YWAM |
| Is That Really You, God? — Loren Cunningham with Janice Rogers | តើនោះពិតជាព្រះអង្គមែនឬ ព្រះជាម្ចាស់? — ឡូរិន ខានីងហាំ ជាមួយ ចេនីស រ៉ូជើស |
| Making Jesus Lord — Loren Cunningham | ការតាំងព្រះយេស៊ូវជាព្រះអម្ចាស់ — ឡូរិន ខានីងហាំ |
| Daring to Live on the Edge — Loren Cunningham | ហ៊ានរស់នៅលើគែម — ឡូរិន ខានីងហាំ |
| Intimate Friendship with God — Joy Dawson | មិត្តភាពស្និទ្ធស្នាលជាមួយព្រះ — ជយ ដាសុន |
| Intercession, Thrilling and Fulfilling — Joy Dawson | ការអធិស្ឋានអង្វរ៖ រំភើប និងពេញចិត្ត — ជយ ដាសុន |
| The Father Heart of God — Floyd McClung | ព្រះហឫទ័យជាព្រះវរបិតារបស់ព្រះ — ហ្វ្លយដ៍ ម៉ាក់ក្លាំង |
| Spiritual Warfare for Every Christian — Dean Sherman | សង្គ្រាមខាងវិញ្ញាណ សម្រាប់គ្រីស្ទានគ្រប់រូប — ឌីន ស៊ើរម៉ាន់ |
| Discipling Nations — Darrow L. Miller with Stan Guthrie | ការបង្កើតសិស្សក្នុងចំណោមប្រជាជាតិ — ដារ៉ូ អិល មីលល័រ ជាមួយ ស្ដេន ហ្គាធ្រី |
| The Book That Transforms Nations — Loren Cunningham with Janice Rogers | សៀវភៅដែលផ្លាស់ប្រែប្រជាជាតិ — ឡូរិន ខានីងហាំ ជាមួយ ចេនីស រ៉ូជើស |
| Why Not Women? — Loren Cunningham and David Joel Hamilton | ហេតុអ្វីមិនឲ្យស្ត្រីដឹកនាំ? — ឡូរិន ខានីងហាំ និង ដាវីឌ យ៉ូអែល ហាមីលតុន |
| Ten-minute reads of the best books on leading, culture, habits and creativity, and the YWAM classics — the big ideas, made for us. | ការអានរយៈពេលដប់នាទីពីសៀវភៅល្អបំផុតស្តីពីការដឹកនាំ វប្បធម៌ ទម្លាប់ ការច្នៃប្រឌិត និងសៀវភៅសំខាន់ៗរបស់ YWAM — គំនិតធំៗ រៀបចំសម្រាប់យើង។ |


### 1-on-1s: the check-in, the sheet and the monthly count

The five values are YWAM GP's FIGHT — the letters stay in English so the word still spells FIGHT. Their Khmer names, statements and behaviours are YWAM GP's own (from Uriah, Oct 2026) and live in OO_VALUES in teams.html, not here. "Check-in" uses ការរាយការណ៍ as in the weekly health check-in.

| English | Khmer (draft) |
|---|---|
| Open the 1-on-1 | បើកការជួបមួយទល់មួយ |
| {n} 1-on-1s this month ✓ | ជួបមួយទល់មួយ {n} ដងខែនេះ ✓ |
| {n} of {target} 1-on-1s this month | ជួបមួយទល់មួយ {n} ក្នុងចំណោម {target} ដងខែនេះ |
| A quick, honest check-in, so your 1-on-1 can focus on what matters. 1 = struggling · 5 = thriving. | ការរាយការណ៍ខ្លីៗ និងស្មោះត្រង់ ដើម្បីឲ្យការជួបមួយទល់មួយរបស់អ្នកផ្ដោតលើអ្វីដែលសំខាន់។ ១ = ពិបាក · ៥ = រីកចម្រើនល្អ។ |
| How I’m doing | ខ្ញុំសុខសប្បាយយ៉ាងណា |
| Living our values — FIGHT | រស់នៅតាមគុណតម្លៃរបស់យើង — FIGHT |
| Is there anything specific you’d like help with? | តើមានអ្វីជាក់លាក់ដែលអ្នកចង់បានជំនួយទេ? |
| What are you working toward right now? (your personal goals) | តើពេលនេះអ្នកកំពុងខិតខំឆ្ពោះទៅរកអ្វី? (គោលដៅផ្ទាល់ខ្លួនរបស់អ្នក) |
| Anything else your mentor should know? (optional) | មានអ្វីផ្សេងទៀតដែលអ្នកណែនាំរបស់អ្នកគួរដឹងទេ? (មិនចាំបាច់) |
| Date you met | ថ្ងៃដែលបានជួបគ្នា |
| What did you talk about? What stood out? | តើបាននិយាយអំពីអ្វីខ្លះ? អ្វីដែលលេចធ្លោ? |
| To follow up next time | ត្រូវតាមដានលើកក្រោយ |
| Something they are growing in, or will try | អ្វីដែលគាត់កំពុងរីកចម្រើន ឬនឹងសាកល្បង |
| Add another | បន្ថែមមួយទៀត |
| Only the two of you see the check-in and these notes. | មានតែអ្នកទាំងពីរនាក់ទេដែលឃើញការរាយការណ៍ និងកំណត់ចំណាំទាំងនេះ។ |
| Done · {date} | រួចរាល់ · {date} |
| Requested | បានស្នើសុំ |
| Waiting for you | កំពុងរង់ចាំអ្នក |
| No goals for this year yet. | មិនទាន់មានគោលដៅសម្រាប់ឆ្នាំនេះនៅឡើយទេ។ |
| 1-on-1 with {name} | ជួបមួយទល់មួយជាមួយ {name} |
| From last time | ពីលើកមុន |
| Things you said you’d follow up — tick what’s done. | អ្វីដែលបាននិយាយថានឹងតាមដាន — គូសធីកលើអ្វីដែលធ្វើរួច។ |
| Your check-in | ការរាយការណ៍របស់អ្នក |
| A note for {name} (optional) | សារសម្រាប់ {name} (មិនចាំបាច់) |
| e.g. Can we meet this week? | ឧ. តើយើងអាចជួបគ្នាសប្ដាហ៍នេះបានទេ? |
| Send my request | ផ្ញើសំណើរបស់ខ្ញុំ |
| Ask {name} for a 1-on-1 — they’ll fill in a short check-in first, so you can see how they’re doing before you meet. | ស្នើសុំជួបមួយទល់មួយជាមួយ {name} — គាត់នឹងបំពេញការរាយការណ៍ខ្លីមួយជាមុនសិន ដើម្បីឲ្យអ្នកឃើញថាគាត់សុខសប្បាយយ៉ាងណា មុនពេលជួបគ្នា។ |
| Ask {name} for a 1-on-1 | ស្នើសុំជួបមួយទល់មួយជាមួយ {name} |
| Already met? Log it | បានជួបគ្នារួចហើយ? កត់ត្រាវា |
| Save this 1-on-1 | រក្សាទុកការជួបនេះ |
| {name}’s check-in | ការរាយការណ៍របស់ {name} |
| Save my check-in | រក្សាទុកការរាយការណ៍របស់ខ្ញុំ |
| Change my check-in | កែការរាយការណ៍របស់ខ្ញុំ |
| Waiting for {name} to fill in their check-in. | កំពុងរង់ចាំ {name} បំពេញការរាយការណ៍របស់គាត់។ |
| No check-in for this one. | លើកនេះគ្មានការរាយការណ៍ទេ។ |
| {name}’s goals this year | គោលដៅឆ្នាំនេះរបស់ {name} |
| Your goals this year | គោលដៅឆ្នាំនេះរបស់អ្នក |
| Notes and follow-ups | កំណត់ចំណាំ និងការតាមដាន |
| When you meet | ពេលអ្នកជួបគ្នា |
| Mark as done ✓ | សម្គាល់ថារួចរាល់ ✓ |
| Ask for, or log, a 1-on-1 | ស្នើសុំ ឬកត់ត្រា ការជួបមួយទល់មួយ |
| 1-on-1s coming up | ការជួបមួយទល់មួយដែលនឹងមកដល់ |
| Fill in your check-in | បំពេញការរាយការណ៍របស់អ្នក |
| Accepted — now a quick check-in | បានទទួល — ឥឡូវបំពេញការរាយការណ៍ខ្លីមួយ |
| Please rate each area and value first | សូមដាក់ពិន្ទុលើផ្នែក និងគុណតម្លៃនីមួយៗជាមុនសិន |
| Pick the date you met | ជ្រើសរើសថ្ងៃដែលបានជួបគ្នា |
| Saved — your mentor can see it now | បានរក្សាទុក — ឥឡូវអ្នកណែនាំរបស់អ្នកអាចមើលឃើញ |
| Done — counted for this month | រួចរាល់ — បានរាប់សម្រាប់ខែនេះ |
| Fill in your check-in before your 1-on-1 with {name} | បំពេញការរាយការណ៍របស់អ្នក មុនពេលជួបមួយទល់មួយជាមួយ {name} |
| The app counts {n} this month | កម្មវិធីរាប់បាន {n} ដងខែនេះ |
| Fundraising & finances | ការរៃអង្គាសប្រាក់ និងហិរញ្ញវត្ថុ |
| Physical health | សុខភាពរាងកាយ |
| Emotional health | សុខភាពផ្លូវចិត្ត |
| Relationships | ទំនាក់ទំនង |
| Spiritual life | ជីវិតខាងវិញ្ញាណ |
| Faithful | ស្មោះត្រង់ |
| Innovative | គំនិតច្នៃប្រឌិត |
| Generous | សប្បុរស |
| Humble | ការចុះចូល |
| Tenacious | ការខិតខំប្រឹងប្រែង |
| Would like help with | ចង់បានជំនួយលើ |
| Working toward | កំពុងខិតខំឆ្ពោះទៅរក |
| Also | ផ្សេងទៀត |

### Library: FIGHT: Our Values (a GP guide)

The whole text is in `public/library-km.js` (`fight-our-values`). It quotes YWAM GP's own Khmer
value statements and behaviours word for word — including ដ៏ទៃ in the Generous statement,
where ដទៃ is the usual spelling; worth fixing at the source if leadership agrees.

| English | Khmer (draft) |
|---|---|
| FIGHT: Our Values — GP Library | FIGHT៖ គុណតម្លៃរបស់យើង — បណ្ណាល័យ GP |

### FIGHT v2: the check-in's values (Oct 2026)

The values now carry a statement, three "I…" behaviours, a verse and a guardrail each, in
English and Khmer, in `OO_VALUES` / `OO_FLOW` in teams.html. YWAM GP's Khmer value names are
unchanged; the Khmer statements build on YWAM GP's own; the "I…" behaviours, verses and
guardrails are Claude's drafts — please check, along with the guide's terms: ផ្លូវភេទ
(sexuality), រូបភាព និងវីដេអូអាសអាភាស (pornography), ការទាក់ទាញចំពោះភេទដូចគ្នា (same-sex
attraction), របាំងការពារ (guardrail), ចិត្តតស៊ូ (Grit). ដ៏ទៃ → ដទៃ in the Generous statement.

| English | Khmer (draft) |
|---|---|
| Verse · what it isn’t | ខគម្ពីរ · អ្វីដែលវាមិនមែន |

### Pull to refresh brings in a new version

| English | Khmer (draft) |
|---|---|
| Updating to the latest version… | កំពុងដំឡើងកំណែចុងក្រោយបំផុត… |


### YWAM GP: Campus Leadership titles, YWAM GP roles and the advisory board

"Director of {dept}" fills in the department's Khmer name (នាយក + ផ្នែក), e.g. នាយកសេវាសហគមន៍. Please check the titles especially: នាយកមូលដ្ឋានអន្តរជាតិ / នាយកមូលដ្ឋានជាតិ, and the board roles.

| English | Khmer (draft) |
|---|---|
| YWAM GP | អង្គការ YWAM GP |
| Director of {dept} | នាយក{dept} |
| Your role: {title} | តួនាទីរបស់អ្នក៖ {title} |
| Call | ហៅទូរស័ព្ទ |
| Advisor | ទីប្រឹក្សា |
| President | ប្រធាន |
| Secretary | លេខាធិការ |
| Treasurer | ហិរញ្ញិក |
| YWAM GP Advisory Board | ក្រុមប្រឹក្សាយោបល់ YWAM GP |
| One family in four parts: YWAM Poipet, YWAM Siem Reap, YWAM GP’s own leadership, and the YWAM GP Advisory Board. | គ្រួសារតែមួយ មានបួនផ្នែក៖ YWAM ប៉ោយប៉ែត YWAM សៀមរាប ថ្នាក់ដឹកនាំរបស់ YWAM GP ផ្ទាល់ និងក្រុមប្រឹក្សាយោបល់ YWAM GP។ |
| YWAM GP leadership | ថ្នាក់ដឹកនាំ YWAM GP |
| No one yet — an admin sets each person’s YWAM GP role. | មិនទាន់មាននរណាម្នាក់នៅឡើយទេ — អ្នកគ្រប់គ្រងកំណត់តួនាទី YWAM GP របស់ម្នាក់ៗ។ |
| Campus leadership teams | ក្រុមដឹកនាំមូលដ្ឋាន |
| Campuses | មូលដ្ឋាន |
| The advisory board stands alongside YWAM GP’s leaders, outside the campus structure. If you ever need to raise something serious — about a leader, someone’s safety, abuse or misconduct — you can contact them directly. Your message goes to them, not to campus leadership. | ក្រុមប្រឹក្សាយោបល់ឈរនៅក្បែរថ្នាក់ដឹកនាំ YWAM GP ប៉ុន្តែនៅក្រៅរចនាសម្ព័ន្ធមូលដ្ឋាន។ ប្រសិនបើអ្នកត្រូវលើកឡើងរឿងធ្ងន់ធ្ងរ — អំពីអ្នកដឹកនាំ សុវត្ថិភាពរបស់នរណាម្នាក់ ការរំលោភបំពាន ឬអំពើខុសឆ្គង — អ្នកអាចទាក់ទងពួកគាត់ដោយផ្ទាល់។ សាររបស់អ្នកទៅដល់ពួកគាត់ មិនមែនទៅថ្នាក់ដឹកនាំមូលដ្ឋានទេ។ |
| Email the whole board | ផ្ញើអ៊ីមែលទៅក្រុមប្រឹក្សាទាំងមូល |
| The board’s members will be listed here. | សមាជិកក្រុមប្រឹក្សានឹងបង្ហាញនៅទីនេះ។ |
| Director: {names} | នាយក៖ {names} |
| Not available | មិនមានទេ |
| Please sign in again | សូមចូលម្តងទៀត |
| The YWAM GP Advisory Board — not staff, so never in a roster, headcount or campus chart. Every staff member can see them on the YWAM GP page and contact them. Someone already on staff is linked to their profile; anyone else gets their own username and PIN for a board-only view. | ក្រុមប្រឹក្សាយោបល់ YWAM GP — មិនមែនជាបុគ្គលិកទេ ដូច្នេះមិនដែលនៅក្នុងបញ្ជីឈ្មោះ ការរាប់ចំនួន ឬតារាងមូលដ្ឋានឡើយ។ បុគ្គលិកគ្រប់រូបអាចឃើញពួកគាត់នៅទំព័រ YWAM GP ហើយទាក់ទងពួកគាត់បាន។ អ្នកដែលជាបុគ្គលិករួចហើយ ត្រូវភ្ជាប់ទៅប្រវត្តិរូបរបស់គាត់ ចំណែកអ្នកផ្សេងទៀតទទួលបានឈ្មោះអ្នកប្រើ និងលេខ PIN ផ្ទាល់ខ្លួន សម្រាប់ទិដ្ឋភាពសម្រាប់តែក្រុមប្រឹក្សា។ |
| Add a board member | បន្ថែមសមាជិកក្រុមប្រឹក្សា |
| on staff | ជាបុគ្គលិក |
| signs in as {u} | ចូលជា {u} |
| no sign-in yet | មិនទាន់មានការចូលនៅឡើយ |
| Edit board member | កែសមាជិកក្រុមប្រឹក្សា |
| New board member | សមាជិកក្រុមប្រឹក្សាថ្មី |
| Already on staff? | ជាបុគ្គលិករួចហើយឬ? |
| No — someone outside the staff | ទេ — អ្នកនៅក្រៅបុគ្គលិក |
| Role on the board | តួនាទីក្នុងក្រុមប្រឹក្សា |
| Phone (optional) | ទូរស័ព្ទ (មិនចាំបាច់) |
| A short bio | ប្រវត្តិរូបសង្ខេប |
| Username for their own sign-in | ឈ្មោះអ្នកប្រើសម្រាប់ការចូលផ្ទាល់ខ្លួន |
| New 4-digit PIN (leave empty to keep it) | PIN ៤ ខ្ទង់ថ្មី (ទុកទទេដើម្បីរក្សាដដែល) |
| Remove from the board | ដកចេញពីក្រុមប្រឹក្សា |
| Usernames are 2–20 letters or numbers | ឈ្មោះអ្នកប្រើមាន ២–២០ អក្សរ ឬលេខ |
| The PIN must be 4 digits | PIN ត្រូវតែមាន ៤ ខ្ទង់ |
| That email doesn’t look right | អ៊ីមែលនោះមើលទៅមិនត្រឹមត្រូវ |
| Add their name | បន្ថែមឈ្មោះរបស់គាត់ |
| That photo didn’t work — try a smaller one | រូបថតនោះមិនដំណើរការ — សាកល្បងរូបតូចជាងនេះ |
| Remove this person from the advisory board? | ដកអ្នកនេះចេញពីក្រុមប្រឹក្សាយោបល់ឬ? |
| If Campus Director: which one | បើជានាយកមូលដ្ឋាន៖ មួយណា |
| International Campus Director | នាយកមូលដ្ឋានអន្តរជាតិ |
| National Campus Director | នាយកមូលដ្ឋានជាតិ |
| YWAM GP role (optional) | តួនាទីក្នុង YWAM GP (មិនចាំបាច់) |
| e.g. GP Director | ឧ. នាយក GP |
| GP Director | នាយក GP |
| Associate GP Director | នាយករង GP |
| Campus Directors | នាយកមូលដ្ឋាន |
| Department directors | នាយកផ្នែក |
| Director | នាយក |
| Advisory Board | ក្រុមប្រឹក្សាយោបល់ |
| The YWAM GP Advisory Board — who is on it, their roles, how staff reach them, and their sign-in | ក្រុមប្រឹក្សាយោបល់ YWAM GP — អ្នកណាខ្លះនៅក្នុងនោះ តួនាទីរបស់ពួកគាត់ របៀបដែលបុគ្គលិកទាក់ទងពួកគាត់ និងការចូលរបស់ពួកគាត់ |


### YWAM GP leadership team places, and the board's safeguarding contacts

| English | Khmer (draft) |
|---|---|
| Safeguarding contact | អ្នកទំនាក់ទំនងការពារសុវត្ថិភាព |
| Not filled yet | មិនទាន់មានអ្នកកាន់តួនាទីនៅឡើយ |
| Raising a serious concern | ការលើកឡើងបញ្ហាធ្ងន់ធ្ងរ |
| Raise a concern | លើកឡើងបញ្ហា |
| The advisory board stands alongside YWAM GP’s leaders, outside the campus structure. | ក្រុមប្រឹក្សាយោបល់ឈរនៅក្បែរថ្នាក់ដឹកនាំ YWAM GP ប៉ុន្តែនៅក្រៅរចនាសម្ព័ន្ធមូលដ្ឋាន។ |
| Safeguarding contact — serious concerns from staff go to them | អ្នកទំនាក់ទំនងការពារសុវត្ថិភាព — បញ្ហាធ្ងន់ធ្ងរពីបុគ្គលិកនឹងទៅដល់គាត់ |
| Best someone who is not on staff — a concern may be about a staff leader. | ល្អបំផុតជាអ្នកដែលមិនមែនជាបុគ្គលិក — ព្រោះបញ្ហាអាចទាក់ទងនឹងអ្នកដឹកនាំបុគ្គលិក។ |
| YWAM GP leadership team (optional) | ក្រុមដឹកនាំ YWAM GP (មិនចាំបាច់) |
| If you ever need to raise something serious — about a leader, someone’s safety, abuse or misconduct — write to {names}. They are the board’s safeguarding contacts, and your message goes only to them. | ប្រសិនបើអ្នកត្រូវលើកឡើងរឿងធ្ងន់ធ្ងរ — អំពីអ្នកដឹកនាំ សុវត្ថិភាពរបស់នរណាម្នាក់ ការរំលោភបំពាន ឬអំពើខុសឆ្គង — សូមសរសេរទៅ {names}។ ពួកគាត់ជាអ្នកទំនាក់ទំនងការពារសុវត្ថិភាពរបស់ក្រុមប្រឹក្សា ហើយសាររបស់អ្នកទៅដល់តែពួកគាត់ប៉ុណ្ណោះ។ |
| YWAM GP Director | នាយក YWAM GP |
| Campuses Lead | អ្នកដឹកនាំផ្នែកមូលដ្ឋាន |
| Leaders Lead | អ្នកដឹកនាំផ្នែកអ្នកដឹកនាំ |
| Music Lead | អ្នកដឹកនាំផ្នែកតន្ត្រី |
| Media Lead | អ្នកដឹកនាំផ្នែកប្រព័ន្ធផ្សព្វផ្សាយ |
| Education Lead | អ្នកដឹកនាំផ្នែកអប់រំ |


### Team → Structure → YWAM GP

| English | Khmer (draft) |
|---|---|
| advises YWAM GP | ផ្ដល់យោបល់ដល់ YWAM GP |
| YWAM GP Leadership Team | ក្រុមដឹកនាំ YWAM GP |
| Open {campus}’s chart | បើកតារាងរចនាសម្ព័ន្ធ {campus} |
| Someone with more than one role is in each box they belong to. | អ្នកដែលមានតួនាទីច្រើនជាងមួយ បង្ហាញនៅក្នុងប្រអប់នីមួយៗដែលគាត់ជាសមាជិក។ |

### Team → YWAM GP and Advisory Board in every view; Campus Leadership picks its title

| English | Khmer (draft) |
|---|---|
| Only board members who are also on staff show here. | បង្ហាញនៅទីនេះ តែសមាជិកក្រុមប្រឹក្សាដែលជាបុគ្គលិកផងដែរ។ |
| Nobody here has shared their strengths yet. | មិនទាន់មាននរណាម្នាក់នៅទីនេះចែករំលែកចំណុចខ្លាំងរបស់ខ្លួននៅឡើយទេ។ |
| — choose your role — | — ជ្រើសរើសតួនាទីរបស់អ្នក — |

The last one heads the Main ministry list in Profile & settings for Campus Leadership.

### Moving into Campus Leadership waits for an admin

| English | Khmer (draft) |
|---|---|
| Leadership sign-ups and moves waiting for a yes | ការចុះឈ្មោះ និងការផ្លាស់មកថ្នាក់ដឹកនាំ ដែលរង់ចាំការអនុម័ត |
| Your move to Campus Leadership, as {title}, is waiting for an admin to approve it. | ការផ្លាស់របស់អ្នកមកថ្នាក់ដឹកនាំសាខា ជា {title} កំពុងរង់ចាំអ្នកគ្រប់គ្រងអនុម័ត។ |
| Cancel the request | បោះបង់សំណើ |
| Saved. Your move to Campus Leadership is waiting for an admin to approve it. | បានរក្សាទុក។ ការផ្លាស់របស់អ្នកមកថ្នាក់ដឹកនាំសាខា កំពុងរង់ចាំអ្នកគ្រប់គ្រងអនុម័ត។ |
| Moving into Campus Leadership | ផ្លាស់មកថ្នាក់ដឹកនាំសាខា |
| New sign-ups | ការចុះឈ្មោះថ្មី |
| Moved into Campus Leadership | បានផ្លាស់មកថ្នាក់ដឹកនាំសាខា |
| Request declined | សំណើត្រូវបានបដិសេធ |

Shown in Profile & settings (the waiting note) and Admin → Approvals.

### The safeguarding guide, from the concern card

| English | Khmer (draft) |
|---|---|
| Read Keeping Each Other Safe — what to do, and what happens next | អាន «ការពារសុវត្ថិភាពគ្នាទៅវិញទៅមក» — អ្វីដែលត្រូវធ្វើ និងអ្វីដែលកើតឡើងបន្ទាប់ |

The guide itself (Library → Made at YWAM GP → Keeping Each Other Safe) is in library-km.js; a Khmer speaker should read it, especially ការបញ្ឆោតទាក់ទាញ for grooming.

### Filling in the YWAM GP structure (Admin → Loose ends, the YWAM GP page)

| English | Khmer (draft) |
|---|---|
| Campus Director — International or National not chosen yet | នាយកមូលដ្ឋាន — មិនទាន់ជ្រើសរើស អន្តរជាតិ ឬជាតិ នៅឡើយ |
| nobody yet — set it on their account under YWAM GP role | មិនទាន់មាននរណាម្នាក់ — កំណត់វានៅលើគណនីរបស់គាត់ ក្រោម តួនាទី YWAM GP |
| The YWAM GP structure isn’t filled in | រចនាសម្ព័ន្ធ YWAM GP មិនទាន់បំពេញ |
| So the charts, the YWAM GP page and the board see the real picture. | ដើម្បីឱ្យតារាង ទំព័រ YWAM GP និងក្រុមប្រឹក្សា ឃើញរូបភាពពិតប្រាកដ។ |
| {n} places on the YWAM GP Leadership Team are not filled yet. | តួនាទី {n} ក្នុងក្រុមដឹកនាំ YWAM GP មិនទាន់មានអ្នកកាន់នៅឡើយទេ។ |
| See what’s missing | មើលអ្វីដែលខ្វះ |

### Prayer requests (☰ → Prayer)

| English | Khmer (draft) |
|---|---|
| Prayer | ការអធិស្ឋាន |
| yesterday | ម្សិលមិញ |
| Carry each other’s burdens. Share a request, and pray for each other’s. | ចូរជួយទ្រាំបន្ទុកគ្នាទៅវិញទៅមក។ ចែករំលែកសំណូមពរ ហើយអធិស្ឋានឱ្យគ្នាទៅវិញទៅមក។ |
| Ask for prayer | សុំការអធិស្ឋាន |
| What can we pray for? | តើយើងអាចអធិស្ឋានសម្រាប់អ្វី? |
| Who sees it | អ្នកណាឃើញវា |
| My campus | សាខារបស់ខ្ញុំ |
| All of YWAM GP | YWAM GP ទាំងមូល |
| Only my mentor | តែអ្នកណែនាំរបស់ខ្ញុំ |
| Answered | បានឆ្លើយតប |
| Answered prayers will show here. | ការអធិស្ឋានដែលបានឆ្លើយតប នឹងបង្ហាញនៅទីនេះ។ |
| Requests you share will show here. | សំណូមពរដែលអ្នកចែករំលែក នឹងបង្ហាញនៅទីនេះ។ |
| No requests right now. Be the first to share one. | មិនទាន់មានសំណូមពរនៅពេលនេះទេ។ សូមធ្វើជាអ្នកដំបូងដែលចែករំលែក។ |
| only their mentor | តែអ្នកណែនាំរបស់គាត់ |
| all of YWAM GP | YWAM GP ទាំងមូល |
| Answered {date} | បានឆ្លើយតប {date} |
| I prayed | ខ្ញុំបានអធិស្ឋាន |
| Pray | អធិស្ឋាន |
| {n} praying | {n} នាក់កំពុងអធិស្ឋាន |
| Not yet answered | មិនទាន់ឆ្លើយតប |
| A line of thanks (optional) | ពាក្យអរគុណមួយឃ្លា (ស្រេចចិត្ត) |
| Mark answered | សម្គាល់ថាបានឆ្លើយតប |
| That is a lot for one day — try again tomorrow. | ច្រើនពេកសម្រាប់មួយថ្ងៃ — សូមសាកល្បងម្ដងទៀតនៅថ្ងៃស្អែក។ |
| Write your request first | សូមសរសេរសំណូមពររបស់អ្នកជាមុនសិន |
| Shared | បានចែករំលែក |
| Praise God! | សរសើរតម្កើងព្រះ! |
| Delete this request? | លុបសំណូមពរនេះ? |

The opening line echoes Galatians 6:2 — use the wording Cambodian churches know.

### Support raising (My Home → Support raising)

| English | Khmer (draft) |
|---|---|
| Support raising | ការរកការគាំទ្រ |
| ${n} of ${goal} a month | ${n} ក្នុងចំណោម ${goal} ក្នុងមួយខែ |
| Your partners and monthly goal | ដៃគូរបស់អ្នក និងគោលដៅប្រចាំខែ |
| Your ministry partners and what you are trusting God for each month. Only you see this list. | ដៃគូក្នុងកិច្ចការបម្រើរបស់អ្នក និងអ្វីដែលអ្នកទុកចិត្តលើព្រះជាម្ចាស់សម្រាប់ជារៀងរាល់ខែ។ មានតែអ្នកទេដែលឃើញបញ្ជីនេះ។ |
| My monthly goal (US$) | គោលដៅប្រចាំខែរបស់ខ្ញុំ (ដុល្លារ) |
| ${n} a month pledged | បានសន្យា ${n} ក្នុងមួយខែ |
| giving | កំពុងផ្ដល់ |
| asked | បានសុំ |
| to ask | ត្រូវសុំ |
| to thank or follow up | ត្រូវអរគុណ ឬតាមដាន |
| My mentor can see these totals — never the names | អ្នកណែនាំរបស់ខ្ញុំអាចឃើញចំនួនសរុបទាំងនេះ — មិនមែនឈ្មោះទេ |
| Partners | ដៃគូ |
| Giving | កំពុងផ្ដល់ |
| Asked | បានសុំ |
| To ask | ត្រូវសុំ |
| Paused | ផ្អាក |
| To thank or follow up | ត្រូវអរគុណ ឬតាមដាន |
| Add a partner | បន្ថែមដៃគូ |
| Add the people and churches who give to your ministry, or who you hope to ask. | បន្ថែមមនុស្ស និងក្រុមជំនុំ ដែលផ្ដល់ដល់កិច្ចការបម្រើរបស់អ្នក ឬដែលអ្នកសង្ឃឹមថានឹងសុំ។ |
| last in touch {date} | ទាក់ទងចុងក្រោយ {date} |
| Kept on your account and seen by nobody else. A partner shows under "to thank or follow up" when you have not been in touch for {n} days. | រក្សាទុកក្នុងគណនីរបស់អ្នក ហើយគ្មាននរណាម្នាក់ផ្សេងទៀតឃើញទេ។ ដៃគូម្នាក់នឹងបង្ហាញនៅក្រោម «ត្រូវអរគុណ ឬតាមដាន» ពេលអ្នកមិនបានទាក់ទងរយៈពេល {n} ថ្ងៃ។ |
| Amount (US$) | ចំនួនទឹកប្រាក់ (ដុល្លារ) |
| Where things are | ស្ថានភាព |
| Last in touch | ទាក់ទងចុងក្រោយ |
| Remove this partner | ដកដៃគូនេះចេញ |
| Remove this partner? | ដកដៃគូនេះចេញ? |
| a month | ក្នុងមួយខែ |
| a year | ក្នុងមួយឆ្នាំ |
| once | ម្ដង |
| ${n} of ${goal} a month ({pct}%) | ${n} ក្នុងចំណោម ${goal} ក្នុងមួយខែ ({pct}%) |
| {a} giving · {b} asked · {c} still to ask | {a} កំពុងផ្ដល់ · {b} បានសុំ · {c} នៅត្រូវសុំ |
| {n} to thank or follow up | {n} ត្រូវអរគុណ ឬតាមដាន |
| {name} shares these totals with you — never the names. | {name} ចែករំលែកចំនួនសរុបទាំងនេះជាមួយអ្នក — មិនមែនឈ្មោះទេ។ |

Private money words — worth a careful read: ការរកការគាំទ្រ for support raising, ដៃគូ for partner, សន្យា for pledged.

### Your first 30 days (My Home, for someone new)

| English | Khmer (draft) |
|---|---|
| Add your photo, what kind of staff you are, and where you are from | បន្ថែមរូបថតរបស់អ្នក ប្រភេទបុគ្គលិក និងប្រទេសដែលអ្នកមកពី |
| Your mentor accepts — ask them to open the app | អ្នកណែនាំរបស់អ្នកទទួលយក — សូមប្រាប់គាត់ឱ្យបើកកម្មវិធី |
| Choose a mentor | ជ្រើសរើសអ្នកណែនាំ |
| Read and sign the papers every staff member signs | អាន និងចុះហត្ថលេខាលើឯកសារដែលបុគ្គលិកគ្រប់គ្នាចុះហត្ថលេខា |
| Your first daily check-in | ការរាយការណ៍ប្រចាំថ្ងៃលើកដំបូងរបស់អ្នក |
| Your first 1-on-1 with your mentor | ការជួបមួយទល់មួយលើកដំបូងជាមួយអ្នកណែនាំរបស់អ្នក |
| Read FIGHT: Our Values | អាន FIGHT៖ គុណតម្លៃរបស់យើង |
| Read Keeping Each Other Safe | អាន «ការពារសុវត្ថិភាពគ្នាទៅវិញទៅមក» |
| Find your personality type | ស្វែងរកប្រភេទបុគ្គលិកលក្ខណៈរបស់អ្នក |
| Your first 30 days | ៣០ ថ្ងៃដំបូងរបស់អ្នក |
| Hide this | លាក់វា |

### The quarter report (the board's Report tab)

| English | Khmer (draft) |
|---|---|
| The quarter report the board sees | របាយការណ៍ប្រចាំត្រីមាសដែលក្រុមប្រឹក្សាមើលឃើញ |
| needs {n} check-ins or more | ត្រូវការការរាយការណ៍ {n} ឬច្រើនជាងនេះ |
| {n} check-ins | ការរាយការណ៍ {n} |
| Leadership school students | សិស្សសាលាអភិវឌ្ឍន៍ភាពជាអ្នកដឹកនាំ |
| Leadership school graduates | អ្នកបញ្ចប់សាលាអភិវឌ្ឍន៍ភាពជាអ្នកដឹកនាំ |
| Community school students | សិស្សសាលាសហគមន៍ |
| YWAM GP · Q{q} {year} report | YWAM GP · របាយការណ៍ត្រីមាសទី{q} ឆ្នាំ{year} |
| Objectives for Q{q} | គោលបំណងសម្រាប់ត្រីមាសទី{q} |
| None set for this quarter. | មិនទាន់កំណត់សម្រាប់ត្រីមាសនេះទេ។ |
| Health is shown only from three check-ins or more, so nobody’s answers can be picked out. Staff numbers are as of today. | សុខភាពត្រូវបានបង្ហាញ តែពីការរាយការណ៍បី ឬច្រើនជាងនេះ ដើម្បីកុំឱ្យនរណាម្នាក់អាចដឹងចម្លើយរបស់អ្នកណាម្នាក់បាន។ ចំនួនបុគ្គលិកគឺគិតត្រឹមថ្ងៃនេះ។ |
| Each campus and YWAM GP as a whole, compared with Q{p}. Made {date}. | សាខានីមួយៗ និង YWAM GP ទាំងមូល ប្រៀបធៀបជាមួយត្រីមាសទី{p}។ បានធ្វើនៅ {date}។ |
| {n}% along on average | ជាមធ្យមបាន {n}% |
| Report | របាយការណ៍ |

"Report" is a bottom-bar tab for board members (about 9 characters of room).

### Reminders (Profile & settings → Reminders, Admin → Reminders)

| English | Khmer (draft) |
|---|---|
| Reminders | ការរំលឹក |
| Reminders are not turned on for the app yet. Turn them on in Admin → Reminders. | ការរំលឹកមិនទាន់បើកសម្រាប់កម្មវិធីនៅឡើយទេ។ បើកវានៅក្នុង អ្នកគ្រប់គ្រង → ការរំលឹក។ |
| This phone or browser can’t show reminders from the app. | ទូរសព្ទ ឬកម្មវិធីរុករកនេះ មិនអាចបង្ហាញការរំលឹកពីកម្មវិធីបានទេ។ |
| On iPhone, add the app to your Home Screen first (Share → Add to Home Screen), open it from there, and turn reminders on here. | នៅលើ iPhone សូមបន្ថែមកម្មវិធីទៅអេក្រង់ដើមជាមុនសិន (ចែករំលែក → បន្ថែមទៅអេក្រង់ដើម) បើកវាពីទីនោះ ហើយបើកការរំលឹកនៅទីនេះ។ |
| Notifications are blocked for this app in your phone’s settings. Allow them there, then come back. | ការជូនដំណឹងត្រូវបានបិទសម្រាប់កម្មវិធីនេះ ក្នុងការកំណត់ទូរសព្ទរបស់អ្នក។ សូមអនុញ្ញាតវានៅទីនោះ រួចត្រឡប់មកវិញ។ |
| One reminder a day at a time you choose — only when there is something to do. | ការរំលឹកមួយដងក្នុងមួយថ្ងៃ នៅម៉ោងដែលអ្នកជ្រើសរើស — តែនៅពេលមានអ្វីត្រូវធ្វើប៉ុណ្ណោះ។ |
| Turn on reminders | បើកការរំលឹក |
| Reminders are on for this phone. | ការរំលឹកត្រូវបានបើកសម្រាប់ទូរសព្ទនេះ។ |
| Remind me at | រំលឹកខ្ញុំនៅម៉ោង |
| When today’s check-in isn’t in | ពេលការរាយការណ៍ថ្ងៃនេះមិនទាន់មាន |
| When my 1-on-1s with a mentee are behind (Mondays) | ពេលការជួបមួយទល់មួយជាមួយកូនសិស្សរបស់ខ្ញុំយឺត (ថ្ងៃច័ន្ទ) |
| When sign-ups are waiting for approval | ពេលមានការចុះឈ្មោះរង់ចាំការអនុម័ត |
| When contracts end soon (Mondays) | ពេលកិច្ចសន្យាជិតផុតកំណត់ (ថ្ងៃច័ន្ទ) |
| Send me a test | ផ្ញើសាកល្បងមកខ្ញុំ |
| Turn off | បិទ |
| Reminders could not be turned on on this phone. | មិនអាចបើកការរំលឹកនៅលើទូរសព្ទនេះបានទេ។ |
| Allow notifications to get reminders. | សូមអនុញ្ញាតការជូនដំណឹង ដើម្បីទទួលការរំលឹក។ |
| Reminders are on | ការរំលឹកត្រូវបានបើក |
| Sent — it should arrive in a moment | បានផ្ញើ — វាគួរតែមកដល់បន្តិចទៀតនេះ |
| It could not be sent. Try turning reminders off and on again. | មិនអាចផ្ញើបានទេ។ សូមសាកល្បងបិទ ហើយបើកការរំលឹកម្ដងទៀត។ |
| Reminders are off for this phone | ការរំលឹកត្រូវបានបិទសម្រាប់ទូរសព្ទនេះ |
| Phone reminders: one a day at the time each person chooses, only when there is something to do — today’s check-in, 1-on-1s that are behind, approvals waiting, contracts ending. | ការរំលឹកតាមទូរសព្ទ៖ មួយដងក្នុងមួយថ្ងៃ នៅម៉ោងដែលម្នាក់ៗជ្រើសរើស តែនៅពេលមានអ្វីត្រូវធ្វើ — ការរាយការណ៍ថ្ងៃនេះ ការជួបមួយទល់មួយដែលយឺត ការអនុម័តដែលកំពុងរង់ចាំ កិច្ចសន្យាដែលជិតផុតកំណត់។ |
| Reminders are off for the app. Turning them on lets each person switch them on for their own phone in Profile & settings. | ការរំលឹកត្រូវបានបិទសម្រាប់កម្មវិធី។ ការបើកវា អនុញ្ញាតឱ្យម្នាក់ៗបើកវាសម្រាប់ទូរសព្ទផ្ទាល់ខ្លួន ក្នុង ប្រវត្តិរូប និងការកំណត់។ |
| Turn on reminders for the app | បើកការរំលឹកសម្រាប់កម្មវិធី |
| On | បើក |
| People with reminders | មនុស្សដែលមានការរំលឹក |
| Phones | ទូរសព្ទ |
| Last sent | ផ្ញើចុងក្រោយ |
| Reminders are on for the app | ការរំលឹកត្រូវបានបើកសម្រាប់កម្មវិធី |

**The notifications themselves** are written on the server (`PUSH_TEXT` in netlify/functions/api.js), not in km.js — a fix goes there:

| English | Khmer (draft) |
|---|---|
| Your check-in for today isn’t in yet. | ការរាយការណ៍ប្រចាំថ្ងៃរបស់អ្នកសម្រាប់ថ្ងៃនេះ មិនទាន់មាននៅឡើយទេ។ |
| {n} of 2 1-on-1s with {name} this month. | ជួបមួយទល់មួយជាមួយ {name} បាន {n} ក្នុងចំណោម 2 ដងក្នុងខែនេះ។ |
| {n} waiting for your approval in Admin. | {n} កំពុងរង់ចាំការអនុម័តរបស់អ្នក ក្នុងផ្នែកអ្នកគ្រប់គ្រង។ |
| {n} contracts end soon. | កិច្ចសន្យា {n} នឹងផុតកំណត់ឆាប់ៗនេះ។ |
| Reminders are on. You will hear from the app at the time you chose. | ការរំលឹកត្រូវបានបើក។ កម្មវិធីនឹងរំលឹកអ្នកនៅម៉ោងដែលអ្នកបានជ្រើសរើស។ |


| English | Khmer (draft) |
|---|---|
| Khmer review | ពិនិត្យភាសាខ្មែរ |
| Read each draft Khmer phrase. If it reads right, say so. If not, write it the way it should be. A fix shows in the app straight away. | អានឃ្លាខ្មែរព្រាងនីមួយៗ។ បើវាត្រឹមត្រូវ សូមប្រាប់។ បើមិនត្រឹមត្រូវទេ សូមសរសេរវាតាមរបៀបដែលគួរតែជា។ ការកែតម្រូវនឹងបង្ហាញក្នុងកម្មវិធីភ្លាមៗ។ |
| Khmer review is for the Khmer reviewers an admin has chosen. | ការពិនិត្យភាសាខ្មែរ គឺសម្រាប់អ្នកពិនិត្យភាសាខ្មែរ ដែលអ្នកគ្រប់គ្រងបានជ្រើសរើស។ |
| {n} of {total} checked | បានពិនិត្យ {n} ក្នុងចំណោម {total} |
| Download the checked phrases | ទាញយកឃ្លាដែលបានពិនិត្យ |
| Not checked yet | មិនទាន់ពិនិត្យ |
| Fixed | បានកែ |
| Reads right | ត្រឹមត្រូវ |
| Search English or Khmer | ស្វែងរកជាភាសាអង់គ្លេស ឬខ្មែរ |
| Every draft has been checked. Thank you! | ឃ្លាព្រាងទាំងអស់ត្រូវបានពិនិត្យហើយ។ សូមអរគុណ! |
| Nothing here. | គ្មានអ្វីនៅទីនេះទេ។ |
| {i} of {n} | {i} ក្នុងចំណោម {n} |
| English | ភាសាអង់គ្លេស |
| Draft Khmer | ខ្មែរព្រាង |
| Fixed by {name} | កែដោយ {name} |
| {name} says it reads right | {name} ថាវាត្រឹមត្រូវ |
| How it should read | គួរអានយ៉ាងដូចម្ដេច |
| Keep {slots} exactly as they are — the app puts names and numbers there. | ទុក {slots} ឱ្យនៅដដែល — កម្មវិធីដាក់ឈ្មោះ និងលេខនៅទីនោះ។ |
| Save the fix | រក្សាទុកការកែ |
| Fix it | កែវា |
| Skip | រំលង |
| Keep the words in curly brackets exactly as they are. | ទុកពាក្យនៅក្នុងវង់ក្រចក { } ឱ្យនៅដដែល។ |
| Write the fix in Khmer. | សូមសរសេរការកែជាភាសាខ្មែរ។ |
| Khmer reviewer — checks the draft Khmer | អ្នកពិនិត្យភាសាខ្មែរ — ពិនិត្យឃ្លាខ្មែរព្រាង |

The screen the reviewers use themselves — worth checking first, since it is how everything else gets checked. "Reads right" and "Fix it" are buttons side by side on a phone (about 14 characters of room each).

## 68. The finance tool (Finances office and Campus Leadership)

| English | Khmer (draft) |
|---|---|
| Fills itself in when the A/R ageing report is uploaded (Reports tab), or type it here. Department leaders see it on their page. | វាបំពេញដោយខ្លួនឯង ពេលផ្ទុករបាយការណ៍អាយុកាលបំណុលឡើង (ផ្ទាំងរបាយការណ៍) ឬវាយបញ្ចូលនៅទីនេះ។ អ្នកដឹកនាំផ្នែកមើលឃើញវានៅលើទំព័ររបស់ពួកគេ។ |
| Only the Finances office can do that. | មានតែការិយាល័យហិរញ្ញវត្ថុទេ ដែលអាចធ្វើបាន។ |
| The report needs its date. | របាយការណ៍ត្រូវការកាលបរិច្ឆេទរបស់វា។ |
| Choose the year this burn rate is for. | ជ្រើសរើសឆ្នាំដែលអត្រាចំណាយនេះសម្រាប់។ |
| planned | គម្រោង |
| Show as a table | បង្ហាញជាតារាង |
| Nothing in this month. | គ្មានអ្វីក្នុងខែនេះទេ។ |
| Base finances are for Campus Leadership and the Finances office. | ហិរញ្ញវត្ថុមូលដ្ឋាន គឺសម្រាប់ថ្នាក់ដឹកនាំសាខា និងការិយាល័យហិរញ្ញវត្ថុ។ |
| Nothing from the Finances office yet. Once they upload the month’s reports, the numbers show here. | មិនទាន់មានអ្វីពីការិយាល័យហិរញ្ញវត្ថុនៅឡើយទេ។ ពេលពួកគេផ្ទុករបាយការណ៍ប្រចាំខែឡើង លេខនឹងបង្ហាញនៅទីនេះ។ |
| same as {month} | ដូច {month} |
| Base finances · {month} | ហិរញ្ញវត្ថុមូលដ្ឋាន · {month} |
| From the Finances office’s Profit and Loss · uploaded {date} | ពីរបាយការណ៍ចំណេញ និងខាតរបស់ការិយាល័យហិរញ្ញវត្ថុ · បានផ្ទុកឡើង {date} |
| Open the P&L | បើករបាយការណ៍ចំណេញ និងខាត |
| Came in | ចំណូល |
| Went out | ចំណាយ |
| Net for the month | សុទ្ធប្រចាំខែ |
| spent more than came in | ចំណាយច្រើនជាងចំណូល |
| more came in than went out | ចំណូលច្រើនជាងចំណាយ |
| Cash in the bank | សាច់ប្រាក់នៅធនាគារ |
| at the end of {month} | នៅចុង {month} |
| not entered for this month | មិនទាន់បញ្ចូលសម្រាប់ខែនេះ |
| from the burn rate | ពីអត្រាចំណាយ |
| came in | ចំណូល |
| went out | ចំណាយ |
| net | សុទ្ធ |
| {year} so far | ឆ្នាំ {year} រហូតមកដល់ពេលនេះ |
| {n} months in: {inn} came in, {out} went out — {net} for the year. | {n} ខែកន្លងមក៖ ចំណូល {inn} ចំណាយ {out} — {net} សម្រាប់ឆ្នាំ។ |
| Came in and went out, month by month, {year} | ចំណូល និងចំណាយ ប្រចាំខែ ឆ្នាំ {year} |
| Months without a P&L here come from the burn rate’s whole-organisation totals. | ខែដែលគ្មានរបាយការណ៍ចំណេញ និងខាតនៅទីនេះ យកពីសរុបរបស់អង្គការទាំងមូលក្នុងអត្រាចំណាយ។ |
| Where it went in {month} | ចំណាយទៅលើអ្វីខ្លះក្នុង {month} |
| Where it came from in {month} | ចំណូលមកពីណាខ្លះក្នុង {month} |
| The campus and new house | សាខា និងផ្ទះថ្មី |
| From the burn rate, {year} | ពីអត្រាចំណាយ ឆ្នាំ {year} |
| Open the burn rate | បើកអត្រាចំណាយ |
| Cost to run, {month} | ថ្លៃដំណើរការ {month} |
| Contributions, {month} | វិភាគទាន {month} |
| of the cost was covered by contributions | នៃថ្លៃដើម ត្រូវបានគ្របដណ្ដប់ដោយវិភាគទាន |
| {money} short | ខ្វះ {money} |
| more than | ច្រើនជាង |
| less than | តិចជាង |
| ahead | លើស |
| behind | ខ្វះ |
| cost to run | ថ្លៃដំណើរការ |
| contributions | វិភាគទាន |
| Cost to run and contributions, month by month | ថ្លៃដំណើរការ និងវិភាគទាន ប្រចាំខែ |
| Cost to run | ថ្លៃដំណើរការ |
| Contributions | វិភាគទាន |
| 3-month average | មធ្យម ៣ ខែ |
| up | ឡើង |
| down | ចុះ |
| Where the contributions came from | វិភាគទានមកពីណាខ្លះ |
| From the A/R ageing report, as of {date} | ពីរបាយការណ៍អាយុកាលបំណុល គិតត្រឹម {date} |
| Owed by staff | បុគ្គលិកជំពាក់ |
| Names | ឈ្មោះ |
| a couple is one name | ប្ដីប្រពន្ធ គិតជាឈ្មោះមួយ |
| How old it is | ជំពាក់យូរប៉ុណ្ណា |
| By department | តាមផ្នែក |
| Not matched to anyone on staff yet | មិនទាន់ផ្គូផ្គងនឹងបុគ្គលិកណាម្នាក់នៅឡើយ |
| Names stay with the Finances office — leadership sees the totals. | ឈ្មោះនៅតែជាមួយការិយាល័យហិរញ្ញវត្ថុ — ថ្នាក់ដឹកនាំមើលឃើញតែចំនួនសរុប។ |
| Starts from the cash in the bank at the end of {month}: {money}. | ចាប់ផ្ដើមពីសាច់ប្រាក់នៅធនាគារនៅចុង {month}៖ {money}។ |
| The Finances office hasn’t entered the cash in the bank yet, so this starts from $0. | ការិយាល័យហិរញ្ញវត្ថុមិនទាន់បញ្ចូលសាច់ប្រាក់នៅធនាគារនៅឡើយ ដូច្នេះវាចាប់ផ្ដើមពី $0។ |
| The grey numbers are the last {n} months’ average, from the P&L — type your own for each month. | លេខពណ៌ប្រផេះ គឺជាមធ្យមនៃ {n} ខែចុងក្រោយ ពីរបាយការណ៍ចំណេញ និងខាត — សូមវាយលេខរបស់អ្នកសម្រាប់ខែនីមួយៗ។ |
| That isn’t a PDF. | នោះមិនមែនជា PDF ទេ។ |
| Couldn’t open the PDF reader — check the connection and try again. | មិនអាចបើកកម្មវិធីអាន PDF បានទេ — សូមពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្ដងទៀត។ |
| Couldn’t read that file. | មិនអាចអានឯកសារនោះបានទេ។ |
| This report has no totals to check against — look the numbers over before saving. | របាយការណ៍នេះគ្មានចំនួនសរុបសម្រាប់ផ្ទៀងផ្ទាត់ទេ — សូមពិនិត្យលេខមុនពេលរក្សាទុក។ |
| Every total matches the report’s own. | ចំនួនសរុបទាំងអស់ត្រូវគ្នានឹងរបាយការណ៍។ |
| Some totals don’t match the report — it may not have been read right: | ចំនួនសរុបខ្លះមិនត្រូវគ្នានឹងរបាយការណ៍ទេ — ប្រហែលជាអានមិនត្រឹមត្រូវ៖ |
| These rows don’t add up across: {names} | ជួរទាំងនេះបូកមិនត្រូវ៖ {names} |
| {what}: the report says {theirs}, the lines add up to {ours} | {what}៖ របាយការណ៍ថា {theirs} ប៉ុន្តែជួរបូកបាន {ours} |
| {what}: the TOTAL row doesn’t match its rows in {months} | {what}៖ ជួរ TOTAL មិនត្រូវនឹងជួររបស់វាក្នុង {months} |
| A PDF | ឯកសារ PDF |
| This doesn’t look like one of the three reports — the Profit and Loss, the Burn Rate or the A/R Ageing Summary. | នេះមិនដូចរបាយការណ៍ទាំងបីទេ — របាយការណ៍ចំណេញ និងខាត អត្រាចំណាយ ឬរបាយការណ៍សង្ខេបអាយុកាលបំណុល។ |
| This PDF couldn’t be read. Is it a scan? The reports need to be the PDFs QuickBooks or the spreadsheet make. | មិនអាចអាន PDF នេះបានទេ។ តើវាជារូបស្កេនឬ? របាយការណ៍ត្រូវតែជា PDF ដែល QuickBooks ឬតារាងបង្កើត។ |
| Couldn’t find the numbers in this report. | រកមិនឃើញលេខក្នុងរបាយការណ៍នេះទេ។ |
| replaces the one saved | ជំនួសអ្វីដែលបានរក្សាទុក |
| Net | សុទ្ធ |
| Cash in the bank at the end of {month} (optional) | សាច់ប្រាក់នៅធនាគារនៅចុង {month} (ស្រេចចិត្ត) |
| See the {n} lines read | មើលជួរទាំង {n} ដែលបានអាន |
| The year this is for | ឆ្នាំដែលនេះសម្រាប់ |
| Replaces the {year} burn rate saved before. | ជំនួសអត្រាចំណាយឆ្នាំ {year} ដែលបានរក្សាទុកពីមុន។ |
| {a} months in, {p} planned. | {a} ខែកន្លងមក {p} ខែគម្រោង។ |
| A table | តារាងមួយ |
| {n} rows | {n} ជួរ |
| As of | គិតត្រឹម |
| Owed | ជំពាក់ |
| The date it is as of | កាលបរិច្ឆេទដែលវាគិតត្រឹម |
| This is older than the one saved — it only fills in the history. | នេះចាស់ជាងអ្វីដែលបានរក្សាទុក — វាគ្រាន់តែបំពេញប្រវត្តិប៉ុណ្ណោះ។ |
| Names are matched to staff when you save; you can fix any match after. | ឈ្មោះនឹងត្រូវផ្គូផ្គងនឹងបុគ្គលិកពេលអ្នករក្សាទុក អ្នកអាចកែការផ្គូផ្គងណាមួយក្រោយមក។ |
| Leave it | ទុកវាចោល |
| The month’s reports | របាយការណ៍ប្រចាំខែ |
| Upload the PDFs you already make — the Profit and Loss, the Burn Rate and the A/R Ageing Summary. The numbers are read from them and checked against their own totals before anything is saved. Campus Leadership sees them on their Finances tab; staff-debt names stay with you. | ផ្ទុក PDF ដែលអ្នកធ្វើរួចហើយឡើង — របាយការណ៍ចំណេញ និងខាត អត្រាចំណាយ និងរបាយការណ៍សង្ខេបអាយុកាលបំណុល។ លេខត្រូវបានអានពីវា ហើយផ្ទៀងផ្ទាត់នឹងចំនួនសរុបរបស់វា មុនពេលរក្សាទុកអ្វីមួយ។ ថ្នាក់ដឹកនាំសាខាមើលវានៅលើផ្ទាំងហិរញ្ញវត្ថុរបស់ពួកគេ ឈ្មោះបំណុលបុគ្គលិកនៅតែជាមួយអ្នក។ |
| Add the PDFs | បន្ថែម PDF |
| Reading… | កំពុងអាន… |
| No PDF? Paste from the spreadsheet | គ្មាន PDF? បិទភ្ជាប់ពីតារាង |
| Copy the rows from Excel or Google Sheets, headings and all, and paste them here. | ចម្លងជួរពី Excel ឬ Google Sheets រួមទាំងចំណងជើង ហើយបិទភ្ជាប់នៅទីនេះ។ |
| Paste the rows here | បិទភ្ជាប់ជួរនៅទីនេះ |
| Read these rows | អានជួរទាំងនេះ |
| Profit and Loss | ចំណេញ និងខាត |
| None saved yet. | មិនទាន់រក្សាទុកអ្វីនៅឡើយ។ |
| uploaded {date} | បានផ្ទុកឡើង {date} |
| Cash at month end | សាច់ប្រាក់ចុងខែ |
| Open the PDF | បើក PDF |
| Burn rate | អត្រាចំណាយ |
| {a} months in, {p} planned | {a} ខែកន្លងមក {p} ខែគម្រោង |
| As of {date} | គិតត្រឹម {date} |
| {n} names aren’t matched to anyone on staff — say who they are, and their department’s total follows: | {n} ឈ្មោះមិនទាន់ផ្គូផ្គងនឹងបុគ្គលិកណាម្នាក់ — សូមប្រាប់ថាជានរណា ហើយចំនួនសរុបរបស់ផ្នែកពួកគេនឹងតាមមក៖ |
| Every name is matched to someone on staff. | ឈ្មោះទាំងអស់ត្រូវបានផ្គូផ្គងនឹងបុគ្គលិក។ |
| Who is {name}? | {name} ជានរណា? |
| — who is this? — | — នេះជានរណា? — |
| Not on staff | មិនមែនជាបុគ្គលិក |
| Paste the rows first. | សូមបិទភ្ជាប់ជួរជាមុនសិន។ |
| Pasted rows | ជួរដែលបានបិទភ្ជាប់ |
| Some totals don’t match the report. Save it anyway? | ចំនួនសរុបខ្លះមិនត្រូវគ្នានឹងរបាយការណ៍ទេ។ រក្សាទុកវាដដែលឬ? |
| Take this report out? Its numbers and its PDF go, and leadership won’t see them. | ដករបាយការណ៍នេះចេញ? លេខ និង PDF របស់វានឹងបាត់ ហើយថ្នាក់ដឹកនាំនឹងមិនឃើញវាទៀតទេ។ |
| Couldn’t open the PDF. | មិនអាចបើក PDF បានទេ។ |
| Staff debt (A/R ageing) | បំណុលបុគ្គលិក (អាយុកាលបំណុល) |
| Reports | របាយការណ៍ |

The Finances office's page (My Ministry → Finances → Reports) and the Finances tab on each Campus Leadership row. "Came in" / "Went out" are tile labels about 14 characters wide on a phone; "Reports", "Dashboard" and "Finances" are tabs with about 9 characters each. "Profit and Loss", "Burn rate" and "A/R ageing" are the names of the office's own reports — keep whatever the office calls them. "Names stay with the Finances office — leadership sees the totals." is a privacy promise; worth checking first.

## 69. Support raising — adding a partner

| English | Khmer (draft) |
|---|---|
| What you hope they will give — leave it empty if you don’t know yet. | ចំនួនដែលអ្នកសង្ឃឹមថាពួកគេនឹងផ្ដល់ — ទុកឱ្យនៅទទេ បើអ្នកមិនទាន់ដឹង។ |
| What they give. | ចំនួនដែលពួកគេផ្ដល់។ |
| New partner | ដៃគូថ្មី |
| Edit {name} | កែ {name} |
| e.g. Grace Church, or Tom & Ann | ឧ. ព្រះវិហារ Grace ឬ Tom និង Ann |
| How you know them, what you last talked about… | របៀបដែលអ្នកស្គាល់ពួកគេ អ្វីដែលអ្នកបាននិយាយគ្នាចុងក្រោយ… |

The card for adding or editing a ministry partner (My Home → Support raising). "New partner" and "Edit {name}" are the card's heading; the example in the name box is a placeholder, so any short example of a church and a couple works.

## 70. Support raising — who you support, and bringing in a tracker

| English | Khmer (draft) |
|---|---|
| No channel | គ្មានផ្លូវ |
| {money} a month | {money} ក្នុងមួយខែ |
| Your ministry partners, who you support each month, and what you are trusting God for. Only you see these lists. | ដៃគូក្នុងកិច្ចការបម្រើរបស់អ្នក អ្នកដែលអ្នកគាំទ្ររៀងរាល់ខែ និងអ្វីដែលអ្នកទុកចិត្តលើព្រះជាម្ចាស់។ មានតែអ្នកទេដែលឃើញបញ្ជីទាំងនេះ។ |
| Kept | នៅសល់ |
| A month. Going out is who you support; kept is what is left for you. | ក្នុងមួយខែ។ ចំណាយ គឺអ្នកដែលអ្នកគាំទ្រ នៅសល់ គឺអ្វីដែលសល់សម្រាប់អ្នក។ |
| Only your partners’ totals — never who you support, or how much. | តែចំនួនសរុបនៃដៃគូរបស់អ្នក — មិនដែលបង្ហាញអ្នកដែលអ្នកគាំទ្រ ឬចំនួនប៉ុន្មានឡើយ។ |
| We support | យើងគាំទ្រ |
| Add someone you support | បន្ថែមអ្នកដែលអ្នកគាំទ្រ |
| The people and ministries you give to each month — a student’s fees, a family, a school. | មនុស្ស និងកិច្ចការបម្រើដែលអ្នកផ្ដល់ឱ្យរៀងរាល់ខែ — ថ្លៃសិក្សារបស់សិស្ស គ្រួសារមួយ សាលារៀនមួយ។ |
| By place | តាមទីកន្លែង |
| How it comes (optional) | មកតាមផ្លូវណា (ស្រេចចិត្ត) |
| e.g. your sending church | ឧ. ព្រះវិហារដែលបញ្ជូនអ្នក |
| Someone you support | អ្នកដែលអ្នកគាំទ្រ |
| e.g. a student, a family, a school | ឧ. សិស្សម្នាក់ គ្រួសារមួយ សាលារៀនមួយ |
| How it goes | ផ្ញើតាមផ្លូវណា |
| e.g. via GP | ឧ. តាម GP |
| e.g. Poipet | ឧ. ប៉ោយប៉ែត |
| Stop supporting | ឈប់គាំទ្រ |
| Bring in your giving & support tracker | នាំយកតារាងតាមដានការផ្ដល់ និងការគាំទ្ររបស់អ្នក |
| Already keep a giving & support tracker? | មានតារាងតាមដានការផ្ដល់ និងការគាំទ្ររួចហើយឬ? |
| Bring it in: the PDF of your sheet, or its rows copied and pasted. It reads who gives to you and who you support each month, and shows you before anything is saved. | នាំវាចូល៖ PDF នៃតារាងរបស់អ្នក ឬជួររបស់វាដែលបានចម្លង និងបិទភ្ជាប់។ វាអានអ្នកដែលផ្ដល់ឱ្យអ្នក និងអ្នកដែលអ្នកគាំទ្ររៀងរាល់ខែ ហើយបង្ហាញអ្នកមុនពេលរក្សាទុកអ្វីមួយ។ |
| Choose the PDF | ជ្រើសរើស PDF |
| Or paste the rows | ឬបិទភ្ជាប់ជួរ |
| From your tracker | ពីតារាងតាមដានរបស់អ្នក |
| Couldn’t find the two lists in this — "Monthly Support Received" and "Monthly Support Given", each with its headings. | រកមិនឃើញបញ្ជីទាំងពីរក្នុងនេះទេ — "Monthly Support Received" និង "Monthly Support Given" នីមួយៗមានចំណងជើងរបស់វា។ |
| {n} partners | ដៃគូ {n} |
| {n} you support | អ្នកដែលអ្នកគាំទ្រ {n} |
| The totals don’t match the sheet’s own — look the lists over after. | ចំនួនសរុបមិនត្រូវគ្នានឹងតារាងទេ — សូមពិនិត្យបញ្ជីក្រោយមក។ |
| Both totals match the sheet’s own. | ចំនួនសរុបទាំងពីរត្រូវគ្នានឹងតារាង។ |
| {n} are already on your lists — their amounts will be updated. | {n} មាននៅក្នុងបញ្ជីរបស់អ្នករួចហើយ — ចំនួនទឹកប្រាក់របស់ពួកគេនឹងត្រូវបានធ្វើបច្ចុប្បន្នភាព។ |
| Add to my lists | បន្ថែមទៅបញ្ជីរបស់ខ្ញុំ |
| Added to your lists | បានបន្ថែមទៅបញ្ជីរបស់អ្នក |
| Take them off the list of people you support? | ដកពួកគេចេញពីបញ្ជីអ្នកដែលអ្នកគាំទ្រ? |

My Home → Support raising: the "We support" tab (the people and ministries a staff member gives to each month), the in / out / kept figures, and bringing in a giving & support tracker. "We support" and "Partners" are two tabs side by side (about 12 characters each). "Monthly Support Received" / "Monthly Support Given" in the not-found message are the headings in the sheet itself, so they stay in English. "Only your partners’ totals — never who you support, or how much." is a privacy promise; worth checking first.

## 71. Several positions for one person

| English | Khmer (draft) |
|---|---|
| nobody yet — tick it on their account under Positions | មិនទាន់មាននរណាម្នាក់ — សូមគូសវានៅលើគណនីរបស់ពួកគេ ក្រោម តួនាទី |
| Positions | តួនាទី |
| One person can hold several: their campus role (the department and ministry above), YWAM GP places, and a seat on the Advisory Board. | មនុស្សម្នាក់អាចមានតួនាទីច្រើន៖ តួនាទីនៅសាខា (ផ្នែក និងកិច្ចការបម្រើខាងលើ) តួនាទីក្នុង YWAM GP និងកៅអីនៅក្រុមប្រឹក្សាភិបាលទីប្រឹក្សា។ |
| YWAM GP leadership team | ក្រុមដឹកនាំ YWAM GP |
| On the YWAM GP Advisory Board | នៅក្នុងក្រុមប្រឹក្សាភិបាលទីប្រឹក្សា YWAM GP |
| Their role on the board | តួនាទីរបស់ពួកគេនៅក្រុមប្រឹក្សា |
| Their bio, photo and how to reach them for the board are in Admin → Advisory Board. | ប្រវត្តិរូប រូបថត និងរបៀបទាក់ទងពួកគេសម្រាប់ក្រុមប្រឹក្សា មាននៅក្នុង អ្នកគ្រប់គ្រង → ក្រុមប្រឹក្សាភិបាលទីប្រឹក្សា។ |
| Leads {ministry} | ដឹកនាំ {ministry} |
| My positions | តួនាទីរបស់ខ្ញុំ |
| Your campus role you change below. YWAM GP places and the Advisory Board are set by an admin, on your account. | តួនាទីនៅសាខារបស់អ្នក អ្នកអាចប្ដូរខាងក្រោម។ តួនាទីក្នុង YWAM GP និងក្រុមប្រឹក្សាភិបាលទីប្រឹក្សា ត្រូវបានកំណត់ដោយអ្នកគ្រប់គ្រង នៅលើគណនីរបស់អ្នក។ |

Admin → a person's account → Positions (their YWAM GP places and their Advisory Board seat, together), and Profile & settings → My positions. "Advisory Board" should read the same as the YWAM GP page's word for it (not ក្តារ, which is the meeting board).

## 72. 360 reviews

| English | Khmer (draft) |
|---|---|
| 360 reviews | ការវាយតម្លៃ 360 |
| Something else | អ្វីផ្សេងទៀត |
| Honest, anonymous feedback from the people you serve with — and a plan to grow from it, looked at again every quarter. | មតិស្មោះត្រង់ និងអនាមិក ពីអ្នកដែលអ្នកបម្រើជាមួយ — និងផែនការដើម្បីរីកចម្រើនពីវា ដែលត្រូវពិនិត្យឡើងវិញរៀងរាល់ត្រីមាស។ |
| Asked for your feedback | បានសុំមតិរបស់អ្នក |
| {name} asked for your feedback | {name} បានសុំមតិរបស់អ្នក |
| until {date} | រហូតដល់ {date} |
| Give feedback | ផ្ដល់មតិ |
| Not this time | មិនមែនលើកនេះទេ |
| Your reviews | ការវាយតម្លៃរបស់អ្នក |
| Ask the people you lead and serve with how you are doing — your team, your peers, your leaders. You see what they say together, never who said it. | សួរអ្នកដែលអ្នកដឹកនាំ និងបម្រើជាមួយ ថាអ្នកកំពុងធ្វើបានយ៉ាងណា — ក្រុមរបស់អ្នក មិត្តរួមការងារ អ្នកដឹកនាំរបស់អ្នក។ អ្នកឃើញអ្វីដែលពួកគេនិយាយរួមគ្នា មិនដែលឃើញថាអ្នកណានិយាយទេ។ |
| Start a 360 review | ចាប់ផ្ដើមការវាយតម្លៃ 360 |
| Shared with you | បានចែករំលែកជាមួយអ្នក |
| How it stays anonymous | របៀបដែលវានៅតែអនាមិក |
| Answers are kept with nothing that says whose they are. Nobody — not the person, not an admin — can see who said what. | ចម្លើយត្រូវបានរក្សាទុកដោយគ្មានអ្វីប្រាប់ថាជារបស់អ្នកណាទេ។ គ្មាននរណាម្នាក់ — មិនមែនម្ចាស់ មិនមែនអ្នកគ្រប់គ្រង — អាចឃើញថាអ្នកណានិយាយអ្វីទេ។ |
| The person sees how many have answered, never who. The results open only once the review is closed, and only if {n} or more answered. | ម្ចាស់ឃើញថាមានប៉ុន្មាននាក់បានឆ្លើយ មិនដែលឃើញថាអ្នកណាទេ។ លទ្ធផលបើកតែពេលការវាយតម្លៃបានបិទ ហើយលុះត្រាតែមាន {n} នាក់ ឬច្រើនជាងនេះបានឆ្លើយ។ |
| Written answers are shown word for word, in a different order each time — write them the way you would say them kindly to their face. | ចម្លើយជាអក្សរត្រូវបានបង្ហាញពាក្យដោយពាក្យ តាមលំដាប់ខុសៗគ្នារាល់ពេល — សូមសរសេរដូចដែលអ្នកនឹងនិយាយទៅកាន់ពួកគេដោយសុភាព។ |
| {a} of {n} answered | បានឆ្លើយ {a} ក្នុងចំណោម {n} |
| Closed · results ready | បានបិទ · លទ្ធផលរួចរាល់ |
| Closed · too few answers to show | បានបិទ · ចម្លើយតិចពេកដើម្បីបង្ហាញ |
| {n} actions | សកម្មភាព {n} |
| {q} review due | ដល់ពេលពិនិត្យ {q} |
| My department — {dept} | ផ្នែករបស់ខ្ញុំ — {dept} |
| My mentor | អ្នកណែនាំរបស់ខ្ញុំ |
| What to call it | ដាក់ឈ្មោះវា |
| Answers until | ទទួលចម្លើយរហូតដល់ |
| A note to the people you ask (optional) | កំណត់ចំណាំទៅកាន់អ្នកដែលអ្នកសួរ (ស្រេចចិត្ត) |
| e.g. I want to grow as a leader this year — please be honest. | ឧ. ខ្ញុំចង់រីកចម្រើនជាអ្នកដឹកនាំនៅឆ្នាំនេះ — សូមស្មោះត្រង់។ |
| Who to ask | សួរអ្នកណា |
| Pick at least {n} — the more, the more anonymous. Peers, the people you lead, and your leaders. | ជ្រើសរើសយ៉ាងហោចណាស់ {n} នាក់ — កាន់តែច្រើន កាន់តែអនាមិក។ មិត្តរួមការងារ អ្នកដែលអ្នកដឹកនាំ និងអ្នកដឹកនាំរបស់អ្នក។ |
| Search for someone | ស្វែងរកនរណាម្នាក់ |
| Nobody else matches. | គ្មាននរណាម្នាក់ផ្សេងទៀតត្រូវគ្នាទេ។ |
| Pick {n} more | ជ្រើសរើស {n} នាក់ទៀត |
| Ask these {n} | សួរអ្នកទាំង {n} នាក់នេះ |
| About yourself | អំពីខ្លួនអ្នក |
| Feedback for {name} | មតិសម្រាប់ {name} |
| Anonymous: {name} will see what everyone said together, never who said it — and only once enough people have answered. Written answers are shown word for word. | អនាមិក៖ {name} នឹងឃើញអ្វីដែលគ្រប់គ្នានិយាយរួមគ្នា មិនដែលឃើញថាអ្នកណានិយាយទេ — ហើយលុះត្រាតែមានមនុស្សគ្រប់គ្រាន់បានឆ្លើយ។ ចម្លើយជាអក្សរត្រូវបានបង្ហាញពាក្យដោយពាក្យ។ |
| The same questions, about yourself — so you can see where others see you the same, and where they don’t. Only you (and whoever you share it with) see these. | សំណួរដដែល អំពីខ្លួនអ្នក — ដើម្បីឱ្យអ្នកអាចឃើញកន្លែងដែលអ្នកដទៃមើលអ្នកដូចគ្នា និងកន្លែងដែលមិនដូចគ្នា។ មានតែអ្នក (និងអ្នកដែលអ្នកចែករំលែកជាមួយ) ទេដែលឃើញវា។ |
| Don’t know | មិនដឹង |
| Save my answers | រក្សាទុកចម្លើយរបស់ខ្ញុំ |
| Send my feedback | ផ្ញើមតិរបស់ខ្ញុំ |
| Once sent it can’t be changed — nothing links it to you any more. | ពេលផ្ញើហើយ មិនអាចប្ដូរបានទេ — គ្មានអ្វីភ្ជាប់វាទៅអ្នកទៀតទេ។ |
| {name}’s review, shared with you — read-only. | ការវាយតម្លៃរបស់ {name} ដែលបានចែករំលែកជាមួយអ្នក — សម្រាប់អានតែប៉ុណ្ណោះ។ |
| You’ll never see who has answered. The results open when you close it — {n} answers at least. | អ្នកនឹងមិនដែលឃើញថាអ្នកណាបានឆ្លើយទេ។ លទ្ធផលបើកពេលអ្នកបិទវា — យ៉ាងហោចណាស់ {n} ចម្លើយ។ |
| Who you asked · {n} | អ្នកដែលអ្នកបានសួរ · {n} |
| Your own answers | ចម្លើយផ្ទាល់ខ្លួនរបស់អ្នក |
| Done — they show next to everyone else’s in the results. | រួចរាល់ — វាបង្ហាញក្បែរចម្លើយរបស់អ្នកដទៃក្នុងលទ្ធផល។ |
| Answer the same questions about yourself, to set beside what others say. | ឆ្លើយសំណួរដដែលអំពីខ្លួនអ្នក ដើម្បីដាក់ក្បែរអ្វីដែលអ្នកដទៃនិយាយ។ |
| Change my answers | ប្ដូរចម្លើយរបស់ខ្ញុំ |
| Answer about myself | ឆ្លើយអំពីខ្លួនខ្ញុំ |
| Close it and see the results | បិទវា ហើយមើលលទ្ធផល |
| Closed with {a} answers. Fewer than {n} can’t be shown without people being able to work out who said what — start a new one and ask a few more people. | បានបិទដោយមាន {a} ចម្លើយ។ តិចជាង {n} មិនអាចបង្ហាញបានទេ ព្រោះមនុស្សអាចដឹងថាអ្នកណានិយាយអ្វី — សូមចាប់ផ្ដើមថ្មី ហើយសួរមនុស្សច្រើនទៀត។ |
| Delete this review | លុបការវាយតម្លៃនេះ |
| What they said | អ្វីដែលពួកគេនិយាយ |
| From {n} people · 1 rarely – 5 always | ពីមនុស្ស {n} នាក់ · 1 កម្រ – 5 ជានិច្ច |
| Others (average) | អ្នកដទៃ (មធ្យម) |
| Others | អ្នកដទៃ |
| Too few ratings | ការវាយតម្លៃតិចពេក |
| Ratings | ការវាយតម្លៃ |
| An area fewer than {n} people rated shows no average. | ផ្នែកដែលមនុស្សតិចជាង {n} នាក់បានវាយតម្លៃ មិនបង្ហាញមធ្យមទេ។ |
| To grow in | ត្រូវរីកចម្រើន |
| Where you see yourself differently | កន្លែងដែលអ្នកមើលខ្លួនឯងខុសពីគេ |
| you {s}, others {o}: they see less than you do | អ្នក {s} អ្នកដទៃ {o}៖ ពួកគេឃើញតិចជាងអ្នក |
| you {s}, others {o}: they see more than you do | អ្នក {s} អ្នកដទៃ {o}៖ ពួកគេឃើញច្រើនជាងអ្នក |
| In their words | តាមពាក្យរបស់ពួកគេ |
| Action plan | ផែនការសកម្មភាព |
| Pick one to three things to grow in — the areas to grow in are a good place to start — and say how you’ll know it’s happening. | ជ្រើសរើសរឿងមួយទៅបីដើម្បីរីកចម្រើន — ផ្នែកដែលត្រូវរីកចម្រើន គឺជាកន្លែងល្អសម្រាប់ចាប់ផ្ដើម — ហើយប្រាប់ពីរបៀបដែលអ្នកនឹងដឹងថាវាកំពុងកើតឡើង។ |
| No plan yet. | មិនទាន់មានផែនការនៅឡើយ។ |
| by {q} | ត្រឹម {q} |
| Add an action | បន្ថែមសកម្មភាព |
| {q} review | ការពិនិត្យ {q} |
| Once a quarter: how is each one going? Your mentor or whoever you share this with sees it too. | ម្ដងក្នុងមួយត្រីមាស៖ តើនីមួយៗដំណើរការយ៉ាងណា? អ្នកណែនាំរបស់អ្នក ឬអ្នកដែលអ្នកចែករំលែកជាមួយ ក៏ឃើញវាដែរ។ |
| What happened? (optional) | តើមានអ្វីកើតឡើង? (ស្រេចចិត្ត) |
| Looking back on the quarter | មើលត្រឡប់ទៅលើត្រីមាស |
| Save the {q} review | រក្សាទុកការពិនិត្យ {q} |
| Change this review | ប្ដូរការពិនិត្យនេះ |
| Not looked at yet this quarter. | មិនទាន់បានពិនិត្យក្នុងត្រីមាសនេះនៅឡើយ។ |
| Earlier reviews · {n} | ការពិនិត្យមុនៗ · {n} |
| A new action | សកម្មភាពថ្មី |
| Change this action | ប្ដូរសកម្មភាពនេះ |
| Your areas to grow in: | ផ្នែកដែលអ្នកត្រូវរីកចម្រើន៖ |
| Area | ផ្នែក |
| What I’ll do | អ្វីដែលខ្ញុំនឹងធ្វើ |
| e.g. Answer emails within two days | ឧ. ឆ្លើយអ៊ីមែលក្នុងរយៈពេលពីរថ្ងៃ |
| How I’ll know | របៀបដែលខ្ញុំនឹងដឹង |
| e.g. My inbox is under 20 every Friday | ឧ. ប្រអប់សំបុត្ររបស់ខ្ញុំមានក្រោម 20 រៀងរាល់ថ្ងៃសុក្រ |
| Remove this action | ដកសកម្មភាពនេះចេញ |
| Shared with | បានចែករំលែកជាមួយ |
| Nobody yet — only you see it. | មិនទាន់មាននរណាម្នាក់ — មានតែអ្នកទេដែលឃើញវា។ |
| Share the results and plan | ចែករំលែកលទ្ធផល និងផែនការ |
| They see the results, your own answers and your plan with its reviews — not who you asked. | ពួកគេឃើញលទ្ធផល ចម្លើយផ្ទាល់ខ្លួនរបស់អ្នក និងផែនការរបស់អ្នកជាមួយការពិនិត្យ — មិនឃើញថាអ្នកបានសួរអ្នកណាទេ។ |
| {name} (my mentor) | {name} (អ្នកណែនាំរបស់ខ្ញុំ) |
| Feedback from the people you serve with | មតិពីអ្នកដែលអ្នកបម្រើជាមួយ |
| 1 waiting for your feedback | មួយកំពុងរង់ចាំមតិរបស់អ្នក |
| {n} waiting for your feedback | {n} កំពុងរង់ចាំមតិរបស់អ្នក |
| Your plan’s {q} review is due | ដល់ពេលពិនិត្យផែនការរបស់អ្នកសម្រាប់ {q} ហើយ |
| Answers coming in | ចម្លើយកំពុងចូលមក |
| Let them know you won’t be giving feedback this time? | ប្រាប់ពួកគេថាអ្នកនឹងមិនផ្ដល់មតិលើកនេះទេ? |
| Sent to {n} people | បានផ្ញើទៅមនុស្ស {n} នាក់ |
| Pick at least three people. | សូមជ្រើសរើសយ៉ាងហោចណាស់បីនាក់។ |
| Pick a date from today on. | សូមជ្រើសរើសកាលបរិច្ឆេទចាប់ពីថ្ងៃនេះតទៅ។ |
| Answer at least one question first. | សូមឆ្លើយយ៉ាងហោចណាស់សំណួរមួយជាមុនសិន។ |
| Send your feedback? Once sent it can’t be changed. | ផ្ញើមតិរបស់អ្នក? ពេលផ្ញើហើយ មិនអាចប្ដូរបានទេ។ |
| Thank you — sent anonymously | សូមអរគុណ — បានផ្ញើដោយអនាមិក |
| That review has closed. | ការវាយតម្លៃនោះបានបិទហើយ។ |
| You’ve already answered this one. | អ្នកបានឆ្លើយការវាយតម្លៃនេះរួចហើយ។ |
| Only {a} have answered — with fewer than {n} the results can’t be shown. Close it anyway? | មានតែ {a} នាក់ប៉ុណ្ណោះបានឆ្លើយ — តិចជាង {n} លទ្ធផលមិនអាចបង្ហាញបានទេ។ បិទវាដដែលឬ? |
| Close it now? Nobody else can answer after this. | បិទវាឥឡូវនេះ? គ្មាននរណាម្នាក់ទៀតអាចឆ្លើយបានក្រោយពីនេះទេ។ |
| Delete this review, its results and its plan? This can’t be undone. | លុបការវាយតម្លៃនេះ លទ្ធផល និងផែនការរបស់វា? មិនអាចត្រឡប់វិញបានទេ។ |
| Say what you’ll do | សូមប្រាប់ពីអ្វីដែលអ្នកនឹងធ្វើ |
| Remove this action? | ដកសកម្មភាពនេះចេញ? |
| Walks with God | ដើរជាមួយព្រះ |
| Lives what they teach; prayer and the Word shape how they lead. | រស់នៅតាមអ្វីដែលខ្លួនបង្រៀន ការអធិស្ឋាន និងព្រះបន្ទូលកំណត់របៀបដែលខ្លួនដឹកនាំ។ |
| Vision | ចក្ខុវិស័យ |
| Shows where we are going and why, and brings people along. | បង្ហាញថាយើងកំពុងទៅណា និងហេតុអ្វី ហើយនាំមនុស្សទៅជាមួយ។ |
| Cares for people | យកចិត្តទុកដាក់ចំពោះមនុស្ស |
| Notices people, cares for them and helps them grow. | សង្កេតមើលមនុស្ស យកចិត្តទុកដាក់ចំពោះពួកគេ និងជួយឱ្យពួកគេរីកចម្រើន។ |
| Communication | ការប្រាស្រ័យទាក់ទង |
| Listens well; clear, honest and kind. | ស្ដាប់បានល្អ ច្បាស់លាស់ ស្មោះត្រង់ និងសុភាព។ |
| Teamwork | ការងារជាក្រុម |
| Works well with others and is easy to work with. | ធ្វើការបានល្អជាមួយអ្នកដទៃ ហើយងាយស្រួលធ្វើការជាមួយ។ |
| Follows through | ធ្វើតាមដល់ទីបញ្ចប់ |
| Does what they say they will. | ធ្វើអ្វីដែលខ្លួនបាននិយាយថានឹងធ្វើ។ |
| Humble and teachable | សុភាពរាបសា និងអាចបង្រៀនបាន |
| Receives feedback, owns mistakes, keeps learning. | ទទួលមតិ ទទួលស្គាល់កំហុស បន្តរៀនសូត្រ។ |
| Decisions | ការសម្រេចចិត្ត |
| Makes timely, wise decisions and stands by them. | ធ្វើការសម្រេចចិត្តទាន់ពេល និងប្រកបដោយប្រាជ្ញា ហើយឈរលើការសម្រេចនោះ។ |
| Across cultures | ឆ្លងវប្បធម៌ |
| Honours Khmer culture and builds bridges between cultures. | គោរពវប្បធម៌ខ្មែរ និងកសាងស្ពានរវាងវប្បធម៌។ |
| Rarely | កម្រ |
| Sometimes | ពេលខ្លះ |
| Often | ញឹកញាប់ |
| Usually | ជាធម្មតា |
| Always | ជានិច្ច |
| What should they keep doing? | តើពួកគេគួរបន្តធ្វើអ្វី? |
| What should I keep doing? | តើខ្ញុំគួរបន្តធ្វើអ្វី? |
| What could they start doing? | តើពួកគេអាចចាប់ផ្ដើមធ្វើអ្វី? |
| What could I start doing? | តើខ្ញុំអាចចាប់ផ្ដើមធ្វើអ្វី? |
| What could they stop doing? | តើពួកគេអាចឈប់ធ្វើអ្វី? |
| What could I stop doing? | តើខ្ញុំអាចឈប់ធ្វើអ្វី? |
| Anything else? | មានអ្វីផ្សេងទៀតទេ? |
| Not started | មិនទាន់ចាប់ផ្ដើម |
| On track | កំពុងដំណើរការល្អ |
| Stuck | ជាប់គាំង |
| 360 review · {month} | ការវាយតម្លៃ 360 · {month} |

☰ → 360 reviews, and its tile on My Home: starting a review of yourself, giving someone your feedback, the results, the action plan and each quarter's review of it. The nine areas (Walks with God … Across cultures) are the questions everyone answers — worth reading carefully, so they mean the same in Khmer. The scale buttons (Rarely … Always) sit side by side, about 10 characters each. "How it stays anonymous" and its three lines, and "Anonymous: {name} will see …", are promises to the people answering — check these first.

## 73. QuickBooks

| English | Khmer (draft) |
|---|---|
| Nothing from the Finances office yet. Once they upload the month’s reports or connect QuickBooks, the numbers show here. | មិនទាន់មានអ្វីពីការិយាល័យហិរញ្ញវត្ថុនៅឡើយទេ។ នៅពេលពួកគេផ្ទុករបាយការណ៍ប្រចាំខែឡើង ឬភ្ជាប់ QuickBooks លេខនឹងបង្ហាញនៅទីនេះ។ |
| From QuickBooks · brought in {date} | ពី QuickBooks · នាំចូល {date} |
| QuickBooks has ended the connection — connect it again. | QuickBooks បានបញ្ចប់ការភ្ជាប់ — សូមភ្ជាប់វាម្ដងទៀត។ |
| Couldn’t reach QuickBooks — it will try again tonight. | មិនអាចទាក់ទង QuickBooks បានទេ — វានឹងព្យាយាមម្ដងទៀតនៅយប់នេះ។ |
| QuickBooks was busy — it will try again tonight. | QuickBooks រវល់ — វានឹងព្យាយាមម្ដងទៀតនៅយប់នេះ។ |
| QuickBooks didn’t answer properly — it will try again tonight. | QuickBooks មិនបានឆ្លើយតបត្រឹមត្រូវទេ — វានឹងព្យាយាមម្ដងទៀតនៅយប់នេះ។ |
| QuickBooks didn’t accept the app’s keys — ask an admin to check them. | QuickBooks មិនទទួលយកកូនសោរបស់កម្មវិធីទេ — សូមស្នើឱ្យអ្នកគ្រប់គ្រងពិនិត្យវា។ |
| The report was too big to bring in — ask an admin. | របាយការណ៍ធំពេកមិនអាចនាំចូលបានទេ — សូមសួរអ្នកគ្រប់គ្រង។ |
| QuickBooks isn’t connected. | QuickBooks មិនទាន់បានភ្ជាប់ទេ។ |
| QuickBooks isn’t set up for this app yet — an admin needs to add its keys. | QuickBooks មិនទាន់បានរៀបចំសម្រាប់កម្មវិធីនេះនៅឡើយទេ — អ្នកគ្រប់គ្រងត្រូវបន្ថែមកូនសោរបស់វា។ |
| Couldn’t bring the numbers in — try again. | មិនអាចនាំលេខចូលបានទេ — សូមព្យាយាមម្ដងទៀត។ |
| The Profit and Loss and the staff debt can come straight from QuickBooks every night, once an admin has added the app’s QuickBooks keys. | របាយការណ៍ចំណេញ និងខាត និងបំណុលបុគ្គលិក អាចចូលមកដោយផ្ទាល់ពី QuickBooks រៀងរាល់យប់ នៅពេលអ្នកគ្រប់គ្រងបានបន្ថែមកូនសោ QuickBooks របស់កម្មវិធី។ |
| Connect your QuickBooks company and the Profit and Loss and the A/R Ageing (staff debt) come in by themselves every night — no more uploading those two. The Burn Rate isn’t in QuickBooks, so it’s still uploaded. | ភ្ជាប់ក្រុមហ៊ុន QuickBooks របស់អ្នក ហើយរបាយការណ៍ចំណេញ និងខាត និង A/R Ageing (បំណុលបុគ្គលិក) នឹងចូលមកដោយខ្លួនឯងរៀងរាល់យប់ — មិនចាំបាច់ផ្ទុកពីរនេះឡើងទៀតទេ។ Burn Rate មិនមាននៅក្នុង QuickBooks ទេ ដូច្នេះនៅតែត្រូវផ្ទុកឡើង។ |
| Connect QuickBooks | ភ្ជាប់ QuickBooks |
| Finish signing in to QuickBooks in the window that opened, then come back here. | សូមបញ្ចប់ការចូល QuickBooks នៅក្នុងផ្ទាំងដែលបានបើក រួចត្រឡប់មកទីនេះវិញ។ |
| Connected to {company} | បានភ្ជាប់ទៅ {company} |
| Connected to QuickBooks | បានភ្ជាប់ទៅ QuickBooks |
| a test company | ក្រុមហ៊ុនសាកល្បង |
| Last brought in {date}: {n} months of the Profit and Loss, {p} names owing. | នាំចូលចុងក្រោយ {date}៖ របាយការណ៍ចំណេញ និងខាត {n} ខែ, ឈ្មោះជំពាក់ {p}។ |
| Nothing brought in yet. | មិនទាន់បាននាំអ្វីចូលនៅឡើយទេ។ |
| Some of QuickBooks’ totals don’t match their lines in {months} — look those months over. | សរុបខ្លះរបស់ QuickBooks មិនត្រូវគ្នានឹងបន្ទាត់របស់វានៅក្នុង {months} — សូមពិនិត្យខែទាំងនោះឡើងវិញ។ |
| Whose numbers are these? | តើលេខទាំងនេះជារបស់អ្នកណា? |
| The whole company | ក្រុមហ៊ុនទាំងមូល |
| Locations | ទីតាំង |
| Classes | ថ្នាក់ (Classes) |
| If both campuses keep their books in one QuickBooks company, choose this campus’s Location or Class, and the Profit and Loss is this campus’s alone. | ប្រសិនបើសាខាទាំងពីរកត់ត្រាបញ្ជីនៅក្នុងក្រុមហ៊ុន QuickBooks តែមួយ សូមជ្រើសរើសទីតាំង ឬ Class របស់សាខានេះ ហើយរបាយការណ៍ចំណេញ និងខាតនឹងជារបស់សាខានេះតែប៉ុណ្ណោះ។ |
| Connect again | ភ្ជាប់ម្ដងទៀត |
| Bring the numbers in now | នាំលេខចូលឥឡូវនេះ |
| Disconnect | ផ្ដាច់ |
| They come in every night at about 4am, for the twelve finished months. The Burn Rate isn’t in QuickBooks, so it’s still uploaded below. | វាចូលមករៀងរាល់យប់ប្រហែលម៉ោង ៤ ព្រឹក សម្រាប់ដប់ពីរខែដែលបានបញ្ចប់។ Burn Rate មិនមាននៅក្នុង QuickBooks ទេ ដូច្នេះនៅតែត្រូវផ្ទុកឡើងខាងក្រោម។ |
| QuickBooks brings in the Profit and Loss and the staff debt. Upload the Burn Rate here — and any report you’d rather add by hand; it’s read and checked against its own totals before anything is saved. | QuickBooks នាំចូលរបាយការណ៍ចំណេញ និងខាត និងបំណុលបុគ្គលិក។ សូមផ្ទុក Burn Rate ឡើងនៅទីនេះ — និងរបាយការណ៍ណាដែលអ្នកចង់បន្ថែមដោយដៃ វានឹងត្រូវអាន និងពិនិត្យជាមួយសរុបរបស់វាផ្ទាល់ មុនពេលរក្សាទុកអ្វីមួយ។ |
| from QuickBooks {date} | ពី QuickBooks {date} |
| Bringing them in… | កំពុងនាំចូល… |
| Brought in from QuickBooks | បាននាំចូលពី QuickBooks |
| Disconnect QuickBooks? What it already brought in stays; nothing new comes in until it’s connected again. | ផ្ដាច់ QuickBooks? អ្វីដែលវាបាននាំចូលរួចហើយនៅដដែល មិនមានអ្វីថ្មីចូលមកទេ រហូតដល់វាត្រូវបានភ្ជាប់ម្ដងទៀត។ |
| Disconnected | បានផ្ដាច់ |

My Ministry → Finances → Reports, the QuickBooks card at the top (the Finances office only), and the line under the leadership dashboard's month. "QuickBooks", "Burn Rate", "A/R Ageing" and "Class" are QuickBooks' own words and are left in English on purpose. The page Intuit sends people back to after signing in (netlify/functions/quickbooks.js) has its own six short messages in English and Khmer side by side — worth a look too.

## 74. Each leader’s own board

| English | Khmer (draft) |
|---|---|
| Vision, partners and new bases | ចក្ខុវិស័យ ដៃគូ និងមូលដ្ឋានថ្មីៗ |
| The staff and the week’s rhythm | បុគ្គលិក និងចង្វាក់ការងារប្រចាំសប្ដាហ៍ |
| Your department: its ministries, leaders and numbers | នាយកដ្ឋានរបស់អ្នក៖ កិច្ចការបម្រើ អ្នកដឹកនាំ និងលេខរបស់វា |
| Partners to reach | ដៃគូដែលត្រូវទាក់ទង |
| Away this week | អវត្តមានសប្ដាហ៍នេះ |
| 1-on-1s this month | ការជួបមួយទល់មួយខែនេះ |
| My department | នាយកដ្ឋានរបស់ខ្ញុំ |

My Ministry, on a Campus Leadership member’s own row: the line under “Your role” (one per role), and the four numbers at the top of Overview. The tiles are about 12 characters wide on a phone — “Partners to reach”, “Away this week” and “1-on-1s this month” should stay short.

## 75. Opening another leadership role’s board

| English | Khmer (draft) |
|---|---|
| Viewing: {title} | កំពុងមើល៖ {title} |

My Ministry → Campus Leadership → a leadership role that isn’t yours (Campus Directors and admins): the line at the top saying whose board this is, e.g. “Viewing: National Campus Director · Nary”.

## 76. Staff debt: who owes

| English | Khmer (draft) |
|---|---|
| Who owes · {n} | អ្នកដែលជំពាក់ · {n} |
| oldest: {age} | ចាស់បំផុត៖ {age} |
| {n} more | {n} ទៀត |

The Finances tab of Campus Leadership (and the Finances office’s Dashboard): under staff debt by department, the list of names and amounts. “oldest” is followed by the report’s own column name (e.g. “Over 3 Months”, or QuickBooks’ “91 and over”).

## 77. Reports of the office’s own from QuickBooks

| English | Khmer (draft) |
|---|---|
| as of each night | គិតត្រឹមយប់នីមួយៗ |
| Accrual | មូលដ្ឋានបង្គរ |
| accrual | មូលដ្ឋានបង្គរ |
| cash basis | មូលដ្ឋានសាច់ប្រាក់ |
| Cash basis | មូលដ្ឋានសាច់ប្រាក់ |
| Nothing brought in yet — it comes in tonight, or press “Bring it in now”. | មិនទាន់នាំចូលនៅឡើយទេ — វានឹងចូលមកនៅយប់នេះ ឬចុច “នាំចូលឥឡូវនេះ”។ |
| brought in {date} | នាំចូល {date} |
| only the first 800 rows | តែ ៨០០ ជួរដំបូងប៉ុណ្ណោះ |
| Download as a spreadsheet (CSV) | ទាញយកជាសៀវភៅបញ្ជី (CSV) |
| Change this report | កែប្រែរបាយការណ៍នេះ |
| Add a report | បន្ថែមរបាយការណ៍ |
| Which report | របាយការណ៍មួយណា |
| For | សម្រាប់ |
| An ageing report is as of the day it comes in. | របាយការណ៍អាយុកាលបំណុល គិតត្រឹមថ្ងៃដែលវាចូលមក។ |
| Basis | មូលដ្ឋាន |
| Just {name} (this campus’s Location or Class) | តែ {name} (ទីតាំង ឬ Class របស់សាខានេះ) |
| Campus Leadership can open it on their Finances tab | ថ្នាក់ដឹកនាំសាខាអាចបើកវានៅលើផ្ទាំងហិរញ្ញវត្ថុរបស់ពួកគេ |
| Name it (optional) | ដាក់ឈ្មោះ (ស្រេចចិត្ត) |
| Add and bring it in | បន្ថែម ហើយនាំចូល |
| Your own reports from QuickBooks | របាយការណ៍ផ្ទាល់ខ្លួនរបស់អ្នកពី QuickBooks |
| Reports from QuickBooks | របាយការណ៍ពី QuickBooks |
| Pick any of QuickBooks’ standard reports, the period and how it’s split; it comes in every night with the rest. (Reports you’ve customised inside QuickBooks can’t be reached by apps — build the same one here.) | ជ្រើសរើសរបាយការណ៍ស្តង់ដារណាមួយរបស់ QuickBooks រយៈពេល និងរបៀបបែងចែក វានឹងចូលមករៀងរាល់យប់ជាមួយរបាយការណ៍ផ្សេងទៀត។ (កម្មវិធីមិនអាចចូលដល់របាយការណ៍ដែលអ្នកបានកែតម្រូវនៅក្នុង QuickBooks បានទេ — សូមបង្កើតរបាយការណ៍ដូចគ្នានៅទីនេះ។) |
| None yet. | មិនទាន់មាននៅឡើយទេ។ |
| Not brought in yet | មិនទាន់នាំចូលនៅឡើយទេ |
| leadership sees it | ថ្នាក់ដឹកនាំមើលឃើញ |
| Bring it in now | នាំចូលឥឡូវនេះ |
| Couldn’t open this report. | មិនអាចបើករបាយការណ៍នេះបានទេ។ |
| Eight is the most — take one out to add another. | ច្រើនបំផុតគឺប្រាំបី — សូមដកមួយចេញ ដើម្បីបន្ថែមមួយទៀត។ |
| Bringing it in… | កំពុងនាំចូល… |
| Added and brought in | បានបន្ថែម និងនាំចូល |
| Added — it comes in tonight | បានបន្ថែម — វានឹងចូលមកនៅយប់នេះ |
| Take this report out? It stops coming in, and leadership won’t see it. | ដករបាយការណ៍នេះចេញ? វានឹងឈប់ចូលមក ហើយថ្នាក់ដឹកនាំនឹងមិនឃើញវាទៀតទេ។ |
| Balance Sheet | តារាងតុល្យការ |
| Statement of Cash Flows | របាយការណ៍លំហូរសាច់ប្រាក់ |
| Trial Balance | តារាងតុល្យភាពសាកល្បង |
| Expenses by Supplier | ការចំណាយតាមអ្នកផ្គត់ផ្គង់ |
| Income by Customer | ចំណូលតាមអតិថិជន |
| A/P Ageing (bills we owe) | A/P Ageing (វិក្កយបត្រដែលយើងជំពាក់) |
| A/R Ageing (everyone who owes us) | A/R Ageing (អ្នកទាំងអស់ដែលជំពាក់យើង) |
| Last month | ខែមុន |
| This month so far | ខែនេះរហូតមកដល់ពេលនេះ |
| This quarter so far | ត្រីមាសនេះរហូតមកដល់ពេលនេះ |
| Last quarter | ត្រីមាសមុន |
| This year so far | ឆ្នាំនេះរហូតមកដល់ពេលនេះ |
| Last year | ឆ្នាំមុន |
| The last 12 finished months | ១២ ខែចុងក្រោយដែលបានបញ្ចប់ |
| One total | សរុបតែមួយ |
| A column a month | មួយជួរឈរក្នុងមួយខែ |
| A column a quarter | មួយជួរឈរក្នុងមួយត្រីមាស |
| A column per Class | មួយជួរឈរក្នុងមួយ Class |
| A column per Location | មួយជួរឈរក្នុងមួយទីតាំង |

Finances → Reports, the card under QuickBooks (the Finances office), and “Reports from QuickBooks” on Campus Leadership’s Finances tab. The report names (Balance Sheet, Trial Balance …) are QuickBooks’ own; if the office knows them by their English names, keeping those may be clearer. “Class” is a QuickBooks word and is left in English.

## 78. Learn Khmer — the Faith lists

| English | Khmer (draft) |
|---|---|
| Faith — Christian words | ជំនឿ — ពាក្យគ្រីស្ទាន |
| Faith — church life | ជំនឿ — ជីវិតក្រុមជំនុំ |
| Faith — God & the Bible | ជំនឿ — ព្រះ និងព្រះគម្ពីរ |
| Faith — books of the Bible | ជំនឿ — កណ្ឌគម្ពីរ |
| Old Testament | សញ្ញាចាស់ |
| New Testament | សញ្ញាថ្មី |

Learn Khmer → Deeper talk: the names of the four Faith lists (the tiles and each list's heading) and the two notes beside every book of the Bible. The words themselves — about 150, in public/khmer-vocab.js — were written for YWAM GP, not from the KBC book: church life (Amen, testimony, offering, tithe, communion …), God & the Bible (Saviour, covenant, parable, the fruit of the Spirit …) and all 66 books of the Bible with the names the Khmer Standard Version uses. Both the Khmer and the "sounds like" readings want a native reader; the Bible names above all, since church people will know at once if one is off.



## 79. Learn Khmer — Grammar

| English | Khmer (draft) |
|---|---|
| Vocabulary | វាក្យសព្ទ |
| Grammar | វេយ្យាករណ៍ |
| The lessons could not load. Check your connection and try again. | មេរៀនមិនអាចផ្ទុកបានទេ។ សូមពិនិត្យការភ្ជាប់របស់អ្នក ហើយព្យាយាមម្តងទៀត។ |
| How English sentences are put together | របៀបដែលប្រយោគភាសាអង់គ្លេសត្រូវបានរៀបចំ |
| How Khmer sentences are put together | របៀបដែលប្រយោគភាសាខ្មែរត្រូវបានរៀបចំ |
| One idea at a time — read how it works, then build the sentences yourself. | ម្តងមួយគំនិត — អានពីរបៀបដែលវាដំណើរការ រួចផ្គុំប្រយោគដោយខ្លួនឯង។ |
| Lesson {n} | មេរៀនទី {n} |
| How it works | របៀបដែលវាដំណើរការ |
| Examples | ឧទាហរណ៍ |
| Build them again | ផ្គុំម្តងទៀត |
| Build the sentences | ផ្គុំប្រយោគ |
| Next lesson | មេរៀនបន្ទាប់ |
| Lesson done: {title} | បានបញ្ចប់មេរៀន៖ {title} |
| Put it in English | ដាក់ជាភាសាអង់គ្លេស |
| Put it in Khmer | ដាក់ជាភាសាខ្មែរ |
| Tap the words in order | ចុចពាក្យតាមលំដាប់ |
| Right! | ត្រូវហើយ! |
| Not quite — it is: | មិនទាន់ត្រូវទេ — ចម្លើយគឺ៖ |
| Finish | បញ្ចប់ |
| Check | ពិនិត្យ |
| Show me the answer | បង្ហាញចម្លើយ |
| How sentences are put together: now, the past, the future, questions and more. | របៀបរៀបចំប្រយោគ៖ ពេលនេះ អតីតកាល អនាគតកាល សំណួរ និងច្រើនទៀត។ |
| Sentence builder | អ្នកផ្គុំប្រយោគ |
| Finish a grammar lesson | បញ្ចប់មេរៀនវេយ្យាករណ៍មួយ |
| Word order | លំដាប់ពាក្យ |
| Who, then the action, then what — the same as English. | អ្នកណា បន្ទាប់មកសកម្មភាព បន្ទាប់មកអ្វី — ដូចភាសាអង់គ្លេសដែរ។ |
| Khmer puts the person first, then the action, then the thing, just like English. The action never changes: ញ៉ាំ is eat, eats and ate. | ភាសាខ្មែរដាក់មនុស្សមុន បន្ទាប់មកសកម្មភាព ហើយបន្ទាប់មករបស់ ដូចភាសាអង់គ្លេសដែរ។ សកម្មភាពមិនដែលប្តូរទេ៖ ញ៉ាំ គឺ eat, eats និង ate។ |
| English also goes person, action, thing. But the action changes with the person: I eat, she eats. | ភាសាអង់គ្លេសក៏ដាក់ មនុស្ស សកម្មភាព របស់ ដែរ។ ប៉ុន្តែសកម្មភាពប្តូរទៅតាមមនុស្ស៖ I eat, she eats។ |
| Person + action + thing | មនុស្ស + សកម្មភាព + របស់ |
| Describing words | ពាក្យពិពណ៌នា |
| In Khmer the describing word comes after the thing. | ក្នុងភាសាខ្មែរ ពាក្យពិពណ៌នានៅក្រោយរបស់។ |
| Say the thing first, then what it is like: ផ្ទះធំ is "house big". Put ណាស់ after a describing word for "very". | និយាយរបស់មុន បន្ទាប់មកថាវាយ៉ាងម៉េច៖ ផ្ទះធំ គឺ "house big"។ ដាក់ ណាស់ នៅក្រោយពាក្យពិពណ៌នា សម្រាប់ "very"។ |
| In English the describing word comes before the thing: a big house. "Very" goes before the describing word: very hot. | ក្នុងភាសាអង់គ្លេស ពាក្យពិពណ៌នានៅមុខរបស់៖ a big house។ "Very" (ណាស់) នៅមុខពាក្យពិពណ៌នា៖ very hot។ |
| Thing + describing word (+ ណាស់) | របស់ + ពាក្យពិពណ៌នា (+ ណាស់) |
| (very +) describing word + thing | (very +) ពាក្យពិពណ៌នា + របស់ |
| Happening now | កំពុងកើតឡើងឥឡូវនេះ |
| កំពុង before the action means it is happening right now. | កំពុង នៅមុខសកម្មភាព មានន័យថាវាកំពុងកើតឡើងឥឡូវនេះ។ |
| Put កំពុង before the action for something going on right now, like English "-ing". Without it the sentence can mean now or usually. | ដាក់ កំពុង នៅមុខសកម្មភាព សម្រាប់អ្វីដែលកំពុងកើតឡើងឥឡូវនេះ ដូច "-ing" ក្នុងភាសាអង់គ្លេស។ បើគ្មានវាទេ ប្រយោគអាចមានន័យថា ឥឡូវនេះ ឬជាធម្មតា។ |
| For something going on right now, English uses am / is / are and the action with -ing: I am eating. | សម្រាប់អ្វីដែលកំពុងកើតឡើងឥឡូវនេះ ភាសាអង់គ្លេសប្រើ am / is / are និងសកម្មភាពដែលមាន -ing៖ I am eating។ |
| Person + កំពុង + action | មនុស្ស + កំពុង + សកម្មភាព |
| Person + am / is / are + action-ing | មនុស្ស + am / is / are + សកម្មភាព-ing |
| The past | អតីតកាល |
| The action stays the same — បាន, ហើយ or a time word says it is past. | សកម្មភាពនៅដដែល — បាន ហើយ ឬពាក្យពេលវេលា ប្រាប់ថាវាជាអតីតកាល។ |
| Khmer never changes the action for the past. Put បាន before it, or ហើយ ("already") at the end, or just say when: ម្សិលមិញ (yesterday). | ភាសាខ្មែរមិនដែលប្តូរសកម្មភាពសម្រាប់អតីតកាលទេ។ ដាក់ បាន នៅមុខវា ឬ ហើយ នៅចុងប្រយោគ ឬគ្រាន់តែប្រាប់ពេល៖ ម្សិលមិញ។ |
| English changes the action for the past: eat → ate, go → went, pray → prayed. "Already" goes before the action or at the end. | ភាសាអង់គ្លេសប្តូរសកម្មភាពសម្រាប់អតីតកាល៖ eat → ate, go → went, pray → prayed។ "Already" (ហើយ) នៅមុខសកម្មភាព ឬនៅចុងប្រយោគ។ |
| Person + បាន + action  ·  … + ហើយ | មនុស្ស + បាន + សកម្មភាព  ·  … + ហើយ |
| Person + action in the past (ate, went, prayed) | មនុស្ស + សកម្មភាពជាអតីតកាល (ate, went, prayed) |
| The future | អនាគតកាល |
| នឹង before the action, or a time word, says it is still to come. | នឹង នៅមុខសកម្មភាព ឬពាក្យពេលវេលា ប្រាប់ថាវានឹងកើតឡើងនៅពេលក្រោយ។ |
| Put នឹង before the action for the future, or just say when: ស្អែក (tomorrow), សប្តាហ៍ក្រោយ (next week). The action stays the same. | ដាក់ នឹង នៅមុខសកម្មភាព សម្រាប់អនាគតកាល ឬគ្រាន់តែប្រាប់ពេល៖ ស្អែក សប្តាហ៍ក្រោយ។ សកម្មភាពនៅដដែល។ |
| English puts will before the action for the future: I will go. The action stays as it is after will. | ភាសាអង់គ្លេសដាក់ will (នឹង) នៅមុខសកម្មភាព សម្រាប់អនាគតកាល៖ I will go។ សកម្មភាពនៅដដែលបន្ទាប់ពី will។ |
| Person + នឹង + action | មនុស្ស + នឹង + សកម្មភាព |
| Person + will + action | មនុស្ស + will + សកម្មភាព |
| Saying no | ការនិយាយបដិសេធ |
| មិន before the action and ទេ at the end. | មិន នៅមុខសកម្មភាព និង ទេ នៅចុងប្រយោគ។ |
| Put មិន before the action and ទេ at the end: ខ្ញុំមិនយល់ទេ. In everyday talk អត់ often takes the place of មិន. | ដាក់ មិន នៅមុខសកម្មភាព និង ទេ នៅចុង៖ ខ្ញុំមិនយល់ទេ។ ក្នុងការនិយាយប្រចាំថ្ងៃ គេច្រើនប្រើ អត់ ជំនួស មិន។ |
| English puts not after am / is / are (I am not hungry), and don't or doesn't before other actions (I don't understand). | ភាសាអង់គ្លេសដាក់ not នៅក្រោយ am / is / are (I am not hungry) ហើយដាក់ don't ឬ doesn't នៅមុខសកម្មភាពផ្សេងទៀត (I don't understand)។ |
| Person + មិន / អត់ + action + ទេ | មនុស្ស + មិន / អត់ + សកម្មភាព + ទេ |
| Person + am / is not … · Person + don't / doesn't + action | មនុស្ស + am / is not …  ·  មនុស្ស + don't / doesn't + សកម្មភាព |
| Yes or no questions | សំណួរ បាទ/ចាស ឬ ទេ |
| Put ទេ at the end to ask — or ហើយឬនៅ for "yet?". | ដាក់ ទេ នៅចុងដើម្បីសួរ — ឬ ហើយឬនៅ សម្រាប់ "yet?"។ |
| Add ទេ at the end to turn a sentence into a question. To ask "… yet?", end with ហើយឬនៅ — the everyday greeting is ញ៉ាំបាយហើយឬនៅ? Answer បាទ (a man) or ចាស (a woman). | បន្ថែម ទេ នៅចុង ដើម្បីប្តូរប្រយោគទៅជាសំណួរ។ ដើម្បីសួរ "… yet?" បញ្ចប់ដោយ ហើយឬនៅ — ការស្វាគមន៍ប្រចាំថ្ងៃគឺ ញ៉ាំបាយហើយឬនៅ? ឆ្លើយ បាទ (បុរស) ឬ ចាស (ស្ត្រី)។ |
| English starts a yes or no question with Do, Are, Is or Have: Do you want …? Are you tired? "Yet" goes at the end. | ភាសាអង់គ្លេសចាប់ផ្តើមសំណួរ បាទ/ចាស ឬ ទេ ដោយ Do, Are, Is ឬ Have៖ Do you want …? Are you tired? "Yet" នៅចុងប្រយោគ។ |
| … + ទេ?  ·  … + ហើយឬនៅ? | … + ទេ?  ·  … + ហើយឬនៅ? |
| Do / Are / Is / Have + person + …? | Do / Are / Is / Have + មនុស្ស + …? |
| Question words | ពាក្យសំណួរ |
| What, where, how much — at the end in Khmer, at the front in English. | អ្វី ណា ប៉ុន្មាន — នៅចុងក្នុងភាសាខ្មែរ នៅមុខក្នុងភាសាអង់គ្លេស។ |
| The question word usually goes where the answer would be, often at the end: អ្វី (what), ណា (where), ប៉ុន្មាន (how much), ពេលណា (when). | ពាក្យសំណួរជាធម្មតានៅកន្លែងដែលចម្លើយនឹងនៅ ច្រើនតែនៅចុង៖ អ្វី ណា ប៉ុន្មាន ពេលណា។ |
| English puts the question word first: What, Where, How much, When — then is / are / will and the person. | ភាសាអង់គ្លេសដាក់ពាក្យសំណួរនៅមុខគេ៖ What (អ្វី), Where (ណា), How much (ប៉ុន្មាន), When (ពេលណា) — បន្ទាប់មក is / are / will និងមនុស្ស។ |
| … + អ្វី / ណា / ប៉ុន្មាន / ពេលណា? | … + អ្វី / ណា / ប៉ុន្មាន / ពេលណា? |
| What / Where / How much / When + is / are / will + …? | What / Where / How much / When + is / are / will + …? (ពាក្យសំណួរនៅមុខគេ) |
| Want, can, must | ចង់ អាច ត្រូវ |
| ចង់, អាច and ត្រូវ go before the action. | ចង់ អាច និង ត្រូវ នៅមុខសកម្មភាព។ |
| Put ចង់ (want), អាច (can) or ត្រូវ (must, have to) before the action. "Can" is also said with បាន at the end: ខ្ញុំនិយាយខ្មែរបាន. | ដាក់ ចង់ អាច ឬ ត្រូវ នៅមុខសកម្មភាព។ "អាច" ក៏អាចនិយាយដោយដាក់ បាន នៅចុងដែរ៖ ខ្ញុំនិយាយខ្មែរបាន។ |
| English puts want to, can or must before the action: I want to learn. I can speak. We must go. | ភាសាអង់គ្លេសដាក់ want to (ចង់), can (អាច) ឬ must (ត្រូវ) នៅមុខសកម្មភាព៖ I want to learn. I can speak. We must go។ |
| Person + ចង់ / អាច / ត្រូវ + action | មនុស្ស + ចង់ / អាច / ត្រូវ + សកម្មភាព |
| Person + want to / can / must + action | មនុស្ស + want to / can / must + សកម្មភាព |
| Ever and never | ធ្លាប់ និង មិនដែល |
| ធ្លាប់ before the action means you have done it before. | ធ្លាប់ នៅមុខសកម្មភាព មានន័យថាអ្នកបានធ្វើវាពីមុនមក។ |
| ធ្លាប់ before the action means you have done it at some time. មិនដែល … ទេ means never. Ask with ធ្លាប់ … ទេ? | ធ្លាប់ នៅមុខសកម្មភាព មានន័យថាអ្នកបានធ្វើវាម្តងហើយ។ មិនដែល … ទេ មានន័យថាមិនដែលធ្វើ។ សួរដោយ ធ្លាប់ … ទេ? |
| English says I have been / I have eaten for something done before, Have you ever …? to ask, and never for not ever. | ភាសាអង់គ្លេសនិយាយ I have been / I have eaten សម្រាប់អ្វីដែលធ្លាប់ធ្វើ, Have you ever …? ដើម្បីសួរ, និង never សម្រាប់ មិនដែល។ |
| Person + ធ្លាប់ + action  ·  មិនដែល … ទេ | មនុស្ស + ធ្លាប់ + សកម្មភាព  ·  មិនដែល … ទេ |
| Person + have + done …  ·  Have you ever …? | មនុស្ស + have + done …  ·  Have you ever …? |

Learn Khmer → the Grammar area (the Vocabulary | Grammar switch on its home): the buttons and headings, and each of the ten lessons' title, one-line idea, "how it works" and pattern. Each lesson has two "how it works": one for someone learning Khmer (it explains Khmer) and one for someone learning English (it explains English, with the English words left in English). The example sentences themselves are in public/khmer-grammar.js — about forty short sentences (I ate rice, Have you eaten yet?, I will pray for you …), written for YWAM GP and not from the KBC book. Please check the sentences above all: a learner copies them exactly, word by word, so a wrong word order or an unnatural sentence teaches the mistake. Their "sounds like" readings are made by scripts/khmer-translit.mjs.


## 80. Learn Khmer — the level test

| English | Khmer (draft) |
|---|---|
| Level test | តេស្តកម្រិត |
| Find your level, and what to learn next. | ស្វែងរកកម្រិតរបស់អ្នក និងអ្វីដែលត្រូវរៀនបន្ទាប់។ |
| Your {lang} level | កម្រិត{lang}របស់អ្នក |
| Taken {date} | បានធ្វើនៅ {date} |
| Not taken yet. Find out where your {lang} is, and what to learn next. | មិនទាន់ធ្វើនៅឡើយ។ ស្វែងយល់ថា{lang}របស់អ្នកនៅកម្រិតណា និងអ្វីដែលត្រូវរៀនបន្ទាប់។ |
| The {lang} level test | តេស្តកម្រិត{lang} |
| What you can say | អ្វីដែលអ្នកអាចនិយាយបាន |
| Words — 15, from easy to harder | ពាក្យ — ១៥ ពីងាយទៅពិបាក |
| Sentences — 8 | ប្រយោគ — ៨ |
| Reading the script — optional, at the end | ការអានអក្សរ — ជាជម្រើស នៅចុងបញ្ចប់ |
| Reading English letters and words — optional, at the end | ការអានអក្សរ និងពាក្យអង់គ្លេស — ជាជម្រើស នៅចុងបញ្ចប់ |
| About 10 minutes. If you don't know, tap "I don't know yet" rather than guess, so the level is true. | ប្រហែល ១០ នាទី។ បើអ្នកមិនដឹង សូមចុច "ខ្ញុំមិនទាន់ដឹងទេ" ជាជាងទាយ ដើម្បីឲ្យកម្រិតត្រឹមត្រូវ។ |
| Your level is shared with your campus leadership, HR and admins, so they can plan language help. Nobody else sees it. | កម្រិតរបស់អ្នកត្រូវបានចែករំលែកជាមួយថ្នាក់ដឹកនាំបរិវេណរបស់អ្នក ផ្នែកធនធានមនុស្ស និងអ្នកគ្រប់គ្រង ដើម្បីឲ្យពួកគេអាចរៀបចំជំនួយផ្នែកភាសា។ គ្មាននរណាផ្សេងទៀតឃើញវាទេ។ |
| Take the test again | ធ្វើតេស្តម្តងទៀត |
| Start the test | ចាប់ផ្តើមតេស្ត |
| Over time | តាមពេលវេលា |
| See everyone's levels | មើលកម្រិតរបស់អ្នករាល់គ្នា |
| Part {n} of {total} | ផ្នែកទី {n} នៃ {total} |
| In Khmer, I can… | ជាភាសាខ្មែរ ខ្ញុំអាច… |
| In English, I can… | ជាភាសាអង់គ្លេស ខ្ញុំអាច… |
| Tick each one you can do now, without help. | គូសចំណុចនីមួយៗដែលអ្នកអាចធ្វើបានឥឡូវនេះ ដោយគ្មានជំនួយ។ |
| One more part: reading the Khmer script | ផ្នែកមួយទៀត៖ ការអានអក្សរខ្មែរ |
| One more part: reading English letters and words | ផ្នែកមួយទៀត៖ ការអានអក្សរ និងពាក្យអង់គ្លេស |
| Letters and words in Khmer script, with no reading under them. It is optional, and it does not change your level. | អក្សរ និងពាក្យជាអក្សរខ្មែរ ដោយគ្មានការអានខាងក្រោម។ វាជាជម្រើស ហើយវាមិនប្តូរកម្រិតរបស់អ្នកទេ។ |
| English letters and words, with no Khmer under them. It is optional, and it does not change your level. | អក្សរ និងពាក្យអង់គ្លេស ដោយគ្មានភាសាខ្មែរខាងក្រោម។ វាជាជម្រើស ហើយវាមិនប្តូរកម្រិតរបស់អ្នកទេ។ |
| Try it | សាកល្បង |
| Skip — see my level | រំលង — មើលកម្រិតរបស់ខ្ញុំ |
| Words | ពាក្យ |
| Sentences | ប្រយោគ |
| Reading the script | ការអានអក្សរ |
| Reading English | ការអានភាសាអង់គ្លេស |
| How do you say this in Khmer? | តើនិយាយពាក្យនេះជាភាសាខ្មែរដូចម្តេច? |
| What is this in English? | តើនេះជាភាសាអង់គ្លេសថាអ្វី? |
| Which is the right way to say it in Khmer? | តើមួយណាជារបៀបនិយាយត្រឹមត្រូវជាភាសាខ្មែរ? |
| Which is the right way to say it in English? | តើមួយណាជារបៀបនិយាយត្រឹមត្រូវជាភាសាអង់គ្លេស? |
| How does this letter sound? | តើអក្សរនេះអានដូចម្តេច? |
| Which letter is this? | តើនេះជាអក្សរអ្វី? |
| What does this word mean? | តើពាក្យនេះមានន័យថាអ្វី? |
| I don't know yet | ខ្ញុំមិនទាន់ដឹងទេ |
| Your Khmer level | កម្រិតភាសាខ្មែររបស់អ្នក |
| Your English level | កម្រិតភាសាអង់គ្លេសរបស់អ្នក |
| Can say | អាចនិយាយបាន |
| Script | អក្សរ |
| Reading | ការអាន |
| Saved to your profile. | បានរក្សាទុកក្នុងប្រវត្តិរូបរបស់អ្នក។ |
| Could not save — check your connection and take it again later. | មិនអាចរក្សាទុកបានទេ — សូមពិនិត្យការភ្ជាប់ ហើយធ្វើវាម្តងទៀតពេលក្រោយ។ |
| Log in to keep your level. | ចូលគណនីដើម្បីរក្សាទុកកម្រិតរបស់អ្នក។ |
| What to learn next | អ្វីដែលត្រូវរៀនបន្ទាប់ |
| Language levels | កម្រិតភាសា |
| Only campus leadership, HR and admins can see everyone's levels. | មានតែថ្នាក់ដឹកនាំបរិវេណ ផ្នែកធនធានមនុស្ស និងអ្នកគ្រប់គ្រងប៉ុណ្ណោះ ដែលអាចមើលកម្រិតរបស់អ្នករាល់គ្នា។ |
| Could not load. Check your connection and try again. | មិនអាចផ្ទុកបានទេ។ សូមពិនិត្យការភ្ជាប់ ហើយព្យាយាមម្តងទៀត។ |
| Just starting | ទើបចាប់ផ្តើម |
| A few words so far. Start with Essentials and the first grammar lessons. | ស្គាល់ពាក្យខ្លះៗ។ ចាប់ផ្តើមពីពាក្យសំខាន់ៗ និងមេរៀនវេយ្យាករណ៍ដំបូងៗ។ |
| Beginner | អ្នកចាប់ផ្តើម |
| You know everyday words and simple phrases. | អ្នកស្គាល់ពាក្យប្រចាំថ្ងៃ និងឃ្លាសាមញ្ញៗ។ |
| Getting around | អាចប្រើក្នុងជីវិតប្រចាំថ្ងៃ |
| You can handle daily life: the market, directions, simple talk. | អ្នកអាចរស់នៅប្រចាំថ្ងៃបាន៖ ផ្សារ ការប្រាប់ផ្លូវ និងការនិយាយសាមញ្ញៗ។ |
| Conversational | អាចសន្ទនាបាន |
| You can talk about your week, your work and your faith. | អ្នកអាចនិយាយអំពីសប្តាហ៍ ការងារ និងជំនឿរបស់អ្នក។ |
| You understand and use deeper words and full sentences. | អ្នកយល់ និងប្រើពាក្យជ្រៅៗ និងប្រយោគពេញលេញ។ |
| Greet someone and say my name | សួរសុខទុក្ខនរណាម្នាក់ ហើយប្រាប់ឈ្មោះខ្ញុំ |
| Count, and ask how much something costs | រាប់លេខ ហើយសួរថារបស់អ្វីមួយថ្លៃប៉ុន្មាន |
| Buy food at the market and order at a restaurant | ទិញម្ហូបនៅផ្សារ ហើយកម្ម៉ង់នៅភោជនីយដ្ឋាន |
| Talk about my day, my family and my work | និយាយអំពីថ្ងៃ គ្រួសារ និងការងាររបស់ខ្ញុំ |
| Pray out loud or share my testimony | អធិស្ឋានឮៗ ឬចែកចាយទីបន្ទាល់របស់ខ្ញុំ |
| Follow a sermon or a meeting, and take part | ស្តាប់យល់សេចក្តីអធិប្បាយ ឬការប្រជុំ ហើយចូលរួមបាន |
| Not reading the script yet | មិនទាន់អានអក្សរបាននៅឡើយ |
| Knows some letters and words | ស្គាល់អក្សរ និងពាក្យខ្លះៗ |
| Reads the script | អានអក្សរបាន |
| Not reading English yet | មិនទាន់អានភាសាអង់គ្លេសបាននៅឡើយ |
| Reads English | អានភាសាអង់គ្លេសបាន |

Learn Khmer → Level test (the third area beside Vocabulary and Grammar): the test's parts, its questions, the five levels and what each means, the six "I can …" statements someone ticks about their speaking, the reading-the-script summary, and the leaders' "Language levels" page. `{lang}` is ខ្មែរ or អង់គ្លេស. Check the five level names and the "I can" statements first — they are what a person reads about themselves, and what their leaders read about them. The privacy line ("Your level is shared with your campus leadership, HR and admins …") is a promise the app makes, so its Khmer must say exactly that.

## 81. Portal — additional documents for the e-visa, and printing colour copies

| English | Khmer (draft) |
|---|---|
| Additional documents for the e-visa | ឯកសារបន្ថែមសម្រាប់ e-visa |
| Attach your additional documents too. | ភ្ជាប់ឯកសារបន្ថែមរបស់អ្នកផងដែរ។ |
| Additional documents | ឯកសារបន្ថែម |
| Your e-visa needs more documents than the letter of invitation. Upload them here, and attach them to your e-visa application too. | e-visa របស់អ្នកត្រូវការឯកសារច្រើនជាងលិខិតអញ្ជើញ។ សូមផ្ទុកវាឡើងនៅទីនេះ ហើយភ្ជាប់វាជាមួយពាក្យសុំ e-visa របស់អ្នកផងដែរ។ |
| What we need from you | អ្វីដែលយើងត្រូវការពីអ្នក |
| Staff only | សម្រាប់តែបុគ្គលិកប៉ុណ្ណោះ |
| Send a copy of this team’s letter of invitation to the “UofN Invitation Letters” group chat on Telegram, so they know about the team — the government may call them to ask about it. | ផ្ញើច្បាប់ចម្លងលិខិតអញ្ជើញរបស់ក្រុមនេះ ទៅក្រុមជជែក “UofN Invitation Letters” នៅលើ Telegram ដើម្បីឱ្យពួកគេដឹងអំពីក្រុមនេះ — រដ្ឋាភិបាលអាចនឹងទូរស័ព្ទទៅពួកគេ ដើម្បីសួរអំពីក្រុមនេះ។ |
| Send a copy of this person’s letter of invitation to the “UofN Invitation Letters” group chat on Telegram, so they know about them — the government may call them to ask about it. | ផ្ញើច្បាប់ចម្លងលិខិតអញ្ជើញរបស់បុគ្គលនេះ ទៅក្រុមជជែក “UofN Invitation Letters” នៅលើ Telegram ដើម្បីឱ្យពួកគេដឹងអំពីគាត់ — រដ្ឋាភិបាលអាចនឹងទូរស័ព្ទទៅពួកគេ ដើម្បីសួរអំពីរឿងនេះ។ |
| Needs additional documents for the e-visa | ត្រូវការឯកសារបន្ថែមសម្រាប់ e-visa |
| For nationalities that need more than the letter of invitation (India, for one). They then get a space to upload them in their e-visa steps. | សម្រាប់សញ្ជាតិដែលត្រូវការច្រើនជាងលិខិតអញ្ជើញ (ឧទាហរណ៍ ឥណ្ឌា)។ បន្ទាប់មក ពួកគេនឹងមានកន្លែងផ្ទុកឯកសារទាំងនោះឡើង នៅក្នុងជំហាន e-visa របស់ពួកគេ។ |
| Turn off | បិទ |
| They see a space to upload them in “How to apply for your e-visa online”, with this note. The files come in under Documents below. | ពួកគេឃើញកន្លែងផ្ទុកឯកសារទាំងនោះឡើង នៅក្នុង “របៀបដាក់ពាក្យសុំ e-visa តាមអនឡាញ” ជាមួយកំណត់ចំណាំនេះ។ ឯកសារនឹងចូលមកក្នុងផ្នែកឯកសារខាងក្រោម។ |
| What they need — e.g. a bank statement for each person | អ្វីដែលពួកគេត្រូវការ — ឧ. របាយការណ៍ធនាគាររបស់ម្នាក់ៗ |
| Save the note | រក្សាទុកកំណត់ចំណាំ |
| They now see a space for additional documents | ឥឡូវនេះ ពួកគេឃើញកន្លែងសម្រាប់ឯកសារបន្ថែម |
| Print colour copies of the letter of invitation (2 copies) and of all the supporting documents, and bring them with you. | បោះពុម្ពលិខិតអញ្ជើញជាពណ៌ (២ ច្បាប់) និងឯកសារគាំទ្រទាំងអស់ជាពណ៌ ហើយយកវាមកជាមួយ។ |

The portal's e-visa steps. Staff press "Needs additional documents for the e-visa" on a record (for nationalities such as India) and the applicant gets an upload space in "How to apply for your e-visa online" with staff's note of what is needed. The two "Send a copy … UofN Invitation Letters …" lines are seen by staff only. The print line is in "Preparing to come".

## 82. Habits — marking an earlier day

| English | Khmer (draft) |
|---|---|
| Forgot one? Mark an earlier day | ភ្លេចចុច? គូសសម្រាប់ថ្ងៃមុន |
| Mark an earlier day | គូសសម្រាប់ថ្ងៃមុន |
| Nothing was due that day. | ថ្ងៃនោះគ្មានអ្វីត្រូវធ្វើទេ។ |
| {n} of {total} that week | {n} ក្នុង {total} សប្តាហ៍នោះ |
| Tap what you did that day. It counts toward your streaks and that week’s total. | ចុចលើអ្វីដែលអ្នកបានធ្វើនៅថ្ងៃនោះ។ វារាប់បញ្ចូលក្នុងការធ្វើជាប់ៗគ្នា និងចំនួនសរុបនៃសប្តាហ៍នោះ។ |

My Home → Habits: "Forgot one?" opens the last seven days, and the habits due on the chosen day can be ticked. The first line is a small link under the habit tiles, so keep it short.

## 83. Portal — a team's dates at our base

| English | Khmer (draft) |
|---|---|
| In {place} {from} – {to} | នៅ{place} {from} – {to} |

The staff's Teams list: each team's dates at our base, e.g. "In Siem Reap 10 Jan – 20 Jan". {place} is the campus (Siem Reap / Poipet).

## 84. Portal — sorting the applications lists

| English | Khmer (draft) |
|---|---|
| When they come | ពេលពួកគេមកដល់ |
| Date applied | ថ្ងៃដាក់ពាក្យ |
| Latest change | ការផ្លាស់ប្តូរចុងក្រោយ |
| Sort by | តម្រៀបតាម |
| Change the order | ប្តូរលំដាប់ |
| Oldest first | ចាស់បំផុតមុន |
| Newest first | ថ្មីបំផុតមុន |
| Applied {date} | បានដាក់ពាក្យ {date} |
| Not sent in yet | មិនទាន់បានផ្ញើនៅឡើយ |
| Updated {date} | បានកែប្រែ {date} |

The staff's Applications list: "Sort by" chips (When they come — teams only — Date applied, Latest change) and a Newest / Oldest first button; the line under each name says when they applied or when it last changed.

## 85. GPDTS on My Ministry — the school's page

| English | Khmer (draft) |
|---|---|
| set by an admin | កំណត់ដោយអ្នកគ្រប់គ្រង |
| This school | សាលានេះ |
| Lectures | មេរៀន |
| Couldn’t load the school. | មិនអាចផ្ទុកសាលាបានទេ។ |
| Where everyone is | មនុស្សគ្រប់គ្នានៅដំណាក់កាលណា |
| {k} Khmer · {i} intl | ខ្មែរ {k} · អន្តរជាតិ {i} |
| Open the DTS list in the portal | បើកបញ្ជី DTS នៅក្នុង Portal |
| Follow up | តាមដាន |
| {n} more in the portal | {n} ទៀតនៅក្នុង Portal |
| This year’s numbers | លេខឆ្នាំនេះ |
| Here | នៅទីនេះ |
| Graduated | បានបញ្ចប់ការសិក្សា |
| Potential staff | បុគ្គលិកដែលមានសក្តានុពល |
| Nobody is here yet. Students show here once they are marked Arrived in the portal. | មិនទាន់មាននរណានៅទីនេះទេ។ សិស្សនឹងបង្ហាញនៅទីនេះ នៅពេលពួកគេត្រូវបានសម្គាល់ថាបានមកដល់នៅក្នុង Portal។ |
| Select all | ជ្រើសរើសទាំងអស់ |
| Graduated ({n}) | បានបញ្ចប់ការសិក្សា ({n}) |
| Tick students to mark them graduated together. | គូសធីកសិស្ស ដើម្បីសម្គាល់ថាពួកគេបានបញ្ចប់ការសិក្សាព្រមគ្នា។ |
| Here since {date} | នៅទីនេះតាំងពី {date} |
| Graduated {date} | បានបញ្ចប់ការសិក្សា {date} |
| Edit the lecture | កែប្រែមេរៀន |
| Add a lecture | បន្ថែមមេរៀន |
| To (optional) | ដល់ (មិនចាំបាច់) |
| e.g. The Father heart of God | ឧ. ព្រះហឫទ័យជាព្រះវរបិតារបស់ព្រះ |
| Where they are from | ពួកគេមកពីណា |
| e.g. YWAM Phnom Penh, a church in Battambang | ឧ. YWAM ភ្នំពេញ ព្រះវិហារមួយនៅបាត់ដំបង |
| How to reach them | របៀបទាក់ទងពួកគេ |
| Phone, email or Telegram | ទូរស័ព្ទ អ៊ីមែល ឬ Telegram |
| Confirmed — they are coming | បានបញ្ជាក់ — ពួកគេនឹងមក |
| Travel, where they stay, what they need… | ការធ្វើដំណើរ កន្លែងស្នាក់នៅ អ្វីដែលពួកគេត្រូវការ… |
| Topic to come | ប្រធានបទនឹងមកដល់ |
| Speaker to come | អ្នកនិយាយនឹងមកដល់ |
| Confirmed | បានបញ្ជាក់ |
| Not confirmed | មិនទាន់បញ្ជាក់ |
| No lectures planned yet. | មិនទាន់មានមេរៀនគ្រោងទុកនៅឡើយទេ។ |
| Earlier ({n}) | មុននេះ ({n}) |
| Finance & budget | ហិរញ្ញវត្ថុ និងថវិកា |
| Coming soon: the school’s budget — speakers’ gifts and travel, food, outreach — beside what has been spent. | ឆាប់ៗនេះ៖ ថវិការបស់សាលា — អំណោយ និងការធ្វើដំណើររបស់អ្នកនិយាយ អាហារ ការចេញផ្សាយដំណឹងល្អ — ជាមួយអ្វីដែលបានចំណាយ។ |
| Coming soon: the outreach teams — where they go, when, who leads them, the budget, and what God did there. | ឆាប់ៗនេះ៖ ក្រុមចេញផ្សាយដំណឹងល្អ — ពួកគេទៅណា ពេលណា នរណាដឹកនាំ ថវិកា និងអ្វីដែលព្រះបានធ្វើនៅទីនោះ។ |
| Only GPDTS’s team can open this. | មានតែក្រុម GPDTS ទេដែលអាចបើកនេះបាន។ |
| The server answered without the school. | ម៉ាស៊ីនមេបានឆ្លើយតបដោយគ្មានសាលា។ |
| That day hasn’t come yet. | ថ្ងៃនោះមិនទាន់មកដល់នៅឡើយទេ។ |
| Marked graduated 🎓 | បានសម្គាល់ថាបានបញ្ចប់ការសិក្សា 🎓 |
| {n} marked graduated 🎓 | {n} នាក់ត្រូវបានសម្គាល់ថាបានបញ្ចប់ការសិក្សា 🎓 |
| Marked potential staff ⭐ | បានសម្គាល់ថាជាបុគ្គលិកដែលមានសក្តានុពល ⭐ |
| Pick the day first. | សូមជ្រើសរើសថ្ងៃជាមុនសិន។ |
| Add a topic or a speaker. | បន្ថែមប្រធានបទ ឬអ្នកនិយាយ។ |
| Delete this lecture? | លុបមេរៀននេះ? |
| Reaching out | កំពុងទាក់ទង |
| Contacted | បានទាក់ទង |
| Applied | បានដាក់ពាក្យ |
| Accepted | បានទទួលយក |
| Here now | នៅទីនេះឥឡូវ |
| Graduated this year | បានបញ្ចប់ការសិក្សាឆ្នាំនេះ |
| Follow-ups due | ការតាមដានដែលត្រូវធ្វើ |

GPDTS on My Ministry (Siem Reap): the Dashboard (where everyone is in the pipeline, the follow-ups due, this year's numbers), This school (marking students graduated and potential staff), Lectures (topic, speaker, confirmed) with a Finance & budget placeholder, and an Outreach placeholder. "Here" = the students who are at the base now.

## 86. Portal — contacts, follow-ups and who sees what

| English | Khmer (draft) |
|---|---|
| The portal is where students, staff, volunteers and teams apply. Each school’s staff see their own school’s applicants, Outreach Teams the teams. Tick anyone else here, and change what anyone sees. | Portal គឺជាកន្លែងដែលសិស្ស បុគ្គលិក អ្នកស្ម័គ្រចិត្ត និងក្រុមដាក់ពាក្យ។ បុគ្គលិករបស់សាលានីមួយៗឃើញអ្នកដាក់ពាក្យនៃសាលារបស់ខ្លួន ហើយ Outreach Teams ឃើញក្រុម។ គូសធីកអ្នកផ្សេងទៀតនៅទីនេះ ហើយប្តូរអ្វីដែលនរណាម្នាក់ឃើញ។ |
| Portal staff work the applicants they see and move them along. A portal admin can also grant portal staff. App admins always have both and see everything. “Sees” is which applicants — from their ministry unless you change it. | បុគ្គលិក Portal ធ្វើការជាមួយអ្នកដាក់ពាក្យដែលពួកគេឃើញ ហើយជួយពួកគេទៅមុខ។ អ្នកគ្រប់គ្រង Portal ក៏អាចផ្តល់សិទ្ធិជាបុគ្គលិក Portal ផងដែរ។ អ្នកគ្រប់គ្រងកម្មវិធីតែងតែមានទាំងពីរ ហើយឃើញទាំងអស់។ «ឃើញ» គឺអ្នកដាក់ពាក្យណាខ្លះ — តាមកិច្ចការបម្រើរបស់ពួកគេ លុះត្រាតែអ្នកប្តូរវា។ |
| Everything | ទាំងអស់ |
| Nothing | គ្មានអ្វីទេ |
| Choose what they see | ជ្រើសរើសអ្វីដែលពួកគេឃើញ |
| Sees | ឃើញ |
| from their ministry | តាមកិច្ចការបម្រើរបស់ពួកគេ |
| From their ministry | តាមកិច្ចការបម្រើរបស់ពួកគេ |
| Applied, accepted, enrolled, graduated, potential staff and students contacted count themselves from the portal — see the Dashboard. Enter the rest here. | ចំនួនដាក់ពាក្យ ទទួលយក ចុះឈ្មោះ បញ្ចប់ការសិក្សា បុគ្គលិកដែលមានសក្តានុពល និងសិស្សដែលបានទាក់ទង រាប់ដោយខ្លួនឯងពី Portal — សូមមើលផ្ទាំងសង្ខេប។ បញ្ចូលលេខផ្សេងទៀតនៅទីនេះ។ |
| From the portal: DTS applications, and the people you add there and reach out to. Applied, accepted, enrolled, graduated, potential staff and students contacted are counted from it — nobody types them. | ពី Portal៖ ពាក្យសុំ DTS និងមនុស្សដែលអ្នកបន្ថែមនៅទីនោះ ហើយទាក់ទងទៅ។ ចំនួនដាក់ពាក្យ ទទួលយក ចុះឈ្មោះ បញ្ចប់ការសិក្សា បុគ្គលិកដែលមានសក្តានុពល និងសិស្សដែលបានទាក់ទង ត្រូវរាប់ពីវា — គ្មាននរណាវាយបញ្ចូលទេ។ |
| Add a contact | បន្ថែមអ្នកទំនាក់ទំនង |
| Nothing due this week. Set a next step on each person in the portal and it shows here when it’s near. | សប្តាហ៍នេះគ្មានអ្វីត្រូវធ្វើទេ។ កំណត់ជំហានបន្ទាប់សម្រាប់មនុស្សម្នាក់ៗនៅក្នុង Portal ហើយវានឹងបង្ហាញនៅទីនេះនៅពេលជិតដល់។ |
| Someone you are reaching out to who hasn’t applied yet. Log each time you reach them; when they make a portal account with the same email, it joins this record. | នរណាម្នាក់ដែលអ្នកកំពុងទាក់ទង ដែលមិនទាន់ដាក់ពាក្យ។ កត់ត្រារាល់ពេលដែលអ្នកទាក់ទងពួកគេ។ នៅពេលពួកគេបង្កើតគណនី Portal ដោយប្រើអ៊ីមែលដដែល វានឹងភ្ជាប់ទៅកំណត់ត្រានេះ។ |
| Interested in | ចាប់អារម្មណ៍លើ |
| Chats on | ជជែកតាម |
| Where you met them | កន្លែងដែលអ្នកបានជួបពួកគេ |
| e.g. a church in Battambang, Facebook, a friend | ឧ. ព្រះវិហារមួយនៅបាត់ដំបង Facebook មិត្តភក្តិ |
| e.g. call after Sunday service | ឧ. ទូរស័ព្ទក្រោយការថ្វាយបង្គំថ្ងៃអាទិត្យ |
| Add them | បន្ថែមពួកគេ |
| Add their name first. | សូមបន្ថែមឈ្មោះរបស់ពួកគេជាមុនសិន។ |
| Added — now log how you reached them. | បានបន្ថែម — ឥឡូវកត់ត្រារបៀបដែលអ្នកបានទាក់ទងពួកគេ។ |
| That kind of application is outside what you see. | ប្រភេទពាក្យសុំនោះនៅក្រៅអ្វីដែលអ្នកឃើញ។ |
| Send them the application | ផ្ញើពាក្យសុំទៅពួកគេ |
| When they make an account with {email}, it joins this record — everything you logged stays. | នៅពេលពួកគេបង្កើតគណនីដោយប្រើ {email} វានឹងភ្ជាប់ទៅកំណត់ត្រានេះ — អ្វីៗដែលអ្នកបានកត់ត្រានៅដដែល។ |
| Add their email below: when they make an account with it, it joins this record. | បន្ថែមអ៊ីមែលរបស់ពួកគេខាងក្រោម៖ នៅពេលពួកគេបង្កើតគណនីដោយប្រើវា វានឹងភ្ជាប់ទៅកំណត់ត្រានេះ។ |
| Edit their details | កែប្រែព័ត៌មានរបស់ពួកគេ |
| You see | អ្នកឃើញ |
| Edit this contact | កែប្រែការទំនាក់ទំនងនេះ |
| Log a contact | កត់ត្រាការទំនាក់ទំនង |
| How | តាមរបៀបណា |
| Who you talked with | អ្នកដែលអ្នកបាននិយាយជាមួយ |
| What did you talk about? How are they doing, what are they deciding? | តើអ្នកបាននិយាយអំពីអ្វី? តើពួកគេសុខសប្បាយទេ ពួកគេកំពុងសម្រេចចិត្តអ្វី? |
| Set the next step on Overview, so it shows under Follow-ups due. | កំណត់ជំហានបន្ទាប់នៅលើទិដ្ឋភាពទូទៅ ដើម្បីឱ្យវាបង្ហាញនៅក្រោមការតាមដានដែលត្រូវធ្វើ។ |
| Nothing logged yet. Each time you reach out — a call, a message, a visit — log it here. | មិនទាន់មានអ្វីត្រូវបានកត់ត្រានៅឡើយទេ។ រាល់ពេលដែលអ្នកទាក់ទង — ការហៅទូរស័ព្ទ សារ ការទៅលេង — កត់ត្រាវានៅទីនេះ។ |
| Delete this contact? | លុបការទំនាក់ទំនងនេះ? |
| Contacts | ការទំនាក់ទំនង |
| Call | ហៅទូរស័ព្ទ |
| Message | សារ |
| In person | ជួបផ្ទាល់ |
| Social media | បណ្តាញសង្គម |
| Volunteers | អ្នកស្ម័គ្រចិត្ត |
| Students Applied | សិស្សដែលបានដាក់ពាក្យ |
| Students Accepted | សិស្សដែលត្រូវបានទទួលយក |
| Local Students Contacted | សិស្សក្នុងស្រុកដែលបានទាក់ទង |
| Intl Students Contacted | សិស្សអន្តរជាតិដែលបានទាក់ទង |
| Students who sent in a DTS application this week — counted by the app from the portal. | សិស្សដែលបានផ្ញើពាក្យសុំ DTS នៅសប្តាហ៍នេះ — រាប់ដោយកម្មវិធីពី Portal។ |
| Students accepted into the school this week — counted by the app from the portal. | សិស្សដែលត្រូវបានទទួលចូលសាលានៅសប្តាហ៍នេះ — រាប់ដោយកម្មវិធីពី Portal។ |
| Khmer students reached for the first time this week — counted by the app from the contacts in the portal. | សិស្សខ្មែរដែលបានទាក់ទងជាលើកដំបូងនៅសប្តាហ៍នេះ — រាប់ដោយកម្មវិធីពីការទំនាក់ទំនងនៅក្នុង Portal។ |
| International students reached for the first time this week — counted by the app from the contacts in the portal. | សិស្សអន្តរជាតិដែលបានទាក់ទងជាលើកដំបូងនៅសប្តាហ៍នេះ — រាប់ដោយកម្មវិធីពីការទំនាក់ទំនងនៅក្នុង Portal។ |

The portal's staff side: "Add a contact" (someone the team reaches out to before they apply), the Contacts tab where each call / message / visit is logged, the Follow-ups due filter, the link to send a contact so they can apply, and Admin → Portal access's "Sees" (which applicants each person sees). Also the four new GPDTS metric names and their one-line descriptions in the KPI guide.

## 87. The GP app — Continue with Google

| English | Khmer (draft) |
|---|---|
| Google sign-in could not load — use your username and PIN, or try again later. | ការចូលដោយ Google មិនអាចផ្ទុកបានទេ — សូមប្រើឈ្មោះអ្នកប្រើ និង PIN របស់អ្នក ឬព្យាយាមម្តងទៀតពេលក្រោយ។ |
| Done — sign in with Google from now on. | រួចរាល់ — ចាប់ពីពេលនេះតទៅ សូមចូលដោយ Google។ |
| Another profile already has that Google email. | ប្រវត្តិរូបមួយផ្សេងទៀតមានអ៊ីមែល Google នោះរួចហើយ។ |
| Welcome! Make your profile — no username or PIN needed. | សូមស្វាគមន៍! បង្កើតប្រវត្តិរូបរបស់អ្នក — មិនត្រូវការឈ្មោះអ្នកប្រើ ឬ PIN ទេ។ |
| Your account is waiting on approval from a base leader. | គណនីរបស់អ្នកកំពុងរង់ចាំការអនុម័តពីអ្នកដឹកនាំមូលដ្ឋាន។ |
| Continue with Google, or log in with your username and PIN. | បន្តដោយ Google ឬចូលដោយឈ្មោះអ្នកប្រើ និង PIN របស់អ្នក។ |
| Username or email | ឈ្មោះអ្នកប្រើ ឬអ៊ីមែល |
| PIN or password | PIN ឬពាក្យសម្ងាត់ |
| Signing up with Google as {email} — no username or PIN to remember. | កំពុងចុះឈ្មោះដោយ Google ជា {email} — គ្មានឈ្មោះអ្នកប្រើ ឬ PIN ត្រូវចងចាំទេ។ |
| Sign up with Google | ចុះឈ្មោះដោយ Google |
| How you sign in | របៀបដែលអ្នកចូល |
| With Google ({email}). | ដោយ Google ({email})។ |
| With your email and password. | ដោយអ៊ីមែល និងពាក្យសម្ងាត់របស់អ្នក។ |
| With your username and PIN. | ដោយឈ្មោះអ្នកប្រើ និង PIN របស់អ្នក។ |
| Sign in with Google from now on — quicker, and nothing to remember. Use the Google account with your email. | ចាប់ពីពេលនេះ ចូលដោយ Google — លឿនជាង ហើយគ្មានអ្វីត្រូវចងចាំ។ សូមប្រើគណនី Google ដែលមានអ៊ីមែលរបស់អ្នក។ |
| Sign in with Google from now on | ចូលដោយ Google ចាប់ពីពេលនេះ |
| Enter your username and 4-digit PIN, or your email and password | បញ្ចូលឈ្មោះអ្នកប្រើ និង PIN ៤ ខ្ទង់ ឬអ៊ីមែល និងពាក្យសម្ងាត់របស់អ្នក |

The GP app sign-in and sign-up screens and Profile & settings → How you sign in: staff can sign in with Google instead of a username and PIN.

## 88. GPDTS part 2 — the school by year, outreach, the staff pipeline

| English | Khmer (draft) |
|---|---|
| The school by year | សាលាតាមឆ្នាំ |
| Add a past year | បន្ថែមឆ្នាំមុនៗ |
| Typed in for a past school. | បានវាយបញ្ចូលសម្រាប់សាលាមុនៗ។ |
| Edit these numbers | កែប្រែលេខទាំងនេះ |
| What God did | អ្វីដែលព្រះបានធ្វើ |
| Lectures {a} · Outreach {b} | មេរៀន {a} · ការចេញផ្សាយ {b} |
| Students count themselves from the portal; what God did, from Lectures and Outreach. Enrolled and potential staff are the most at once. | ចំនួនសិស្សរាប់ដោយខ្លួនឯងពី Portal ហើយអ្វីដែលព្រះបានធ្វើ ពីមេរៀន និងការចេញផ្សាយ។ ការចុះឈ្មោះ និងបុគ្គលិកដែលមានសក្តានុពល គឺជាចំនួនច្រើនបំផុតក្នុងពេលតែមួយ។ |
| The totals for a school before this app — leave a box empty if you don’t know it. | ចំនួនសរុបសម្រាប់សាលាមុនពេលមានកម្មវិធីនេះ — ទុកប្រអប់ឱ្យទទេ បើអ្នកមិនដឹង។ |
| e.g. where outreach went that year | ឧ. កន្លែងដែលការចេញផ្សាយបានទៅនៅឆ្នាំនោះ |
| Delete this year | លុបឆ្នាំនេះ |
| On staff — in the GP app | ជាបុគ្គលិក — នៅក្នុងកម្មវិធី GP |
| Staff application | ពាក្យសុំធ្វើជាបុគ្គលិក |
| Start their staff application | ចាប់ផ្តើមពាក្យសុំធ្វើជាបុគ្គលិករបស់ពួកគេ |
| What God did (after the week) | អ្វីដែលព្រះបានធ្វើ (ក្រោយសប្តាហ៍) |
| Edit the outreach | កែប្រែការចេញផ្សាយ |
| Add an outreach | បន្ថែមការចេញផ្សាយ |
| e.g. Mondulkiri, Thailand | ឧ. មណ្ឌលគិរី ប្រទេសថៃ |
| Who leads it | អ្នកដឹកនាំ |
| People on the team | ចំនួនមនុស្សក្នុងក្រុម |
| Reports — what God did | របាយការណ៍ — អ្វីដែលព្រះបានធ្វើ |
| A line about it (optional) | មួយបន្ទាត់អំពីវា (មិនចាំបាច់) |
| No reports yet. Add one for each week, or each time the team sends its numbers. | មិនទាន់មានរបាយការណ៍ទេ។ បន្ថែមមួយសម្រាប់សប្តាហ៍នីមួយៗ ឬរាល់ពេលដែលក្រុមផ្ញើលេខរបស់ខ្លួន។ |
| No outreach yet. Add each team the school sends — where, when and who leads it — and the numbers as they come in. | មិនទាន់មានការចេញផ្សាយទេ។ បន្ថែមក្រុមនីមួយៗដែលសាលាបញ្ជូនទៅ — កន្លែង ពេលវេលា និងអ្នកដឹកនាំ — ហើយលេខនៅពេលវាមកដល់។ |
| Led by {name} | ដឹកនាំដោយ {name} |
| No numbers yet | មិនទាន់មានលេខ |
| {n} reports | {n} របាយការណ៍ |
| Outreach budget | ថវិកាការចេញផ្សាយ |
| Coming soon: each outreach’s budget beside what was spent. | ឆាប់ៗនេះ៖ ថវិការបស់ការចេញផ្សាយនីមួយៗ ជាមួយអ្វីដែលបានចំណាយ។ |
| Start {name}’s staff application? Their portal sign-in will open the staff application, and HR takes it from there. | ចាប់ផ្តើមពាក្យសុំធ្វើជាបុគ្គលិករបស់ {name}? ការចូល Portal របស់ពួកគេនឹងបើកពាក្យសុំធ្វើជាបុគ្គលិក ហើយ HR នឹងបន្តពីទីនោះ។ |
| Their staff application has started 👔 | ពាក្យសុំធ្វើជាបុគ្គលិករបស់ពួកគេបានចាប់ផ្តើម 👔 |
| Nothing to move — they need to be graduated and potential staff. | គ្មានអ្វីត្រូវផ្លាស់ទីទេ — ពួកគេត្រូវតែបញ្ចប់ការសិក្សា និងជាបុគ្គលិកដែលមានសក្តានុពល។ |
| Pick a year before this one. | ជ្រើសរើសឆ្នាំមុនឆ្នាំនេះ។ |
| Delete this year’s numbers? | លុបលេខរបស់ឆ្នាំនេះ? |
| Say where the outreach is. | សូមប្រាប់ថាការចេញផ្សាយនៅឯណា។ |
| Delete this outreach and its reports? | លុបការចេញផ្សាយនេះ និងរបាយការណ៍របស់វា? |
| Welcome to the YWAM GP staff! | សូមស្វាគមន៍មកកាន់បុគ្គលិក YWAM GP! |
| Your application is done — you are in the GP app now. Open it with the same sign-in you use here. | ពាក្យសុំរបស់អ្នករួចរាល់ហើយ — ឥឡូវអ្នកនៅក្នុងកម្មវិធី GP។ បើកវាដោយការចូលដូចគ្នាដែលអ្នកប្រើនៅទីនេះ។ |
| That is a staff account — opening the GP app, where you can continue with Google. | នោះជាគណនីបុគ្គលិក — កំពុងបើកកម្មវិធី GP ដែលអ្នកអាចបន្តដោយ Google។ |
| In the GP app since {date} | នៅក្នុងកម្មវិធី GP តាំងពី {date} |
| To add them to the GP app, they need a portal account first — send them the staff application link. | ដើម្បីបន្ថែមពួកគេទៅកម្មវិធី GP ពួកគេត្រូវមានគណនី Portal ជាមុនសិន — ផ្ញើតំណពាក្យសុំធ្វើជាបុគ្គលិកទៅពួកគេ។ |
| Add to the GP app | បន្ថែមទៅកម្មវិធី GP |
| {name} signs in to the GP app the same way as here — no username or PIN. | {name} ចូលកម្មវិធី GP ដូចគ្នានឹងនៅទីនេះ — គ្មានឈ្មោះអ្នកប្រើ ឬ PIN ទេ។ |
| — they choose it in the app — | — ពួកគេជ្រើសរើសនៅក្នុងកម្មវិធី — |
| Kind of staff | ប្រភេទបុគ្គលិក |
| Add {name} to the GP app | បន្ថែម {name} ទៅកម្មវិធី GP |
| Add {name} to the GP app? Their portal sign-in will open the GP app from now on. | បន្ថែម {name} ទៅកម្មវិធី GP? ចាប់ពីពេលនេះ ការចូល Portal របស់ពួកគេនឹងបើកកម្មវិធី GP។ |
| Added — they sign in to the GP app with their email and password. | បានបន្ថែម — ពួកគេចូលកម្មវិធី GP ដោយអ៊ីមែល និងពាក្យសម្ងាត់របស់ពួកគេ។ |
| Added — they sign in to the GP app with Google. | បានបន្ថែម — ពួកគេចូលកម្មវិធី GP ដោយ Google។ |
| Only an admin can add someone to Campus Leadership. | មានតែអ្នកគ្រប់គ្រងទេដែលអាចបន្ថែមនរណាម្នាក់ទៅក្នុងការដឹកនាំបរិវេណ។ |
| They need a portal account first. | ពួកគេត្រូវមានគណនី Portal ជាមុនសិន។ |
| Accept their application first. | សូមទទួលយកពាក្យសុំរបស់ពួកគេជាមុនសិន។ |
| GPDTS on My Ministry | GPDTS នៅក្នុងកិច្ចការបម្រើរបស់ខ្ញុំ |
| A GPDTS graduate, marked potential staff. | និស្សិតបញ្ចប់ការសិក្សា GPDTS ដែលត្រូវបានសម្គាល់ថាជាបុគ្គលិកដែលមានសក្តានុពល។ |
| Their DTS record | កំណត់ត្រា DTS របស់ពួកគេ |
| Contacted (local) | បានទាក់ទង (ក្នុងស្រុក) |
| Contacted (international) | បានទាក់ទង (អន្តរជាតិ) |
| Enrolled | បានចុះឈ្មោះ |
| Heard the gospel | បានឮដំណឹងល្អ |

GPDTS on My Ministry (the school by year, past years, Outreach reports, "What God did" on lectures, moving a graduate into the staff application) and the portal (Add to the GP app, the welcome screen for someone now on staff, the button back to GPDTS).

## 89. The GP app — the step to Google

| English | Khmer (draft) |
|---|---|
| From now on, sign in with Google | ចាប់ពីពេលនេះ សូមចូលដោយ Google |
| We are moving everyone off usernames and PINs. Connect your Google account once — next time, just tap Continue with Google. | យើងកំពុងផ្លាស់ប្តូរមនុស្សគ្រប់គ្នាឱ្យឈប់ប្រើឈ្មោះអ្នកប្រើ និង PIN។ ភ្ជាប់គណនី Google របស់អ្នកម្តង — លើកក្រោយ គ្រាន់តែចុច បន្តដោយ Google។ |
| Use the Google account for {email} if you can. | សូមប្រើគណនី Google សម្រាប់ {email} បើអាច។ |
| Connect my Google account | ភ្ជាប់គណនី Google របស់ខ្ញុំ |
| Not now | មិនមែនឥឡូវនេះទេ |
| That Google account is already linked to another profile. | គណនី Google នោះបានភ្ជាប់ទៅប្រវត្តិរូបមួយផ្សេងទៀតរួចហើយ។ |
| Sign in with Google from now on — quicker, and nothing to remember. The Google account you connect becomes this profile’s. | ចាប់ពីពេលនេះ ចូលដោយ Google — លឿនជាង ហើយគ្មានអ្វីត្រូវចងចាំ។ គណនី Google ដែលអ្នកភ្ជាប់ នឹងក្លាយជារបស់ប្រវត្តិរូបនេះ។ |

The page someone signed in with a username and PIN sees first (once each time the app is opened) until they connect Google, and its Profile & settings twin.

## 90. Every new account waits for an admin

| English | Khmer (draft) |
|---|---|
| Declined | បានបដិសេធ |
| Decline {name}’s account? It will be removed. | បដិសេធគណនីរបស់ {name}? វានឹងត្រូវបានលុបចេញ។ |
| Thanks! An admin will look at your account — you can sign in once it is approved. | សូមអរគុណ! អ្នកគ្រប់គ្រងនឹងពិនិត្យគណនីរបស់អ្នក — អ្នកអាចចូលបាននៅពេលវាត្រូវបានអនុម័ត។ |
| New accounts and moves waiting for a yes | គណនីថ្មី និងការផ្លាស់ប្តូរ ដែលកំពុងរង់ចាំការយល់ព្រម |

Admin → Approvals (Approve / Decline every new sign-up) and the message after signing up.

## 91. Google is the way in

| English | Khmer (draft) |
|---|---|
| Sign in with your Google account. | ចូលដោយប្រើគណនី Google របស់អ្នក។ |
| First time with Google? Sign in once with your username and PIN to connect it | លើកដំបូងជាមួយ Google? ចូលម្តងដោយឈ្មោះអ្នកប្រើ និង PIN របស់អ្នក ដើម្បីភ្ជាប់វា |
| Sign in once with your username and PIN — then connect your Google account. | ចូលម្តងដោយឈ្មោះអ្នកប្រើ និង PIN របស់អ្នក — បន្ទាប់មកភ្ជាប់គណនី Google របស់អ្នក។ |
| Continue with Google instead | បន្តដោយ Google វិញ |
| That staff account has no portal access — opening the GP app, where you can continue with Google. | គណនីបុគ្គលិកនោះគ្មានសិទ្ធិចូល Portal ទេ — កំពុងបើកកម្មវិធី GP ដែលអ្នកអាចបន្តដោយ Google។ |

The GP app's sign-in screen once Google is on (username and PIN only to connect Google the first time), the step's Log out, and the portal's message to staff without portal access.

## 92. Finances — balances (cash on hand, the bank, reconciled)

| English | Khmer (draft) |
|---|---|
| Balances | សមតុល្យ |
| What is in hand today: the cash box and the ABA bank account. Their total shows as the liquid assets. | អ្វីដែលមាននៅក្នុងដៃថ្ងៃនេះ៖ ប្រអប់សាច់ប្រាក់ និងគណនីធនាគារ ABA។ ចំនួនសរុបរបស់វាបង្ហាញជាទ្រព្យសកម្មរាវ។ |
| Cash on hand | សាច់ប្រាក់នៅក្នុងដៃ |
| ABA bank account | គណនីធនាគារ ABA |
| Balances as of | សមតុល្យគិតត្រឹម |
| Last reconciled with the bank | ផ្ទៀងផ្ទាត់ជាមួយធនាគារចុងក្រោយ |
| Leave it empty if the books haven’t been reconciled yet. | ទុកឲ្យនៅទំនេរ ប្រសិនបើបញ្ជីមិនទាន់បានផ្ទៀងផ្ទាត់នៅឡើយ។ |
| Enter today’s cash on hand and the ABA bank balance — leadership sees their total at the top of their Finances tab. | បញ្ចូលសាច់ប្រាក់នៅក្នុងដៃ និងសមតុល្យធនាគារ ABA ថ្ងៃនេះ — ថ្នាក់ដឹកនាំឃើញចំនួនសរុបនៅខាងលើផ្ទាំងហិរញ្ញវត្ថុរបស់ពួកគេ។ |
| The Finances office hasn’t entered the balances yet. | ការិយាល័យហិរញ្ញវត្ថុមិនទាន់បានបញ្ចូលសមតុល្យនៅឡើយទេ។ |
| Enter the balances | បញ្ចូលសមតុល្យ |
| same as {date} | ដូច {date} |
| {money} since {date} | {money} ចាប់តាំងពី {date} |
| entered by {name} | បញ្ចូលដោយ {name} |
| Total liquid assets | ទ្រព្យសកម្មរាវសរុប |
| Last reconciled {date} — {n} days ago | ផ្ទៀងផ្ទាត់ចុងក្រោយ {date} — {n} ថ្ងៃមុន |
| Reconciled {date} | បានផ្ទៀងផ្ទាត់ {date} |
| Not reconciled yet | មិនទាន់បានផ្ទៀងផ្ទាត់ |
| Update balances | កែប្រែសមតុល្យ |
| Enter both the cash on hand and the bank balance. | សូមបញ្ចូលទាំងសាច់ប្រាក់នៅក្នុងដៃ និងសមតុល្យធនាគារ។ |
| Choose the day these balances are for. | សូមជ្រើសរើសថ្ងៃដែលសមតុល្យទាំងនេះសំដៅលើ។ |
| Those dates can’t be in the future. | កាលបរិច្ឆេទទាំងនោះមិនអាចជាថ្ងៃអនាគតបានទេ។ |

The card at the top of Finances (the office's Reports and Dashboard tabs, and Campus Leadership's Finances tab). "Liquid assets" is drafted as ទ្រព្យសកម្មរាវ, the accounting term; "reconciled" (the books checked against the bank statement) as ផ្ទៀងផ្ទាត់ — please check both with the Finances office's own words.

## 93. Portal — importing applications from a spreadsheet

| English | Khmer (draft) |
|---|---|
| Import applications | នាំចូលពាក្យសុំ |
| Bring in applications from a spreadsheet — the Google Form the base used before the portal. Each row becomes an application at “Applied”, dated when they sent it. | នាំចូលពាក្យសុំពីតារាង — ពី Google Form ដែលមូលដ្ឋានបានប្រើមុនមាន Portal។ ជួរនីមួយៗក្លាយជាពាក្យសុំមួយនៅដំណាក់កាល “បានដាក់ពាក្យ” ដោយមានកាលបរិច្ឆេទដែលពួកគេបានផ្ញើ។ |
| Which school | សាលាមួយណា |
| Where are they from | ពួកគេមកពីណា |
| The sheet, as a CSV file | តារាង ជាឯកសារ CSV |
| Google Sheets: File → Download → Comma-separated values (.csv). Numbers: File → Export To → CSV. | Google Sheets៖ File → Download → Comma-separated values (.csv)។ Numbers៖ File → Export To → CSV។ |
| Match the columns | ផ្គូផ្គងជួរឈរ |
| Each column of the sheet and the question it fills. A column with no question is kept on the record as a note, as it was written. | ជួរឈរនីមួយៗនៃតារាង និងសំណួរដែលវាបំពេញ។ ជួរឈរដែលគ្មានសំណួរ នឹងរក្សាទុកនៅលើកំណត់ត្រាជាកំណត់ចំណាំ ដូចដែលបានសរសេរ។ |
| (no heading) | (គ្មានចំណងជើង) |
| Leave out | មិនដាក់បញ្ចូល |
| When they applied | ពេលដែលពួកគេដាក់ពាក្យ |
| Keep as a note | រក្សាទុកជាកំណត់ចំណាំ |
| Parent or guardian — how they are related | ឪពុកម្តាយ ឬអាណាព្យាបាល — ត្រូវជាអ្វីនឹងគេ |
| {n} applications to add | ពាក្យសុំ {n} ដែលត្រូវបញ្ចូល |
| no name — left out | គ្មានឈ្មោះ — មិនដាក់បញ្ចូល |
| Row {n} | ជួរទី {n} |
| {n} answers | ចម្លើយ {n} |
| Anyone already in the portal for this school with the same email or phone is left out, and so is anything imported before. | អ្នកដែលមាននៅក្នុង Portal សម្រាប់សាលានេះរួចហើយ ដោយមានអ៉ីមែល ឬទូរស័ព្ទដូចគ្នា នឹងមិនត្រូវបានដាក់បញ្ចូលទេ ហើយអ្វីដែលបាននាំចូលពីមុនក៏ដូចគ្នាដែរ។ |
| Importing… | កំពុងនាំចូល… |
| Import {n} applications | នាំចូលពាក្យសុំ {n} |
| {n} applications added | បានបញ្ចូលពាក្យសុំ {n} |
| {n} not added | {n} មិនបានបញ្ចូល |
| already imported | បាននាំចូលរួចហើយ |
| same email or phone as {name}’s application | អ៉ីមែល ឬទូរស័ព្ទដូចពាក្យសុំរបស់ {name} |
| no name | គ្មានឈ្មោះ |
| could not add | មិនអាចបញ្ចូលបានទេ |
| They have no portal account yet. If they sign up with the same email, their account takes over the application they already sent. | ពួកគេមិនទាន់មានគណនី Portal នៅឡើយទេ។ ប្រសិនបើពួកគេចុះឈ្មោះដោយអ៉ីមែលដូចគ្នា គណនីរបស់ពួកគេនឹងទទួលយកពាក្យសុំដែលពួកគេបានផ្ញើរួចហើយ។ |
| Import another sheet | នាំចូលតារាងមួយទៀត |
| Save the sheet as a CSV file first, then pick that. | សូមរក្សាទុកតារាងជាឯកសារ CSV ជាមុនសិន រួចជ្រើសរើសវា។ |
| That file has no rows to import. | ឯកសារនោះគ្មានជួរដែលត្រូវនាំចូលទេ។ |
| Could not read that file. | មិនអាចអានឯកសារនោះបានទេ។ |
| You can’t add applications for this school. | អ្នកមិនអាចបញ្ចូលពាក្យសុំសម្រាប់សាលានេះបានទេ។ |
| That is too many rows at once — split the sheet. | ជួរច្រើនពេកក្នុងពេលតែមួយ — សូមបំបែកតារាង។ |
| Could not import — try again. | មិនអាចនាំចូលបានទេ — សូមព្យាយាមម្តងទៀត។ |
| Also in the imported sheet | មានផងដែរនៅក្នុងតារាងដែលបាននាំចូល |
| Imported from {file} on {when}. No portal account yet — if they sign up with the same email, their account takes over this application. | បាននាំចូលពី {file} នៅ {when}។ មិនទាន់មានគណនី Portal នៅឡើយ — ប្រសិនបើពួកគេចុះឈ្មោះដោយអ៉ីមែលដូចគ្នា គណនីរបស់ពួកគេនឹងទទួលយកពាក្យសុំនេះ។ |
| a spreadsheet | តារាងមួយ |

The staff side of the portal (☰ → Import applications): bringing in applications from the Google Form sheet the base used before the portal. Staff-only screen. "Import" is drafted as នាំចូល.

## 94. GPDTS → Database (schools, speaker schedule, students, events, policy, outreach teams, responsibilities, resources)

| English | Khmer (draft) |
|---|---|
| Database | មូលដ្ឋានទិន្នន័យ |
| Add a topic | បន្ថែមប្រធានបទ |
| Who is finding the speaker | អ្នកដែលកំពុងរកវាគ្មិន |
| MC | អ្នកសម្របសម្រួល (MC) |
| New school | សាលាថ្មី |
| Start with the school: its year and name, like 2027 · January DTS. Its lectures, students, events, outreach, responsibilities and resources all sit under it. | ចាប់ផ្តើមដោយសាលា៖ ឆ្នាំ និងឈ្មោះរបស់វា ដូចជា 2027 · DTS ខែមករា។ មេរៀន សិស្ស ព្រឹត្តិការណ៍ ការចុះផ្សព្វផ្សាយ ការទទួលខុសត្រូវ និងធនធានរបស់វា ទាំងអស់ស្ថិតនៅក្រោមវា។ |
| Add the school | បន្ថែមសាលា |
| e.g. January DTS | ឧ. DTS ខែមករា |
| Starts | ចាប់ផ្តើម |
| Ends | បញ្ចប់ |
| Students who applied before it starts are put in it by themselves — you can move anyone. | សិស្សដែលបានដាក់ពាក្យមុនពេលវាចាប់ផ្តើម ត្រូវបានដាក់ក្នុងវាដោយស្វ័យប្រវត្តិ — អ្នកអាចផ្លាស់ប្តូរនរណាម្នាក់បាន។ |
| Speaker schedule | កាលវិភាគវាគ្មិន |
| All ({n}) | ទាំងអស់ ({n}) |
| Speaker needed ({n}) | ត្រូវការវាគ្មិន ({n}) |
| Every topic has a speaker. | ប្រធានបទនីមួយៗមានវាគ្មិនហើយ។ |
| No topics yet. Add each week’s topic — and who is finding its speaker, if there isn’t one yet. | មិនទាន់មានប្រធានបទទេ។ បន្ថែមប្រធានបទប្រចាំសប្តាហ៍នីមួយៗ — និងអ្នកដែលកំពុងរកវាគ្មិន បើមិនទាន់មាន។ |
| Dates | កាលបរិច្ឆេទ |
| Dates to come | កាលបរិច្ឆេទនឹងមកដល់ |
| Speaker needed | ត្រូវការវាគ្មិន |
| {name} is finding one | {name} កំពុងរកម្នាក់ |
| Nobody is finding one yet | មិនទាន់មាននរណាម្នាក់កំពុងរកទេ |
| Tap a row to change it. ✅ the speaker has said yes; ⏳ not yet. | ចុចលើជួរដើម្បីកែប្រែ។ ✅ វាគ្មិនបានយល់ព្រមហើយ; ⏳ មិនទាន់។ |
| Students — {school} | សិស្ស — {school} |
| From the portal’s DTS applications. Tap a student for their details and their 1-on-1. | ពីពាក្យសុំ DTS ក្នុង Portal។ ចុចលើសិស្សម្នាក់ ដើម្បីមើលព័ត៌មានលម្អិត និងអ្នកជួបផ្ទាល់ (1-on-1) របស់ពួកគេ។ |
| No applications for this school yet. | មិនទាន់មានពាក្យសុំសម្រាប់សាលានេះទេ។ |
| Select everyone here | ជ្រើសរើសអ្នកដែលនៅទីនេះទាំងអស់ |
| 1-on-1: {name} | 1-on-1៖ {name} |
| No 1-on-1 yet | មិនទាន់មាន 1-on-1 |
| Not in a school yet ({n}) | មិនទាន់នៅក្នុងសាលាណាមួយ ({n}) |
| Put in {school} | ដាក់ក្នុង {school} |
| All students | សិស្សទាំងអស់ |
| Their 1-on-1 | អ្នក 1-on-1 របស់ពួកគេ |
| From what they wrote in the portal, unless the school changed it here. | ពីអ្វីដែលពួកគេបានសរសេរក្នុង Portal លើកលែងតែសាលាបានកែប្រែវានៅទីនេះ។ |
| Open in the portal | បើកក្នុង Portal |
| School | សាលា |
| — not in a school yet — | — មិនទាន់នៅក្នុងសាលាណាមួយ — |
| Add an event | បន្ថែមព្រឹត្តិការណ៍ |
| Important dates | កាលបរិច្ឆេទសំខាន់ៗ |
| No events coming up. Add the school’s important dates — arrival, graduation, outreach send-off. | មិនមានព្រឹត្តិការណ៍ខាងមុខទេ។ បន្ថែមកាលបរិច្ឆេទសំខាន់ៗរបស់សាលា — ការមកដល់ ការបញ្ចប់ការសិក្សា ការបញ្ជូនទៅចុះផ្សព្វផ្សាយ។ |
| Edit the event | កែព្រឹត្តិការណ៍ |
| e.g. Students arrive, Graduation | ឧ. សិស្សមកដល់ ការបញ្ចប់ការសិក្សា |
| School policy | គោលការណ៍សាលា |
| A number starts a heading (“3. Participation”); a line starting with * is a point under it. | លេខចាប់ផ្តើមចំណងជើង (“3. ការចូលរួម”); បន្ទាត់ដែលចាប់ផ្តើមដោយ * គឺជាចំណុចនៅក្រោមវា។ |
| For every DTS on this campus. | សម្រាប់ DTS ទាំងអស់នៅមូលដ្ឋាននេះ។ |
| Edit the policy | កែគោលការណ៍ |
| Add an outreach team | បន្ថែមក្រុមចុះផ្សព្វផ្សាយ |
| Outreach teams — {school} | ក្រុមចុះផ្សព្វផ្សាយ — {school} |
| No teams yet. Add each team: where the short and the long outreach go, when, who leads, which students — then its numbers week by week. | មិនទាន់មានក្រុមទេ។ បន្ថែមក្រុមនីមួយៗ៖ ការចុះផ្សព្វផ្សាយខ្លី និងវែងទៅទីណា ពេលណា នរណាដឹកនាំ សិស្សណាខ្លះ — បន្ទាប់មកលេខរបស់វាប្រចាំសប្តាហ៍។ |
| {n} students | សិស្ស {n} នាក់ |
| not set yet | មិនទាន់កំណត់ |
| Students for {year} | សិស្សសម្រាប់ឆ្នាំ {year} |
| {n} not on a team yet | {n} នាក់មិនទាន់នៅក្នុងក្រុម |
| Short | ខ្លី |
| Long | វែង |
| Not on a team yet | មិនទាន់នៅក្នុងក្រុម |
| Earlier outreach records ({n}) | កំណត់ត្រាចុះផ្សព្វផ្សាយមុនៗ ({n}) |
| {n} weeks | {n} សប្តាហ៍ |
| e.g. Mondulkiri | ឧ. មណ្ឌលគិរី |
| Leaders | អ្នកដឹកនាំ |
| Pick the leaders | ជ្រើសរើសអ្នកដឹកនាំ |
| Other leaders, not on staff (optional) | អ្នកដឹកនាំផ្សេងទៀត ដែលមិនមែនជាបុគ្គលិក (ស្រេចចិត្ត) |
| Students ({n}) | សិស្ស ({n}) |
| Pick the students | ជ្រើសរើសសិស្ស |
| on {team} | នៅក្នុង {team} |
| Same leaders and students as the short outreach | អ្នកដឹកនាំ និងសិស្សដូចការចុះផ្សព្វផ្សាយខ្លី |
| Week by week | ប្រចាំសប្តាហ៍ |
| Set the dates and these numbers count in GPDTS’s totals week by week. | កំណត់កាលបរិច្ឆេទ ហើយលេខទាំងនេះនឹងរាប់បញ្ចូលក្នុងសរុបរបស់ GPDTS ប្រចាំសប្តាហ៍។ |
| All teams | ក្រុមទាំងអស់ |
| e.g. Team Mondulkiri | ឧ. ក្រុមមណ្ឌលគិរី |
| Add a responsibility | បន្ថែមការទទួលខុសត្រូវ |
| Edit the responsibility | កែការទទួលខុសត្រូវ |
| Before school | មុនពេលសាលាចាប់ផ្តើម |
| During school | អំឡុងពេលសាលា |
| e.g. Book the speakers’ rooms | ឧ. កក់បន្ទប់សម្រាប់វាគ្មិន |
| A short description | ការពិពណ៌នាខ្លី |
| Who it’s given to | ប្រគល់ឱ្យនរណា |
| Pick the staff | ជ្រើសរើសបុគ្គលិក |
| Add a resource | បន្ថែមធនធាន |
| Nothing here yet. Add the school’s documents and links — the schedule, the curriculum, forms, a shared folder. | មិនទាន់មានអ្វីនៅទីនេះទេ។ បន្ថែមឯកសារ និងតំណភ្ជាប់របស់សាលា — កាលវិភាគ កម្មវិធីសិក្សា ទម្រង់បែបបទ ថតឯកសាររួម។ |
| Edit the resource | កែធនធាន |
| Link (optional) | តំណភ្ជាប់ (ស្រេចចិត្ត) |
| A link starts with https:// | តំណភ្ជាប់ចាប់ផ្តើមដោយ https:// |
| This school still has things in it — move or delete them first. | សាលានេះនៅតែមានអ្វីៗនៅក្នុងវា — សូមផ្លាស់ទី ឬលុបពួកវាជាមុនសិន។ |
| January DTS | DTS ខែមករា |
| Give the school a year and a name. | សូមដាក់ឆ្នាំ និងឈ្មោះឱ្យសាលា។ |
| Delete {school}? | លុប {school}? |
| {name} is their 1-on-1 | {name} គឺជាអ្នក 1-on-1 របស់ពួកគេ |
| Give the event a name and a day. | សូមដាក់ឈ្មោះ និងថ្ងៃឱ្យព្រឹត្តិការណ៍។ |
| Delete this event? | លុបព្រឹត្តិការណ៍នេះ? |
| The policy can’t be empty. | គោលការណ៍មិនអាចទទេបានទេ។ |
| Give the team a name. | សូមដាក់ឈ្មោះឱ្យក្រុម។ |
| Delete this team and its numbers? | លុបក្រុមនេះ និងលេខរបស់វា? |
| Say what the responsibility is. | សូមប្រាប់ថាការទទួលខុសត្រូវនោះជាអ្វី។ |
| Delete this responsibility? | លុបការទទួលខុសត្រូវនេះ? |
| Give it a name. | សូមដាក់ឈ្មោះឱ្យវា។ |
| Delete this resource? | លុបធនធាននេះ? |

My Ministry → GPDTS → Database. "1-on-1" is kept as written, as on the Mentorship page. The school policy itself is data the DTS team writes (English for now), not a string here.

## 95. GPDTS → Database home (the tiles)

| English | Khmer (draft) |
|---|---|
| Edit {school} | កែ {school} |
| No topics yet | មិនទាន់មានប្រធានបទ |
| {n} need a speaker | {n} ត្រូវការវាគ្មិន |
| {n} topics · every one has a speaker | ប្រធានបទ {n} · ទាំងអស់មានវាគ្មិនហើយ |
| No applications yet | មិនទាន់មានពាក្យសុំ |
| {n} here now | {n} នៅទីនេះឥឡូវនេះ |
| Next: {what} · {when} | បន្ទាប់៖ {what} · {when} |
| Nothing coming up | មិនមានអ្វីខាងមុខទេ |
| No teams yet | មិនទាន់មានក្រុម |
| {n} still to do | {n} នៅត្រូវធ្វើ |
| All done | រួចរាល់ទាំងអស់ |
| {n} saved | បានរក្សាទុក {n} |
| {n} rules | ច្បាប់ {n} |

The one line under each tile on the Database's home page, and "Edit {school}" in the school picker. Short labels: keep them short.

## 96. GPDTS → a student's 1-on-1 (GPDTS people, or a typed name)

| English | Khmer (draft) |
|---|---|
| Nobody is on GPDTS in the app yet — type a name below. | មិនទាន់មាននរណាម្នាក់នៅ GPDTS ក្នុងកម្មវិធីនៅឡើយទេ — សូមវាយឈ្មោះខាងក្រោម។ |
| Someone else? Type their name | អ្នកផ្សេង? វាយឈ្មោះរបស់ពួកគេ |
| Type their name first. | សូមវាយឈ្មោះរបស់ពួកគេជាមុនសិន។ |

On a student's profile in GPDTS → Database → Students: GPDTS's own people as chips, and a box to type anyone else's name.

## 97. GPDTS → Lecture fees, and the Finances dashboard's GPDTS card

| English | Khmer (draft) |
|---|---|
| Lecture fees | ថ្លៃវគ្គមេរៀន |
| Nobody accepted yet | មិនទាន់មាននរណាត្រូវបានទទួលយកនៅឡើយទេ |
| {money} · {n} accepted | {money} · ទទួលយក {n} នាក់ |
| {n} country not known | {n} នាក់មិនដឹងប្រទេស |
| Lecture phase — {school} | វគ្គមេរៀន — {school} |
| {n} students accepted | សិស្ស {n} នាក់ត្រូវបានទទួលយក |
| Category | ប្រភេទ |
| Price each | តម្លៃម្នាក់ |
| Country not known | មិនដឹងប្រទេស |
| {n} more have applied and are waiting. If they are all accepted: {money}. | {n} នាក់ទៀតបានដាក់ពាក្យ ហើយកំពុងរង់ចាំ។ ប្រសិនបើពួកគេទាំងអស់ត្រូវបានទទួលយក៖ {money}។ |
| Counted from the portal: every student accepted for this school — accepted, getting ready, here or graduated — at the price for the country they are from (A, B or C). It changes by itself as students are accepted. The Finances office sees the same on its dashboard. | រាប់ពី Portal៖ សិស្សគ្រប់រូបដែលត្រូវបានទទួលចូលសាលានេះ — បានទទួលយក កំពុងរៀបចំ នៅទីនេះ ឬបានបញ្ចប់ការសិក្សា — តាមតម្លៃសម្រាប់ប្រទេសដែលពួកគេមកពី (A B ឬ C)។ វាប្តូរដោយខ្លួនឯង នៅពេលសិស្សត្រូវបានទទួលយក។ ការិយាល័យហិរញ្ញវត្ថុឃើញដូចគ្នានៅលើផ្ទាំងគ្រប់គ្រងរបស់ខ្លួន។ |
| These students’ country isn’t on the A/B/C list, so their fee isn’t counted yet. Fix the country on their record in the portal. | ប្រទេសរបស់សិស្សទាំងនេះមិនមាននៅក្នុងបញ្ជី A/B/C ទេ ដូច្នេះថ្លៃរបស់ពួកគេមិនទាន់ត្រូវបានរាប់នៅឡើយ។ សូមកែប្រទេសនៅលើកំណត់ត្រារបស់ពួកគេនៅក្នុង Portal។ |
| No country given | មិនបានផ្តល់ប្រទេស |
| Who is counted | អ្នកដែលត្រូវបានរាប់ |
| Who is counted ({n}) | អ្នកដែលត្រូវបានរាប់ ({n}) |
| GPDTS lecture phase | វគ្គមេរៀន GPDTS |
| From the portal: the students accepted for each school, at the price for the country they are from — A {a}, B {b}, C {c}. | ពី Portal៖ សិស្សដែលត្រូវបានទទួលចូលសាលានីមួយៗ តាមតម្លៃសម្រាប់ប្រទេសដែលពួកគេមកពី — A {a}, B {b}, C {c}។ |
| No school set up yet. The DTS team adds it on GPDTS → Database. | មិនទាន់មានសាលាត្រូវបានរៀបចំនៅឡើយទេ។ ក្រុម DTS បន្ថែមវានៅលើ GPDTS → មូលដ្ឋានទិន្នន័យ។ |

GPDTS → Database → 💰 Lecture fees: the lecture phase's total from the students accepted for the school, by their country's category (A, B, C), with the price for each. The same total is on the Finances office's dashboard and Campus Leadership's Finances tab. "Category" is the A/B/C fee category, not a kind of ministry.

## 98. GPDTS → Finances (lecture and outreach money, one school at a time)

| English | Khmer (draft) |
|---|---|
| General DTS pool | មូលនិធិរួមរបស់ DTS |
| A student no longer listed | សិស្សម្នាក់ដែលលែងមាននៅក្នុងបញ្ជី |
| Finances — {school} | ហិរញ្ញវត្ថុ — {school} |
| Lecture phase | វគ្គមេរៀន |
| Budget | ថវិកា |
| the fees of the students accepted | ថ្លៃរបស់សិស្សដែលត្រូវបានទទួលយក |
| Received | បានទទួល |
| Spent | បានចំណាយ |
| Left in the budget | នៅសល់ក្នុងថវិកា |
| {n} receipts not given to the office yet | វិក្កយបត្រ {n} មិនទាន់បានប្រគល់ឱ្យការិយាល័យនៅឡើយ |
| Open Finances | បើកហិរញ្ញវត្ថុ |
| Start with the school on the Database tab: its year and name, like 2027 · January DTS. Its money is kept under it. | ចាប់ផ្តើមជាមួយសាលានៅលើផ្ទាំងមូលដ្ឋានទិន្នន័យ៖ ឆ្នាំ និងឈ្មោះរបស់វា ដូចជា 2027 · January DTS។ ប្រាក់របស់វាត្រូវបានរក្សាទុកនៅក្រោមវា។ |
| {money} in hand | {money} នៅក្នុងដៃ |
| For students | សម្រាប់សិស្ស |
| {a} of {b} | {a} ក្នុងចំណោម {b} |
| Where the money came from | ប្រាក់មកពីណា |
| Nothing in yet. | មិនទាន់មានអ្វីចូលនៅឡើយទេ។ |
| {n} students have money in for outreach. | សិស្ស {n} នាក់មានប្រាក់ចូលសម្រាប់ការចេញផ្សាយ។ |
| Nothing in for a student yet. | មិនទាន់មានអ្វីចូលសម្រាប់សិស្សណាម្នាក់នៅឡើយទេ។ |
| See every student | មើលសិស្សទាំងអស់ |
| The lecture budget | ថវិកាវគ្គមេរៀន |
| Collected | បានប្រមូល |
| In hand (received less spent) | នៅក្នុងដៃ (បានទទួល ដកបានចំណាយ) |
| The budget is the lecture fees of the students accepted for this school, at their country’s price. | ថវិកាគឺជាថ្លៃវគ្គមេរៀនរបស់សិស្សដែលត្រូវបានទទួលចូលសាលានេះ តាមតម្លៃសម្រាប់ប្រទេសរបស់ពួកគេ។ |
| Where it went | ប្រាក់បានទៅណា |
| {a} of {b} have a receipt · {c} given to the office | {a} ក្នុងចំណោម {b} មានវិក្កយបត្រ · {c} បានប្រគល់ឱ្យការិយាល័យ |
| Nothing spent yet. | មិនទាន់មានការចំណាយនៅឡើយទេ។ |
| Paid in full | បានបង់គ្រប់ |
| of {n} | ក្នុងចំណោម {n} |
| Still owe | នៅជំពាក់ |
| No student accepted for this school yet. | មិនទាន់មានសិស្សត្រូវបានទទួលចូលសាលានេះនៅឡើយទេ។ |
| Edit the income | កែប្រែប្រាក់ចំណូល |
| Add income | បន្ថែមប្រាក់ចំណូល |
| Came in through | ចូលតាមរយៈ |
| Who it is for | សម្រាប់នរណា |
| Given for one student, it lowers what they still owe for the lecture phase. | បើផ្តល់សម្រាប់សិស្សម្នាក់ វាកាត់បន្ថយអ្វីដែលពួកគេនៅជំពាក់សម្រាប់វគ្គមេរៀន។ |
| Given for one student, it shows against them under Students. | បើផ្តល់សម្រាប់សិស្សម្នាក់ វាបង្ហាញនៅលើពួកគេនៅក្រោមសិស្ស។ |
| Note (optional) | កំណត់ចំណាំ (មិនចាំបាច់) |
| e.g. from their home church | ឧ. ពីព្រះវិហាររបស់ពួកគេ |
| Income | ប្រាក់ចំណូល |
| Nothing in yet. Add each gift as it comes in — the day, how it came, who it is for and how much. | មិនទាន់មានអ្វីចូលនៅឡើយទេ។ បន្ថែមអំណោយនីមួយៗនៅពេលវាចូលមក — ថ្ងៃ របៀបដែលវាចូលមក សម្រាប់នរណា និងចំនួនប៉ុន្មាន។ |
| Edit the expense | កែប្រែការចំណាយ |
| Add an expense | បន្ថែមការចំណាយ |
| What it was for | សម្រាប់អ្វី |
| e.g. Honorarium for the week 3 speaker | ឧ. ប្រាក់ឧបត្ថម្ភសម្រាប់អ្នកនិយាយសប្តាហ៍ទី 3 |
| Who made it | អ្នកដែលបានចំណាយ |
| Has receipt already | មានវិក្កយបត្ររួចហើយ |
| Nothing spent yet. Add each expense — the day, what kind, what it was for, who made it and how much. | មិនទាន់មានការចំណាយនៅឡើយទេ។ បន្ថែមការចំណាយនីមួយៗ — ថ្ងៃ ប្រភេទ សម្រាប់អ្វី អ្នកដែលបានចំណាយ និងចំនួនប៉ុន្មាន។ |
| {n} with no receipt | {n} គ្មានវិក្កយបត្រ |
| Amount | ចំនួនទឹកប្រាក់ |
| Has receipt | មានវិក្កយបត្រ |
| Receipt given to the office | វិក្កយបត្របានប្រគល់ឱ្យការិយាល័យ |
| Download (CSV) | ទាញយក (CSV) |
| Each student’s lecture fee | ថ្លៃវគ្គមេរៀនរបស់សិស្សម្នាក់ៗ |
| What came in for each student | ប្រាក់ដែលចូលសម្រាប់សិស្សម្នាក់ៗ |
| General DTS pool: {money} | មូលនិធិរួមរបស់ DTS៖ {money} |
| The fee is the lecture price for their country (A, B or C). What came in for them comes off it. | ថ្លៃគឺជាតម្លៃវគ្គមេរៀនសម្រាប់ប្រទេសរបស់ពួកគេ (A B ឬ C)។ ប្រាក់ដែលចូលសម្រាប់ពួកគេត្រូវបានដកចេញពីវា។ |
| Fee | ថ្លៃ |
| Paid | បានបង់ |
| Still owes | នៅជំពាក់ |
| given to the school, not to one student. | ផ្តល់ឱ្យសាលា មិនមែនឱ្យសិស្សម្នាក់ទេ។ |
| Put in the amount in US$. | សូមបញ្ចូលចំនួនទឹកប្រាក់ជាដុល្លារអាមេរិក។ |
| Say how it came in: cash, ABA or Subsplash. | សូមប្រាប់ថាវាចូលមកតាមរបៀបណា៖ សាច់ប្រាក់ ABA ឬ Subsplash។ |
| Pick a category. | សូមជ្រើសរើសប្រភេទមួយ។ |
| Write what it was for. | សូមសរសេរថាវាសម្រាប់អ្វី។ |
| Delete this entry? | លុបធាតុនេះ? |
| Lecture: received | វគ្គមេរៀន៖ បានទទួល |
| Lecture: spent | វគ្គមេរៀន៖ បានចំណាយ |
| Left in the lecture budget | នៅសល់ក្នុងថវិកាវគ្គមេរៀន |
| Outreach: received | ការចេញផ្សាយ៖ បានទទួល |
| Cash | សាច់ប្រាក់ |
| Honorarium | ប្រាក់ឧបត្ថម្ភ |
| Supplies | សម្ភារៈ |
| Coffee | កាហ្វេ |
| Food / snacks | អាហារ / អាហារសម្រន់ |
| Transport | ការធ្វើដំណើរ |

GPDTS → Finances: income (cash, ABA, Subsplash — the last two are names, left as they are), for a student or the general DTS pool; the lecture phase's expenses with their category, memo, who made it and the two receipt ticks; each student's fee, what was paid and what they still owe; the Overview; and the short summary at the bottom of the Dashboard and on the Finances office's dashboard. “Honorarium” is the gift paid to a visiting speaker.

## 99. GPDTS (accepted students, responsibilities that fold open, the long outreach's locations) and the portal (Cancelled / Rejected, editing a name)

| English | Khmer (draft) |
|---|---|
| {n} accepted | ទទួលយក {n} នាក់ |
| wk {n} | សប្តាហ៍ទី {n} |
| wk {a}–{b} | សប្តាហ៍ទី {a}–{b} |
| {a} of {b} weeks placed | បានដាក់ {a} ក្នុងចំណោម {b} សប្តាហ៍ |
| Weeks {a}–{b} | សប្តាហ៍ទី {a}–{b} |
| e.g. Kampot | ឧ. កំពត |
| wks | សប្តាហ៍ |
| more weeks than the outreach has | ច្រើនសប្តាហ៍ជាងការចេញផ្សាយមាន |
| Moving around? Add each place and how many weeks there — e.g. 2 weeks in each of 4 places. | ផ្លាស់ទីទៅកន្លែងផ្សេងៗ? បន្ថែមកន្លែងនីមួយៗ និងចំនួនសប្តាហ៍នៅទីនោះ — ឧ. 2 សប្តាហ៍នៅកន្លែងនីមួយៗក្នុងចំណោម 4 កន្លែង។ |
| Add a location | បន្ថែមទីតាំង |
| {a} of {b} done | រួចរាល់ {a} ក្នុងចំណោម {b} |
| No description yet. | មិនទាន់មានការពិពណ៌នានៅឡើយទេ។ |
| Still to do | នៅត្រូវធ្វើ |
| Write it as you would say it. Start a line with - for a list. | សរសេរវាដូចដែលអ្នកនិយាយ។ ចាប់ផ្តើមបន្ទាត់ដោយ - សម្រាប់បញ្ជី។ |
| Leader’s name | ឈ្មោះអ្នកដឹកនាំ |
| Edit the name | កែប្រែឈ្មោះ |
| Closes it — to the archive | បិទវា — ទៅបណ្ណសារ |
| {what} on {date} — in the archive. Reopen it below to bring it back. | {what} នៅថ្ងៃ {date} — នៅក្នុងបណ្ណសារ។ បើកវាឡើងវិញខាងក្រោម ដើម្បីនាំវាត្រឡប់មកវិញ។ |
| Write the name first. | សូមសរសេរឈ្មោះជាមុនសិន។ |
| Only a portal admin can change the name. | មានតែអ្នកគ្រប់គ្រង Portal ទេដែលអាចប្តូរឈ្មោះបាន។ |
| Mark {name} as {what}? Their application goes to the archive — you can reopen it later. | សម្គាល់ {name} ថា {what}? ពាក្យសុំរបស់ពួកគេនឹងទៅបណ្ណសារ — អ្នកអាចបើកវាឡើងវិញពេលក្រោយ។ |
| {what} — moved to the archive | {what} — បានផ្លាស់ទៅបណ្ណសារ |
| Rejected | បានបដិសេធ |

GPDTS → Database: the Students tile counts only those accepted; each responsibility folds open on its description; a team's long outreach can be split into locations, each so many weeks ("wk" is short for week, on the team card). Portal → a record: Cancelled and Rejected at the end of the stage list close the application into the archive; a portal admin can change the name ("Leader’s name" for a team).

## 100. GPDTS → Students: how to graduate

| English | Khmer (draft) |
|---|---|
| To graduate students, they need to be here first: mark each one Arrived in the portal ({n} accepted, not marked arrived yet). Then tick them here and tap Graduated. | ដើម្បីឱ្យសិស្សបញ្ចប់ការសិក្សា ពួកគេត្រូវតែនៅទីនេះជាមុនសិន៖ សម្គាល់ម្នាក់ៗថាបានមកដល់នៅក្នុង Portal (ទទួលយក {n} នាក់ មិនទាន់សម្គាល់ថាបានមកដល់)។ បន្ទាប់មកគូសធីកពួកគេនៅទីនេះ ហើយចុចបានបញ្ចប់ការសិក្សា។ |
| To graduate students, they need to be here first: mark each one Arrived in the portal. Then tick them here and tap Graduated. | ដើម្បីឱ្យសិស្សបញ្ចប់ការសិក្សា ពួកគេត្រូវតែនៅទីនេះជាមុនសិន៖ សម្គាល់ម្នាក់ៗថាបានមកដល់នៅក្នុង Portal។ បន្ទាប់មកគូសធីកពួកគេនៅទីនេះ ហើយចុចបានបញ្ចប់ការសិក្សា។ |

Shown on GPDTS → Database → Students when nobody is marked Arrived yet: graduating is only for students who are here.

## 101. Signing in with Google when it doesn't go smoothly

| English | Khmer (draft) |
|---|---|
| You opened this inside {app}. Google doesn’t allow signing in from inside other apps. | អ្នកបានបើកនេះនៅក្នុង {app}។ Google មិនអនុញ្ញាតឱ្យចូលពីក្នុងកម្មវិធីផ្សេងទេ។ |
| Open it in Chrome to sign in: | បើកវានៅក្នុង Chrome ដើម្បីចូល៖ |
| Open it in Safari to sign in: tap ⋯ or the share button, then “Open in Safari”. Or copy the link and paste it into Safari. | បើកវានៅក្នុង Safari ដើម្បីចូល៖ ចុច ⋯ ឬប៊ូតុងចែករំលែក រួចជ្រើស “Open in Safari”។ ឬចម្លងតំណ ហើយបិទភ្ជាប់វាក្នុង Safari។ |
| Open in Chrome | បើកក្នុង Chrome |
| Copy the link | ចម្លងតំណ |
| Your phone stopped the Google window from opening. | ទូរស័ព្ទរបស់អ្នកបានរារាំងមិនឱ្យផ្ទាំង Google បើក។ |
| Google didn’t open, or didn’t come back? | Google មិនបានបើក ឬមិនបានត្រឡប់មកវិញ? |
| Tap Continue with Google again and wait a moment — the Google window can take a few seconds. | ចុច បន្តដោយ Google ម្តងទៀត ហើយរង់ចាំបន្តិច — ផ្ទាំង Google អាចចំណាយពេលពីរបីវិនាទី។ |
| If your phone blocks pop-ups, allow them for this page and try again. | ប្រសិនបើទូរស័ព្ទរបស់អ្នករារាំងផ្ទាំងលោតឡើង សូមអនុញ្ញាតវាសម្រាប់ទំព័រនេះ ហើយព្យាយាមម្តងទៀត។ |
| On an iPhone app from the Home Screen, Google sometimes can’t open. Open the page in Safari instead and sign in there. | នៅលើកម្មវិធី iPhone ពីអេក្រង់ដើម ជួនកាល Google មិនអាចបើកបានទេ។ សូមបើកទំព័រនៅក្នុង Safari ជំនួសវិញ ហើយចូលនៅទីនោះ។ |
| Use the Google account you use for YWAM GP — the email on your profile. | សូមប្រើគណនី Google ដែលអ្នកប្រើសម្រាប់ YWAM GP — អ៊ីមែលនៅលើប្រវត្តិរូបរបស់អ្នក។ |
| Try another way | សាកល្បងវិធីផ្សេង |
| Use my username and PIN | ប្រើឈ្មោះអ្នកប្រើ និង PIN របស់ខ្ញុំ |
| Continue for now — connect Google later | បន្តសិន — ភ្ជាប់ Google ពេលក្រោយ |
| Link copied — paste it into your browser | បានចម្លងតំណ — បិទភ្ជាប់វាក្នុងកម្មវិធីរុករករបស់អ្នក |
| Copy this link | ចម្លងតំណនេះ |
| This profile isn’t active any more — ask an admin. | ប្រវត្តិរូបនេះលែងសកម្មហើយ — សូមសួរអ្នកគ្រប់គ្រង។ |
| Google didn’t confirm the sign-in — try again. | Google មិនបានបញ្ជាក់ការចូលទេ — សូមព្យាយាមម្តងទៀត។ |
| No profile uses {email} yet. | មិនទាន់មានប្រវត្តិរូបណាប្រើ {email} នៅឡើយទេ។ |
| that Google account | គណនី Google នោះ |
| Do you already have a profile in the app? | តើអ្នកមានប្រវត្តិរូបនៅក្នុងកម្មវិធីរួចហើយឬនៅ? |
| Yes — connect this Google account to my profile | បាទ/ចាស — ភ្ជាប់គណនី Google នេះទៅប្រវត្តិរូបរបស់ខ្ញុំ |
| Use a different Google account | ប្រើគណនី Google ផ្សេង |
| I’m new — create my profile | ខ្ញុំជាអ្នកថ្មី — បង្កើតប្រវត្តិរូបរបស់ខ្ញុំ |
| Forgot your username or PIN? Ask an admin to reset your PIN — or to put {email} on your profile, and Continue with Google works straight away. | ភ្លេចឈ្មោះអ្នកប្រើ ឬ PIN? សូមសួរអ្នកគ្រប់គ្រងឱ្យកំណត់ PIN របស់អ្នកឡើងវិញ — ឬឱ្យដាក់ {email} នៅលើប្រវត្តិរូបរបស់អ្នក ហើយ បន្តដោយ Google នឹងដំណើរការភ្លាម។ |
| Sign in once with your username and PIN — {email} is then connected to your profile, and next time Continue with Google is all you need. | ចូលម្តងដោយឈ្មោះអ្នកប្រើ និង PIN របស់អ្នក — បន្ទាប់មក {email} នឹងត្រូវបានភ្ជាប់ទៅប្រវត្តិរូបរបស់អ្នក ហើយលើកក្រោយ គ្រាន់តែចុច បន្តដោយ Google។ |
| {email} is connected — next time just tap Continue with Google. | {email} ត្រូវបានភ្ជាប់ហើយ — លើកក្រោយ គ្រាន់តែចុច បន្តដោយ Google។ |
| Signed in — now connect your Google account. | បានចូលហើយ — ឥឡូវភ្ជាប់គណនី Google របស់អ្នក។ |
| another app | កម្មវិធីផ្សេង |
| Facebook or Messenger | Facebook ឬ Messenger |

The GP app's sign-in screen and the "connect your Google account" step: the help box when Google's window doesn't open (or the page was opened inside Messenger, Facebook or another app), and the choice when no profile has the Google account someone picked. "Continue with Google" is the button's own words (បន្តដោយ Google), kept the same everywhere. "Open in Safari" stays in English: it is what the iPhone menu says.

## 102. Admin → Accounts: who isn't on Google yet

| English | Khmer (draft) |
|---|---|
| Not on Google yet | មិនទាន់ប្រើ Google |
| PIN only | PIN តែប៉ុណ្ណោះ |
| These people still sign in with their username and PIN. Next time they open the app, it asks them to connect their Google account. | មនុស្សទាំងនេះនៅតែចូលដោយឈ្មោះអ្នកប្រើ និង PIN។ លើកក្រោយដែលពួកគេបើកកម្មវិធី វានឹងសុំឱ្យពួកគេភ្ជាប់គណនី Google របស់ពួកគេ។ |

Admin → Accounts, a chip beside "Everyone" listing the active accounts with no Google account connected; "PIN only" is a short tag on each such row.

## 103. GP Tasks as an app of its own (tasks.html)

| English | Khmer (draft) |
|---|---|
| Open the YWAM GP app | បើកកម្មវិធី YWAM GP |
| Your tasks and the campus calendar. Sign in with your YWAM GP account — the same one as the main app. | កិច្ចការរបស់អ្នក និងប្រតិទិនរបស់មូលដ្ឋាន។ សូមចូលដោយគណនី YWAM GP របស់អ្នក — គណនីដូចគ្នានឹងកម្មវិធីធំ។ |
| Put GP Tasks on your Home Screen | ដាក់ ភារកិច្ច GP នៅលើអេក្រង់ដើមរបស់អ្នក |
| It opens straight to your tasks and the calendar, like an app. | វាបើកត្រង់ទៅកិច្ចការ និងប្រតិទិនរបស់អ្នក ដូចកម្មវិធីមួយ។ |
| Add to Home Screen | បន្ថែមទៅអេក្រង់ដើម |
| In Safari, tap the Share button, then “Add to Home Screen”. | នៅក្នុង Safari ចុចប៊ូតុង Share រួចចុច «Add to Home Screen»។ |
| In your browser’s menu (⋮), tap “Install app” or “Add to Home screen”. | នៅក្នុងម៉ឺនុយរបស់កម្មវិធីរុករក (⋮) ចុច «Install app» ឬ «Add to Home screen»។ |
| GP Tasks on your Home Screen, as an app of its own | ភារកិច្ច GP នៅលើអេក្រង់ដើម ជាកម្មវិធីដាច់ដោយឡែក |
| GP Tasks, an app of its own | ភារកិច្ច GP ជាកម្មវិធីដាច់ដោយឡែក |
| Your tasks and the calendar, one tap from your Home Screen. They are the same tasks as here: whatever you add or tick in one shows in the other. | កិច្ចការ និងប្រតិទិនរបស់អ្នក ចុចតែម្តងពីអេក្រង់ដើម។ វាជាកិច្ចការដូចគ្នានឹងនៅទីនេះ៖ អ្វីដែលអ្នកបន្ថែម ឬគូសធីកនៅកន្លែងមួយ នឹងបង្ហាញនៅកន្លែងមួយទៀត។ |
| Open this link in Safari: | បើកតំណនេះនៅក្នុង Safari៖ |
| Open this link in Chrome: | បើកតំណនេះនៅក្នុង Chrome៖ |
| Tap the Share button, then “Add to Home Screen”. | ចុចប៊ូតុង Share រួចចុច «Add to Home Screen»។ |
| In the menu (⋮), tap “Install app” or “Add to Home screen”. | នៅក្នុងម៉ឺនុយ (⋮) ចុច «Install app» ឬ «Add to Home screen»។ |
| Open GP Tasks and sign in with Google, as you do here. | បើក ភារកិច្ច GP ហើយចូលដោយ Google ដូចអ្នកធ្វើនៅទីនេះ។ |
| Open GP Tasks | បើក ភារកិច្ច GP |

GP Tasks installs on the Home Screen as its own app: the sign-in line, the ☰ item back to the main app, the card that says how to add it to the Home Screen, and the sheet in the main app that explains it. "GP Tasks" is ភារកិច្ច GP as elsewhere. The iPhone and Android menu words ("Add to Home Screen", "Install app", Share) stay in English, as the phone shows them.

## 104. GPDTS → Finances → Budget (the lecture budget, line by line)

| English | Khmer (draft) |
|---|---|
| Plan the budget line by line | រៀបចំថវិកាតាមបន្ទាត់នីមួយៗ |
| Against the plan | ធៀបនឹងផែនការ |
| Spent of the planned spending | ចំណាយរួច ធៀបនឹងការចំណាយតាមផែនការ |
| Open the budget | បើកថវិកា |
| A budget for {school} | ថវិកាសម្រាប់ {school} |
| Plan the lecture phase line by line — materials, hospitality, honorariums and the rest — then pick the line each expense was for, to see what is left on each one. | រៀបចំផែនការដំណាក់កាលបង្រៀនតាមបន្ទាត់នីមួយៗ — សម្ភារៈ ការទទួលភ្ញៀវ ប្រាក់ឧបត្ថម្ភ និងផ្សេងៗទៀត — បន្ទាប់មកជ្រើសបន្ទាត់សម្រាប់ការចំណាយនីមួយៗ ដើម្បីឃើញថានៅសល់ប៉ុន្មានលើបន្ទាត់នីមួយៗ។ |
| Start from last year’s DTS budget | ចាប់ផ្ដើមពីថវិកា DTS ឆ្នាំមុន |
| Copy the budget of {school} | ចម្លងថវិការបស់ {school} |
| Start with an empty budget | ចាប់ផ្ដើមដោយថវិកាទទេ |
| Budget — {school} | ថវិកា — {school} |
| Planned spending | ការចំណាយតាមផែនការ |
| Left of the plan | នៅសល់ពីផែនការ |
| The school hasn’t started yet. | សាលាមិនទាន់ចាប់ផ្ដើមនៅឡើយទេ។ |
| {time}% of the school is done and {money}% of the budget is spent. | សាលាបានដើរ {time}% ហើយ ថវិកាបានចំណាយ {money}%។ |
| Spending is ahead of the school — look at the groups below. | ការចំណាយលឿនជាងដំណើរសាលា — សូមមើលក្រុមខាងក្រោម។ |
| The plan | ផែនការ |
| Fees of the students accepted | ថ្លៃសិក្សារបស់សិស្សដែលបានទទួលយក |
| Planned balance | សមតុល្យតាមផែនការ |
| Planned for {s} students and {n} staff. | គ្រោងសម្រាប់សិស្ស {s} នាក់ និងបុគ្គលិក {n} នាក់។ |
| People and other income | ចំនួនមនុស្ស និងចំណូលផ្សេងទៀត |
| {n} expenses not on a budget line · {money} | ការចំណាយ {n} មិនទាន់នៅលើបន្ទាត់ថវិកា · {money} |
| Pick the line each one was for, so it counts against it. | សូមជ្រើសបន្ទាត់សម្រាប់ការចំណាយនីមួយៗ ដើម្បីឱ្យវារាប់ចូលបន្ទាត់នោះ។ |
| Budget line | បន្ទាត់ថវិកា |
| Pick a line… | ជ្រើសបន្ទាត់… |
| over by {money} | លើស {money} |
| Line | បន្ទាត់ |
| Planned | តាមផែនការ |
| No lines yet. | មិនទាន់មានបន្ទាត់នៅឡើយទេ។ |
| Add a line | បន្ថែមបន្ទាត់ |
| Remove this budget | លុបថវិកានេះ |
| {each} × {n} students | {each} × សិស្ស {n} នាក់ |
| {each} × {n} students and staff | {each} × សិស្ស និងបុគ្គលិក {n} នាក់ |
| e.g. Lecture snacks | ឧ. អាហារសម្រន់ពេលបង្រៀន |
| Amount each (US$) | ចំនួនទឹកប្រាក់ម្នាក់ៗ (US$) |
| Account code (optional) | លេខកូដគណនី (មិនបាច់ក៏បាន) |
| How many | ចំនួនប៉ុន្មាន |
| Students planned for | ចំនួនសិស្សតាមផែនការ |
| Other income (beyond the students’ fees) | ចំណូលផ្សេងទៀត (ក្រៅពីថ្លៃសិក្សារបស់សិស្ស) |
| Not on a line | មិននៅលើបន្ទាត់ |
| Budget started | បានចាប់ផ្ដើមថវិកា |
| Give the line a name. | សូមដាក់ឈ្មោះឱ្យបន្ទាត់។ |
| Put in the amount each, in US$. | សូមបញ្ចូលចំនួនទឹកប្រាក់ម្នាក់ៗ ជា US$។ |
| Delete this line? Its {n} expenses will show as not on a line. | លុបបន្ទាត់នេះឬ? ការចំណាយ {n} របស់វានឹងបង្ហាញថាមិននៅលើបន្ទាត់។ |
| Delete this line? | លុបបន្ទាត់នេះឬ? |
| Remove this school’s budget? The expenses stay. | លុបថវិការបស់សាលានេះឬ? ការចំណាយនៅដដែល។ |
| Subtotal | សរុបរង |
| Materials of training | សម្ភារៈបណ្ដុះបណ្ដាល |
| Student hospitality | ការទទួលភ្ញៀវសម្រាប់សិស្ស |
| Speaker hospitality | ការទទួលភ្ញៀវសម្រាប់អ្នកបង្រៀន |
| Staff hospitality | ការទទួលភ្ញៀវសម្រាប់បុគ្គលិក |
| Honorariums | ប្រាក់ឧបត្ថម្ភ |
| Each student | សិស្សម្នាក់ៗ |
| Each student and staff | សិស្ស និងបុគ្គលិកម្នាក់ៗ |
| A number | ចំនួនមួយ |
| Lecture: planned spending | ដំណាក់កាលបង្រៀន៖ ការចំណាយតាមផែនការ |
| Left of the planned spending | នៅសល់ពីការចំណាយតាមផែនការ |
| Base fees for housing and food (paid on to the base) | ថ្លៃមូលដ្ឋានសម្រាប់ស្នាក់នៅ និងអាហារ (បង់បន្តទៅមូលដ្ឋាន) |
| The base fee each student pays for housing and food for the 3 months, by their fee category, passed on to the base. It comes in with the students, so in the plan it balances out. | ថ្លៃមូលដ្ឋានដែលសិស្សម្នាក់ៗបង់សម្រាប់ការស្នាក់នៅ និងអាហារ រយៈពេល 3 ខែ តាមប្រភេទថ្លៃរបស់ពួកគេ ហើយបង់បន្តទៅមូលដ្ឋាន។ វាចូលមកជាមួយសិស្ស ដូច្នេះក្នុងផែនការ វាស្មើគ្នា។ |
| {n} accepted students have no category yet, so their base fee isn’t counted. | សិស្សដែលបានទទួលយក {n} នាក់ មិនទាន់មានប្រភេទនៅឡើយ ដូច្នេះថ្លៃមូលដ្ឋានរបស់ពួកគេមិនត្រូវបានរាប់ទេ។ |
| Add last year’s lines | បន្ថែមបន្ទាត់ពីឆ្នាំមុន |
| Housing / base fee | ការស្នាក់នៅ / ថ្លៃមូលដ្ឋាន |
| Housing & food | ការស្នាក់នៅ និងអាហារ |
| {each} × {n} accepted from Country {c} | {each} × {n} នាក់ដែលបានទទួលយកពីប្រទេស {c} |
| Each Country A student | សិស្សម្នាក់ៗពីប្រទេស A |
| Each Country B student | សិស្សម្នាក់ៗពីប្រទេស B |
| Each Country C student | សិស្សម្នាក់ៗពីប្រទេស C |
| Accepted for this school — counted from the portal | បានទទួលយកសម្រាប់សាលានេះ — រាប់ពីវិបផតថល |
GPDTS → Finances → Lecture phase → 📋 Budget: the plan by group (materials, hospitality, honorariums, housing & food — the base fee by fee category A/B/C, passed on to the base — other), planned · spent · left on each line, and the "Budget line" picker on an expense. "Line" means a row of the budget.

## 105. GPDTS: a search box over long lists

| English | Khmer (draft) |
|---|---|
| Search {n}… | ស្វែងរកក្នុង {n}… |
| Search the list | ស្វែងរកក្នុងបញ្ជី |
| Nothing matches. | រកមិនឃើញទេ។ |
| {n} more — keep typing | {n} ទៀត — វាយបន្តទៀត |

A 🔎 box over every long drop-down and tick list on the GPDTS page (budget lines, students, staff). "Search {n}…" is its placeholder, {n} the number of choices — keep it short.

## 104. Admin → App use, and the weekly check-in on Tuesdays

| English | Khmer (draft) |
|---|---|
| App use | ការប្រើកម្មវិធី |
| Who uses the app, and how often — each person’s days in the last 30, to cheer on or check in with | អ្នកណាប្រើកម្មវិធី និងញឹកញាប់ប៉ុណ្ណា — ចំនួនថ្ងៃរបស់ម្នាក់ៗក្នុង 30 ថ្ងៃចុងក្រោយ ដើម្បីលើកទឹកចិត្ត ឬសួរសុខទុក្ខ |
| Most days | ស្ទើររាល់ថ្ងៃ |
| 15 or more of the last 30 days | 15 ថ្ងៃ ឬច្រើនជាងនេះ ក្នុង 30 ថ្ងៃចុងក្រោយ |
| Some days | ខ្លះៗ |
| 5 to 14 days | 5 ទៅ 14 ថ្ងៃ |
| A few times | ពីរបីដង |
| 1 to 4 days | 1 ទៅ 4 ថ្ងៃ |
| Not in 30 days | មិនបានប្រើក្នុង 30 ថ្ងៃ |
| Hasn’t used it in the last 30 days | មិនបានប្រើវាក្នុង 30 ថ្ងៃចុងក្រោយ |
| {n} staff · on average {avg} of the last 30 days | បុគ្គលិក {n} នាក់ · ជាមធ្យម {avg} ថ្ងៃ ក្នុង 30 ថ្ងៃចុងក្រោយ |
| The app keeps every day someone opens it from {date}; before that it counts the days they ticked a habit. The numbers fill in over the next 30 days. | កម្មវិធីរក្សាទុករាល់ថ្ងៃដែលនរណាម្នាក់បើកវា ចាប់ពី {date}; មុននោះ វារាប់ថ្ងៃដែលពួកគេបានគូសធីកទម្លាប់។ លេខនឹងពេញលេញក្នុងរយៈពេល 30 ថ្ងៃខាងមុខ។ |
| last used {date} | ប្រើចុងក្រោយ {date} |
| not used yet | មិនទាន់បានប្រើ |
| of 30 days | ក្នុង 30 ថ្ងៃ |
| Nobody here. | គ្មាននរណាម្នាក់នៅទីនេះទេ។ |
| Only which days someone used the app — never what they did in it. | មានតែថ្ងៃណាដែលនរណាម្នាក់បានប្រើកម្មវិធី — មិនដែលបង្ហាញអ្វីដែលពួកគេបានធ្វើនៅក្នុងនោះទេ។ |
| It’s Tuesday — answer your weekly health check-in at the staff meeting. | ថ្ងៃនេះជាថ្ងៃអង្គារ — សូមឆ្លើយការពិនិត្យសុខភាពប្រចាំសប្តាហ៍របស់អ្នក ក្នុងពេលប្រជុំបុគ្គលិក។ |
| It’s Tuesday — check-in day | ថ្ងៃនេះជាថ្ងៃអង្គារ — ថ្ងៃពិនិត្យសុខភាព |
| Answer your weekly health check-in during the staff meeting. It takes about two minutes, and only you and your mentor see your answers. | សូមឆ្លើយការពិនិត្យសុខភាពប្រចាំសប្តាហ៍របស់អ្នក ក្នុងពេលប្រជុំបុគ្គលិក។ វាចំណាយពេលប្រហែលពីរនាទី ហើយមានតែអ្នក និងគ្រូណែនាំរបស់អ្នកទេ ដែលឃើញចម្លើយរបស់អ្នក។ |
| Answer it now | ឆ្លើយឥឡូវនេះ |
| We do the weekly check-in together on Tuesdays, at the staff meeting. | យើងធ្វើការពិនិត្យសុខភាពប្រចាំសប្តាហ៍ជាមួយគ្នា នៅរៀងរាល់ថ្ងៃអង្គារ ក្នុងពេលប្រជុំបុគ្គលិក។ |

Admin → App use: who uses the app and how often (days in the last 30, by person; the four bands are short tile labels). The weekly health check-in is now done on Tuesdays at the staff meeting: the card on My Home on a Tuesday, the bell, the line on the Health tab, and the phone reminder (PUSH_TEXT weeklyTue / weekly in api.js carry their own Khmer).

## 105. Admin → App use: time in the app

The minutes each person has the app open and in use, beside their days (Admin → App use). `{time}` is a length like "3 h 20 min"; `{h}` / `{m}` are hours and minutes, kept short — they sit under a number in a narrow column.

| English | Khmer (draft) |
|---|---|
| {time} in the app in the last 30 days, all together | {time} នៅក្នុងកម្មវិធី ក្នុង 30 ថ្ងៃចុងក្រោយ សរុបទាំងអស់គ្នា |
| {time} each on average | ជាមធ្យម {time} ម្នាក់ |
| By days used | តាមចំនួនថ្ងៃដែលបានប្រើ |
| By time in the app | តាមពេលវេលានៅក្នុងកម្មវិធី |
| Time in the app is counted from {date}: the minutes the app is open and being used, once a phone has the update. It fills in over the next 30 days. | ពេលវេលានៅក្នុងកម្មវិធី ត្រូវបានរាប់ចាប់ពី {date}៖ ជានាទីដែលកម្មវិធីបើក ហើយកំពុងត្រូវបានប្រើ នៅពេលទូរស័ព្ទមានការធ្វើបច្ចុប្បន្នភាពនេះ។ វានឹងពេញលេញក្នុងរយៈពេល 30 ថ្ងៃខាងមុខ។ |
| under a minute | តិចជាងមួយនាទី |
| {m} min | {m} នាទី |
| {h} h {m} min | {h} ម៉ោង {m} នាទី |
| {h} h | {h} ម៉ោង |
| Only which days someone used the app and for how long — never what they did in it. | មានតែថ្ងៃណាដែលនរណាម្នាក់បានប្រើកម្មវិធី និងរយៈពេលប៉ុន្មាន — មិនដែលបង្ហាញអ្វីដែលពួកគេបានធ្វើនៅក្នុងនោះទេ។ |
| The app keeps every day someone opens it from {date}. Before that it can only count the days they saved something — a habit, their weekly goals, a ministry’s numbers or a GP Task — so earlier days may be missing. The numbers fill in over the next 30 days. | កម្មវិធីរក្សាទុករាល់ថ្ងៃដែលនរណាម្នាក់បើកវា ចាប់ពី {date}។ មុននោះ វាអាចរាប់បានតែថ្ងៃដែលពួកគេបានរក្សាទុកអ្វីមួយ — ទម្លាប់ គោលដៅប្រចាំសប្តាហ៍ លេខរបស់ការបម្រើ ឬកិច្ចការ GP — ដូច្នេះថ្ងៃមុនៗអាចខ្វះ។ លេខនឹងពេញលេញក្នុងរយៈពេល 30 ថ្ងៃខាងមុខ។ |

## 106. Mentorship: a 1-on-1, step by step

The Mentorship page's "How a 1-on-1 works" fold and the 1-on-1 page: the step strip on top (Ask · Day & time · Check-in · Meet · Done — very short labels under small circles, five across a phone), one card saying what happens next, the check-in before the meeting, and the mentor's Begin 1-on-1 → notes and follow-ups → Finish. "Check-in" here is the mentee's questions before a 1-on-1 (ការរាយការណ៍, as elsewhere in the 1-on-1 sheet).

| English | Khmer (draft) |
|---|---|
| How a 1-on-1 works | របៀបនៃការជួបមួយទល់មួយ |
| Either of you asks, from this page. | ម្នាក់ណាក៏បានក្នុងចំណោមអ្នកទាំងពីរ ស្នើសុំពីទំព័រនេះ។ |
| The one asked picks a day and time — that is the yes, and the other gets a notification. | អ្នកដែលត្រូវបានស្នើសុំ ជ្រើសរើសថ្ងៃ និងម៉ោង — នោះជាការយល់ព្រម ហើយម្នាក់ទៀតទទួលបានការជូនដំណឹង។ |
| Before you meet, the one being mentored answers a short check-in. | មុនពេលជួបគ្នា អ្នកដែលត្រូវបានណែនាំ ឆ្លើយការរាយការណ៍ខ្លីមួយ។ |
| When you sit down together, the mentor taps Begin 1-on-1, writes notes and what to follow up, then Finish. | ពេលអ្នកអង្គុយជាមួយគ្នា អ្នកណែនាំចុច ចាប់ផ្តើមការជួបមួយទល់មួយ សរសេរកំណត់ចំណាំ និងអ្វីដែលត្រូវតាមដាន រួចចុច បញ្ចប់។ |
| Two a month is the aim — each one finished counts. | គោលដៅគឺពីរដងក្នុងមួយខែ — ការជួបនីមួយៗដែលបានបញ្ចប់ត្រូវបានរាប់។ |
| Asking {name} for a 1-on-1 | កំពុងស្នើសុំជួបមួយទល់មួយជាមួយ {name} |
| First answer a few questions. {name} sees them with your request, so your time together can focus on what matters. | ជាដំបូង សូមឆ្លើយសំណួរខ្លីៗមួយចំនួន។ {name} នឹងឃើញចម្លើយទាំងនោះជាមួយសំណើរបស់អ្នក ដូច្នេះពេលវេលាជាមួយគ្នាអាចផ្តោតលើអ្វីដែលសំខាន់។ |
| Step 1 · Your check-in | ជំហានទី 1 · ការរាយការណ៍របស់អ្នក |
| Step 2 · Send your request | ជំហានទី 2 · ផ្ញើសំណើរបស់អ្នក |
| {name} picks a day and time, and you get a notification. | {name} ជ្រើសរើសថ្ងៃ និងម៉ោង ហើយអ្នកនឹងទទួលបានការជូនដំណឹង។ |
| {name} gets your request, picks a day and time, and answers a short check-in — you see it before you meet. | {name} ទទួលបានសំណើរបស់អ្នក ជ្រើសរើសថ្ងៃ និងម៉ោង ហើយឆ្លើយការរាយការណ៍ខ្លីមួយ — អ្នកនឹងឃើញវាមុនពេលជួបគ្នា។ |
| Already met without asking here? Log it | បានជួបគ្នារួចហើយ ដោយមិនបានស្នើសុំនៅទីនេះ? កត់ត្រាវា |
| Notes from your 1-on-1 with {name} | កំណត់ចំណាំពីការជួបមួយទល់មួយជាមួយ {name} |
| In your 1-on-1 with {name} | កំពុងជួបមួយទល់មួយជាមួយ {name} |
| Write as you talk — it is kept on this phone until you save. | សរសេរពេលអ្នកកំពុងនិយាយ — វាត្រូវបានរក្សាទុកនៅលើទូរស័ព្ទនេះ រហូតដល់អ្នករក្សាទុក។ |
| ✓ Finish 1-on-1 | ✓ បញ្ចប់ការជួបមួយទល់មួយ |
| Save and carry on later | រក្សាទុក ហើយបន្តពេលក្រោយ |
| Pick a day and time — that says yes, and they get a notification. | ជ្រើសរើសថ្ងៃ និងម៉ោង — នោះមានន័យថាយល់ព្រម ហើយពួកគេនឹងទទួលបានការជូនដំណឹង។ |
| Waiting for {name} to pick a day and time | កំពុងរង់ចាំ {name} ជ្រើសរើសថ្ងៃ និងម៉ោង |
| You will get a notification when they do. | អ្នកនឹងទទួលបានការជូនដំណឹង នៅពេលពួកគេជ្រើសរើស។ |
| Pick a new day and time | ជ្រើសរើសថ្ងៃ និងម៉ោងថ្មី |
| Pick a day and time | ជ្រើសរើសថ្ងៃ និងម៉ោង |
| {name} answered the check-in — it’s below. | {name} បានឆ្លើយការរាយការណ៍ហើយ — មាននៅខាងក្រោម។ |
| {name} hasn’t answered the check-in yet. | {name} មិនទាន់បានឆ្លើយការរាយការណ៍នៅឡើយទេ។ |
| Carry on the 1-on-1 | បន្តការជួបមួយទល់មួយ |
| Begin 1-on-1 | ចាប់ផ្តើមការជួបមួយទល់មួយ |
| When you sit down together: you’ll write notes and what to follow up as you talk. | ពេលអ្នកអង្គុយជាមួយគ្នា៖ អ្នកនឹងសរសេរកំណត់ចំណាំ និងអ្វីដែលត្រូវតាមដាន ពេលកំពុងនិយាយ។ |
| Your check-in is in. | ការរាយការណ៍របស់អ្នកបានផ្ញើរួចហើយ។ |
| When you meet, {name} takes the notes — you’ll see them here after. | ពេលជួបគ្នា {name} នឹងកត់ត្រា — អ្នកនឹងឃើញវានៅទីនេះបន្ទាប់ពីនោះ។ |
| Before you meet, answer your check-in below. | មុនពេលជួបគ្នា សូមឆ្លើយការរាយការណ៍របស់អ្នកនៅខាងក្រោម។ |
| Your check-in — before you meet | ការរាយការណ៍របស់អ្នក — មុនពេលជួបគ្នា |
| Change the notes | កែកំណត់ចំណាំ |
| Add notes | បន្ថែមកំណត់ចំណាំ |
| Saved — carry on when you’re ready | បានរក្សាទុក — បន្តនៅពេលអ្នករួចរាល់ |
| Ask | ស្នើសុំ |
| Day & time | ថ្ងៃ និងម៉ោង |
| Check-in | រាយការណ៍ |
| Meet | ជួបគ្នា |
| {name} answered the check-in | {name} បានឆ្លើយការរាយការណ៍ហើយ |
| Waiting for {name}’s check-in | កំពុងរង់ចាំការរាយការណ៍របស់ {name} |
| Answer your check-in before you meet | ឆ្លើយការរាយការណ៍របស់អ្នក មុនពេលជួបគ្នា |
| Answer the check-in | ឆ្លើយការរាយការណ៍ |
| Your check-in is in | ការរាយការណ៍របស់អ្នកបានផ្ញើរួចហើយ |
| Who you mentor and who mentors you, each with their next 1-on-1. | អ្នកដែលអ្នកណែនាំ និងអ្នកដែលណែនាំអ្នក ម្នាក់ៗជាមួយការជួបមួយទល់មួយបន្ទាប់របស់ពួកគេ។ |

## 107. Tests: the fivefold gifts and the couple check-up (and the Marriage & family shelf)

| English | Khmer (draft) |
|---|---|
| Pick your partner from the list. | សូមជ្រើសរើសដៃគូរបស់អ្នកពីបញ្ជី។ |
| Pick someone else as your counsellor. | សូមជ្រើសរើសអ្នកផ្សេងធ្វើជាអ្នកប្រឹក្សារបស់អ្នក។ |
| You already have three check-ups waiting to be finished. | អ្នកមានការពិនិត្យបីរួចហើយ ដែលកំពុងរង់ចាំឲ្យបញ្ចប់។ |
| Tests | តេស្ត |
| Get to know how God made you, and the people you do life with. | ស្គាល់ពីរបៀបដែលព្រះបានបង្កើតអ្នក និងមនុស្សដែលអ្នករស់នៅជាមួយ។ |
| About you | អំពីអ្នក |
| Fivefold gifts (APEST) | អំណោយទានប្រាំយ៉ាង (APEST) |
| 30 statements · about 5 minutes | សេចក្តីថ្លែង 30 · ប្រហែល 5 នាទី |
| Language level test | តេស្តកម្រិតភាសា |
| Khmer or English — where you are, and what to learn next | ភាសាខ្មែរ ឬអង់គ្លេស — អ្នកនៅកម្រិតណា និងអ្វីដែលត្រូវរៀនបន្ទាប់ |
| Couple check-up | ការពិនិត្យសម្រាប់គូស្វាមីភរិយា |
| For couples getting ready for marriage, and for married couples. Each of you answers on your own; then you see together where you are strong and what to talk about. Only the two of you, and a counsellor if you choose one, ever see it. | សម្រាប់គូដែលកំពុងត្រៀមរៀបការ និងគូដែលបានរៀបការរួច។ អ្នកម្នាក់ៗឆ្លើយដោយខ្លួនឯង រួចអ្នកមើលជាមួយគ្នាថា តើអ្នកខ្លាំងនៅត្រង់ណា និងគួរនិយាយគ្នាអំពីអ្វី។ មានតែអ្នកទាំងពីរ និងអ្នកប្រឹក្សាប្រសិនបើអ្នកជ្រើសរើស ទើបអាចមើលឃើញវា។ |
| Start a couple check-up | ចាប់ផ្តើមការពិនិត្យសម្រាប់គូស្វាមីភរិយា |
| These tests are YWAM GP’s own. They are not the official MBTI®, PREPARE/ENRICH or APEST assessments. | តេស្តទាំងនេះជារបស់ YWAM GP ផ្ទាល់។ វាមិនមែនជាការវាយតម្លៃផ្លូវការរបស់ MBTI®, PREPARE/ENRICH ឬ APEST ទេ។ |
| {a} & {b} | {a} និង {b} |
| With {name} | ជាមួយ {name} |
| You have both answered — see your results | អ្នកទាំងពីរបានឆ្លើយរួចហើយ — មើលលទ្ធផលរបស់អ្នក |
| See the results | មើលលទ្ធផល |
| {n} of 2 have answered | បានឆ្លើយ {n} ក្នុងចំណោម 2 នាក់ |
| Waiting for {name} to answer | កំពុងរង់ចាំ {name} ឆ្លើយ |
| Your turn — answer the 40 statements | វេនរបស់អ្នក — ឆ្លើយសេចក្តីថ្លែងទាំង 40 |
| Answer now | ឆ្លើយឥឡូវ |
| You are their counsellor | អ្នកជាអ្នកប្រឹក្សារបស់ពួកគេ |
| Counsellor: {name} | អ្នកប្រឹក្សា៖ {name} |
| No counsellor yet | មិនទាន់មានអ្នកប្រឹក្សាទេ |
| Ephesians 4:11–13 names five gifts Jesus gave his church — apostles, prophets, evangelists, shepherds and teachers — to build up his people. Every one of us carries something of all five, and most of us lean towards one or two. | អេភេសូរ 4:11–13 រៀបរាប់អំណោយទានប្រាំយ៉ាង ដែលព្រះយេស៊ូវបានប្រទានដល់ក្រុមជំនុំរបស់ទ្រង់ — សាវក ហោរា អ្នកផ្សាយដំណឹងល្អ គ្រូគង្វាល និងគ្រូបង្រៀន — ដើម្បីស្អាងរាស្ត្ររបស់ទ្រង់ឡើង។ យើងម្នាក់ៗមានផ្នែកខ្លះនៃទាំងប្រាំ ហើយភាគច្រើននៃយើងផ្អៀងទៅរកមួយ ឬពីរ។ |
| Answer as you really are, not as you wish you were. | ឆ្លើយតាមអ្វីដែលអ្នកពិតជាមែន មិនមែនតាមអ្វីដែលអ្នកចង់ក្លាយជានោះទេ។ |
| See my gifts | មើលអំណោយទានរបស់ខ្ញុំ |
| You haven’t taken this test yet. | អ្នកមិនទាន់បានធ្វើតេស្តនេះនៅឡើយទេ។ |
| Your fivefold gifts | អំណោយទានប្រាំយ៉ាងរបស់អ្នក |
| Your strongest gift | អំណោយទានដែលខ្លាំងបំផុតរបស់អ្នក |
| Your second gift | អំណោយទានទីពីររបស់អ្នក |
| What you bring: | អ្វីដែលអ្នកនាំមក៖ |
| Watch out for: | ប្រយ័ត្ននឹង៖ |
| No gift is better than another. A healthy team needs all five, so notice who on your team is strong where you are not. | គ្មានអំណោយទានណាល្អជាងមួយទៀតទេ។ ក្រុមដែលមានសុខភាពល្អត្រូវការទាំងប្រាំ ដូច្នេះសូមកត់សម្គាល់ថា តើនរណាក្នុងក្រុមរបស់អ្នកខ្លាំង នៅត្រង់ដែលអ្នកមិនខ្លាំង។ |
| Show my top two gifts to the team | បង្ហាញអំណោយទានពីរកំពូលរបស់ខ្ញុំដល់ក្រុម |
| Take it again | ធ្វើម្តងទៀត |
| Who is your partner? | តើនរណាជាដៃគូរបស់អ្នក? |
| Type their name… | វាយឈ្មោះរបស់ពួកគេ… |
| They need a profile in the app. They will be asked to answer too. | ពួកគេត្រូវមានប្រវត្តិរូបក្នុងកម្មវិធី។ ពួកគេក៏នឹងត្រូវបានស្នើឲ្យឆ្លើយដែរ។ |
| Where are you now? | តើអ្នកនៅដំណាក់កាលណាឥឡូវនេះ? |
| A counsellor (optional) | អ្នកប្រឹក្សា (មិនចាំបាច់) |
| Someone who walks with you through pre-marriage or marriage counselling. They will see your results once you have both answered. | មនុស្សម្នាក់ដែលដើរជាមួយអ្នក ក្នុងការប្រឹក្សាមុនរៀបការ ឬការប្រឹក្សាអាពាហ៍ពិពាហ៍។ ពួកគេនឹងឃើញលទ្ធផលរបស់អ្នក នៅពេលអ្នកទាំងពីរបានឆ្លើយរួច។ |
| Start and answer my part | ចាប់ផ្តើម ហើយឆ្លើយផ្នែករបស់ខ្ញុំ |
| Answer on your own, honestly — not what you think {name} will say. They won’t see your answers until you have both finished. | ឆ្លើយដោយខ្លួនឯង ដោយស្មោះត្រង់ — មិនមែនតាមអ្វីដែលអ្នកគិតថា {name} នឹងឆ្លើយនោះទេ។ ពួកគេនឹងមិនឃើញចម្លើយរបស់អ្នក រហូតដល់អ្នកទាំងពីរបានបញ្ចប់។ |
| Send my answers | ផ្ញើចម្លើយរបស់ខ្ញុំ |
| This is a place to start talking, not a grade. Go through it together — with your counsellor if you have one. | នេះជាកន្លែងចាប់ផ្តើមនិយាយគ្នា មិនមែនជាពិន្ទុទេ។ សូមមើលវាជាមួយគ្នា — ជាមួយអ្នកប្រឹក្សារបស់អ្នក ប្រសិនបើអ្នកមាន។ |
| To talk about | ត្រូវនិយាយគ្នា |
| Strength | ចំណុចខ្លាំង |
| Talk about it | និយាយគ្នាអំពីវា |
| Grow in it | លូតលាស់ក្នុងចំណុចនេះ |
| Talk together: | និយាយជាមួយគ្នា៖ |
| Counsellor | អ្នកប្រឹក្សា |
| Delete this check-up | លុបការពិនិត្យនេះ |
| Delete this check-up and both sets of answers? This can’t be undone. | លុបការពិនិត្យនេះ និងចម្លើយរបស់អ្នកទាំងពីរ? មិនអាចធ្វើវិញបានទេ។ |
| Gifts, language, couple check-up | អំណោយទាន ភាសា ការពិនិត្យសម្រាប់គូស្វាមីភរិយា |
| Dating | កំពុងស្គាល់គ្នា |
| Engaged | បានភ្ជាប់ពាក្យ |
| Married | បានរៀបការ |
| Marriage & family | អាពាហ៍ពិពាហ៍ និងគ្រួសារ |

☰ → Tests (teams/17-tests.js). The APEST statements and the couple check-up statements, areas and talk-it-over questions are written with English and Khmer side by side in teams/17-tests.js (APEST_QS, APEST_GIFTS, MC_QS, MC_AREAS) — please read those there too. Gift names follow the Khmer Bible (សាវក, ហោរា, អ្នកផ្សាយដំណឹងល្អ, គ្រូគង្វាល, គ្រូបង្រៀន). The push texts mcInvite / mcReady are in api.js PUSH_TEXT. The seven Marriage & family books' Khmer (library-km.js) is Claude's translation too.

## 107. Mentorship: suggesting a day and time

The one asking for a 1-on-1 may suggest a day and time; the one asked taps "Accept this time" or picks another. `{when}` is a day and time like "Thu 20 Nov, 3:00 PM". "Accept this time" and "Pick another time" are small buttons side by side.

| English | Khmer (draft) |
|---|---|
| Suggest a day and time (optional) | ស្នើថ្ងៃ និងម៉ោង (ស្រេចចិត្ត) |
| {name} can accept it, or pick another time. Leave it empty and {name} picks. | {name} អាចយល់ព្រម ឬជ្រើសរើសពេលផ្សេង។ ទុកវាទទេ ហើយ {name} នឹងជ្រើសរើស។ |
| {name} suggests this time | {name} ស្នើពេលនេះ |
| Pick another day and time: | ជ្រើសរើសថ្ងៃ និងម៉ោងផ្សេង៖ |
| Accept this time | យល់ព្រមពេលនេះ |
| Pick another time | ជ្រើសរើសពេលផ្សេង |
| {name} says yes to the time, or picks one, and you get a notification. | {name} យល់ព្រមពេលនោះ ឬជ្រើសរើសពេលមួយ ហើយអ្នកនឹងទទួលបានការជូនដំណឹង។ |
| {name} gets your request, says yes to a time, and answers a short check-in — you see it before you meet. | {name} ទទួលបានសំណើរបស់អ្នក យល់ព្រមពេលមួយ ហើយឆ្លើយការរាយការណ៍ខ្លីមួយ — អ្នកនឹងឃើញវាមុនពេលជួបគ្នា។ |
| Waiting for {name} to say yes to your time | កំពុងរង់ចាំ {name} យល់ព្រមពេលរបស់អ្នក |
| you suggested it | អ្នកបានស្នើ |
| They can accept it or pick another time. You will get a notification. | ពួកគេអាចយល់ព្រម ឬជ្រើសរើសពេលផ្សេង។ អ្នកនឹងទទួលបានការជូនដំណឹង។ |
| Accepted — {name} will get a notification | បានយល់ព្រម — {name} នឹងទទួលបានការជូនដំណឹង |
| Pick both a day and a time — or leave both empty | ជ្រើសរើសទាំងថ្ងៃ និងម៉ោង — ឬទុកទាំងពីរទទេ |
| {name} (you mentor them) asked you for a 1-on-1 on {when} | {name} (អ្នកណែនាំគាត់) បានសុំជួបមួយទល់មួយជាមួយអ្នកនៅ {when} |
| {name}, your mentor, asked you for a 1-on-1 on {when} | {name} ដែលជាអ្នកណែនាំរបស់អ្នក បានសុំជួបមួយទល់មួយជាមួយអ្នកនៅ {when} |
| {name} said yes to your 1-on-1 on {when} | {name} បានយល់ព្រមជួបមួយទល់មួយជាមួយអ្នកនៅ {when} |
| You asked {name} for a 1-on-1 on {when} — waiting for them to say yes. | អ្នកបានសុំជួបមួយទល់មួយជាមួយ {name} នៅ {when} — កំពុងរង់ចាំពួកគេយល់ព្រម។ |
| {name} asked you for a 1-on-1. | {name} បានសុំជួបមួយទល់មួយជាមួយអ្នក។ |

## 108. Install this app (Profile & settings)

| English | Khmer (draft) |
|---|---|
| Installed — open YWAM GP from your Home Screen. | បានដំឡើងហើយ — សូមបើក YWAM GP ពីអេក្រង់ដើមរបស់អ្នក។ |
| Install this app | ដំឡើងកម្មវិធីនេះ |
| Open YWAM GP from your Home Screen, full screen, like any other app. | បើក YWAM GP ពីអេក្រង់ដើមរបស់អ្នក ពេញអេក្រង់ ដូចកម្មវិធីផ្សេងទៀតដែរ។ |
| Tap the Share button — the square with an arrow pointing up (at the bottom of Safari, or by the address bar). | ចុចប៊ូតុងចែករំលែក — ការ៉េដែលមានព្រួញចង្អុលឡើងលើ (នៅខាងក្រោមនៃ Safari ឬក្បែររបារអាសយដ្ឋាន)។ |
| Scroll down and tap “Add to Home Screen”. | រំកិលចុះក្រោម ហើយចុច “Add to Home Screen”។ |
| Tap “Add”. YWAM GP is now on your Home Screen. | ចុច “Add”។ ឥឡូវនេះ YWAM GP នៅលើអេក្រង់ដើមរបស់អ្នកហើយ។ |
| Open your browser’s menu — the ⋮ at the top right. | បើកម៉ឺនុយរបស់កម្មវិធីរុករក — សញ្ញា ⋮ នៅខាងលើស្ដាំ។ |
| Tap “Install app” or “Add to Home screen”. | ចុច “Install app” ឬ “Add to Home screen”។ |
| Tap “Install”. YWAM GP is now on your Home Screen. | ចុច “Install”។ ឥឡូវនេះ YWAM GP នៅលើអេក្រង់ដើមរបស់អ្នកហើយ។ |
| Installed | បានដំឡើងហើយ |

Profile & settings, the card under My contract, until the app is installed. The steps quote the phone’s own buttons (“Add to Home Screen”, “Add”, “Install app”, “Install”) in English on purpose — they read that way on most phones here; if a Khmer-language phone shows them in Khmer, use its wording instead.

## 109. The Library, read together (book of the month, reading plans, badges, topics)

| English | Khmer (draft) |
|---|---|
| You have recommended five books today — more tomorrow. | ថ្ងៃនេះអ្នកបានណែនាំសៀវភៅប្រាំក្បាលហើយ — ស្អែកអាចណែនាំទៀត។ |
| You already recommended this book to them. | អ្នកបានណែនាំសៀវភៅនេះដល់ពួកគេរួចហើយ។ |
| Only Campus Leadership can choose the book of the month. | មានតែថ្នាក់ដឹកនាំទីតាំងទេ ដែលអាចជ្រើសរើសសៀវភៅប្រចាំខែ។ |
| Shelf finished: {name} | អានចប់ធ្នើ៖ {name} |
| Plan finished: {name} | បញ្ចប់ផែនការ៖ {name} |
| The whole Library | បណ្ណាល័យទាំងមូល |
| Search a title, an author or a topic… | ស្វែងរកចំណងជើង អ្នកនិពន្ធ ឬប្រធានបទ… |
| of {n} books this year | ក្នុងចំណោម {n} ក្បាលនៅឆ្នាំនេះ |
| books this year | ក្បាលនៅឆ្នាំនេះ |
| {n} weeks in a row | {n} សប្តាហ៍ជាប់គ្នា |
| Next: {name} | បន្ទាប់៖ {name} |
| How many books this year? | ឆ្នាំនេះប៉ុន្មានក្បាល? |
| Change my goal | ប្តូរគោលដៅរបស់ខ្ញុំ |
| Set a goal for the year | កំណត់គោលដៅសម្រាប់ឆ្នាំនេះ |
| Book of the month | សៀវភៅប្រចាំខែ |
| None chosen yet. Open any book and tap “Make this the book of the month” — everyone on your campus will see it here. | មិនទាន់បានជ្រើសរើសនៅឡើយទេ។ បើកសៀវភៅណាមួយ ហើយចុច «ធ្វើឲ្យនេះជាសៀវភៅប្រចាំខែ» — មនុស្សគ្រប់គ្នានៅទីតាំងរបស់អ្នកនឹងឃើញវានៅទីនេះ។ |
| {n} of {total} at {campus} have read it | {n} នាក់ក្នុងចំណោម {total} នាក់នៅ {campus} បានអានវា |
| You’ve read it | អ្នកបានអានវាហើយ |
| Read it — ten minutes | អានវា — ដប់នាទី |
| Recommended to you | ណែនាំដល់អ្នក |
| Reading plans | ផែនការអាន |
| {n} of {m} read | អានបាន {n} ក្នុងចំណោម {m} |
| Started | បានចាប់ផ្តើម |
| {name} gave you this plan. | {name} បានផ្តល់ផែនការនេះដល់អ្នក។ |
| You finished this plan. Well done! | អ្នកបានបញ្ចប់ផែនការនេះហើយ។ ល្អណាស់! |
| Continue | បន្ត |
| Read next | អានបន្ទាប់ |
| Then: take the couple check-up together | បន្ទាប់មក៖ ធ្វើការពិនិត្យសម្រាប់គូស្វាមីភរិយាជាមួយគ្នា |
| In Tests — each of you answers, then you see what to talk about. | នៅក្នុងតេស្ត — អ្នកម្នាក់ៗឆ្លើយ រួចអ្នកនឹងឃើញអ្វីដែលគួរនិយាយគ្នា។ |
| Take this plan off my list | ដកផែនការនេះចេញពីបញ្ជីរបស់ខ្ញុំ |
| Start this plan | ចាប់ផ្តើមផែនការនេះ |
| Reading at {campus} | ការអាននៅ {campus} |
| finished | បានអានចប់ |
| Nobody has shared a finished book yet. Be the first — it encourages others to read. | មិនទាន់មាននរណាចែករំលែកសៀវភៅដែលអានចប់នៅឡើយទេ។ សូមធ្វើជាអ្នកទីមួយ — វាលើកទឹកចិត្តអ្នកដទៃឲ្យអាន។ |
| Show the books I finish to my campus | បង្ហាញសៀវភៅដែលខ្ញុំអានចប់ ដល់ទីតាំងរបស់ខ្ញុំ |
| Read the most | ដែលគេអានច្រើនជាងគេ |
| {n} of us | យើង {n} នាក់ |
| Well done — one more book finished! | ល្អណាស់ — អានចប់មួយក្បាលទៀតហើយ! |
| {n} of {goal} this year | {n} ក្នុងចំណោម {goal} នៅឆ្នាំនេះ |
| {n} this year | {n} ក្បាលនៅឆ្នាំនេះ |
| New badge: {name} | ផ្លាកសញ្ញាថ្មី៖ {name} |
| What is one thing you will do this week because of this book? | តើអ្វីជារឿងមួយ ដែលអ្នកនឹងធ្វើនៅសប្តាហ៍នេះ ដោយសារសៀវភៅនេះ? |
| Only you see this. | មានតែអ្នកទេដែលឃើញវា។ |
| Also add it to my weekly goals | បន្ថែមវាទៅក្នុងគោលដៅប្រចាំសប្តាហ៍របស់ខ្ញុំផង |
| Show the books you finish to your campus? It encourages others to read. | បង្ហាញសៀវភៅដែលអ្នកអានចប់ ដល់ទីតាំងរបស់អ្នក? វាលើកទឹកចិត្តអ្នកដទៃឲ្យអាន។ |
| Yes, share | បាទ/ចាស ចែករំលែក |
| No thanks | ទេ អរគុណ |
| My one thing | រឿងមួយរបស់ខ្ញុំ |
| Recommend to someone | ណែនាំដល់នរណាម្នាក់ |
| This is the book of the month — take it down | នេះជាសៀវភៅប្រចាំខែ — ដកវាចេញ |
| Make this the book of the month | ធ្វើឲ្យនេះជាសៀវភៅប្រចាំខែ |
| Who would like this book? | តើនរណានឹងចូលចិត្តសៀវភៅនេះ? |
| A word about why (optional) | មួយឃ្លាអំពីមូលហេតុ (មិនចាំបាច់) |
| Send | ផ្ញើ |
| This month: {title} | ខែនេះ៖ {title} |
| ✓ You’ve read it · {n} of {total} have | ✓ អ្នកបានអានវាហើយ · {n} នាក់ក្នុងចំណោម {total} បានអាន |
| {n} of {total} have read it — ten minutes | {n} នាក់ក្នុងចំណោម {total} បានអានវា — ដប់នាទី |
| Continue: {title} | បន្ត៖ {title} |
| {n} of {m} pages | ទំព័រ {n} ក្នុងចំណោម {m} |
| {name} recommended a book to you | {name} បានណែនាំសៀវភៅមួយដល់អ្នក |
| {n} books recommended to you | សៀវភៅ {n} ក្បាលត្រូវបានណែនាំដល់អ្នក |
| Give {name} a reading plan | ផ្តល់ផែនការអានដល់ {name} |
| Give | ផ្តល់ |
| Plan given | បានផ្តល់ផែនការ |
| Saved — go and do it! | បានរក្សាទុក — ទៅធ្វើវាចុះ! |
| Sent | បានផ្ញើ |
| A line for everyone about why this book (optional): | មួយឃ្លាសម្រាប់មនុស្សគ្រប់គ្នា អំពីមូលហេតុដែលជ្រើសរើសសៀវភៅនេះ (មិនចាំបាច់)៖ |
| It’s the book of the month | វាជាសៀវភៅប្រចាំខែហើយ |
| No book matches that. Try a topic like marriage, habits or prayer. | គ្មានសៀវភៅណាត្រូវនឹងពាក្យនោះទេ។ សាកល្បងប្រធានបទដូចជា អាពាហ៍ពិពាហ៍ ទម្លាប់ ឬការអធិស្ឋាន។ |
| A weekly nudge to read ten minutes | ការរំលឹកប្រចាំសប្តាហ៍ឲ្យអានដប់នាទី |
| Reading day | ថ្ងៃអាន |
| Conflict | ជម្លោះ |
| Focus & time | ការផ្តោតអារម្មណ៍ និងពេលវេលា |
| Money | លុយកាក់ |
| Creativity | ការច្នៃប្រឌិត |
| Mission | បេសកកម្ម |
| Culture | វប្បធម៌ |
| Marriage | អាពាហ៍ពិពាហ៍ |
| Parenting | ការចិញ្ចឹមកូន |
| New at YWAM GP | ថ្មីនៅ YWAM GP |
| Start here in your first month: our values, keeping each other safe, working across cultures, and one YWAM classic. | ចាប់ផ្តើមនៅទីនេះក្នុងខែដំបូងរបស់អ្នក៖ តម្លៃរបស់យើង ការរក្សាសុវត្ថិភាពគ្នាទៅវិញទៅមក ការធ្វើការឆ្លងវប្បធម៌ និងសៀវភៅ YWAM មួយក្បាល។ |
| Getting ready for marriage | ការត្រៀមខ្លួនសម្រាប់អាពាហ៍ពិពាហ៍ |
| For couples preparing to marry. Read each one, talk about it together, then take the couple check-up. | សម្រាប់គូដែលកំពុងត្រៀមរៀបការ។ អានមួយក្បាលម្តងៗ និយាយគ្នាអំពីវា រួចធ្វើការពិនិត្យសម្រាប់គូស្វាមីភរិយា។ |
| A stronger marriage | អាពាហ៍ពិពាហ៍ដែលរឹងមាំជាងមុន |
| For married couples: what research and Scripture say about a marriage that lasts. | សម្រាប់គូដែលបានរៀបការ៖ អ្វីដែលការស្រាវជ្រាវ និងព្រះគម្ពីរនិយាយ អំពីអាពាហ៍ពិពាហ៍ដែលស្ថិតស្ថេរ។ |
| Leading a team | ការដឹកនាំក្រុម |
| For anyone who leads a ministry: trust, clarity, hard conversations and getting things done. | សម្រាប់អ្នកដែលដឹកនាំកិច្ចការបម្រើ៖ ការទុកចិត្ត ភាពច្បាស់លាស់ ការសន្ទនាដ៏ពិបាក និងការធ្វើឲ្យការងារសម្រេច។ |
| Walking with God | ការដើរជាមួយព្រះ |
| YWAM’s foundations: hearing God’s voice, knowing the Father, prayer and making Jesus Lord. | គ្រឹះរបស់ YWAM៖ ការស្តាប់ព្រះសូរសៀងរបស់ព្រះ ការស្គាល់ព្រះវរបិតា ការអធិស្ឋាន និងការលើកព្រះយេស៊ូវជាព្រះអម្ចាស់។ |
| Better habits | ទម្លាប់ល្អជាងមុន |
| Small daily changes that add up: how habits form, how to keep them, and how to focus. | ការផ្លាស់ប្តូរតូចៗប្រចាំថ្ងៃ ដែលបូកបញ្ចូលគ្នា៖ របៀបដែលទម្លាប់កើតឡើង របៀបរក្សាវា និងរបៀបផ្តោតអារម្មណ៍។ |
| First book | សៀវភៅទីមួយ |
| 5 books | 5 ក្បាល |
| 10 books | 10 ក្បាល |
| 25 books | 25 ក្បាល |

The Library (teams/18-library-plus.js): the reading card at the top (books this year, weeks in a row, badges), the book of the month, reading plans and their descriptions, topic chips, what the campus is reading, recommending a book, the question after finishing a book, the line on My Home, a mentor giving a plan, and the weekly reading reminder. The push texts libMonthNew / libMonth / libRead / libRec / libPlan are in api.js PUSH_TEXT.

## 110. Profile, sign-up and small messages that were English only

Labels on Profile & settings and the Create my profile form, and the short messages that pop up after a save (Nov 2026). They were written in English in the code and never reached the dictionary, so they showed in English even in Khmer. Several are field labels with little room.

| English | Khmer (draft) |
|---|---|
| Accepted — they can see your private check-ins | បានទទួលយក — គាត់អាចមើលការរាយការណ៍ឯកជនរបស់អ្នកបាន |
| Add photo | បន្ថែមរូបថត |
| Change PIN | ប្តូរលេខ PIN |
| Change photo | ប្តូររូបថត |
| Create profile | បង្កើតប្រវត្តិរូប |
| Letters, numbers, . _ - (2–20 chars) | អក្សរ លេខ . _ - (២–២០ តួ) |
| One profile per email — this is what stops a duplicate sign-up. | អ៊ីមែលមួយសម្រាប់ប្រវត្តិរូបមួយ — នេះជួយកុំឱ្យចុះឈ្មោះស្ទួន។ |
| PIN (4 digits) | លេខ PIN (៤ ខ្ទង់) |
| Pick a username and a 4-digit PIN you’ll remember. You can add a photo right after. | ជ្រើសឈ្មោះអ្នកប្រើ និងលេខ PIN ៤ ខ្ទង់ដែលអ្នកនឹងចាំបាន។ អ្នកអាចបន្ថែមរូបថតបន្ទាប់ពីនោះ។ |
| Set them now | កំណត់ឥឡូវនេះ |
| Start of the week. | ដើមសប្តាហ៍។ |
| This is what puts your team’s KPIs on your home page. | នេះជាអ្វីដែលដាក់តួលេខក្រុមរបស់អ្នកនៅលើទំព័រដើមរបស់អ្នក។ |
| Waiting for them to accept | កំពុងរង់ចាំគាត់ទទួលយក |
| Your name | ឈ្មោះរបស់អ្នក |
| e.g. Cafe barista, DTS staff | ឧ. អ្នកឆុងកាហ្វេ បុគ្គលិក DTS |
| e.g. sokha | ឧ. sokha |
| lowercase, no spaces | អក្សរតូច គ្មានដកឃ្លា |
| new 4-digit PIN | លេខ PIN ថ្មី ៤ ខ្ទង់ |
| private | ឯកជន |
| sees my private check-ins | មើលឃើញការរាយការណ៍ឯកជនរបស់ខ្ញុំ |
| — choose later — | — ជ្រើសពេលក្រោយ — |
| — none yet — | — មិនទាន់មាន — |
| Add a real email address | សូមបញ្ចូលអ៊ីមែលពិតប្រាកដ |
| Add your name | សូមបញ្ចូលឈ្មោះរបស់អ្នក |
| Admin access unlocked | បានបើកសិទ្ធិអ្នកគ្រប់គ្រង |
| Could not approve | មិនអាចអនុម័តបានទេ |
| Could not load accounts | មិនអាចបើកគណនីបានទេ |
| Could not reset PIN | មិនអាចកំណត់លេខ PIN ឡើងវិញបានទេ |
| Could not update | មិនអាចកែប្រែបានទេ |
| Could not update PIN | មិនអាចប្តូរលេខ PIN បានទេ |
| Could not update admin access | មិនអាចកែសិទ្ធិអ្នកគ្រប់គ្រងបានទេ |
| Could not update mentor | មិនអាចកែអ្នកណែនាំបានទេ |
| Eight is the max — unstar one first | ច្រើនបំផុតប្រាំបី — សូមដកផ្កាយមួយចេញសិន |
| Enter the admin code | បញ្ចូលកូដអ្នកគ្រប់គ្រង |
| Enter the admin code first | សូមបញ្ចូលកូដអ្នកគ្រប់គ្រងសិន |
| Mentor updated | បានកែអ្នកណែនាំ |
| PIN must be 4 digits | លេខ PIN ត្រូវមាន ៤ ខ្ទង់ |
| PIN reset | បានកំណត់លេខ PIN ឡើងវិញ |
| PIN updated | បានប្តូរលេខ PIN |
| Photo updated | បានប្តូររូបថត |
| Profile created — add a photo! | បានបង្កើតប្រវត្តិរូប — សូមបន្ថែមរូបថត! |
| Uploading photo… | កំពុងបញ្ចូលរូបថត… |
| Username: lowercase letters/numbers, 2–20 | ឈ្មោះអ្នកប្រើ៖ អក្សរតូច ឬលេខ ២–២០ តួ |
| Wrong admin code | កូដអ្នកគ្រប់គ្រងមិនត្រឹមត្រូវ |
| Wrong username or PIN | ឈ្មោះអ្នកប្រើ ឬលេខ PIN មិនត្រឹមត្រូវ |
| First day | ថ្ងៃដំបូង |
| Last day | ថ្ងៃចុងក្រោយ |

## 111. Today on My Home, search, and the app’s own “are you sure?”

The ☀️ Today list under My Home’s summary card (what is waiting on you, each row with a short button), the 🔍 search page, and the Yes / Cancel sheet that replaced the phone’s own pop-up. The buttons on a Today row have very little room.

| English | Khmer (draft) |
|---|---|
| Nothing is waiting on you today. | ថ្ងៃនេះគ្មានអ្វីកំពុងរង់ចាំអ្នកទេ។ |
| {name} asked for leave — yours to answer | {name} បានសុំច្បាប់ — រង់ចាំចម្លើយពីអ្នក |
| {n} leave requests are waiting for your answer | សំណើសុំច្បាប់ {n} កំពុងរង់ចាំចម្លើយពីអ្នក |
| {name} asked you to be their mentor | {name} បានសុំឱ្យអ្នកធ្វើជាអ្នកណែនាំ |
| {n} people asked you to be their mentor | មនុស្ស {n} នាក់បានសុំឱ្យអ្នកធ្វើជាអ្នកណែនាំ |
| {name} asked you for a 1-on-1 — pick a day and time | {name} បានសុំជួបមួយទល់មួយ — សូមជ្រើសថ្ងៃ និងម៉ោង |
| Your 1-on-1 with {name} is today, {when} | ការជួបមួយទល់មួយជាមួយ {name} គឺថ្ងៃនេះ {when} |
| 1 task is due today or overdue | កិច្ចការ ១ ដល់ថ្ងៃកំណត់ថ្ងៃនេះ ឬហួសកំណត់ |
| {n} tasks are due today or overdue | កិច្ចការ {n} ដល់ថ្ងៃកំណត់ថ្ងៃនេះ ឬហួសកំណត់ |
| 1 habit left today | នៅសល់ទម្លាប់ ១ សម្រាប់ថ្ងៃនេះ |
| {n} habits left today | នៅសល់ទម្លាប់ {n} សម្រាប់ថ្ងៃនេះ |
| This month’s book: {title} — a ten-minute read | សៀវភៅប្រចាំខែ៖ {title} — អានដប់នាទី |
| Answer | ឆ្លើយ |
| Tick them | គូសធីក |
| Search | ស្វែងរក |
| Search a page, a person, a book… | ស្វែងរកទំព័រ មនុស្ស សៀវភៅ… |
| Go to | ទៅកាន់ |
| Pages | ទំព័រ |
| Ministries | កិច្ចការបម្រើ |
| Books | សៀវភៅ |
| Nothing found for “{q}”. | រកមិនឃើញអ្វីសម្រាប់ «{q}» ទេ។ |
| OK | យល់ព្រម |
| Task deleted | បានលុបកិច្ចការ |

## 112. The week's board (Team → 🏆 This week, and one line on My Home)

Points and day streaks for using the app. Short labels on a phone; the privacy line (the check-in gives no points) is a promise — check it first.

| English | Khmer (draft) |
|---|---|
| day in a row | ថ្ងៃជាប់គ្នា |
| days in a row | ថ្ងៃជាប់គ្នា |
| points this week | ពិន្ទុសប្ដាហ៍នេះ |
| This week’s board | តារាងពិន្ទុសប្ដាហ៍នេះ |
| {n} a day | {n} ក្នុងមួយថ្ងៃ |
| Opened the app | បានបើកកម្មវិធី |
| Habits ticked | ទម្លាប់ដែលបានគូស |
| {n} each, up to {m} a day | {n} ក្នុងមួយ រហូតដល់ {m} ក្នុងមួយថ្ងៃ |
| {n} for setting them, up to {m} more as they move | {n} សម្រាប់ការកំណត់ និងរហូតដល់ {m} ទៀតពេលវារីកចម្រើន |
| GP Tasks done | GP Tasks ដែលបានធ្វើរួច |
| {n} each, up to {m} | {n} ក្នុងមួយ រហូតដល់ {m} |
| Ministry numbers entered | បានបញ្ចូលលេខកិច្ចការបម្រើ |
| {n} a day, up to {m} | {n} ក្នុងមួយថ្ងៃ រហូតដល់ {m} |
| Books finished | សៀវភៅដែលបានអានចប់ |
| 1-on-1s held | ការជួប ១-ទល់-១ ដែលបានធ្វើ |
| {n} each | {n} ក្នុងមួយ |
| {a} of {n} active this week | {a} នាក់ក្នុងចំណោម {n} នាក់ បានប្រើសប្ដាហ៍នេះ |
| {n} today | {n} នាក់ថ្ងៃនេះ |
| Where my points came from | ពិន្ទុរបស់ខ្ញុំមកពីណា |
| The weekly health check-in gives no points on purpose: it is anonymous, and points would show who answered. | ការពិនិត្យសុខភាពប្រចាំសប្ដាហ៍មិនផ្ដល់ពិន្ទុទេ ដោយចេតនា៖ វាមិនបង្ហាញឈ្មោះ ហើយពិន្ទុនឹងបង្ហាញថាអ្នកណាបានឆ្លើយ។ |
| No ministry has two people on the board yet. | មិនទាន់មានកិច្ចការបម្រើណាមានមនុស្សពីរនាក់លើតារាងនៅឡើយទេ។ |
| Average points a person, so a small ministry can lead. | ពិន្ទុមធ្យមក្នុងមនុស្សម្នាក់ ដូច្នេះកិច្ចការបម្រើតូចក៏អាចនាំមុខបាន។ |
| {a} of {n} active | {a} ក្នុងចំណោម {n} នាក់បានប្រើ |
| Nobody has points yet this week. Tick a habit and be the first. | សប្ដាហ៍នេះមិនទាន់មាននរណាមានពិន្ទុទេ។ គូសទម្លាប់មួយ ហើយក្លាយជាអ្នកទីមួយ។ |
| {n} more have no points yet this week. | {n} នាក់ទៀតមិនទាន់មានពិន្ទុសប្ដាហ៍នេះទេ។ |
| The week runs Monday to Sunday and starts again each Monday. | សប្ដាហ៍ចាប់ពីថ្ងៃចន្ទដល់ថ្ងៃអាទិត្យ ហើយចាប់ផ្ដើមឡើងវិញរៀងរាល់ថ្ងៃចន្ទ។ |
| Who is using the app this week: points for the small daily things, and days in a row. | អ្នកណាកំពុងប្រើកម្មវិធីសប្ដាហ៍នេះ៖ ពិន្ទុសម្រាប់កិច្ចការតូចៗប្រចាំថ្ងៃ និងចំនួនថ្ងៃជាប់គ្នា។ |
| Readers | អ្នកអាន |
| Books finished this year. Each one is worth {n} points the week you finish it. | សៀវភៅដែលបានអានចប់ឆ្នាំនេះ។ មួយក្បាលមានតម្លៃ {n} ពិន្ទុ ក្នុងសប្ដាហ៍ដែលអ្នកអានចប់។ |
| Nobody has finished a book yet this year. Be the first. | ឆ្នាំនេះមិនទាន់មាននរណាអានសៀវភៅចប់ទេ។ ក្លាយជាអ្នកទីមួយ។ |
| Open the Library | បើកបណ្ណាល័យ |
| Read a book in ten minutes | អានសៀវភៅមួយក្បាលក្នុងដប់នាទី |
| Open the Library — and pick this month’s book for your campus | បើកបណ្ណាល័យ — ហើយជ្រើសសៀវភៅប្រចាំខែសម្រាប់ទីតាំងរបស់អ្នក |
| Open the Library and pick one | បើកបណ្ណាល័យ ហើយជ្រើសមួយក្បាល |
| A finished book is worth {n} points on this week’s board | សៀវភៅអានចប់មួយក្បាលមានតម្លៃ {n} ពិន្ទុលើតារាងសប្ដាហ៍នេះ |

## 113. Talk it through → tasks (GP Tasks, the microphone above the ＋)

The sheet where someone says everything on their mind and gets tasks back to check. Short buttons; one line is a promise about where the words are sent — check it first. The example in the box is a made-up sentence someone might say.

| English | Khmer (draft) |
|---|---|
| Talk it through | និយាយចេញមក |
| Here is what I heard | នេះជាអ្វីដែលខ្ញុំបានឮ |
| I didn’t hear anything to do | ខ្ញុំមិនបានឮអ្វីដែលត្រូវធ្វើទេ |
| Check each one. Nothing is saved until you tap Add. | ពិនិត្យមួយៗ។ គ្មានអ្វីត្រូវបានរក្សាទុកទេ រហូតដល់អ្នកចុច បន្ថែម។ |
| Add this one | បន្ថែមមួយនេះ |
| List | បញ្ជី |
| Take {name} off | ដក {name} ចេញ |
| Say more | និយាយបន្ថែម |
| Add 1 task | បន្ថែមកិច្ចការ ១ |
| Add {n} tasks | បន្ថែមកិច្ចការ {n} |
| Say everything on your mind — what needs doing, by when, and who should do it. I’ll turn it into tasks for you to check. | និយាយអ្វីៗទាំងអស់ដែលនៅក្នុងគំនិតអ្នក — អ្វីត្រូវធ្វើ ត្រឹមពេលណា និងអ្នកណាគួរធ្វើ។ ខ្ញុំនឹងប្រែវាជាកិច្ចការឱ្យអ្នកពិនិត្យ។ |
| “Tomorrow I need to call the plumber, and Friday at two we meet about the outreach — ask Sokha to book the room…” | «ថ្ងៃស្អែកខ្ញុំត្រូវទូរស័ព្ទទៅជាងទឹក ហើយថ្ងៃសុក្រម៉ោងពីរ យើងប្រជុំអំពីការចេញផ្សាយ — សុំឱ្យសុខាកក់បន្ទប់…» |
| Listening… tap to stop | កំពុងស្តាប់… ចុចដើម្បីឈប់ |
| Tap to talk | ចុចដើម្បីនិយាយ |
| Tap the box, then the microphone on your keyboard, and talk. | ចុចលើប្រអប់ រួចចុចមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក ហើយនិយាយ។ |
| Your words are sent to Claude (Anthropic) to be turned into tasks, with the names of your lists and your campus’s staff. | ពាក្យរបស់អ្នកត្រូវបានផ្ញើទៅ Claude (Anthropic) ដើម្បីប្រែជាកិច្ចការ ជាមួយឈ្មោះបញ្ជីរបស់អ្នក និងឈ្មោះបុគ្គលិកនៅទីតាំងរបស់អ្នក។ |
| Working it out… | កំពុងរៀបចំ… |
| Make my tasks | បង្កើតកិច្ចការរបស់ខ្ញុំ |
| The microphone is blocked for this app. Allow it in your browser’s settings, or use the microphone on your keyboard. | មីក្រូហ្វូនត្រូវបានបិទសម្រាប់កម្មវិធីនេះ។ សូមអនុញ្ញាតវានៅក្នុងការកំណត់កម្មវិធីរុករក ឬប្រើមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក។ |
| This phone can’t listen in this language. Use the microphone on your keyboard. | ទូរស័ព្ទនេះមិនអាចស្តាប់ជាភាសានេះបានទេ។ សូមប្រើមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក។ |
| Say or type something first. | សូមនិយាយ ឬវាយអ្វីមួយជាមុនសិន។ |
| That is a lot at once — send it in two parts. | នោះច្រើនពេកក្នុងមួយដង — សូមផ្ញើជាពីរផ្នែក។ |
| That’s enough for today — try again tomorrow, or add the tasks by hand. | ថ្ងៃនេះគ្រប់ហើយ — សូមព្យាយាមម្តងទៀតថ្ងៃស្អែក ឬបន្ថែមកិច្ចការដោយដៃ។ |
| This isn’t set up yet — an admin needs to add the key. | វាមិនទាន់បានរៀបចំនៅឡើយទេ — អ្នកគ្រប់គ្រងត្រូវបញ្ចូលសោ។ |
| The key for this isn’t working — tell an admin. | សោសម្រាប់មុខងារនេះមិនដំណើរការទេ — សូមប្រាប់អ្នកគ្រប់គ្រង។ |
| Claude is busy right now — try again in a moment. | Claude កំពុងជាប់រវល់ — សូមព្យាយាមម្តងទៀតបន្តិចទៀត។ |
| That took too long — try again, or say a little less at once. | វាចំណាយពេលយូរពេក — សូមព្យាយាមម្តងទៀត ឬនិយាយតិចជាងនេះក្នុងមួយដង។ |
| I couldn’t make tasks from that. | ខ្ញុំមិនអាចបង្កើតកិច្ចការពីអ្វីដែលបាននិយាយនោះទេ។ |
| Something went wrong making the tasks — try again. | មានបញ្ហាពេលបង្កើតកិច្ចការ — សូមព្យាយាមម្តងទៀត។ |
| Added {n} — the rest could not be saved. Try again. | បានបន្ថែម {n} — នៅសល់មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។ |
| Added 1 task | បានបន្ថែមកិច្ចការ ១ |
| Added {n} tasks | បានបន្ថែមកិច្ចការ {n} |

## 113. The week's board: streak bonus, the holiday catch, the slide-down reminder

"streak bonus" sits on My Home's points line after "+20%" (short). The holiday catch: a snowflake or a candy cane falls across the screen in the holiday season; tapping it gives 5 points ("Catch the …" is read aloud by screen readers). "Set them" is a small button on the goals reminder that slides down from the top.

| English | Khmer (draft) |
|---|---|
| Don’t forget to set your three goals for this week | កុំភ្លេចកំណត់គោលដៅទាំងបីរបស់អ្នកសម្រាប់សប្ដាហ៍នេះ |
| Set them | កំណត់ឥឡូវ |
| streak bonus | ពិន្ទុបន្ថែមពេលប្រើជាប់ៗ |
| Streak bonus | ពិន្ទុបន្ថែមពេលប្រើជាប់ៗ |
| +{n}% of the week while you are on a streak of {m} days or more | +{n}% នៃពិន្ទុសប្ដាហ៍ ពេលអ្នកប្រើជាប់ៗគ្នា {m} ថ្ងៃ ឬច្រើនជាងនេះ |
| Snowflakes and candy canes caught | ផ្កាព្រិល និងស្ករដំបងដែលចាប់បាន |
| Catch the candy cane | ចាប់ស្ករដំបង |
| Catch the snowflake | ចាប់ផ្កាព្រិល |
| You caught a candy cane! +{n} points | អ្នកចាប់បានស្ករដំបង! +{n} ពិន្ទុ |
| You caught a snowflake! +{n} points | អ្នកចាប់បានផ្កាព្រិល! +{n} ពិន្ទុ |

## 114. The Library: highlights, notes and talking about them

In the book reader a paragraph can be highlighted in a colour ("Highlight", as with a highlighter pen), and a note written on it. A note is kept private, shared with your mentor, or with everyone on your campus, and can ask for prayer (it then shows on the Prayer page too). Others can like it (❤️), comment and pray. "to you" is a short tag on a note a mentee sent only to their mentor. Yellow / Green / Blue / Pink are read aloud for the colour buttons.

| English | Khmer (draft) |
|---|---|
| Write a few words to share it. | សរសេរពាក្យខ្លះ ដើម្បីចែករំលែកវា។ |
| You don’t have a mentor yet. | អ្នកមិនទាន់មានអ្នកណែនាំនៅឡើយទេ។ |
| That’s a lot for one day — try again tomorrow. | នោះច្រើនហើយសម្រាប់មួយថ្ងៃ — សូមព្យាយាមម្ដងទៀតនៅថ្ងៃស្អែក។ |
| {n} notes from others | កំណត់ចំណាំ {n} ពីអ្នកដទៃ |
| Everyone at my campus | អ្នកទាំងអស់គ្នានៅទីតាំងរបស់ខ្ញុំ |
| Prayer answered | ការអធិស្ឋានត្រូវបានឆ្លើយតប |
| Asking for prayer | កំពុងសុំការអធិស្ឋាន |
| Read it in the book | អានវានៅក្នុងសៀវភៅ |
| Highlight | គូសពណ៌ |
| My note | កំណត់ចំណាំរបស់ខ្ញុំ |
| Your note | កំណត់ចំណាំរបស់អ្នក |
| Notes on this part | កំណត់ចំណាំលើផ្នែកនេះ |
| What stood out to you? | តើអ្វីដែលលេចធ្លោសម្រាប់អ្នក? |
| What encouraged or challenged you here… | អ្វីដែលលើកទឹកចិត្ត ឬជំរុញអ្នកនៅទីនេះ… |
| Only you see it. Share it to ask for prayer. | មានតែអ្នកទេដែលឃើញវា។ ចែករំលែកវា ដើម្បីសុំការអធិស្ឋាន។ |
| Your mentor sees it, and can comment and pray. | អ្នកណែនាំរបស់អ្នកឃើញវា ហើយអាចបញ្ចេញមតិ និងអធិស្ឋាន។ |
| Everyone at your campus sees it with your name, and can like it, comment and pray. | អ្នកទាំងអស់គ្នានៅទីតាំងរបស់អ្នកឃើញវាជាមួយឈ្មោះរបស់អ្នក ហើយអាចចូលចិត្ត បញ្ចេញមតិ និងអធិស្ឋាន។ |
| Remove the note | លុបកំណត់ចំណាំ |
| No notes here yet. | មិនទាន់មានកំណត់ចំណាំនៅទីនេះទេ។ |
| This note is not there any more. | កំណត់ចំណាំនេះលែងមានទៀតហើយ។ |
| No comments yet. Say something encouraging. | មិនទាន់មានមតិទេ។ សូមនិយាយអ្វីមួយដែលលើកទឹកចិត្ត។ |
| Write a comment… | សរសេរមតិ… |
| Saved — only you see it | បានរក្សាទុក — មានតែអ្នកទេដែលឃើញ |
| Shared with your mentor | បានចែករំលែកជាមួយអ្នកណែនាំរបស់អ្នក |
| Shared with your campus | បានចែករំលែកជាមួយទីតាំងរបស់អ្នក |
| Remove your note? Its comments go too. | លុបកំណត់ចំណាំរបស់អ្នក? មតិរបស់វាក៏នឹងបាត់ដែរ។ |
| Delete this comment? | លុបមតិនេះ? |
| Thank you for praying | សូមអរគុណសម្រាប់ការអធិស្ឋាន |
| Delete this note? Its comments and prayer request go too. | លុបកំណត់ចំណាំនេះ? មតិ និងសំណើអធិស្ឋានរបស់វាក៏នឹងបាត់ដែរ។ |
| Take this note down for everyone? | ដកកំណត់ចំណាំនេះចេញសម្រាប់អ្នកទាំងអស់គ្នា? |
| Notes and highlights | កំណត់ចំណាំ និងការគូសពណ៌ |
| Tap any paragraph while you read to highlight it or write a note — keep it to yourself, share it with your mentor, or with your campus. | ចុចលើកថាខណ្ឌណាមួយពេលអ្នកអាន ដើម្បីគូសពណ៌ ឬសរសេរកំណត់ចំណាំ — ទុកសម្រាប់ខ្លួនឯង ចែករំលែកជាមួយអ្នកណែនាំ ឬជាមួយទីតាំងរបស់អ្នក។ |
| From {campus} | ពី {campus} |
| Mine · {n} | របស់ខ្ញុំ · {n} |
| What encouraged us | អ្វីដែលលើកទឹកចិត្តយើង |
| to you | ផ្ញើមកអ្នក |
| From “{title}” | ពី «{title}» |
| Yellow | លឿង |
| Green | បៃតង |
| Blue | ខៀវ |
| Pink | ផ្កាឈូក |

## 118. Santa, books at 50, and the welcome to points

In the holiday season Santa (សាន់តាក្លូស) and his reindeer fly across the screen when the app opens; tapping him gives 5 points; he comes round every few minutes ("Catch Santa" is read aloud by screen readers). The points sheet shows on the first open of each day: your points, then what each thing is worth on the week's board. "Let’s go!" is its closing button.

| English | Khmer (draft) |
|---|---|
| Catch Santa | ចាប់សាន់តាក្លូស |
| Santa is all caught for today. Come back tomorrow! | ថ្ងៃនេះអ្នកចាប់សាន់តាក្លូសគ្រប់ហើយ។ ត្រឡប់មកវិញនៅថ្ងៃស្អែក! |
| Santa needs a minute to warm up — catch him next time! | សាន់តាក្លូសត្រូវការសម្រាកមួយនាទី — ចាប់គាត់នៅពេលក្រោយ! |
| Santa caught | សាន់តាក្លូសដែលចាប់បាន |
| Finish a book | អានសៀវភៅមួយក្បាលចប់ |
| Hold a 1-on-1 | ជួបមួយទល់មួយ |
| Set your three weekly goals | កំណត់គោលដៅទាំងបីប្រចាំសប្ដាហ៍របស់អ្នក |
| Enter your ministry’s numbers | បញ្ចូលលេខនៃកិច្ចការបម្រើរបស់អ្នក |
| Finish a GP Task | បញ្ចប់កិច្ចការ GP មួយ |
| Open the app | បើកកម្មវិធី |
| Tick a habit | គូសទម្លាប់មួយ |
| Catch a snowflake or candy cane | ចាប់ផ្កាព្រិល ឬស្ករដំបង |
| Catch Santa when he flies by | ចាប់សាន់តាក្លូសពេលគាត់ហោះកាត់ |
| Points are here! | ពិន្ទុមកដល់ហើយ! |
| Use the app every day and earn points for the good things you already do. Every Monday the week’s board starts again. | ប្រើកម្មវិធីរាល់ថ្ងៃ ហើយទទួលបានពិន្ទុសម្រាប់កិច្ចការល្អៗដែលអ្នកធ្វើរួចហើយ។ រាល់ថ្ងៃច័ន្ទ តារាងពិន្ទុសប្ដាហ៍ចាប់ផ្ដើមសាជាថ្មី។ |
| Use the app {m} days in a row and get +{n}% on the whole week. | ប្រើកម្មវិធី {m} ថ្ងៃជាប់ៗគ្នា ហើយទទួលបាន +{n}% លើពិន្ទុពេញមួយសប្ដាហ៍។ |
| See this week’s board | មើលតារាងពិន្ទុសប្ដាហ៍នេះ |
| Let’s go! | តោះចាប់ផ្ដើម! |
| Ho ho ho! You caught Santa! +{n} points | ហូ ហូ ហូ! អ្នកចាប់បានសាន់តាក្លូស! +{n} ពិន្ទុ |
| {n} each time you catch him, up to {m} a day | {n} រាល់ពេលអ្នកចាប់គាត់បាន រហូតដល់ {m} ក្នុងមួយថ្ងៃ |
| It’s the holiday season: Santa flies across the screen every few minutes. Tap him to catch him! | នេះជារដូវបុណ្យ៖ សាន់តាក្លូសហោះកាត់អេក្រង់រៀងរាល់ប៉ុន្មាននាទីម្ដង។ ចុចលើគាត់ ដើម្បីចាប់គាត់! |
| Your points this week | ពិន្ទុរបស់អ្នកសប្ដាហ៍នេះ |
| How to earn points | របៀបទទួលបានពិន្ទុ |
| Don’t show this when I open the app | កុំបង្ហាញនេះពេលខ្ញុំបើកកម្មវិធី |
| You can still see how points work on Team → This week. | អ្នកនៅតែអាចមើលរបៀបដែលពិន្ទុដំណើរការ នៅលើ ក្រុម → សប្ដាហ៍នេះ។ |

## 115. GP Tasks: light or dark, the Inbox's This week; the Portal as an app

"Appearance: {mode}" is said when the 🌗 button on GP Tasks is tapped ({mode} is Light, Dark or Auto). "This week" is the Inbox's second switch: every list's tasks for the week, day by day. "Same time as another" is a small tag on a task. The Portal lines are a sheet in the YWAM GP app (☰ → Applications) and a card on the portal's staff side.

| English | Khmer (draft) |
|---|---|
| Appearance: {mode} | រូបរាង៖ {mode} |
| Auto — follows your phone | ស្វ័យប្រវត្តិ — តាមទូរស័ព្ទរបស់អ្នក |
| Every list’s tasks for this week, day by day — so you can see where they pile up. | កិច្ចការប្រចាំសប្ដាហ៍នេះពីបញ្ជីទាំងអស់ ម្ដងមួយថ្ងៃ — ដើម្បីឱ្យអ្នកឃើញថាថ្ងៃណាមានច្រើន។ |
| {n} tasks | កិច្ចការ {n} |
| Nothing due | គ្មានអ្វីត្រូវធ្វើ |
| Same time as another | ម៉ោងដូចគ្នានឹងកិច្ចការមួយទៀត |
| The Portal on your phone | ផតថលនៅលើទូរស័ព្ទរបស់អ្នក |
| The Portal, an app of its own | ផតថល ជាកម្មវិធីដាច់ដោយឡែក |
| The applications, one tap from your Home Screen, with their own icon. The same portal as here. | ពាក្យសុំទាំងអស់ ចុចតែម្ដងពីអេក្រង់ដើម ជាមួយរូបតំណាងផ្ទាល់ខ្លួន។ ជាផតថលដូចគ្នានឹងនៅទីនេះ។ |
| Open the Portal and sign in with Google, as you do here. | បើកផតថល ហើយចូលដោយប្រើ Google ដូចដែលអ្នកធ្វើនៅទីនេះ។ |
| Open the Portal | បើកផតថល |
| Install it like an app, with its own icon — the applications one tap from your Home Screen. | ដំឡើងវាដូចកម្មវិធីមួយ ជាមួយរូបតំណាងផ្ទាល់ខ្លួន — ពាក្យសុំទាំងអស់ ចុចតែម្ដងពីអេក្រង់ដើម។ |


## 119. Getting back in: the admin's sign-in link and the full email

Admin → a person: their whole email with Copy, how they sign in, an Email box in Edit profile, and **Sign-in link** — a one-time link an admin sends by Telegram or WhatsApp. The login screen says to ask for one. Claude's drafts, not yet reviewed.

- Copy this → ចម្លងនេះ
- No email on this profile → ប្រវត្តិរូបនេះគ្មានអ៊ីមែលទេ
- Signs in with Google → ចូលដោយប្រើ Google
- Signs in with an email and password → ចូលដោយប្រើអ៊ីមែល និងពាក្យសម្ងាត់
- Signs in with a username and PIN — not on Google yet → ចូលដោយប្រើឈ្មោះអ្នកប្រើ និង PIN — មិនទាន់ប្រើ Google នៅឡើយ
- Continue with Google finds a profile by this email — put the Gmail they use here. → “បន្តជាមួយ Google” រកប្រវត្តិរូបតាមអ៊ីមែលនេះ — សូមដាក់ Gmail ដែលគាត់ប្រើនៅទីនេះ។
- Sign-in link → តំណសម្រាប់ចូល
- For someone who is locked out or forgot how they sign in. The link signs them in once, on their own phone, then asks them to connect Google. It works for 3 days. Send it to them yourself on Telegram or WhatsApp — only to them. → សម្រាប់អ្នកដែលចូលមិនបាន ឬភ្លេចរបៀបចូល។ តំណនេះនឹងបញ្ចូលគាត់ម្តង នៅលើទូរស័ព្ទរបស់គាត់ផ្ទាល់ រួចសុំឱ្យគាត់ភ្ជាប់ Google។ វាប្រើបានរយៈពេល ៣ ថ្ងៃ។ សូមផ្ញើវាទៅគាត់ដោយខ្លួនឯងតាម Telegram ឬ WhatsApp — ផ្ញើទៅគាត់តែម្នាក់គត់។
- Copy the link → ចម្លងតំណ
- Works once, until {date}. → ប្រើបានតែម្តង រហូតដល់ {date}។
- A link is waiting to be used. Making a new one turns the old one off. → មានតំណមួយកំពុងរង់ចាំប្រើ។ ការបង្កើតតំណថ្មីនឹងបិទតំណចាស់។
- Make a sign-in link → បង្កើតតំណសម្រាប់ចូល
- Another profile already has that email → ប្រវត្តិរូបផ្សេងទៀតមានអ៊ីមែលនោះរួចហើយ
- That email doesn’t look right → អ៊ីមែលនោះហាក់ដូចជាមិនត្រឹមត្រូវ
- Could not make the link → មិនអាចបង្កើតតំណបានទេ
- Sign in to the YWAM GP app → ចូលកម្មវិធី YWAM GP
- Copied → បានចម្លងហើយ
- PIN must be 4 digits → PIN ត្រូវមាន ៤ ខ្ទង់
- PIN reset — tell them the new PIN → បានកំណត់ PIN ថ្មីហើយ — សូមប្រាប់គាត់ពី PIN ថ្មី
- Could not reset PIN → មិនអាចកំណត់ PIN ថ្មីបានទេ
- Not now — go to the app → មិនមែនឥឡូវទេ — ទៅកម្មវិធី
- You’re signed in. → អ្នកបានចូលហើយ។
- That sign-in link has run out. Ask an admin for a new one. → តំណសម្រាប់ចូលនោះផុតកំណត់ហើយ។ សូមសុំតំណថ្មីពីអ្នកគ្រប់គ្រង។
- That sign-in link was already used, or isn’t right. Ask an admin for a new one. → តំណសម្រាប់ចូលនោះត្រូវបានប្រើរួចហើយ ឬមិនត្រឹមត្រូវ។ សូមសុំតំណថ្មីពីអ្នកគ្រប់គ្រង។
- No connection — open the link again when you are online. → គ្មានការតភ្ជាប់ — សូមបើកតំណម្តងទៀត ពេលអ្នកមានអ៊ីនធឺណិត។
- Can’t get in? Message an admin on Telegram or WhatsApp — they can send you a link that signs you straight in, or set a new PIN. → ចូលមិនបាន? សូមផ្ញើសារទៅអ្នកគ្រប់គ្រងតាម Telegram ឬ WhatsApp — គាត់អាចផ្ញើតំណដែលបញ្ចូលអ្នកភ្លាមៗ ឬកំណត់ PIN ថ្មីឱ្យអ្នក។

## 116. My Home: the Library as one row of the summary card

A short line beside 📚 on the dark summary card — very little room. "Read a book" is shown when no book is under way; "Ten minutes · {n} points" sits after it.

| English | Khmer (draft) |
|---|---|
| Read a book | អានសៀវភៅមួយក្បាល |
| Ten minutes · {n} points | ដប់នាទី · {n} ពិន្ទុ |
| Ten minutes | ដប់នាទី |
| {n} of {total} have read it | {n} នាក់ក្នុងចំណោម {total} បានអានវាហើយ |

## 117. My Home: quick apps

A row of small icons at the top of My Home's summary card that each person chooses and arranges (hold an icon, or tap ✎ Edit). "Quick apps" names the row; the rest are on the edit row and the Add sheet.

| English | Khmer (draft) |
|---|---|
| Quick apps | កម្មវិធីរហ័ស |
| Add an app | បន្ថែមកម្មវិធី |
| Arrange your quick apps | រៀបចំកម្មវិធីរហ័សរបស់អ្នក |
| Drag to move · ✕ to take off | អូសដើម្បីផ្លាស់ទី · ✕ ដើម្បីដកចេញ |
| Add a quick app | បន្ថែមកម្មវិធីរហ័ស |
| Everything is on your bar already. | អ្វីៗទាំងអស់មាននៅលើរបាររបស់អ្នករួចហើយ។ |

## 120. My Home: the base at a glance

The fourth figure under the campus's name on My Home's dark card — how many are on campus now (staff here and everyone booked tonight). A short label under a number; very little room.

| English | Khmer (draft) |
|---|---|
| On campus | នៅក្នុងបរិវេណ |

## 121. My Home: arranging the dashboard like a phone's Home Screen

Hold anything on My Home's dark card (or tap its small ✎) and it wiggles: drag to move, ＋ adds widgets and apps, ✕ takes off what you added. The widget names (Streak, Books, Year goals, Days off) sit under a small ring — very little room. "Widgets" and "Apps" head the two lists on the ＋ sheet.

| English | Khmer (draft) |
|---|---|
| Streak | ជាប់ៗគ្នា |
| Widgets | ប្រអប់ព័ត៌មាន |
| Apps | កម្មវិធី |
| Year goals | គោលដៅឆ្នាំ |
| Add to your dashboard | បន្ថែមទៅផ្ទាំងរបស់អ្នក |
| Arrange your dashboard | រៀបចំផ្ទាំងរបស់អ្នក |
| Drag to move · ✕ takes off what you added | អូសដើម្បីផ្លាស់ទី · ✕ ដកចេញនូវអ្វីដែលអ្នកបានបន្ថែម |
| The dashboard is full — take one off first. | ផ្ទាំងពេញហើយ — សូមដកមួយចេញសិន។ |
| Every widget is on your dashboard already. | ប្រអប់ព័ត៌មានទាំងអស់មាននៅលើផ្ទាំងរបស់អ្នករួចហើយ។ |
| Personal days off left | ថ្ងៃឈប់សម្រាកផ្ទាល់ខ្លួននៅសល់ |
| Days in a row | ថ្ងៃជាប់ៗគ្នា |
| Books read | សៀវភៅដែលបានអាន |

A note that slides down from the top when a teammate recommends a book (💌 goes before it).

| English | Khmer (draft) |
|---|---|
| {name} recommends a book to you: {title} | {name} ណែនាំសៀវភៅមួយក្បាលដល់អ្នក៖ {title} |

## 122. The Library: highlighting sentences

The hint on a book's page before anyone has highlighted anything. Sentences are picked by tapping them in the reader.

| English | Khmer (draft) |
|---|---|
| Tap a sentence while you read (tap more to take in the ones next to it) to highlight it or write a note — keep it to yourself, share it with your mentor, or with your campus. | ចុចលើប្រយោគមួយពេលអ្នកកំពុងអាន (ចុចបន្ថែមដើម្បីយកប្រយោគនៅជាប់គ្នា) ដើម្បីគូសពណ៌ ឬសរសេរកំណត់ចំណាំ — ទុកសម្រាប់ខ្លួនឯង ចែករំលែកជាមួយអ្នកណែនាំ ឬជាមួយបរិវេណរបស់អ្នក។ |

## 123. Sign-up in two things, then "Set up my profile"

Making an account is now Google (or an email, username and PIN) and a name. Once an admin approves it, the first sign-in walks the person through campus, ministry, kind of staff, country, mentor and the staff contract, one question a screen. The buttons and headings are short; the choice buttons have little room.

| English | Khmer (draft) |
|---|---|
| They choose their campus and ministry once you say yes. | ពួកគេនឹងជ្រើសបរិវេណ និងកិច្ចការបម្រើរបស់ពួកគេ បន្ទាប់ពីអ្នកយល់ព្រម។ |
| You’re joining {where}. | អ្នកកំពុងចូលរួមជាមួយ {where}។ |
| Just your Google account and your name. Once an admin says yes, the app walks you through the rest. | គ្រាន់តែគណនី Google និងឈ្មោះរបស់អ្នកប៉ុណ្ណោះ។ ពេលអ្នកគ្រប់គ្រងយល់ព្រម កម្មវិធីនឹងនាំអ្នកបំពេញផ្នែកដែលនៅសល់។ |
| Signing up with Google as {email}. | កំពុងចុះឈ្មោះជាមួយ Google ជា {email}។ |
| First and last name | នាមខ្លួន និងនាមត្រកូល |
| No Google account? Use a username and PIN | គ្មានគណនី Google? ប្រើឈ្មោះអ្នកប្រើ និងលេខ PIN |
| Sign up with Google instead | ចុះឈ្មោះជាមួយ Google វិញ |
| Thank you! | អរគុណ! |
| Your profile is made. | ប្រវត្តិរូបរបស់អ្នកត្រូវបានបង្កើតហើយ។ |
| An admin will look at it soon. Once they say yes, sign in the same way — the app will then ask a few short questions to set up your profile. | អ្នកគ្រប់គ្រងនឹងពិនិត្យវាឆាប់ៗនេះ។ ពេលពួកគេយល់ព្រម សូមចូលតាមរបៀបដដែល — បន្ទាប់មកកម្មវិធីនឹងសួរសំណួរខ្លីៗពីរបីដើម្បីរៀបចំប្រវត្តិរូបរបស់អ្នក។ |
| Step {n} of {total} | ជំហាន {n} នៃ {total} |
| Welcome to YWAM GP, {name}! | សូមស្វាគមន៍មកកាន់ YWAM GP, {name}! |
| An admin has said yes to your profile. A few short questions so the app fits you — about a minute. | អ្នកគ្រប់គ្រងបានយល់ព្រមប្រវត្តិរូបរបស់អ្នកហើយ។ សំណួរខ្លីៗពីរបី ដើម្បីឲ្យកម្មវិធីសមនឹងអ្នក — ប្រហែលមួយនាទី។ |
| Let’s start | តោះចាប់ផ្តើម |
| Which campus are you at? | តើអ្នកនៅបរិវេណណា? |
| Where do you serve? | តើអ្នកបម្រើនៅឯណា? |
| Your department and your ministry. This puts your team’s numbers and tasks on your page. | នាយកដ្ឋាន និងកិច្ចការបម្រើរបស់អ្នក។ វាដាក់លេខ និងកិច្ចការរបស់ក្រុមអ្នកនៅលើទំព័ររបស់អ្នក។ |
| Not sure of your ministry yet? Pick your department — you can change it any time in Profile & settings. | មិនទាន់ច្បាស់ពីកិច្ចការបម្រើរបស់អ្នកទេ? សូមជ្រើសនាយកដ្ឋានរបស់អ្នក — អ្នកអាចប្តូរវាបានគ្រប់ពេលនៅក្នុង ប្រវត្តិរូប និងការកំណត់។ |
| A Campus Leadership role waits for an admin to approve it. | តួនាទីក្នុងថ្នាក់ដឹកនាំបរិវេណ ត្រូវរង់ចាំអ្នកគ្រប់គ្រងអនុម័ត។ |
| Role / team (optional) | តួនាទី / ក្រុម (ស្រេចចិត្ត) |
| Where are you from? | តើអ្នកមកពីណា? |
| Who is your mentor? | តើអ្នកណាជាអ្នកណែនាំរបស់អ្នក? |
| Everyone at YWAM GP has a mentor — someone who meets with you twice a month. They see your private weekly check-ins, so pick someone you trust. | អ្នករាល់គ្នានៅ YWAM GP មានអ្នកណែនាំម្នាក់ — ជាអ្នកដែលជួបជាមួយអ្នកពីរដងក្នុងមួយខែ។ ពួកគេឃើញការឆែកប្រចាំសប្តាហ៍ឯកជនរបស់អ្នក ដូច្នេះសូមជ្រើសអ្នកដែលអ្នកទុកចិត្ត។ |
| I don’t know yet — choose later | ខ្ញុំមិនទាន់ដឹងទេ — ជ្រើសពេលក្រោយ |
| Other campus | បរិវេណផ្សេងទៀត |
| They are asked first, and see nothing until they say yes. | ពួកគេត្រូវបានសួរជាមុនសិន ហើយមិនឃើញអ្វីទាំងអស់ រហូតដល់ពួកគេយល់ព្រម។ |
| Your staff contract | កិច្ចសន្យាបុគ្គលិករបស់អ្នក |
| HR fills out your staff contract with you, in person, and you both sign it in the app. | ផ្នែកធនធានមនុស្សបំពេញកិច្ចសន្យាបុគ្គលិកជាមួយអ្នកដោយផ្ទាល់ ហើយអ្នកទាំងពីរចុះហត្ថលេខាលើវាក្នុងកម្មវិធី។ |
| Have you signed your staff contract with HR? | តើអ្នកបានចុះហត្ថលេខាលើកិច្ចសន្យាបុគ្គលិកជាមួយផ្នែកធនធានមនុស្សហើយឬនៅ? |
| Yes, I have | បាទ/ចាស ខ្ញុំបានធ្វើហើយ |
| No problem — tell HR you’re new, and they will set a time to fill it out with you. | មិនអីទេ — ប្រាប់ផ្នែកធនធានមនុស្សថាអ្នកជាបុគ្គលិកថ្មី ហើយពួកគេនឹងកំណត់ពេលដើម្បីបំពេញវាជាមួយអ្នក។ |
| The Child Protection Agreement and any other papers everyone signs are in My contract — you can sign them right after this. | កិច្ចព្រមព្រៀងការពារកុមារ និងឯកសារផ្សេងទៀតដែលអ្នករាល់គ្នាចុះហត្ថលេខា មាននៅក្នុង កិច្ចសន្យារបស់ខ្ញុំ — អ្នកអាចចុះហត្ថលេខាភ្លាមៗបន្ទាប់ពីនេះ។ |
| You’re all set! | អ្នករួចរាល់ហើយ! |
| Your profile is ready. A couple of things to do when you can: | ប្រវត្តិរូបរបស់អ្នករួចរាល់ហើយ។ មានរឿងពីរបីដែលត្រូវធ្វើពេលអ្នកទំនេរ៖ |
| Your Campus Leadership role is waiting for an admin to approve it. | តួនាទីក្នុងថ្នាក់ដឹកនាំបរិវេណរបស់អ្នក កំពុងរង់ចាំអ្នកគ្រប់គ្រងអនុម័ត។ |
| So the team knows your face. | ដើម្បីឲ្យក្រុមស្គាល់មុខអ្នក។ |
| Sign my papers | ចុះហត្ថលេខាលើឯកសាររបស់ខ្ញុំ |
| The Child Protection Agreement and the rest, in My contract. | កិច្ចព្រមព្រៀងការពារកុមារ និងឯកសារផ្សេងទៀត នៅក្នុង កិច្ចសន្យារបស់ខ្ញុំ។ |
| Go to My Home | ទៅកាន់ ទំព័រដើមរបស់ខ្ញុំ |
| Pick your campus | ជ្រើសបរិវេណរបស់អ្នក |
| Pick your department | ជ្រើសនាយកដ្ឋានរបស់អ្នក |
| Pick one | ជ្រើសមួយ |
| Pick your country | ជ្រើសប្រទេសរបស់អ្នក |
| Finish setting up your profile | បញ្ចប់ការរៀបចំប្រវត្តិរូបរបស់អ្នក |
| A few short questions in the YWAM GP app first — then your tasks are here. | សំណួរខ្លីៗពីរបីនៅក្នុងកម្មវិធី YWAM GP ជាមុនសិន — បន្ទាប់មកកិច្ចការរបស់អ្នកនឹងនៅទីនេះ។ |
| That username is taken | ឈ្មោះអ្នកប្រើនេះមានគេប្រើហើយ |
| There’s already a profile with that email — sign in instead. | មានប្រវត្តិរូបមួយប្រើអ៊ីមែលនោះរួចហើយ — សូមចូលវិញ។ |
| Check your details | សូមពិនិត្យព័ត៌មានរបស់អ្នក |

## 124. Signed in to answer the setup questions; the waiting page; Look around (the preview); the dashboard's blocks

A new account is signed in at once to answer the setup questions, then waits on a page that says an admin will look soon. "Look around" opens a preview of the app with made-up people and numbers (only the Library is real); its bar says so on every page. The reading row on My Home is now one that can be added, and the book you were in comes as a note now and then.

| English | Khmer (draft) |
|---|---|
| Opening the preview | កំពុងបើកការមើលជាមុន |
| Look around first — a preview with made-up people and numbers | មើលជុំវិញជាមុនសិន — ការមើលជាមុនដែលមានមនុស្ស និងលេខដែលបង្កើតឡើង |
| Just your Google account and your name — then a few short questions in the app. | គ្រាន់តែគណនី Google និងឈ្មោះរបស់អ្នក — បន្ទាប់មកសំណួរខ្លីៗពីរបីនៅក្នុងកម្មវិធី។ |
| Pick up where you left off: {title} | បន្តពីកន្លែងដែលអ្នកបានឈប់៖ {title} |
| Rows | ជួរ |
| A few short questions so the app fits you — about a minute. Then an admin says yes, and the whole app opens up. | សំណួរខ្លីៗពីរបី ដើម្បីឲ្យកម្មវិធីសមនឹងអ្នក — ប្រហែលមួយនាទី។ បន្ទាប់មកអ្នកគ្រប់គ្រងយល់ព្រម ហើយកម្មវិធីទាំងមូលបើកសម្រាប់អ្នក។ |
| Thank you, {name}! | អរគុណ {name}! |
| Waiting for an admin | កំពុងរង់ចាំអ្នកគ្រប់គ្រង |
| Your profile is ready. An admin will look at it soon — once they say yes, the whole app opens up for you. | ប្រវត្តិរូបរបស់អ្នករួចរាល់ហើយ។ អ្នកគ្រប់គ្រងនឹងពិនិត្យវាឆាប់ៗនេះ — ពេលពួកគេយល់ព្រម កម្មវិធីទាំងមូលនឹងបើកសម្រាប់អ្នក។ |
| Check again | ពិនិត្យម្តងទៀត |
| This is a preview — what you change here isn’t kept. Make a profile to use it for real. | នេះគ្រាន់តែជាការមើលជាមុន — អ្វីដែលអ្នកប្តូរនៅទីនេះមិនត្រូវបានរក្សាទុកទេ។ សូមបង្កើតប្រវត្តិរូប ដើម្បីប្រើវាពិតប្រាកដ។ |
| A preview of the app — the people and numbers are made up. The Library is real. | ការមើលកម្មវិធីជាមុន — មនុស្ស និងលេខត្រូវបានបង្កើតឡើង។ បណ្ណាល័យគឺពិតប្រាកដ។ |
| Chores and cooking | ការងារផ្ទះ និងការចម្អិន |
| The base at a glance | មូលដ្ឋានក្រឡេកមើលភ្លាមៗ |

## 125. Admin in sections; invite links that let new staff straight in

Admin's home is grouped under four headings, each tool with one short line. Admin → Invite staff makes a link (one person or a group, for a few days) that lets someone sign up and be in at once; the sign-up page says who invited them. The chips and the badges have little room.

| English | Khmer (draft) |
|---|---|
| {n} waiting for approval | {n} កំពុងរង់ចាំការអនុម័ត |
| {n} leave requests waiting | សំណើសុំច្បាប់ {n} កំពុងរង់ចាំ |
| Nothing is waiting on you. | គ្មានអ្វីកំពុងរង់ចាំអ្នកទេ។ |
| Invite new staff | អញ្ជើញបុគ្គលិកថ្មី |
| Make a link and send it on WhatsApp or Telegram. Whoever opens it signs up with Google and their name, and is in straight away — no waiting for approval. Then the app asks them a few short questions. | បង្កើតតំណមួយ ហើយផ្ញើវាតាម WhatsApp ឬ Telegram។ អ្នកណាដែលបើកវា ចុះឈ្មោះជាមួយ Google និងឈ្មោះរបស់ពួកគេ ហើយចូលបានភ្លាម — មិនបាច់រង់ចាំការអនុម័តទេ។ បន្ទាប់មកកម្មវិធីសួរពួកគេនូវសំណួរខ្លីៗពីរបី។ |
| Who is it for? | សម្រាប់អ្នកណា? |
| The link works for | តំណនេះប្រើបានរយៈពេល |
| A note for you (optional) | កំណត់ចំណាំសម្រាប់អ្នក (ស្រេចចិត្ត) |
| e.g. Sokha, or the new DTS staff | ឧ. សុខា ឬបុគ្គលិក DTS ថ្មី |
| Making… | កំពុងបង្កើត… |
| Make the invite link | បង្កើតតំណអញ្ជើញ |
| Your invite link | តំណអញ្ជើញរបស់អ្នក |
| One person | មនុស្សម្នាក់ |
| Up to {n} people | រហូតដល់ {n} នាក់ |
| This is the only time the link is shown — copy it now. You can make another any time. | នេះជាពេលតែមួយគត់ដែលតំណត្រូវបានបង្ហាញ — ចម្លងវាឥឡូវនេះ។ អ្នកអាចបង្កើតមួយទៀតបានគ្រប់ពេល។ |
| Invite links | តំណអញ្ជើញ |
| No invite links yet. | មិនទាន់មានតំណអញ្ជើញនៅឡើយទេ។ |
| Used up | ប្រើអស់ហើយ |
| Ended | ផុតកំណត់ |
| Turned off | បានបិទ |
| {n} of {m} used | បានប្រើ {n} នៃ {m} |
| Turn this invite link off? Nobody else can join with it. | បិទតំណអញ្ជើញនេះ? គ្មាននរណាម្នាក់ទៀតអាចចូលរួមតាមវាបានទេ។ |
| {name} invited you to join {where}. Sign up and you’re in — no waiting for approval. | {name} បានអញ្ជើញអ្នកឲ្យចូលរួម {where}។ ចុះឈ្មោះ ហើយអ្នកចូលបានភ្លាម — មិនបាច់រង់ចាំការអនុម័តទេ។ |
| An admin | អ្នកគ្រប់គ្រងម្នាក់ |
| This invite link has already been used. | តំណអញ្ជើញនេះត្រូវបានប្រើរួចហើយ។ |
| This invite link has run out. | តំណអញ្ជើញនេះផុតកំណត់ហើយ។ |
| This invite link was turned off. | តំណអញ្ជើញនេះត្រូវបានបិទ។ |
| This invite link doesn’t work. | តំណអញ្ជើញនេះមិនដំណើរការទេ។ |
| You can still sign up — an admin will then approve you. | អ្នកនៅតែអាចចុះឈ្មោះបាន — បន្ទាប់មកអ្នកគ្រប់គ្រងនឹងអនុម័តអ្នក។ |
| Students & applications | សិស្ស និងពាក្យសុំ |
| Ministries & numbers | កិច្ចការបម្រើ និងលេខ |
| Messages & settings | សារ និងការកំណត់ |
| Invite staff | អញ្ជើញបុគ្គលិក |
| Find anyone — profile, PIN, mentor, leader | ស្វែងរកអ្នកណាម្នាក់ — ប្រវត្តិរូប PIN អ្នកណែនាំ អ្នកដឹកនាំ |
| New sign-ups waiting for a yes | ការចុះឈ្មោះថ្មីកំពុងរង់ចាំការយល់ព្រម |
| A link that lets new staff straight in | តំណដែលអនុញ្ញាតឲ្យបុគ្គលិកថ្មីចូលបានភ្លាម |
| Who walks with whom, and who has nobody | អ្នកណាដើរជាមួយអ្នកណា និងអ្នកណាមិនទាន់មាននរណា |
| Requests waiting, and days used | សំណើកំពុងរង់ចាំ និងថ្ងៃដែលបានប្រើ |
| When a group leaves | ពេលក្រុមមួយចាកចេញ |
| Two profiles that are one person | ប្រវត្តិរូបពីរដែលជាមនុស្សតែម្នាក់ |
| Who is staying, each school, their app | អ្នកណាកំពុងស្នាក់នៅ សាលានីមួយៗ កម្មវិធីរបស់ពួកគេ |
| Who works in applications | អ្នកណាធ្វើការលើពាក្យសុំ |
| What each ministry tracks | អ្វីដែលកិច្ចការបម្រើនីមួយៗតាមដាន |
| Gaps that make the totals wrong | ចន្លោះដែលធ្វើឲ្យលេខសរុបខុស |
| Who uses the app, and how often | អ្នកណាប្រើកម្មវិធី និងញឹកញាប់ប៉ុណ្ណា |
| A message to everyone’s bell | សារមួយទៅកណ្តឹងរបស់អ្នករាល់គ្នា |
| Phone reminders for the app | ការរំលឹកតាមទូរស័ព្ទសម្រាប់កម្មវិធី |
| The campus calendar in the app | ប្រតិទិនបរិវេណនៅក្នុងកម្មវិធី |
| Members, roles and their sign-in | សមាជិក តួនាទី និងការចូលរបស់ពួកគេ |
| A group (up to 10) | ក្រុមមួយ (រហូតដល់ ១០) |
| A big group (up to 30) | ក្រុមធំ (រហូតដល់ ៣០) |
| For {where}. {uses} — until {date}. Anyone who has the link can use it, so send it only to them. | សម្រាប់ {where}។ {uses} — រហូតដល់ {date}។ អ្នកណាដែលមានតំណនេះអាចប្រើវាបាន ដូច្នេះសូមផ្ញើវាតែទៅពួកគេប៉ុណ្ណោះ។ |

## 126. Portal: opening a file; staff ticking a team's document steps

A file (the letter of invitation, a passport…) now opens in a small sheet with Open / Download / Share, because opening it straight in a new tab was blocked on iPhones and inside Messenger. Staff can tick a team's document steps by hand when the team sent them another way; the hints sit beside a step's name and have little room.

| English | Khmer (draft) |
|---|---|
| Download | ទាញយក |
| Share or save to Files | ចែករំលែក ឬរក្សាទុកក្នុង Files |
| Doesn’t open? Tap Download, or Share and save it to Files. Inside Messenger or Facebook, open the portal in Safari or Chrome first. | បើកមិនបាន? ចុច ទាញយក ឬ ចែករំលែក ហើយរក្សាទុកក្នុង Files។ បើអ្នកនៅក្នុង Messenger ឬ Facebook សូមបើកវិបផតថលក្នុង Safari ឬ Chrome ជាមុនសិន។ |
| ticked by staff | បុគ្គលិកបានគូសធីក |
| ticks when you upload it below — or tick it here if you sent it another way | ធីកឯងៗ ពេលអ្នកផ្ទុកវាឡើងខាងក្រោម — ឬធីកនៅទីនេះ បើអ្នកបានផ្ញើវាតាមវិធីផ្សេង |
| ticks when they upload it — or tick it here if they sent it another way | ធីកឯងៗ ពេលពួកគេផ្ទុកវាឡើង — ឬធីកនៅទីនេះ បើពួកគេបានផ្ញើវាតាមវិធីផ្សេង |

## 127. Portal: showing a team the e-visa steps early

A staff tick on a team's record opens "How to apply for your e-visa online" and the e-visa upload before the letter of invitation and the team's documents are in, for a team that has to apply soon. The team sees a line saying the letter will come.

| English | Khmer (draft) |
|---|---|
| Show them the e-visa steps now | បង្ហាញជំហាន e-visa ដល់ពួកគេឥឡូវនេះ |
| they can see how to apply and upload their e-visas, before everything else is in | ពួកគេអាចមើលរបៀបដាក់ពាក្យ និងផ្ទុក e-visa ឡើង មុនពេលអ្វីៗផ្សេងទៀតរួចរាល់ |
| for a team that has to apply soon — before the letter and their documents are in | សម្រាប់ក្រុមដែលត្រូវដាក់ពាក្យឆាប់ៗ — មុនពេលលិខិតអញ្ជើញ និងឯកសាររបស់ពួកគេរួចរាល់ |
| Your letter of invitation will be here as soon as we have it. You can start the e-visa form now and attach the letter when it comes. | លិខិតអញ្ជើញរបស់អ្នកនឹងនៅទីនេះ ភ្លាមៗពេលយើងមានវា។ អ្នកអាចចាប់ផ្តើមបំពេញទម្រង់ e-visa ឥឡូវនេះ ហើយភ្ជាប់លិខិតនៅពេលវាមកដល់។ |

## 128. The e-visa steps opened early: the line at the top of a team's page

Shown at the top of a team's portal page when staff have opened the e-visa steps before the letter of invitation is in, above a button to the steps.

| English | Khmer (draft) |
|---|---|
| You can start your e-visas now. Open “How to apply for your e-visa online” under Where you are — your letter of invitation will follow. | អ្នកអាចចាប់ផ្តើមដាក់ពាក្យសុំ e-visa បានឥឡូវនេះ។ បើក “របៀបដាក់ពាក្យសុំ e-visa តាមអនឡាញ” នៅក្រោម “អ្នកនៅដំណាក់កាលណា” — លិខិតអញ្ជើញរបស់អ្នកនឹងមកតាមក្រោយ។ |

## 129. SR Hospitality: extra spaces, free beds by day, a team's new dates, someone who left

The Overview's "Needs you" and "The next 7 days"; the change cards (a team's dates moved on the portal or in the Teams Database, someone archived — on My Ministry, in SR Hospitality and in the bell); a room's "How many people can sleep here?" and its extra spaces; the Beds tab's Free beds grid and the clearer bed board. The grid's column heading ("Night of") and "free" / "Full" have very little room.

| English | Khmer (draft) |
|---|---|
| SR Hospitality: {name} has left — their bed is free | SR Hospitality៖ {name} បានចាកចេញ — គ្រែរបស់គាត់ទំនេរហើយ |
| SR Hospitality: {name} has new dates, {range} | SR Hospitality៖ {name} មានកាលបរិច្ឆេទថ្មី {range} |
| {n} team cancelled — beds still booked | ក្រុម {n} បានលុបចោល — គ្រែនៅតែកក់ |
| {n} teams cancelled — beds still booked | ក្រុម {n} បានលុបចោល — គ្រែនៅតែកក់ |
| {n} request waiting for beds | សំណើ {n} កំពុងរង់ចាំគ្រែ |
| {n} requests waiting for beds | សំណើ {n} កំពុងរង់ចាំគ្រែ |
| {n} more bookings with beds to pick | ការកក់ {n} ទៀតដែលត្រូវរើសគ្រែ |
| Needs you | ត្រូវការអ្នក |
| Nothing waiting — every request has beds. | គ្មានអ្វីរង់ចាំទេ — សំណើនីមួយៗមានគ្រែហើយ។ |
| The next 7 days | ៧ ថ្ងៃខាងមុខ |
| {name} has left | {name} បានចាកចេញ |
| Their bed is free from today: {beds} | គ្រែរបស់គាត់ទំនេរចាប់ពីថ្ងៃនេះ៖ {beds} |
| Their booking ended today. | ការកក់របស់គាត់បានបញ្ចប់ថ្ងៃនេះ។ |
| new dates | កាលបរិច្ឆេទថ្មី |
| was {range} | ពីមុន {range} |
| Their booking moved with them: {range} | ការកក់របស់ពួកគេបានផ្លាស់តាមពួកគេ៖ {range} |
| Their booking moved with them. | ការកក់របស់ពួកគេបានផ្លាស់តាមពួកគេ។ |
| Not booked yet — book beds for the new dates. | មិនទាន់កក់ទេ — កក់គ្រែសម្រាប់កាលបរិច្ឆេទថ្មី។ |
| Pick beds again — someone else has {beds} on the new nights. | រើសគ្រែម្តងទៀត — មានអ្នកផ្សេងប្រើ {beds} នៅយប់ថ្មីទាំងនោះ។ |
| Changed on the portal by {name} | ផ្លាស់ប្តូរនៅលើវិបផតថលដោយ {name} |
| Changed in the Teams Database by {name} | ផ្លាស់ប្តូរនៅក្នុងមូលដ្ឋានទិន្នន័យក្រុមដោយ {name} |
| Archived by {name} | ដាក់ក្នុងបណ្ណសារដោយ {name} |
| {n} change in SR Hospitality | ការផ្លាស់ប្តូរ {n} នៅក្នុង SR Hospitality |
| {n} changes in SR Hospitality | ការផ្លាស់ប្តូរ {n} នៅក្នុង SR Hospitality |
| Got it, all | យល់ហើយ ទាំងអស់ |
| {b} beds + {s} extra · fits {n} | គ្រែ {b} + បន្ថែម {s} · ដាក់បាន {n} |
| How many people can sleep here? | មនុស្សប៉ុន្មាននាក់អាចដេកនៅទីនេះ? |
| {b} beds + {s} extra spaces | គ្រែ {b} + កន្លែងបន្ថែម {s} |
| One for each bed. Make it bigger to add extra spaces — mattresses, a sofa. | ម្នាក់សម្រាប់គ្រែនីមួយៗ។ ដាក់លេខធំជាងនេះ ដើម្បីបន្ថែមកន្លែង — ពូក សាឡុង។ |
| {n} extra spaces | កន្លែងបន្ថែម {n} |
| Extra space | កន្លែងបន្ថែម |
| extra space | កន្លែងបន្ថែម |
| Leaving that morning | ចាកចេញនៅព្រឹកនោះ |
| free | ទំនេរ |
| Only rooms with a free bed | តែបន្ទប់ដែលមានគ្រែទំនេរ |
| {a} of {b} free | ទំនេរ {a} ក្នុងចំណោម {b} |
| Full | ពេញ |
| Free beds | គ្រែទំនេរ |
| Night of | យប់ |
| All rooms | បន្ទប់ទាំងអស់ |
| Booked, no bed yet | បានកក់ មិនទាន់មានគ្រែ |
| fits {n} | ដាក់បាន {n} |
| How many beds are free each night. Tap a night to see who is in which bed. | គ្រែទំនេរប៉ុន្មានរៀងរាល់យប់។ ចុចលើយប់មួយ ដើម្បីមើលថាអ្នកណានៅគ្រែណា។ |
| All free | ទំនេរទាំងអស់ |
| Some free | ទំនេរខ្លះ |
| This room has {n} beds. To fit fewer, take beds off below. | បន្ទប់នេះមានគ្រែ {n}។ ដើម្បីដាក់តិចជាងនេះ សូមដកគ្រែចេញខាងក្រោម។ |

## 130. The weekly schedules know who is here, day by day; a school is a group in SR Hospitality

The schedule editor's "Who is here this week" note (who leaves or arrives midweek, names taken off last week's copy, names on a day they aren't here), the picker's groups and day notes, a DTS student's arrival day, and a school's request in SR Hospitality. "Leaves {day}" / "Arrives {day}" sit beside a name: very little room.

| English | Khmer (draft) |
|---|---|
| {name}: {n} more students than beds booked | {name}៖ សិស្សច្រើនជាងគ្រែដែលបានកក់ {n} នាក់ |
| {n} still applying | {n} នាក់កំពុងដាក់ពាក្យ |
| {n} on the first day | {n} នាក់នៅថ្ងៃដំបូង |
| here | នៅទីនេះ |
| {n} more students than beds booked ({b} booked) | សិស្សច្រើនជាងគ្រែដែលបានកក់ {n} នាក់ (បានកក់ {b}) |
| Add beds for the new students | បន្ថែមគ្រែសម្រាប់សិស្សថ្មី |
| Leaves {day} | ចាកចេញ {day} |
| Arrives {day} | មកដល់ {day} |
| Here {days} | នៅទីនេះ {days} |
| Not here this week | មិននៅទីនេះសប្តាហ៍នេះ |
| Not here {days} | មិននៅទីនេះ {days} |
| Here part of the week | នៅទីនេះមួយផ្នែកនៃសប្តាហ៍ |
| On leave part of the week | ឈប់សម្រាកមួយផ្នែកនៃសប្តាហ៍ |
| Taken off last week’s copy — not here this week: {names} | បានដកចេញពីច្បាប់ចម្លងសប្តាហ៍មុន — មិននៅទីនេះសប្តាហ៍នេះ៖ {names} |
| Who is here this week | អ្នកណានៅទីនេះសប្តាហ៍នេះ |
| {n} name is on a day they aren’t here — marked in red | ឈ្មោះ {n} ស្ថិតនៅថ្ងៃដែលគាត់មិននៅទីនេះ — សម្គាល់ពណ៌ក្រហម |
| {n} names are on days they aren’t here — marked in red | ឈ្មោះ {n} ស្ថិតនៅថ្ងៃដែលពួកគេមិននៅទីនេះ — សម្គាល់ពណ៌ក្រហម |
| Everyone on the list is here all week. | អ្នករាល់គ្នាក្នុងបញ្ជី នៅទីនេះពេញមួយសប្តាហ៍។ |
| Names typed before ({n}) | ឈ្មោះដែលបានវាយពីមុន ({n}) |
| not here {day} | មិននៅទីនេះ {day} |
| For SR Hospitality’s beds and the weekly schedules. Empty: from the day the school starts. | សម្រាប់គ្រែរបស់ SR Hospitality និងកាលវិភាគប្រចាំសប្តាហ៍។ ទទេ៖ ចាប់ពីថ្ងៃដែលសាលាចាប់ផ្តើម។ |
| Typed before | បានវាយពីមុន |

## 131. Talk it through → tasks: which language you talk in, and when listening stops

In the GP Tasks microphone sheet: a switch for the language the person talks in (it can differ from the app's), a hint for Khmer (on an iPhone, Khmer goes through the Gboard keyboard), and what the sheet says when the phone stops listening. Short lines in a small sheet.

| English | Khmer (draft) |
|---|---|
| I’m talking in | ខ្ញុំកំពុងនិយាយជា |
| iPhone dictation has no Khmer. Install the Gboard keyboard, add Khmer to it, then tap the box and Gboard’s microphone, and talk. | ការនិយាយបញ្ចូលរបស់ iPhone មិនមានភាសាខ្មែរទេ។ សូមដំឡើងក្តារចុច Gboard បន្ថែមភាសាខ្មែរ រួចចុចលើប្រអប់ និងមីក្រូហ្វូនរបស់ Gboard ហើយនិយាយ។ |
| Mixing Khmer and English is fine. Say names and times the way you normally would. | និយាយខ្មែរលាយអង់គ្លេសក៏បាន។ និយាយឈ្មោះ និងម៉ោង ដូចដែលអ្នកនិយាយធម្មតា។ |
| This phone can’t listen here. Tap the box, then the microphone on your keyboard, and talk. | ទូរស័ព្ទនេះមិនអាចស្តាប់នៅទីនេះបានទេ។ សូមចុចលើប្រអប់ រួចចុចមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក ហើយនិយាយ។ |
| I couldn’t hear anything. Tap to talk again, or use the microphone on your keyboard. | ខ្ញុំមិនបានឮអ្វីទេ។ សូមចុចដើម្បីនិយាយម្តងទៀត ឬប្រើមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក។ |
| This phone can’t listen in Khmer. Use the Gboard keyboard’s microphone, or switch to English. | ទូរស័ព្ទនេះមិនអាចស្តាប់ភាសាខ្មែរបានទេ។ សូមប្រើមីក្រូហ្វូនរបស់ក្តារចុច Gboard ឬប្តូរទៅភាសាអង់គ្លេស។ |
| Listening stopped. Tap to talk again, or use the microphone on your keyboard. | ការស្តាប់បានឈប់។ សូមចុចដើម្បីនិយាយម្តងទៀត ឬប្រើមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក។ |

## 132. 360 reviews — asking more people after it has closed

On a 360 review that has closed (or is still open): a button to send it to more people, the form to pick them, and the lines that explain why new answers wait until three are in. The long line is a promise about anonymity — check it first.

| English | Khmer (draft) |
|---|---|
| Ask more people | សួរមនុស្សបន្ថែម |
| You have already seen the results, so the new answers are kept apart and added all together once at least {n} new people have answered. That way nobody’s answer can be picked out. | អ្នកបានឃើញលទ្ធផលរួចហើយ ដូច្នេះចម្លើយថ្មីត្រូវបានទុកដោយឡែក ហើយបញ្ចូលទាំងអស់ព្រមគ្នា នៅពេលមានមនុស្សថ្មីយ៉ាងហោចណាស់ {n} នាក់បានឆ្លើយ។ ធ្វើដូច្នេះ គ្មាននរណាអាចដឹងថាចម្លើយណាជារបស់អ្នកណាទេ។ |
| They get the same questions. You’ll never see who has answered. | ពួកគេទទួលបានសំណួរដូចគ្នា។ អ្នកនឹងមិនឃើញថាអ្នកណាបានឆ្លើយទេ។ |
| Who else to ask | សួរអ្នកណាទៀត |
| That is too many — {n} more at most | ច្រើនពេក — បន្ថែមបានច្រើនបំផុត {n} នាក់ |
| Open again for more people | បើកម្តងទៀតសម្រាប់មនុស្សបន្ថែម |
| {a} of {n} have answered in all{until}. The results below are as they were — the new answers are added when you close it, once at least {m} new people have answered. | សរុប {a} នាក់ក្នុងចំណោម {n} នាក់បានឆ្លើយ{until}។ លទ្ធផលខាងក្រោមនៅដដែល — ចម្លើយថ្មីនឹងត្រូវបញ្ចូលពេលអ្នកបិទវា នៅពេលមានមនុស្សថ្មីយ៉ាងហោចណាស់ {m} នាក់បានឆ្លើយ។ |
| Close it and add the new answers | បិទវា ហើយបញ្ចូលចម្លើយថ្មី |
| Closed with {a} answers. Fewer than {n} can’t be shown without people being able to work out who said what — ask a few more people. | បានបិទដោយមានចម្លើយ {a}។ បើតិចជាង {n} មិនអាចបង្ហាញបានទេ ព្រោះអាចទាយដឹងថាអ្នកណានិយាយអ្វី — សូមសួរមនុស្សបន្ថែមខ្លះទៀត។ |
| 1 new answer is waiting. It is added once at least {n} new people have answered — ask a few more. | មានចម្លើយថ្មី ១ កំពុងរង់ចាំ។ វានឹងត្រូវបញ្ចូលនៅពេលមានមនុស្សថ្មីយ៉ាងហោចណាស់ {n} នាក់បានឆ្លើយ — សូមសួរបន្ថែមខ្លះទៀត។ |
| {a} new answers are waiting. They are added once at least {n} new people have answered — ask a few more. | មានចម្លើយថ្មី {a} កំពុងរង់ចាំ។ វានឹងត្រូវបញ្ចូលនៅពេលមានមនុស្សថ្មីយ៉ាងហោចណាស់ {n} នាក់បានឆ្លើយ — សូមសួរបន្ថែមខ្លះទៀត។ |
| Want more input? You can ask more people, even now it has closed. | ចង់បានមតិបន្ថែម? អ្នកអាចសួរមនុស្សបន្ថែមបាន ទោះបីវាបានបិទហើយក៏ដោយ។ |
| Pick at least {n} new people. | សូមជ្រើសរើសមនុស្សថ្មីយ៉ាងហោចណាស់ {n} នាក់។ |
| That is too many people for one review. | មនុស្សច្រើនពេកសម្រាប់ការវាយតម្លៃមួយ។ |

## 133. The look-through of 22 Nov 2026

Small fixes from a sweep of every screen: Base's Leadership Development line when one school is running, Base Health when nobody has checked in this week yet, and the Admin page for who works in the portal (its heading had no Khmer).

| English | Khmer (draft) |
|---|---|
| {s} school running · {n} enrolled | សាលា {s} កំពុងដំណើរការ · សិស្ស {n} នាក់ចុះឈ្មោះ |
| No check-ins yet this week. | សប្តាហ៍នេះមិនទាន់មានការរាយការណ៍នៅឡើយទេ។ |
| Portal access | សិទ្ធិចូលច្រកទ្វារ |

## 134. A team’s next steps on its portal page

The top of a team’s page lists what is theirs to do now (each with its own button) and what waits on us; the timeline marks a step they can already do with “Do it now”; three step notes are reworded. Button labels are short; the “Waiting on us” lines sit in a small list.

| English | Khmer (draft) |
|---|---|
| Your next steps | ជំហានបន្ទាប់របស់អ្នក |
| Waiting on us | កំពុងរង់ចាំយើង |
| Nothing for you to do right now. | ឥឡូវនេះ មិនមានអ្វីដែលអ្នកត្រូវធ្វើទេ។ |
| Do it now | ធ្វើវាឥឡូវនេះ |
| Open my team | បើកក្រុមរបស់ខ្ញុំ |
| Enter our numbers | បញ្ចូលលេខរបស់យើង |
| Upload passport copies | ផ្ទុកឡើងច្បាប់ចម្លងលិខិតឆ្លងដែន |
| The photo page of every team member’s passport. | ទំព័ររូបថតនៃលិខិតឆ្លងដែនរបស់សមាជិកក្រុមម្នាក់ៗ។ |
| Everyone coming, with a photo of each. | អ្នកដែលនឹងមកទាំងអស់ ព្រមទាំងរូបថតម្នាក់ៗ។ |
| Upload your flight itineraries | ផ្ទុកឡើងកាលវិភាគជើងហោះហើររបស់អ្នក |
| We need them to start your visa process and to pick you up at the airport. Not booked yet? Upload them once you have. | យើងត្រូវការវា ដើម្បីចាប់ផ្តើមដំណើរការទិដ្ឋាការរបស់អ្នក និងដើម្បីទៅទទួលអ្នកនៅព្រលានយន្តហោះ។ មិនទាន់កក់ទេ? សូមផ្ទុកឡើងនៅពេលអ្នកកក់រួច។ |
| Apply for your e-visas | ដាក់ពាក្យសុំ e-visa របស់អ្នក |
| Your letter of invitation and everything else you need is in “How to apply for your e-visa online”. Then upload each approved e-visa. | លិខិតអញ្ជើញរបស់អ្នក និងអ្វីៗផ្សេងទៀតដែលអ្នកត្រូវការ មាននៅក្នុង «របៀបដាក់ពាក្យសុំ e-visa តាមអនឡាញ»។ បន្ទាប់មក សូមផ្ទុកឡើង e-visa នីមួយៗដែលបានអនុម័ត។ |
| Get ready to travel | រៀបចំខ្លួនធ្វើដំណើរ |
| Read and sign the legal documents, and read the Outreach Leader’s Guide. | អាន និងចុះហត្ថលេខាលើឯកសារច្បាប់ ហើយអានមគ្គុទ្ទេសក៍សម្រាប់អ្នកដឹកនាំបេសកកម្ម។ |
| Enter your team’s numbers | បញ្ចូលលេខរបស់ក្រុមអ្នក |
| What your team saw God do here — they go into our Outreach Teams figures. | អ្វីដែលក្រុមរបស់អ្នកបានឃើញព្រះធ្វើនៅទីនេះ — លេខទាំងនេះចូលទៅក្នុងតួលេខក្រុមបេសកកម្មរបស់យើង។ |
| Keep your team’s numbers up to date | ធ្វើបច្ចុប្បន្នភាពលេខរបស់ក្រុមអ្នកជានិច្ច |
| Totals for your whole time with us — add to them as you go. | សរុបសម្រាប់ពេលវេលាទាំងអស់ដែលអ្នកនៅជាមួយយើង — បន្ថែមវាជាបន្តបន្ទាប់។ |
| 1st call: we will message you on {app} to find a time. | ការហៅលើកទី១៖ យើងនឹងផ្ញើសារទៅអ្នកតាម {app} ដើម្បីរកពេលវេលា។ |
| Letter of invitation: we are preparing it. | លិខិតអញ្ជើញ៖ យើងកំពុងរៀបចំវា។ |
| 2nd call: cultural orientation with your whole team — we will message you to set a time. | ការហៅលើកទី២៖ ការណែនាំអំពីវប្បធម៌ជាមួយក្រុមទាំងមូលរបស់អ្នក — យើងនឹងផ្ញើសារទៅអ្នកដើម្បីកំណត់ពេលវេលា។ |
| {n} file in — add the rest | មានឯកសារ {n} ហើយ — សូមបន្ថែមឯកសារដែលនៅសល់ |
| {n} files in — add the rest | មានឯកសារ {n} ហើយ — សូមបន្ថែមឯកសារដែលនៅសល់ |
| Under Your team members: add everyone coming, with a photo of each. We use the names for the cooking and morning chores schedules while you are here. | នៅក្រោម «សមាជិកក្រុមរបស់អ្នក»៖ បន្ថែមអ្នកដែលនឹងមកទាំងអស់ ព្រមទាំងរូបថតម្នាក់ៗ។ យើងប្រើឈ្មោះទាំងនេះសម្រាប់កាលវិភាគចម្អិនអាហារ និងការងារពេលព្រឹក ពេលអ្នកនៅទីនេះ។ |
| From us — we prepare them once your passports, your team’s names and photos, and flights are in. You will find them under Documents and in “How to apply for your e-visa online”. | ពីយើង — យើងរៀបចំវានៅពេលលិខិតឆ្លងដែន ឈ្មោះ និងរូបថតក្រុមរបស់អ្នក និងជើងហោះហើរបានមកដល់។ អ្នកនឹងរកឃើញវានៅក្រោម «ឯកសារ» និងនៅក្នុង «របៀបដាក់ពាក្យសុំ e-visa តាមអនឡាញ»។ |
| A copy of the photo page of every team member’s passport, under Documents. | ច្បាប់ចម្លងទំព័ររូបថតនៃលិខិតឆ្លងដែនរបស់សមាជិកក្រុមម្នាក់ៗ នៅក្រោម «ឯកសារ»។ |
| Your letter of invitation is in — you can apply for your e-visas now. | លិខិតអញ្ជើញរបស់អ្នកបានមកដល់ហើយ — អ្នកអាចដាក់ពាក្យសុំ e-visa ឥឡូវនេះ។ |
| You can start your e-visas now — your letter of invitation will follow. | អ្នកអាចចាប់ផ្តើមដាក់ពាក្យសុំ e-visa ឥឡូវនេះ — លិខិតអញ្ជើញរបស់អ្នកនឹងមកតាមក្រោយ។ |

## 135. The structure whiteboard (Campus Leadership → Structure, Team → Structure)

A quarter of a campus as a tree to pan and zoom: faces dragged from a tray onto departments and ministries, ＋ to add people or a typed-in name, a tap to make someone the leader or move them. Zoom buttons and the tray hint have little room; "See it as a tree" is a button in Team → Structure. "Chart" (តារាង) is the same word Team → Structure already uses.

| English | Khmer (draft) |
|---|---|
| Not on the chart | មិននៅលើតារាង |
| Add to {box} | បន្ថែមទៅ {box} |
| Drop the directors here | ទម្លាក់នាយកនៅទីនេះ |
| Drop staff doing a school here | ទម្លាក់បុគ្គលិកដែលកំពុងរៀនសាលានៅទីនេះ |
| Zoom out | បង្រួម |
| Zoom in | ពង្រីក |
| Fit the whole structure | បង្ហាញរចនាសម្ព័ន្ធទាំងមូល |
| Close full screen | បិទពេញអេក្រង់ |
| Full screen | ពេញអេក្រង់ |
| Saved ✓ | បានរក្សាទុក ✓ |
| Drag a face onto a box. Tap ＋ to add, tap a face for more. | អូសមុខមនុស្សទៅដាក់ក្នុងប្រអប់។ ចុច ＋ ដើម្បីបន្ថែម ចុចលើមុខមនុស្សដើម្បីមើលបន្ថែម។ |
| Pinch or scroll to zoom, drag to move around. | ច្របាច់ ឬរំកិល ដើម្បីពង្រីក អូសដើម្បីផ្លាស់ទី។ |
| Not on the chart yet · {n} | មិនទាន់នៅលើតារាង · {n} |
| Find someone… | ស្វែងរកនរណាម្នាក់… |
| Drop a face here to take them off the chart for this quarter. | ទម្លាក់មុខមនុស្សនៅទីនេះ ដើម្បីដកពួកគេចេញពីតារាងសម្រាប់ត្រីមាសនេះ។ |
| typed in | បានវាយបញ្ចូល |
| Make leader | ធ្វើជាអ្នកដឹកនាំ |
| Take {name} out | ដក {name} ចេញ |
| Not on the chart yet | មិនទាន់នៅលើតារាង |
| Add people | បន្ថែមមនុស្ស |
| Someone not in the app yet | អ្នកដែលមិនទាន់មាននៅក្នុងកម្មវិធី |
| For someone coming this quarter. It is only on this chart. | សម្រាប់អ្នកដែលនឹងមកក្នុងត្រីមាសនេះ។ វាមាននៅលើតារាងនេះតែប៉ុណ្ណោះ។ |
| A {school} student this quarter | សិស្ស {school} ក្នុងត្រីមាសនេះ |
| Not on the chart this quarter | មិននៅលើតារាងក្នុងត្រីមាសនេះ |
| In {box} | នៅក្នុង {box} |
| Not the leader | មិនមែនជាអ្នកដឹកនាំ |
| Make leader of {min} | ធ្វើជាអ្នកដឹកនាំ {min} |
| Move to | ផ្លាស់ទីទៅ |
| Take off the chart this quarter | ដកចេញពីតារាងក្នុងត្រីមាសនេះ |
| Typed-in name | ឈ្មោះដែលបានវាយបញ្ចូល |
| Remove this name | លុបឈ្មោះនេះ |
| Which school is {name} doing? | តើ {name} កំពុងរៀនសាលាណា? |
| For this quarter only. Their profile stays as it is. | សម្រាប់តែត្រីមាសនេះប៉ុណ្ណោះ។ ប្រវត្តិរូបរបស់ពួកគេនៅដដែល។ |
| Only Campus Leadership and admins can change the structure. | មានតែក្រុមដឹកនាំមូលដ្ឋាន និងអ្នកគ្រប់គ្រងប៉ុណ្ណោះ ដែលអាចផ្លាស់ប្តូររចនាសម្ព័ន្ធបាន។ |
| {name} is off the chart for this quarter | {name} ត្រូវបានដកចេញពីតារាងសម្រាប់ត្រីមាសនេះ |
| {name} moved to {box} | {name} បានផ្លាស់ទីទៅ {box} |
| Remove this name from the chart? | លុបឈ្មោះនេះចេញពីតារាងឬ? |
| The structure | រចនាសម្ព័ន្ធ |
| Who is in which department and ministry this quarter, and who leads. Only on this chart — nobody’s profile changes. | នរណានៅផ្នែក និងកិច្ចការបម្រើណាក្នុងត្រីមាសនេះ និងនរណាជាអ្នកដឹកនាំ។ មានតែនៅលើតារាងនេះ — គ្មានប្រវត្តិរូបរបស់នរណាម្នាក់ផ្លាស់ប្តូរទេ។ |
| Starting from the Q{q} {year} structure — your first change makes Q{q2} {year2} its own. | ចាប់ផ្តើមពីរចនាសម្ព័ន្ធ Q{q} {year} — ការផ្លាស់ប្តូរដំបូងរបស់អ្នកធ្វើឲ្យ Q{q2} {year2} មានរចនាសម្ព័ន្ធផ្ទាល់ខ្លួន។ |
| Starting from everyone’s profile — your first change makes Q{q} {year} its own. | ចាប់ផ្តើមពីប្រវត្តិរូបរបស់អ្នករាល់គ្នា — ការផ្លាស់ប្តូរដំបូងរបស់អ្នកធ្វើឲ្យ Q{q} {year} មានរចនាសម្ព័ន្ធផ្ទាល់ខ្លួន។ |
| Start Q{q} {year} again from everyone’s profile | ចាប់ផ្តើម Q{q} {year} ម្តងទៀតពីប្រវត្តិរូបរបស់អ្នករាល់គ្នា |
| Everyone sees this quarter’s structure under Team → Structure. | អ្នករាល់គ្នាមើលឃើញរចនាសម្ព័ន្ធត្រីមាសនេះនៅក្រោម ក្រុម → រចនាសម្ព័ន្ធ។ |
| Put everyone back where their profile says for this quarter? Names typed in stay off the chart. | ដាក់អ្នករាល់គ្នាត្រឡប់ទៅកន្លែងដែលប្រវត្តិរូបរបស់ពួកគេនិយាយសម្រាប់ត្រីមាសនេះឬ? ឈ្មោះដែលបានវាយបញ្ចូលនឹងនៅក្រៅតារាង។ |
| The list | បញ្ជី |
| See it as a tree | មើលជាដើមឈើ |
| Edit Q{q} {year} | កែ Q{q} {year} |

## 136. Finances: the finance tool's tab (Nov 2026)
My Ministry → Finances now has Dashboard · Input · Tasks · OKRs. "Input" is a tab label (very little room).
The finance tool itself (public/finance.html) is English only for now — its Khmer is still to be written.

| English | Khmer (draft) |
|---|---|
| Input | បញ្ចូល |

## 142. The leadership meeting (My Ministry → Campus Leadership → Board → Meeting, Nov 2026)
Campus Leadership's weekly meeting, run one part a screen with a clock: Check-in · Scorecard · Rocks · Headlines · To-dos · Issues · Wrap up. "Rocks" (ថ្មធំ) are the quarter's three to seven priorities; the "scorecard" (តារាងពិន្ទុ) is five to fifteen weekly numbers; "issues" (បញ្ហា) are anything in the way; a "to-do" is a seven-day action. The tab labels and the part names have little room. The two lines under each part's title are coaching — what to do (✓) and what not to do (✗) — and the "Rules of thumb" are training for the team, so their tone matters: plain and kind, not bossy. The line about “Level 10” is fine print about a trademark and must keep “Level 10” and “EOS Worldwide” in Latin letters.

| English | Khmer (draft) |
|---|---|
| Meeting | កិច្ចប្រជុំ |
| Leadership meeting | កិច្ចប្រជុំថ្នាក់ដឹកនាំ |
| Who leads each week | អ្នកដឹកនាំកិច្ចប្រជុំរៀងរាល់សប្តាហ៍ |
| Plan who leads | រៀបចំថាអ្នកណាដឹកនាំ |
| The weekly meeting: who facilitates, who translates, the topics to hit and the announcements. | កិច្ចប្រជុំប្រចាំសប្តាហ៍៖ អ្នកណាដឹកនាំ អ្នកណាបកប្រែ ប្រធានបទដែលត្រូវនិយាយ និងសេចក្តីប្រកាស។ |
| The leadership meeting is for Campus Leadership. | កិច្ចប្រជុំថ្នាក់ដឹកនាំគឺសម្រាប់ថ្នាក់ដឹកនាំសាខា។ |
| Next meeting · {day} {date} | កិច្ចប្រជុំបន្ទាប់ · {day} {date} |
| Nobody is down to lead yet | មិនទាន់មានអ្នកដឹកនាំនៅឡើយ |
| {n} minutes · seven parts · one screen each, with a clock | {n} នាទី · ប្រាំពីរផ្នែក · មួយផ្នែកមួយអេក្រង់ មាននាឡិកា |
| Start the meeting | ចាប់ផ្តើមកិច្ចប្រជុំ |
| Meeting day and minutes | ថ្ងៃប្រជុំ និងចំនួននាទី |
| Something in the way? Add it to the issues list | មានអ្វីរាំងផ្លូវ? បន្ថែមទៅក្នុងបញ្ជីបញ្ហា |
| An issue, a question, an idea… | បញ្ហា សំណួរ ឬគំនិត… |
| {n} on the issues list — the first column of the board. | {n} ក្នុងបញ្ជីបញ្ហា — ជួរទីមួយនៃក្តារ។ |
| Already on the issues list. | មានក្នុងបញ្ជីបញ្ហារួចហើយ។ |
| On the issues list. | បានដាក់ក្នុងបញ្ជីបញ្ហា។ |
| Scorecard | តារាងពិន្ទុ |
| Rocks | ថ្មធំ |
| Headlines | ដំណឹងខ្លីៗ |
| To-dos | កិច្ចការត្រូវធ្វើ |
| Issues | បញ្ហា |
| Wrap up | បិទកិច្ចប្រជុំ |
| Past meetings | កិច្ចប្រជុំកន្លងមក |
| This follows the widely used “Level 10” weekly meeting format. YWAM GP is not affiliated with or endorsed by EOS Worldwide. | នេះធ្វើតាមទម្រង់កិច្ចប្រជុំប្រចាំសប្តាហ៍ “Level 10” ដែលគេប្រើទូទៅ។ YWAM GP មិនមានទំនាក់ទំនងជាមួយ ហើយក៏មិនត្រូវបានគាំទ្រដោយ EOS Worldwide ទេ។ |
| How this meeting works | របៀបដំណើរការកិច្ចប្រជុំនេះ |
| Ninety minutes, the same seven parts every week. The first five are quick reports; the sixth is where the work is done. | កៅសិបនាទី ប្រាំពីរផ្នែកដដែលរៀងរាល់សប្តាហ៍។ ប្រាំផ្នែកដំបូងជារបាយការណ៍ខ្លីៗ ហើយផ្នែកទីប្រាំមួយជាកន្លែងធ្វើការពិតប្រាកដ។ |
| Rules of thumb | ក្បួនងាយចាំ |
| We meet every | យើងប្រជុំរៀងរាល់ថ្ងៃ |
| The plan of who leads follows this day. Weeks already planned move to it. | ផែនការអ្នកដឹកនាំទៅតាមថ្ងៃនេះ។ សប្តាហ៍ដែលបានរៀបចំរួចនឹងប្តូរមកថ្ងៃនេះ។ |
| Minutes for each part | នាទីសម្រាប់ផ្នែកនីមួយៗ |
| W{n} | ស.{n} |
| Off track | មិនដើរតាមផែនការ |
| No number yet | មិនទាន់មានលេខ |
| No goal yet | មិនទាន់មានគោលដៅ |
| Goal {sign} {n} | គោលដៅ {sign} {n} |
| Drop it to Issues | ដាក់ទៅបញ្ជីបញ្ហា |
| Five to fifteen numbers you can count every week. Each has one owner and a goal. Thirteen weeks, the newest first. | លេខប្រាំទៅដប់ប្រាំដែលអាចរាប់បានរៀងរាល់សប្តាហ៍។ លេខនីមួយៗមានម្ចាស់ម្នាក់ និងគោលដៅមួយ។ ដប់បីសប្តាហ៍ ថ្មីបំផុតនៅមុខគេ។ |
| No numbers on the scorecard yet. | មិនទាន់មានលេខក្នុងតារាងពិន្ទុនៅឡើយ។ |
| Add a number | បន្ថែមលេខ |
| What do we count? | យើងរាប់អ្វី? |
| e.g. 1-on-1s held this week | ឧ. ការជួបមួយទល់មួយក្នុងសប្តាហ៍នេះ |
| At least or at most | យ៉ាងតិច ឬយ៉ាងច្រើន |
| At least (≥) | យ៉ាងតិច (≥) |
| At most (≤) | យ៉ាងច្រើន (≤) |
| a number | លេខ |
| Where does the number come from? | លេខនេះបានមកពីណា? |
| We type it each week | យើងវាយបញ្ចូលរៀងរាល់សប្តាហ៍ |
| A ministry’s number | លេខរបស់កិច្ចការបម្រើមួយ |
| — department — | — ផ្នែក — |
| — ministry — | — កិច្ចការបម្រើ — |
| Which number | លេខមួយណា |
| — which number — | — លេខមួយណា — |
| It fills itself in from what that ministry enters each week. | វាបំពេញដោយខ្លួនឯងពីអ្វីដែលកិច្ចការបម្រើនោះបញ្ចូលរៀងរាល់សប្តាហ៍។ |
| Take it off the scorecard | ដកចេញពីតារាងពិន្ទុ |
| The three to seven things that must get done this quarter — each person’s, and the team’s. Rocks sit beside the OKRs; they don’t replace them. | រឿងបីទៅប្រាំពីរដែលត្រូវតែធ្វើឲ្យហើយក្នុងត្រីមាសនេះ — របស់ម្នាក់ៗ និងរបស់ក្រុម។ ថ្មធំនៅក្បែរ OKRs មិនមែនជំនួស OKRs ទេ។ |
| This quarter · Q{q} {year} | ត្រីមាសនេះ · Q{q} {year} |
| Next · Q{q} {year} | បន្ទាប់ · Q{q} {year} |
| No rocks for Q{q} yet. | មិនទាន់មានថ្មធំសម្រាប់ Q{q} នៅឡើយ។ |
| Someone who has left | អ្នកដែលបានចាកចេញ |
| The whole team | ក្រុមទាំងមូល |
| {d} of {n} on track | {d} ក្នុងចំណោម {n} ដើរតាមផែនការ |
| Add a rock | បន្ថែមថ្មធំ |
| The rock | ថ្មធំ |
| e.g. The new dorm is open by the end of the quarter | ឧ. អន្តេវាសិកដ្ឋានថ្មីបើកនៅចុងត្រីមាស |
| Whose is it? | ជារបស់អ្នកណា? |
| Type a name — or leave empty for the whole team | វាយឈ្មោះ — ឬទុកចំហសម្រាប់ក្រុមទាំងមូល |
| Nobody picked: it is the whole team’s rock. | មិនបានជ្រើសនរណាទេ៖ វាជាថ្មធំរបស់ក្រុមទាំងមូល។ |
| A short note (optional) | កំណត់ចំណាំខ្លី (មិនចាំបាច់) |
| What done looks like, or where it stands | ពេលធ្វើហើយមើលទៅយ៉ាងណា ឬឥឡូវដល់ណាហើយ |
| Delete this rock | លុបថ្មធំនេះ |
| Delete this rock? | លុបថ្មធំនេះឬ? |
| One line of good or hard news about our staff or the people we serve. Add them through the week; they are read at the meeting and kept with it. | ដំណឹងល្អ ឬដំណឹងពិបាកមួយបន្ទាត់អំពីបុគ្គលិករបស់យើង ឬមនុស្សដែលយើងបម្រើ។ បន្ថែមពេញមួយសប្តាហ៍ ហើយនឹងត្រូវអានក្នុងកិច្ចប្រជុំ និងរក្សាទុកជាមួយកិច្ចប្រជុំនោះ។ |
| No headlines yet this week. | សប្តាហ៍នេះមិនទាន់មានដំណឹងខ្លីៗទេ។ |
| Good news | ដំណឹងល្អ |
| Hard news | ដំណឹងពិបាក |
| A headline, in one line | ដំណឹងមួយ ក្នុងមួយបន្ទាត់ |
| A to-do: one action, one person, seven days | កិច្ចការមួយ៖ ទង្វើមួយ មនុស្សម្នាក់ ប្រាំពីរថ្ងៃ |
| A to-do is one action for one person, due in seven days. These are the tasks on the board’s cards — the same ones as in GP Tasks. | កិច្ចការត្រូវធ្វើគឺទង្វើមួយសម្រាប់មនុស្សម្នាក់ ត្រូវហើយក្នុងប្រាំពីរថ្ងៃ។ ទាំងនេះជាកិច្ចការនៅលើកាតរបស់ក្តារ — ដូចគ្នានឹងក្នុង GP Tasks។ |
| Last week’s to-dos | កិច្ចការត្រូវធ្វើពីសប្តាហ៍មុន |
| {d} of {n} done | ធ្វើហើយ {d} ក្នុងចំណោម {n} |
| We aim for nine in ten done. | យើងចង់ឲ្យធ្វើហើយប្រាំបួនក្នុងដប់។ |
| Nothing was due this week. | សប្តាហ៍នេះគ្មានអ្វីដល់ពេលកំណត់ទេ។ |
| Carry it on a week | បន្តមួយសប្តាហ៍ទៀត |
| Carried on a week. | បានបន្តមួយសប្តាហ៍ទៀត។ |
| {n} more are not due yet. | {n} ទៀតមិនទាន់ដល់ពេលកំណត់ទេ។ |
| A new to-do | កិច្ចការថ្មី |
| It lands in that person’s GP Tasks, due in seven days. | វានឹងចូលក្នុង GP Tasks របស់អ្នកនោះ ត្រូវហើយក្នុងប្រាំពីរថ្ងៃ។ |
| No meetings on record yet. End a meeting and it is kept here. | មិនទាន់មានកិច្ចប្រជុំកត់ត្រាទុកទេ។ ពេលបញ្ចប់កិច្ចប្រជុំមួយ វានឹងរក្សាទុកនៅទីនេះ។ |
| How we rated our meetings | របៀបដែលយើងដាក់ពិន្ទុកិច្ចប្រជុំរបស់យើង |
| There | មានវត្តមាន |
| {n} of {m} minutes | {n} ក្នុងចំណោម {m} នាទី |
| Issues solved | បញ្ហាដែលបានដោះស្រាយ |
| New to-dos | កិច្ចការថ្មី |
| To tell our teams | ត្រូវប្រាប់ក្រុមរបស់យើង |
| Part {n} of {m} | ផ្នែកទី {n} ក្នុងចំណោម {m} |
| This part | ផ្នែកនេះ |
| The whole meeting | កិច្ចប្រជុំទាំងមូល |
| End the meeting | បញ្ចប់កិច្ចប្រជុំ |
| Next: {part} | បន្ទាប់៖ {part} |
| Started by mistake? Cancel this meeting | ចាប់ផ្តើមដោយច្រឡំ? បោះបង់កិច្ចប្រជុំនេះ |
| Who is here? | អ្នកណាមានវត្តមាន? |
| The issue on the table | បញ្ហាដែលកំពុងពិភាក្សា |
| Identify | កំណត់ |
| What is the real issue underneath? One sentence. | បញ្ហាពិតប្រាកដនៅពីក្រោមគឺអ្វី? មួយប្រយោគ។ |
| The real issue is… | បញ្ហាពិតប្រាកដគឺ… |
| Discuss | ពិភាក្សា |
| Everyone says what they think, once. No repeating, no side roads. | ម្នាក់ៗនិយាយអ្វីដែលខ្លួនគិត ម្តងគត់។ កុំនិយាយដដែលៗ កុំចេញក្រៅរឿង។ |
| Solve | ដោះស្រាយ |
| Decide. Write the decision, and a to-do for whoever acts on it. | សម្រេចចិត្ត។ សរសេរការសម្រេចចិត្ត និងកិច្ចការមួយសម្រាប់អ្នកដែលត្រូវធ្វើ។ |
| We decided… | យើងបានសម្រេចថា… |
| Solved — write it on the card | ដោះស្រាយហើយ — សរសេរលើកាត |
| Not today — back to the list | មិនមែនថ្ងៃនេះទេ — ត្រឡប់ទៅបញ្ជី |
| The issues list | បញ្ជីបញ្ហា |
| {n} picked of 3 | បានជ្រើស {n} ក្នុងចំណោម 3 |
| Tap the three that matter most, in order. Then work on number 1. | ចុចលើបញ្ហាបីដែលសំខាន់បំផុត តាមលំដាប់។ រួចធ្វើការលើលេខ 1។ |
| Nothing on the issues list. Add what is in the way. | គ្មានអ្វីក្នុងបញ្ជីបញ្ហាទេ។ បន្ថែមអ្វីដែលរាំងផ្លូវ។ |
| From today’s topics | ពីប្រធានបទថ្ងៃនេះ |
| Work on number 1: {title} | ធ្វើការលើលេខ 1៖ {title} |
| Solved today · {n} | ដោះស្រាយថ្ងៃនេះ · {n} |
| New to-dos · {n} | កិច្ចការថ្មី · {n} |
| None yet. Read back who is doing what. | មិនទាន់មានទេ។ អានឡើងវិញថាអ្នកណាធ្វើអ្វី។ |
| What do we need to tell our teams? | យើងត្រូវប្រាប់អ្វីដល់ក្រុមរបស់យើង? |
| One message, in one line | សារមួយ ក្នុងមួយបន្ទាត់ |
| Rate the meeting, 1 to 10 | ដាក់ពិន្ទុកិច្ចប្រជុំ ពី 1 ដល់ 10 |
| Average {n} | មធ្យម {n} |
| Did we start and end on time, stay on track, and solve what mattered? Under 8: say in a sentence what would make it better. | តើយើងចាប់ផ្តើម និងបញ្ចប់ទាន់ម៉ោង មិនចេញក្រៅរឿង ហើយដោះស្រាយអ្វីដែលសំខាន់ឬទេ? ក្រោម 8៖ សូមនិយាយមួយប្រយោគថាអ្វីនឹងធ្វើឲ្យវាប្រសើរជាង។ |
| Write the issue first. | សូមសរសេរបញ្ហាជាមុនសិន។ |
| Pick the department, the ministry and the number. | សូមជ្រើសផ្នែក កិច្ចការបម្រើ និងលេខ។ |
| Take this number off the scorecard? Its weeks of numbers go with it. | ដកលេខនេះចេញពីតារាងពិន្ទុឬ? លេខប្រចាំសប្តាហ៍របស់វានឹងបាត់ទៅជាមួយ។ |
| Scorecard: {name} | តារាងពិន្ទុ៖ {name} |
| Rock off track: {title} | ថ្មធំមិនដើរតាមផែនការ៖ {title} |
| Not done: {text} | មិនទាន់ធ្វើ៖ {text} |
| Write the to-do first. | សូមសរសេរកិច្ចការជាមុនសិន។ |
| Meeting to-dos | កិច្ចការពីកិច្ចប្រជុំ |
| Added — it is in their GP Tasks. | បានបន្ថែម — វានៅក្នុង GP Tasks របស់ពួកគេ។ |
| A meeting is already going — you’ve joined it. | កិច្ចប្រជុំមួយកំពុងដំណើរការ — អ្នកបានចូលរួមហើយ។ |
| Checking… | កំពុងពិនិត្យ… |
| Cancel this meeting? Nothing is recorded. The to-dos and cards already made stay. | បោះបង់កិច្ចប្រជុំនេះឬ? គ្មានអ្វីត្រូវបានកត់ត្រាទេ។ កិច្ចការ និងកាតដែលបានបង្កើតរួចនៅដដែល។ |
| Meeting ended — it is in Past meetings. | កិច្ចប្រជុំបានបញ្ចប់ — វានៅក្នុងកិច្ចប្រជុំកន្លងមក។ |
| Three at a time. Tap one to take it off first. | បីក្នុងមួយពេល។ សូមចុចលើមួយដើម្បីដកចេញសិន។ |
| Write the decision first. | សូមសរសេរការសម្រេចចិត្តជាមុនសិន។ |
| Solved. On to the next. | ដោះស្រាយហើយ។ ទៅបញ្ហាបន្ទាប់។ |
| That’s the most this list can hold. | បញ្ជីនេះពេញហើយ។ |
| The meeting has already ended. | កិច្ចប្រជុំបានបញ្ចប់រួចហើយ។ |
| This number fills itself in. | លេខនេះបំពេញដោយខ្លួនឯង។ |
| Type a number. | សូមវាយលេខ។ |
| One piece of good news each — one from home, one from the work. Half a minute a person. | ម្នាក់ៗចែករំលែកដំណឹងល្អ — មួយពីផ្ទះ មួយពីការងារ។ កន្លះនាទីម្នាក់។ |
| No updates and no problems yet. This part is only for arriving. | កុំទាន់រាយការណ៍ ឬលើកបញ្ហា។ ផ្នែកនេះគ្រាន់តែសម្រាប់មកជួបជុំគ្នា។ |
| Read each number and say only “on track” or “off track”. | អានលេខនីមួយៗ ហើយនិយាយតែ “ដើរតាមផែនការ” ឬ “មិនដើរតាមផែនការ”។ |
| No explaining and no fixing here. If a number is off, drop it to Issues and keep going. | កុំពន្យល់ ហើយកុំដោះស្រាយនៅទីនេះ។ បើលេខណាមិនដល់គោលដៅ សូមដាក់ទៅបញ្ជីបញ្ហា រួចបន្តទៅមុខ។ |
| Each owner says “on track” or “off track” for each of their rocks. | ម្ចាស់ម្នាក់ៗនិយាយថា “ដើរតាមផែនការ” ឬ “មិនដើរតាមផែនការ” សម្រាប់ថ្មធំនីមួយៗរបស់ខ្លួន។ |
| No stories. A rock that is off track goes to Issues. | កុំរៀបរាប់វែង។ ថ្មធំដែលមិនដើរតាមផែនការ ត្រូវដាក់ទៅបញ្ជីបញ្ហា។ |
| One line each: good news or hard news about our staff and the people we serve. | ម្នាក់មួយបន្ទាត់៖ ដំណឹងល្អ ឬដំណឹងពិបាកអំពីបុគ្គលិករបស់យើង និងមនុស្សដែលយើងបម្រើ។ |
| If a headline needs a conversation, drop it to Issues. | បើដំណឹងណាត្រូវការពិភាក្សា សូមដាក់ទៅបញ្ជីបញ្ហា។ |
| Go down last week’s list: done, or not done. We aim for nine in ten done. | មើលបញ្ជីសប្តាហ៍មុនម្តងមួយៗ៖ ធ្វើហើយ ឬមិនទាន់ធ្វើ។ យើងចង់ឲ្យធ្វើហើយប្រាំបួនក្នុងដប់។ |
| No reasons needed. Not done: carry it on a week, or drop it to Issues. | មិនចាំបាច់ប្រាប់ហេតុផលទេ។ មិនទាន់ធ្វើ៖ បន្តមួយសប្តាហ៍ទៀត ឬដាក់ទៅបញ្ជីបញ្ហា។ |
| Pick the three that matter most. Then one at a time: name the real issue, talk it through, decide. | ជ្រើសបញ្ហាបីដែលសំខាន់បំផុត។ រួចម្តងមួយៗ៖ ប្រាប់បញ្ហាពិតប្រាកដ ពិភាក្សា ហើយសម្រេចចិត្ត។ |
| Don’t start at the top of the list, and don’t work on three at once. One issue, one decision, then the next. | កុំចាប់ផ្តើមពីលើគេក្នុងបញ្ជី ហើយកុំធ្វើបីក្នុងពេលតែមួយ។ បញ្ហាមួយ ការសម្រេចចិត្តមួយ រួចទៅបញ្ហាបន្ទាប់។ |
| Read back the new to-dos, agree what to tell our teams, and each rate the meeting from 1 to 10. | អានកិច្ចការថ្មីឡើងវិញ ព្រមព្រៀងគ្នាថាត្រូវប្រាប់អ្វីដល់ក្រុមរបស់យើង ហើយម្នាក់ៗដាក់ពិន្ទុកិច្ចប្រជុំពី 1 ដល់ 10។ |
| End on time, even with issues left. They wait on the list for next week. | បញ្ចប់ទាន់ម៉ោង ទោះនៅសល់បញ្ហាក៏ដោយ។ វានៅរង់ចាំក្នុងបញ្ជីសម្រាប់សប្តាហ៍ក្រោយ។ |
| Same day, same time, every week. Put it in the calendar once and guard it. | ថ្ងៃដដែល ម៉ោងដដែល រៀងរាល់សប្តាហ៍។ ដាក់ក្នុងប្រតិទិនម្តង ហើយការពារពេលនោះ។ |
| Start on time and end on time, whoever is missing. | ចាប់ផ្តើមទាន់ម៉ោង និងបញ្ចប់ទាន់ម៉ោង ទោះខ្វះនរណាក៏ដោយ។ |
| One person leads and keeps the clock. The leader moves the meeting on; they don’t have to have the answers. | មនុស្សម្នាក់ដឹកនាំ និងមើលម៉ោង។ អ្នកដឹកនាំជំរុញកិច្ចប្រជុំទៅមុខ មិនចាំបាច់មានចម្លើយទាំងអស់ទេ។ |
| The first parts are reporting, kept short. Most of the meeting is for solving issues. | ផ្នែកដំបូងៗជាការរាយការណ៍ ធ្វើឲ្យខ្លី។ កិច្ចប្រជុំភាគច្រើនគឺសម្រាប់ដោះស្រាយបញ្ហា។ |
| A scorecard number is something you can count every week that tells you early how things are going. Each has one owner and a goal. | លេខក្នុងតារាងពិន្ទុគឺជាអ្វីដែលអាចរាប់បានរៀងរាល់សប្តាហ៍ ដែលប្រាប់យើងឲ្យដឹងមុនថាការងារដើរយ៉ាងណា។ លេខនីមួយៗមានម្ចាស់ម្នាក់ និងគោលដៅមួយ។ |
| A rock is one of the three to seven things that must get done this quarter. Each has one owner. Everyone knows everyone’s rocks. | ថ្មធំគឺជារឿងមួយក្នុងចំណោមបីទៅប្រាំពីរដែលត្រូវតែធ្វើឲ្យហើយក្នុងត្រីមាសនេះ។ នីមួយៗមានម្ចាស់ម្នាក់។ គ្រប់គ្នាដឹងពីថ្មធំរបស់គ្រប់គ្នា។ |
| A to-do is one small action for one person, due in seven days. | កិច្ចការត្រូវធ្វើគឺទង្វើតូចមួយសម្រាប់មនុស្សម្នាក់ ត្រូវហើយក្នុងប្រាំពីរថ្ងៃ។ |
| An issue is anything in the way: a problem, a question, an idea. Add it to the list the moment you think of it, any day of the week. | បញ្ហាគឺអ្វីក៏ដោយដែលរាំងផ្លូវ៖ បញ្ហា សំណួរ ឬគំនិត។ បន្ថែមទៅក្នុងបញ្ជីភ្លាមៗពេលនឹកឃើញ ថ្ងៃណាក៏បាន។ |
| To solve an issue: say the real issue in one sentence, let everyone speak once, then decide and write down who does what. | ដើម្បីដោះស្រាយបញ្ហា៖ និយាយបញ្ហាពិតប្រាកដក្នុងមួយប្រយោគ ឲ្យម្នាក់ៗនិយាយម្តង រួចសម្រេចចិត្ត ហើយសរសេរថាអ្នកណាធ្វើអ្វី។ |

## 140. The Worship rota (My Ministry → Worship, ☰ → Worship rota, Nov 2026)
Youth Education › Worship plans its four weekly services: who leads, sings and plays, the setlist, and after each service whether it happened and how many came. Tabs: This week · Rota · Team · Songs · Dashboard. "Filled" and the week strip labels have very little room. Role names (Worship leader, Vocals, Keys…) sit in a narrow column. "You’re on {role} — {service}" is one line on My Home's card; {service} is the service's own name as the team typed it (English). Draft translations by Claude.

| English | Khmer (draft) |
|---|---|
| Worship rota | កាលវិភាគក្រុមថ្វាយបង្គំ |
| Services held, attendance, practice hours, musicians in training and our own songs count themselves from the rota. Enter the rest here. | កម្មវិធីដែលបានធ្វើ ចំនួនអ្នកចូលរួម ម៉ោងហាត់ តន្ត្រីករកំពុងហ្វឹកហាត់ និងបទចម្រៀងផ្ទាល់ខ្លួនរបស់យើង រាប់ដោយខ្លួនឯងពីកាលវិភាគ។ សូមបញ្ចូលលេខដែលនៅសល់នៅទីនេះ។ |
| Songs | បទចម្រៀង |
| The worship rota is for the worship team. | កាលវិភាគក្រុមថ្វាយបង្គំគឺសម្រាប់ក្រុមថ្វាយបង្គំ។ |
| Couldn’t load the worship rota. | មិនអាចបើកកាលវិភាគក្រុមថ្វាយបង្គំបានទេ។ |
| {n} of {total} services filled | កម្មវិធី {n} ក្នុងចំណោម {total} មានអ្នកបម្រើគ្រប់ហើយ |
| Not this week | មិនមានសប្តាហ៍នេះ |
| Filled | គ្រប់ហើយ |
| Setlist | បញ្ជីបទចម្រៀង |
| After the service | ក្រោយកម្មវិធី |
| It happened | បានធ្វើ |
| It didn’t happen | មិនបានធ្វើ |
| How many came | មានមនុស្សមកប៉ុន្មាននាក់ |
| Hours practising (optional) | ម៉ោងហាត់ (មិនចាំបាច់) |
| Published — the campus can see it | បានផ្សាយ — មនុស្សទាំងអស់នៅមូលដ្ឋានអាចមើលឃើញ |
| Draft — only the worship team sees it | សេចក្តីព្រាង — មានតែក្រុមថ្វាយបង្គំទេដែលមើលឃើញ |
| The week of {date} | សប្តាហ៍ចាប់ពី {date} |
| Nobody is on this week yet. Fill it in on the Rota tab. | មិនទាន់មាននរណាម្នាក់នៅសប្តាហ៍នេះទេ។ សូមបំពេញនៅផ្ទាំង កាលវិភាគ។ |
| Edit this week’s rota | កែកាលវិភាគសប្តាហ៍នេះ |
| Services held, how many came and practice hours fill in Worship’s numbers by themselves. | កម្មវិធីដែលបានធ្វើ ចំនួនអ្នកមក និងម៉ោងហាត់ បំពេញលេខរបស់ក្រុមថ្វាយបង្គំដោយខ្លួនឯង។ |
| Plays {role} | លេង {role} |
| Worship team | ក្រុមថ្វាយបង្គំ |
| away that day | មិននៅថ្ងៃនោះ |
| Not happening this week | មិនមានសប្តាហ៍នេះទេ |
| Or type a guest’s name | ឬវាយឈ្មោះភ្ញៀវ |
| Note for the team | កំណត់ចំណាំសម្រាប់ក្រុម |
| ＋ Add a song from the library | ＋ បន្ថែមបទចម្រៀងពីបណ្ណាល័យបទចម្រៀង |
| Add songs on the Songs tab, then pick them here. | បន្ថែមបទចម្រៀងនៅផ្ទាំង បទចម្រៀង រួចជ្រើសរើសវានៅទីនេះ។ |
| Notes for the team | កំណត់ចំណាំសម្រាប់ក្រុម |
| Published | បានផ្សាយ |
| Draft | សេចក្តីព្រាង |
| Week of {date} | សប្តាហ៍ចាប់ពី {date} |
| That week is too far ahead — plan up to eight weeks at a time. | សប្តាហ៍នោះឆ្ងាយពេក — រៀបចំបានរហូតដល់ប្រាំបីសប្តាហ៍ម្តង។ |
| Copy the week of {date} | ចម្លងសប្តាហ៍ចាប់ពី {date} |
| Publish this week | ផ្សាយសប្តាហ៍នេះ |
| Every change is saved as you go. Until it is published only the worship team sees the week. | រាល់ការផ្លាស់ប្តូរត្រូវបានរក្សាទុកភ្លាមៗ។ រហូតដល់វាត្រូវបានផ្សាយ មានតែក្រុមថ្វាយបង្គំទេដែលមើលឃើញសប្តាហ៍នេះ។ |
| Services and roles | កម្មវិធី និងតួនាទី |
| The services each week starts with, and the roles on them | កម្មវិធីដែលសប្តាហ៍នីមួយៗចាប់ផ្តើមជាមួយ និងតួនាទីក្នុងកម្មវិធីទាំងនោះ |
| Services | កម្មវិធី |
| Remove this service | ដកកម្មវិធីនេះចេញ |
| Add a service | បន្ថែមកម្មវិធី |
| Roles | តួនាទី |
| several people | មនុស្សច្រើននាក់ |
| Add a role | បន្ថែមតួនាទី |
| Changes apply to weeks not started yet. A week already made keeps its own services. | ការផ្លាស់ប្តូរប្រើសម្រាប់សប្តាហ៍ដែលមិនទាន់បានចាប់ផ្តើម។ សប្តាហ៍ដែលបានធ្វើរួច រក្សាកម្មវិធីរបស់វាដដែល។ |
| The ministry’s musicians and the roles each can play. The ones who play a role come first when you fill it. | តន្ត្រីកររបស់កិច្ចការបម្រើ និងតួនាទីដែលម្នាក់ៗអាចលេងបាន។ អ្នកដែលលេងតួនាទីមួយនឹងបង្ហាញមុនគេ ពេលអ្នកបំពេញវា។ |
| in training | កំពុងហ្វឹកហាត់ |
| Nobody on the team yet. | មិនទាន់មាននរណាម្នាក់នៅក្នុងក្រុមទេ។ |
| {n} in training — Musicians in Training counts itself from this list. | {n} នាក់កំពុងហ្វឹកហាត់ — តន្ត្រីករកំពុងហ្វឹកហាត់ រាប់ដោយខ្លួនឯងពីបញ្ជីនេះ។ |
| Recorded | បានថត |
| Written | បានសរសេរ |
| Our own song | បទចម្រៀងផ្ទាល់ខ្លួនរបស់យើង |
| Add a song | បន្ថែមបទចម្រៀង |
| Find a song | ស្វែងរកបទចម្រៀង |
| No songs yet. Add the ones the team plays. | មិនទាន់មានបទចម្រៀងទេ។ សូមបន្ថែមបទដែលក្រុមលេង។ |
| Songs of our own: when one is written, recorded or uploaded, Worship’s song numbers count it in that week. | បទចម្រៀងផ្ទាល់ខ្លួនរបស់យើង៖ ពេលបទមួយត្រូវបានសរសេរ ថត ឬដាក់ឡើង លេខបទចម្រៀងរបស់ក្រុមថ្វាយបង្គំរាប់វានៅសប្តាហ៍នោះ។ |
| Key | គន្លឹះភ្លេង |
| Link to chords, lyrics or a video | តំណទៅអាកដ ទំនុកច្រៀង ឬវីដេអូ |
| One of our own songs | ជាបទចម្រៀងផ្ទាល់ខ្លួនរបស់យើង |
| Services held | កម្មវិធីដែលបានធ្វើ |
| Average attendance | ចំនួនអ្នកចូលរួមជាមធ្យម |
| Practice hours | ម៉ោងហាត់ |
| Weeks fully filled | សប្តាហ៍ដែលមានអ្នកបម្រើគ្រប់ |
| Who served | អ្នកដែលបានបម្រើ |
| {n} times | {n} ដង |
| Nobody yet this year. | មិនទាន់មាននរណាម្នាក់នៅឆ្នាំនេះទេ។ |
| Songs used most | បទចម្រៀងដែលប្រើច្រើនជាងគេ |
| No setlists yet this year. | មិនទាន់មានបញ្ជីបទចម្រៀងនៅឆ្នាំនេះទេ។ |
| This week’s worship rota isn’t out yet. | កាលវិភាគក្រុមថ្វាយបង្គំសប្តាហ៍នេះមិនទាន់ចេញនៅឡើយទេ។ |
| Open on My Ministry | បើកនៅក្នុង ការបម្រើរបស់ខ្ញុំ |
| You’re on {role} — {service} | អ្នកនៅលើ {role} — {service} |
| You’re on {n} worship services this week | អ្នកបម្រើក្នុងកម្មវិធីថ្វាយបង្គំ {n} នៅសប្តាហ៍នេះ |
| Today: you’re on {role} — {service} | ថ្ងៃនេះ៖ អ្នកនៅលើ {role} — {service} |
| Tomorrow: you’re on {role} — {service} | ថ្ងៃស្អែក៖ អ្នកនៅលើ {role} — {service} |
| That week is already published. | សប្តាហ៍នោះត្រូវបានផ្សាយរួចហើយ។ |
| They are on the team already. | ពួកគេនៅក្នុងក្រុមរួចហើយ។ |
| Give the song a title. | សូមដាក់ចំណងជើងបទចម្រៀង។ |
| That service hasn’t happened yet. | កម្មវិធីនោះមិនទាន់បានធ្វើនៅឡើយទេ។ |
| Check the numbers. | សូមពិនិត្យលេខឡើងវិញ។ |
| Keep at least one service. | សូមរក្សាទុកកម្មវិធីយ៉ាងហោចណាស់មួយ។ |
| {name} is already on {service}. Add them here too? | {name} មាននៅក្នុង {service} រួចហើយ។ បន្ថែមគាត់នៅទីនេះដែរឬ? |
| {name} is away that day. Add them anyway? | {name} មិននៅថ្ងៃនោះទេ។ នៅតែបន្ថែមគាត់ឬ? |
| Take this week down? The campus won’t see it until it is published again. | ដកសប្តាហ៍នេះចេញ? មូលដ្ឋាននឹងមិនឃើញវាទេ រហូតដល់វាត្រូវបានផ្សាយម្តងទៀត។ |
| Remove this service? Weeks already made keep it. | ដកកម្មវិធីនេះចេញ? សប្តាហ៍ដែលបានធ្វើរួចនៅរក្សាវាដដែល។ |
| New service | កម្មវិធីថ្មី |
| New role | តួនាទីថ្មី |
| Saved. | បានរក្សាទុក។ |
| Take {name} off the worship team? | ដក {name} ចេញពីក្រុមថ្វាយបង្គំ? |
| Remove this song from the library? | ដកបទចម្រៀងនេះចេញពីបណ្ណាល័យបទចម្រៀង? |
| Worship leader | អ្នកដឹកនាំថ្វាយបង្គំ |
| Vocals | អ្នកច្រៀង |
| Keys | ក្តារចុច |
| Acoustic guitar | ហ្គីតាសូរស័ព្ទ |
| Electric guitar | ហ្គីតាអគ្គិសនី |
| Bass | បាស |
| Drums | ស្គរ |
| Sound | សំឡេង |
| Slides/projection | ស្លាយ/ម៉ាស៊ីនបញ្ចាំង |

## 139. The school tool (YDC on My Ministry, Nov 2026)
My Ministry → YDC: Today (taking the roll) · Students · Tests · Payments · Dashboard. Used by teachers on a phone.
"Here / Absent / Late" sit on small face tiles in the roll — very little room. "Term" was drafted as ឆមាស (semester);
check whether the school says វគ្គ or ត្រីមាស instead. Fee words: "Sponsored — free", "A discount", "Full fee".

| English | Khmer (draft) |
|---|---|
| Payments | ការបង់ប្រាក់ |
| No class | គ្មានថ្នាក់ |
| Add a name first. | សូមបញ្ចូលឈ្មោះជាមុនសិន។ |
| Pick a class. | សូមជ្រើសរើសថ្នាក់។ |
| Pick a location. | សូមជ្រើសរើសទីតាំង។ |
| That date can’t be used. | មិនអាចប្រើកាលបរិច្ឆេទនោះបានទេ។ |
| Say what the test is out of. | សូមប្រាប់ពិន្ទុពេញនៃការប្រឡង។ |
| Add the subject. | សូមបញ្ចូលមុខវិជ្ជា។ |
| Pick what the payment is for. | សូមជ្រើសរើសថាការបង់ប្រាក់នេះសម្រាប់អ្វី។ |
| Pick a student. | សូមជ្រើសរើសសិស្ស។ |
| That is still in use, so it can’t be deleted. | វានៅតែកំពុងប្រើ ដូច្នេះមិនអាចលុបបានទេ។ |
| Only the ministry’s leaders can change the set-up. | មានតែអ្នកដឹកនាំកិច្ចការបម្រើប៉ុណ្ណោះ ដែលអាចកែការរៀបចំបាន។ |
| That list is full. | បញ្ជីនោះពេញហើយ។ |
| That photo is too large. | រូបថតនោះធំពេក។ |
| That photo couldn’t be read. | មិនអាចអានរូបថតនោះបានទេ។ |
| You can’t open this school. | អ្នកមិនអាចបើកសាលានេះបានទេ។ |
| {n} roll saved on this phone — it will send when you’re online. | វត្តមាន {n} បានរក្សាទុកនៅលើទូរស័ព្ទនេះ — វានឹងផ្ញើនៅពេលអ្នកមានអ៊ីនធឺណិត។ |
| No classes yet | មិនទាន់មានថ្នាក់នៅឡើយ |
| Add your locations and classes first — then students, the roll and tests. | សូមបញ្ចូលទីតាំង និងថ្នាក់ជាមុនសិន — បន្ទាប់មកសិស្ស វត្តមាន និងការប្រឡង។ |
| Ask the ministry’s leader to set up the locations and classes. | សូមសុំអ្នកដឹកនាំកិច្ចការបម្រើ ឲ្យរៀបចំទីតាំង និងថ្នាក់។ |
| Set up the school | រៀបចំសាលា |
| Take the roll | ស្រង់វត្តមាន |
| No students in this class yet. | មិនទាន់មានសិស្សក្នុងថ្នាក់នេះទេ។ |
| {p} here · {a} absent · {l} late | មក {p} · អវត្តមាន {a} · មកយឺត {l} |
| Everyone starts as here. Tap a face: absent, then late, then here again. | ដំបូងគ្រប់គ្នាមានវត្តមាន។ ចុចលើមុខ៖ អវត្តមាន បន្ទាប់មកមកយឺត រួចមានវត្តមានវិញ។ |
| Absent | អវត្តមាន |
| Late | មកយឺត |
| Save the roll again | រក្សាទុកវត្តមានម្តងទៀត |
| Save the roll | រក្សាទុកវត្តមាន |
| A roll is saved for this day — saving again replaces it. | វត្តមានសម្រាប់ថ្ងៃនេះបានរក្សាទុកហើយ — ការរក្សាទុកម្តងទៀតនឹងជំនួសវា។ |
| Saved on this phone — will send when online. | បានរក្សាទុកនៅលើទូរស័ព្ទនេះ — នឹងផ្ញើនៅពេលមានអ៊ីនធឺណិត។ |
| Roll saved ✓ | បានរក្សាទុកវត្តមាន ✓ |
| Search a name or village | ស្វែងរកឈ្មោះ ឬភូមិ |
| All classes | ថ្នាក់ទាំងអស់ |
| No students yet — add the first one. | មិនទាន់មានសិស្សទេ — បន្ថែមសិស្សដំបូង។ |
| Left the school · {n} | បានឈប់រៀន · {n} |
| That student isn’t here any more. | សិស្សនោះលែងមាននៅទីនេះហើយ។ |
| Take a new photo | ថតរូបថ្មី |
| Attendance | វត្តមាន |
| Days absent | ថ្ងៃអវត្តមាន |
| Test average | ពិន្ទុមធ្យមនៃការប្រឡង |
| Sex | ភេទ |
| Date of birth | ថ្ងៃខែឆ្នាំកំណើត |
| Village | ភូមិ |
| Guardian’s phone | លេខទូរស័ព្ទអាណាព្យាបាល |
| Sponsored — free | មានអ្នកឧបត្ថម្ភ — ឥតគិតថ្លៃ |
| Discount: {amt} | បញ្ចុះតម្លៃ៖ {amt} |
| Full fee | តម្លៃពេញ |
| Report card | ព្រឹត្តិបត្រពិន្ទុ |
| In discipleship | កំពុងទទួលការបង្ហាត់បង្រៀនជាសិស្ស |
| Brought to a local church | បាននាំទៅព្រះវិហារក្នុងតំបន់ |
| Salvation | ការសង្គ្រោះ |
| Baptism | ពិធីជ្រមុជទឹក |
| Faith and life | ជំនឿ និងជីវិត |
| Salvations, baptisms, discipleship and church count in the ministry’s numbers by these dates. | ការសង្គ្រោះ ពិធីជ្រមុជទឹក ការបង្ហាត់សិស្ស និងព្រះវិហារ រាប់ក្នុងលេខរបស់កិច្ចការបម្រើតាមកាលបរិច្ឆេទទាំងនេះ។ |
| No test scores yet. | មិនទាន់មានពិន្ទុប្រឡងទេ។ |
| Record a payment | កត់ត្រាការបង់ប្រាក់ |
| Receipt | បង្កាន់ដៃ |
| No payments yet. | មិនទាន់មានការបង់ប្រាក់ទេ។ |
| Delete this student | លុបសិស្សនេះ |
| New test | ការប្រឡងថ្មី |
| The students do the test on paper; type each score here. Pass mark: {pm}%. | សិស្សប្រឡងលើក្រដាស បន្ទាប់មកវាយបញ្ចូលពិន្ទុនីមួយៗនៅទីនេះ។ ពិន្ទុជាប់៖ {pm}%។ |
| No tests yet. | មិនទាន់មានការប្រឡងទេ។ |
| avg {a}% · {p} of {n} passed | មធ្យម {a}% · ជាប់ {p} ក្នុងចំណោម {n} |
| No scores yet | មិនទាន់មានពិន្ទុ |
| Set the fee in ⚙️ Set up the school to see who still owes. | កំណត់តម្លៃសិក្សានៅក្នុង ⚙️ រៀបចំសាលា ដើម្បីមើលថាអ្នកណានៅជំពាក់។ |
| The fee isn’t set yet — the ministry’s leader sets it. | តម្លៃសិក្សាមិនទាន់កំណត់ទេ — អ្នកដឹកនាំកិច្ចការបម្រើជាអ្នកកំណត់។ |
| Still owed | នៅជំពាក់ |
| Paid in {month} | បានបង់ក្នុង {month} |
| Nobody owes anything for this. | គ្មាននរណាជំពាក់សម្រាប់នេះទេ។ |
| paid {amt} | បានបង់ {amt} |
| Record | កត់ត្រា |
| Latest payments | ការបង់ប្រាក់ចុងក្រោយ |
| That payment isn’t here any more. | ការបង់ប្រាក់នោះលែងមាននៅទីនេះហើយ។ |
| Paid on | បង់នៅថ្ងៃ |
| Received by | ទទួលដោយ |
| Delete this payment | លុបការបង់ប្រាក់នេះ |
| {pct}% · here {h} of {n} days, late {l} | {pct}% · មក {h} ក្នុង {n} ថ្ងៃ មកយឺត {l} |
| Test | ការប្រឡង |
| Score | ពិន្ទុ |
| Pass | ជាប់ |
| No tests in these dates. | គ្មានការប្រឡងក្នុងកាលបរិច្ឆេទទាំងនេះទេ។ |
| The school at a glance | សាលាដោយសង្ខេប |
| Attendance this month | វត្តមានខែនេះ |
| Students by location | សិស្សតាមទីតាំង |
| Missed 3 classes or more in a row | អវត្តមាន ៣ ដងឬច្រើនជាងនេះជាប់ៗគ្នា |
| Nobody — everyone has been coming. | គ្មាននរណាទេ — គ្រប់គ្នាបានមករៀន។ |
| Test results this year | លទ្ធផលប្រឡងឆ្នាំនេះ |
| The average score each month, and how many passed. | ពិន្ទុមធ្យមប្រចាំខែ និងចំនួនអ្នកជាប់។ |
| At a local church | នៅព្រះវិហារក្នុងតំបន់ |
| Parties | ពិធីជប់លៀង |
| Competitions | ការប្រកួត |
| This year’s fruit · {y} | ផលផ្លែឆ្នាំនេះ · {y} |
| These, the days with classes, students enrolled and tests count themselves into the ministry’s numbers — nobody types them. | លេខទាំងនេះ ថ្ងៃមានថ្នាក់ សិស្សចុះឈ្មោះ និងការប្រឡង រាប់ចូលក្នុងលេខរបស់កិច្ចការបម្រើដោយខ្លួនឯង — គ្មាននរណាត្រូវវាយបញ្ចូលទេ។ |
| Parties and competitions | ពិធីជប់លៀង និងការប្រកួត |
| {n} classes | {n} ថ្នាក់ |
| Add a class | បន្ថែមថ្នាក់ |
| Add a location first. | សូមបន្ថែមទីតាំងជាមុនសិន។ |
| Fee and pass mark | តម្លៃសិក្សា និងពិន្ទុជាប់ |
| Fee (US$) | តម្លៃសិក្សា (ដុល្លារ) |
| The fee is for | តម្លៃសិក្សានេះសម្រាប់ |
| Each month | ប្រចាំខែ |
| Each term | ប្រចាំឆមាស |
| Pass mark (%) | ពិន្ទុជាប់ (%) |
| Terms | ឆមាស |
| Add a term | បន្ថែមឆមាស |
| Edit the location | កែទីតាំង |
| Edit the class | កែថ្នាក់ |
| Edit the student | កែព័ត៌មានសិស្ស |
| Test scores | ពិន្ទុប្រឡង |
| Add a party or competition | បន្ថែមពិធីជប់លៀង ឬការប្រកួត |
| Class name or level | ឈ្មោះថ្នាក់ ឬកម្រិត |
| Location | ទីតាំង |
| Teacher | គ្រូ |
| Name in Khmer | ឈ្មោះជាភាសាខ្មែរ |
| Name in English letters | ឈ្មោះជាអក្សរឡាតាំង |
| Class | ថ្នាក់ |
| Not said | មិនបានប្រាប់ |
| A discount | បញ្ចុះតម្លៃ |
| They pay (US$) | គេបង់ (ដុល្លារ) |
| In the school | កំពុងរៀន |
| Left the school | បានឈប់រៀន |
| Left on | ឈប់នៅថ្ងៃ |
| Take their photo once they’re saved. | ថតរូបគេ បន្ទាប់ពីរក្សាទុករួច។ |
| Subject | មុខវិជ្ជា |
| Out of | ពិន្ទុពេញ |
| Scores | ពិន្ទុ |
| Leave a box empty for someone who was absent. | ទុកប្រអប់ឲ្យទទេ សម្រាប់អ្នកដែលអវត្តមាន។ |
| Photos of the marked papers | រូបថតក្រដាសប្រឡងដែលបានកែ |
| For the month | សម្រាប់ខែ |
| Party | ពិធីជប់លៀង |
| Competition | ការប្រកួត |
| Photo saved ✓ | បានរក្សាទុករូបថត ✓ |
| Take this photo off? | ដករូបថតនេះចេញ? |
| {n} scores are more than the test is out of. | ពិន្ទុ {n} លើសពិន្ទុពេញនៃការប្រឡង។ |
| Delete this for good? | លុបនេះជាអចិន្ត្រៃយ៍? |

## 138. Intercession: Wednesdays, prayer needs and the fast (Nov 2026)
Youth Education › Intercession on My Ministry (Wednesdays · 21-day fast · Requests · Dashboard), the page for everyone ("Wednesday intercession", from ☰ → Prayer and search), the fast in ☰ and the bell. Check first the privacy promise about who fasts ("Only you see that you joined…") and the health note. "Wednesdays", "21-day fast" and "Dashboard" are tab labels (very little room). Fasting is ការតមអាហារ; intercession ការអធិស្ឋានអង្វរ. The 21 themes of the fast template are in public/teams/25-intercession.js (ICP_FAST_TPL), English and Khmer side by side — please read those too.

| English | Khmer (draft) |
|---|---|
| Send a need to Wednesday intercession | ផ្ញើតម្រូវការអធិស្ឋានទៅការអធិស្ឋានអង្វរថ្ងៃពុធ |
| Prayer meetings, prayer hours, ministries covered and testimonies count themselves from the Wednesdays and the fast — enter the director’s weekly score here. | ការប្រជុំអធិស្ឋាន ម៉ោងអធិស្ឋាន កិច្ចការបម្រើដែលបានអធិស្ឋានឲ្យ និងទីបន្ទាល់ រាប់ដោយខ្លួនឯងពីថ្ងៃពុធ និងការតមអាហារ — សូមបញ្ចូលពិន្ទុប្រចាំសប្តាហ៍របស់នាយកនៅទីនេះ។ |
| Wednesday intercession | ការអធិស្ឋានអង្វរថ្ងៃពុធ |
| Wednesdays | ថ្ងៃពុធ |
| 21-day fast | ការតមអាហារ ២១ ថ្ងៃ |
| Couldn’t load intercession. | មិនអាចផ្ទុកការអធិស្ឋានអង្វរបានទេ។ |
| How was Wednesday {date}? | ថ្ងៃពុធ {date} យ៉ាងម៉េចដែរ? |
| Say if it happened, how many came and how long — the ministry’s numbers count themselves from it. | ប្រាប់ថាវាបានធ្វើឬអត់ មានប៉ុន្មាននាក់មក និងរយៈពេលប៉ុន្មាន — លេខរបស់កិច្ចការបម្រើរាប់ដោយខ្លួនឯងពីវា។ |
| Record it | កត់ត្រាវា |
| The next Wednesdays | ថ្ងៃពុធខាងមុខ |
| Earlier Wednesdays ({n}) | ថ្ងៃពុធមុនៗ ({n}) |
| Didn’t happen | មិនបានធ្វើ |
| Worship: {who} | ការថ្វាយបង្គំ៖ {who} |
| {n} came | {n} នាក់បានមក |
| {n} h | {n} ម៉ោង |
| Not planned yet | មិនទាន់បានរៀបចំផែនការនៅឡើយ |
| {n} prayer needs sent for this day | តម្រូវការអធិស្ឋាន {n} ត្រូវបានផ្ញើសម្រាប់ថ្ងៃនេះ |
| Plan it | រៀបចំផែនការ |
| Copy the plan from {date} | ចម្លងផែនការពី {date} |
| Who leads | អ្នកណាដឹកនាំ |
| …or type a name (a guest) | …ឬវាយឈ្មោះ (ភ្ញៀវ) |
| Focus or theme | ចំណុចផ្តោត ឬប្រធានបទ |
| Scripture (the reference) | បទគម្ពីរ (ឯកសារយោង) |
| e.g. Isaiah 62:6-7 | ឧ. អេសាយ ៦២:៦-៧ |
| Worship team | ក្រុមថ្វាយបង្គំ |
| Ministries we pray for | កិច្ចការបម្រើដែលយើងអធិស្ឋានឲ្យ |
| {n} chosen | បានជ្រើស {n} |
| Other needs | តម្រូវការផ្សេងទៀត |
| e.g. rain for the farmers | ឧ. ភ្លៀងសម្រាប់កសិករ |
| {n} prayer needs sent for this day — see Requests | តម្រូវការអធិស្ឋាន {n} ត្រូវបានផ្ញើសម្រាប់ថ្ងៃនេះ — មើលសំណើ |
| Did it happen? | តើវាបានធ្វើឬទេ? |
| How many came | មានប៉ុន្មាននាក់មក |
| How long (hours) | រយៈពេល (ម៉ោង) |
| Answered-prayer testimonies | ទីបន្ទាល់អំពីការអធិស្ឋានដែលបានឆ្លើយតប |
| What did God do? | តើព្រះបានធ្វើអ្វីខ្លះ? |
| Remove this plan | ដកផែនការនេះចេញ |
| Send a prayer need to Wednesday intercession | ផ្ញើតម្រូវការអធិស្ឋានទៅការអធិស្ឋានអង្វរថ្ងៃពុធ |
| What should we pray for? | តើយើងគួរអធិស្ឋានឲ្យអ្វី? |
| For which ministry (optional) | សម្រាប់កិច្ចការបម្រើណា (ស្រេចចិត្ត) |
| Not for one ministry | មិនមែនសម្រាប់កិច្ចការបម្រើតែមួយ |
| For which Wednesday | សម្រាប់ថ្ងៃពុធណា |
| The next Wednesday — {date} | ថ្ងៃពុធខាងមុខ — {date} |
| Only the intercession team sees it | មានតែក្រុមអធិស្ឋានអង្វរទេដែលឃើញវា |
| To share a request with everyone and see who prays, use Prayer. | ដើម្បីចែករំលែកសំណើជាមួយគ្រប់គ្នា ហើយឃើញអ្នកដែលអធិស្ឋាន សូមប្រើ ការអធិស្ឋាន។ |
| Prayed | បានអធិស្ឋាន |
| Needs I sent | តម្រូវការដែលខ្ញុំបានផ្ញើ |
| Waiting to be prayed for · {n} | កំពុងរង់ចាំការអធិស្ឋាន · {n} |
| No prayer needs waiting. Anyone on staff can send one from ☰ → Prayer. | គ្មានតម្រូវការអធិស្ឋានកំពុងរង់ចាំទេ។ បុគ្គលិកណាក៏អាចផ្ញើបានពី ☰ → ការអធិស្ឋាន។ |
| Prayed for and answered ({n}) | បានអធិស្ឋាន និងបានឆ្លើយតប ({n}) |
| Starts {date} | ចាប់ផ្តើម {date} |
| Ended {date} | បានបញ្ចប់ {date} |
| Day {n} of {days} | ថ្ងៃទី {n} នៃ {days} |
| Today’s focus | ចំណុចផ្តោតថ្ងៃនេះ |
| Day 1’s focus | ចំណុចផ្តោតថ្ងៃទី ១ |
| Praying together today | អធិស្ឋានជាមួយគ្នាថ្ងៃនេះ |
| Join the fast — what kind of fast? | ចូលរួមការតមអាហារ — តមបែបណា? |
| Anyone with a health condition, or who is pregnant or nursing, should choose a partial fast or ask a doctor first. | អ្នកដែលមានបញ្ហាសុខភាព ឬកំពុងមានផ្ទៃពោះ ឬបំបៅកូន គួរជ្រើសរើសការតមដោយផ្នែក ឬសួរគ្រូពេទ្យជាមុនសិន។ |
| Only you see that you joined and what you chose. The intercession team sees how many, never who. | មានតែអ្នកទេដែលឃើញថាអ្នកបានចូលរួម និងអ្វីដែលអ្នកបានជ្រើស។ ក្រុមអធិស្ឋានអង្វរឃើញតែចំនួន មិនដែលឃើញថាជានរណាទេ។ |
| You joined: {kind} | អ្នកបានចូលរួម៖ {kind} |
| Leave the fast | ចាកចេញពីការតមអាហារ |
| Days done · {n} of {days} | ថ្ងៃដែលបានធ្វើ · {n} នៃ {days} |
| Day {n} | ថ្ងៃទី {n} |
| Every day’s focus | ចំណុចផ្តោតរាល់ថ្ងៃ |
| Praying together | អធិស្ឋានជាមួយគ្នា |
| Plan a fast | រៀបចំការតមអាហារ |
| No fast planned yet. Plan one — a 21-day fast and prayer in January, or any length from 7 to 40 days — and everyone on the campus can join it. | មិនទាន់មានការតមអាហារដែលបានរៀបចំនៅឡើយ។ សូមរៀបចំមួយ — ការតមអាហារ និងអធិស្ឋាន ២១ ថ្ងៃនៅខែមករា ឬរយៈពេលពី ៧ ដល់ ៤០ ថ្ងៃ — ហើយគ្រប់គ្នានៅមូលដ្ឋានអាចចូលរួមបាន។ |
| Joined | បានចូលរួម |
| Prayed today | បានអធិស្ឋានថ្ងៃនេះ |
| Days ticked | ថ្ងៃដែលបានគូស |
| Gatherings held | ការជួបជុំដែលបានធ្វើ |
| Edit the fast | កែសម្រួលការតមអាហារ |
| 21-day fast and prayer | ការតមអាហារ និងអធិស្ឋាន ២១ ថ្ងៃ |
| How many days | ប៉ុន្មានថ្ងៃ |
| Theme | ប្រធានបទ |
| Each day’s focus | ចំណុចផ្តោតនៃថ្ងៃនីមួយៗ |
| Fill in our 21 themes | បំពេញប្រធានបទ ២១ របស់យើង |
| Focus | ចំណុចផ្តោត |
| A note (optional) | កំណត់ចំណាំ (ស្រេចចិត្ត) |
| Hours | ម៉ោង |
| Add a gathering | បន្ថែមការជួបជុំ |
| One every day | មួយរាល់ថ្ងៃ |
| Wednesdays held | ថ្ងៃពុធដែលបានធ្វើ |
| Average attendance | ចំនួនអ្នកចូលរួមជាមធ្យម |
| Prayer hours | ម៉ោងអធិស្ឋាន |
| Ministries covered | កិច្ចការបម្រើដែលបានអធិស្ឋានឲ្យ |
| Testimonies | ទីបន្ទាល់ |
| Needs answered | តម្រូវការដែលបានឆ្លើយតប |
| This year · {year} | ឆ្នាំនេះ · {year} |
| Prayer meetings, prayer hours, ministries covered and testimonies count themselves from the Wednesdays and the fast’s gatherings. Only the director’s weekly score is typed, on Numbers. | ការប្រជុំអធិស្ឋាន ម៉ោងអធិស្ឋាន កិច្ចការបម្រើដែលបានអធិស្ឋានឲ្យ និងទីបន្ទាល់ រាប់ដោយខ្លួនឯងពីថ្ងៃពុធ និងការជួបជុំនៃការតមអាហារ។ មានតែពិន្ទុប្រចាំសប្តាហ៍របស់នាយកទេដែលត្រូវវាយបញ្ចូល នៅលើ លេខ។ |
| Every Wednesday the intercession team prays for the base and its ministries. Send them a need, and join the fast when there is one. | រៀងរាល់ថ្ងៃពុធ ក្រុមអធិស្ឋានអង្វរអធិស្ឋានឲ្យមូលដ្ឋាន និងកិច្ចការបម្រើរបស់វា។ សូមផ្ញើតម្រូវការទៅពួកគេ ហើយចូលរួមការតមអាហារនៅពេលមាន។ |
| Open Intercession on My Ministry | បើកការអធិស្ឋានអង្វរនៅលើកិច្ចការបម្រើរបស់ខ្ញុំ |
| The next Wednesday | ថ្ងៃពុធខាងមុខ |
| Day {n} of {title}: {focus} | ថ្ងៃទី {n} នៃ {title}៖ {focus} |
| {title} starts {date} — join in | {title} ចាប់ផ្តើម {date} — សូមចូលរួម |
| {title} is on — join in | {title} កំពុងប្រព្រឹត្តទៅ — សូមចូលរួម |
| Only the intercession team can change this. | មានតែក្រុមអធិស្ឋានអង្វរទេដែលអាចផ្លាស់ប្តូរវាបាន។ |
| Give the fast a title. | សូមដាក់ចំណងជើងឲ្យការតមអាហារ។ |
| A fast is 7 to 40 days. | ការតមអាហារមានរយៈពេលពី ៧ ដល់ ៤០ ថ្ងៃ។ |
| Check the date. | សូមពិនិត្យកាលបរិច្ឆេទ។ |
| Write the need first. | សូមសរសេរតម្រូវការជាមុនសិន។ |
| This fast has ended. | ការតមអាហារនេះបានបញ្ចប់ហើយ។ |
| Copied — change what you need | បានចម្លង — សូមកែអ្វីដែលអ្នកត្រូវការ |
| Remove this Wednesday’s plan? | ដកផែនការថ្ងៃពុធនេះចេញ? |
| Sent to the intercession team 🙏 | បានផ្ញើទៅក្រុមអធិស្ឋានអង្វរ 🙏 |
| How was it answered? (optional) | តើវាត្រូវបានឆ្លើយតបយ៉ាងដូចម្តេច? (ស្រេចចិត្ត) |
| Delete this prayer need? | លុបតម្រូវការអធិស្ឋាននេះ? |
| You joined the fast 🙏 | អ្នកបានចូលរួមការតមអាហារ 🙏 |
| Leave the fast? Your ticked days go too. | ចាកចេញពីការតមអាហារ? ថ្ងៃដែលអ្នកបានគូសក៏នឹងបាត់ដែរ។ |
| Delete this fast? Everyone who joined it is taken off too. | លុបការតមអាហារនេះ? អ្នកដែលបានចូលរួមក៏ត្រូវដកចេញដែរ។ |
| Replace the days you have filled in with our themes? | ជំនួសថ្ងៃដែលអ្នកបានបំពេញដោយប្រធានបទរបស់យើង? |
| Full fast | តមអាហារទាំងស្រុង |
| Partial fast (Daniel fast) | តមអាហារដោយផ្នែក (តមបែបដានីយ៉ែល) |
| One meal a day | ញ៉ាំអាហារមួយពេលក្នុងមួយថ្ងៃ |
| Media and social media | ប្រព័ន្ធផ្សព្វផ្សាយ និងបណ្តាញសង្គម |

## 137. The structure whiteboard: View / Edit, and the schools running each quarter (My Ministry → Structure)

The View / Edit switch above the board, the line under it, and the row of schools to tick while editing. "View" and "Edit" reuse existing words.

| English | Khmer (draft) |
|---|---|
| Looking only — nobody moves. Tap Edit to make changes. | មើលប៉ុណ្ណោះ — គ្មាននរណាម្នាក់ត្រូវបានផ្លាស់ទីទេ។ ចុច កែសម្រួល ដើម្បីធ្វើការផ្លាស់ប្តូរ។ |
| View or edit | មើល ឬកែសម្រួល |
| none | គ្មាន |
| Which schools run in Q{q} {year}? | តើសាលាណាខ្លះដំណើរការនៅ Q{q} {year}? |
| Editing: drag faces, tap ＋ to add, tap a face for more. | កំពុងកែសម្រួល៖ អូសមុខមនុស្ស ចុច ＋ ដើម្បីបន្ថែម ចុចមុខមនុស្សដើម្បីមើលបន្ថែម។ |
| Viewing: move around and zoom — nobody can be moved by accident. | កំពុងមើល៖ រំកិល និងពង្រីកបាន — គ្មាននរណាម្នាក់ត្រូវបានផ្លាស់ទីដោយចៃដន្យទេ។ |
| Not running this quarter: {list} | មិនដំណើរការក្នុងត្រីមាសនេះ៖ {list} |
| Schools running in Q{q} {year}: {list} | សាលាដែលដំណើរការនៅ Q{q} {year}៖ {list} |
| A school that isn’t running has no box this quarter. Add its leaders and staff in its box once it runs. | សាលាដែលមិនដំណើរការ គ្មានប្រអប់ក្នុងត្រីមាសនេះទេ។ បន្ថែមអ្នកដឹកនាំ និងបុគ្គលិករបស់វានៅក្នុងប្រអប់របស់វា នៅពេលវាដំណើរការ។ |

## 141. The structure made live, and a second ministry (My Ministry → Structure, Team → Structure, My Ministry, Nov 2026)
Campus Leadership arranges a quarter on the whiteboard; "Make Q1 2027 live" turns it into people's profiles. "live" here means "in use / in force now" — the word wants checking first, it is on the button. A person can serve in a second ministry: the tiny tag "also" sits under a face (about 40px wide) and beside a name, and "main" sits inside a small pill on My Ministry — both have almost no room. "{from} → {to}" lines in the list of changes use ministry names. "Q{q}’s structure is ready — make it live" is a bell line. Two phone notifications (in api.js PUSH_TEXT, not km.js): "From Q{q} {year} you serve in {where}. Open My Ministry." and "… and lead {lead}." Draft translations by Claude.

| English | Khmer (draft) |
|---|---|
| Your ministries | កិច្ចការបម្រើរបស់អ្នក |
| main | ចម្បង |
| also | ផងដែរ |
| also serves here | បម្រើនៅទីនេះផងដែរ |
| Main: {main} | ចម្បង៖ {main} |
| Also: {list} | ផងដែរ៖ {list} |
| Their ministries this quarter | កិច្ចការបម្រើរបស់ពួកគេក្នុងត្រីមាសនេះ |
| Also serves in… | បម្រើផងដែរនៅ… |
| Choose a ministry | ជ្រើសរើសកិច្ចការបម្រើ |
| Make this their main ministry | ធ្វើឲ្យនេះជាកិច្ចការបម្រើចម្បងរបស់ពួកគេ |
| No longer also in {min} | លែងបម្រើនៅ {min} ផងដែរ |
| {name} no longer also serves here | {name} លែងបម្រើនៅទីនេះផងដែរ |
| They get both ministries’ pages on My Ministry. Dragging their face moves the main one. | ពួកគេមានទំព័រកិច្ចការបម្រើទាំងពីរនៅក្នុង កិច្ចការបម្រើរបស់ខ្ញុំ។ ការអូសមុខរបស់ពួកគេ ផ្លាស់ទីកិច្ចការបម្រើចម្បង។ |
| Who is in which department and ministry this quarter, and who leads. Make the quarter live and it becomes everyone’s profile. | នរណានៅផ្នែក និងកិច្ចការបម្រើណាក្នុងត្រីមាសនេះ ហើយនរណាដឹកនាំ។ ពេលដាក់ត្រីមាសនេះឲ្យប្រើ វានឹងក្លាយជាប្រវត្តិរូបរបស់អ្នករាល់គ្នា។ |
| Make Q{q} {year} live | ដាក់ Q{q} {year} ឲ្យប្រើ |
| Q{q} {year} is live | Q{q} {year} កំពុងប្រើហើយ |
| Q{q} {year} is live — changes here update profiles straight away. | Q{q} {year} កំពុងប្រើហើយ — ការផ្លាស់ប្តូរនៅទីនេះ កែប្រវត្តិរូបភ្លាមៗ។ |
| Q{q} {year} is live — profiles match it. A change before it starts waits for Apply again. | Q{q} {year} កំពុងប្រើហើយ — ប្រវត្តិរូបត្រូវនឹងវា។ ការផ្លាស់ប្តូរមុនពេលវាចាប់ផ្តើម រង់ចាំការចុច អនុវត្តម្តងទៀត។ |
| Q{q} {year} hasn’t started yet — profiles change today, not on its first day. | Q{q} {year} មិនទាន់ចាប់ផ្តើមទេ — ប្រវត្តិរូបផ្លាស់ប្តូរថ្ងៃនេះ មិនមែននៅថ្ងៃដំបូងរបស់វាទេ។ |
| Q{q}’s structure is ready — make it live | រចនាសម្ព័ន្ធ Q{q} រួចរាល់ហើយ — សូមដាក់ឲ្យប្រើ |
| 1 person’s profile would change | ប្រវត្តិរូបរបស់មនុស្ស ១ នាក់នឹងផ្លាស់ប្តូរ |
| {n} people’s profiles would change | ប្រវត្តិរូបរបស់មនុស្ស {n} នាក់នឹងផ្លាស់ប្តូរ |
| Everyone’s profile already matches this structure. | ប្រវត្តិរូបរបស់អ្នករាល់គ្នាត្រូវនឹងរចនាសម្ព័ន្ធនេះរួចហើយ។ |
| 1 profile differs from this structure | ប្រវត្តិរូប ១ ខុសពីរចនាសម្ព័ន្ធនេះ |
| {n} profiles differ from this structure | ប្រវត្តិរូប {n} ខុសពីរចនាសម្ព័ន្ធនេះ |
| Profiles that differ from Q{q} {year} | ប្រវត្តិរូបដែលខុសពី Q{q} {year} |
| Apply again | អនុវត្តម្តងទៀត |
| Confirm | បញ្ជាក់ |
| Confirm — from now on, changes here update profiles | បញ្ជាក់ — ចាប់ពីពេលនេះ ការផ្លាស់ប្តូរនៅទីនេះកែប្រវត្តិរូប |
| These profiles change to match the structure. Each person is told. Nothing else on a profile changes. | ប្រវត្តិរូបទាំងនេះផ្លាស់ប្តូរឲ្យត្រូវនឹងរចនាសម្ព័ន្ធ។ ម្នាក់ៗនឹងទទួលដំណឹង។ គ្មានអ្វីផ្សេងទៀតនៅលើប្រវត្តិរូបផ្លាស់ប្តូរទេ។ |
| Nobody’s profile changes now. | គ្មានប្រវត្តិរូបរបស់នរណាម្នាក់ផ្លាស់ប្តូរឥឡូវនេះទេ។ |
| Left as they are: anyone off the chart, staff who are students this quarter, and names typed in. | ទុកដដែល៖ អ្នកដែលមិននៅលើតារាង បុគ្គលិកដែលជាសិស្សក្នុងត្រីមាសនេះ និងឈ្មោះដែលបានវាយបញ្ចូល។ |
| Already waiting for an admin (Admin → Approvals): | កំពុងរង់ចាំអ្នកគ្រប់គ្រងរួចហើយ (អ្នកគ្រប់គ្រង → ការអនុម័ត)៖ |
| 1 move into Campus Leadership is waiting for an admin | ការផ្លាស់ចូលថ្នាក់ដឹកនាំសាខា ១ កំពុងរង់ចាំអ្នកគ្រប់គ្រង |
| {n} moves into Campus Leadership are waiting for an admin | ការផ្លាស់ចូលថ្នាក់ដឹកនាំសាខា {n} កំពុងរង់ចាំអ្នកគ្រប់គ្រង |
| Change these profiles back to match the structure? Each person is told. | ប្តូរប្រវត្តិរូបទាំងនេះឲ្យត្រូវនឹងរចនាសម្ព័ន្ធវិញ? ម្នាក់ៗនឹងទទួលដំណឹង។ |
| waits for an admin: {title} | រង់ចាំអ្នកគ្រប់គ្រង៖ {title} |
| also {min} | {min} ផងដែរ |
| no longer also {min} | លែងនៅ {min} ផងដែរ |
| now leads {min} | ឥឡូវដឹកនាំ {min} |
| no longer leads {min} | លែងដឹកនាំ {min} |
| {name}’s profile is updated | ប្រវត្តិរូបរបស់ {name} ត្រូវបានកែហើយ |
| 1 profile updated | បានកែប្រវត្តិរូប ១ |
| {n} profiles updated | បានកែប្រវត្តិរូប {n} |
| Still saving — try again in a moment. | កំពុងរក្សាទុកនៅឡើយ — សូមព្យាយាមម្តងទៀតបន្តិចទៀត។ |
| Someone else is saving — try again. | មានអ្នកផ្សេងកំពុងរក្សាទុក — សូមព្យាយាមម្តងទៀត។ |
| That quarter is over. | ត្រីមាសនោះបានកន្លងផុតហើយ។ |

## 151. My Ministry → Today: tap counters, the team streak, the win of the day, the Friday wrap (Nov 2026)

The first screen of every ministry’s page, used every day, so these are read more than almost anything else in the app. The tiles are small: “{n}-day team streak”, “{d} of {n} goals on target” and the badge names sit in half a phone’s width. “Win” (ដំណឹងល្អ here) is one short line of something good that happened — not a competition won; please say if a warmer everyday word fits. “Streak” is days in a row that anyone on the team logged something. “Wrap up the week” is Friday’s few weekly numbers. The line starting “Badges are the whole ministry’s…” is a promise about how the game works (never about how big a number is) — please check it first, with “No child’s full name.”

| English | Khmer (draft) |
|---|---|
| Tap a tile each time it happens. − takes one off, ✎ types the number. | ចុចប្រអប់មួយរាល់ពេលវាកើតឡើង។ − ដកមួយចេញ ✎ វាយលេខ។ |
| Add 1 to {metric} | បន្ថែម ១ ទៅ {metric} |
| Take 1 off {metric} | ដក ១ ចេញពី {metric} |
| Type today’s number for {metric} | វាយលេខថ្ងៃនេះសម្រាប់ {metric} |
| Today’s number | លេខថ្ងៃនេះ |
| {n} more… | {n} ទៀត… |
| Also today | ថ្ងៃនេះផងដែរ |
| {d} of {n} goals on target | គោលដៅ {d} ក្នុងចំណោម {n} សម្រេចបាន |
| {d} of {n} days logged this week | បានកត់ត្រា {d} ថ្ងៃ ក្នុងចំណោម {n} ថ្ងៃ សប្ដាហ៍នេះ |
| {d} of 7 days logged this week | បានកត់ត្រា {d} ថ្ងៃ ក្នុងចំណោម ៧ ថ្ងៃ សប្ដាហ៍នេះ |
| {n}-day team streak | ក្រុមកត់ត្រាជាប់គ្នា {n} ថ្ងៃ |
| Start the team streak today | ចាប់ផ្ដើមកត់ត្រាជាប់គ្នាជាក្រុមថ្ងៃនេះ |
| Win of the day | ដំណឹងល្អប្រចាំថ្ងៃ |
| Something good that happened today | រឿងល្អមួយដែលបានកើតឡើងថ្ងៃនេះ |
| One line, for your team. No child’s full name. | មួយបន្ទាត់ សម្រាប់ក្រុមរបស់អ្នក។ កុំដាក់ឈ្មោះពេញរបស់កុមារ។ |
| Take this win off | ដកដំណឹងល្អនេះចេញ |
| Take this win off? | ដកដំណឹងល្អនេះចេញឬ? |
| No wins shared yet. | មិនទាន់មានដំណឹងល្អចែករំលែកនៅឡើយទេ។ |
| Show all {n} wins | បង្ហាញដំណឹងល្អទាំង {n} |
| Shared with your team | បានចែករំលែកជាមួយក្រុមរបស់អ្នក |
| That is plenty for one day — more tomorrow. | គ្រប់គ្រាន់ហើយសម្រាប់មួយថ្ងៃ — ថ្ងៃស្អែកបន្តទៀត។ |
| No connection — your win is kept here until you can send it. | គ្មានការតភ្ជាប់ — ដំណឹងល្អរបស់អ្នកត្រូវបានរក្សាទុកនៅទីនេះ រហូតដល់អ្នកអាចផ្ញើបាន។ |
| Wrap up the week | បិទបញ្ចប់សប្ដាហ៍ |
| {n} numbers for the whole week — most are already filled in from last week. | លេខ {n} សម្រាប់ពេញមួយសប្ដាហ៍ — ភាគច្រើនបានបំពេញរួចហើយពីសប្ដាហ៍មុន។ |
| Save week {wk} | រក្សាទុកសប្ដាហ៍ទី {wk} |
| Week {wk} complete | សប្ដាហ៍ទី {wk} បានបញ្ចប់ |
| The week’s numbers are in. Thank you. | លេខប្រចាំសប្ដាហ៍បានបញ្ចូលហើយ។ សូមអរគុណ។ |
| Change them | កែប្រែ |
| Our badges | មេដាយរបស់យើង |
| earned | ទទួលបានហើយ |
| not yet | មិនទាន់ |
| Badges are the whole ministry’s, for showing up and logging honestly — never for how big a number is. | មេដាយជារបស់កិច្ចការបម្រើទាំងមូល សម្រាប់ការមកចូលរួម និងការកត់ត្រាដោយស្មោះត្រង់ — មិនមែនសម្រាប់លេខធំឬតូចឡើយ។ |
| First full week | សប្ដាហ៍ពេញដំបូង |
| 4 full weeks in a row | ៤ សប្ដាហ៍ពេញជាប់គ្នា |
| A whole quarter — 13 weeks in a row | ពេញមួយត្រីមាស — ១៣ សប្ដាហ៍ជាប់គ្នា |
| 10-day streak | ជាប់គ្នា ១០ ថ្ងៃ |
| 30-day streak | ជាប់គ្នា ៣០ ថ្ងៃ |
| Goals set | បានកំណត់គោលដៅ |
| 5 wins shared | បានចែករំលែកដំណឹងល្អ ៥ |
| New badge for {ministry}: {badge} | មេដាយថ្មីសម្រាប់ {ministry}៖ {badge} |
| Saved on this phone — it will send when you’re back online. | បានរក្សាទុកក្នុងទូរសព្ទនេះ — វានឹងផ្ញើនៅពេលអ្នកមានអ៊ីនធឺណិតវិញ។ |
| Not saved yet — it will try again. | មិនទាន់បានរក្សាទុកទេ — វានឹងព្យាយាមម្ដងទៀត។ |
| You can look, but only this ministry’s own people enter its numbers. | អ្នកអាចមើលបាន ប៉ុន្តែមានតែសមាជិកកិច្ចការបម្រើនេះប៉ុណ្ណោះដែលបញ្ចូលលេខ។ |
| Nothing to count day by day here. Share a win when there is one, and wrap up the week on Friday. | នៅទីនេះគ្មានអ្វីត្រូវរាប់ប្រចាំថ្ងៃទេ។ សូមចែករំលែកដំណឹងល្អពេលមាន ហើយបិទបញ្ចប់សប្ដាហ៍នៅថ្ងៃសុក្រ។ |
| Nothing to count day by day here. Share a win when there is one. | នៅទីនេះគ្មានអ្វីត្រូវរាប់ប្រចាំថ្ងៃទេ។ សូមចែករំលែកដំណឹងល្អពេលមាន។ |
| Highlights is full. | ផ្នែកចំណុចលេចធ្លោពេញហើយ។ |
| This quarter’s wins — tap one to add it to Highlights | ដំណឹងល្អក្នុងត្រីមាសនេះ — ចុចមួយដើម្បីបន្ថែមទៅចំណុចលេចធ្លោ |

## 150. Rocks with a slider; Campus Leadership tidied (My Ministry → Rocks, Campus Leadership’s Overview, My week and Board, Nov 2026)

Each rock now has a 0–100% slider (“How far along”), and a team’s rocks say “{p}% done” together. On Campus Leadership’s page the next meeting is one card with “Open the meeting”; “My week” puts each kind’s count on its button and folds the reflection, partners and base plants into one line each (“None yet”, “{n} in planning”, “{n} · {d} to reach” — partners, and how many are due a contact). The Board tab says “Every meeting” instead of “Every Monday”, since the meeting day can be any day. On GPDTS → Finances, “Enter money” is the small heading over the Income and Expenses buttons.

| English | Khmer (draft) |
|---|---|
| Tap one as it happens. The number is this week’s, and it becomes your leadership numbers. | ចុចមួយនៅពេលវាកើតឡើង។ លេខនេះជារបស់សប្ដាហ៍នេះ ហើយវាក្លាយជាលេខដឹកនាំរបស់អ្នក។ |
| {n} · {d} to reach | {n} · {d} នាក់ត្រូវទាក់ទង |
| None yet | មិនទាន់មាន |
| {n} in planning | {n} កំពុងរៀបចំផែនការ |
| Open the meeting | បើកកិច្ចប្រជុំ |
| Every meeting | រាល់កិច្ចប្រជុំ |
| Every meeting’s agenda | របៀបវារៈរាល់កិច្ចប្រជុំ |
| How far along? | ដំណើរការដល់ណាហើយ? |
| {p}% done | រួចរាល់ {p}% |
| Enter money | បញ្ចូលប្រាក់ |
| The few things that must get done this quarter. Slide each one to show how far along it is, and say if it is on track. | រឿងមួយចំនួនដែលត្រូវតែធ្វើឲ្យរួចក្នុងត្រីមាសនេះ។ រំកិលនីមួយៗ ដើម្បីបង្ហាញថាវាដំណើរការដល់ណាហើយ ហើយប្រាប់ថាវាដើរត្រូវផ្លូវឬអត់។ |

## 149. The week’s board: All time (Team → 🏆 This week, My Home’s points line, Nov 2026)

The fourth tab on the week’s board — every point since the board began, added up — and the line under my own figures. “All time” is a short tab label beside People, Readers and Ministries, so keep it short. {d} is a date such as “16 Nov”.

| English | Khmer (draft) |
|---|---|
| All time | គ្រប់ពេល |
| points all time | ពិន្ទុសរុបគ្រប់ពេល |
| Every point since the board began on {d} — {n} weeks, this one included. | ពិន្ទុទាំងអស់ចាប់តាំងពីតារាងចាប់ផ្ដើមនៅ {d} — {n} សប្ដាហ៍ រួមទាំងសប្ដាហ៍នេះ។ |
| Nobody has points yet. Tick a habit and be the first. | មិនទាន់មាននរណាមានពិន្ទុទេ។ គូសទម្លាប់មួយ ហើយក្លាយជាអ្នកទីមួយ។ |
| {n} more have no points yet. | {n} នាក់ទៀតមិនទាន់មានពិន្ទុទេ។ |
| {n} points this week | {n} ពិន្ទុសប្ដាហ៍នេះ |
| All time keeps adding up. Each week still starts again on Monday. | ពិន្ទុគ្រប់ពេលនៅតែបូកបន្ថែមជានិច្ច។ សប្ដាហ៍នីមួយៗនៅតែចាប់ផ្ដើមឡើងវិញនៅថ្ងៃចន្ទ។ |

## 148. YWAM GP’s own job titles, and a job in YWAM GP itself (☰ → YWAM GP, Admin → a person → Positions, My Ministry, Team → Structure, Nov 2026)

For admins (the job-title editor on the YWAM GP page, the “Works for YWAM GP” tick under Positions, Loose ends) and for the few people whose job is YWAM GP itself: their My Ministry page, their line on their profile, and the quiet line under a campus’s chart. “Job title” is មុខតំណែងការងារ; a title an admin types is shown as typed and is not in this list. “lives in {campus}” takes the campus’s short name (Siem Reap).

| English | Khmer (draft) |
|---|---|
| YWAM GP oversight | ការត្រួតមើលរបស់ YWAM GP |
| YWAM GP oversight — both campuses | ការត្រួតមើលរបស់ YWAM GP — សាខាទាំងពីរ |
| YWAM GP job titles | មុខតំណែងការងាររបស់ YWAM GP |
| The six places above are built in. Add YWAM GP’s own job titles here, then tick who holds each one on their account in Admin, under Positions. | តួនាទីទាំងប្រាំមួយខាងលើមានស្រាប់។ សូមបន្ថែមមុខតំណែងការងារផ្ទាល់របស់ YWAM GP នៅទីនេះ រួចគូសអ្នកដែលកាន់មុខតំណែងនីមួយៗ នៅលើគណនីរបស់ពួកគេក្នុង អ្នកគ្រប់គ្រង ក្រោម តួនាទី។ |
| Job title (English) | មុខតំណែងការងារ (ភាសាអង់គ្លេស) |
| Job title in Khmer (optional) | មុខតំណែងការងារជាភាសាខ្មែរ (មិនចាំបាច់) |
| {n} people hold it | មាន {n} នាក់កាន់មុខតំណែងនេះ |
| No job titles of your own yet. | មិនទាន់មានមុខតំណែងការងារផ្ទាល់ខ្លួននៅឡើយ។ |
| New job title (English) | មុខតំណែងការងារថ្មី (ភាសាអង់គ្លេស) |
| e.g. New Ministries Lead | ឧ. អ្នកដឹកនាំកិច្ចការបម្រើថ្មី |
| Add job title | បន្ថែមមុខតំណែងការងារ |
| There is already a job title with that name. | មានមុខតំណែងការងារដែលមានឈ្មោះនេះរួចហើយ។ |
| Type the job title first. | សូមវាយមុខតំណែងការងារជាមុនសិន។ |
| That is the most job titles YWAM GP can have. Remove one first. | នេះជាចំនួនមុខតំណែងការងារច្រើនបំផុតដែល YWAM GP អាចមាន។ សូមដកមួយចេញជាមុនសិន។ |
| {names}: this is their only YWAM GP role, and YWAM GP is their job. Give them another role first. | {names}៖ នេះជាតួនាទី YWAM GP តែមួយគត់របស់ពួកគេ ហើយ YWAM GP ជាការងាររបស់ពួកគេ។ សូមផ្តល់តួនាទីមួយទៀតដល់ពួកគេជាមុនសិន។ |
| Remove the job title “{name}”? It comes off everyone who holds it. | ដកមុខតំណែងការងារ “{name}” ចេញឬ? វានឹងត្រូវដកចេញពីអ្នកទាំងអស់ដែលកាន់វា។ |
| YWAM GP’s own rocks: the few things YWAM GP’s team must get done this quarter, across both campuses. Every staff member can read them. | ថ្មធំផ្ទាល់របស់ YWAM GP៖ កិច្ចការមួយចំនួនតូចដែលក្រុម YWAM GP ត្រូវធ្វើឲ្យហើយក្នុងត្រីមាសនេះ នៅសាខាទាំងពីរ។ បុគ្គលិកគ្រប់រូបអាចអានបាន។ |
| No YWAM GP rocks yet for this quarter. | មិនទាន់មានថ្មធំរបស់ YWAM GP សម្រាប់ត្រីមាសនេះនៅឡើយ។ |
| Your job is YWAM GP itself: both campuses, not one ministry. | ការងាររបស់អ្នកគឺ YWAM GP ផ្ទាល់៖ សាខាទាំងពីរ មិនមែនកិច្ចការបម្រើតែមួយទេ។ |
| Open a campus ministry’s page (as an admin) | បើកទំព័រកិច្ចការបម្រើរបស់សាខា (ក្នុងនាមជាអ្នកគ្រប់គ្រង) |
| nobody yet — on their account, set Department to Campus Leadership, Main ministry to Campus Director, and choose which one | មិនទាន់មាននរណាម្នាក់ — នៅលើគណនីរបស់ពួកគេ សូមកំណត់ផ្នែកជា ថ្នាក់ដឹកនាំសាខា កិច្ចការបម្រើចម្បងជា នាយកសាខា រួចជ្រើសរើសថាមួយណា |
| A job title missing? Add it on the YWAM GP page (☰ → YWAM GP), under YWAM GP job titles. | ខ្វះមុខតំណែងការងារមួយឬ? សូមបន្ថែមវានៅលើទំព័រ YWAM GP (☰ → YWAM GP) ក្រោម មុខតំណែងការងាររបស់ YWAM GP។ |
| Works for YWAM GP (not in a campus ministry) | ធ្វើការឲ្យ YWAM GP (មិននៅក្នុងកិច្ចការបម្រើរបស់សាខា) |
| Tick this for someone whose job is YWAM GP itself. They stay in their campus’s staff number (where they live) and leave its org chart, so their campus seat is free for someone else. | សូមគូសនេះសម្រាប់អ្នកដែលការងាររបស់គេគឺ YWAM GP ផ្ទាល់។ ពួកគេនៅតែរាប់ក្នុងចំនួនបុគ្គលិករបស់សាខា (កន្លែងដែលពួកគេរស់នៅ) ហើយចេញពីរចនាសម្ព័ន្ធរបស់សាខា ដូច្នេះកន្លែងរបស់ពួកគេនៅសាខាទំនេរសម្រាប់អ្នកផ្សេង។ |
| Their job is YWAM GP itself. They still count in {campus}’s staff number, because they live there — but they are off its org chart and its leadership team, and they read both campuses. Tick at least one YWAM GP role above. | ការងាររបស់ពួកគេគឺ YWAM GP ផ្ទាល់។ ពួកគេនៅតែរាប់ក្នុងចំនួនបុគ្គលិករបស់ {campus} ព្រោះពួកគេរស់នៅទីនោះ — ប៉ុន្តែពួកគេមិននៅក្នុងរចនាសម្ព័ន្ធ និងក្រុមដឹកនាំរបស់សាខានោះទេ ហើយពួកគេអាចអានព័ត៌មានសាខាទាំងពីរ។ សូមគូសតួនាទី YWAM GP យ៉ាងហោចណាស់មួយខាងលើ។ |
| Tick at least one YWAM GP role first — a job in YWAM GP needs one. | សូមគូសតួនាទី YWAM GP យ៉ាងហោចណាស់មួយជាមុនសិន — ការងារក្នុង YWAM GP ត្រូវការតួនាទីមួយ។ |
| Back to YWAM GP | ត្រឡប់ទៅ YWAM GP |
| YWAM GP team living here: | ក្រុម YWAM GP ដែលរស់នៅទីនេះ៖ |
| See the YWAM GP chart | មើលរចនាសម្ព័ន្ធ YWAM GP |
| Their job is YWAM GP itself. They live here, so they count in this campus’s staff. | ការងាររបស់ពួកគេគឺ YWAM GP ផ្ទាល់។ ពួកគេរស់នៅទីនេះ ដូច្នេះពួកគេរាប់ក្នុងបុគ្គលិករបស់សាខានេះ។ |
| {where}. Your job is YWAM GP itself, so there is no campus ministry to choose. An admin sets this on your account. | {where}។ ការងាររបស់អ្នកគឺ YWAM GP ផ្ទាល់ ដូច្នេះមិនមានកិច្ចការបម្រើរបស់សាខាត្រូវជ្រើសរើសទេ។ អ្នកគ្រប់គ្រងជាអ្នកកំណត់រឿងនេះនៅលើគណនីរបស់អ្នក។ |
| Your job is YWAM GP itself. You are on {campus}’s staff, where you live. | ការងាររបស់អ្នកគឺ YWAM GP ផ្ទាល់។ អ្នកជាបុគ្គលិករបស់ {campus} ជាកន្លែងដែលអ្នករស់នៅ។ |
| lives in {campus} | រស់នៅ {campus} |

## 147. The Advisory Board: the invite link, the big picture, and the Board room (teams.html?board=…, ☰ → Advisory Board, Admin → Advisory Board, Nov 2026)
For the members of the YWAM GP Advisory Board — several of them are not staff and may read these on a laptop. "Advisory Board" stays ក្រុមប្រឹក្សាយោបល់ (ក្តារ is the meeting Kanban, a different thing); the board's own page is the "Board room" (បន្ទប់ក្រុមប្រឹក្សា; on the bottom bar the short បន្ទប់ប្រឹក្សា, and ទូទៅ for Overview — both must fit a narrow tab). Rocks (ថ្មធំ), Scorecard (តារាងពិន្ទុ), To-Dos (កិច្ចការត្រូវធ្វើ), Issues (បញ្ហា) and Headlines keep the words the leadership meeting uses (§142, §144). The first lines below are the invitation a new member reads before anything else, and the long line starting "The board reads what…" is a promise about privacy — please check those first. Short lines with {d} of {n} are figures on small tiles.

| English | Khmer (draft) |
|---|---|
| Add a board member by hand | បន្ថែមសមាជិកក្រុមប្រឹក្សាដោយដៃ |
| signs in with Google | ចូលដោយ Google |
| Board meeting | កិច្ចប្រជុំក្រុមប្រឹក្សា |
| Issues and To-Dos | បញ្ហា និងកិច្ចការត្រូវធ្វើ |
| The board’s Issues and To-Dos | បញ្ហា និងកិច្ចការត្រូវធ្វើរបស់ក្រុមប្រឹក្សា |
| The board room is for the Advisory Board. | បន្ទប់ក្រុមប្រឹក្សាគឺសម្រាប់ក្រុមប្រឹក្សាយោបល់។ |
| Whoever starts the meeting leads it. | អ្នកដែលចាប់ផ្ដើមកិច្ចប្រជុំ ជាអ្នកដឹកនាំវា។ |
| The three to seven things the board must get done this quarter — each member’s, and the whole board’s. | កិច្ចការបីទៅប្រាំពីរដែលក្រុមប្រឹក្សាត្រូវធ្វើឲ្យហើយក្នុងត្រីមាសនេះ — របស់សមាជិកម្នាក់ៗ និងរបស់ក្រុមប្រឹក្សាទាំងមូល។ |
| A To-Do is one action for one person, due in seven days. These are the tasks on the cards of the board’s Kanban. | កិច្ចការត្រូវធ្វើ គឺសកម្មភាពមួយសម្រាប់មនុស្សម្នាក់ ដែលត្រូវហើយក្នុងប្រាំពីរថ្ងៃ។ ទាំងនេះជាកិច្ចការនៅលើកាតនៃក្តារកិច្ចការរបស់ក្រុមប្រឹក្សា។ |
| It is due in seven days, and stays on the board’s own Kanban. | វាត្រូវហើយក្នុងប្រាំពីរថ្ងៃ ហើយនៅលើក្តារកិច្ចការរបស់ក្រុមប្រឹក្សាផ្ទាល់។ |
| This part is for the Advisory Board. | ផ្នែកនេះគឺសម្រាប់ក្រុមប្រឹក្សាយោបល់។ |
| Board room | បន្ទប់ក្រុមប្រឹក្សា |
| Tab: Board room | បន្ទប់ប្រឹក្សា |
| Tab: Overview | ទូទៅ |
| {k} Khmer · {i} international | ខ្មែរ {k} · អន្តរជាតិ {i} |
| {n} check-ins · Q{q} | ការឆែក {n} · ត្រីមាស {q} |
| Q{q} · {n} this year | ត្រីមាស {q} · ឆ្នាំនេះ {n} |
| Q{q} | ត្រីមាស {q} |
| {n} graduated this year | បញ្ចប់ការសិក្សា {n} នាក់ឆ្នាំនេះ |
| The big picture | រូបភាពរួម |
| All of YWAM GP · week {wk} · Q{q} {year} | YWAM GP ទាំងមូល · សប្ដាហ៍ {wk} · ត្រីមាស {q} {year} |
| You: {role} | អ្នក៖ {role} |
| On campus tonight | នៅមូលដ្ឋានយប់នេះ |
| {pct}% of beds full | គ្រែពេញ {pct}% |
| {n} staff away this week | បុគ្គលិក {n} នាក់មិននៅសប្ដាហ៍នេះ |
| Scorecards | តារាងពិន្ទុ |
| {d} of {n} numbers on target this week | លេខ {d} ក្នុងចំណោម {n} ដល់គោលដៅសប្ដាហ៍នេះ |
| no goals set yet | មិនទាន់កំណត់គោលដៅ |
| Numbers in on time | លេខបញ្ចូលទាន់ពេល |
| {d} of {n} ministries this week | កិច្ចការបម្រើ {d} ក្នុងចំណោម {n} សប្ដាហ៍នេះ |
| Liquid balance | សមតុល្យសាច់ប្រាក់ |
| entered {date} | បញ្ចូល {date} |
| reconciled {date} | ផ្ទៀងផ្ទាត់ {date} |
| not reconciled | មិនទាន់ផ្ទៀងផ្ទាត់ |
| rated {n} | ពិន្ទុ {n} |
| not rated | មិនបានដាក់ពិន្ទុ |
| {pct}% of To-Dos done | កិច្ចការត្រូវធ្វើហើយ {pct}% |
| no meeting on record yet | មិនទាន់មានកំណត់ត្រាកិច្ចប្រជុំ |
| Leadership’s Issues | បញ្ហារបស់ថ្នាក់ដឹកនាំ |
| {n} open on their list | {n} នៅបើកក្នុងបញ្ជីរបស់ពួកគេ |
| 1-on-1s held or set this month | ការជួបមួយទល់មួយដែលបានធ្វើ ឬបានកំណត់ខែនេះ |
| The board reads what each campus’s leadership team reads, for both campuses, and changes nothing outside its own Board room. Health is a campus average, shown only from three check-ins or more — nobody’s own answers, 1-on-1s, prayer requests, support or HR papers are ever shown here. | ក្រុមប្រឹក្សាអានអ្វីដែលក្រុមដឹកនាំនៃមូលដ្ឋាននីមួយៗអាន សម្រាប់មូលដ្ឋានទាំងពីរ ហើយមិនផ្លាស់ប្ដូរអ្វីនៅក្រៅបន្ទប់ក្រុមប្រឹក្សារបស់ខ្លួនឡើយ។ សុខភាពគឺជាមធ្យមរបស់មូលដ្ឋាន បង្ហាញតែពេលមានការឆែកបីឬច្រើនជាងនេះ — ចម្លើយផ្ទាល់ខ្លួន ការជួបមួយទល់មួយ សំណូមពរអធិស្ឋាន ការឧបត្ថម្ភ ឬឯកសារធនធានមនុស្សរបស់នរណាម្នាក់ មិនដែលបង្ហាញនៅទីនេះទេ។ |
| on target this week | ដល់គោលដៅសប្ដាហ៍នេះ |
| ministries this week | កិច្ចការបម្រើសប្ដាហ៍នេះ |
| The leadership team’s Scorecard, Rocks and meetings | តារាងពិន្ទុ ថ្មធំ និងកិច្ចប្រជុំរបស់ក្រុមដឹកនាំ |
| To read — as they run their week | សម្រាប់អាន — ដូចដែលពួកគេដំណើរការសប្ដាហ៍របស់ខ្លួន |
| Director: {name} | នាយក៖ {name} |
| No director named yet | មិនទាន់មានឈ្មោះនាយក |
| The base’s figures, section by section | តួលេខរបស់មូលដ្ឋាន តាមផ្នែកនីមួយៗ |
| The department’s rocks · Q{q} | ថ្មធំរបស់នាយកដ្ឋាន · ត្រីមាស {q} |
| No leader named yet | មិនទាន់មានឈ្មោះអ្នកដឹកនាំ |
| {n} serve | {n} នាក់បម្រើ |
| {d} of {n} on target | {d} ក្នុងចំណោម {n} ដល់គោលដៅ |
| Serving | កំពុងបម្រើ |
| Its page in the quarterly report | ទំព័ររបស់វាក្នុងរបាយការណ៍ប្រចាំត្រីមាស |
| This ministry has no numbers on its Scorecard. | កិច្ចការបម្រើនេះមិនមានលេខនៅលើតារាងពិន្ទុទេ។ |
| This quarter and this year | ត្រីមាសនេះ និងឆ្នាំនេះ |
| Rocks · Q{q} | ថ្មធំ · ត្រីមាស {q} |
| no To-Dos | គ្មានកិច្ចការត្រូវធ្វើ |
| To read only: nothing here can be changed from the board’s side. | សម្រាប់អានប៉ុណ្ណោះ៖ គ្មានអ្វីនៅទីនេះអាចផ្លាស់ប្ដូរពីខាងក្រុមប្រឹក្សាបានទេ។ |
| The Finances office’s dashboard, to read. Only the office can enter or change anything. | ផ្ទាំងរបស់ការិយាល័យហិរញ្ញវត្ថុ សម្រាប់អាន។ មានតែការិយាល័យទេដែលអាចបញ្ចូល ឬផ្លាស់ប្ដូរអ្វីបាន។ |
| The Advisory Board’s own meeting, Rocks, Scorecard, Issues and To-Dos. Only board members (and admins) can open this. | កិច្ចប្រជុំ ថ្មធំ តារាងពិន្ទុ បញ្ហា និងកិច្ចការត្រូវធ្វើ របស់ក្រុមប្រឹក្សាយោបល់ផ្ទាល់។ មានតែសមាជិកក្រុមប្រឹក្សា (និងអ្នកគ្រប់គ្រង) ទេដែលអាចបើកវាបាន។ |
| You’re invited to the YWAM GP Advisory Board as {role} | អ្នកត្រូវបានអញ្ជើញឲ្យចូលរួមក្រុមប្រឹក្សាយោបល់ YWAM GP ជា {role} |
| An invitation to the YWAM GP Advisory Board | លិខិតអញ្ជើញចូលក្រុមប្រឹក្សាយោបល់ YWAM GP |
| Welcome to the Advisory Board | សូមស្វាគមន៍មកកាន់ក្រុមប្រឹក្សាយោបល់ |
| {name}, your seat on the board is linked to your staff profile. Open the app as usual — you’ll find 🛡️ Advisory Board in the menu. | {name} កៅអីរបស់អ្នកក្នុងក្រុមប្រឹក្សាត្រូវបានភ្ជាប់ទៅប្រវត្តិរូបបុគ្គលិករបស់អ្នក។ បើកកម្មវិធីដូចធម្មតា — អ្នកនឹងឃើញ 🛡️ ក្រុមប្រឹក្សាយោបល់ នៅក្នុងម៉ឺនុយ។ |
| Invited by {name}. | អញ្ជើញដោយ {name}។ |
| The board sees how the whole base is doing — every ministry, the finances, the leadership teams — and has its own room for its meetings, Rocks and Scorecard. It reads; it doesn’t run the base. | ក្រុមប្រឹក្សាឃើញថាមូលដ្ឋានទាំងមូលកំពុងដំណើរការយ៉ាងណា — កិច្ចការបម្រើនីមួយៗ ហិរញ្ញវត្ថុ ក្រុមដឹកនាំ — ហើយមានបន្ទប់ផ្ទាល់ខ្លួនសម្រាប់កិច្ចប្រជុំ ថ្មធំ និងតារាងពិន្ទុរបស់ខ្លួន។ ក្រុមប្រឹក្សាអាន មិនមែនដំណើរការមូលដ្ឋានទេ។ |
| A short bio (optional) | ប្រវត្តិរូបសង្ខេប (មិនចាំបាច់) |
| Who you are, in a few lines — staff see it on the YWAM GP page. | អ្នកជានរណា ក្នុងពីរបីបន្ទាត់ — បុគ្គលិកឃើញវានៅលើទំព័រ YWAM GP។ |
| How you’ll sign in | របៀបដែលអ្នកនឹងចូល |
| Join the board | ចូលរួមក្រុមប្រឹក្សា |
| Use Continue with Google instead | ប្រើ «បន្តជាមួយ Google» ជំនួសវិញ |
| Already on staff? Sign in to the app first, then open this link again — the seat is added to your profile, with the sign-in you already have. | ជាបុគ្គលិករួចហើយ? សូមចូលកម្មវិធីជាមុនសិន រួចបើកតំណនេះម្ដងទៀត — កៅអីនឹងត្រូវបន្ថែមទៅប្រវត្តិរូបរបស់អ្នក ជាមួយការចូលដែលអ្នកមានស្រាប់។ |
| You’re signed in as {name}. Your seat on the board is added to this profile — no second sign-in. | អ្នកបានចូលជា {name}។ កៅអីរបស់អ្នកក្នុងក្រុមប្រឹក្សាត្រូវបន្ថែមទៅប្រវត្តិរូបនេះ — មិនចាំបាច់ចូលលើកទីពីរទេ។ |
| You’re on the Advisory Board — it is in your menu. | អ្នកនៅក្នុងក្រុមប្រឹក្សាយោបល់ហើយ — វានៅក្នុងម៉ឺនុយរបស់អ្នក។ |
| Invite a board member | អញ្ជើញសមាជិកក្រុមប្រឹក្សា |
| Make a link for one person and send it to them. They add their name and choose how to sign in — Google, or a username and PIN — and are on the board straight away, with this role. Someone already on staff gets the seat on their own profile. | បង្កើតតំណសម្រាប់មនុស្សម្នាក់ ហើយផ្ញើទៅគាត់។ គាត់បញ្ចូលឈ្មោះ ហើយជ្រើសរើសរបៀបចូល — Google ឬឈ្មោះអ្នកប្រើនិងលេខ PIN — ហើយនៅក្នុងក្រុមប្រឹក្សាភ្លាម ជាមួយតួនាទីនេះ។ អ្នកដែលជាបុគ្គលិករួចហើយ ទទួលបានកៅអីនៅលើប្រវត្តិរូបផ្ទាល់ខ្លួន។ |
| e.g. who it is for | ឧ. សម្រាប់នរណា |
| For one person, as {role} — until {date}. Anyone who has the link can use it, so send it only to them. | សម្រាប់មនុស្សម្នាក់ ជា {role} — រហូតដល់ {date}។ អ្នកណាដែលមានតំណនេះអាចប្រើវាបាន ដូច្នេះសូមផ្ញើទៅគាត់តែប៉ុណ្ណោះ។ |
| Turn this invite link off? It stops working at once. | បិទតំណអញ្ជើញនេះ? វានឹងឈប់ដំណើរការភ្លាម។ |
| This invite link has already been used. Ask an admin for a new one. | តំណអញ្ជើញនេះត្រូវបានប្រើរួចហើយ។ សូមសុំតំណថ្មីពីអ្នកគ្រប់គ្រង។ |
| This invite link has ended. Ask an admin for a new one. | តំណអញ្ជើញនេះបានផុតកំណត់ហើយ។ សូមសុំតំណថ្មីពីអ្នកគ្រប់គ្រង។ |
| This invite link was turned off. Ask an admin for a new one. | តំណអញ្ជើញនេះត្រូវបានបិទ។ សូមសុំតំណថ្មីពីអ្នកគ្រប់គ្រង។ |
| This invite link isn’t right. Ask an admin for a new one. | តំណអញ្ជើញនេះមិនត្រឹមត្រូវទេ។ សូមសុំតំណថ្មីពីអ្នកគ្រប់គ្រង។ |
| Add your email | បញ្ចូលអ៉ីមែលរបស់អ្នក |
| You already have a sign-in for the board — sign in with it. | អ្នកមានការចូលសម្រាប់ក្រុមប្រឹក្សារួចហើយ — សូមចូលដោយប្រើវា។ |
| That email belongs to a staff profile. Sign in to the app first, then open this link again — your seat is added to your profile. | អ៉ីមែលនោះជារបស់ប្រវត្តិរូបបុគ្គលិក។ សូមចូលកម្មវិធីជាមុនសិន រួចបើកតំណនេះម្ដងទៀត — កៅអីរបស់អ្នកនឹងត្រូវបន្ថែមទៅប្រវត្តិរូបរបស់អ្នក។ |
| That staff profile isn’t active — ask an admin. | ប្រវត្តិរូបបុគ្គលិកនោះមិនសកម្មទេ — សូមសួរអ្នកគ្រប់គ្រង។ |
| {campus} · leadership team | {campus} · ក្រុមដឹកនាំ |

## 145. The quarterly report, ministry by ministry (☰ → Quarterly report, My Ministry → This quarter’s report, Nov 2026)
A printed document for three readers — our own ministries, donors, and the government — with a page for each ministry. Many of these are headings and table labels ON THE PRINTED REPORT, so they are read by people outside YWAM GP: please check "Report of activities", "Scorecard", "Highlights", "Prayer and needs" and the staff lines first. "Scorecard" (តារាងពិន្ទុ) is the table of a ministry's numbers for the quarter. The tick "Leave out faith numbers" is a promise about what the government's copy leaves out. The reminder under "A story" is about protecting children.

| English | Khmer (draft) |
|---|---|
| Quarterly report | របាយការណ៍ប្រចាំត្រីមាស |
| Ministry by ministry | តាមកិច្ចការបម្រើនីមួយៗ |
| This quarter’s report | របាយការណ៍ត្រីមាសនេះ |
| The quarter report | របាយការណ៍ត្រីមាស |
| The whole report | របាយការណ៍ទាំងមូល |
| A page for every ministry, filled in from what each ministry already records. Choose who it is for, then print it or save it as a PDF. | មួយទំព័រសម្រាប់កិច្ចការបម្រើនីមួយៗ បំពេញពីអ្វីដែលកិច្ចការបម្រើនីមួយៗបានកត់ត្រារួចហើយ។ ជ្រើសរើសថាសម្រាប់អ្នកណា រួចបោះពុម្ព ឬរក្សាទុកជា PDF។ |
| Our ministries | កិច្ចការបម្រើរបស់យើង |
| Donors | អ្នកឧបត្ថម្ភ |
| Government | រដ្ឋាភិបាល |
| Both | ទាំងពីរ |
| For our ministries | សម្រាប់កិច្ចការបម្រើរបស់យើង |
| For our partners and donors | សម្រាប់ដៃគូ និងអ្នកឧបត្ថម្ភរបស់យើង |
| Report of activities | របាយការណ៍សកម្មភាព |
| Quarterly report · Q{q} {year} | របាយការណ៍ប្រចាំត្រីមាស · ត្រីមាសទី {q} ឆ្នាំ {year} |
| this quarter is still going | ត្រីមាសនេះមិនទាន់ចប់នៅឡើយ |
| Made {date}. Staff numbers are as of today. | ធ្វើនៅ {date}។ ចំនួនបុគ្គលិកគិតត្រឹមថ្ងៃនេះ។ |
| Leave out faith numbers (salvations, baptisms, gospel…) | មិនបញ្ចូលតួលេខផ្នែកជំនឿ (ការទទួលសង្គ្រោះ បុណ្យជ្រមុជទឹក ដំណឹងល្អ…) |
| Also print each ministry’s story and its prayer and needs | បោះពុម្ពរឿង និងសេចក្តីអធិស្ឋាន និងតម្រូវការរបស់កិច្ចការបម្រើនីមួយៗផងដែរ |
| Donors: stories first. No challenges, money, health or internal priorities. | អ្នកឧបត្ថម្ភ៖ រឿងមកមុន។ គ្មានបញ្ហាប្រឈម លុយ សុខភាព ឬអាទិភាពផ្ទៃក្នុងទេ។ |
| Government: what we did and who we served, in Khmer unless you choose another language. Highlights only, unless you tick more. | រដ្ឋាភិបាល៖ អ្វីដែលយើងបានធ្វើ និងអ្នកដែលយើងបានបម្រើ ជាភាសាខ្មែរ លុះត្រាតែអ្នកជ្រើសភាសាផ្សេង។ មានតែចំណុចលេចធ្លោប៉ុណ្ណោះ លុះត្រាតែអ្នកគូសបន្ថែម។ |
| Our ministries: everything — the numbers, priorities, and all four parts of each story. | កិច្ចការបម្រើរបស់យើង៖ ទាំងអស់ — តួលេខ អាទិភាព និងផ្នែកទាំងបួននៃរឿងនីមួយៗ។ |
| Scorecard | តារាងពិន្ទុ |
| What we count | អ្វីដែលយើងរាប់ |
| This quarter in numbers | ត្រីមាសនេះជាតួលេខ |
| Priorities this quarter | អាទិភាពក្នុងត្រីមាសនេះ |
| No numbers were entered this quarter. | គ្មានតួលេខបានបញ្ចូលក្នុងត្រីមាសនេះទេ។ |
| No ministry has people or numbers for this quarter yet. | មិនទាន់មានកិច្ចការបម្រើណាមានមនុស្ស ឬតួលេខសម្រាប់ត្រីមាសនេះនៅឡើយទេ។ |
| Led by {names} | ដឹកនាំដោយ {names} |
| {n} serve in this ministry | {n} នាក់បម្រើក្នុងកិច្ចការបម្រើនេះ |
| {n} ministries | កិច្ចការបម្រើ {n} |
| Just this ministry | តែកិច្ចការបម្រើនេះ |
| Khmer staff | បុគ្គលិកខ្មែរ |
| International staff | បុគ្គលិកអន្តរជាតិ |
| Country not said yet | មិនទាន់ប្រាប់ប្រទេស |
| Outreach teams hosted | ក្រុមចេញផ្សព្វផ្សាយដែលបានទទួល |
| Highlights | ចំណុចលេចធ្លោ |
| A story | រឿងមួយ |
| Challenges | បញ្ហាប្រឈម |
| Prayer and needs | សេចក្តីអធិស្ឋាន និងតម្រូវការ |
| A letter from leadership | សំបុត្រពីថ្នាក់ដឹកនាំ |
| Write this quarter’s story | សរសេររឿងសម្រាប់ត្រីមាសនេះ |
| Change this quarter’s story | កែរឿងសម្រាប់ត្រីមាសនេះ |
| Write the letter from leadership | សរសេរសំបុត្រពីថ្នាក់ដឹកនាំ |
| Change the letter | កែសំបុត្រ |
| Carry on writing — a draft is kept on this phone | សរសេរបន្ត — សេចក្តីព្រាងត្រូវបានរក្សាទុកក្នុងទូរស័ព្ទនេះ |
| A short letter for the front of the report: what this quarter was about, and thank you. | សំបុត្រខ្លីមួយសម្រាប់ទំព័រមុខនៃរបាយការណ៍៖ ត្រីមាសនេះនិយាយអំពីអ្វី និងពាក្យអរគុណ។ |
| One short story of a changed life. No child’s full name — change names where needed, and ask permission first. | រឿងខ្លីមួយអំពីជីវិតដែលបានផ្លាស់ប្រែ។ កុំដាក់ឈ្មោះពេញរបស់កុមារ — ប្តូរឈ្មោះបើចាំបាច់ ហើយសុំការអនុញ្ញាតជាមុនសិន។ |
| Only our own ministries read this part. Donors and the government never see it. | មានតែកិច្ចការបម្រើរបស់យើងប៉ុណ្ណោះដែលអានផ្នែកនេះ។ អ្នកឧបត្ថម្ភ និងរដ្ឋាភិបាលមិនឃើញវាឡើយ។ |
| What you type is kept on this phone until it is saved. | អ្វីដែលអ្នកវាយត្រូវបានរក្សាទុកក្នុងទូរស័ព្ទនេះ រហូតដល់បានរក្សាទុក។ |
| Could not save — your words are kept on this phone. | មិនអាចរក្សាទុកបានទេ — ពាក្យរបស់អ្នកនៅរក្សាទុកក្នុងទូរស័ព្ទនេះ។ |
| Only the ministry’s own people can write this. | មានតែមនុស្សក្នុងកិច្ចការបម្រើនេះប៉ុណ្ណោះដែលអាចសរសេរបាន។ |
| This report is for Campus Leadership and each ministry’s own people. | របាយការណ៍នេះសម្រាប់ថ្នាក់ដឹកនាំសាខា និងមនុស្សក្នុងកិច្ចការបម្រើនីមួយៗ។ |
| Could not load the report ({err}). | មិនអាចបើករបាយការណ៍បានទេ ({err})។ |
| Write {ministry}’s story for Q{q} | សរសេររឿងរបស់ {ministry} សម្រាប់ត្រីមាសទី {q} |
| Write it | សរសេរ |
| Students enrolled | សិស្សដែលបានចុះឈ្មោះ |
| Days with classes | ថ្ងៃដែលមានថ្នាក់រៀន |
| Tests given | ការប្រឡងដែលបានធ្វើ |
| Pass rate | អត្រាជាប់ |
| New salvations | ការទទួលសង្គ្រោះថ្មី |
| Teams hosted | ក្រុមដែលបានទទួល |
| People who came | មនុស្សដែលបានមក |
| Prayer gatherings in the fast | ការជួបជុំអធិស្ឋានក្នុងពេលតមអាហារ |
| Hours in prayer | ម៉ោងអធិស្ឋាន |
| Ministries covered in prayer | កិច្ចការបម្រើដែលបានអធិស្ឋានឲ្យ |
| {n} joined | {n} នាក់បានចូលរួម |
| Musicians in training | អ្នកលេងតន្ត្រីកំពុងហ្វឹកហាត់ |
| Songs written | បទចម្រៀងដែលបាននិពន្ធ |
| Guest nights hosted | ចំនួនយប់ដែលបានទទួលភ្ញៀវ |
| Teams housed | ក្រុមដែលបានស្នាក់នៅ |
| Guests and speakers | ភ្ញៀវ និងវាគ្មិន |
| Students applied | សិស្សដែលបានដាក់ពាក្យ |
| Students accepted | សិស្សដែលបានទទួល |
| Students here | សិស្សដែលនៅទីនេះ |
| Students graduated | សិស្សដែលបានបញ្ចប់ |
| Outreach teams sent | ក្រុមចេញផ្សព្វផ្សាយដែលបានបញ្ជូន |
| Outreach places | កន្លែងចេញផ្សព្វផ្សាយ |
| People reached on outreach | មនុស្សដែលបានជួបពេលចេញផ្សព្វផ្សាយ |
| Salvations on outreach | ការទទួលសង្គ្រោះពេលចេញផ្សព្វផ្សាយ |
| Healings on outreach | ការប្រោសឲ្យជាពេលចេញផ្សព្វផ្សាយ |
| Heard the gospel on outreach | បានឮដំណឹងល្អពេលចេញផ្សព្វផ្សាយ |
| Customers served | អតិថិជនដែលបានបម្រើ |

## 144. Rocks and the Scorecard — in place of OKRs and “Numbers” (My Ministry, Team, Admin, the quarter report, Nov 2026)
Across the whole app the quarter's priorities are **Rocks** (ថ្មធំ — the word the leadership meeting already used) and a ministry's weekly numbers page is its **Scorecard** (តារាងពិន្ទុ; the meeting's “Scorecard” was តារាងពិន្ទុ and now uses the same new word). “Scorecard”, “Rocks” and “Q{q} Rocks” are tab and tile labels with very little room. A rock is “on track” (ដើរតាមផែនការ), “off track” or “done” — the three words are buttons side by side on a phone. “On target / Off target” is a number against its weekly goal, which is a different thing from a rock being on track; please check the two read differently. “Earlier objectives” (គោលបំណងពីមុន) is the folded list of what was there before rocks.

| English | Khmer (draft) |
|---|---|
| Scorecard | តារាងពិន្ទុ |
| Q{q} Rocks | ថ្មធំ ត្រីមាស {q} |
| Rocks for Q{q} | ថ្មធំសម្រាប់ត្រីមាស {q} |
| on track | ដើរតាមផែនការ |
| on track · Q{q} | ដើរតាមផែនការ · ត្រីមាស {q} |
| The team | ក្រុម |
| +{n} more | +{n} ទៀត |
| {name}’s rocks | ថ្មធំរបស់ {name} |
| {team}’s rocks | ថ្មធំរបស់ {team} |
| Leadership’s rocks | ថ្មធំរបស់ថ្នាក់ដឹកនាំ |
| Every department’s rocks | ថ្មធំរបស់គ្រប់ផ្នែក |
| {dept} — the whole department | {dept} — ផ្នែកទាំងមូល |
| A rock for the whole department | ថ្មធំមួយសម្រាប់ផ្នែកទាំងមូល |
| A rock: one thing that must get done this quarter | ថ្មធំ៖ រឿងមួយដែលត្រូវតែធ្វើឲ្យហើយក្នុងត្រីមាសនេះ |
| The few things that must get done this quarter. Tap one to say where it stands: on track, off track or done. | រឿងមួយចំនួនតូចដែលត្រូវតែធ្វើឲ្យហើយក្នុងត្រីមាសនេះ។ ចុចលើមួយដើម្បីប្រាប់ថាវាដល់ណាហើយ៖ ដើរតាមផែនការ មិនដើរតាមផែនការ ឬរួចរាល់។ |
| No rocks yet for this quarter. | មិនទាន់មានថ្មធំសម្រាប់ត្រីមាសនេះនៅឡើយ។ |
| No rocks for the whole team yet. | មិនទាន់មានថ្មធំសម្រាប់ក្រុមទាំងមូលនៅឡើយ។ |
| No leadership rocks yet for this quarter. | មិនទាន់មានថ្មធំរបស់ថ្នាក់ដឹកនាំសម្រាប់ត្រីមាសនេះនៅឡើយ។ |
| No rocks for this department yet. | មិនទាន់មានថ្មធំសម្រាប់ផ្នែកនេះនៅឡើយ។ |
| No rocks for this ministry yet. | មិនទាន់មានថ្មធំសម្រាប់កិច្ចការបម្រើនេះនៅឡើយ។ |
| No rocks for the whole department yet. | មិនទាន់មានថ្មធំសម្រាប់ផ្នែកទាំងមូលនៅឡើយ។ |
| No rocks anywhere yet for this quarter. | មិនទាន់មានថ្មធំនៅកន្លែងណាសម្រាប់ត្រីមាសនេះនៅឡើយ។ |
| No rocks set for their team this quarter. | ក្រុមរបស់គាត់មិនទាន់មានថ្មធំសម្រាប់ត្រីមាសនេះទេ។ |
| Earlier objectives ({n}) | គោលបំណងពីមុន ({n}) |
| Earlier objectives · Q{q} | គោលបំណងពីមុន · ត្រីមាស {q} |
| From before we moved to rocks. Kept as they were — nothing here can be changed. | ពីមុនពេលយើងប្តូរមកប្រើថ្មធំ។ រក្សាទុកដូចដើម — មិនអាចកែអ្វីនៅទីនេះបានទេ។ |
| Only that team can change its rocks. | មានតែក្រុមនោះទេដែលអាចកែថ្មធំរបស់ខ្លួន។ |
| An earlier quarter’s rocks are kept as they were. | ថ្មធំរបស់ត្រីមាសមុនត្រូវបានរក្សាទុកដូចដើម។ |
| That rock is no longer there. | ថ្មធំនោះលែងមានទៀតហើយ។ |
| The three to seven things that must get done this quarter — each person’s, and the team’s. Every ministry has its own rocks too, on its Rocks tab. | រឿងបីទៅប្រាំពីរដែលត្រូវតែធ្វើឲ្យហើយក្នុងត្រីមាសនេះ — របស់ម្នាក់ៗ និងរបស់ក្រុម។ កិច្ចការបម្រើនីមួយៗក៏មានថ្មធំរបស់ខ្លួនដែរ នៅផ្ទាំង «ថ្មធំ» របស់ខ្លួន។ |
| Q{q} rocks nobody has updated in 30 days | ថ្មធំត្រីមាស {q} ដែលគ្មាននរណាធ្វើបច្ចុប្បន្នភាពក្នុង ៣០ ថ្ងៃ |
| A rock should be looked at every week: on track, off track or done. | ថ្មធំគួរត្រូវបានមើលរៀងរាល់សប្តាហ៍៖ ដើរតាមផែនការ មិនដើរតាមផែនការ ឬរួចរាល់។ |
| last updated {date} | ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ {date} |
| never updated | មិនដែលធ្វើបច្ចុប្បន្នភាព |
| Month, quarter and year totals | សរុបប្រចាំខែ ត្រីមាស និងឆ្នាំ |
| No numbers on the scorecard yet. | មិនទាន់មានលេខក្នុងតារាងពិន្ទុនៅឡើយ។ |
| Take it off the scorecard | ដកចេញពីតារាងពិន្ទុ |
| Take this number off the scorecard? Its weeks of numbers go with it. | ដកលេខនេះចេញពីតារាងពិន្ទុឬ? លេខប្រចាំសប្តាហ៍របស់វានឹងបាត់ទៅជាមួយ។ |
| Scorecard: {name} | តារាងពិន្ទុ៖ {name} |
| A scorecard number is something you can count every week that tells you early how things are going. Each has one owner and a goal. | លេខក្នុងតារាងពិន្ទុគឺជាអ្វីដែលអាចរាប់បានរៀងរាល់សប្តាហ៍ ដែលប្រាប់យើងឲ្យដឹងមុនថាការងារដើរយ៉ាងណា។ លេខនីមួយៗមានម្ចាស់ម្នាក់ និងគោលដៅមួយ។ |
| {d} of {n} on target this week | {d} ក្នុងចំណោម {n} ដល់គោលដៅសប្តាហ៍នេះ |
| {d} of {n} on target in week {wk} | {d} ក្នុងចំណោម {n} ដល់គោលដៅក្នុងសប្តាហ៍ទី {wk} |
| {n} not entered yet | {n} មិនទាន់បញ្ចូល |
| No goals yet. Set a goal for a number and each week shows ✓ or ✗ against it. | មិនទាន់មានគោលដៅនៅឡើយ។ កំណត់គោលដៅសម្រាប់លេខមួយ នោះសប្តាហ៍នីមួយៗនឹងបង្ហាញ ✓ ឬ ✗ ធៀបនឹងវា។ |
| No goals set yet for these numbers. | លេខទាំងនេះមិនទាន់មានគោលដៅនៅឡើយ។ |
| Set goals | កំណត់គោលដៅ |
| A goal is for one week. Leave a box empty for no goal. | គោលដៅគឺសម្រាប់មួយសប្តាហ៍។ ទុកប្រអប់ឲ្យទទេបើគ្មានគោលដៅ។ |
| Goal for {metric} | គោលដៅសម្រាប់ {metric} |
| goal {goal} | គោលដៅ {goal} |
| On target | ដល់គោលដៅ |
| Off target | មិនដល់គោលដៅ |
| Not entered yet | មិនទាន់បញ្ចូល |
| The last {n} weeks | {n} សប្តាហ៍ចុងក្រោយ |
| Show all {n} numbers | បង្ហាញលេខទាំង {n} |
| {metric}: type a number. | {metric}៖ សូមវាយលេខ។ |
| {metric} goes from {min} to {max}. | {metric} គឺពី {min} ដល់ {max}។ |
| Saved — but a goal outside its range was left out. | បានរក្សាទុក — ប៉ុន្តែគោលដៅដែលនៅក្រៅកម្រិតត្រូវបានទុកចោល។ |
| Only the ministry’s leader, Campus Leadership or an admin sets the goals. | មានតែអ្នកដឹកនាំកិច្ចការបម្រើ ថ្នាក់ដឹកនាំសាខា ឬអ្នកគ្រប់គ្រងប៉ុណ្ណោះដែលកំណត់គោលដៅ។ |
| Link to a scorecard number | ភ្ជាប់ទៅលេខក្នុងតារាងពិន្ទុ |
| Not linked to a scorecard number | មិនបានភ្ជាប់ទៅលេខក្នុងតារាងពិន្ទុទេ |
| No scorecard numbers are set for {ministry} yet. | មិនទាន់មានលេខតារាងពិន្ទុសម្រាប់ {ministry} នៅឡើយទេ។ |
| Set your ministry on the Profile tab and your team’s Scorecard will show up here, ready to fill in. | កំណត់កិច្ចការបម្រើរបស់អ្នកនៅផ្ទាំងប្រវត្តិរូប នោះតារាងពិន្ទុរបស់ក្រុមអ្នកនឹងបង្ហាញនៅទីនេះ រួចរាល់សម្រាប់បំពេញ។ |
| Scorecard (now reads as Scorecard) | តារាងពិន្ទុ |

## 146. The structure board: main job and second job; a mentee's own 1-on-1s (My Ministry → Structure, Mentorship, Nov 2026)
On the structure whiteboard a face dropped on a ministry asks, in a small box right there, "Main job here" (moves the person) or "Second job here" (they keep their main ministry and also serve here — the dashed face). "job" here is the ministry someone serves in, not paid work; if កិច្ចការបម្រើ reads better than ការងារ, use it everywhere in this section. "admin" is a tiny tag under a face (about 40px wide) — it must stay very short. "Let go" = lift your finger / release the mouse. The toasts are on screen for a few seconds. On Mentorship, one quiet line under a person I mentor says how many 1-on-1s THEY have held this month with the people they mentor; the long sentence is a privacy promise (only the count is shown, never what was said) — check that one first.

| English | Khmer (draft) |
|---|---|
| Waits for an admin | រង់ចាំអ្នកគ្រប់គ្រង |
| admin | អ្នកគ្រប់គ្រង |
| You’re looking only, so nobody moves. To move people, switch to Edit. | អ្នកកំពុងមើលតែប៉ុណ្ណោះ ដូច្នេះគ្មាននរណាផ្លាស់ទីទេ។ ដើម្បីផ្លាស់ទីមនុស្ស សូមប្តូរទៅ កែសម្រួល។ |
| Switch to Edit | ប្តូរទៅ កែសម្រួល |
| They get both ministries’ pages on My Ministry. Drag their solid face to move the main job, the dashed one to move the second. | ពួកគេមានទំព័រកិច្ចការបម្រើទាំងពីរនៅក្នុង កិច្ចការបម្រើរបស់ខ្ញុំ។ អូសមុខបន្ទាត់ជាប់របស់ពួកគេ ដើម្បីផ្លាស់ទីការងារចម្បង ហើយអូសមុខបន្ទាត់ដាច់ៗ ដើម្បីផ្លាស់ទីការងារទីពីរ។ |
| {name} is on the chart as {box}. Their profile changes only once an admin says yes (Admin → Approvals). | {name} នៅលើតារាងជា {box} ហើយ។ ប្រវត្តិរូបរបស់ពួកគេនឹងផ្លាស់ប្តូរ លុះត្រាតែអ្នកគ្រប់គ្រងយល់ព្រម (អ្នកគ្រប់គ្រង → ការអនុម័ត)។ |
| They already oversee this ministry as the department’s Director. | ពួកគេមើលការខុសត្រូវលើកិច្ចការបម្រើនេះរួចហើយ ក្នុងនាមជានាយកផ្នែក។ |
| This is already their second job. | នេះជាការងារទីពីររបស់ពួកគេរួចហើយ។ |
| They already have {n} second jobs. | ពួកគេមានការងារទីពីរ {n} រួចហើយ។ |
| {box} is already {name}’s main job | {box} ជាការងារចម្បងរបស់ {name} រួចហើយ |
| {name} no longer also serves in {box} | {name} លែងបម្រើនៅ {box} ផងដែរហើយ |
| {name}’s second job moved to {box} | ការងារទីពីររបស់ {name} បានផ្លាស់ទីទៅ {box} |
| {name} in {box} | {name} នៅ {box} |
| Main job here | ការងារចម្បងនៅទីនេះ |
| moves from {box} | ផ្លាស់ចេញពី {box} |
| Second job here | ការងារទីពីរនៅទីនេះ |
| stays in {box} too | នៅ {box} ដដែលផងដែរ |
| Let go on a ministry, a Director spot or the row of faces below. | សូមលែងនៅលើកិច្ចការបម្រើ កន្លែងនាយក ឬជួរមុខមនុស្សខាងក្រោម។ |
| {name} also serves in {box} now | ឥឡូវ {name} បម្រើនៅ {box} ផងដែរ |
| Their 1-on-1s this month: {held} held with their 1 person | ការជួបមួយទល់មួយរបស់ពួកគេខែនេះ៖ បានជួប {held} ដង ជាមួយមនុស្ស ១ នាក់របស់ពួកគេ |
| Their 1-on-1s this month: {held} held with {met} of {n} people | ការជួបមួយទល់មួយរបស់ពួកគេខែនេះ៖ បានជួប {held} ដង ជាមួយ {met} នាក់ ក្នុងចំណោម {n} នាក់ |
| {name}’s own 1-on-1s this month | ការជួបមួយទល់មួយផ្ទាល់របស់ {name} ខែនេះ |
| The people {name} mentors, and the 1-on-1s {name} has held with each this month. Only the count — what they talked about stays between the two of them. | មនុស្សដែល {name} ណែនាំ និងចំនួនការជួបមួយទល់មួយដែល {name} បានជួបជាមួយម្នាក់ៗក្នុងខែនេះ។ មានតែចំនួនប៉ុណ្ណោះ — អ្វីដែលពួកគេបាននិយាយគ្នា នៅរវាងពួកគេទាំងពីរ។ |
| {n} of {target} ✓ | {n} ក្នុងចំណោម {target} ✓ |
| {n} of {target} | {n} ក្នុងចំណោម {target} |

## 143. The structure whiteboard: changes wait for Apply again, and the SR Ministries group (My Ministry → Structure)

The line above the board once a quarter is live, the question before Apply again, and the heading the board puts over Sry Noi, LTN and Ponlork Hope.

| English | Khmer (draft) |
|---|---|
| Q{q} {year} is live — profiles match it. A change on the board waits until you tap Apply again. | Q{q} {year} ដំណើរការហើយ — ប្រវត្តិរូបត្រូវគ្នានឹងវា។ ការផ្លាស់ប្តូរលើក្តារ រង់ចាំរហូតដល់អ្នកចុច អនុវត្តម្តងទៀត។ |
| Update these profiles to match the structure? Each person is told. | ធ្វើបច្ចុប្បន្នភាពប្រវត្តិរូបទាំងនេះ ឲ្យត្រូវនឹងរចនាសម្ព័ន្ធឬ? ម្នាក់ៗនឹងត្រូវបានប្រាប់។ |
| SR Ministries | កិច្ចការបម្រើ SR |
| Stays in {box} | នៅតែក្នុង {box} |
| Also serves here | បម្រើនៅទីនេះផងដែរ |
| For someone in two ministries: they keep their main one and serve here too. | សម្រាប់អ្នកដែលនៅក្នុងកិច្ចការបម្រើពីរ៖ ពួកគេរក្សាកិច្ចការបម្រើចម្បងរបស់ពួកគេ ហើយបម្រើនៅទីនេះផងដែរ។ |

## 153. My Ministry → Today, step 2: the compact strip, each ministry’s own prompt, Hospitality’s tonight, Ask Technical, the community schools (Nov 2026)

Short labels on My Ministry’s Today screen and the one-row strip on tool ministries; “Win” is a small button (very little room). The “Ask Technical” sheet is for every staff member.

| English | Khmer (draft) |
|---|---|
| Streak, this week and badges | ថ្ងៃជាប់គ្នា សប្ដាហ៍នេះ និងមេដាយ |
| Win | ដំណឹងល្អ |
| Log each game as it ends. | កត់ត្រាការប្រកួតនីមួយៗ ពេលវាចប់។ |
| Tap when something goes out. | ចុច ពេលមានអ្វីមួយត្រូវបានផ្សាយចេញ។ |
| Tap each project you finish. | ចុច រាល់គម្រោងដែលអ្នកធ្វើចប់។ |
| Tap after each meal service. | ចុច ក្រោយពេលបម្រើអាហារម្ដងៗ។ |
| Tap as you welcome each guest. | ចុច ពេលអ្នកស្វាគមន៍ភ្ញៀវម្នាក់ៗ។ |
| Tap after each conversation. | ចុច ក្រោយការសន្ទនាម្ដងៗ។ |
| After each church visit, share a win. The churches’ numbers go in Friday’s wrap. | ក្រោយពេលទៅសួរសុខទុក្ខក្រុមជំនុំម្ដងៗ សូមចែករំលែកដំណឹងល្អមួយ។ តួលេខរបស់ក្រុមជំនុំ បញ្ចូលនៅពេលបូកសរុបថ្ងៃសុក្រ។ |
| − takes one off, ✎ types the number. | − ដកមួយចេញ ✎ វាយលេខ។ |
| Tonight | យប់នេះ |
| Tonight: {n} of {cap} beds filled · {free} free | យប់នេះ៖ គ្រែ {n} នៃ {cap} មានអ្នកគេង · ទំនេរ {free} |
| Arriving today {a} · leaving today {l} | មកដល់ថ្ងៃនេះ {a} · ចេញថ្ងៃនេះ {l} |
| published ✓ | បានផ្សាយ ✓ |
| not yet | មិនទាន់ |
| This week’s {name}: {state} | {name} សប្ដាហ៍នេះ៖ {state} |
| Next week: {state} | សប្ដាហ៍ក្រោយ៖ {state} |
| Work requests | សំណើការងារ |
| 1 open request | សំណើ 1 កំពុងរង់ចាំ |
| {n} open requests | សំណើ {n} កំពុងរង់ចាំ |
| Nothing is waiting. Anyone can ask from ☰ → Ask Technical. | គ្មានអ្វីរង់ចាំទេ។ អ្នកណាក៏អាចស្នើបានពី ☰ → ស្នើផ្នែកបច្ចេកទេស។ |
| Mark “{title}” done | សម្គាល់ “{title}” ថារួចរាល់ |
| Done | រួចរាល់ |
| See all {n} in Tasks | មើលទាំង {n} ក្នុងកិច្ចការ |
| Open them in Tasks | បើកវាក្នុងកិច្ចការ |
| Done — thank you | រួចរាល់ — អរគុណ |
| Ask Technical | ស្នើផ្នែកបច្ចេកទេស |
| Ask Technical to fix something | ស្នើផ្នែកបច្ចេកទេសឲ្យជួសជុលអ្វីមួយ |
| Sent to Technical. They see it on their page, and you can follow it in GP Tasks → Inbox. | បានផ្ញើទៅផ្នែកបច្ចេកទេសហើយ។ ពួកគេឃើញវានៅលើទំព័ររបស់ពួកគេ ហើយអ្នកអាចតាមដានវាក្នុង GP Tasks → ប្រអប់ទទួល។ |
| What needs fixing? | តើអ្វីត្រូវជួសជុល? |
| e.g. The tap is leaking | ឧ. ក្បាលរ៉ូប៊ីណេលេចទឹក |
| Where is it? | តើវានៅឯណា? |
| e.g. Room 203, the kitchen | ឧ. បន្ទប់ 203 ផ្ទះបាយ |
| Anything else they should know? (optional) | មានអ្វីផ្សេងទៀតដែលពួកគេគួរដឹងទេ? (មិនចាំបាច់) |
| Sending… | កំពុងផ្ញើ… |
| Send to Technical | ផ្ញើទៅផ្នែកបច្ចេកទេស |
| Say what needs fixing. | សូមប្រាប់ថាអ្វីត្រូវជួសជុល។ |
| No connection — try again when you’re back online. | គ្មានការតភ្ជាប់ — សូមព្យាយាមម្ដងទៀតពេលមានអ៊ីនធឺណិតវិញ។ |
| Roll | បញ្ជីវត្តមាន |
| Count our numbers from the school tool | រាប់តួលេខរបស់យើងពីឧបករណ៍សាលា |
| On — these count themselves from the tool now: {list}. A number someone types for a week still wins for that week. | បើក — ឥឡូវនេះតួលេខទាំងនេះរាប់ដោយខ្លួនឯងពីឧបករណ៍៖ {list}។ លេខដែលនរណាម្នាក់វាយសម្រាប់សប្ដាហ៍ណាមួយ នៅតែត្រូវប្រើសម្រាប់សប្ដាហ៍នោះ។ |
| Off — your numbers are typed on the Scorecard, as before. Once every student is in the tool, switch this on and these count themselves: {list}. | បិទ — តួលេខរបស់អ្នកត្រូវវាយនៅលើតារាងពិន្ទុ ដូចពីមុន។ ពេលសិស្សទាំងអស់នៅក្នុងឧបករណ៍ហើយ សូមបើកវា នោះតួលេខទាំងនេះនឹងរាប់ដោយខ្លួនឯង៖ {list}។ |
| The tool has {n} students right now. The other numbers stay typed on the Scorecard. | ឧបករណ៍មានសិស្ស {n} នាក់នៅពេលនេះ។ តួលេខផ្សេងទៀតនៅតែវាយនៅលើតារាងពិន្ទុ។ |
| Switch it off — we type them again | បិទវា — យើងវាយវាម្ដងទៀត |
| Switch it on | បើកវា |
| Count from the school tool from now on? It has {n} students right now — that is the number the base will see for Students Enrolled. | រាប់ពីឧបករណ៍សាលាចាប់ពីពេលនេះទៅ? ឥឡូវវាមានសិស្ស {n} នាក់ — នោះជាលេខដែលមូលដ្ឋាននឹងឃើញសម្រាប់សិស្សចុះឈ្មោះ។ |
| Switched off | បានបិទ |
| Switched on ✓ | បានបើក ✓ |
| The school tool is ready for you | ឧបករណ៍សាលារួចរាល់សម្រាប់អ្នកហើយ |
| Students, the roll, tests and payments. Your numbers stay as they are. | សិស្ស បញ្ជីវត្តមាន ការប្រឡង និងការបង់ប្រាក់។ តួលេខរបស់អ្នកនៅដដែល។ |
| Today’s roll is taken ✓ | បានស្រង់វត្តមានថ្ងៃនេះហើយ ✓ |
| Take today’s roll | ស្រង់វត្តមានថ្ងៃនេះ |
| {n} students | សិស្ស {n} នាក់ |

## 152. The Running on EOS shelf (☰ → Library, Nov 2026)

A new Library shelf of seven EOS books for YWAM GP's leadership, a reading plan, the tag and the trademark line on each EOS book's page. The seven summaries' Khmer (library-km.js) is Claude's translation, not yet reviewed; terms follow the app's own: Rocks ថ្មធំ, Scorecard តារាងពិន្ទុ, Issues បញ្ហា, To-dos កិច្ចការត្រូវធ្វើ, Visionary អ្នកមានចក្ខុវិស័យ, Integrator អ្នកសម្របសម្រួលអនុវត្ត.

| English | Khmer (draft) |
|---|---|
| Running on EOS | ដំណើរការតាម EOS |
| How YWAM GP’s leadership runs: what EOS is, the tools behind Rocks, the Scorecard and the weekly meeting, and how to lead and manage well with them. | របៀបដែលថ្នាក់ដឹកនាំ YWAM GP ដំណើរការ៖ EOS ជាអ្វី ឧបករណ៍នៅពីក្រោយថ្មធំ តារាងពិន្ទុ និងកិច្ចប្រជុំប្រចាំសប្តាហ៍ និងរបៀបដឹកនាំ និងគ្រប់គ្រងឲ្យបានល្អជាមួយវា។ |
| EOS®, Traction® and the EOS tools are trademarks of EOS Worldwide. These are our own summaries, not connected with or endorsed by EOS Worldwide. | EOS®, Traction® និងឧបករណ៍ EOS គឺជាពាណិជ្ជសញ្ញារបស់ EOS Worldwide។ ទាំងនេះជាសេចក្តីសង្ខេបរបស់យើងផ្ទាល់ មិនទាក់ទង ឬមិនត្រូវបានគាំទ្រដោយ EOS Worldwide ទេ។ |

Book titles and authors (library-km.js):

| English | Khmer (draft) |
|---|---|
| What the Heck Is EOS? — Gino Wickman & Tom Bouwer | EOS ជាអ្វីទៅ? — ជីណូ វិកមែន និង ថម បូវើ |
| Traction — Gino Wickman | ត្រាក់សិន — ជីណូ វិកមែន |
| Get a Grip — Gino Wickman & Mike Paton | ចាប់ឲ្យជាប់ — ជីណូ វិកមែន និង ម៉ៃក៍ ផេតុន |
| Rocket Fuel — Gino Wickman & Mark C. Winters | ឥន្ធនៈរ៉ុក្កែត — ជីណូ វិកមែន និង ម៉ាក ស៊ី. វីនធើស |
| How to Be a Great Boss — Gino Wickman & René Boer | របៀបក្លាយជាប្រធានដ៏ល្អ — ជីណូ វិកមែន និង រ៉េណេ បួរ |
| Process! — Mike Paton & Lisa González | ដំណើរការ! — ម៉ៃក៍ ផេតុន និង លីសា ហ្គនហ្សាឡេស |
| The EOS Life — Gino Wickman | ជីវិត EOS — ជីណូ វិកមែន |

The book quiz (Check what you remember, after Done — mark as read). The three questions of each book with a quiz are in library-km.js (`quiz`), Claude's translation too.

| English | Khmer (draft) |
|---|---|
| Check what you remember | ពិនិត្យមើលអ្វីដែលអ្នកចងចាំ |
| {n} questions | {n} សំណួរ |
| Try the quiz again | សាកល្បងសំណួរម្តងទៀត |
| best {n} of {m} | ល្អបំផុត {n} ក្នុងចំណោម {m} |
| Question {n} of {m} | សំណួរទី {n} ក្នុងចំណោម {m} |
| {n} of {m} right | ត្រូវ {n} ក្នុងចំណោម {m} |
| Answer: {a} | ចម្លើយ៖ {a} |
| You chose: {a} | អ្នកបានជ្រើសរើស៖ {a} |
| Quizzes: {n} taken · {r} of {m} right | សំណួរ៖ បានធ្វើ {n} · ត្រូវ {r} ក្នុងចំណោម {m} |
| Quiz {n}/{m} | សំណួរ {n}/{m} |


## 154. My Ministry, simpler: three tabs, the one-line header, Today with less on it (Nov 2026)

My Ministry now has three tabs — Today · Our tools · Our plan. “Tab: …” are the short forms for the tab row (three must fit on a 320px phone). The lines under each button on Our tools are one short line each. “Hold a tile…” is a one-time hint under Today’s tiles; “{n} open” counts tasks not yet done.

| English | Khmer (draft) |
|---|---|
| About this ministry | អំពីកិច្ចការបម្រើនេះ |
| Type the number | វាយលេខ |
| More options for {metric} | ជម្រើសផ្សេងទៀតសម្រាប់ {metric} |
| Hold a tile to take one off or type a number. | ចុចប្រអប់មួយឲ្យជាប់ ដើម្បីដកមួយចេញ ឬវាយលេខ។ |
| Tap a tile each time it happens. | ចុចប្រអប់មួយរាល់ពេលដែលវាកើតឡើង។ |
| Share a win | ចែករំលែកដំណឹងល្អ |
| See the wins | មើលដំណឹងល្អ |
| Our tools | ឧបករណ៍របស់យើង |
| Our plan | ផែនការរបស់យើង |
| Tab: Our tools | ឧបករណ៍ |
| Tab: Our plan | ផែនការ |
| None yet | មិនទាន់មាន |
| {n} open | {n} មិនទាន់រួច |
| Take orders and count the day’s sales | ទទួលការកុម្ម៉ង់ និងរាប់ការលក់ប្រចាំថ្ងៃ |
| Who is on which shift | នរណានៅវេនណា |
| The week’s cups, sales and best sellers | ចំនួនកែវ ការលក់ និងមុខទំនិញលក់ដាច់ប្រចាំសប្តាហ៍ |
| Menu, checklists and shifts | ម៉ឺនុយ បញ្ជីត្រួតពិនិត្យ និងវេន |
| Take today’s roll | ស្រង់វត្តមានថ្ងៃនេះ |
| Every student’s page | ទំព័ររបស់សិស្សម្នាក់ៗ |
| Test scores and passing | ពិន្ទុតេស្ត និងការជាប់ |
| Who has paid | នរណាបានបង់ប្រាក់ |
| Enrolment, attendance and results | ការចុះឈ្មោះ វត្តមាន និងលទ្ធផល |
| Speakers, students, events and outreach | វាគ្មិន សិស្ស ព្រឹត្តិការណ៍ និងការផ្សព្វផ្សាយ |
| Fees, income, expenses and the budget | ថ្លៃសិក្សា ចំណូល ចំណាយ និងថវិកា |
| Plan the fast and its gatherings | រៀបចំការតមអាហារ និងការជួបជុំ |
| Prayer needs sent to the team | សេចក្តីត្រូវការអធិស្ឋានដែលបានផ្ញើមកក្រុម |
| Wednesdays, hours and testimonies | ថ្ងៃពុធ ម៉ោង និងទីបន្ទាល់ |
| Who plays and sings each service | នរណាលេងភ្លេង និងច្រៀងក្នុងកម្មវិធីនីមួយៗ |
| The musicians and what they play | តន្ត្រីករ និងឧបករណ៍ដែលពួកគេលេង |
| Our song list | បញ្ជីចម្រៀងរបស់យើង |
| Services, practice and training | កម្មវិធី ការហាត់សម និងការបណ្តុះបណ្តាល |
| This week’s schedule | កាលវិភាគសប្តាហ៍នេះ |
| Rooms, beds and bookings | បន្ទប់ គ្រែ និងការកក់ |


## 155. My Ministry, phase one — the core numbers (Nov 2026)

A short line under a ministry's Scorecard, and the leader's link beside it.

- For now we only ask for our core numbers — the few we report. Keep it simple.
- Showing all our numbers.
- Show all our numbers ({n} more)
- Back to our core numbers

## 164. Support raising: one tracker for a husband and wife (Nov 2026)

The card at the top of Support raising, and the two phone messages (in api.js PUSH_TEXT).

- Your ministry partners, who you support each month, and what you are trusting God for. Only you and {name} see these lists.
- Shared with {name} — you both see and change the same lists.
- Stop sharing
- {name} would like to keep one support tracker with you.
- Your partners and who you support are put together in one list you both see and change. If you stop sharing later, you each keep a copy.
- Yes, share it
- Waiting for {name} to say yes.
- Take it back
- Married? Keep one tracker with your husband or wife
- Keep one tracker with your husband or wife
- They get a message and say yes first. Then your lists become one list you both see and change.
- Who?
- Choose…
- Ask them
- They already share a tracker with someone else.
- You already share your tracker.
- Choose who first.
- Asked — they’ll get a message.
- Your tracker is shared now.
- Stop sharing? You each keep a copy of the lists as they are now.
- Take back the ask?

## 162. Today: the week's numbers any day, for ministries with nothing to count daily (Nov 2026)

- This week’s numbers
- {n} numbers for the week — enter them any day. Most carry over from last week.
- Enter this week’s numbers
- Our numbers here are for the whole week — enter them below any day. Share a win when there is one.

## 163. GP Media: Our socials — followers that come in by themselves (Nov 2026)

The tool page under Our tools, and one line on the Scorecard. Facebook, Instagram, YouTube, TikTok, Netlify and the variable names stay as written.

- Our socials
- Followers come in by themselves
- Nothing to read yet — the keys or the channel are not set.
- That doesn’t look like a YouTube channel. Paste its link or its @name.
- Could not load our socials.
- Facebook, Instagram and YouTube followers come in by themselves every morning — nobody types them. TikTok is still typed on the Scorecard.
- Not connected yet — an admin adds the Facebook page’s key.
- Comes with the Facebook page, once the Instagram account is linked to it.
- Not connected yet — an admin adds the YouTube key.
- Add our channel below.
- TikTok doesn’t let apps read followers yet — type it on the Scorecard.
- Our YouTube channel
- Its link or @name
- Bringing them in…
- Bring the numbers in now
- Last brought in {when}.
- A number someone typed this week is kept, not replaced.
- For an admin: how to connect them
- In Netlify → Site configuration → Environment variables, add:
- a long-lived Page access token for this campus’s Facebook page (Meta for Developers → Graph API Explorer). Its Instagram must be a business or creator account linked to the page.
- an API key from Google Cloud with the YouTube Data API v3 turned on.
- Then redeploy. The keys never go in the app, the chat or the code.
- Followers on Facebook, Instagram and YouTube come in by themselves from our socials. Enter the rest here.

## 156. The Finances leader opens every ministry (Nov 2026)

The line under a ministry's name on My Ministry for the Finances ministry's leader, and a sentence added under "Ministry
leader of" in Admin → a person → Edit profile.

| English | Khmer (draft) |
|---|---|
| As the Finances leader you can open every ministry on your campus | ក្នុងនាមជាអ្នកដឹកនាំផ្នែកហិរញ្ញវត្ថុ អ្នកអាចបើកកិច្ចការបម្រើទាំងអស់នៅសាខារបស់អ្នក |
| The Finances leader can also open every ministry on their campus (not Campus Leadership). | អ្នកដឹកនាំផ្នែកហិរញ្ញវត្ថុក៏អាចបើកកិច្ចការបម្រើទាំងអស់នៅសាខារបស់ពួកគេផងដែរ (មិនមែនថ្នាក់ដឹកនាំសាខា)។ |

## 157. Where someone serves (set by an admin or the quarter's structure), and the access fixes (Nov 2026)

Profile & settings shows campus, department and ministry to read; Admin → a person → Edit profile says which placements an
admin made (they stay when a quarter's structure is made live).

| English | Khmer (draft) |
|---|---|
| Where you serve is set each quarter by your campus leadership’s structure, or by an admin. If it’s wrong, ask an admin. | កន្លែងដែលអ្នកបម្រើ ត្រូវបានកំណត់រៀងរាល់ត្រីមាសដោយរចនាសម្ព័ន្ធរបស់ថ្នាក់ដឹកនាំសាខា ឬដោយអ្នកគ្រប់គ្រង។ បើវាមិនត្រឹមត្រូវ សូមសួរអ្នកគ្រប់គ្រង។ |
| What you add here stays when a quarter’s structure is made live. | អ្វីដែលអ្នកបន្ថែមនៅទីនេះ នៅដដែល ពេលរចនាសម្ព័ន្ធត្រីមាសណាមួយត្រូវបានដាក់ឲ្យប្រើ។ |
| Usually set by the quarter’s structure. A change here holds until a later quarter’s structure is made live. | ជាធម្មតាកំណត់ដោយរចនាសម្ព័ន្ធប្រចាំត្រីមាស។ ការផ្លាស់ប្តូរនៅទីនេះនៅដដែល រហូតដល់រចនាសម្ព័ន្ធត្រីមាសក្រោយត្រូវបានដាក់ឲ្យប្រើ។ |
| Set by an admin in Q{q} {y} — the structure leaves it until a later quarter is made live. | កំណត់ដោយអ្នកគ្រប់គ្រងក្នុងត្រីមាសទី {q} ឆ្នាំ {y} — រចនាសម្ព័ន្ធមិនប៉ះវាទេ រហូតដល់ត្រីមាសក្រោយត្រូវបានដាក់ឲ្យប្រើ។ |
| Hand it back to the structure | ប្រគល់វាទៅរចនាសម្ព័ន្ធវិញ |
| Added by an admin: | បន្ថែមដោយអ្នកគ្រប់គ្រង៖ |
| Handed back — the next structure made live sets it. | បានប្រគល់វិញ — រចនាសម្ព័ន្ធបន្ទាប់ដែលដាក់ឲ្យប្រើនឹងកំណត់វា។ |
| Only an admin can choose this ministry’s leader — leading it opens more of the app. | មានតែអ្នកគ្រប់គ្រងទេ ដែលអាចជ្រើសរើសអ្នកដឹកនាំកិច្ចការបម្រើនេះ — ការដឹកនាំវា បើកផ្នែកផ្សេងៗទៀតនៃកម្មវិធី។ |
| Asked — your partner needs to choose the same counsellor too, since they will see both your answers. | បានស្នើសុំហើយ — ដៃគូរបស់អ្នកក៏ត្រូវជ្រើសរើសអ្នកប្រឹក្សាដដែលនេះដែរ ព្រោះគាត់នឹងឃើញចម្លើយរបស់អ្នកទាំងពីរ។ |

## 158. The structure: a list or a whiteboard to edit, Team → Structure to look at (Nov 2026)

The List | Whiteboard switch on Campus Leadership's Structure tab, and Team → Structure's lines (it only shows what was made live).

| English | Khmer (draft) |
|---|---|
| Whiteboard | ក្តារស |
| How to show it | របៀបបង្ហាញ |
| Editing: tap ＋ to add someone, tap a person for more. | កំពុងកែ៖ ចុច ＋ ដើម្បីបន្ថែមអ្នកណាម្នាក់ ចុចលើមនុស្សម្នាក់ដើម្បីមើលបន្ថែម។ |
| Viewing — nobody can be moved by accident. | កំពុងមើល — គ្មាននរណាម្នាក់ត្រូវបានផ្លាស់ទីដោយចៃដន្យទេ។ |
| Tap ＋ to add someone to a box, tap a person for more — or drag them onto a box. | ចុច ＋ ដើម្បីបន្ថែមអ្នកណាម្នាក់ទៅក្នុងប្រអប់ ចុចលើមនុស្សម្នាក់ដើម្បីមើលបន្ថែម — ឬអូសគាត់ទៅលើប្រអប់។ |
| Q{q} {year}’s structure isn’t live yet. It shows here once Campus Leadership makes it live. | រចនាសម្ព័ន្ធត្រីមាសទី {q} ឆ្នាំ {year} មិនទាន់ដាក់ឲ្យប្រើនៅឡើយទេ។ វានឹងបង្ហាញនៅទីនេះ ពេលថ្នាក់ដឹកនាំសាខាដាក់វាឲ្យប្រើ។ |
| Made live on {date}. | បានដាក់ឲ្យប្រើនៅថ្ងៃ {date}។ |
| From everyone’s profile — this quarter’s structure hasn’t been made live yet. | តាមប្រវត្តិរូបរបស់មនុស្សគ្រប់គ្នា — រចនាសម្ព័ន្ធត្រីមាសនេះមិនទាន់ដាក់ឲ្យប្រើនៅឡើយទេ។ |
| To change it: My Ministry → Campus Leadership → Structure. | ដើម្បីផ្លាស់ប្តូរ៖ ការបម្រើរបស់ខ្ញុំ → ថ្នាក់ដឹកនាំសាខា → រចនាសម្ព័ន្ធ។ |

## 159. The smaller access fixes (Nov 2026)

A student's portal before they are accepted; leadership and admin codes after too many wrong tries.

| English | Khmer (draft) |
|---|---|
| Once you are accepted, the GP app opens for you here: your weekly schedules, goals, habits, mentorship and the Library. | ពេលអ្នកត្រូវបានទទួលយក កម្មវិធី GP នឹងបើកសម្រាប់អ្នកនៅទីនេះ៖ កាលវិភាគប្រចាំសប្តាហ៍ គោលដៅ ទម្លាប់ ការណែនាំ និងបណ្ណាល័យ។ |

## 160. New ministries — Community Night, HR, Admin — and Worship as GP Music (Nov 2026)

Ministry and number names (My Ministry, the Scorecard, the KPI guide). The Worship ministry is now shown as GP Music.

| English | Khmer (draft) |
|---|---|
| GP Music | តន្ត្រី GP |
| GP Music rota | កាលវិភាគតន្ត្រី GP |
| Services held, how many came and practice hours fill in GP Music’s numbers by themselves. | កម្មវិធីដែលបានធ្វើ ចំនួនអ្នកមក និងម៉ោងហាត់សម បំពេញលេខរបស់តន្ត្រី GP ដោយខ្លួនឯង។ |
| Songs of our own: when one is written, recorded or uploaded, GP Music’s song numbers count it in that week. | ចម្រៀងផ្ទាល់ខ្លួនរបស់យើង៖ ពេលបទមួយត្រូវបានសរសេរ ថត ឬបង្ហោះ លេខចម្រៀងរបស់តន្ត្រី GP រាប់វាក្នុងសប្តាហ៍នោះ។ |
| Community Nights Held | រាត្រីសហគមន៍ដែលបានរៀបចំ |
| People Attended | មនុស្សដែលបានចូលរួម |
| First-Time Guests | ភ្ញៀវដែលមកលើកដំបូង |
| Contracts Signed | កិច្ចសន្យាដែលបានចុះហត្ថលេខា |
| Candidates Followed Up | បេក្ខជនដែលបានតាមដាន |
| Interviews Held | ការសម្ភាសន៍ដែលបានធ្វើ |
| New Staff Welcomed | បុគ្គលិកថ្មីដែលបានស្វាគមន៍ |
| Requests Handled | សំណើដែលបានដោះស្រាយ |
| Documents Processed | ឯកសារដែលបានរៀបចំ |
| Visas Processed | ទិដ្ឋាការដែលបានដំណើរការ |

## 165. Performance improvement plans (Nov 2026)

Mentorship → a person → 📋 Performance improvement plan, and the plan's own page. Hard words for the person reading them: the consequence line (they go home if the goals are not met) and "Not improved — they will go home" are worth checking first — kind, but leaving no doubt. Also the phone notifications in api.js PUSH_TEXT (pipShared, pipSelf, pipExtended, pipImproved, pipClosedEnd, pipEnded).

| English | Khmer (draft) |
|---|---|
| Draft — not shared yet | សេចក្តីព្រាង — មិនទាន់ចែករំលែកនៅឡើយ |
| Extended | បានពន្យារ |
| Improved — closed | បានកែលម្អ — បានបិទ |
| Not improved — ended | មិនបានកែលម្អ — បានបញ្ចប់ |
| {n} days left | នៅសល់ {n} ថ្ងៃ |
| 1 day left | នៅសល់ 1 ថ្ងៃ |
| Ends today | បញ្ចប់នៅថ្ងៃនេះ |
| The end date has passed | ថ្ងៃបញ្ចប់បានកន្លងផុតហើយ |
| Check-ins every two weeks | ជួបពិនិត្យរៀងរាល់ពីរសប្តាហ៍ម្តង |
| Check-ins every week | ជួបពិនិត្យរៀងរាល់សប្តាហ៍ |
| If these goals are not met by {date}, your time on staff at YWAM GP will end and you will go home. We want you to succeed, and we will walk with you through this. | ប្រសិនបើគោលដៅទាំងនេះមិនសម្រេចបានត្រឹម {date} ទេ ពេលវេលារបស់អ្នកជាបុគ្គលិកនៅ YWAM GP នឹងត្រូវបញ្ចប់ ហើយអ្នកនឹងត្រឡប់ទៅផ្ទះវិញ។ យើងចង់ឲ្យអ្នកជោគជ័យ ហើយយើងនឹងដើរជាមួយអ្នកក្នុងដំណើរនេះ។ |
| Performance improvement plan | ផែនការកែលម្អការងារ |
| For when things aren’t improving: clear goals, the help you’ll give, check-ins, and a clear end date. | សម្រាប់ពេលដែលអ្វីៗមិនបានប្រសើរឡើង៖ គោលដៅច្បាស់លាស់ ជំនួយដែលអ្នកនឹងផ្តល់ ការជួបពិនិត្យ និងថ្ងៃបញ្ចប់ច្បាស់លាស់។ |
| Start a plan for {name} | ចាប់ផ្តើមផែនការសម្រាប់ {name} |
| Your improvement plan | ផែនការកែលម្អរបស់អ្នក |
| It runs until {date}. Rate your own progress as you go. | វាដំណើរការរហូតដល់ {date}។ សូមវាយតម្លៃវឌ្ឍនភាពរបស់អ្នកផ្ទាល់ តាមដំណើរ។ |
| Please read it and let your leader know you understand it. | សូមអានវា ហើយប្រាប់អ្នកដឹកនាំរបស់អ្នកថាអ្នកយល់។ |
| Open my plan | បើកផែនការរបស់ខ្ញុំ |
| Improvement plans you lead | ផែនការកែលម្អដែលអ្នកដឹកនាំ |
| No open plans. Start one from the page of someone you mentor. | គ្មានផែនការបើកទេ។ ចាប់ផ្តើមមួយពីទំព័ររបស់អ្នកដែលអ្នកណែនាំ។ |
| Closed plans · {n} | ផែនការដែលបានបិទ · {n} |
| Start a plan for someone on staff | ចាប់ផ្តើមផែនការសម្រាប់បុគ្គលិកម្នាក់ |
| Your improvement plan is waiting for you to read it | ផែនការកែលម្អរបស់អ្នកកំពុងរង់ចាំឲ្យអ្នកអាន |
| Time to rate your own progress on your improvement plan | ដល់ពេលវាយតម្លៃវឌ្ឍនភាពផ្ទាល់ខ្លួនលើផែនការកែលម្អរបស់អ្នកហើយ |
| This plan isn’t here — it may have been removed, or it isn’t yours to see. | ផែនការនេះមិនមាននៅទីនេះទេ — វាប្រហែលជាត្រូវបានលុប ឬវាមិនមែនសម្រាប់អ្នកមើលទេ។ |
| next around {date} | លើកក្រោយប្រហែល {date} |
| Made by {name} | បង្កើតដោយ {name} |
| Only you and the other leaders can see this draft. {name} sees it once you share it. | មានតែអ្នក និងអ្នកដឹកនាំផ្សេងទៀតទេ ដែលអាចមើលសេចក្តីព្រាងនេះ។ {name} នឹងឃើញវា ពេលអ្នកចែករំលែក។ |
| This plan is here to help you grow. Read it slowly, ask about anything that isn’t clear, and rate your own progress as you go. | ផែនការនេះមានដើម្បីជួយអ្នកឲ្យរីកចម្រើន។ សូមអានវាយឺតៗ សួរអំពីអ្វីដែលមិនច្បាស់ ហើយវាយតម្លៃវឌ្ឍនភាពរបស់អ្នកផ្ទាល់តាមដំណើរ។ |
| What isn’t working | អ្វីដែលមិនដំណើរការល្អ |
| How we’ll know | របៀបដែលយើងនឹងដឹង |
| The help we’ll give | ជំនួយដែលយើងនឹងផ្តល់ |
| Leader’s last rating | ការវាយតម្លៃចុងក្រោយរបស់អ្នកដឹកនាំ |
| Your own rating | ការវាយតម្លៃផ្ទាល់ខ្លួនរបស់អ្នក |
| {name}’s own rating | ការវាយតម្លៃផ្ទាល់ខ្លួនរបស់ {name} |
| How do you think you’re doing? | តើអ្នកគិតថាអ្នកធ្វើបានយ៉ាងដូចម្តេច? |
| A few words (optional) | ពាក្យពីរបីឃ្លា (ស្រេចចិត្ត) |
| Save my rating | រក្សាទុកការវាយតម្លៃរបស់ខ្ញុំ |
| If things don’t change | ប្រសិនបើអ្វីៗមិនផ្លាស់ប្តូរ |
| {who} read and understood this on {date}. | {who} បានអាន និងយល់រឿងនេះនៅ {date}។ |
| Have you read it all? | តើអ្នកបានអានវាទាំងអស់ហើយឬនៅ? |
| Anything you want to say (optional) | អ្វីដែលអ្នកចង់និយាយ (ស្រេចចិត្ត) |
| I’ve read and understand | ខ្ញុំបានអាន ហើយយល់ |
| {name} hasn’t said they’ve read it yet. | {name} មិនទាន់បានប្រាប់ថាបានអានវានៅឡើយទេ។ |
| Share with {name} | ចែករំលែកជាមួយ {name} |
| Delete the draft | លុបសេចក្តីព្រាង |
| Add a check-in | បន្ថែមការជួបពិនិត្យ |
| Save the check-in | រក្សាទុកការជួបពិនិត្យ |
| Close or extend the plan | បិទ ឬពន្យារផែនការ |
| Improved — close the plan | បានកែលម្អ — បិទផែនការ |
| Extend | ពន្យារ |
| Not improved — they will go home | មិនបានកែលម្អ — ពួកគេនឹងត្រឡប់ទៅផ្ទះវិញ |
| New end date | ថ្ងៃបញ្ចប់ថ្មី |
| This ends {name}’s time on staff. HR and the admins on their campus will be told so they can help arrange it. | រឿងនេះបញ្ចប់ពេលវេលារបស់ {name} ជាបុគ្គលិក។ ធនធានមនុស្ស និងអ្នកគ្រប់គ្រងនៅទីតាំងរបស់ពួកគេនឹងត្រូវបានប្រាប់ ដើម្បីជួយរៀបចំ។ |
| A note | កំណត់ចំណាំ |
| Close the plan | បិទផែនការ |
| Extend the plan | ពន្យារផែនការ |
| End the plan — they will go home | បញ្ចប់ផែនការ — ពួកគេនឹងត្រឡប់ទៅផ្ទះវិញ |
| Check-ins | ការជួបពិនិត្យ |
| Extended from {from} to {to} | បានពន្យារពី {from} ដល់ {to} |
| Edit the plan | កែផែនការ |
| A plan for {name} | ផែនការសម្រាប់ {name} |
| Say it kindly and plainly. Clear goals, the help you’ll give, and a clear end date are what make a plan fair. | និយាយដោយសប្បុរស និងច្បាស់លាស់។ គោលដៅច្បាស់ ជំនួយដែលអ្នកនឹងផ្តល់ និងថ្ងៃបញ្ចប់ច្បាស់ ធ្វើឲ្យផែនការមួយយុត្តិធម៌។ |
| What you have seen, and why it matters | អ្វីដែលអ្នកបានឃើញ និងហេតុអ្វីវាសំខាន់ |
| The goal | គោលដៅ |
| Add a goal | បន្ថែមគោលដៅ |
| How long | រយៈពេលប៉ុន្មាន |
| End date | ថ្ងៃបញ្ចប់ |
| Every week | រៀងរាល់សប្តាហ៍ |
| Every two weeks | រៀងរាល់ពីរសប្តាហ៍ម្តង |
| Leave it empty to use the standard words, with the end date. | ទុកវាទទេ ដើម្បីប្រើពាក្យធម្មតា ជាមួយថ្ងៃបញ្ចប់។ |
| Save as a draft | រក្សាទុកជាសេចក្តីព្រាង |
| {name} won’t see it until you share it. | {name} នឹងមិនឃើញវាទេ រហូតដល់អ្នកចែករំលែក។ |
| Say what isn’t working first. | សូមប្រាប់អ្វីដែលមិនដំណើរការល្អជាមុនសិន។ |
| Add at least one goal. | សូមបន្ថែមគោលដៅយ៉ាងហោចណាស់មួយ។ |
| Pick an end date after the start. | សូមជ្រើសថ្ងៃបញ្ចប់ក្រោយថ្ងៃចាប់ផ្តើម។ |
| They already have an open plan. | ពួកគេមានផែនការមួយកំពុងបើករួចហើយ។ |
| You can’t do that on this plan. | អ្នកមិនអាចធ្វើរឿងនោះលើផែនការនេះបានទេ។ |
| Rate a goal or write a note first. | សូមវាយតម្លៃគោលដៅមួយ ឬសរសេរកំណត់ចំណាំជាមុនសិន។ |
| Shared with {name} | បានចែករំលែកជាមួយ {name} |
| Delete this draft? | លុបសេចក្តីព្រាងនេះ? |
| End the plan? {name} will go home, and HR will be told. | បញ្ចប់ផែនការ? {name} នឹងត្រឡប់ទៅផ្ទះវិញ ហើយធនធានមនុស្សនឹងត្រូវបានប្រាប់។ |
| Met | សម្រេចបាន |
| Making progress | កំពុងរីកចម្រើន |

## 161. Kitchen Finance — Culinary's weekly budget and spending (Nov 2026)

The Kitchen Finance tab on Culinary's My Ministry (teams/32-kitchen.js). "Cash advance" is ប្រាក់បុរេប្រទាន, "receipt"
បង្កាន់ដៃ, "bill" វិក្កយបត្រ — worth checking those three first, they repeat. "Tab: Kitchen Finance" is the short tab label.

| English | Khmer (draft) |
|---|---|
| Type an amount above zero. | សូមវាយចំនួនទឹកប្រាក់លើសពីសូន្យ។ |
| Say who bought it. | សូមប្រាប់ថានរណាជាអ្នកទិញ។ |
| This advance has already been handed in. | ប្រាក់បុរេប្រទាននេះបានប្រគល់ត្រឡប់រួចហើយ។ |
| No cash advance has been given this week. | សប្តាហ៍នេះមិនទាន់មានប្រាក់បុរេប្រទាននៅឡើយទេ។ |
| Only the office can do that. | មានតែការិយាល័យទេដែលអាចធ្វើបាន។ |
| That list is full for this week. | បញ្ជីនោះពេញហើយសម្រាប់សប្តាហ៍នេះ។ |
| That week can’t be changed yet. | មិនទាន់អាចកែប្រែសប្តាហ៍នោះបានទេ។ |
| Which week | សប្តាហ៍ណា |
| Back to this week | ត្រឡប់ទៅសប្តាហ៍នេះ |
| Budget this week | ថវិកាសប្តាហ៍នេះ |
| {n} meals × {price} | {n} ពេល × {price} |
| {price} a person · {n} days ({from}) | {price} ក្នុងម្នាក់ · {n} ថ្ងៃ ({from}) |
| One fewer at {meal} | ដកមួយនាក់ពី{meal} |
| People at {meal} | ចំនួនមនុស្សនៅ{meal} |
| One more at {meal} | បន្ថែមមួយនាក់ទៅ{meal} |
| Not cooked | មិនចម្អិន |
| People this week | ចំនួនមនុស្សសប្តាហ៍នេះ |
| How many eat at each meal, day by day. | ចំនួនអ្នកញ៉ាំនៅពេលនីមួយៗ តាមថ្ងៃនីមួយៗ។ |
| How many eat at each meal — the same number every day. | ចំនួនអ្នកញ៉ាំនៅពេលនីមួយៗ — ចំនួនដដែលរៀងរាល់ថ្ងៃ។ |
| Started from last week’s numbers. | ចាប់ផ្តើមពីចំនួនសប្តាហ៍មុន។ |
| ← Same number every day | ← ចំនួនដដែលរៀងរាល់ថ្ងៃ |
| Numbers change by day → | ចំនួនប្រែប្រួលតាមថ្ងៃ → |
| {p}% of the week’s budget spent | បានចំណាយ {p}% នៃថវិកាសប្តាហ៍ |
| Over by | លើសចំនួន |
| Cook {a} | ចុងភៅ {a} |
| not counted | មិនរាប់បញ្ចូល |
| Groceries {a} · cash advance {b} · other {c} | គ្រឿងម្ហូប {a} · ប្រាក់បុរេប្រទាន {b} · ផ្សេងៗ {c} |
| Foreigner food {a} | ម្ហូបបរទេស {a} |
| Include in budget: | រាប់បញ្ចូលក្នុងថវិកា៖ |
| Cook’s pay | ប្រាក់ខែចុងភៅ |
| Foreigner food | ម្ហូបបរទេស |
| {d} of {n} days · {amt} a month | {d} ក្នុងចំណោម {n} ថ្ងៃ · {amt} ក្នុងមួយខែ |
| {amt} a month, spread day by day. | {amt} ក្នុងមួយខែ បែងចែកតាមថ្ងៃ។ |
| In US$. Receipt in riel? Divide by {rate} (40,000 ៛ = $10). | ជាដុល្លារ។ បង្កាន់ដៃជាប្រាក់រៀល? ចែកនឹង {rate} (40,000 ៛ = $10)។ |
| no receipt | គ្មានបង្កាន់ដៃ |
| ✓ Paid | ✓ បានបង់ |
| Not paid yet | មិនទាន់បង់ |
| Bill of {date} | វិក្កយបត្រ {date} |
| Vendor | អ្នកលក់ |
| Who sent the bill | អ្នកផ្ញើវិក្កយបត្រ |
| Bill date | កាលបរិច្ឆេទវិក្កយបត្រ |
| Total $ | សរុប $ |
| Save bill | រក្សាទុកវិក្កយបត្រ |
| Add another bill | បន្ថែមវិក្កយបត្រមួយទៀត |
| Add this week’s grocery bill | បន្ថែមវិក្កយបត្រគ្រឿងម្ហូបសប្តាហ៍នេះ |
| Grocery payment | ការបង់ប្រាក់គ្រឿងម្ហូប |
| The vendor adds up the week’s order and sends one bill. | អ្នកលក់បូកសរុបការបញ្ជាទិញប្រចាំសប្តាហ៍ ហើយផ្ញើវិក្កយបត្រមួយ។ |
| Cash advance | ប្រាក់បុរេប្រទាន |
| Give the kitchen $ | ឲ្យផ្ទះបាយ $ |
| Give cash advance | ឲ្យប្រាក់បុរេប្រទាន |
| No advance for this week yet. It shows here once the office gives it. | សប្តាហ៍នេះមិនទាន់មានប្រាក់បុរេប្រទានទេ។ វានឹងបង្ហាញនៅទីនេះ ពេលការិយាល័យផ្តល់ឲ្យ។ |
| Kitchen has it | ផ្ទះបាយកំពុងកាន់ |
| Receipts handed in | បានប្រគល់បង្កាន់ដៃ |
| Checked ✓ | បានពិនិត្យ ✓ |
| {a} short | ខ្វះ {a} |
| {a} over | លើស {a} |
| given | បានឲ្យ |
| spent | បានចំណាយ |
| left | នៅសល់ |
| Given by {name} on {date}. | ឲ្យដោយ {name} នៅ {date}។ |
| $ amount | ចំនួន $ |
| Amount in US dollars | ចំនួនទឹកប្រាក់ជាដុល្លារ |
| What (optional) | អ្វី (មិនចាំបាច់) |
| What was bought | អ្វីដែលបានទិញ |
| Got a receipt | មានបង្កាន់ដៃ |
| {n} without a receipt. | {n} គ្មានបង្កាន់ដៃ។ |
| Cash giving back $ | ប្រាក់សងត្រឡប់ $ |
| Hand in receipts | ប្រគល់បង្កាន់ដៃ |
| The kitchen is spending it. It comes to you to check once the receipts are handed in. | ផ្ទះបាយកំពុងចាយ។ វានឹងមកដល់អ្នកដើម្បីពិនិត្យ ពេលបង្កាន់ដៃត្រូវបានប្រគល់។ |
| {cash} cash and {n} receipts handed in. | បានប្រគល់ប្រាក់ {cash} និងបង្កាន់ដៃ {n}។ |
| It adds up. | ត្រូវគ្នា។ |
| Send back | ផ្ញើត្រឡប់ |
| ✓ Checked | ✓ បានពិនិត្យ |
| Waiting for the office to check it. | កំពុងរង់ចាំការិយាល័យពិនិត្យ។ |
| Checked {date} by {name} · {cash} cash came back. | បានពិនិត្យ {date} ដោយ {name} · ប្រាក់ត្រឡប់មកវិញ {cash}។ |
| Dish on {date} | ម្ហូបនៅ {date} |
| e.g. Mexican tacos | ឧ. តាកូម៉ិកស៊ិក |
| bought by {name} | ទិញដោយ {name} |
| Nothing bought for it yet. | មិនទាន់ទិញអ្វីសម្រាប់វានៅឡើយ។ |
| Bought by | ទិញដោយ |
| What (e.g. cheese, tortillas) | អ្វី (ឧ. ឈីស នំតរទីយ៉ា) |
| Add a foreigner food expense | បន្ថែមការចំណាយម្ហូបបរទេស |
| Separate from the cash advance — often bought by whoever is cooking it. | ដាច់ដោយឡែកពីប្រាក់បុរេប្រទាន — ជាញឹកញាប់ទិញដោយអ្នកដែលចម្អិន។ |
| Foreigner food Wednesday | ម្ហូបបរទេសថ្ងៃពុធ |
| Nothing else this week. | សប្តាហ៍នេះគ្មានអ្វីផ្សេងទៀតទេ។ |
| Paid how or by whom (optional) | បង់ដោយរបៀបណា ឬដោយនរណា (មិនចាំបាច់) |
| Paid how or by whom | បង់ដោយរបៀបណា ឬដោយនរណា |
| Add an other expense | បន្ថែមការចំណាយផ្សេងទៀត |
| Kitchen expenses not paid from the cash advance. These count towards the budget. | ការចំណាយផ្ទះបាយដែលមិនបានបង់ពីប្រាក់បុរេប្រទាន។ ទាំងនេះរាប់បញ្ចូលក្នុងថវិកា។ |
| Other expenses | ការចំណាយផ្សេងៗ |
| Kitchen Finance is for the kitchen and the office. | ហិរញ្ញវត្ថុផ្ទះបាយ សម្រាប់ផ្ទះបាយ និងការិយាល័យ។ |
| Couldn’t load Kitchen Finance. | មិនអាចផ្ទុកហិរញ្ញវត្ថុផ្ទះបាយបានទេ។ |
| Spending | ការចំណាយ |
| Tap again to delete | ចុចម្តងទៀតដើម្បីលុប |
| Type the bill’s total. | សូមវាយចំនួនសរុបនៃវិក្កយបត្រ។ |
| Type the cash you’re giving back (0 if none). | សូមវាយប្រាក់ដែលអ្នកសងត្រឡប់ (0 បើគ្មាន)។ |
| Kitchen Finance | ហិរញ្ញវត្ថុផ្ទះបាយ |
| Tab: Kitchen Finance | ហិរញ្ញវត្ថុ |
| Food | អាហារ |
| Water | ទឹក |
| Gas | ហ្គាស |
| Transport / delivery | ដឹកជញ្ជូន |
| Breakfast | អាហារពេលព្រឹក |
| Lunch | អាហារថ្ងៃត្រង់ |
| Dinner | អាហារពេលល្ងាច |
| January | មករា |
| February | កុម្ភៈ |
| March | មីនា |
| April | មេសា |
| June | មិថុនា |
| July | កក្កដា |
| August | សីហា |
| September | កញ្ញា |
| October | តុលា |
| November | វិច្ឆិកា |
| December | ធ្នូ |

## 166. HR: students, and Campus Leadership in HR; who sees each ☰ item (Nov 2026)

HR's Students tab, and the small line under each ☰ item that admins see.

| English | Khmer (draft) |
|---|---|
| Every student profile by school, who is staying with us now, and each one’s app. | ប្រវត្តិរូបសិស្សទាំងអស់តាមសាលា អ្នកដែលកំពុងស្នាក់នៅជាមួយយើងឥឡូវនេះ និងកម្មវិធីរបស់ម្នាក់ៗ។ |
| No student profiles yet. | មិនទាន់មានប្រវត្តិរូបសិស្សនៅឡើយទេ។ |
| The Advisory Board and admins | ក្រុមប្រឹក្សាយោបល់ និងអ្នកគ្រប់គ្រង |
| YWAM GP’s own team | ក្រុមរបស់ YWAM GP ផ្ទាល់ |
| Campus Leadership, ministry leaders and admins | ថ្នាក់ដឹកនាំសាខា អ្នកដឹកនាំកិច្ចការបម្រើ និងអ្នកគ្រប់គ្រង |
| Everyone, while a fast runs | មនុស្សគ្រប់គ្នា ក្នុងពេលតមអាហារ |
| Everyone, students and guests too | មនុស្សគ្រប់គ្នា រួមទាំងសិស្ស និងភ្ញៀវ |
| Every staff member | បុគ្គលិកគ្រប់រូប |
| Hospitality and admins | បដិសណ្ឋារកិច្ច និងអ្នកគ្រប់គ្រង |
| Portal staff, school staff and admins | បុគ្គលិកវិបផតថល បុគ្គលិកសាលា និងអ្នកគ្រប់គ្រង |
| HR, Campus Leadership and admins | ធនធានមនុស្ស ថ្នាក់ដឹកនាំសាខា និងអ្នកគ្រប់គ្រង |
| Admins only | សម្រាប់តែអ្នកគ្រប់គ្រង |
| Khmer reviewers and admins | អ្នកពិនិត្យភាសាខ្មែរ និងអ្នកគ្រប់គ្រង |
| Make their profile, then send the invite: they open it, sign in with Google, and have their own GP app. | បង្កើតប្រវត្តិរូបរបស់គាត់ រួចផ្ញើការអញ្ជើញ៖ គាត់បើកវា ចូលជាមួយ Google ហើយមានកម្មវិធី GP ផ្ទាល់ខ្លួន។ |
| Papers | ឯកសារ |
| People in the app | មនុស្សនៅក្នុងកម្មវិធី |
| The people on our base: staff and their contracts, everyone on their way in, and our students. | មនុស្សនៅមូលដ្ឋានរបស់យើង៖ បុគ្គលិក និងកិច្ចសន្យារបស់ពួកគេ អ្នកដែលកំពុងមក និងសិស្សរបស់យើង។ |

## 167. My finances — support, who gave, a budget, and paying the base (Dec 2026)

The 💰 Finance quick app on My Home and its page (teams/34-myfinance.js). Money words matter here: "owed to the base" is the staff fees a person still owes; check the ABA steps read naturally.

- Type an amount more than 0.
- Pick a day in the last year, not in the future.
- You have 10 payments waiting for the office already.
- An account number has only digits, spaces and dashes.
- The payment link must start with https://
- That picture is too big — try a smaller one.
- My finances
- Only you and {name} see this page.
- Only you see this page.
- Owed to the base
- The finance office hasn’t put balances in yet.
- Tap to pay the base
- Nothing owed ✓
- Support in {month}
- of {money} expected · {a} gave, {b} not yet
- Mark who gave this month
- {a} in · {b} out · plan {c} out
- Make a simple budget
- ${n} a month
- {pct}% of your goal
- {n} giving
- Pay the base {money}
- Support, month by month
- The light bar is what your giving partners pledge; the dark bar is what came in.
- of {money} expected
- gave
- Your giving partners show here. Add them on the Support tab and mark them “Giving”.
- Go to Support
- Type what each partner gave this month, or tap ✓ for the amount they pledged.
- pledged {money}
- {name} gave {money}
- What {name} gave
- Someone not on your list gave? Add them on the Support tab first.
- Your plan: {a} in, {b} out a month.
- You plan to spend more than comes in.
- plan {money}
- {name} this month
- Plan
- Support from your partners
- Add spending
- You owe the base {money} — put it in your plan.
- Start with the usual lines
- Tap a line’s name to change its plan or take it off. Type what really came in or went out each month.
- e.g. Part-time work
- e.g. Food
- Plan a month (US$)
- Take it off
- From the finance office’s report as of {date}.
- From the finance office’s last report.
- A payment shows here once the office records it.
- If that looks wrong, ask the finance office.
- The finance office hasn’t added how to pay yet. Ask them, or pay at the office.
- Pay the base
- Pay with ABA
- ABA account
- The base’s KHQR code
- Save the QR picture
- In ABA Mobile: Scan → the picture icon → choose the saved QR.
- Tell the office you paid
- How much (US$)
- The day you paid
- Cash at the office
- Another way
- Reference or note (optional)
- e.g. the ABA transaction number
- Send to the office
- I’ve paid — tell the office
- Payments you told the office about
- Recorded by {name}
- Waiting for the office
- Take back
- For the finance office
- Payments staff told us about
- Recorded ✓
- Mark recorded
- Nothing yet.
- Change how staff pay
- Set up how staff pay the base
- How staff pay the base
- Account name
- ABA account number
- ABA payment link (optional)
- In ABA Mobile, a payment link (or “Pay me” link) opens the app straight to the base’s account.
- KHQR picture (optional)
- Take the picture off
- A note for staff (optional)
- e.g. Put your name in the remark.
- Last changed by {name}
- Take this line off your budget?
- Sent — the office will record it.
- Take this back?
- Picture ready — tap Save.
- Support
- Who gave
- 1 month
- 2 months
- 3 months
- Over 3 months
- Rent and housing
- Phone and internet
- Staff fees to the base
- Giving and tithe
- Savings
- Other income
- (Updates tab: the ministry's scorecard and an update for supporters)
- Your ministry’s numbers show here once you are in a ministry.
- My ministry in {month}
- From your ministry’s Scorecard. Tick the numbers to put in your update.
- No numbers in for {month} yet — they come from your ministry’s Scorecard.
- An update for your supporters
- What happened this month? A story, a name, a moment (optional)
- e.g. Sokha came to Jesus at our Friday youth night.
- What can they pray for? (optional)
- Your update — change anything you like
- Start again from the numbers
- Ministry update — {month}
- Keep this update
- Updates you kept
- No numbers in yet this month — they come from your ministry’s Scorecard.
- Write an update for your supporters
- Kept — find it under “Updates you kept”.
- Delete this update?

## 168. Who's here: the SR Ministries aren't counted (Dec 2026)
A quiet line under the staff on the Who's here page, when the campus has staff in Sry Noi, LTN or Ponlork School. The ministry names stay in Latin letters.

| English | Draft Khmer |
|---|---|
| Not counted: the SR Ministries (Sry Noi, LTN, Ponlork Hope) · {n} staff | មិនរាប់បញ្ចូល៖ កិច្ចការបម្រើ SR (Sry Noi, LTN, Ponlork Hope) · បុគ្គលិក {n} នាក់ |

## 169. Worship Hub on My Ministry (Dec 2026)
Youth Education › Worship's own app sits in the first tab of its My Ministry page. These are the app's words around it;
the hub's own words come with the hub (its own dictionary). "Worship Hub" is the tab's label — keep it short.

| English | Khmer (draft) |
|---|---|
| Worship Hub | មជ្ឈមណ្ឌលថ្វាយបង្គំ |
| Open Worship Hub on its own page | បើកមជ្ឈមណ្ឌលថ្វាយបង្គំនៅលើទំព័រដាច់ដោយឡែក |
| Import songs from the old Worship Hub | នាំចូលចម្រៀងពីមជ្ឈមណ្ឌលថ្វាយបង្គំចាស់ |
| The songs from the old Worship Hub were already brought in. | ចម្រៀងពីមជ្ឈមណ្ឌលថ្វាយបង្គំចាស់ត្រូវបាននាំចូលរួចហើយ។ |
| Plans | ផែនការ |
| Songs | ចម្រៀង |
| Month review | ពិនិត្យប្រចាំខែ |
| That file is not a Worship Hub song file. | ឯកសារនោះមិនមែនជាឯកសារចម្រៀងរបស់មជ្ឈមណ្ឌលថ្វាយបង្គំទេ។ |
| Only Worship’s leaders can import songs. | មានតែអ្នកដឹកនាំក្រុមថ្វាយបង្គំប៉ុណ្ណោះដែលអាចនាំចូលចម្រៀងបាន។ |
| Could not import the songs. | មិនអាចនាំចូលចម្រៀងបានទេ។ |
| Added {n} songs and {c} chord charts | បានបន្ថែមចម្រៀង {n} និងតារាងអង្កត់ភ្លេង {c} |
| {n} were already there | មាន {n} រួចហើយ |

## 170. Worship-only accounts (Dec 2026)
Someone on the worship team who isn't YWAM GP staff signs up from a Worship invite and sees Worship Hub only. "Worship team only" is a tag in Admin's account list (short); the long line is the sign-up page's banner.

| English | Khmer (draft) |
|---|---|
| Worship team only | សម្រាប់តែក្រុមថ្វាយបង្គំ |
| Worship team only — sees Worship Hub and nothing else; not counted as staff | សម្រាប់តែក្រុមថ្វាយបង្គំ — ឃើញតែមជ្ឈមណ្ឌលថ្វាយបង្គំ ហើយមិនរាប់ជាបុគ្គលិកទេ |
| {name} invited you to the worship team at {campus}. Sign up and you’re in — you’ll see Worship Hub: the plans, the songs and your requests to serve. | {name} បានអញ្ជើញអ្នកចូលក្រុមថ្វាយបង្គំនៅ {campus}។ ចុះឈ្មោះ ហើយអ្នកអាចចូលបានភ្លាម — អ្នកនឹងឃើញមជ្ឈមណ្ឌលថ្វាយបង្គំ៖ ផែនការ ចម្រៀង និងសំណើឲ្យអ្នកបម្រើ។ |
| Worship’s leader | អ្នកដឹកនាំក្រុមថ្វាយបង្គំ |
| Invite someone to the worship team only | អញ្ជើញនរណាម្នាក់ចូលតែក្រុមថ្វាយបង្គំ |
| Making the link… | កំពុងបង្កើតតំណ… |
| Could not make the link. | មិនអាចបង្កើតតំណបានទេ។ |
| Invite to the worship team only | អញ្ជើញចូលតែក្រុមថ្វាយបង្គំ |
| Whoever signs up with this link joins the worship team and sees Worship Hub only — not the rest of the app, and they don’t count as staff. It works for 10 people over the next 14 days. | អ្នកណាដែលចុះឈ្មោះតាមតំណនេះ នឹងចូលក្រុមថ្វាយបង្គំ ហើយឃើញតែមជ្ឈមណ្ឌលថ្វាយបង្គំប៉ុណ្ណោះ — មិនឃើញផ្នែកផ្សេងទៀតនៃកម្មវិធី ហើយមិនរាប់ជាបុគ្គលិកទេ។ តំណនេះប្រើបានសម្រាប់មនុស្ស ១០ នាក់ ក្នុងរយៈពេល ១៤ ថ្ងៃខាងមុខ។ |
| Worship team | ក្រុមថ្វាយបង្គំ |

## 171. My Home: habits in the dashboard card (Dec 2026)

The habit tracker sits in My Home's dark card now; a small link under the tiles opens the way to tick an earlier day.

| English | Khmer (draft) |
|---|---|
| Forgot one? | ភ្លេចចុច? |
| Other days | ថ្ងៃផ្សេងទៀត |

## 172. The Cafe: Dashboard, Friday cups and income, events, quarter goals (Dec 2026)

The Cafe's new Dashboard (Week · Quarter · Year), the card where the week's cups and income are typed on Friday, the events the cafe hosts, and the quarter's goals with whether they are on pace. "Events Hosted" and "Weekly Income ($)" are metric names — they show on the Base and in reports.

| English | Khmer (draft) |
|---|---|
| Events Hosted | ព្រឹត្តិការណ៍ដែលបានរៀបចំ |
| Weekly Income ($) | ចំណូលប្រចាំសប្តាហ៍ ($) |
| Events the café hosted this week — game nights, open mics and the like. | ព្រឹត្តិការណ៍ដែលហាងកាហ្វេបានរៀបចំក្នុងសប្តាហ៍នេះ — យប់លេងល្បែង កម្មវិធីច្រៀងបើកចំហ ជាដើម។ |
| All the money the café took in this week — typed on Friday from the till’s report. | ប្រាក់ទាំងអស់ដែលហាងកាហ្វេទទួលបានក្នុងសប្តាហ៍នេះ — វាយបញ្ចូលនៅថ្ងៃសុក្រ ពីរបាយការណ៍របស់ម៉ាស៊ីនគិតលុយ។ |
| Opening the cafe counts the day as open. Conversations, salvations, events and expenses fill this week’s numbers by themselves; the cups sold and the income are typed once a week, on Friday. | ការបើកហាងកាហ្វេ រាប់ថ្ងៃនោះថាបានបើក។ ការសន្ទនា ការទទួលសង្គ្រោះ ព្រឹត្តិការណ៍ និងការចំណាយ បំពេញលេខសប្តាហ៍នេះដោយខ្លួនឯង ចំណែកចំនួនកែវដែលលក់ និងចំណូល វាយបញ្ចូលម្តងក្នុងមួយសប្តាហ៍ នៅថ្ងៃសុក្រ។ |
| The week’s cups sold and total income are typed once, on Friday — on the Today tab or the Dashboard. | ចំនួនកែវដែលលក់ និងចំណូលសរុបប្រចាំសប្តាហ៍ វាយបញ្ចូលម្តង នៅថ្ងៃសុក្រ — នៅលើផ្ទាំង ថ្ងៃនេះ ឬ ផ្ទាំងគ្រប់គ្រង។ |
| Change the goals | ប្តូរគោលដៅ |
| Set the goals | កំណត់គោលដៅ |
| A goal for each quarter — how many in 13 weeks. Leave a box empty for no goal. | គោលដៅសម្រាប់ត្រីមាសនីមួយៗ — ចំនួនប៉ុន្មានក្នុង ១៣ សប្តាហ៍។ ទុកប្រអប់ទទេ បើគ្មានគោលដៅ។ |
| No goals yet. Set how many cups, gospel conversations, salvations and events to aim for this quarter. | មិនទាន់មានគោលដៅនៅឡើយ។ កំណត់ចំនួនកែវ ការសន្ទនាអំពីដំណឹងល្អ ការទទួលសង្គ្រោះ និងព្រឹត្តិការណ៍ ដែលត្រូវឈានទៅដល់ក្នុងត្រីមាសនេះ។ |
| No goals set for this quarter yet. | មិនទាន់មានគោលដៅសម្រាប់ត្រីមាសនេះនៅឡើយ។ |
| Goal reached! | បានសម្រេចគោលដៅ! |
| Goal reached | បានសម្រេចគោលដៅ |
| Ended at {n} of {goal} | បានបញ្ចប់នៅ {n} ក្នុងចំណោម {goal} |
| Not started yet | មិនទាន់ចាប់ផ្តើម |
| On pace — about {n} a week to go | តាមល្បឿន — ប្រហែល {n} ក្នុងមួយសប្តាហ៍ទៀត |
| Behind by {n} — about {w} a week to reach it | នៅក្រោយ {n} — ត្រូវការប្រហែល {w} ក្នុងមួយសប្តាហ៍ ដើម្បីឈានដល់ |
| This week’s cups and income | កែវ និងចំណូលសប្តាហ៍នេះ |
| Due today | ត្រូវធ្វើថ្ងៃនេះ |
| Once a week, on Friday: copy the week’s cups sold and total income from the till’s report. | ម្តងក្នុងមួយសប្តាហ៍ នៅថ្ងៃសុក្រ៖ ចម្លងចំនួនកែវដែលលក់ និងចំណូលសរុបប្រចាំសប្តាហ៍ ពីរបាយការណ៍របស់ម៉ាស៊ីនគិតលុយ។ |
| Total income ($) | ចំណូលសរុប ($) |
| Saved {day} by {name} | បានរក្សាទុកថ្ងៃ {day} ដោយ {name} |
| Hosting an event today? | រៀបចំព្រឹត្តិការណ៍ថ្ងៃនេះឬ? |
| Its name (optional) — e.g. Friday game night | ឈ្មោះរបស់វា (មិនចាំបាច់) — ឧ. យប់លេងល្បែងថ្ងៃសុក្រ |
| Its name (optional) | ឈ្មោះរបស់វា (មិនចាំបាច់) |
| {d} of {n} on pace | {d} ក្នុងចំណោម {n} តាមល្បឿន |
| marks a quarter that reached its goal. | សម្គាល់ត្រីមាសដែលបានសម្រេចគោលដៅ។ |
| Weeks {a}–{b} of {year} | សប្តាហ៍ទី {a}–{b} នៃឆ្នាំ {year} |
| week {n} now | ឥឡូវសប្តាហ៍ទី {n} |
| Cups each week | កែវក្នុងមួយសប្តាហ៍ |
| About {n} a week reaches the quarter’s goal. | ប្រហែល {n} ក្នុងមួយសប្តាហ៍ នឹងឈានដល់គោលដៅត្រីមាស។ |
| Type the week’s cups and income. | វាយបញ្ចូលចំនួនកែវ និងចំណូលប្រចាំសប្តាហ៍។ |
| Take this event off? | ដកព្រឹត្តិការណ៍នេះចេញឬ? |
| A goal is a number above 0. | គោលដៅគឺជាលេខធំជាង ០។ |
| Gospel shared | ការចែកចាយដំណឹងល្អ |
| Events hosted | ព្រឹត្តិការណ៍ដែលបានរៀបចំ |
| Game night | យប់លេងល្បែង |
| Open mic / music | ច្រៀងបើកចំហ / តន្ត្រី |
| Other event | ព្រឹត្តិការណ៍ផ្សេងទៀត |

## 174. The scoreboard: home vs the goal to beat (Dec 2026)

A soccer-style scoreboard for a ministry's quarter goals (the Cafe first): HOME is the score so far, AWAY the goal to beat, a match clock (the quarter as 90 minutes), and a "GOAL!" pop-up when the week's numbers are saved. "Live" and "Full time" are the clock's little labels.

| English | Khmer (draft) |
|---|---|
| No goals yet. Set how many cups, how much income, gospel conversations, salvations and events to aim for this quarter. | មិនទាន់មានគោលដៅនៅឡើយ។ កំណត់ចំនួនកែវ ចំណូល ការសន្ទនាអំពីដំណឹងល្អ ការទទួលសង្គ្រោះ និងព្រឹត្តិការណ៍ ដែលត្រូវឈានទៅដល់ក្នុងត្រីមាសនេះ។ |
| Q{q} {year} | ត្រីមាសទី {q} ឆ្នាំ {year} |
| Best week: {n} | សប្តាហ៍ល្អបំផុត៖ {n} |
| Last quarter: {n} | ត្រីមាសមុន៖ {n} |
| Beat it — {n} over! | ឈ្នះហើយ — លើស {n}! |
| Full time — {n} short | ចប់ការប្រកួត — ខ្វះ {n} |
| Kick-off soon | ជិតចាប់ផ្តើមហើយ |
| {n} more to go · on pace | នៅសល់ {n} ទៀត · ទៅតាមល្បឿន |
| {n} more to go · about {w} a week | នៅសល់ {n} ទៀត · ប្រហែល {w} ក្នុងមួយសប្តាហ៍ |
| Full time | ចប់ការប្រកួត |
| Live | ផ្សាយផ្ទាល់ |
| {n} minutes played | បានលេង {n} នាទី |
| Home · so far | ម្ចាស់ផ្ទះ · រហូតមកដល់ពេលនេះ |
| goals beaten | គោលដៅដែលបានឈ្នះ |
| Away · to beat | ភ្ញៀវ · ត្រូវឈ្នះ |
| No weeks in yet. | មិនទាន់មានសប្តាហ៍ណាមួយនៅឡើយ។ |
| You beat the goal! | អ្នកបានឈ្នះគោលដៅ! |
| GOAL! | គ្រាប់បាល់! |
| Week saved | បានរក្សាទុកសប្តាហ៍ |
| The scoreboard is up to date. | តារាងពិន្ទុត្រូវបានធ្វើបច្ចុប្បន្នភាពហើយ។ |
| {n} to go | នៅសល់ {n} |

## 173. Campus Leadership: the Meeting tab, each department's rocks, projects under rocks, the league table (Dec 2026)

The Meeting tab now opens on Start and the meeting's parts as rows; each department has three or four rocks a quarter (four at most); every project on the board belongs to a rock; the scorecard has a league table of ministries. "Rock" is ថ្មធំ and "Scorecard" តារាងពិន្ទុ, as elsewhere. "{n} of {max}" is a small badge beside a department's name.

| English | Khmer (draft) |
|---|---|
| open issues | បញ្ហាដែលនៅបើក |
| Issues and projects | បញ្ហា និងគម្រោង |
| No rock yet | មិនទាន់មានថ្មធំ |
| Every department | គ្រប់នាយកដ្ឋាន |
| Every project belongs to a rock. A new one starts from its rock, on the Rocks tab — or here, picking the rock. | គម្រោងនីមួយៗជាកម្មសិទ្ធិរបស់ថ្មធំមួយ។ គម្រោងថ្មីចាប់ផ្តើមពីថ្មធំរបស់វា នៅលើផ្ទាំង ថ្មធំ — ឬនៅទីនេះ ដោយជ្រើសរើសថ្មធំ។ |
| Which rock does it move forward? | តើវាជំរុញថ្មធំមួយណាទៅមុខ? |
| — pick its rock — | — ជ្រើសរើសថ្មធំរបស់វា — |
| No rocks yet this quarter — add the rock first, on the Rocks tab. | មិនទាន់មានថ្មធំក្នុងត្រីមាសនេះ — បន្ថែមថ្មធំជាមុនសិន នៅលើផ្ទាំង ថ្មធំ។ |
| Pick the rock this project moves forward. | ជ្រើសរើសថ្មធំដែលគម្រោងនេះជំរុញទៅមុខ។ |
| {d} of {n} on track last week | {d} ក្នុងចំណោម {n} ត្រូវតាមគោលដៅកាលពីសប្តាហ៍មុន |
| {n} ministries in the league | កិច្ចការបម្រើ {n} ក្នុងតារាងចំណាត់ថ្នាក់ |
| {n} under way | {n} កំពុងដំណើរការ |
| {d} of {n} done since last time | បានធ្វើរួច {d} ក្នុងចំណោម {n} តាំងពីលើកមុន |
| Five to fifteen numbers you can count every week — the same ones every quarter. Each has one owner and a goal. Thirteen weeks, the newest first. | លេខពីប្រាំ ដល់ដប់ប្រាំ ដែលអ្នកអាចរាប់បានរៀងរាល់សប្តាហ៍ — លេខដដែលៗគ្រប់ត្រីមាស។ លេខនីមួយៗមានម្ចាស់ម្នាក់ និងគោលដៅមួយ។ ដប់បីសប្តាហ៍ ថ្មីបំផុតមុនគេ។ |
| Add a leadership rock | បន្ថែមថ្មធំរបស់ក្រុមដឹកនាំ |
| {n} of {max} | {n} ក្នុងចំណោម {max} |
| {max} rocks — that’s the most for a quarter. Finish or drop one before adding another. | ថ្មធំ {max} — នោះជាចំនួនច្រើនបំផុតសម្រាប់មួយត្រីមាស។ បញ្ចប់ ឬដកមួយចេញ មុននឹងបន្ថែមមួយទៀត។ |
| Carry over from this quarter: | យកបន្តពីត្រីមាសនេះ៖ |
| Off track — a rock could fix it: | មិនត្រូវតាមគោលដៅ — ថ្មធំមួយអាចជួសជុលវាបាន៖ |
| Each department’s rocks | ថ្មធំរបស់នាយកដ្ឋាននីមួយៗ |
| Three or four a quarter for each department — {max} at most. Every project on the board belongs to one of them. | បី ឬបួន ក្នុងមួយត្រីមាស សម្រាប់នាយកដ្ឋាននីមួយៗ — យ៉ាងច្រើន {max}។ គម្រោងនីមួយៗនៅលើក្តារ ជាកម្មសិទ្ធិរបស់ថ្មធំមួយក្នុងចំណោមនោះ។ |
| +{n} ministry rocks | +ថ្មធំរបស់កិច្ចការបម្រើ {n} |
| Which scorecard number does it move? (optional) | តើវាជំរុញលេខណាមួយនៅលើតារាងពិន្ទុ? (មិនចាំបាច់) |
| Get “{name}” back on track | នាំ “{name}” ឲ្យត្រឡប់មកត្រូវតាមគោលដៅវិញ |
| {ministry} reaches its {metric} goal | {ministry} ឈានដល់គោលដៅ {metric} របស់ខ្លួន |
| Projects ({n}) | គម្រោង ({n}) |
| The ministries’ league table | តារាងចំណាត់ថ្នាក់របស់កិច្ចការបម្រើ |
| Each ministry’s goals hit last week, and its quarter’s goals on pace. The ones near the bottom may need a rock. | គោលដៅរបស់កិច្ចការបម្រើនីមួយៗដែលសម្រេចបានកាលពីសប្តាហ៍មុន និងគោលដៅត្រីមាសដែលទៅតាមល្បឿន។ អ្នកដែលនៅជិតខាងក្រោម ប្រហែលជាត្រូវការថ្មធំមួយ។ |
| No ministry has set goals yet — each sets them on its Scorecard. | មិនទាន់មានកិច្ចការបម្រើណាមួយកំណត់គោលដៅនៅឡើយ — នីមួយៗកំណត់វានៅលើតារាងពិន្ទុរបស់ខ្លួន។ |
| {n} more ministries have no goals yet. | កិច្ចការបម្រើ {n} ទៀតមិនទាន់មានគោលដៅ។ |
| Q{q} ends this week | ត្រីមាសទី {q} បញ្ចប់នៅសប្តាហ៍នេះ |
| Q{q} ends in {n} weeks | ត្រីមាសទី {q} បញ្ចប់ក្នុងរយៈពេល {n} សប្តាហ៍ទៀត |
| plan Q{q}’s rocks | រៀបចំផែនការថ្មធំសម្រាប់ត្រីមាសទី {q} |
| Planning next quarter: carry over what isn’t finished, and pick each department’s three or four from what is off track on the scorecard. | រៀបចំត្រីមាសបន្ទាប់៖ យកបន្តនូវអ្វីដែលមិនទាន់បញ្ចប់ ហើយជ្រើសរើសថ្មធំបី ឬបួនសម្រាប់នាយកដ្ឋាននីមួយៗ ពីអ្វីដែលមិនត្រូវតាមគោលដៅនៅលើតារាងពិន្ទុ។ |
| Carried into next quarter | បានយកបន្តទៅត្រីមាសបន្ទាប់ |
| Four rocks is the most a department has in a quarter — finish or drop one first. | ថ្មធំបួន គឺជាចំនួនច្រើនបំផុតដែលនាយកដ្ឋានមួយមានក្នុងមួយត្រីមាស — បញ្ចប់ ឬដកមួយចេញជាមុនសិន។ |
| See the issues on the board | មើលបញ្ហានៅលើក្តារ |
| See the projects | មើលគម្រោង |

## 175. Outreach Teams: schedules for the teams and the ministries directory (Dec 2026)

Outreach Teams' tools (Our tools → 📅 Outreach schedules, 📇 Ministries & contacts), the team's portal card "Your outreach schedule", and the Calendar's "Team visits". "Visit" (ការទៅជួប) is a team going to serve with a ministry for a few hours. Labels in the visit form are short. The directory's line "For staff only — teams never see the contacts" is a promise: check it first.

| English | Draft Khmer |
|---|---|
| Outreach schedules | កាលវិភាគផ្សព្វផ្សាយរបស់ក្រុម |
| Ministries & contacts | កិច្ចការបម្រើ និងទំនាក់ទំនង |
| Only Outreach Teams and admins can change this. | មានតែក្រុមផ្សព្វផ្សាយ និងអ្នកគ្រប់គ្រងប៉ុណ្ណោះដែលអាចផ្លាស់ប្តូរនេះបាន។ |
| That team isn’t in the Teams Database any more. | ក្រុមនោះលែងមាននៅក្នុងមូលដ្ឋានទិន្នន័យក្រុមទៀតហើយ។ |
| Add a visit before publishing. | បន្ថែមការទៅជួបមួយ មុនពេលចេញផ្សាយ។ |
| That is more than this can hold. | នោះច្រើនជាងអ្វីដែលវាអាចផ្ទុកបាន។ |
| Pick a ministry. | ជ្រើសរើសកិច្ចការបម្រើមួយ។ |
| Someone else was saving — try again. | មាននរណាម្នាក់ផ្សេងទៀតកំពុងរក្សាទុក — សូមព្យាយាមម្តងទៀត។ |
| up to {n} | រហូតដល់ {n} នាក់ |
| Closed that day | បិទនៅថ្ងៃនោះ |
| No regular times set | មិនទាន់កំណត់ម៉ោងទៀងទាត់ |
| Not on {day}s | មិនមែននៅថ្ងៃ{day}ទេ |
| Only {n} places left | នៅសល់កន្លែងតែ {n} ប៉ុណ្ណោះ |
| {n} of {cap} places left | នៅសល់កន្លែង {n} ក្នុងចំណោម {cap} |
| Hosts teams {times} | ទទួលក្រុមនៅម៉ោង {times} |
| Schedule not made yet | មិនទាន់បានធ្វើកាលវិភាគ |
| Draft · {n} visits | សេចក្តីព្រាង · ការទៅជួប {n} |
| changes not published yet | ការផ្លាស់ប្តូរមិនទាន់បានចេញផ្សាយ |
| Published · {n} visits | បានចេញផ្សាយ · ការទៅជួប {n} |
| Couldn’t load the outreach schedules. | មិនអាចផ្ទុកកាលវិភាគផ្សព្វផ្សាយបានទេ។ |
| Every team from the Teams Database and the portal. Plan each team’s days with the ministries — the team sees it on their portal once it is published. | ក្រុមនីមួយៗពីមូលដ្ឋានទិន្នន័យក្រុម និងវិបផតថល។ រៀបចំថ្ងៃរបស់ក្រុមនីមួយៗជាមួយកិច្ចការបម្រើ — ក្រុមនឹងឃើញវានៅលើវិបផតថលរបស់ពួកគេ នៅពេលវាត្រូវបានចេញផ្សាយ។ |
| {n} teams coming have no schedule yet | ក្រុម {n} ដែលនឹងមក មិនទាន់មានកាលវិភាគនៅឡើយ |
| No teams coming yet. | មិនទាន់មានក្រុមណានឹងមកនៅឡើយ។ |
| Teams that have left | ក្រុមដែលបានចាកចេញ |
| The team sees it on their portal once it is published. | ក្រុមនឹងឃើញវានៅលើវិបផតថលរបស់ពួកគេ នៅពេលវាត្រូវបានចេញផ្សាយ។ |
| Publish the changes | ចេញផ្សាយការផ្លាស់ប្តូរ |
| Publish to the team’s portal | ចេញផ្សាយទៅវិបផតថលរបស់ក្រុម |
| Take it off their portal | ដកវាចេញពីវិបផតថលរបស់ពួកគេ |
| This team has no dates yet — add them in the Teams Database (or the team adds them on the portal), then plan their days here. | ក្រុមនេះមិនទាន់មានកាលបរិច្ឆេទនៅឡើយ — បន្ថែមវានៅក្នុងមូលដ្ឋានទិន្នន័យក្រុម (ឬក្រុមបន្ថែមវានៅលើវិបផតថល) រួចរៀបចំថ្ងៃរបស់ពួកគេនៅទីនេះ។ |
| Add a visit | បន្ថែមការទៅជួប |
| A note for the team (on their schedule) | កំណត់ចំណាំសម្រាប់ក្រុម (នៅលើកាលវិភាគរបស់ពួកគេ) |
| Add a visit on {day} | បន្ថែមការទៅជួបនៅថ្ងៃ {day} |
| Nothing planned | មិនទាន់មានអ្វីគ្រោងទុក |
| Repeats | កើតឡើងម្តងទៀត |
| Outside the team’s dates | ក្រៅកាលបរិច្ឆេទរបស់ក្រុម |
| Free at that time: {n} | ទំនេរនៅម៉ោងនោះ៖ {n} |
| full | ពេញ |
| closed | បិទ |
| not that day | មិនមែនថ្ងៃនោះ |
| not at that time | មិនមែនម៉ោងនោះ |
| Leave these days out | ដកថ្ងៃទាំងនេះចេញ |
| Left out: | បានដកចេញ៖ |
| New visit | ការទៅជួបថ្មី |
| Change this visit | ផ្លាស់ប្តូរការទៅជួបនេះ |
| Repeat | ធ្វើម្តងទៀត |
| Does not repeat | មិនធ្វើម្តងទៀត |
| Every week on… | រៀងរាល់សប្តាហ៍នៅថ្ងៃ… |
| Until | រហូតដល់ |
| How many going | ចំនួនអ្នកទៅ |
| What to bring, who meets them… | អ្វីដែលត្រូវយកមក អ្នកណាជួបពួកគេ… |
| Changes apply to every day of this visit. To change one day, leave it out and add it on its own. | ការផ្លាស់ប្តូរអនុវត្តចំពោះគ្រប់ថ្ងៃនៃការទៅជួបនេះ។ ដើម្បីផ្លាស់ប្តូរថ្ងៃតែមួយ សូមដកវាចេញ ហើយបន្ថែមវាដាច់ដោយឡែក។ |
| Add this visit | បន្ថែមការទៅជួបនេះ |
| Take out {day} only | ដកតែថ្ងៃ {day} ចេញ |
| Remove every day of this visit | លុបគ្រប់ថ្ងៃនៃការទៅជួបនេះ |
| Remove this visit | លុបការទៅជួបនេះ |
| Publish {team}’s schedule? They will see it on their portal. | ចេញផ្សាយកាលវិភាគរបស់ {team}? ពួកគេនឹងឃើញវានៅលើវិបផតថលរបស់ពួកគេ។ |
| the team | ក្រុម |
| Published — the team can see it now | បានចេញផ្សាយ — ក្រុមអាចមើលឃើញវាឥឡូវនេះ |
| Take the schedule off the team’s portal? You can publish it again. | ដកកាលវិភាគចេញពីវិបផតថលរបស់ក្រុម? អ្នកអាចចេញផ្សាយវាម្តងទៀតបាន។ |
| Taken off the portal | បានដកចេញពីវិបផតថល |
| The end time must be after the start. | ម៉ោងបញ្ចប់ត្រូវតែនៅក្រោយម៉ោងចាប់ផ្តើម។ |
| Visit saved | បានរក្សាទុកការទៅជួប |
| Remove every day of this visit? | លុបគ្រប់ថ្ងៃនៃការទៅជួបនេះ? |
| Remove this visit? | លុបការទៅជួបនេះ? |
| Visit removed | បានលុបការទៅជួប |
| That day is taken out | ថ្ងៃនោះត្រូវបានដកចេញ |
| Every team coming in the next two months has a published schedule. | ក្រុមទាំងអស់ដែលនឹងមកក្នុងរយៈពេលពីរខែខាងមុខ មានកាលវិភាគដែលបានចេញផ្សាយហើយ។ |
| {n} teams coming in the next two months still need a published schedule | ក្រុម {n} ដែលនឹងមកក្នុងរយៈពេលពីរខែខាងមុខ នៅត្រូវការកាលវិភាគដែលបានចេញផ្សាយ |
| Couldn’t load the ministries. | មិនអាចផ្ទុកកិច្ចការបម្រើបានទេ។ |
| Every ministry on the campus: what it does, who leads it, where it is, who to call and when it can host a team. For staff only — teams never see the contacts. | កិច្ចការបម្រើនីមួយៗនៅលើមូលដ្ឋាន៖ អ្វីដែលវាធ្វើ អ្នកណាដឹកនាំ វានៅឯណា ត្រូវទូរស័ព្ទទៅអ្នកណា និងពេលណាវាអាចទទួលក្រុមបាន។ សម្រាប់តែបុគ្គលិកប៉ុណ្ណោះ — ក្រុមមិនដែលឃើញព័ត៌មានទំនាក់ទំនងទេ។ |
| Search a ministry, a person or a place | ស្វែងរកកិច្ចការបម្រើ មនុស្ស ឬទីកន្លែង |
| No leader set | មិនទាន់កំណត់អ្នកដឹកនាំ |
| Location not set | មិនទាន់កំណត់ទីតាំង |
| Can host teams: | អាចទទួលក្រុម៖ |
| Closed: | បិទ៖ |
| What this ministry does | អ្វីដែលកិច្ចការបម្រើនេះធ្វើ |
| Where it is | ទីតាំងរបស់វា |
| A place, a village, a building… | ទីកន្លែង ភូមិ អគារ… |
| A note for staff | កំណត់ចំណាំសម្រាប់បុគ្គលិក |
| Role, Telegram… | តួនាទី តេឡេក្រាម… |
| When it can host a team (every week) | ពេលដែលវាអាចទទួលក្រុម (រៀងរាល់សប្តាហ៍) |
| Add a time | បន្ថែមម៉ោង |
| How many: the most people it can take at once. Leave it empty for no limit. | ចំនួន៖ មនុស្សច្រើនបំផុតដែលវាអាចទទួលបានក្នុងពេលតែមួយ។ ទុកឲ្យទទេ ប្រសិនបើគ្មានដែនកំណត់។ |
| Days it is closed | ថ្ងៃដែលវាបិទ |
| Add days it is closed | បន្ថែមថ្ងៃដែលវាបិទ |
| Each time needs a day, and an end after its start. | ម៉ោងនីមួយៗត្រូវការថ្ងៃ និងម៉ោងបញ្ចប់នៅក្រោយម៉ោងចាប់ផ្តើម។ |
| Team visits | ការទៅជួបរបស់ក្រុម |
| {n} visits planned | បានគ្រោងការទៅជួប {n} |
| See it | មើលវា |
| Your outreach schedule | កាលវិភាគផ្សព្វផ្សាយរបស់អ្នក |
| The ministries you will serve with and when. It can still change — check back here before each day. | កិច្ចការបម្រើដែលអ្នកនឹងបម្រើជាមួយ និងពេលណា។ វានៅតែអាចផ្លាស់ប្តូរបាន — សូមពិនិត្យមើលនៅទីនេះម្តងទៀតមុនថ្ងៃនីមួយៗ។ |
| Nothing planned yet. | មិនទាន់មានអ្វីគ្រោងទុកនៅឡើយ។ |
| Add to my calendar | បន្ថែមទៅប្រតិទិនរបស់ខ្ញុំ |
| ticks when Outreach Teams publish their schedule | គូសធីកនៅពេលក្រុមផ្សព្វផ្សាយចេញផ្សាយកាលវិភាគរបស់ពួកគេ |
| We plan your days with our ministries. Your schedule shows here once it is ready. | យើងរៀបចំថ្ងៃរបស់អ្នកជាមួយកិច្ចការបម្រើរបស់យើង។ កាលវិភាគរបស់អ្នកនឹងបង្ហាញនៅទីនេះ នៅពេលវារួចរាល់។ |
| Plan each team’s days with the ministries | រៀបចំថ្ងៃរបស់ក្រុមនីមួយៗជាមួយកិច្ចការបម្រើ |
| Who leads each ministry, where it is, who to call | អ្នកដឹកនាំកិច្ចការបម្រើនីមួយៗ ទីតាំង និងអ្នកដែលត្រូវទូរស័ព្ទទៅ |

## 176. A team's head count, leaders included (Dec 2026)

SR Hospitality's team requests: how many beds, leaders included, and where the number comes from. The portal's team form also asks "How many people in total, leaders included?" (its Khmer is in portal-forms-default.js).

| English | Draft Khmer |
|---|---|
| {n} people, leaders included | {n} នាក់ រួមទាំងអ្នកដឹកនាំ |
| The leader and {n} co-leaders | អ្នកដឹកនាំ និងអ្នកដឹកនាំរួម {n} នាក់ |
| The leader | អ្នកដឹកនាំ |
| {n} names listed | មានឈ្មោះ {n} ក្នុងបញ្ជី |
| Their application says {said} in total — with the leaders and the names listed it is {n}. Book {n} beds, or check with them. | ពាក្យសុំរបស់ពួកគេនិយាយថាសរុប {said} នាក់ — រាប់ទាំងអ្នកដឹកនាំ និងឈ្មោះក្នុងបញ្ជី គឺ {n} នាក់។ កក់គ្រែ {n} ឬសាកសួរពួកគេ។ |
| The leader and a co-leader | អ្នកដឹកនាំ និងអ្នកដឹកនាំរួមម្នាក់ |
| Dates and team size | កាលបរិច្ឆេទ និងចំនួនក្រុម |
| At {campus} | នៅ {campus} |
| People, leaders included | ចំនួនមនុស្ស រួមទាំងអ្នកដឹកនាំ |
| Men · women · couples or families | បុរស · ស្ត្រី · គូស្វាមីភរិយា ឬគ្រួសារ |
| YWAM GP staff | បុគ្គលិក YWAM GP |
| A change here goes to the team’s application, the Teams Database and SR Hospitality’s booking. | ការផ្លាស់ប្តូរនៅទីនេះ ទៅដល់ពាក្យសុំរបស់ក្រុម មូលដ្ឋានទិន្នន័យក្រុម និងការកក់របស់ SR Hospitality។ |
| Plans changed? Change them here any time — our hospitality and outreach teams see it straight away. | ផែនការផ្លាស់ប្តូរ? កែវានៅទីនេះបានគ្រប់ពេល — ក្រុមបដិសណ្ឋារកិច្ច និងក្រុមផ្សព្វផ្សាយរបស់យើងឃើញវាភ្លាមៗ។ |
| How many people in total, leaders included? | មានមនុស្សប៉ុន្មាននាក់សរុប រួមទាំងអ្នកដឹកនាំ? |
| Couples or families | គូស្វាមីភរិយា ឬគ្រួសារ |
| The leaving day is before the arriving day. | ថ្ងៃចាកចេញ នៅមុនថ្ងៃមកដល់។ |
| Men and women add up to {n} — is the total {n}? | បុរស និងស្ត្រីបូកបាន {n} — តើចំនួនសរុបគឺ {n} មែនទេ? |
| Say how many people are coming, leaders included. | សូមប្រាប់ថាមានមនុស្សប៉ុន្មាននាក់មក រួមទាំងអ្នកដឹកនាំ។ |
| Check the numbers — whole numbers only. | ពិនិត្យលេខ — លេខគត់ប៉ុណ្ណោះ។ |
| Saved — the Teams Database and SR Hospitality follow. | បានរក្សាទុក — មូលដ្ឋានទិន្នន័យក្រុម និង SR Hospitality ធ្វើតាម។ |
| Saved — thank you for letting us know. | បានរក្សាទុក — សូមអរគុណដែលបានប្រាប់យើង។ |

## 177. A team's numbers, week by week (Dec 2026)

The portal's Metrics / team numbers card for a team leader, and the same weeks on the staff record. "Week {n}" is the team's own week (week 1 starts the day they arrive), not a calendar week number.

| English | Draft Khmer |
|---|---|
| Week by week, following your dates with us — week 1 starts the day you arrive. Fill in each week as it ends; the weeks add up to your visit’s totals in our Outreach Teams figures. | មួយសប្តាហ៍ម្តងៗ តាមកាលបរិច្ឆេទរបស់អ្នកជាមួយយើង — សប្តាហ៍ទី ១ ចាប់ផ្តើមនៅថ្ងៃដែលអ្នកមកដល់។ បំពេញសប្តាហ៍នីមួយៗនៅពេលវាចប់ — សប្តាហ៍ទាំងអស់បូកបញ្ចូលគ្នាជាចំនួនសរុបនៃដំណើររបស់អ្នក ក្នុងតួលេខក្រុមផ្សព្វផ្សាយរបស់យើង។ |
| The weeks follow your dates with us — they show here once the dates are in. | សប្តាហ៍នានាធ្វើតាមកាលបរិច្ឆេទរបស់អ្នកជាមួយយើង — វានឹងបង្ហាញនៅទីនេះ នៅពេលមានកាលបរិច្ឆេទ។ |
| Not in yet | មិនទាន់បញ្ចូល |
| Opens {date} | បើកនៅថ្ងៃ {date} |
| Save week {n} | រក្សាទុកសប្តាហ៍ទី {n} |
| Totals entered before weekly numbers began are kept and counted in the visit. | ចំនួនសរុបដែលបានបញ្ចូលមុនពេលចាប់ផ្តើមលេខប្រចាំសប្តាហ៍ ត្រូវបានរក្សាទុក និងរាប់បញ្ចូលក្នុងដំណើរនេះ។ |
| Your visit so far | ដំណើររបស់អ្នករហូតមកដល់ពេលនេះ |
| The visit so far | ដំណើររហូតមកដល់ពេលនេះ |
| Week by week, following the team’s dates — week 1 starts the day they arrive. Once you tick Arrived, the team fills these in on their dashboard; you can too, any week. The weeks add up to the visit’s totals in the Teams Database. | មួយសប្តាហ៍ម្តងៗ តាមកាលបរិច្ឆេទរបស់ក្រុម — សប្តាហ៍ទី ១ ចាប់ផ្តើមនៅថ្ងៃដែលពួកគេមកដល់។ នៅពេលអ្នកគូស «បានមកដល់» ក្រុមបំពេញវានៅលើផ្ទាំងរបស់ពួកគេ — អ្នកក៏អាចបំពេញបានដែរ គ្រប់សប្តាហ៍។ សប្តាហ៍ទាំងអស់បូកបញ្ចូលគ្នាជាចំនួនសរុបនៃដំណើរក្នុងមូលដ្ឋានទិន្នន័យក្រុម។ |
| Week {n} saved | បានរក្សាទុកសប្តាហ៍ទី {n} |
| Week {n} saved — thank you! | បានរក្សាទុកសប្តាហ៍ទី {n} — សូមអរគុណ! |
| That week hasn’t started yet. | សប្តាហ៍នោះមិនទាន់ចាប់ផ្តើមនៅឡើយ។ |
| These add up the team’s weekly numbers ({n} weeks in). Change them week by week on the team’s record in the portal. | តួលេខទាំងនេះបូកបញ្ចូលលេខប្រចាំសប្តាហ៍របស់ក្រុម (បានបញ្ចូល {n} សប្តាហ៍)។ កែវាម្តងមួយសប្តាហ៍ នៅលើកំណត់ត្រារបស់ក្រុមក្នុងវិបផតថល។ |

## 178. The leadership meeting: agenda items, the board, and Tuesday's staff meeting (Dec 2026)

Campus Leadership → Meeting. The Kanban is now "the board" (ក្តារ) beside the meeting; everything the team talks about is an **agenda item** (as leadership always called them), with an optional small tag for what it is about (problem, event, finances…). At the end of the meeting the team plans the Tuesday staff meeting and copies a message for the leadership group chat — "Leads: {name}" etc. are lines of that message.

| English | Draft Khmer |
|---|---|
| Agenda and projects | របៀបវារៈ និងគម្រោង |
| What is it about? | វានិយាយអំពីអ្វី? |
| Agenda items, projects, to-dos: what goes where? | របៀបវារៈ គម្រោង កិច្ចការត្រូវធ្វើ៖ អ្វីទៅកន្លែងណា? |
| Already on the agenda. | មានក្នុងរបៀបវារៈរួចហើយ។ |
| On the agenda. | បានដាក់ក្នុងរបៀបវារៈ។ |
| Something to talk about? Add it to the agenda | មានអ្វីត្រូវនិយាយគ្នាទេ? បន្ថែមវាទៅក្នុងរបៀបវារៈ |
| A problem, an event, a question… | បញ្ហា ព្រឹត្តិការណ៍ សំណួរ… |
| {n} items | {n} ចំណុច |
| Add it to the agenda | បន្ថែមទៅក្នុងរបៀបវារៈ |
| Agenda items decided | ចំណុចរបៀបវារៈដែលបានសម្រេច |
| Tuesday’s staff meeting | ការប្រជុំបុគ្គលិកថ្ងៃអង្គារ |
| Copy for the group chat | ចម្លងសម្រាប់ក្រុមជជែក |
| On the table | កំពុងពិភាក្សា |
| What do we really need to decide? One sentence. | តើយើងពិតជាត្រូវសម្រេចអ្វី? មួយប្រយោគ។ |
| What we need to decide is… | អ្វីដែលយើងត្រូវសម្រេចគឺ… |
| Decided — write it on the card | បានសម្រេច — សរសេរវាលើកាត |
| The agenda | របៀបវារៈ |
| Nothing on the agenda yet. Add what we need to talk about. | មិនទាន់មានអ្វីក្នុងរបៀបវារៈនៅឡើយ។ បន្ថែមអ្វីដែលយើងត្រូវនិយាយគ្នា។ |
| A project needs the team? Bring it in | គម្រោងមួយត្រូវការក្រុមទេ? យកវាចូលមក |
| See the agenda on the board | មើលរបៀបវារៈនៅលើក្តារ |
| Decided today · {n} | បានសម្រេចថ្ងៃនេះ · {n} |
| Staff meeting | ការប្រជុំបុគ្គលិក |
| Leads: {name} | ដឹកនាំ៖ {name} |
| Translates: {name} | បកប្រែ៖ {name} |
| Worship: {name} | ថ្វាយបង្គំ៖ {name} |
| Plan Tuesday’s staff meeting | រៀបចំការប្រជុំបុគ្គលិកថ្ងៃអង្គារ |
| Fill it in together, then copy it into the leadership group chat. What we tell our teams (above) goes in as the announcements. | បំពេញវាជាមួយគ្នា រួចចម្លងវាទៅក្នុងក្រុមជជែករបស់ក្រុមដឹកនាំ។ អ្វីដែលយើងប្រាប់ក្រុមរបស់យើង (ខាងលើ) ចូលជាសេចក្តីប្រកាស។ |
| e.g. 8:00 am | ឧ. ម៉ោង ៨:០០ ព្រឹក |
| A name | ឈ្មោះ |
| Who translates | អ្នកណាបកប្រែ |
| Who leads worship | អ្នកណាដឹកនាំការថ្វាយបង្គំ |
| e.g. the main hall | ឧ. សាលធំ |
| An agenda item | ចំណុចរបៀបវារៈមួយ |
| The message | សារ |
| Write the agenda item first. | សរសេរចំណុចរបៀបវារៈជាមុនសិន។ |
| That is as many as it can hold. | វាពេញហើយ។ |
| Problem | បញ្ហា |
| Event | ព្រឹត្តិការណ៍ |
| Anything we need to talk about or decide together: a problem, an event coming up, base finances, a school, staff, the structure. Add them any day of the week; at the meeting we pick the three that matter most. | អ្វីៗដែលយើងត្រូវនិយាយ ឬសម្រេចជាមួយគ្នា៖ បញ្ហា ព្រឹត្តិការណ៍ខាងមុខ ហិរញ្ញវត្ថុមូលដ្ឋាន សាលារៀន បុគ្គលិក រចនាសម្ព័ន្ធ។ បន្ថែមវានៅថ្ងៃណាក៏បានក្នុងសប្តាហ៍ — នៅពេលប្រជុំ យើងជ្រើសបីដែលសំខាន់បំផុត។ |
| A piece of work with several steps that moves one of our rocks forward. It lives on the board under its rock. When it needs the team, bring it to the meeting as an agenda item. | ការងារមួយដែលមានជំហានច្រើន ដែលជំរុញថ្មធំមួយរបស់យើងទៅមុខ។ វានៅលើក្តារក្រោមថ្មធំរបស់វា។ ពេលវាត្រូវការក្រុម យកវាមកកិច្ចប្រជុំជាចំណុចរបៀបវារៈ។ |
| One thing, one person, done within a week. They come out of the meeting. | មួយកិច្ចការ មនុស្សម្នាក់ ធ្វើរួចក្នុងមួយសប្តាហ៍។ វាចេញមកពីកិច្ចប្រជុំ។ |
| The three or four things each department must get done this quarter. | រឿងបី ឬបួនដែលនាយកដ្ឋាននីមួយៗត្រូវធ្វើឲ្យរួចក្នុងត្រីមាសនេះ។ |
| The numbers we read every week. One off track becomes an agenda item. | តួលេខដែលយើងអានរៀងរាល់សប្តាហ៍។ តួលេខណាមិនដើរតាមគោលដៅ ក្លាយជាចំណុចរបៀបវារៈ។ |
| No reasons needed. Not done: carry it on a week, or add it to the agenda. | មិនចាំបាច់ពន្យល់មូលហេតុទេ។ មិនទាន់រួច៖ ពន្យារវាមួយសប្តាហ៍ ឬបន្ថែមវាទៅក្នុងរបៀបវារៈ។ |
| Pick the three agenda items that matter most. Then one at a time: say what we really need to decide, talk it through, decide. | ជ្រើសចំណុចរបៀបវារៈបីដែលសំខាន់បំផុត។ បន្ទាប់មកម្តងមួយ៖ និយាយថាយើងពិតជាត្រូវសម្រេចអ្វី ពិភាក្សា ហើយសម្រេច។ |
| Don’t start at the top of the list, and don’t work on three at once. One item, one decision, then the next. | កុំចាប់ផ្តើមពីខាងលើបញ្ជី ហើយកុំធ្វើបីក្នុងពេលតែមួយ។ មួយចំណុច មួយការសម្រេច បន្ទាប់មកចំណុចបន្ទាប់។ |

## 179. The Cafe's scoreboard and years, and what "Our plan" is (Dec 2026)

The Cafe's Dashboard: a year at a time (2024 to next year), the scoreboard always shown with a way to set the goals, and a line saying what goals are. "Our plan" on every ministry page gets one line saying what Rocks, Tasks and the Scorecard are. "Home" and "away" are the football scoreboard's two sides.

| English | Draft Khmer |
|---|---|
| Scoreboard · Q{q} {year} | តារាងពិន្ទុ · ត្រីមាសទី {q} {year} |
| How many to aim for in each quarter (13 weeks). The same goals count for every quarter, this year and next, until you change them. Leave a box empty for no goal. | ចំនួនដែលត្រូវតម្រង់ក្នុងត្រីមាសនីមួយៗ (១៣ សប្តាហ៍)។ គោលដៅដដែលប្រើសម្រាប់គ្រប់ត្រីមាស ឆ្នាំនេះ និងឆ្នាំក្រោយ រហូតដល់អ្នកផ្លាស់ប្តូរវា។ ទុកប្រអប់ទទេ ប្រសិនបើគ្មានគោលដៅ។ |
| Goals are what we aim for each quarter: cups sold, income, gospel conversations, salvations and events. The scoreboard puts our score so far (home) against the goal (away). | គោលដៅ គឺជាអ្វីដែលយើងតម្រង់ក្នុងត្រីមាសនីមួយៗ៖ កែវដែលលក់ ចំណូល ការចែកចាយដំណឹងល្អ ការសង្គ្រោះ និងព្រឹត្តិការណ៍។ តារាងពិន្ទុដាក់ពិន្ទុរបស់យើងរហូតមកដល់ពេលនេះ (ផ្ទះ) ទល់នឹងគោលដៅ (ភ្ញៀវ)។ |
| No goals yet — the scoreboard starts once they are set. | មិនទាន់មានគោលដៅនៅឡើយ — តារាងពិន្ទុចាប់ផ្តើមនៅពេលកំណត់គោលដៅរួច។ |
| Set this quarter’s goals | កំណត់គោលដៅត្រីមាសនេះ |
| The cafe’s leader sets them. | អ្នកដឹកនាំហាងកាហ្វេជាអ្នកកំណត់វា។ |
| Scoreboard: set this quarter’s goals | តារាងពិន្ទុ៖ កំណត់គោលដៅត្រីមាសនេះ |
| {year} hasn’t started yet. These are the goals each quarter will aim for — change them any time. | ឆ្នាំ {year} មិនទាន់ចាប់ផ្តើមនៅឡើយ។ ទាំងនេះជាគោលដៅដែលត្រីមាសនីមួយៗនឹងតម្រង់ — អាចផ្លាស់ប្តូរបានគ្រប់ពេល។ |
| 📊 Scorecard: the numbers we report each week. | 📊 តារាងពិន្ទុ៖ តួលេខដែលយើងរាយការណ៍រៀងរាល់សប្តាហ៍។ |
| 🪨 Rocks: the three or four big things we must get done this quarter. | 🪨 ថ្មធំ៖ រឿងធំៗបី ឬបួនដែលយើងត្រូវធ្វើឲ្យរួចក្នុងត្រីមាសនេះ។ |
| ✅ Tasks: the jobs on our list, each given to someone. | ✅ កិច្ចការ៖ ការងារក្នុងបញ្ជីរបស់យើង ដែលនីមួយៗប្រគល់ឲ្យនរណាម្នាក់។ |
| Our plan is how we get there. | ផែនការរបស់យើង គឺជារបៀបដែលយើងទៅដល់ទីនោះ។ |

## 180. The Cafe's goals, a year at a time (Dec 2026)

The Cafe Dashboard's goals card when a year is picked: each year can have its own quarter goals; a year without its own uses the year before's.

| English | Draft Khmer |
|---|---|
| Goals for {year}: how many to aim for in each quarter (13 weeks). Leave a box empty for no goal. | គោលដៅសម្រាប់ឆ្នាំ {year}៖ ចំនួនដែលត្រូវតម្រង់ក្នុងត្រីមាសនីមួយៗ (១៣ សប្តាហ៍)។ ទុកប្រអប់ទទេ ប្រសិនបើគ្មានគោលដៅ។ |
| Using {from}’s goals until {year} has its own. | កំពុងប្រើគោលដៅឆ្នាំ {from} រហូតដល់ឆ្នាំ {year} មានគោលដៅផ្ទាល់ខ្លួន។ |
| These goals count for every year until {year} has its own. | គោលដៅទាំងនេះប្រើសម្រាប់គ្រប់ឆ្នាំ រហូតដល់ឆ្នាំ {year} មានគោលដៅផ្ទាល់ខ្លួន។ |

## 181. The Community Night rota and Friday staff development (Dec 2026)

teams/40-rota.js: the jobs at Community Night (kids ministry, welcome team, worship team, MC, speaker) and the Campus Directors' Friday staff development plan. "MC" and "Speaker" are drafted as អ្នកដឹកនាំកម្មវិធី and អ្នកចែកចាយព្រះបន្ទូល — check they are what the team says.

- Every {day} at {time}.
- The theme for {q}
- e.g. Leading like Jesus
- The plan for the quarter (optional)
- {n} still to fill
- All filled ✓
- Theme or message (optional)
- or type a name
- Change the day, time or jobs
- The jobs
- Add a job
- {what} on {date}: you are {role}
- Keep at least one job.
- That’s plenty for one job.
- Community Night rota
- Staff development
- Who does each job at Community Night: kids ministry, welcome team, worship team, MC and the speaker.
- Friday staff development
- The Friday morning staff development for the quarter: who leads, and the topic each week.
- No Community Night this week
- No staff development this week
- Kids ministry
- Welcome team
- Leads
- Kids ministry, welcome team, worship team, MC and speaker
- Every staff member (Community Night, Evangelism and the Leadership Development director fill it in)
- Fridays (the Campus Directors' staff development tab)

## 182. The morning brain dump in GP Tasks (Dec 2026)
The Inbox's 🧠 Brain dump button and sheet, the stars for today's focus, the day's plan and the ☀️ Today card. "Brain dump" is the button's name — a short, plain phrase is better than a literal one.

| English | Draft Khmer |
|---|---|
| Brain dump | ចាក់គំនិតចេញ |
| Brain dump again | ចាក់គំនិតចេញម្តងទៀត |
| Say everything on your mind — how your week is going, what needs doing, by when, and who should do it. I’ll turn it into tasks, pick your focus for today and lay out your day for you to check. | និយាយអ្វីៗទាំងអស់ដែលនៅក្នុងគំនិតរបស់អ្នក — សប្តាហ៍របស់អ្នកយ៉ាងម៉េចដែរ អ្វីដែលត្រូវធ្វើ ត្រូវរួចនៅពេលណា និងអ្នកណាគួរធ្វើ។ ខ្ញុំនឹងបំប្លែងវាទៅជាកិច្ចការ ជ្រើសរើសអ្វីដែលត្រូវផ្តោតនៅថ្ងៃនេះ និងរៀបចំថ្ងៃរបស់អ្នក ឲ្យអ្នកពិនិត្យមើល។ |
| “This week has been heavy. Today I have staff meeting at nine, then I need to finish the budget. Tomorrow call the plumber, and Friday at two we meet about the outreach — ask Sokha to book the room…” | «សប្តាហ៍នេះធ្ងន់បន្តិច។ ថ្ងៃនេះខ្ញុំមានប្រជុំបុគ្គលិកម៉ោង ៩ បន្ទាប់មកត្រូវបញ្ចប់ថវិកា។ ស្អែកទូរស័ព្ទទៅជាងទឹក ហើយថ្ងៃសុក្រម៉ោង ២ យើងប្រជុំអំពីការផ្សព្វផ្សាយ — សុំឲ្យសុខាកក់បន្ទប់…» |
| Your words are sent to Claude (Anthropic) to be turned into tasks, with the names of your lists, your open tasks and your campus’s staff. | ពាក្យរបស់អ្នកត្រូវបានផ្ញើទៅ Claude (Anthropic) ដើម្បីបំប្លែងជាកិច្ចការ រួមជាមួយឈ្មោះបញ្ជីរបស់អ្នក កិច្ចការដែលអ្នកមិនទាន់ធ្វើរួច និងបុគ្គលិកនៅមូលដ្ឋានរបស់អ្នក។ |
| Focus on it today | ផ្តោតលើវានៅថ្ងៃនេះ |
| Focus today | ផ្តោតថ្ងៃនេះ |
| {n} of {max} — tap ☆ to change | {n} ក្នុងចំណោម {max} — ចុច ☆ ដើម្បីប្តូរ |
| Not today | មិនមែនថ្ងៃនេះ |
| Your day | ថ្ងៃរបស់អ្នក |
| Take this off | ដកចេញ |
| Plan my day | រៀបចំថ្ងៃរបស់ខ្ញុំ |
| Your day is planned | ថ្ងៃរបស់អ្នកត្រូវបានរៀបចំហើយ |
| Your tasks are saved, but today’s plan could not be — try again. | កិច្ចការរបស់អ្នកត្រូវបានរក្សាទុកហើយ ប៉ុន្តែផែនការថ្ងៃនេះមិនអាចរក្សាទុកបានទេ — សូមព្យាយាមម្តងទៀត។ |
| Three is enough for one day — take one off first. | បីគឺគ្រប់គ្រាន់សម្រាប់មួយថ្ងៃ — សូមដកមួយចេញសិន។ |
| Say or type everything on your mind — I’ll make the tasks, pick today’s focus and plan your day. | និយាយ ឬវាយអ្វីៗដែលនៅក្នុងគំនិតរបស់អ្នក — ខ្ញុំនឹងបង្កើតកិច្ចការ ជ្រើសរើសអ្វីដែលត្រូវផ្តោតថ្ងៃនេះ និងរៀបចំថ្ងៃរបស់អ្នក។ |
| {n} of {m} done | រួច {n} ក្នុងចំណោម {m} |

## 183. Support raising: is this partner supporting you? (Dec 2026)
A partner's card now asks "Are they supporting you?" with four choices, each with a short line under it (the short names
— Giving, Asked, To ask, Paused — were already reviewed). The lines must stay short: two sit side by side on a phone.

| English | Draft Khmer |
|---|---|
| Are they supporting you? | តើពួកគេកំពុងគាំទ្រអ្នកទេ? |
| They give now, or have said yes | ពួកគេកំពុងផ្ដល់ឥឡូវនេះ ឬបានយល់ព្រមហើយ |
| You asked and are waiting to hear | អ្នកបានសុំហើយ ហើយកំពុងរង់ចាំចម្លើយ |
| Not asked yet | មិនទាន់បានសុំនៅឡើយ |
| They gave before but have stopped | ពួកគេធ្លាប់ផ្ដល់ ប៉ុន្តែឥឡូវឈប់ហើយ |

## 184. The verse of the day (Dec 2026)
A slim strip at the top of My Home, a pop-up with the verse (in English, the ESV) and a wall where everyone can write an
encouragement and react. "ខគម្ពីរប្រចាំថ្ងៃ" is the strip's label and the widget's title; "ព្រះគម្ពីរ" is the widget's one-word
name under a small icon, so it must stay short.

| English | Draft Khmer |
|---|---|
| Verse of the day | ខគម្ពីរប្រចាំថ្ងៃ |
| Tap to read today’s verse | ចុចដើម្បីអានខគម្ពីរថ្ងៃនេះ |
| Read it in the Bible app | អាននៅក្នុងកម្មវិធីព្រះគម្ពីរ |
| Read it in the Bible app (ESV) | អាននៅក្នុងកម្មវិធីព្រះគម្ពីរ (ESV) |
| Read {chapter} | អាន {chapter} |
| Encouragements | ពាក្យលើកទឹកចិត្ត |
| For everyone at YWAM GP to see | សម្រាប់ទាំងអស់គ្នានៅ YWAM GP មើល |
| Write something that encourages everyone… | សរសេរអ្វីមួយដែលលើកទឹកចិត្តទាំងអស់គ្នា… |
| Nobody has written yet today. Be the first to encourage everyone. | ថ្ងៃនេះមិនទាន់មាននរណាសរសេរនៅឡើយ។ សូមធ្វើជាអ្នកដំបូងដែលលើកទឹកចិត្តទាំងអស់គ្នា។ |
| Write something first | សូមសរសេរអ្វីមួយសិន |
| That’s five for today — thank you! | ថ្ងៃនេះគ្រប់ប្រាំហើយ — អរគុណ! |
| Take this down? | ដកវាចេញ? |
| Bible | ព្រះគម្ពីរ |

## 185. The Bible: reading plans (teams/37-bible.js, Dec 2026)
The Bible page: the day streak, each plan's day, ticking each part as it is read, own-pace reading. The themed plans' names, descriptions and daily thoughts are in public/bible-plans.js (scripts/bible/themes.json, `km` and the second line of each note) — Claude's drafts, please check them too. Book names are the Khmer Standard Version's, as in Learn Khmer.

- `{n} day in a row` → {n} ថ្ងៃជាប់ៗគ្នា
- `{n} days in a row` → {n} ថ្ងៃជាប់ៗគ្នា
- `Read at your own pace` → អានតាមល្បឿនរបស់អ្នក
- `{n} of {m} chapters` → {n} ក្នុងចំណោម {m} ជំពូក
- `Next: {ref}` → បន្ទាប់៖ {ref}
- `Tick off chapters` → គូសធីកជំពូកដែលបានអាន
- `Pick a plan to read along each day — the whole Bible in a year, your own pace, or a short themed plan.` → ជ្រើសរើសផែនការមួយដើម្បីអានរៀងរាល់ថ្ងៃ — ព្រះគម្ពីរទាំងមូលក្នុងមួយឆ្នាំ តាមល្បឿនរបស់អ្នក ឬផែនការខ្លីតាមប្រធានបទ។
- `Choose a plan` → ជ្រើសរើសផែនការ
- `Day {d} of {n}` → ថ្ងៃទី {d} ក្នុងចំណោម {n}
- `You finished this plan!` → អ្នកបានបញ្ចប់ផែនការនេះហើយ!
- `Your first reading will be here on the day it starts.` → ការអានដំបូងរបស់អ្នកនឹងមាននៅទីនេះ នៅថ្ងៃដែលវាចាប់ផ្តើម។
- `Today’s reading is done` → ការអានថ្ងៃនេះរួចរាល់ហើយ
- `{n} days behind — catch up from Day {d}` → យឺត {n} ថ្ងៃ — អានតាមឲ្យទាន់ពីថ្ងៃទី {d}
- `You’re on it` → អ្នកកំពុងអាន
- `The themed plans and their thoughts were written for YWAM GP. The year plan puts the chapters in the order things happened: Job beside Genesis, the psalms beside David’s life, the prophets beside the kings, Paul’s letters beside Acts.` → ផែនការតាមប្រធានបទ និងគំនិតរបស់វាត្រូវបានសរសេរសម្រាប់ YWAM GP។ ផែនការប្រចាំឆ្នាំដាក់ជំពូកតាមលំដាប់ដែលហេតុការណ៍បានកើតឡើង៖ យ៉ូបនៅជាមួយលោកុប្បត្តិ ទំនុកតម្កើងនៅជាមួយជីវិតរបស់ដាវីឌ ហោរានៅជាមួយស្ដេច និងសំបុត្ររបស់ប៉ុលនៅជាមួយកិច្ចការ។
- `{n} days read` → បានអាន {n} ថ្ងៃ
- `Start on 1 January {year}` → ចាប់ផ្តើមនៅថ្ងៃទី ១ មករា {year}
- `Read with everyone — Day {d} today` → អានជាមួយគ្នា — ថ្ងៃនេះជាថ្ងៃទី {d}
- `Start today from Day 1` → ចាប់ផ្តើមថ្ងៃនេះពីថ្ងៃទី ១
- `Start today` → ចាប់ផ្តើមថ្ងៃនេះ
- `Stop this plan` → បញ្ឈប់ផែនការនេះ
- `Read in any order, and tick each chapter as you go.` → អានតាមលំដាប់ណាក៏បាន ហើយគូសធីកជំពូកនីមួយៗពេលអានរួច។
- `Read a chapter` → អានមួយជំពូក
- `Day {d}` → ថ្ងៃទី {d}
- `Read it in the Bible app, then come back and tick it.` → អាននៅក្នុងកម្មវិធីព្រះគម្ពីរ រួចត្រឡប់មកគូសធីកវិញ។
- `Open in the Bible app` → បើកក្នុងកម្មវិធីព្រះគម្ពីរ
- `Stop this plan? What you have read stays ticked if you start it again.` → បញ្ឈប់ផែនការនេះមែនទេ? អ្វីដែលអ្នកបានអាននៅតែត្រូវបានគូសធីក ប្រសិនបើអ្នកចាប់ផ្តើមវាម្តងទៀត។
- `Start this plan first` → សូមចាប់ផ្តើមផែនការនេះជាមុនសិន

## 186. SR Ministries: each school, quarter by quarter (teams/38-srmin.js, Dec 2026)
Sry Noi, LTN and Ponlork School's page: a dashboard of the year, entering a quarter (students by age group, boys and girls, staff, volunteers, salvations, healings), and their schools and age groups. The age groups are their own and can be renamed; the five to start with are at the end.

| English | Khmer (draft) |
|---|---|
| Enter a quarter | បញ្ចូលត្រីមាស |
| Schools & ages | សាលា និងអាយុ |
| Couldn’t load the schools. | មិនអាចផ្ទុកសាលាបានទេ។ |
| First, your schools | ជាដំបូង សាលារបស់អ្នក |
| Add each school you run, then enter each quarter’s numbers: students by age group, boys and girls, your team, salvations and healings. | បន្ថែមសាលានីមួយៗដែលអ្នកដំណើរការ រួចបញ្ចូលតួលេខរបស់ត្រីមាសនីមួយៗ៖ សិស្សតាមក្រុមអាយុ ប្រុស និងស្រី ក្រុមការងាររបស់អ្នក ការសង្គ្រោះ និងការប្រោសឲ្យជា។ |
| Add our schools | បន្ថែមសាលារបស់យើង |
| Nothing entered for {year} yet. | មិនទាន់មានអ្វីបញ្ចូលសម្រាប់ឆ្នាំ {year} នៅឡើយ។ |
| From the one quarter entered so far | ពីត្រីមាសតែមួយដែលបានបញ្ចូលរហូតមកដល់ពេលនេះ |
| Averages over the {n} quarters entered | មធ្យមភាគនៃត្រីមាស {n} ដែលបានបញ្ចូល |
| Students on average | សិស្សជាមធ្យម |
| {b} boys · {g} girls | ប្រុស {b} · ស្រី {g} |
| Schools running | សាលាកំពុងដំណើរការ |
| Staff on average | បុគ្គលិកជាមធ្យម |
| Volunteers on average | អ្នកស្ម័គ្រចិត្តជាមធ្យម |
| Q{n} | ត្រីមាសទី {n} |
| students | សិស្ស |
| {n} schools | សាលា {n} |
| Not entered | មិនទាន់បញ្ចូល |
| Each school | សាលានីមួយៗ |
| Average | មធ្យម |
| By age group | តាមក្រុមអាយុ |
| The year (average) | ឆ្នាំ (មធ្យម) |
| Boys | ប្រុស |
| Girls | ស្រី |
| Copy last quarter’s students | ចម្លងសិស្សពីត្រីមាសមុន |
| Age group | ក្រុមអាយុ |
| Our team and what God did | ក្រុមរបស់យើង និងអ្វីដែលព្រះបានធ្វើ |
| Anything to remember about this quarter | អ្វីដែលត្រូវចងចាំអំពីត្រីមាសនេះ |
| Save this quarter | រក្សាទុកត្រីមាសនេះ |
| Clear this quarter | សម្អាតត្រីមាសនេះ |
| Q{q} {year}: {from} – {to} | ត្រីមាសទី {q} ឆ្នាំ {year}៖ {from} – {to} |
| {n} students in {s} schools · {b} boys · {g} girls | សិស្ស {n} នាក់ក្នុងសាលា {s} · ប្រុស {b} · ស្រី {g} |
| Our schools | សាលារបស់យើង |
| Not running any more | លែងដំណើរការហើយ |
| No schools yet. | មិនទាន់មានសាលានៅឡើយ។ |
| Add a school | បន្ថែមសាលា |
| Age groups | ក្រុមអាយុ |
| Your own groups, in the order you want them. Students are counted boys and girls in each. | ក្រុមផ្ទាល់ខ្លួនរបស់អ្នក តាមលំដាប់ដែលអ្នកចង់បាន។ សិស្សត្រូវបានរាប់ប្រុស និងស្រីក្នុងក្រុមនីមួយៗ។ |
| Take off | ដកចេញ |
| Add an age group | បន្ថែមក្រុមអាយុ |
| Save the age groups | រក្សាទុកក្រុមអាយុ |
| Change the age groups | ផ្លាស់ប្តូរក្រុមអាយុ |
| School name | ឈ្មោះសាលា |
| Where it is (optional) | ទីតាំង (ស្រេចចិត្ត) |
| A village, an area… | ភូមិ តំបន់… |
| These age groups have numbers in them, so they can’t be taken off: {list} | ក្រុមអាយុទាំងនេះមានតួលេខនៅក្នុង ដូច្នេះមិនអាចដកចេញបានទេ៖ {list} |
| This school has numbers entered, so it can’t be removed. Mark it as not running instead. | សាលានេះមានតួលេខបានបញ្ចូលហើយ ដូច្នេះមិនអាចលុបបានទេ។ សូមសម្គាល់ថាលែងដំណើរការជំនួសវិញ។ |
| Give the school a name. | សូមដាក់ឈ្មោះឲ្យសាលា។ |
| Copied — change anything that moved | បានចម្លង — សូមកែអ្វីដែលបានផ្លាស់ប្តូរ |
| Q{q} {year} saved | បានរក្សាទុកត្រីមាសទី {q} ឆ្នាំ {year} |
| Clear this quarter’s numbers? | សម្អាតតួលេខរបស់ត្រីមាសនេះមែនទេ? |
| Remove this school? | លុបសាលានេះមែនទេ? |
| Age groups saved | បានរក្សាទុកក្រុមអាយុ |
| Under 6 | ក្រោម ៦ ឆ្នាំ |
| 6–11 | ៦–១១ ឆ្នាំ |
| 12–14 | ១២–១៤ ឆ្នាំ |
| 15–18 | ១៥–១៨ ឆ្នាំ |
| 19 and over | ១៩ ឆ្នាំឡើងទៅ |

## 187. Jobs and the year's plan (Dec 2026)
☰ → Jobs & your plan (teams/39-jobs.js): every staff member picks a 1st and 2nd choice of job for each quarter of
the year, answers EOS's three questions for each first choice and commits with their name; Campus Leadership see
everyone's plans and "who fits where". **Check first** the rules (they say a staff member without a job will be asked
to leave, and that half-hearted work may mean an improvement plan) and the commitment. The Colossians 3:23 line is
Claude's own rendering, not a published Khmer Bible — swap in the Khmer Standard Version if wanted. "of {n} handed in"
follows a number on a tile. The job descriptions themselves (public/jobs.js, from Uriah's document) carry their own
draft Khmer beside the English, also unreviewed: "campus" there is មូលដ្ឋាន, "department director" នាយកនាយកដ្ឋាន.

| English | Draft Khmer |
|---|---|
| Strong fit | ស័ក្តិសមខ្លាំង |
| Good fit | ស័ក្តិសមល្អ |
| Possible fit | អាចស័ក្តិសម |
| Gift | អំណោយទាន |
| Style | របៀបធ្វើការ |
| Could not load your plan — check your connection and try again. | មិនអាចបើកផែនការរបស់អ្នកបានទេ — សូមពិនិត្យអ៊ីនធឺណិត ហើយសាកម្តងទៀត។ |
| Pick your first choice for Q{n}. | សូមជ្រើសជម្រើសទីមួយរបស់អ្នកសម្រាប់ Q{n}។ |
| Answer the three questions for Q{n}. | សូមឆ្លើយសំណួរទាំងបីសម្រាប់ Q{n}។ |
| Say what you would pioneer in Q{n}. | សូមប្រាប់ថាអ្នកចង់ត្រួសត្រាយអ្វីក្នុង Q{n}។ |
| Tick the commitment and type your full name. | សូមគូសធីកការប្តេជ្ញា ហើយវាយឈ្មោះពេញរបស់អ្នក។ |
| Could not load the plans — check your connection and try again. | មិនអាចបើកផែនការបានទេ — សូមពិនិត្យអ៊ីនធឺណិត ហើយសាកម្តងទៀត។ |
| Jobs & your plan | ការងារ និងផែនការរបស់អ្នក |
| My {year} plan | ផែនការឆ្នាំ {year} របស់ខ្ញុំ |
| Job descriptions | ការពិពណ៌នាការងារ |
| Everyone’s plans | ផែនការរបស់គ្រប់គ្នា |
| Who fits where | អ្នកណាសមនឹងកន្លែងណា |
| Commit | ប្តេជ្ញា |
| Pick a focus for every quarter of the year — your first and your second choice. | សូមជ្រើសការងារដែលអ្នកចង់ផ្តោតសម្រាប់គ្រប់ត្រីមាសក្នុងឆ្នាំ — ជម្រើសទីមួយ និងទីពីររបស់អ្នក។ |
| Whatever you are placed in, do it fully and joyfully, as worship to the Lord. | មិនថាគេដាក់អ្នកឲ្យធ្វើអ្វីទេ សូមធ្វើវាឲ្យអស់ពីចិត្ត និងដោយអំណរ ជាការថ្វាយបង្គំដល់ព្រះអម្ចាស់។ |
| If no job here fits you, pioneer something new and tell us what it is — or talk with us about serving at another YWAM base. | បើគ្មានការងារណានៅទីនេះសមនឹងអ្នកទេ សូមត្រួសត្រាយអ្វីថ្មី ហើយប្រាប់យើងថាវាជាអ្វី — ឬពិភាក្សាជាមួយយើងអំពីការទៅបម្រើនៅមូលដ្ឋាន YWAM ផ្សេង។ |
| Nobody will come looking for you to ask if you have a job. Staying on the base without one, or keeping out of sight of leadership, means you will be asked to leave the base. | គ្មាននរណាដើររកអ្នកដើម្បីសួរថាអ្នកមានការងារធ្វើឬអត់ទេ។ ការនៅក្នុងមូលដ្ឋានដោយគ្មានការងារ ឬការគេចមិនឲ្យថ្នាក់ដឹកនាំឃើញ មានន័យថាអ្នកនឹងត្រូវបានស្នើឲ្យចាកចេញពីមូលដ្ឋាន។ |
| Doing your job half-heartedly because it was not your first choice is not OK either. We will talk with you, and it may mean an improvement plan. | ការធ្វើការងារមិនអស់ពីចិត្ត ដោយសារវាមិនមែនជាជម្រើសទីមួយរបស់អ្នក ក៏មិនត្រឹមត្រូវដែរ។ យើងនឹងនិយាយជាមួយអ្នក ហើយអាចនឹងមានផែនការកែលម្អ។ |
| Your {year} plan | ផែនការឆ្នាំ {year} របស់អ្នក |
| Every year many of us don’t know what we will be doing the next year. So before the year starts, every staff member looks at every job on the base and picks a first and second choice for each quarter. Leadership then puts the year together — and you will know your focus for each quarter. | រៀងរាល់ឆ្នាំ យើងជាច្រើននាក់មិនដឹងថាឆ្នាំក្រោយខ្លួននឹងធ្វើអ្វីទេ។ ដូច្នេះ មុនឆ្នាំថ្មីចាប់ផ្តើម បុគ្គលិកគ្រប់រូបមើលការងារទាំងអស់ក្នុងមូលដ្ឋាន ហើយជ្រើសជម្រើសទីមួយ និងទីពីរសម្រាប់ត្រីមាសនីមួយៗ។ បន្ទាប់មក ថ្នាក់ដឹកនាំរៀបចំផែនការពេញមួយឆ្នាំ — ហើយអ្នកនឹងដឹងថាត្រីមាសនីមួយៗអ្នកផ្តោតលើអ្វី។ |
| “Whatever you do, work at it with all your heart, as working for the Lord.” | “ការអ្វីក៏ដោយដែលអ្នករាល់គ្នាធ្វើ ចូរធ្វើឲ្យអស់ពីចិត្ត ដូចជាធ្វើថ្វាយព្រះអម្ចាស់។” |
| Colossians 3:23 | កូឡុស ៣:២៣ |
| What we ask of every staff member | អ្វីដែលយើងសុំពីបុគ្គលិកគ្រប់រូប |
| Three questions for each first choice | សំណួរបីសម្រាប់ជម្រើសទីមួយនីមួយៗ |
| From EOS’s People Analyzer: the right person in the right seat gets it, wants it, and has the capacity to do it. | ពី People Analyzer របស់ EOS៖ មនុស្សត្រឹមត្រូវនៅកន្លែងត្រឹមត្រូវ គឺយល់ពីការងារនោះ ចង់ធ្វើវា និងមានលទ្ធភាពធ្វើវា។ |
| Roles that fit how God made you | តួនាទីដែលសមនឹងរបៀបដែលព្រះបានបង្កើតអ្នក |
| Take the Personality, Strengths and Fivefold gifts tests to see which roles fit you best. | សូមធ្វើតេស្តបុគ្គលិកលក្ខណៈ ចំណុចខ្លាំង និងអំណោយទានប្រាំយ៉ាង ដើម្បីមើលថាតួនាទីណាសមនឹងអ្នកជាងគេ។ |
| From the tests you have taken. A guide for the conversation — not the answer. | ពីតេស្តដែលអ្នកបានធ្វើ។ ជាមគ្គុទេសក៍សម្រាប់ការពិភាក្សា — មិនមែនជាចម្លើយទេ។ |
| Take all three tests for a clearer picture. | សូមធ្វើតេស្តទាំងបី ដើម្បីឃើញកាន់តែច្បាស់។ |
| Carry on with my plan | បន្តផែនការរបស់ខ្ញុំ |
| Start my plan | ចាប់ផ្តើមផែនការរបស់ខ្ញុំ |
| What would you pioneer, and why? | តើអ្នកចង់ត្រួសត្រាយអ្វី ហើយហេតុអ្វី? |
| Which base, or what are you thinking? | មូលដ្ឋានណា ឬអ្នកកំពុងគិតយ៉ាងណា? |
| Which school? | សាលាណា? |
| When, and for how long? | ពេលណា និងរយៈពេលប៉ុន្មាន? |
| Anything to add? | មានអ្វីចង់បន្ថែមទេ? |
| Same as the quarter before | ដូចត្រីមាសមុន |
| My first choice | ជម្រើសទីមួយរបស់ខ្ញុំ |
| My second choice | ជម្រើសទីពីររបស់ខ្ញុំ |
| About {job} | អំពី {job} |
| That’s worth talking about. Tell your department director before the plan is final — it may be a sign this isn’t your seat, or that you need help to grow into it. | រឿងនេះគួរតែពិភាក្សាគ្នា។ សូមប្រាប់នាយកនាយកដ្ឋានរបស់អ្នក មុនពេលផែនការចប់សព្វគ្រប់ — វាអាចជាសញ្ញាថានេះមិនមែនជាកន្លែងរបស់អ្នក ឬថាអ្នកត្រូវការជំនួយដើម្បីរីកចម្រើនក្នុងតួនាទីនេះ។ |
| Read the job description | អានការពិពណ៌នាការងារ |
| 1st choice | ជម្រើសទី១ |
| 2nd choice | ជម្រើសទី២ |
| Anything leadership should know? (optional) | មានអ្វីដែលថ្នាក់ដឹកនាំគួរដឹងទេ? (មិនចាំបាច់) |
| Whatever role I am placed in each quarter of {year}, I will do it fully and joyfully, as worship to the Lord. If I don’t have a role, I will pioneer one or talk with leadership about serving at another YWAM base. | មិនថាខ្ញុំត្រូវបានដាក់ក្នុងតួនាទីអ្វីក្នុងត្រីមាសនីមួយៗនៃឆ្នាំ {year} ទេ ខ្ញុំនឹងធ្វើវាឲ្យអស់ពីចិត្ត និងដោយអំណរ ជាការថ្វាយបង្គំដល់ព្រះអម្ចាស់។ បើខ្ញុំគ្មានតួនាទីទេ ខ្ញុំនឹងត្រួសត្រាយតួនាទីមួយ ឬពិភាក្សាជាមួយថ្នាក់ដឹកនាំអំពីការទៅបម្រើនៅមូលដ្ឋាន YWAM ផ្សេង។ |
| Type your full name | វាយឈ្មោះពេញរបស់អ្នក |
| Hand in my plan | ដាក់ជូនផែនការរបស់ខ្ញុំ |
| Your {year} plan is in | ផែនការឆ្នាំ {year} របស់អ្នកបានដាក់ជូនហើយ |
| Handed in by {name}{when}. | ដាក់ជូនដោយ {name}{when}។ |
| Leadership will put the year together and tell you your focus for each quarter. Whatever it is, do it fully and joyfully. | ថ្នាក់ដឹកនាំនឹងរៀបចំផែនការពេញមួយឆ្នាំ ហើយប្រាប់អ្នកថាត្រីមាសនីមួយៗអ្នកផ្តោតលើអ្វី។ មិនថាវាជាអ្វីទេ សូមធ្វើវាឲ្យអស់ពីចិត្ត និងដោយអំណរ។ |
| Change my plan | កែផែនការរបស់ខ្ញុំ |
| No job description written for this yet. | មិនទាន់មានការពិពណ៌នាការងារសម្រាប់តួនាទីនេះទេ។ |
| Draft — this one isn’t in the leadership document yet. Check it with your director. | សេចក្តីព្រាង — តួនាទីនេះមិនទាន់មានក្នុងឯកសាររបស់ថ្នាក់ដឹកនាំទេ។ សូមពិនិត្យជាមួយនាយករបស់អ្នក។ |
| Purpose | គោលបំណង |
| Ministries overseen | កិច្ចការបម្រើដែលមើលការខុសត្រូវ |
| Key responsibilities | ការទទួលខុសត្រូវសំខាន់ៗ |
| Shared by both campus directors | រួមគ្នាសម្រាប់នាយកមូលដ្ឋានទាំងពីរ |
| Expected of every department director | អ្វីដែលរំពឹងពីនាយកនាយកដ្ឋានគ្រប់រូប |
| Expected of every ministry leader | អ្វីដែលរំពឹងពីអ្នកដឹកនាំកិច្ចការបម្រើគ្រប់រូប |
| Measures of success | រង្វាស់នៃភាពជោគជ័យ |
| The ideal fit | អ្នកដែលសមបំផុត |
| Fivefold gift | អំណោយទានប្រាំយ៉ាង |
| Working style | របៀបធ្វើការ |
| Key strengths | ចំណុចខ្លាំងសំខាន់ៗ |
| All jobs | ការងារទាំងអស់ |
| Every job on our campus, from the leadership’s job descriptions. Tap one to read it. | ការងារទាំងអស់ក្នុងមូលដ្ឋានរបស់យើង ពីការពិពណ៌នាការងាររបស់ថ្នាក់ដឹកនាំ។ ចុចលើមួយដើម្បីអាន។ |
| Who fits this best | អ្នកណាសមនឹងតួនាទីនេះជាងគេ |
| Nobody on the campus has shared their tests yet. | មិនទាន់មាននរណាក្នុងមូលដ្ឋានចែករំលែកតេស្តរបស់ខ្លួនទេ។ |
| From the Personality, Strengths and Fivefold gifts results each person shares with the team. A guide for conversations — the people you know, and what they want, matter more. | ពីលទ្ធផលតេស្តបុគ្គលិកលក្ខណៈ ចំណុចខ្លាំង និងអំណោយទានប្រាំយ៉ាង ដែលម្នាក់ៗចែករំលែកជាមួយក្រុម។ ជាមគ្គុទេសក៍សម្រាប់ការពិភាក្សា — មនុស្សដែលអ្នកស្គាល់ និងអ្វីដែលពួកគេចង់ធ្វើ សំខាន់ជាង។ |
| By person | តាមមនុស្ស |
| By role | តាមតួនាទី |
| {n} of 3 tests | តេស្ត {n} នៃ ៣ |
| {n} haven’t shared any tests yet | {n} នាក់មិនទាន់ចែករំលែកតេស្តណាទេ |
| of {n} handed in | នៃ {n} បានដាក់ជូន |
| started, not handed in | បានចាប់ផ្តើម មិនទាន់ដាក់ជូន |
| not started | មិនទាន់ចាប់ផ្តើម |
| Not handed in yet · {n} | មិនទាន់ដាក់ជូន · {n} |
| Job | ការងារ |
| No picks for this quarter yet. | មិនទាន់មានជម្រើសសម្រាប់ត្រីមាសនេះទេ។ |
| Nobody’s first choice | គ្មាននរណាជ្រើសជាទីមួយ |
| Worth a conversation | គួរពិភាក្សាគ្នា |
| Their first choice, with a No or a Not sure on one of the three questions. | ជម្រើសទីមួយរបស់ពួកគេ ដែលមានចម្លើយ ទេ ឬ មិនប្រាកដ លើសំណួរណាមួយក្នុងចំណោមសំណួរទាំងបី។ |
| Make your {year} plan: your first and second choice for each quarter | ធ្វើផែនការឆ្នាំ {year} របស់អ្នក៖ ជម្រើសទីមួយ និងទីពីររបស់អ្នកសម្រាប់ត្រីមាសនីមួយៗ |
| Pioneer something new | ត្រួសត្រាយអ្វីថ្មី |
| Do a school as a student | ចូលរៀនសាលាមួយជាសិស្ស |
| Home assignment or time away (agreed with leadership) | ទៅស្រុកកំណើត ឬសម្រាកពីការងារ (បានព្រមព្រៀងជាមួយថ្នាក់ដឹកនាំ) |
| Serve at another YWAM base | បម្រើនៅមូលដ្ឋាន YWAM ផ្សេង |
| I understand this role and what it really takes. | ខ្ញុំយល់ពីតួនាទីនេះ និងអ្វីដែលវាទាមទារពិតប្រាកដ។ |
| I truly want to do this — not just fill a gap. | ខ្ញុំពិតជាចង់ធ្វើវា — មិនមែនគ្រាន់តែបំពេញចន្លោះទេ។ |
| I have the time, the skills and the strength for it. | ខ្ញុំមានពេលវេលា ជំនាញ និងកម្លាំងសម្រាប់វា។ |
| Do I get it? | តើខ្ញុំយល់ពីវាទេ? |
| Do I want it? | តើខ្ញុំចង់ធ្វើវាទេ? |
| Do I have the capacity? | តើខ្ញុំមានលទ្ធភាពទេ? |
| Not sure | មិនប្រាកដ |
| January – March | មករា – មីនា |
| April – June | មេសា – មិថុនា |
| July – September | កក្កដា – កញ្ញា |
| October – December | តុលា – ធ្នូ |
| Handed in — see or change it | បានដាក់ជូនហើយ — មើល ឬកែ |
| Your first and second choice of job for each quarter | ជម្រើសការងារទីមួយ និងទីពីររបស់អ្នកសម្រាប់ត្រីមាសនីមួយៗ |

## 188. Month by month: Train's and the Cafe's numbers (teams/41-mbook.js, Dec 2026)

The By month tab on Culinary, Hospitality, Technical and the Cafe. Field names are short labels on tiles; the long lines explain where the app's own number came from.

- Meals prepared → អាហារដែលបានរៀបចំ
- Beds made → គ្រែដែលបានរៀបចំ
- Nights hosted → យប់ដែលបានទទួលភ្ញៀវ
- Repairs done → ការជួសជុលដែលបានធ្វើ
- Projects finished → គម្រោងដែលបានបញ្ចប់
- Hours they took → ម៉ោងដែលបានចំណាយ
- By month → តាមខែ
- Tab: By month → តាមខែ
- Kitchen Finance counts {n} meals from the people at each meal. A number typed here replaces it. → ហិរញ្ញវត្ថុផ្ទះបាយរាប់បាន {n} អាហារ ពីចំនួនមនុស្សនៅពេលអាហារនីមួយៗ។ លេខដែលវាយនៅទីនេះនឹងជំនួសវា។
- SR Hospitality has {n} beds made for the bookings that arrived. Type only the beds made for people who weren’t booked there — it is added. → SR Hospitality មាន {n} គ្រែដែលបានរៀបចំសម្រាប់ការកក់ដែលបានមកដល់។ សូមវាយតែគ្រែដែលបានរៀបចំសម្រាប់អ្នកដែលមិនបានកក់នៅទីនោះ — វានឹងត្រូវបូកបន្ថែម។
- SR Hospitality has {n} nights hosted (beds × nights). Type only the nights for people who weren’t booked there — it is added. → SR Hospitality មាន {n} យប់ដែលបានទទួលភ្ញៀវ (គ្រែ × យប់)។ សូមវាយតែយប់សម្រាប់អ្នកដែលមិនបានកក់នៅទីនោះ — វានឹងត្រូវបូកបន្ថែម។
- The cafe’s weeks add up to {n}. A number typed here replaces it. → សប្ដាហ៍នានារបស់ហាងកាហ្វេបូកបានសរុប {n}។ លេខដែលវាយនៅទីនេះនឹងជំនួសវា។
- This is for YWAM Siem Reap for now. → សម្រាប់ពេលនេះ នេះគឺសម្រាប់ YWAM សៀមរាប។
- Couldn’t load the months. → មិនអាចផ្ទុកខែនានាបានទេ។
- Enter each month’s numbers once. They go into the year’s story and the report for supporters. → បញ្ចូលលេខរបស់ខែនីមួយៗតែម្ដង។ ពួកវានឹងចូលទៅក្នុងរឿងរ៉ាវប្រចាំឆ្នាំ និងរបាយការណ៍សម្រាប់អ្នកគាំទ្រ។
- Entered → បានបញ្ចូល
- From the app → ពីកម្មវិធី
- Enter → បញ្ចូល
- Read only — the ministry enters these. → សម្រាប់អានតែប៉ុណ្ណោះ — ក្រុមបម្រើជាអ្នកបញ្ចូលលេខទាំងនេះ។
- {what} — more, not booked in SR Hospitality → {what} — បន្ថែម ដែលមិនបានកក់នៅ SR Hospitality
- Anything to remember about this month (optional) → អ្វីដែលគួរចងចាំអំពីខែនេះ (មិនចាំបាច់)
- Clear this month → លុបខែនេះ
- {month} saved → បានរក្សាទុក {month}
- That month can’t be entered yet. → មិនទាន់អាចបញ្ចូលខែនោះបានទេ។
- Clear this month’s numbers? → លុបលេខរបស់ខែនេះ?

## 189. Energy at work, and the reworked job fit (teams/17-tests.js, teams/39-jobs.js, Dec 2026)

A new test of six kinds of work (dream, plan, weigh, rally, help, finish) — which give a person energy and which drain them — and the Jobs page's fit, which now counts what leaders have seen someone do. The test's statements and the six kinds are in 17-tests.js (English and Khmer side by side). "Proven" / "Growing" are short chips beside a role's name.

- Energy at work → ថាមពលក្នុងការងារ
- Energy from → ថាមពលពី
- Which kinds of work give you energy · about 5 minutes → ប្រភេទការងារណាដែលផ្តល់កម្លាំងដល់អ្នក · ប្រហែល ៥ នាទី
- These tests are YWAM GP’s own. They are not the official MBTI®, PREPARE/ENRICH, APEST or Working Genius® assessments. → តេស្តទាំងនេះជារបស់ YWAM GP ផ្ទាល់។ វាមិនមែនជាការវាយតម្លៃផ្លូវការរបស់ MBTI®, PREPARE/ENRICH, APEST ឬ Working Genius® ទេ។
- Every ministry needs six kinds of work: dreaming, planning, weighing, rallying people, helping and finishing. You can do all six — but some give you energy and some wear you out. This finds out which. → កិច្ចការបម្រើនីមួយៗត្រូវការការងារប្រាំមួយប្រភេទ៖ ការស្រមៃ ការរៀបផែនការ ការថ្លឹងថ្លែង ការជំរុញមនុស្ស ការជួយ និងការបញ្ចប់។ អ្នកអាចធ្វើបានទាំងប្រាំមួយ — ប៉ុន្តែខ្លះផ្តល់កម្លាំងដល់អ្នក ហើយខ្លះធ្វើឲ្យអ្នកអស់កម្លាំង។ តេស្តនេះរកមើលថាមួយណា។
- Answer by what gives you energy, not by what you are good at. → ឆ្លើយតាមអ្វីដែលផ្តល់កម្លាំងដល់អ្នក មិនមែនតាមអ្វីដែលអ្នកពូកែនោះទេ។
- See my results → មើលលទ្ធផលរបស់ខ្ញុំ
- Your energy at work → ថាមពលរបស់អ្នកក្នុងការងារ
- Gives you energy → ផ្តល់កម្លាំងដល់អ្នក
- Look for work with plenty of these. This is where you will last the longest and enjoy it most. → រកការងារដែលមានរឿងទាំងនេះច្រើន។ នេះជាកន្លែងដែលអ្នកនឹងធ្វើបានយូរជាងគេ ហើយរីករាយជាងគេ។
- You can do it → អ្នកអាចធ្វើបាន
- Fine for a while, and you may be good at them — but they won’t fill you up. → ធ្វើបានមួយរយៈ ហើយអ្នកប្រហែលជាពូកែផង — ប៉ុន្តែវានឹងមិនបំពេញកម្លាំងដល់អ្នកទេ។
- Drains you → ធ្វើឲ្យអ្នកអស់កម្លាំង
- A drain isn’t a weakness — you may be good at it. Doing a lot of it will wear you out, so share it with someone it gives energy to. → ការអស់កម្លាំងមិនមែនជាចំណុចខ្សោយទេ — អ្នកប្រហែលជាពូកែធ្វើវាផង។ ការធ្វើវាច្រើនពេកនឹងធ្វើឲ្យអ្នកអស់កម្លាំង ដូច្នេះសូមចែករំលែកវាជាមួយអ្នកដែលវាផ្តល់កម្លាំងដល់ពួកគេ។
- A healthy team has people who get energy from each of the six. Notice who on your team loves the work that drains you. → ក្រុមដែលមានសុខភាពល្អ មានមនុស្សដែលទទួលបានកម្លាំងពីការងារនីមួយៗក្នុងចំណោមទាំងប្រាំមួយ។ សូមកត់សម្គាល់ថា នរណាក្នុងក្រុមរបស់អ្នកចូលចិត្តការងារដែលធ្វើឲ្យអ្នកអស់កម្លាំង។
- Show what gives me energy and what drains me to the team → បង្ហាញក្រុមពីអ្វីដែលផ្តល់កម្លាំងដល់ខ្ញុំ និងអ្វីដែលធ្វើឲ្យខ្ញុំអស់កម្លាំង
- Best for you → ល្អបំផុតសម្រាប់អ្នក
- Proven here → បានបង្ហាញឲ្យឃើញនៅទីនេះ
- Growing into it → កំពុងលូតលាស់ក្នុងតួនាទីនេះ
- Drains → ធ្វើឲ្យអស់កម្លាំង
- Take the Strengths, Energy at work, Fivefold gifts and Personality tests to see which roles fit you best. → ធ្វើតេស្តចំណុចខ្លាំង ថាមពលក្នុងការងារ អំណោយទានប្រាំយ៉ាង និងបុគ្គលិកលក្ខណៈ ដើម្បីមើលថាតួនាទីណាសមនឹងអ្នកបំផុត។
- Take all four tests for a clearer picture. → ធ្វើតេស្តទាំងបួន ដើម្បីឲ្យឃើញកាន់តែច្បាស់។
- Work that gives energy → ការងារដែលផ្តល់កម្លាំង
- From what leaders have seen each person do, and the tests they share with the team: Strengths, Energy at work, Fivefold gifts and Personality. A guide for conversations — the people you know, and what they want, matter more. → ពីអ្វីដែលថ្នាក់ដឹកនាំបានឃើញមនុស្សម្នាក់ៗធ្វើ និងតេស្តដែលពួកគេចែករំលែកជាមួយក្រុម៖ ចំណុចខ្លាំង ថាមពលក្នុងការងារ អំណោយទានប្រាំយ៉ាង និងបុគ្គលិកលក្ខណៈ។ ជាមគ្គុទេសក៍សម្រាប់ការពិភាក្សា — មនុស្សដែលអ្នកស្គាល់ និងអ្វីដែលពួកគេចង់បាន សំខាន់ជាង។
- {n} of 4 tests → {n} ក្នុងចំណោមតេស្ត ៤
- What we’ve seen them do → អ្វីដែលយើងបានឃើញគាត់ធ្វើ
- Leaders only — the most accurate guide to fit. They don’t see this. → សម្រាប់តែថ្នាក់ដឹកនាំ — ជាមគ្គុទេសក៍ត្រឹមត្រូវបំផុតពីភាពសមស្រប។ គាត់មិនឃើញរឿងនេះទេ។
- Proven → បានបង្ហាញឲ្យឃើញ
- Growing → កំពុងលូតលាស់
- Choose a role… → ជ្រើសរើសតួនាទី…
- Choose a role first. → សូមជ្រើសរើសតួនាទីជាមុនសិន។

## 190. Today's reading in the verse of the day (teams/37-bible.js, Dec 2026)
Under the verse in its pop-up: today's passages of each reading plan, each with a box to tick.

| English | Draft Khmer | Note |
|---|---|---|
| Today’s reading | ការអានថ្ងៃនេះ | heading over the boxes |
| Start reading the Bible in a year | ចាប់ផ្តើមអានព្រះគម្ពីរក្នុងមួយឆ្នាំ | button, when on no plan |

## 191. Admin → Add people (05-admin-hr.js, Dec 2026)

An admin types new people's names and Gmails; the numbered lines are the message sent to the new person (they keep “Continue with Google” in English because that is what the button says).

- Hi {name}! You’re now in the YWAM GP app. → សួស្ដី {name}! ឥឡូវនេះ អ្នកមាននៅក្នុងកម្មវិធី YWAM GP ហើយ។
- 1. Open {link} on your phone. → ១. បើក {link} នៅលើទូរស័ព្ទរបស់អ្នក។
- 2. Tap “Continue with Google” and choose {email}. → ២. ចុច «Continue with Google» ហើយជ្រើសរើស {email}។
- 3. Answer a few short questions — and add it to your Home Screen. → ៣. ឆ្លើយសំណួរខ្លីៗមួយចំនួន — ហើយបន្ថែមវាទៅអេក្រង់ដើមរបស់អ្នក។
- Open this link on your phone to sign in (it works once, for 3 days): {link} → បើកតំណនេះនៅលើទូរស័ព្ទរបស់អ្នក ដើម្បីចូល (ប្រើបានតែម្ដង ក្នុងរយៈពេល ៣ ថ្ងៃ)៖ {link}
- Type each person’s name and the Gmail they will sign in with. They are in straight away — no approval, no PIN. Then send them the message that comes up: they open the app and tap Continue with Google. → វាយឈ្មោះរបស់មនុស្សម្នាក់ៗ និង Gmail ដែលពួកគេនឹងប្រើដើម្បីចូល។ ពួកគេចូលបានភ្លាមៗ — គ្មានការអនុម័ត គ្មាន PIN។ បន្ទាប់មក ផ្ញើសារដែលបង្ហាញឡើងទៅពួកគេ៖ ពួកគេបើកកម្មវិធី ហើយចុច Continue with Google។
- The campus, department and ministry are for everyone you add here now. → សាខា ផ្នែក និងក្រុមបម្រើ គឺសម្រាប់មនុស្សទាំងអស់ដែលអ្នកបន្ថែមនៅទីនេះលើកនេះ។
- One person a line — their name, then their Gmail → មនុស្សម្នាក់មួយបន្ទាត់ — ឈ្មោះ បន្ទាប់មក Gmail របស់ពួកគេ
- Put them in the list → ដាក់ពួកគេក្នុងបញ្ជី
- their Gmail → Gmail របស់ពួកគេ
- Another person → មនុស្សម្នាក់ទៀត
- Adding… → កំពុងបន្ថែម…
- Add {n} people → បន្ថែមមនុស្ស {n} នាក់
- Rather they fill it in themselves? → ចង់ឲ្យពួកគេបំពេញដោយខ្លួនឯងវិញឬ?
- Send an invite link instead → ផ្ញើតំណអញ្ជើញជំនួសវិញ
- Added — now send them this → បានបន្ថែមហើយ — ឥឡូវផ្ញើសារនេះទៅពួកគេ
- {n} added — now send each one this → បានបន្ថែម {n} នាក់ — ឥឡូវផ្ញើសារនេះទៅម្នាក់ៗ
- Copy the message → ចម្លងសារ
- No Gmail? Make a sign-in link instead → គ្មាន Gmail? បង្កើតតំណចូលជំនួសវិញ
- Copy all the messages → ចម្លងសារទាំងអស់
- Not added → មិនបានបន្ថែម
- {email} is already on {who}’s profile → {email} មាននៅលើប្រវត្តិរូបរបស់ {who} រួចហើយ
- “{email}” is not an email → «{email}» មិនមែនជាអ៊ីមែលទេ
- No name → គ្មានឈ្មោះ
- The same email twice → អ៊ីមែលដដែលពីរដង
- Nothing to add — one person a line, a name then a Gmail. → គ្មានអ្វីត្រូវបន្ថែមទេ — មនុស្សម្នាក់មួយបន្ទាត់ ឈ្មោះ បន្ទាប់មក Gmail។
- {n} people in the list — check them, then Add → មានមនុស្ស {n} នាក់ក្នុងបញ្ជី — ពិនិត្យមើល បន្ទាប់មកចុចបន្ថែម
- Could not add them → មិនអាចបន្ថែមពួកគេបានទេ
- Type their name and Gmail — they’re in → វាយឈ្មោះ និង Gmail — ពួកគេចូលបានហើយ

## 192. The sign-up's four parts, the access code, Getting set up and the tour (22-setup.js, 42-tour.js, Dec 2026)

A new person's first minutes in the app: one question a screen in four parts, the waiting page's access code, the “Getting set up” page, then a tour that lights up one thing at a time with a bubble (short — about two lines on a phone). The names in the tour (My Ministry, Team, Health, Profile, Today, Our tools, Scorecard) are the bottom bar's and the tabs' own words.

- Where you serve → កន្លែងដែលអ្នកបម្រើ
- Question {n} of {total} → សំណួរទី {n} ក្នុងចំណោម {total}
- What’s your full name? → តើអ្នកឈ្មោះពេញអ្វី?
- As the team will see it — first name and last name. → ដូចដែលក្រុមនឹងឃើញ — នាមខ្លួន និងនាមត្រកូល។
- When is your birthday? → តើថ្ងៃកំណើតរបស់អ្នកនៅពេលណា?
- So the team can celebrate you. Only you and the admins see it. → ដើម្បីឲ្យក្រុមអាចអបអរអ្នក។ មានតែអ្នក និងអ្នកគ្រប់គ្រងទេដែលឃើញវា។
- You can leave it empty and add it later. → អ្នកអាចទុកវាទទេ ហើយបន្ថែមនៅពេលក្រោយ។
- Type your name → វាយឈ្មោះរបស់អ្នក
- Birthday → ថ្ងៃកំណើត
- Have an access code? → មានលេខកូដចូលទេ?
- If someone on staff gave you the code, type it here and the app opens now. If not, there’s nothing to do — an admin will say yes soon. → ប្រសិនបើបុគ្គលិកម្នាក់បានឲ្យលេខកូដដល់អ្នក សូមវាយវានៅទីនេះ ហើយកម្មវិធីនឹងបើកភ្លាម។ បើមិនមានទេ មិនចាំបាច់ធ្វើអ្វីទេ — អ្នកគ្រប់គ្រងនឹងយល់ព្រមឆាប់ៗ។
- Access code → លេខកូដចូល
- Type the code first → សូមវាយលេខកូដជាមុនសិន
- You’re in! Welcome to the YWAM GP app. → អ្នកចូលបានហើយ! សូមស្វាគមន៍មកកាន់កម្មវិធី YWAM GP។
- Access codes are switched off right now — wait for an admin. → លេខកូដចូលត្រូវបានបិទឥឡូវនេះ — សូមរង់ចាំអ្នកគ្រប់គ្រង។
- That code isn’t right. Check it with whoever gave it to you. → លេខកូដនោះមិនត្រឹមត្រូវទេ។ សូមពិនិត្យជាមួយអ្នកដែលបានឲ្យវាដល់អ្នក។
- You’re in, {name}! → អ្នកចូលបានហើយ {name}!
- Welcome to the YWAM GP app. A few things to get you started: → សូមស្វាគមន៍មកកាន់កម្មវិធី YWAM GP។ រឿងមួយចំនួនដើម្បីចាប់ផ្ដើម៖
- Done — the team can see your face. → រួចរាល់ — ក្រុមអាចឃើញមុខអ្នកហើយ។
- Sign your papers → ចុះហត្ថលេខាលើឯកសាររបស់អ្នក
- {n} of {m} signed — the Child Protection Agreement and the rest → បានចុះហត្ថលេខា {n} ក្នុងចំណោម {m} — កិច្ចព្រមព្រៀងការពារកុមារ និងឯកសារផ្សេងទៀត
- Signed with HR. → បានចុះហត្ថលេខាជាមួយផ្នែកធនធានមនុស្សហើយ។
- HR fills it out with you, in person — tell them you’re new. → ផ្នែកធនធានមនុស្សបំពេញវាជាមួយអ្នកដោយផ្ទាល់ — សូមប្រាប់ពួកគេថាអ្នកជាមនុស្សថ្មី។
- Take the tour → ចូលរួមការណែនាំ
- Two minutes. Tap along — it shows you where everything is and how it works. → ពីរនាទី។ ចុចតាម — វាបង្ហាញអ្នកថាអ្វីៗនៅទីណា និងដំណើរការយ៉ាងដូចម្ដេច។
- Show me around → បង្ហាញខ្ញុំជុំវិញ
- Skip the tour → រំលងការណែនាំ
- You can take the tour any time — Profile & settings → Show me around. → អ្នកអាចចូលរួមការណែនាំនៅពេលណាក៏បាន — ប្រវត្តិរូប និងការកំណត់ → បង្ហាញខ្ញុំជុំវិញ។
- Welcome to My Home → សូមស្វាគមន៍មកកាន់ទំព័រដើមរបស់ខ្ញុំ
- This is your home page. Here is a quick look around — tap Next, or Skip the tour any time. → នេះជាទំព័រដើមរបស់អ្នក។ នេះជាការមើលជុំវិញយ៉ាងខ្លី — ចុច បន្ទាប់ ឬរំលងការណែនាំនៅពេលណាក៏បាន។
- Your week at a glance → សប្ដាហ៍របស់អ្នកក្នុងមួយភ្លែត
- Your goals, habits, health check-in and tasks, all on this card. Hold anything on it to move things around. → គោលដៅ ទម្លាប់ ការពិនិត្យសុខភាព និងកិច្ចការរបស់អ្នក ទាំងអស់នៅលើកាតនេះ។ ចុចសង្កត់អ្វីមួយនៅលើវា ដើម្បីរៀបចំទីតាំងឡើងវិញ។
- Your tools, one tap away. The ✎ in the corner adds more from the menu. → ឧបករណ៍របស់អ្នក ចុចតែម្ដងគឺដល់។ ✎ នៅជ្រុងបន្ថែមឧបករណ៍ទៀតពីម៉ឺនុយ។
- Three goals a week → គោលដៅបីក្នុងមួយសប្ដាហ៍
- Write up to three goals for your week, and slide each one along as you go. → សរសេរគោលដៅរហូតដល់បីសម្រាប់សប្ដាហ៍របស់អ្នក ហើយរំកិលនីមួយៗទៅមុខ ពេលអ្នកធ្វើបាន។
- The bell → កណ្ដឹង
- Anything waiting for you — a 1-on-1, numbers due, a request — shows up here. → អ្វីដែលកំពុងរង់ចាំអ្នក — ការជួបមួយទល់មួយ លេខដែលត្រូវបញ្ចូល សំណើ — បង្ហាញនៅទីនេះ។
- Find any page, person, ministry or book. → ស្វែងរកទំព័រ មនុស្ស ក្រុមបម្រើ ឬសៀវភៅណាមួយ។
- The menu → ម៉ឺនុយ
- Everything else lives here: the Library, Prayer, Leave, the Calendar and GP Tasks, and more. → អ្វីៗផ្សេងទៀតនៅទីនេះ៖ បណ្ណាល័យ ការអធិស្ឋាន ការឈប់សម្រាក ប្រតិទិន និងកិច្ចការ GP និងច្រើនទៀត។
- Try it: tap My Ministry → សាកល្បង៖ ចុច ការបម្រើរបស់ខ្ញុំ
- Your ministry’s page. Tap it to open it. → ទំព័រក្រុមបម្រើរបស់អ្នក។ ចុចវាដើម្បីបើក។
- Your ministry → ក្រុមបម្រើរបស់អ្នក
- Tap its name to see who leads it. Switch ▾ opens another of your ministries. → ចុចឈ្មោះវា ដើម្បីមើលថាអ្នកណាដឹកនាំ។ ប្ដូរ ▾ បើកក្រុមបម្រើផ្សេងទៀតរបស់អ្នក។
- Its tabs → ផ្ទាំងរបស់វា
- Today is for each day’s numbers — tap a tile to count one. Our tools has what your ministry uses, and the Scorecard shows how the week is going. → ថ្ងៃនេះ សម្រាប់លេខប្រចាំថ្ងៃ — ចុចប្រអប់មួយដើម្បីរាប់មួយ។ ឧបករណ៍របស់យើង មានអ្វីដែលក្រុមបម្រើរបស់អ្នកប្រើ ហើយតារាងពិន្ទុបង្ហាញថាសប្ដាហ៍នេះទៅយ៉ាងណា។
- Next: tap Team → បន្ទាប់៖ ចុច ក្រុម
- Everyone on your campus. → មនុស្សគ្រប់គ្នានៅសាខារបស់អ្នក។
- Your team → ក្រុមរបស់អ្នក
- The Directory lists everyone — tap someone to see their page. Structure shows who leads what, and This week has the week’s points. → បញ្ជីឈ្មោះ បង្ហាញមនុស្សគ្រប់គ្នា — ចុចលើនរណាម្នាក់ ដើម្បីមើលទំព័ររបស់ពួកគេ។ រចនាសម្ព័ន្ធ បង្ហាញថាអ្នកណាដឹកនាំអ្វី ហើយ សប្ដាហ៍នេះ មានពិន្ទុប្រចាំសប្ដាហ៍។
- Next: tap Health → បន្ទាប់៖ ចុច សុខភាព
- Your weekly check-in. → ការពិនិត្យប្រចាំសប្ដាហ៍របស់អ្នក។
- Your weekly check-in → ការពិនិត្យប្រចាំសប្ដាហ៍របស់អ្នក
- Eleven short questions once a week — at Tuesday’s staff meeting. Your answers are private: only your mentor sees them with your name, and everyone else only the base’s average. → សំណួរខ្លីៗដប់មួយ ម្ដងក្នុងមួយសប្ដាហ៍ — នៅក្នុងការប្រជុំបុគ្គលិកថ្ងៃអង្គារ។ ចម្លើយរបស់អ្នកជាឯកជន៖ មានតែអ្នកណែនាំរបស់អ្នកទេដែលឃើញវាជាមួយឈ្មោះរបស់អ្នក ហើយអ្នកផ្សេងទៀតឃើញតែមធ្យមភាគរបស់មូលដ្ឋានប៉ុណ្ណោះ។
- Last one: tap Profile → ចុងក្រោយ៖ ចុច ប្រវត្តិរូប
- Your photo, your papers and your settings. → រូបថត ឯកសារ និងការកំណត់របស់អ្នក។
- Your contract and the papers every staff member signs. → កិច្ចសន្យារបស់អ្នក និងឯកសារដែលបុគ្គលិកគ្រប់រូបចុះហត្ថលេខា។
- That’s the tour! → នោះហើយជាការណែនាំ!
- You can take it again from here any time. Welcome to YWAM GP! → អ្នកអាចចូលរួមម្ដងទៀតពីទីនេះនៅពេលណាក៏បាន។ សូមស្វាគមន៍មកកាន់ YWAM GP!
- Tap it → ចុចវា
- A quick hands-on tour of the app → ការណែនាំខ្លីៗ ដោយដៃផ្ទាល់ អំពីកម្មវិធី

Admin → Add people's card for the access code:

- Off → បិទ
- Change it → ប្ដូរវា
- Access code for new sign-ups → លេខកូដចូលសម្រាប់អ្នកចុះឈ្មោះថ្មី
- Someone who signs up themselves waits for an admin’s yes — or types this code and is in at once. Give it only to people you would say yes to. It is kept hidden: type a new one to change it. → អ្នកដែលចុះឈ្មោះដោយខ្លួនឯង រង់ចាំការយល់ព្រមពីអ្នកគ្រប់គ្រង — ឬវាយលេខកូដនេះ ហើយចូលបានភ្លាម។ ឲ្យវាតែដល់អ្នកដែលអ្នកនឹងយល់ព្រមប៉ុណ្ណោះ។ វាត្រូវបានលាក់ទុក៖ វាយលេខកូដថ្មី ដើម្បីប្ដូរវា។
- Set by {name} · used {n} times → កំណត់ដោយ {name} · ប្រើ {n} ដង
- A new code → លេខកូដថ្មី
- Choose a code → ជ្រើសរើសលេខកូដ
- Turn it on → បើកវា
- Turn the code off → បិទលេខកូដ
- A code is 4 to 40 letters or numbers. → លេខកូដមាន ៤ ដល់ ៤០ អក្សរ ឬលេខ។
- Saved — new sign-ups can use it now. → បានរក្សាទុក — អ្នកចុះឈ្មោះថ្មីអាចប្រើវាបានឥឡូវនេះ។
- Turn the access code off? New sign-ups will wait for an admin again. → បិទលេខកូដចូលមែនទេ? អ្នកចុះឈ្មោះថ្មីនឹងរង់ចាំអ្នកគ្រប់គ្រងម្ដងទៀត។
- The access code is off. → លេខកូដចូលត្រូវបានបិទហើយ។

## 193. A short-term team in the GP app (43-teamapp.js, portal.html, Dec 2026)

What a visiting team's members see: the page their team leader's link opens, the team's own five tabs and the Teams Database / portal card that makes the link. Most of the people reading these are visitors from abroad — clear, simple Khmer matters most for the Khmer-speaking teams.

- This link doesn’t work → តំណនេះមិនដំណើរការទេ
- Go to the sign-in page → ទៅទំព័រចូល
- Join {team} in the YWAM GP app → ចូលរួមជាមួយ {team} នៅក្នុងកម្មវិធី YWAM GP
- Your team’s numbers, your outreach schedule, the chores and meals while you are here, and everything you need to know — on your phone. → លេខរបស់ក្រុមអ្នក កាលវិភាគផ្សព្វផ្សាយ ការងារផ្ទះ និងអាហារពេលអ្នកនៅទីនេះ និងអ្វីៗដែលអ្នកត្រូវដឹង — នៅលើទូរស័ព្ទរបស់អ្នក។
- Already joined → បានចូលរួមរួចហើយ
- Not on the list? Ask your team leader to add you to the team in the portal. → មិនមាននៅក្នុងបញ្ជីទេ? សូមសុំអ្នកដឹកនាំក្រុមរបស់អ្នកឲ្យបន្ថែមអ្នកទៅក្រុមនៅក្នុងវិបផតថល។
- Signing in with Google isn’t set up on this site yet — ask the team at the base. → ការចូលដោយ Google មិនទាន់បានរៀបចំនៅលើគេហទំព័រនេះនៅឡើយទេ — សូមសួរក្រុមនៅមូលដ្ឋាន។
- Signing you in… → កំពុងចូល…
- This team’s application is closed. → ពាក្យសុំរបស់ក្រុមនេះត្រូវបានបិទហើយ។
- Log out of the team app on this phone? → ចាកចេញពីកម្មវិធីក្រុមនៅលើទូរស័ព្ទនេះមែនទេ?
- Day {n} of {m} → ថ្ងៃទី {n} ក្នុងចំណោម {m}
- Your outreach schedule will be here once it’s made. → កាលវិភាគផ្សព្វផ្សាយរបស់អ្នកនឹងមាននៅទីនេះ នៅពេលវាត្រូវបានធ្វើរួច។
- Our numbers → លេខរបស់យើង
- They open once your team has arrived. → វាបើក នៅពេលក្រុមរបស់អ្នកមកដល់។
- {n} weeks to fill in → មាន {n} សប្ដាហ៍ត្រូវបំពេញ
- All in — thank you! → បញ្ចូលរួចទាំងអស់ — សូមអរគុណ!
- Your first week opens the day you arrive. → សប្ដាហ៍ទីមួយរបស់អ្នកបើកនៅថ្ងៃដែលអ្នកមកដល់។
- Chores & meals → ការងារផ្ទះ និងអាហារ
- This week’s cooking and morning chores show here while you are with us. → ការចម្អិនអាហារ និងការងារពេលព្រឹកសប្ដាហ៍នេះ បង្ហាញនៅទីនេះ ពេលអ្នកនៅជាមួយយើង។
- This week’s cooking and morning chores — your names are marked. → ការចម្អិនអាហារ និងការងារពេលព្រឹកសប្ដាហ៍នេះ — ឈ្មោះរបស់អ្នកត្រូវបានគូសចំណាំ។
- Getting around, emergency numbers, the apps to download and the Outreach Leader’s Guide. → ការធ្វើដំណើរ លេខទូរស័ព្ទបន្ទាន់ កម្មវិធីដែលត្រូវទាញយក និងសៀវភៅណែនាំសម្រាប់អ្នកដឹកនាំក្រុមផ្សព្វផ្សាយ។
- The cooking schedule and the morning chores show here from the week you arrive. → កាលវិភាគចម្អិនអាហារ និងការងារពេលព្រឹក បង្ហាញនៅទីនេះ ចាប់ពីសប្ដាហ៍ដែលអ្នកមកដល់។
- What God did through your team this week — the Outreach Teams staff see it too. Fill in each week once it is over. → អ្វីដែលព្រះបានធ្វើតាមរយៈក្រុមរបស់អ្នកសប្ដាហ៍នេះ — បុគ្គលិកក្រុមផ្សព្វផ្សាយក៏ឃើញវាដែរ។ សូមបំពេញសប្ដាហ៍នីមួយៗ នៅពេលវាចប់។
- Your numbers open once the base has marked your team as arrived. → លេខរបស់អ្នកបើក នៅពេលមូលដ្ឋានបានកត់ថាក្រុមរបស់អ្នកមកដល់ហើយ។
- Your dates aren’t set yet. → កាលបរិច្ឆេទរបស់អ្នកមិនទាន់បានកំណត់នៅឡើយទេ។
- Last saved by {name} → រក្សាទុកចុងក្រោយដោយ {name}
- Your outreach schedule isn’t ready yet. The Outreach Teams staff make it with you — it shows here as soon as it’s published. → កាលវិភាគផ្សព្វផ្សាយរបស់អ្នកមិនទាន់រួចរាល់ទេ។ បុគ្គលិកក្រុមផ្សព្វផ្សាយធ្វើវាជាមួយអ្នក — វាបង្ហាញនៅទីនេះភ្លាមៗ នៅពេលវាត្រូវបានផ្សព្វផ្សាយ។
- Team app link → តំណកម្មវិធីក្រុម
- Everyone on the team opens it, taps their name and signs in with Google — then they have the team’s view of the app. → មនុស្សគ្រប់គ្នាក្នុងក្រុមបើកវា ចុចឈ្មោះរបស់ខ្លួន ហើយចូលដោយ Google — បន្ទាប់មកពួកគេមានទិដ្ឋភាពក្រុមនៃកម្មវិធី។
- Make a new link (the old one stops working) → បង្កើតតំណថ្មី (តំណចាស់ឈប់ដំណើរការ)
- Make a new link — the one already sent stops working → បង្កើតតំណថ្មី — តំណដែលបានផ្ញើរួចឈប់ដំណើរការ
- Make the link → បង្កើតតំណ
- {n} of {m} have joined → {n} ក្នុងចំណោម {m} នាក់បានចូលរួម
- Make a new link? The one already sent stops working. → បង្កើតតំណថ្មីមែនទេ? តំណដែលបានផ្ញើរួចនឹងឈប់ដំណើរការ។
- Our team in the YWAM GP app → ក្រុមរបស់យើងនៅក្នុងកម្មវិធី YWAM GP
- Open this, tap your name and sign in with Google: → បើកតំណនេះ ចុចឈ្មោះរបស់អ្នក ហើយចូលដោយ Google៖
- Their numbers, week by week ({n}) → លេខរបស់ពួកគេ មួយសប្ដាហ៍ម្ដងៗ ({n})
- The team in the YWAM GP app → ក្រុមនៅក្នុងកម្មវិធី YWAM GP
- Your team in the YWAM GP app → ក្រុមរបស់អ្នកនៅក្នុងកម្មវិធី YWAM GP
- One link for everyone on the team: each person opens it, taps their name and signs in with Google. Then they have the team’s numbers, the outreach schedule, the chores and meals while you are here, and the resources — on their phone. → តំណតែមួយសម្រាប់មនុស្សគ្រប់គ្នាក្នុងក្រុម៖ ម្នាក់ៗបើកវា ចុចឈ្មោះរបស់ខ្លួន ហើយចូលដោយ Google។ បន្ទាប់មកពួកគេមានលេខរបស់ក្រុម កាលវិភាគផ្សព្វផ្សាយ ការងារផ្ទះ និងអាហារពេលអ្នកនៅទីនេះ និងធនធាន — នៅលើទូរស័ព្ទរបស់ពួកគេ។
- Show the link → បង្ហាញតំណ
- Open the team app myself → បើកកម្មវិធីក្រុមដោយខ្លួនឯង
- This application is closed. → ពាក្យសុំនេះត្រូវបានបិទហើយ។
- Team member → សមាជិកក្រុម
- Member → សមាជិក
- This link has been replaced or doesn’t work any more — ask your team leader for the new one. → តំណនេះត្រូវបានជំនួស ឬលែងដំណើរការហើយ — សូមសុំតំណថ្មីពីអ្នកដឹកនាំក្រុមរបស់អ្នក។
- That Google account belongs to someone on staff — open the YWAM GP app and sign in as staff instead. → គណនី Google នោះជារបស់បុគ្គលិកម្នាក់ — សូមបើកកម្មវិធី YWAM GP ហើយចូលជាបុគ្គលិកវិញ។
- Someone already joined with that name. If it’s you, use the same Google account as before — or ask your team leader. → មាននរណាម្នាក់បានចូលរួមដោយប្រើឈ្មោះនោះរួចហើយ។ បើជាអ្នក សូមប្រើគណនី Google ដដែលដូចពីមុន — ឬសួរអ្នកដឹកនាំក្រុមរបស់អ្នក។
- That Google account already has a portal account of its own — choose another Google account. → គណនី Google នោះមានគណនីវិបផតថលផ្ទាល់ខ្លួនរួចហើយ — សូមជ្រើសរើសគណនី Google ផ្សេង។
- That Google account is already on another team — choose another Google account. → គណនី Google នោះស្ថិតនៅក្នុងក្រុមមួយផ្សេងរួចហើយ — សូមជ្រើសរើសគណនី Google ផ្សេង។
- Pick your name first. → សូមជ្រើសរើសឈ្មោះរបស់អ្នកជាមុនសិន។

## 194. A school as a group, with one link into the app (portal.html, 43-teamapp.js, Dec 2026)

On the portal's school tabs (DTS, DBS, BCS, SMS) for staff, and the page a school's link opens for its students.

- Your weekly goals and habits, your mentor, the weekly cooking and chores, and the Library — on your phone. → គោលដៅ និងទម្លាប់ប្រចាំសប្ដាហ៍ អ្នកណែនាំរបស់អ្នក ការចម្អិនអាហារ និងការងារផ្ទះប្រចាំសប្ដាហ៍ និងបណ្ណាល័យ — នៅលើទូរស័ព្ទរបស់អ្នក។
- Not on the list? The app opens once you are accepted — ask the school’s staff. → មិនមាននៅក្នុងបញ្ជីទេ? កម្មវិធីបើក នៅពេលអ្នកត្រូវបានទទួលយក — សូមសួរបុគ្គលិករបស់សាលា។
- Schools as groups → សាលាជាក្រុម
- Each school with its current applicants, and one link into the YWAM GP app: accepted students open it, tap their name and sign in with Google. → សាលានីមួយៗជាមួយអ្នកដាក់ពាក្យបច្ចុប្បន្ន និងតំណមួយចូលកម្មវិធី YWAM GP៖ សិស្សដែលត្រូវបានទទួលយកបើកវា ចុចឈ្មោះរបស់ខ្លួន ហើយចូលដោយ Google។
- Show the groups → បង្ហាញក្រុម
- No DTS schools yet — add one in GPDTS → Database on My Ministry. → មិនទាន់មានសាលា DTS នៅឡើយទេ — សូមបន្ថែមមួយនៅក្នុង GPDTS → មូលដ្ឋានទិន្នន័យ នៅលើទំព័រការបម្រើរបស់ខ្ញុំ។
- No current applicants yet. → មិនទាន់មានអ្នកដាក់ពាក្យនៅឡើយទេ។
- {n} applicants · {a} accepted · {j} in the app → អ្នកដាក់ពាក្យ {n} នាក់ · ទទួលយក {a} នាក់ · {j} នាក់នៅក្នុងកម្មវិធី
- In the app → នៅក្នុងកម្មវិធី
- Make the school’s app link → បង្កើតតំណកម្មវិធីរបស់សាលា
- Our school in the YWAM GP app → សាលារបស់យើងនៅក្នុងកម្មវិធី YWAM GP
- That isn’t the Google account on your application — choose the one you applied with. → នោះមិនមែនជាគណនី Google នៅលើពាក្យសុំរបស់អ្នកទេ — សូមជ្រើសរើសគណនីដែលអ្នកបានប្រើដាក់ពាក្យ។
- The app opens once you are accepted. → កម្មវិធីបើក នៅពេលអ្នកត្រូវបានទទួលយក។

## 195. Admin → User view (43-teamapp.js, Dec 2026)

An admin sees the app as each kind of person would, on the made-up preview campus. The names are made up.

- User view → មើលជាអ្នកប្រើ
- See the app as a student, a team, a guest, staff or a leader → មើលកម្មវិធីដូចជាសិស្ស ក្រុម ភ្ញៀវ បុគ្គលិក ឬអ្នកដឹកនាំ
- See the app as each kind of person sees it. It opens on a made-up campus — made-up people and numbers — so nobody’s private things are opened, and nothing you change is kept. → មើលកម្មវិធីដូចដែលមនុស្សប្រភេទនីមួយៗមើលឃើញ។ វាបើកនៅលើសាខាសម្មតិ — មនុស្ស និងលេខសម្មតិ — ដូច្នេះគ្មានរឿងឯកជនរបស់អ្នកណាត្រូវបានបើកទេ ហើយអ្វីដែលអ្នកផ្លាស់ប្ដូរមិនត្រូវបានរក្សាទុកទេ។
- You’re seeing the app as {who} — made-up people and numbers. Nothing you change is kept. → អ្នកកំពុងមើលកម្មវិធីជា {who} — មនុស្ស និងលេខសម្មតិ។ អ្វីដែលអ្នកផ្លាស់ប្ដូរមិនត្រូវបានរក្សាទុកទេ។
- Someone looking around before they have a profile → អ្នកដែលមើលជុំវិញ មុនពេលមានប្រវត្តិរូប
- Dara — on staff at the Cafe → ដារ៉ា — បុគ្គលិកនៅហាងកាហ្វេ
- Ministry leader → អ្នកដឹកនាំក្រុមបម្រើ
- Sophea — leads the Cafe → សុភា — ដឹកនាំហាងកាហ្វេ
- Campus leadership → ថ្នាក់ដឹកនាំសាខា
- Vuthy — National Campus Director → វុទ្ធី — នាយកសាខាថ្នាក់ជាតិ
- A DTS student, once accepted → សិស្ស DTS ម្នាក់ នៅពេលត្រូវបានទទួលយក
- Someone on a short-term outreach team → អ្នកនៅក្នុងក្រុមផ្សព្វផ្សាយរយៈពេលខ្លី
- This is your own view → នេះជាទិដ្ឋភាពផ្ទាល់ខ្លួនរបស់អ្នក
- Sam Sample → សំ គំរូ
- Sample Church Team → ក្រុមព្រះវិហារគំរូ
- Lee Leader → លី អ្នកដឹកនាំ
- Kim Member → គីម សមាជិក
- Old Base → មូលដ្ឋានចាស់

## 196. The outreach week, like Google Calendar (36-outreach.js, Dec 2026)

Outreach Teams' schedule for a team, drawn as a week with the hours down the side.

- Tap an empty time to add a visit. Hold a visit and drag it to move it. → ចុចលើពេលទំនេរ ដើម្បីបន្ថែមការទៅលេង។ ចុចសង្កត់ការទៅលេងមួយ ហើយអូសវា ដើម្បីផ្លាស់ទី។
- Drop it on one of the team’s days. → ដាក់វានៅលើថ្ងៃណាមួយរបស់ក្រុម។
- Moved to {day}, {time} → បានផ្លាស់ទៅ {day} ម៉ោង {time}

## 197. Our socials with QR codes, and Learn Khmer in a team's view (socials.js, 43-teamapp.js, portal.html, Dec 2026)

A team's Resources and the portal's Resources show our socials and Telegram, each with a QR code; Learn Khmer opens inside a team's view.

- Flashcards, quick games and how a sentence works — a few words a day goes a long way with the people you meet. → ប័ណ្ណពាក្យ ល្បែងខ្លីៗ និងរបៀបដែលប្រយោគដំណើរការ — ពាក្យពីរបីម៉ាត់ក្នុងមួយថ្ងៃ ជួយបានច្រើនជាមួយមនុស្សដែលអ្នកជួប។
- Stay connected → រក្សាទំនាក់ទំនង
- Our socials and Telegram, each with a QR code to show the people you meet. → បណ្ដាញសង្គម និង Telegram របស់យើង ដែលនីមួយៗមាន QR កូដ សម្រាប់បង្ហាញមនុស្សដែលអ្នកជួប។
- Show a QR code to the people you meet — they point their phone’s camera at it and it opens. Tap a code to make it big. → បង្ហាញ QR កូដទៅមនុស្សដែលអ្នកជួប — គេបែរកាមេរ៉ាទូរសព្ទទៅវា ហើយវាបើកឡើង។ ចុចលើកូដ ដើម្បីពង្រីកវា។
- Point your phone’s camera at the code. → បែរកាមេរ៉ាទូរសព្ទរបស់អ្នកទៅកូដនេះ។
- Show the QR code for {name} → បង្ហាញ QR កូដសម្រាប់ {name}
- Follow us — scan a code with your phone’s camera, or tap to open. → តាមដានយើង — ស្កេនកូដដោយកាមេរ៉ាទូរសព្ទរបស់អ្នក ឬចុចដើម្បីបើក។
- Social media or Telegram (with a QR code) → បណ្ដាញសង្គម ឬ Telegram (មាន QR កូដ)
- The page’s address (Facebook, Instagram, YouTube, TikTok, Telegram…) — hidden until it is filled in → អាសយដ្ឋានទំព័រ (Facebook, Instagram, YouTube, TikTok, Telegram…) — លាក់ទុករហូតដល់បំពេញ

## 198. A team's portal: its application, its links and the way into its GP app (portal.html, Dec 2026)

A team's portal has no tabs now; the two links to send the team sit together under the hero.

- Links to send the team → តំណសម្រាប់ផ្ញើទៅក្រុម
- Links to send your team → តំណសម្រាប់ផ្ញើទៅក្រុមរបស់អ្នក
- Two links for the team’s group chat: one into the YWAM GP app, one to sign the legal documents. Everyone opens them on their own phone. → តំណពីរសម្រាប់ក្រុមជជែករបស់ក្រុម៖ មួយចូលកម្មវិធី YWAM GP មួយទៀតសម្រាប់ចុះហត្ថលេខាលើឯកសារច្បាប់។ ម្នាក់ៗបើកវានៅលើទូរសព្ទផ្ទាល់ខ្លួន។
- Link to sign the legal documents → តំណសម្រាប់ចុះហត្ថលេខាលើឯកសារច្បាប់
- Each person opens it, picks their name and reads and signs every form on their phone — no account needed. → ម្នាក់ៗបើកវា ជ្រើសរើសឈ្មោះខ្លួន ហើយអាន និងចុះហត្ថលេខាលើទម្រង់នីមួយៗនៅលើទូរសព្ទ — មិនចាំបាច់មានគណនីទេ។
- Please each sign the YWAM Siem Reap documents here — pick your name and sign on your phone. → សូមម្នាក់ៗចុះហត្ថលេខាលើឯកសាររបស់ YWAM សៀមរាបនៅទីនេះ — ជ្រើសរើសឈ្មោះរបស់អ្នក ហើយចុះហត្ថលេខានៅលើទូរសព្ទ។
- Once you send in your application, your team’s GP app opens here: your numbers, the outreach schedule, chores and meals, Learn Khmer and the resources. → នៅពេលអ្នកផ្ញើពាក្យសុំរបស់អ្នក កម្មវិធី GP របស់ក្រុមអ្នកបើកនៅទីនេះ៖ លេខរបស់អ្នក កាលវិភាគផ្សព្វផ្សាយ ការងារផ្ទះ និងអាហារ រៀនភាសាខ្មែរ និងធនធាន។
- Open our team’s GP app → បើកកម្មវិធី GP របស់ក្រុមយើង
- Your numbers, the outreach schedule, chores and meals, Learn Khmer and the resources. Send your team the link below so each of them has it too. → លេខរបស់អ្នក កាលវិភាគផ្សព្វផ្សាយ ការងារផ្ទះ និងអាហារ រៀនភាសាខ្មែរ និងធនធាន។ ផ្ញើតំណខាងក្រោមទៅក្រុមរបស់អ្នក ដើម្បីឲ្យម្នាក់ៗមានវាផងដែរ។
- Enter them in the GP app → បញ្ចូលវានៅក្នុងកម្មវិធី GP

## 199. Outreach Teams: its own list of ministries, and Plan all teams (teams/36-outreach.js, Dec 2026)

The directory and the visit picker read Outreach Teams' own list (Base / Outside ministries); 🗓️ Plan all teams shows every team's visits in a week, ministry by ministry, with clashes and overbooking. The short legend words sit under a table and have little room.

- A ministry → កិច្ចការបម្រើមួយ
- Also there: → មាននៅទីនោះផងដែរ៖
- Another base ministry… → កិច្ចការបម្រើមួយទៀតនៅមូលដ្ឋាន…
- Another outside ministry… → កិច្ចការបម្រើមួយទៀតនៅខាងក្រៅ…
- Back on the list → បានដាក់ក្នុងបញ្ជីវិញ
- Base ministries → កិច្ចការបម្រើនៅមូលដ្ឋាន
- Book a team here: → កក់ក្រុមមួយនៅទីនេះ៖
- Booked on a day or at a time it doesn’t host teams. → បានកក់នៅថ្ងៃ ឬម៉ោងដែលវាមិនទទួលក្រុម។
- Clashes or overbooking on its days → មានការជាន់គ្នា ឬកក់លើសនៅថ្ងៃរបស់វា
- Each team → ក្រុមនីមួយៗ
- Every team’s visits in one week, ministry by ministry: who is where, what clashes or is over its places, and who is free. → ការទៅសួរសុខទុក្ខរបស់ក្រុមទាំងអស់ក្នុងមួយសប្តាហ៍ តាមកិច្ចការបម្រើនីមួយៗ៖ អ្នកណានៅឯណា អ្វីជាន់គ្នា ឬលើសកន្លែង និងអ្នកណាទំនេរ។
- Free and nobody booked: {n} → ទំនេរ ហើយគ្មាននរណាកក់៖ {n}
- Has room, another team is there: {n} → មានកន្លែង ក្រុមមួយទៀតនៅទីនោះ៖ {n}
- Hosts teams → ទទួលក្រុម
- Keep at least one ministry on the list. → ទុកកិច្ចការបម្រើយ៉ាងហោចណាស់មួយក្នុងបញ្ជី។
- Ministries on our base that teams can join. → កិច្ចការបម្រើនៅមូលដ្ឋានរបស់យើងដែលក្រុមអាចចូលរួមបាន។
- Ministries outside the base that teams serve with — LTN, Ponlork Hope School and others. → កិច្ចការបម្រើនៅខាងក្រៅមូលដ្ឋានដែលក្រុមបម្រើជាមួយ — LTN សាលាពន្លកក្តីសង្ឃឹម និងផ្សេងទៀត។
- More people than it has places at that time. → មនុស្សច្រើនជាងកន្លែងដែលវាមាននៅម៉ោងនោះ។
- More than one team at the same time — check with the ministry that it works. → មានក្រុមច្រើនជាងមួយនៅពេលតែមួយ — សូមពិនិត្យជាមួយកិច្ចការបម្រើថាវាអាចធ្វើបាន។
- No clashes or overbooking this week. → គ្មានការជាន់គ្នា ឬកក់លើសនៅសប្តាហ៍នេះទេ។
- No team is here that day. → គ្មានក្រុមណានៅទីនេះនៅថ្ងៃនោះទេ។
- No teams here this week. → គ្មានក្រុមនៅទីនេះសប្តាហ៍នេះទេ។
- Not then: {n} → មិនមែនពេលនោះទេ៖ {n}
- Nothing booked → មិនទាន់មានការកក់
- Nothing booked this week. → មិនមានការកក់សប្តាហ៍នេះទេ។
- Outside ministries → កិច្ចការបម្រើនៅខាងក្រៅ
- Plan all teams → រៀបចំក្រុមទាំងអស់
- Put it back → ដាក់វាវិញ
- Take it off the list → ដកវាចេញពីបញ្ជី
- Take {name} off the list? Visits already booked with it stay, and you can put it back. → ដក {name} ចេញពីបញ្ជី? ការទៅដែលបានកក់ជាមួយវារួចហើយនៅដដែល ហើយអ្នកអាចដាក់វាវិញបាន។
- Taken off the list → បានដកចេញពីបញ្ជី
- That ministry is already on the list. → កិច្ចការបម្រើនោះមាននៅក្នុងបញ្ជីរួចហើយ។
- The ministries teams serve with: on our base and outside it. Who leads each one, where it is, who to call and when it can host a team. For staff only — teams never see the contacts. → កិច្ចការបម្រើដែលក្រុមបម្រើជាមួយ៖ នៅមូលដ្ឋានរបស់យើង និងនៅខាងក្រៅ។ អ្នកណាដឹកនាំនីមួយៗ វានៅឯណា ត្រូវទូរសព្ទទៅអ្នកណា និងពេលណាវាអាចទទួលក្រុមបាន។ សម្រាប់បុគ្គលិកតែប៉ុណ្ណោះ — ក្រុមមិនដែលឃើញលេខទំនាក់ទំនងទេ។
- Type the ministry’s name first. → សូមវាយឈ្មោះកិច្ចការបម្រើជាមុនសិន។
- Who’s free? → អ្នកណាទំនេរ?
- closed or not that day → បិទ ឬមិនមែនថ្ងៃនោះ
- hosts teams that day → ទទួលក្រុមនៅថ្ងៃនោះ
- it doesn’t host teams then → វាមិនទទួលក្រុមនៅពេលនោះទេ
- more than one team at the same time → ក្រុមច្រើនជាងមួយនៅពេលតែមួយ
- no schedule yet → មិនទាន់មានកាលវិភាគ
- over its places or not hosting then → លើសកន្លែង ឬមិនទទួលនៅពេលនោះ
- two teams at once → ក្រុមពីរក្នុងពេលតែមួយ
- {name} is on the list → {name} មាននៅក្នុងបញ្ជីហើយ
- {n} people, room for {cap} → {n} នាក់ មានកន្លែងសម្រាប់ {cap}
- {n} things to look at this week → មាន {n} ចំណុចត្រូវពិនិត្យសប្តាហ៍នេះ
- Media → ប្រព័ន្ធផ្សព្វផ្សាយ
- Kitchen → ផ្ទះបាយ
- Ponlork Hope School → សាលាពន្លកក្តីសង្ឃឹម
- The ministries teams go to: who to call, where, when → កិច្ចការបម្រើដែលក្រុមទៅ៖ ទូរសព្ទទៅអ្នកណា នៅឯណា ពេលណា

## 200. Outreach: every week at the base on each team's schedule (teams/36-outreach.js, Dec 2026)

Meals, chores, base worship, intercession and Community Night, already on every team's schedule. The default names (Base worship…) are also what the teams see on their own schedule.

- Change these → ផ្លាស់ប្តូរទាំងនេះ
- Changes show on every team’s schedule, and on the portal of teams whose schedule is published. → ការផ្លាស់ប្តូរបង្ហាញនៅលើកាលវិភាគរបស់ក្រុមនីមួយៗ និងនៅលើវិបផតថលរបស់ក្រុមដែលកាលវិភាគរបស់ពួកគេត្រូវបានផ្សព្វផ្សាយ។
- Each time needs a name, a day, and an end after its start. → ពេលវេលានីមួយៗត្រូវការឈ្មោះ ថ្ងៃ និងម៉ោងបញ្ចប់ក្រោយម៉ោងចាប់ផ្តើម។
- Every week at the base → រៀងរាល់សប្តាហ៍នៅមូលដ្ឋាន
- Meals, chores, base worship and the rest — already on each team’s days, greyed, and on their portal and GP app once their schedule is published. → អាហារ ការងារផ្ទះ ការថ្វាយបង្គំនៅមូលដ្ឋាន និងផ្សេងៗទៀត — មាននៅលើថ្ងៃរបស់ក្រុមនីមួយៗរួចហើយ ជាពណ៌ប្រផេះ ហើយនៅលើវិបផតថល និងកម្មវិធី GP របស់ពួកគេ នៅពេលកាលវិភាគរបស់ពួកគេត្រូវបានផ្សព្វផ្សាយ។
- Mon–Fri → ច័ន្ទ–សុក្រ
- Nothing set yet. → មិនទាន់កំណត់អ្វីនៅឡើយទេ។
- That runs into the week at the base: → វាជាន់នឹងកម្មវិធីប្រចាំសប្តាហ៍នៅមូលដ្ឋាន៖
- {n} times, on every team’s schedule → {n} ពេល នៅលើកាលវិភាគរបស់ក្រុមនីមួយៗ
- Base worship → ការថ្វាយបង្គំនៅមូលដ្ឋាន
- Base intercession → ការអធិស្ឋានអង្វរនៅមូលដ្ឋាន
- Monday night worship → ការថ្វាយបង្គំយប់ថ្ងៃច័ន្ទ

## 201. Who is off base: Admin → Leave and SR Hospitality's Overview (Dec 2026)

Short headings and lines; the Hospitality team sees names, dates and the kind of leave only.

- Off base now → នៅក្រៅមូលដ្ឋានឥឡូវនេះ
- Everyone is on base. → គ្រប់គ្នានៅមូលដ្ឋាន។
- Nobody is booked to be away. → គ្មាននរណាម្នាក់គ្រោងនឹងចាកចេញទេ។
- Back on base {date} → ត្រឡប់មកមូលដ្ឋានវិញ {date}
- In {n} days → ក្នុងរយៈពេល {n} ថ្ងៃទៀត
- Staff away → បុគ្គលិកដែលមិននៅ
- No staff are away in the next two months. → គ្មានបុគ្គលិកណាចាកចេញក្នុងរយៈពេលពីរខែខាងមុខទេ។
- Back {date} → ត្រឡប់មកវិញ {date}

## 202. Which DTS: the applicant's pick, the portal's school tabs, and setup for someone added from their application (Dec 2026)

The picker heads the DTS application form; "No school yet" is a short tab; the long line welcomes someone whose application made them staff.

- Which DTS are you applying for? → តើអ្នកដាក់ពាក្យសម្រាប់ DTS មួយណា?
- Pick the school you want to join — this puts you with its students. → ជ្រើសរើសសាលាដែលអ្នកចង់ចូលរួម — វានឹងដាក់អ្នកជាមួយសិស្សរបស់សាលានោះ។
- Choose my school → ជ្រើសរើសសាលារបស់ខ្ញុំ
- No school yet → មិនទាន់មានសាលានៅឡើយ
- This school in the YWAM GP app → សាលានេះនៅក្នុងកម្មវិធី YWAM GP
- One link for its students: accepted students open it, tap their name and sign in with Google. → តំណមួយសម្រាប់សិស្សរបស់សាលា៖ សិស្សដែលបានទទួលយកបើកវា ចុចលើឈ្មោះរបស់ពួកគេ ហើយចូលដោយប្រើ Google។
- Show its app link → បង្ហាញតំណកម្មវិធីរបស់វា
- Your application is done and you’re on staff! We’ve filled in what your application already told us — check each answer, change anything, and add the rest. About a minute. → ពាក្យសុំរបស់អ្នកបានបញ្ចប់ ហើយអ្នកជាបុគ្គលិកហើយ! យើងបានបំពេញអ្វីដែលពាក្យសុំរបស់អ្នកបានប្រាប់រួចហើយ — សូមពិនិត្យចម្លើយនីមួយៗ កែប្រែអ្វីក៏បាន ហើយបន្ថែមអ្វីដែលនៅសល់។ ប្រហែលមួយនាទី។

## 203. Outreach: something of our own on a team's schedule, and a ministry's schools (teams/36-outreach.js, Dec 2026)

The five ready-made titles are saved in English for the teams; the Khmer is only what staff read on the chip.

- Start from one, then change the words as you like: → ចាប់ផ្តើមពីមួយ រួចកែពាក្យតាមចិត្ត៖
- e.g. Orientation → ឧ. ការណែនាំ
- Where (optional) → នៅឯណា (មិនចាំបាច់)
- e.g. The meeting room → ឧ. បន្ទប់ប្រជុំ
- Description → ការពិពណ៌នា
- What it is, and anything to bring → វាជាអ្វី និងអ្វីដែលត្រូវយកមក
- Give it a title. → សូមដាក់ចំណងជើង។
- Orientation → ការណែនាំ
- Base tour → ដើរមើលមូលដ្ឋាន
- Hospitality & kitchen orientation → ការណែនាំអំពីការស្នាក់នៅ និងផ្ទះបាយ
- Mission & vision → បេសកកម្ម និងចក្ខុវិស័យ
- Pay housing → បង់ថ្លៃស្នាក់នៅ
- Its schools or places → សាលា ឬទីកន្លែងរបស់វា
- Like LTN’s schools: each with where it is and the days and times it runs. A visit can then be booked at one of them. → ដូចជាសាលារបស់ LTN៖ នីមួយៗមានទីតាំង និងថ្ងៃ ម៉ោងដែលវាដំណើរការ។ បន្ទាប់មកអាចកក់ការទៅលេងនៅកន្លែងមួយក្នុងចំណោមនោះ។
- Name, e.g. LTN School 1 → ឈ្មោះ ឧ. សាលា LTN ទី១
- Add a day and time it runs → បន្ថែមថ្ងៃ និងម៉ោងដែលវាដំណើរការ
- Add a school or place → បន្ថែមសាលា ឬទីកន្លែង
- Each school or place needs a name. → សាលា ឬទីកន្លែងនីមួយៗត្រូវការឈ្មោះ។
- No times set → មិនទាន់កំណត់ម៉ោង

## 204. Jobs & your plan: Copy for my AI (teams/39-jobs.js, Dec 2026)

A card on My plan and on Job descriptions. The text copied for the AI is English (it asks the AI to answer in Khmer when the app is in Khmer). The last line is a privacy promise — worth checking first.

- Talk it through with AI → ពិភាក្សាជាមួយ AI
- Copy your test results and every job description, then paste them into ChatGPT, Claude or Gemini to talk through which jobs fit you best, why, and how you could grow. → ចម្លងលទ្ធផលតេស្តរបស់អ្នក និងការពិពណ៌នាការងារទាំងអស់ រួចបិទភ្ជាប់ទៅក្នុង ChatGPT, Claude ឬ Gemini ដើម្បីពិភាក្សាថា ការងារណាសមនឹងអ្នកជាងគេ ហេតុអ្វី និងរបៀបដែលអ្នកអាចរីកចម្រើន។
- Copy for my AI → ចម្លងសម្រាប់ AI របស់ខ្ញុំ
- Open {name} → បើក {name}
- This copies only your own results — paste it only where you are comfortable. The AI is a guide for your thinking; leadership decides placements. → វាចម្លងតែលទ្ធផលរបស់អ្នកផ្ទាល់ប៉ុណ្ណោះ — បិទភ្ជាប់វាតែនៅកន្លែងដែលអ្នកស្រួលចិត្ត។ AI គ្រាន់តែជួយណែនាំការគិតរបស់អ្នក ក្រុមដឹកនាំជាអ្នកសម្រេចការចាត់តាំង។

## 205. The year's plan: time off, a school or away from the base, any quarter (teams/39-jobs.js, Dec 2026)

Buttons above each quarter's choices, and the first group in the lists.

- Personal time off → ពេលឈប់សម្រាកផ្ទាល់ខ្លួន
- Away from the base (home assignment, outreach, travel) → នៅក្រៅមូលដ្ឋាន (ត្រឡប់ទៅស្រុកកំណើត ការផ្សព្វផ្សាយ ការធ្វើដំណើរ)
- Time off, a school or away from the base → ឈប់សម្រាក សាលា ឬនៅក្រៅមូលដ្ឋាន
- Where, when, and for how long? → នៅឯណា ពេលណា និងរយៈពេលប៉ុន្មាន?
- Away this quarter? Tap one — or pick a job below. → មិននៅមូលដ្ឋានក្នុងត្រីមាសនេះមែនទេ? ចុចមួយ — ឬជ្រើសការងារខាងក្រោម។
- Nearer the time, ask for the days off with a Leave Request. → នៅពេលជិតដល់ សូមស្នើសុំថ្ងៃឈប់ ដោយប្រើសំណើសុំច្បាប់។

## 206. Talk it through, written down by AI (teams/21-voice.js, Dec 2026)
GP Tasks' microphone records what is said; Gemini writes it down and tidies it (ums, repeats and corrections out) before Claude makes the tasks.

| English | Draft Khmer | Note |
|---|---|---|
| Recording — tap to stop | កំពុងថត — ចុចដើម្បីបញ្ឈប់ | the microphone button while recording, a clock beside it |
| Cleaning up your words… | កំពុងរៀបចំពាក្យរបស់អ្នក… | while the recording is written down |
| Your recording is sent to Google (Gemini) to be written down and tidied up, then deleted. | សំឡេងដែលអ្នកថតត្រូវបានផ្ញើទៅ Google (Gemini) ដើម្បីសរសេរចុះ និងរៀបចំឱ្យស្អាត បន្ទាប់មកត្រូវបានលុបចោល។ | privacy line — check first |
| Talk freely, in Khmer, English or both — the ums, repeats and corrections are cleaned up for you. | និយាយដោយសេរី ជាភាសាខ្មែរ អង់គ្លេស ឬទាំងពីរ — ពាក្យ «អឺ» ពាក្យនិយាយដដែលៗ និងការកែប្រែ នឹងត្រូវបានសម្អាតឱ្យអ្នក។ | hint under the box |
| This phone can’t record here. Tap the box, then the microphone on your keyboard, and talk. | ទូរស័ព្ទនេះមិនអាចថតសំឡេងនៅទីនេះបានទេ។ ចុចលើប្រអប់ បន្ទាប់មកចុចមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក ហើយនិយាយ។ | error |
| I couldn’t write that down — try again, or type it. | ខ្ញុំមិនអាចសរសេរវាចុះបានទេ — សូមព្យាយាមម្តងទៀត ឬវាយវា។ | error |
| That recording is too long — say it in two parts. | ការថតនេះវែងពេក — សូមនិយាយវាជាពីរផ្នែក។ | error |
| That’s enough recordings for today — type the rest, or use the microphone on your keyboard. | ការថតសម្រាប់ថ្ងៃនេះគ្រប់គ្រាន់ហើយ — សូមវាយផ្នែកដែលនៅសល់ ឬប្រើមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក។ | error |
| The key for writing down your words isn’t working — tell an admin. | កូនសោសម្រាប់សរសេរពាក្យរបស់អ្នកមិនដំណើរការទេ — សូមប្រាប់អ្នកគ្រប់គ្រង។ | error |
| It’s busy right now — try again in a moment. | ឥឡូវនេះរវល់ — សូមព្យាយាមម្តងទៀតបន្តិចទៀត។ | error |

## 207. A short-term team's GP app: Home like My Home (teams/43-teamapp.js, Dec 2026)

Short labels under the card's widgets and quick apps — about 10 characters of room.

- Our stay → ការស្នាក់នៅរបស់យើង
- Days to go → ថ្ងៃដែលនៅសល់
- Socials → បណ្តាញសង្គម
- Add the outreach to my calendar → បន្ថែមកាលវិភាគផ្សព្វផ្សាយទៅប្រតិទិនរបស់ខ្ញុំ
- See the whole schedule → មើលកាលវិភាគទាំងមូល
- Tap to enter your team’s numbers. → ចុចដើម្បីបញ្ចូលលេខរបស់ក្រុមអ្នក។

## 208. Admin → User view → What they can see (teams/43-teamapp.js, Dec 2026)

An admin ticks which parts of the short-term team app and the student app are open. The items are short labels beside a tick box.

- What they can see → អ្វីដែលពួកគេអាចមើលឃើញ
- Tick what short-term teams and students can open in their app. It changes for everyone of that kind at once. Staff see what their ministry and role allow. → គូសធីកអ្វីដែលក្រុមរយៈពេលខ្លី និងសិស្ស អាចបើកក្នុងកម្មវិធីរបស់ពួកគេ។ វាផ្លាស់ប្តូរសម្រាប់មនុស្សគ្រប់គ្នាប្រភេទនោះក្នុងពេលតែមួយ។ បុគ្គលិកឃើញអ្វីដែលកិច្ចការបម្រើ និងតួនាទីរបស់ពួកគេអនុញ្ញាត។
- Short-term teams → ក្រុមរយៈពេលខ្លី
- Outreach schedule → កាលវិភាគផ្សព្វផ្សាយ
- Stay connected (our socials) → រក្សាទំនាក់ទំនង (បណ្តាញសង្គមរបស់យើង)
- Bible — the verse of the day and reading plans → ព្រះគម្ពីរ — ខគម្ពីរប្រចាំថ្ងៃ និងផែនការអាន
- Schedules → កាលវិភាគ
- Their mentor → អ្នកណែនាំរបស់ពួកគេ
- About me (personality and strengths) → អំពីខ្ញុំ (បុគ្គលិកលក្ខណៈ និងចំណុចខ្លាំង)

## 209. The people picker as a drop-down (teams/12-tasks.js, Dec 2026)

Shown in an empty field with ▾, where a person is picked (who owns a card, who leads, a teacher…). One short line.

- Choose someone → ជ្រើសរើសនរណាម្នាក់

## 213. Local outreach: the campus's outreach calendar (teams/44-localout.js, Dec 2026)
Evangelism plans outreaches into the city (parks, schools, English corners, game nights, churches); staff sign up, and a visiting team or a school is put on a day.

| English | Draft Khmer | Note |
|---|---|---|
| Local outreach | ការចេញផ្សព្វផ្សាយក្នុងតំបន់ | |
| A team | ក្រុមមួយ | |
| Where we are going out into the city: parks, schools and colleges, English corners, game nights and local churches. Pick one and go! | កន្លែងដែលយើងចេញទៅក្នុងទីក្រុង៖ សួនច្បារ សាលារៀន និងមហាវិទ្យាល័យ ជ្រុងភាសាអង់គ្លេស យប់លេងល្បែង និងក្រុមជំនុំមូលដ្ឋាន។ ជ្រើសរើសមួយ ហើយចេញទៅ! | |
| New outreach | ការចេញផ្សព្វផ្សាយថ្មី | |
| Nothing planned yet — add the first outreach. | មិនទាន់មានអ្វីគ្រោងទុកនៅឡើយទេ — បន្ថែមការចេញផ្សព្វផ្សាយដំបូង។ | |
| Nothing planned yet. Evangelism will put the outreaches here. | មិនទាន់មានអ្វីគ្រោងទុកនៅឡើយទេ។ ក្រុមប្រកាសដំណឹងល្អនឹងដាក់ការចេញផ្សព្វផ្សាយនៅទីនេះ។ | |
| Show the next four weeks | បង្ហាញបួនសប្តាហ៍ខាងមុខ | |
| Show the next three months | បង្ហាញបីខែខាងមុខ | |
| {n} of {need} going | {n} ក្នុងចំណោម {need} នាក់នឹងទៅ | |
| {n} going | {n} នាក់នឹងទៅ | |
| {n} more needed | ត្រូវការ {n} នាក់ទៀត | |
| I’m going ✓ · tap to cancel | ខ្ញុំនឹងទៅ ✓ · ចុចដើម្បីបោះបង់ | |
| I’ll go | ខ្ញុំនឹងទៅ | |
| Add a team, a school or someone | បន្ថែមក្រុម សាលា ឬនរណាម្នាក់ | |
| Add a team, a school or someone… | បន្ថែមក្រុម សាលា ឬនរណាម្នាក់… | |
| Teams here that day | ក្រុមដែលនៅទីនេះនៅថ្ងៃនោះ | |
| Not this day | មិនមែនថ្ងៃនេះទេ | |
| Change this outreach | កែប្រែការចេញផ្សព្វផ្សាយនេះ | |
| What is it? | តើវាជាអ្វី? | |
| e.g. English corner at the night market | ឧ. ជ្រុងភាសាអង់គ្លេសនៅផ្សាររាត្រី | |
| Where? | នៅឯណា? | |
| Just once | តែម្តងប៉ុណ្ណោះ | |
| Who leads it? | តើនរណាដឹកនាំ? | |
| How many people do you need? (optional) | តើអ្នកត្រូវការមនុស្សប៉ុន្មាននាក់? (ស្រេចចិត្ត) | |
| Delete this outreach | លុបការចេញផ្សព្វផ្សាយនេះ | |
| You lead {what} on {date} at {time} | អ្នកដឹកនាំ {what} នៅថ្ងៃ {date} ម៉ោង {time} | |
| You’re going to {what} on {date} at {time} | អ្នកនឹងទៅ {what} នៅថ្ងៃ {date} ម៉ោង {time} | |
| That team isn’t here that day. | ក្រុមនោះមិននៅទីនេះនៅថ្ងៃនោះទេ។ | |
| That day is full. | ថ្ងៃនោះពេញហើយ។ | |
| Say what it is. | សូមប្រាប់ថាវាជាអ្វី។ | |
| Pick the day and a time that ends after it starts. | សូមជ្រើសរើសថ្ងៃ និងម៉ោងដែលបញ្ចប់ក្រោយពេលចាប់ផ្តើម។ | |
| Only Evangelism and Outreach Teams can change this. | មានតែក្រុមប្រកាសដំណឹងល្អ និងក្រុមចេញផ្សព្វផ្សាយទេដែលអាចកែប្រែនេះបាន។ | |
| That’s plenty of outreaches — delete an old one first. | ការចេញផ្សព្វផ្សាយច្រើនគ្រប់គ្រាន់ហើយ — សូមលុបមួយចាស់ជាមុនសិន។ | |
| See you there! | ជួបគ្នានៅទីនោះ! | |
| Take {what} off {date}? Anyone going that day comes off too. | ដក {what} ចេញពីថ្ងៃ {date}? អ្នកដែលនឹងទៅនៅថ្ងៃនោះក៏ត្រូវដកចេញដែរ។ | |
| Delete this outreach? Everyone signed up comes off too. | លុបការចេញផ្សព្វផ្សាយនេះ? អ្នកដែលបានចុះឈ្មោះទាំងអស់ក៏ត្រូវដកចេញដែរ។ | |
| Park | សួនច្បារ | |
| High school or college | វិទ្យាល័យ ឬមហាវិទ្យាល័យ | |
| English corner | ជ្រុងភាសាអង់គ្លេស | |
| Local church | ក្រុមជំនុំមូលដ្ឋាន | |
| Home visits | ការសួរសុខទុក្ខតាមផ្ទះ | |
| Parks, schools, English corners, game nights: who is going | សួនច្បារ សាលារៀន ជ្រុងភាសាអង់គ្លេស យប់លេងល្បែង៖ នរណានឹងទៅ | |

## 214. Local outreach: the numbers every ministry shares (teams/44-localout.js, Dec 2026)
After an outreach, its six numbers (people reached, heard the gospel, salvations, prayed for, invited to Community Night, to follow up); a ministry logs an outreach of its own; the Numbers tab adds them up.

| English | Draft Khmer | Note |
|---|---|---|
| How did it go? {n} to fill in | តើវាដំណើរការយ៉ាងដូចម្តេច? មាន {n} ដែលត្រូវបំពេញ | |
| Change the numbers | កែប្រែចំនួន | |
| How did it go? | តើវាដំណើរការយ៉ាងដូចម្តេច? | |
| Which ministry runs it? | តើកិច្ចការបម្រើមួយណាដឹកនាំវា? | |
| Put in at least one number. | សូមបញ្ចូលយ៉ាងហោចណាស់ចំនួនមួយ។ | |
| Pick the ministry. | សូមជ្រើសរើសកិច្ចការបម្រើ។ | |
| Pick a day that has come. | សូមជ្រើសរើសថ្ងៃដែលបានមកដល់ហើយ។ | |
| A story or note (optional) | រឿងរ៉ាវ ឬកំណត់ចំណាំ (ស្រេចចិត្ត) | |
| Log an outreach | កត់ត្រាការចេញផ្សព្វផ្សាយ | |
| An outreach your ministry did that wasn’t on the calendar: its numbers count with everyone’s. | ការចេញផ្សព្វផ្សាយដែលកិច្ចការបម្រើរបស់អ្នកបានធ្វើ ប៉ុន្តែមិនមាននៅក្នុងប្រតិទិន៖ ចំនួនរបស់វារាប់បញ្ចូលជាមួយអ្នកទាំងអស់គ្នា។ | |
| Which ministry? | កិច្ចការបម្រើមួយណា? | |
| What was it? | តើវាជាអ្វី? | |
| e.g. Football with the high school | ឧ. លេងបាល់ទាត់ជាមួយវិទ្យាល័យ | |
| How many of us went? | តើពួកយើងទៅប៉ុន្មាននាក់? | |
| Outreaches | ការចេញផ្សព្វផ្សាយ | |
| No outreach numbers for this time yet. | មិនទាន់មានចំនួននៃការចេញផ្សព្វផ្សាយសម្រាប់ពេលនេះនៅឡើយទេ។ | |
| By kind of outreach | តាមប្រភេទនៃការចេញផ្សព្វផ្សាយ | |
| Every outreach | ការចេញផ្សព្វផ្សាយទាំងអស់ | |
| Saved — thank you! | បានរក្សាទុក — អរគុណ! | |
| Delete this outreach? | លុបការចេញផ្សព្វផ្សាយនេះ? | |
| People reached | មនុស្សដែលបានជួប | |
| Prayed for | បានអធិស្ឋានឲ្យ | |
| Invited to Community Night | បានអញ្ជើញមកយប់សហគមន៍ | |
| To follow up | ត្រូវតាមដាន | |

## 211. Connect Claude (teams/08-team-profile.js, Dec 2026)
Profile & settings: a personal key that lets Claude work in the app for the person, with their rights.

| English | Draft Khmer | Note |
|---|---|---|
| Connect Claude | ភ្ជាប់ Claude | |
| Let Claude work in the app for you: add tasks and rocks, check the meeting agenda, share your plans — by talking or typing to Claude. It can do only what you can do, and it can’t change your sign-in. | ឲ្យ Claude ធ្វើការក្នុងកម្មវិធីជំនួសអ្នក៖ បន្ថែមកិច្ចការ និងថ្មធំ ពិនិត្យរបៀបវារៈប្រជុំ ចែករំលែកផែនការរបស់អ្នក — ដោយនិយាយ ឬវាយអក្សរទៅ Claude។ វាអាចធ្វើបានតែអ្វីដែលអ្នកអាចធ្វើ ហើយវាមិនអាចផ្លាស់ប្តូរការចូលគណនីរបស់អ្នកបានទេ។ | |
| Your key — copy it now, it won’t be shown again: | កូនសោរបស់អ្នក — ចម្លងវាឥឡូវនេះ វានឹងមិនបង្ហាញម្តងទៀតទេ៖ | |
| In your Claude chat, ask Claude to connect to the YWAM GP app. Claude shows a secure form: paste the key there, never into the chat itself. | នៅក្នុងការជជែករបស់អ្នកជាមួយ Claude សូមស្នើឲ្យ Claude ភ្ជាប់ទៅកម្មវិធី YWAM GP។ Claude នឹងបង្ហាញទម្រង់សុវត្ថិភាព៖ បិទភ្ជាប់កូនសោនៅទីនោះ កុំបិទភ្ជាប់ក្នុងការជជែកផ្ទាល់។ | |
| Connected since {date} | បានភ្ជាប់តាំងពី {date} | |
| Turn it off | បិទវា | |
| Make a new key | បង្កើតកូនសោថ្មី | |
| Make my key | បង្កើតកូនសោរបស់ខ្ញុំ | |
| Make a new key? The old one stops working. | បង្កើតកូនសោថ្មី? កូនសោចាស់នឹងឈប់ដំណើរការ។ | |
| Turn off Connect Claude? Claude stops being able to work in the app for you straight away. | បិទការភ្ជាប់ Claude? Claude នឹងឈប់អាចធ្វើការក្នុងកម្មវិធីជំនួសអ្នកភ្លាមៗ។ | |

## 212. The coach on Jobs & your plan (teams/45-coach.js, Dec 2026)
A chat with a coach (Claude, on the base's key) about the year ahead; it puts a plan together for the person to check and hand in.

| English | Draft Khmer | Note |
|---|---|---|
| Talk to the coach | និយាយជាមួយគ្រូបង្វឹក | |
| Talk through your {year} with a coach who knows your test results and every job here. When you’re ready, it puts your plan together for you to check and hand in. | ពិភាក្សាអំពីឆ្នាំ {year} របស់អ្នកជាមួយគ្រូបង្វឹកដែលស្គាល់លទ្ធផលតេស្តរបស់អ្នក និងការងារទាំងអស់នៅទីនេះ។ ពេលអ្នករួចរាល់ វានឹងរៀបចំផែនការរបស់អ្នក ដើម្បីឲ្យអ្នកពិនិត្យ ហើយប្រគល់ជូន។ | |
| Start talking | ចាប់ផ្តើមនិយាយ | |
| Your coach | គ្រូបង្វឹករបស់អ្នក | |
| Your results and this conversation go to Claude, on the base’s account, to answer you. Nothing is kept once it has answered. The coach is a guide — leadership decides placements. | លទ្ធផលរបស់អ្នក និងការសន្ទនានេះ ត្រូវបានផ្ញើទៅ Claude តាមគណនីរបស់មូលដ្ឋាន ដើម្បីឆ្លើយតបអ្នក។ គ្មានអ្វីត្រូវបានរក្សាទុកទេ ក្រោយពេលវាឆ្លើយរួច។ គ្រូបង្វឹកគ្រាន់តែជាអ្នកណែនាំ — ថ្នាក់ដឹកនាំជាអ្នកសម្រេចការចាត់តាំង។ | |
| Hi {name}! Let’s talk about {year}. What’s on your heart for the year ahead — and what do you love doing most right now? | សួស្តី {name}! តោះនិយាយអំពីឆ្នាំ {year}។ តើមានអ្វីនៅក្នុងចិត្តរបស់អ្នកសម្រាប់ឆ្នាំខាងមុខ — ហើយតើឥឡូវនេះអ្នកចូលចិត្តធ្វើអ្វីជាងគេ? | |
| Use this plan | ប្រើផែនការនេះ | |
| It goes into your plan as a draft. You check it and hand it in to leadership yourself. | វានឹងចូលទៅក្នុងផែនការរបស់អ្នកជាសេចក្តីព្រាង។ អ្នកពិនិត្យវា ហើយប្រគល់ជូនថ្នាក់ដឹកនាំដោយខ្លួនឯង។ | |
| Type your answer… | វាយចម្លើយរបស់អ្នក… | |
| Tip: tap the box, then the microphone on your keyboard, to talk instead of typing. | គន្លឹះ៖ ចុចប្រអប់ រួចចុចមីក្រូហ្វូននៅលើក្តារចុចរបស់អ្នក ដើម្បីនិយាយជំនួសការវាយ។ | |
| Start again | ចាប់ផ្តើមម្តងទៀត | |
| It’s in your plan — check it, then hand it in. | វាមាននៅក្នុងផែនការរបស់អ្នកហើយ — ពិនិត្យវា រួចប្រគល់ជូន។ | |
| Start the conversation again? | ចាប់ផ្តើមការសន្ទនាម្តងទៀត? | |
| The coach isn’t switched on for this app yet. | គ្រូបង្វឹកមិនទាន់បើកសម្រាប់កម្មវិធីនេះនៅឡើយទេ។ | |
| That’s plenty for today — carry on tomorrow. | គ្រប់គ្រាន់សម្រាប់ថ្ងៃនេះហើយ — បន្តនៅថ្ងៃស្អែក។ | |
| The coach’s key isn’t working — tell an admin. | កូនសោរបស់គ្រូបង្វឹកមិនដំណើរការទេ — សូមប្រាប់អ្នកគ្រប់គ្រង។ | |
| The coach is busy right now — try again in a moment. | គ្រូបង្វឹករវល់ឥឡូវនេះ — សូមព្យាយាមម្តងទៀតបន្តិចទៀត។ | |
| That took too long — try again. | វាចំណាយពេលយូរពេក — សូមព្យាយាមម្តងទៀត។ | |
| The coach can’t help with that one. | គ្រូបង្វឹកមិនអាចជួយរឿងនោះបានទេ។ | |
| That was too long — try a shorter message. | វាវែងពេក — សូមសាកល្បងសារខ្លីជាងនេះ។ | |
| Something went wrong — try again. | មានបញ្ហាអ្វីមួយ — សូមព្យាយាមម្តងទៀត។ | |
| Type a message first. | សូមវាយសារជាមុនសិន។ | |

## 215. Community Night invites (teams/46-cninvite.js, Dec 2026)
Staff say who they invited to which Community Night and whether they came; the door team ticks them off and counts new guests.

| English | Draft Khmer | Note |
|---|---|---|
| Community Night invites | ការអញ្ជើញមកយប់សហគមន៍ | |
| Invites | ការអញ្ជើញ | |
| Who will you bring to Community Night? | តើអ្នកនឹងនាំនរណាមកយប់សហគមន៍? | |
| Next Community Night: {date} at {time} | យប់សហគមន៍បន្ទាប់៖ {date} ម៉ោង {time} | |
| I invited someone | ខ្ញុំបានអញ្ជើញនរណាម្នាក់ | |
| My invites | ការអញ្ជើញរបស់ខ្ញុំ | |
| At the door | នៅមាត់ទ្វារ | |
| Which Community Night? | យប់សហគមន៍មួយណា? | |
| How many people? | តើមានមនុស្សប៉ុន្មាននាក់? | |
| One fewer | តិចមួយ | |
| Their names (optional) | ឈ្មោះរបស់ពួកគេ (ស្រេចចិត្ត) | |
| e.g. Dara and his sister | ឧ. តារា និងប្អូនស្រីរបស់គាត់ | |
| Through which ministry? | តាមរយៈកិច្ចការបម្រើមួយណា? | |
| Delete this invite | លុបការអញ្ជើញនេះ | |
| All came | មកទាំងអស់ | |
| Some came | មកខ្លះ | |
| Didn’t come | មិនបានមក | |
| You haven’t invited anyone yet. Who could you bring? | អ្នកមិនទាន់បានអញ្ជើញនរណាម្នាក់នៅឡើយទេ។ តើអ្នកអាចនាំនរណាមកបាន? | |
| Did they come? | តើពួកគេបានមកទេ? | |
| {n} of {m} came | {n} ក្នុងចំណោម {m} នាក់បានមក | |
| Which night? | យប់មួយណា? | |
| {n} people invited · {m} came | បានអញ្ជើញ {n} នាក់ · បានមក {m} នាក់ | |
| Nobody has said they invited anyone to this night yet. | មិនទាន់មាននរណាម្នាក់ប្រាប់ថាបានអញ្ជើញនរណាមកយប់នេះនៅឡើយទេ។ | |
| invited by {name} | អញ្ជើញដោយ {name} | |
| New guests who came with no invite | ភ្ញៀវថ្មីដែលមកដោយគ្មានការអញ្ជើញ | |
| Invited | បានអញ្ជើញ | |
| Came | បានមក | |
| New guests | ភ្ញៀវថ្មី | |
| This quarter ({q}) | ត្រីមាសនេះ ({q}) | |
| Night by night | យប់នីមួយៗ | |
| By ministry this quarter | តាមកិច្ចការបម្រើក្នុងត្រីមាសនេះ | |
| Did {who} come to Community Night on {date}? | តើ {who} បានមកយប់សហគមន៍នៅថ្ងៃ {date} ទេ? | |
| Say who came | ប្រាប់ថានរណាបានមក | |
| Pick a Community Night. | សូមជ្រើសរើសយប់សហគមន៍។ | |
| Say how many people. | សូមប្រាប់ចំនួនមនុស្ស។ | |
| That night hasn’t come yet. | យប់នោះមិនទាន់មកដល់នៅឡើយទេ។ | |
| Only the Community Night team can change that. | មានតែក្រុមយប់សហគមន៍ទេដែលអាចកែប្រែនោះបាន។ | |
| How many of the {m} came? | តើក្នុងចំណោម {m} នាក់ មានប៉ុន្មាននាក់បានមក? | |
| Saved — thank you! | បានរក្សាទុក — អរគុណ! | |
| Thank you for inviting them! | អរគុណដែលបានអញ្ជើញពួកគេ! | |
| Delete this invite? | លុបការអញ្ជើញនេះ? | |
| Who invited whom, and who came — at the door | នរណាអញ្ជើញនរណា ហើយនរណាបានមក — នៅមាត់ទ្វារ | |

## 210. The portal: team accounts, and everyone onto Google (portal.html, Dec 2026)

Portal ☰ → Accounts (portal admins): finding a team's people and setting a password for someone who can't use Google. Then the step every applicant signed in with a password or PIN sees first: connect a Google account. "Continue with Google" is the button's own words — keep them the same as the button.

- Search name, team, username, email, phone → ស្វែងរកឈ្មោះ ក្រុម ឈ្មោះអ្នកប្រើ អ៊ីមែល ទូរស័ព្ទ
- {role} of {team} → {role} នៃ {team}
- Open their team’s application → បើកពាក្យស្នើសុំរបស់ក្រុមពួកគេ
- Set a password (leave empty to keep signing in with Google only) → កំណត់ពាក្យសម្ងាត់ (ទុកទទេ ដើម្បីបន្តចូលដោយ Google តែប៉ុណ្ណោះ)
- For someone who can’t get into their Google account: with a password they sign in with this email and the password instead. Give it to them yourself. → សម្រាប់អ្នកដែលមិនអាចចូលគណនី Google របស់ខ្លួនបាន៖ ពេលមានពាក្យសម្ងាត់ ពួកគេចូលដោយអ៊ីមែលនេះ និងពាក្យសម្ងាត់ជំនួសវិញ។ សូមប្រគល់វាឲ្យពួកគេដោយផ្ទាល់។
- Hi {name}! We’re moving everyone to Google sign-in: one tap, nothing to remember, and no one else can get into your account. Connect the Google account you use, and from then on tap Continue with Google. → សួស្តី {name}! យើងកំពុងប្តូរអ្នកទាំងអស់គ្នាឲ្យចូលដោយ Google៖ ចុចតែម្តង មិនចាំបាច់ចាំអ្វីទេ ហើយគ្មាននរណាម្នាក់ផ្សេងអាចចូលគណនីរបស់អ្នកបានទេ។ សូមភ្ជាប់គណនី Google ដែលអ្នកប្រើ ហើយចាប់ពីពេលនោះ សូមចុច បន្តជាមួយ Google។
- Google didn’t open or didn’t work. Allow pop-ups for this site and try again, or open the portal in Safari or Chrome. You can also carry on with your password for today. → Google មិនបានបើក ឬមិនដំណើរការ។ សូមអនុញ្ញាតផ្ទាំងលោតឡើង (pop-up) សម្រាប់គេហទំព័រនេះ ហើយសាកម្តងទៀត ឬបើកវិបផតថលក្នុង Safari ឬ Chrome។ អ្នកក៏អាចបន្តប្រើពាក្យសម្ងាត់របស់អ្នកសម្រាប់ថ្ងៃនេះដែរ។
- Continue for now → បន្តសិន
- Your password still works as well, until you no longer need it. → ពាក្យសម្ងាត់របស់អ្នកនៅតែប្រើបានដែរ រហូតដល់អ្នកលែងត្រូវការវា។
- Done — from now on tap Continue with Google to sign in. → រួចរាល់ — ចាប់ពីពេលនេះ សូមចុច បន្តជាមួយ Google ដើម្បីចូល។
- That Google account belongs to another account here — choose the Google account that is yours. → គណនី Google នោះជារបស់គណនីមួយផ្សេងទៀតនៅទីនេះ — សូមជ្រើសរើសគណនី Google ដែលជារបស់អ្នក។

## 211. The invite QR (teams/44-invite.js, public/go.html, Dec 2026)

Each staff member's and each team's own QR code, shown to people met while sharing the gospel; the page it opens (Community Night, the map, the JESUS film in Khmer, our socials) and its editor in Admin / Evangelism's tools. "QR អញ្ជើញ" is the short name in ☰ and on My Home's quick apps — keep it short.

- Invite QR → QR អញ្ជើញ
- Our invite QR → QR អញ្ជើញរបស់យើង
- My invite QR → QR អញ្ជើញរបស់ខ្ញុំ
- Could not load. Try again in a moment. → មិនអាចផ្ទុកបានទេ។ សូមសាកម្តងទៀតបន្តិចទៀត។
- Show this to someone you meet. When they scan it, they see when Community Night is, how to find us, the JESUS film in Khmer and our socials. → បង្ហាញវាដល់អ្នកដែលអ្នកជួប។ ពេលពួកគេស្កេនវា ពួកគេនឹងឃើញថា យប់សហគមន៍ធ្វើនៅពេលណា របៀបរកយើង ខ្សែភាពយន្តព្រះយេស៊ូជាភាសាខ្មែរ និងបណ្តាញសង្គមរបស់យើង។
- scan of your code → ការស្កេនកូដរបស់អ្នក
- scans of your code → ការស្កេនកូដរបស់អ្នក
- for your whole team → សម្រាប់ក្រុមរបស់អ្នកទាំងមូល
- Next Community Night: {date} → យប់សហគមន៍បន្ទាប់៖ {date}
- Share the link → ចែករំលែកតំណ
- See what they see → មើលអ្វីដែលពួកគេឃើញ
- Come and visit us → សូមអញ្ជើញមកលេងយើង
- In Khmer → ជាភាសាខ្មែរ
- In English → ជាភាសាអង់គ្លេស
- Invite QR page → ទំព័រ QR អញ្ជើញ
- What people see when they scan someone’s invite QR. Everyone on the base and every team has their own code; each scan is counted for them. → អ្វីដែលមនុស្សឃើញ ពេលពួកគេស្កេន QR អញ្ជើញរបស់នរណាម្នាក់។ មនុស្សគ្រប់គ្នានៅមូលដ្ឋាន និងក្រុមនីមួយៗ មានកូដផ្ទាល់ខ្លួន ហើយការស្កេននីមួយៗត្រូវបានរាប់ឲ្យពួកគេ។
- Show Community Night → បង្ហាញយប់សហគមន៍
- Its day and time come from the Community Night rota — next: {date}, {time}. → ថ្ងៃ និងម៉ោងរបស់វា យកពីតារាងវេនយប់សហគមន៍ — លើកក្រោយ៖ {date}, {time}។
- Its day and time come from the Community Night rota. → ថ្ងៃ និងម៉ោងរបស់វា យកពីតារាងវេនយប់សហគមន៍។
- e.g. YWAM Siem Reap, the big hall → ឧ. YWAM សៀមរាប សាលធំ
- Links → តំណ
- A link with no address doesn’t show on the page. → តំណដែលគ្មានអាសយដ្ឋាន មិនបង្ហាញលើទំព័រទេ។
- Label in Khmer → ស្លាកជាភាសាខ្មែរ
- Label in English → ស្លាកជាភាសាអង់គ្លេស
- Add a link → បន្ថែមតំណ
- Save the page → រក្សាទុកទំព័រ
- Last saved by {name}, {date} → រក្សាទុកចុងក្រោយដោយ {name}, {date}
- Not saved yet — this is the page as it starts. → មិនទាន់រក្សាទុកទេ — នេះជាទំព័រដូចពេលចាប់ផ្តើម។
- The Evangelism ministry and admins change this page. You can see it and its scans. → កិច្ចការបម្រើផ្សាយដំណឹងល្អ និងអ្នកគ្រប់គ្រង ជាអ្នកកែទំព័រនេះ។ អ្នកអាចមើលវា និងការស្កេនរបស់វាបាន។
- Scan this with your phone to open the page as it is now (saved). It counts no scans. → ស្កេនវាដោយទូរស័ព្ទរបស់អ្នក ដើម្បីបើកទំព័រដូចពេលនេះ (ដែលបានរក្សាទុក)។ វាមិនរាប់ការស្កេនទេ។
- Scans · {n} in all → ការស្កេន · សរុប {n}
- No team has shown their code yet. → មិនទាន់មានក្រុមណាបង្ហាញកូដរបស់ខ្លួននៅឡើយទេ។
- Nobody on staff has shown their code yet. → មិនទាន់មានបុគ្គលិកណាបង្ហាញកូដរបស់ខ្លួននៅឡើយទេ។
- What people see when they scan someone’s invite QR, and the scans → អ្វីដែលមនុស្សឃើញ ពេលស្កេន QR អញ្ជើញរបស់នរណាម្នាក់ និងការស្កេន
- Invite → អញ្ជើញ
- Invite QR, for sharing the gospel → QR អញ្ជើញ សម្រាប់ចែកចាយដំណឹងល្អ
- What people see when they scan an invite QR, and every team’s scans → អ្វីដែលមនុស្សឃើញ ពេលស្កេន QR អញ្ជើញ និងការស្កេនរបស់ក្រុមនីមួយៗ
- Invite page → ទំព័រអញ្ជើញ
- 📍 Map → 📍 ផែនទី
- 🎬 Video → 🎬 វីដេអូ
- 🌐 Website → 🌐 គេហទំព័រ
- 🔗 Other → 🔗 ផ្សេងៗ

## 216. The invite QR (teams/44-invite.js, public/go.html, Dec 2026)

Each staff member's and each team's own QR code, shown to people met while sharing the gospel; the page it opens (Community Night, the map, the JESUS film in Khmer, our socials) and its editor in Admin / Evangelism's tools. "QR អញ្ជើញ" is the short name in ☰ and on My Home's quick apps — keep it short.

- Invite QR → QR អញ្ជើញ
- Our invite QR → QR អញ្ជើញរបស់យើង
- My invite QR → QR អញ្ជើញរបស់ខ្ញុំ
- Could not load. Try again in a moment. → មិនអាចផ្ទុកបានទេ។ សូមសាកម្តងទៀតបន្តិចទៀត។
- Show this to someone you meet. When they scan it, they see when Community Night is, how to find us, the JESUS film in Khmer and our socials. → បង្ហាញវាដល់អ្នកដែលអ្នកជួប។ ពេលពួកគេស្កេនវា ពួកគេនឹងឃើញថា យប់សហគមន៍ធ្វើនៅពេលណា របៀបរកយើង ខ្សែភាពយន្តព្រះយេស៊ូជាភាសាខ្មែរ និងបណ្តាញសង្គមរបស់យើង។
- scan of your code → ការស្កេនកូដរបស់អ្នក
- scans of your code → ការស្កេនកូដរបស់អ្នក
- for your whole team → សម្រាប់ក្រុមរបស់អ្នកទាំងមូល
- Next Community Night: {date} → យប់សហគមន៍បន្ទាប់៖ {date}
- Share the link → ចែករំលែកតំណ
- See what they see → មើលអ្វីដែលពួកគេឃើញ
- Come and visit us → សូមអញ្ជើញមកលេងយើង
- In Khmer → ជាភាសាខ្មែរ
- In English → ជាភាសាអង់គ្លេស
- Invite QR page → ទំព័រ QR អញ្ជើញ
- What people see when they scan someone’s invite QR. Everyone on the base and every team has their own code; each scan is counted for them. → អ្វីដែលមនុស្សឃើញ ពេលពួកគេស្កេន QR អញ្ជើញរបស់នរណាម្នាក់។ មនុស្សគ្រប់គ្នានៅមូលដ្ឋាន និងក្រុមនីមួយៗ មានកូដផ្ទាល់ខ្លួន ហើយការស្កេននីមួយៗត្រូវបានរាប់ឲ្យពួកគេ។
- Show Community Night → បង្ហាញយប់សហគមន៍
- Its day and time come from the Community Night rota — next: {date}, {time}. → ថ្ងៃ និងម៉ោងរបស់វា យកពីតារាងវេនយប់សហគមន៍ — លើកក្រោយ៖ {date}, {time}។
- Its day and time come from the Community Night rota. → ថ្ងៃ និងម៉ោងរបស់វា យកពីតារាងវេនយប់សហគមន៍។
- e.g. YWAM Siem Reap, the big hall → ឧ. YWAM សៀមរាប សាលធំ
- Links → តំណ
- A link with no address doesn’t show on the page. → តំណដែលគ្មានអាសយដ្ឋាន មិនបង្ហាញលើទំព័រទេ។
- Label in Khmer → ស្លាកជាភាសាខ្មែរ
- Label in English → ស្លាកជាភាសាអង់គ្លេស
- Add a link → បន្ថែមតំណ
- Save the page → រក្សាទុកទំព័រ
- Last saved by {name}, {date} → រក្សាទុកចុងក្រោយដោយ {name}, {date}
- Not saved yet — this is the page as it starts. → មិនទាន់រក្សាទុកទេ — នេះជាទំព័រដូចពេលចាប់ផ្តើម។
- The Evangelism ministry and admins change this page. You can see it and its scans. → កិច្ចការបម្រើផ្សាយដំណឹងល្អ និងអ្នកគ្រប់គ្រង ជាអ្នកកែទំព័រនេះ។ អ្នកអាចមើលវា និងការស្កេនរបស់វាបាន។
- Scan this with your phone to open the page as it is now (saved). It counts no scans. → ស្កេនវាដោយទូរស័ព្ទរបស់អ្នក ដើម្បីបើកទំព័រដូចពេលនេះ (ដែលបានរក្សាទុក)។ វាមិនរាប់ការស្កេនទេ។
- Scans · {n} in all → ការស្កេន · សរុប {n}
- No team has shown their code yet. → មិនទាន់មានក្រុមណាបង្ហាញកូដរបស់ខ្លួននៅឡើយទេ។
- Nobody on staff has shown their code yet. → មិនទាន់មានបុគ្គលិកណាបង្ហាញកូដរបស់ខ្លួននៅឡើយទេ។
- What people see when they scan someone’s invite QR, and the scans → អ្វីដែលមនុស្សឃើញ ពេលស្កេន QR អញ្ជើញរបស់នរណាម្នាក់ និងការស្កេន
- Invite → អញ្ជើញ
- Invite QR, for sharing the gospel → QR អញ្ជើញ សម្រាប់ចែកចាយដំណឹងល្អ
- What people see when they scan an invite QR, and every team’s scans → អ្វីដែលមនុស្សឃើញ ពេលស្កេន QR អញ្ជើញ និងការស្កេនរបស់ក្រុមនីមួយៗ
- Invite page → ទំព័រអញ្ជើញ
- 📍 Map → 📍 ផែនទី
- 🎬 Video → 🎬 វីដេអូ
- 🌐 Website → 🌐 គេហទំព័រ
- 🔗 Other → 🔗 ផ្សេងៗ

## 224. Call the coach: a voice call in the app (teams/48-call.js, Dec 2026)
A full-screen call with the coach, in Khmer or English: the buttons are small (Mute, Hang up, I’m done talking), the status lines sit under the circle. The coach’s own spoken greeting (in 48-call.js, callGreeting_) is Khmer too and wants a native speaker’s ear first — it is said out loud.

| English | Draft Khmer | Note |
|---|---|---|
| Connecting… | កំពុងភ្ជាប់… | |
| Muted | បានបិទសំឡេង | |
| I’m listening… | ខ្ញុំកំពុងស្ដាប់… | |
| Your turn — just talk | ដល់វេនអ្នកហើយ — និយាយមកចុះ | |
| Thinking… | កំពុងគិត… | |
| Coach is talking — tap to cut in | គ្រូបង្វឹកកំពុងនិយាយ — ចុចដើម្បីនិយាយកាត់ | |
| Language of the call | ភាសានៃការហៅ | |
| Your {year} with the coach | ឆ្នាំ {year} របស់អ្នក ជាមួយគ្រូបង្វឹក | |
| Your week with the coach | សប្ដាហ៍របស់អ្នក ជាមួយគ្រូបង្វឹក | |
| Call the coach | ហៅទៅគ្រូបង្វឹក | |
| Talk your year through, out loud. The coach knows your test results and every job here. | និយាយអំពីឆ្នាំរបស់អ្នកដោយសំឡេង។ គ្រូបង្វឹកស្គាល់លទ្ធផលតេស្តរបស់អ្នក និងគ្រប់តួនាទីនៅទីនេះ។ | |
| Talk through what you need to do this week, out loud. When you hang up, the call becomes tasks for you to check. | និយាយដោយសំឡេងអំពីអ្វីដែលអ្នកត្រូវធ្វើសប្ដាហ៍នេះ។ ពេលអ្នកបិទការហៅ វានឹងក្លាយជាកិច្ចការឲ្យអ្នកពិនិត្យ។ | |
| Which language will you talk in? | តើអ្នកនឹងនិយាយភាសាអ្វី? | |
| Start the call | ចាប់ផ្ដើមហៅ | |
| What you say goes to {who} to be written down and spoken, and to Claude (on the base’s account) to answer you. Nothing is kept once it has answered. | អ្វីដែលអ្នកនិយាយ ត្រូវបានបញ្ជូនទៅ Microsoft ដើម្បីសរសេរចុះ និងបញ្ចេញជាសំឡេង ហើយទៅ Claude (តាមគណនីរបស់មូលដ្ឋាន) ដើម្បីឆ្លើយអ្នក។ គ្មានអ្វីត្រូវបានរក្សាទុកទេ ក្រោយពេលវាឆ្លើយរួច។ | |
| Call ended · {time} | ការហៅបានបញ្ចប់ · {time} | |
| Next: turn what you said into tasks, and check them before they are added. | បន្ទាប់៖ បំប្លែងអ្វីដែលអ្នកបាននិយាយទៅជាកិច្ចការ ហើយពិនិត្យវាមុននឹងបញ្ចូល។ | |
| Your plan is ready to look at. | ផែនការរបស់អ្នករួចរាល់សម្រាប់មើលហើយ។ | |
| Make my tasks from this call | បង្កើតកិច្ចការរបស់ខ្ញុំពីការហៅនេះ | |
| See my plan | មើលផែនការរបស់ខ្ញុំ | |
| Read the conversation | អានការសន្ទនា | |
| Call again | ហៅម្ដងទៀត | |
| Cut in | និយាយកាត់ | |
| The coach | គ្រូបង្វឹក | |
| Coach | គ្រូបង្វឹក | |
| Unmute | បើកសំឡេង | |
| Mute | បិទសំឡេង | |
| Hang up | បិទការហៅ | |
| I’m done talking | ខ្ញុំនិយាយចប់ហើយ | |
| This phone can’t open the microphone here. Try in Chrome or Safari. | ទូរស័ព្ទនេះមិនអាចបើកមីក្រូហ្វូននៅទីនេះបានទេ។ សូមសាកក្នុង Chrome ឬ Safari។ | |
| The app needs your microphone for a call. Allow it in your browser’s settings, then try again. | កម្មវិធីត្រូវការមីក្រូហ្វូនរបស់អ្នកសម្រាប់ការហៅ។ សូមអនុញ្ញាតក្នុងការកំណត់កម្មវិធីរុករក រួចសាកម្ដងទៀត។ | |
| I can’t hear you — check your microphone, or move somewhere quieter. | ខ្ញុំមិនឮអ្នកទេ — សូមពិនិត្យមីក្រូហ្វូន ឬទៅកន្លែងស្ងាត់ជាងនេះ។ | |
| No connection — say that again when you are online. | គ្មានការតភ្ជាប់ — សូមនិយាយម្ដងទៀតពេលមានអ៊ីនធឺណិត។ | |
| Type instead | វាយអក្សរជំនួសវិញ | |
| Talk out loud instead | និយាយដោយសំឡេងជំនួសវិញ | |
| Call the coach instead | ហៅទៅគ្រូបង្វឹកជំនួសវិញ | |
| A real conversation, out loud — the coach asks, you answer, and the call becomes your tasks. | ការសន្ទនាពិតៗដោយសំឡេង — គ្រូបង្វឹកសួរ អ្នកឆ្លើយ ហើយការហៅក្លាយជាកិច្ចការរបស់អ្នក។ | |
| Calls aren’t switched on for this app yet. | ការហៅមិនទាន់បានបើកសម្រាប់កម្មវិធីនេះនៅឡើយទេ។ | |
| The coach is busy right now — say that again in a moment. | គ្រូបង្វឹកកំពុងជាប់រវល់ — សូមនិយាយម្ដងទៀតបន្តិចទៀត។ | |
| That took too long — say it again. | ចំណាយពេលយូរពេក — សូមនិយាយម្ដងទៀត។ | |
| That was a lot at once — say it in shorter parts. | ច្រើនពេកក្នុងពេលតែមួយ — សូមនិយាយជាផ្នែកខ្លីៗ។ | |
| Something went wrong — say that again. | មានបញ្ហាអ្វីមួយ — សូមនិយាយម្ដងទៀត។ | |
| I couldn’t hear that — say it again. | ខ្ញុំស្ដាប់មិនបាន — សូមនិយាយម្ដងទៀត។ | |
| Every staff member (a voice call with the coach about your week) | បុគ្គលិកគ្រប់រូប (ការហៅជាសំឡេងជាមួយគ្រូបង្វឹកអំពីសប្ដាហ៍របស់អ្នក) | |
| The key for hearing and speaking isn’t working — tell an admin. | កូនសោសម្រាប់ស្តាប់ និងនិយាយមិនដំណើរការទេ — សូមប្រាប់អ្នកគ្រប់គ្រង។ | the call ends: the speech key, not the coach’s |

## 217. Our strengths in the team app (teams/43-teamapp.js, Dec 2026)

A short-term team's page of the four tests (personality, strengths, the fivefold gifts, energy at work) and the team's results together. "Our strengths" is also the ☰ item.

- Our strengths → ចំណុចខ្លាំងរបស់យើង
- Four short tests, each of you on your own phone — then see how God made your team, and how to work well together. → តេស្តខ្លីៗបួន ម្នាក់ៗធ្វើលើទូរស័ព្ទរបស់ខ្លួន — បន្ទាប់មកមើលថាព្រះបានបង្កើតក្រុមរបស់អ្នកយ៉ាងដូចម្តេច និងរបៀបធ្វើការជាមួយគ្នាឲ្យបានល្អ។
- Nobody on your team has taken a test yet — be the first! → មិនទាន់មាននរណាម្នាក់ក្នុងក្រុមរបស់អ្នកធ្វើតេស្តនៅឡើយទេ — សូមធ្វើជាអ្នកទីមួយ!
- {n} of {total} on your team have shared a result → {n} ក្នុងចំណោម {total} នាក់ក្នុងក្រុមរបស់អ្នក បានចែករំលែកលទ្ធផល
- Together → រួមគ្នា
- These tests are YWAM GP’s own. They are not the official MBTI®, APEST or Working Genius® assessments. → តេស្តទាំងនេះជារបស់ YWAM GP ផ្ទាល់។ ពួកវាមិនមែនជាការវាយតម្លៃផ្លូវការរបស់ MBTI®, APEST ឬ Working Genius® ទេ។
- Our strengths — the personality, strengths, gifts and energy tests → ចំណុចខ្លាំងរបស់យើង — តេស្តបុគ្គលិកលក្ខណៈ ចំណុចខ្លាំង អំណោយទាន និងថាមពល
- Their strengths → ចំណុចខ្លាំងរបស់ពួកគេ
- {n} of {total} on the team have shared a result → {n} ក្នុងចំណោម {total} នាក់ក្នុងក្រុម បានចែករំលែកលទ្ធផល
- Nobody on this team has shared a test result yet. → មិនទាន់មាននរណាម្នាក់ក្នុងក្រុមនេះចែករំលែកលទ្ធផលតេស្តនៅឡើយទេ។

## 218. The team app, tidied (43-teamapp.js, Dec 2026)

On the team's Home, when one week's numbers are still to enter ("{n} weeks to fill in" for more).

- 1 week to fill in → សល់ ១ សប្តាហ៍ត្រូវបំពេញ

## 225. The verse of the day for Khmer readers (teams/37-bible.js, Dec 2026)
A button under the verse that opens the Bible app on the Khmer Standard Version at the same verse. The year plan’s description (scripts/build-bible-plans.py, aboutKm) changed too: it now says it follows The Bible Recap’s order and Day 1 is 1 January.

| English | Draft Khmer | Note |
|---|---|---|
| Read it in Khmer | អានជាភាសាខ្មែរ | a button |

## 219. A team link that doesn't work any more; the staff sign-up says it is for staff (43-teamapp.js, Dec 2026)

A student on a team reached the staff sign-up from a dead team link. These say where a team member goes instead.

| English | Draft Khmer |
|---|---|
| We didn’t find that Google account on a team. Ask your team leader for your team’s link, then tap your name on it. | យើងរកមិនឃើញគណនី Google នោះនៅក្នុងក្រុមណាមួយទេ។ សូមសុំតំណរបស់ក្រុមពីអ្នកដឹកនាំក្រុមរបស់អ្នក រួចចុចលើឈ្មោះរបស់អ្នក។ |
| Already joined? Sign in to my team’s app | បានចូលរួមហើយ? ចូលកម្មវិធីរបស់ក្រុមខ្ញុំ |
| I’m on the YWAM GP staff — staff sign-in | ខ្ញុំជាបុគ្គលិក YWAM GP — ចូលសម្រាប់បុគ្គលិក |
| This is for YWAM GP staff. On a short-term team, or a student? You don’t need a staff profile — open the link your team leader sent you and tap your name. | នេះសម្រាប់បុគ្គលិក YWAM GP។ ជាសមាជិកក្រុមរយៈពេលខ្លី ឬជាសិស្ស? អ្នកមិនត្រូវការប្រវត្តិរូបបុគ្គលិកទេ — សូមបើកតំណដែលអ្នកដឹកនាំក្រុមរបស់អ្នកបានផ្ញើមក ហើយចុចលើឈ្មោះរបស់អ្នក។ |
| I’m new on staff — create my profile | ខ្ញុំជាបុគ្គលិកថ្មី — បង្កើតប្រវត្តិរូបរបស់ខ្ញុំ |
| Looks like someone on {team}’s team application — a team uses its team’s link, not a staff profile. Decline, and send them the team’s app link. | មើលទៅដូចជាមនុស្សម្នាក់នៅក្នុងពាក្យស្នើសុំរបស់ក្រុម {team} — ក្រុមប្រើតំណរបស់ក្រុម មិនមែនប្រវត្តិរូបបុគ្គលិកទេ។ សូមបដិសេធ ហើយផ្ញើតំណកម្មវិធីរបស់ក្រុមទៅពួកគេ។ |
| a team | ក្រុមមួយ |
| No connection — try again when you are online. | គ្មានការតភ្ជាប់ — សូមព្យាយាមម្តងទៀតនៅពេលអ្នកមានអ៊ីនធឺណិត។ |

## 220. A shorter ☰ menu (01-core.js, Dec 2026)

Tests and About me are one item in the menu now.

| English | Draft Khmer |
|---|---|
| Tests & strengths | តេស្ត និងចំណុចខ្លាំង |

## 221. A team's head count, leaders included, in the portal (portal.html, Dec 2026)

| English | Draft Khmer |
|---|---|
| Everyone on the team | មនុស្សទាំងអស់ក្នុងក្រុម |
| {l} leading, {m} members | អ្នកដឹកនាំ {l} នាក់ សមាជិក {m} នាក់ |
| members listed: {m} men, {w} women | សមាជិកដែលបានចុះឈ្មោះ៖ ប្រុស {m} នាក់ ស្រី {w} នាក់ |
| You and your co-leaders are counted already — list everyone else here. | អ្នក និងអ្នកដឹកនាំរួមរបស់អ្នក ត្រូវបានរាប់រួចហើយ — សូមចុះឈ្មោះអ្នកផ្សេងទៀតទាំងអស់នៅទីនេះ។ || {k} listed by name so far | បានចុះឈ្មោះ {k} នាក់ហើយ |

## 222. Outreach Teams: the calendar of every team, Work duties, all day and several days, the Sabbath, telling the ministries (36-outreach.js, Dec 2026)

Outreach schedules opens on a calendar of every team with a tick each; the ministries directory groups Media, Cafe, Hospitality and Kitchen under Work duties; a visit can be all day or several days; Saturdays are the Sabbath; Tell ministries sends each ministry its days. "Work duties" are the base jobs teams help with (ការងារបម្រើ). A visit is ការទៅលេង here. Short tab labels: Calendar, Teams, Each ministry, Tell ministries.

| English | Khmer (draft) |
|---|---|
| Work duties | ការងារបម្រើ |
| Outside ministry | កិច្ចការបម្រើខាងក្រៅ |
| Base ministry | កិច្ចការបម្រើក្នុងមូលដ្ឋាន |
| All the teams at once, like a calendar: tick the ones to show, tap a day to see what they’re doing. | ក្រុមទាំងអស់ក្នុងពេលតែមួយ ដូចប្រតិទិន៖ ធីកក្រុមដែលចង់បង្ហាញ ហើយចុចលើថ្ងៃមួយដើម្បីមើលអ្វីដែលពួកគេធ្វើ។ |
| 1 team coming has no schedule yet | ក្រុម ១ ដែលនឹងមក មិនទាន់មានកាលវិភាគនៅឡើយ |
| Chosen: | បានជ្រើស៖ |
| Tap one to choose it. | ចុចលើមួយដើម្បីជ្រើសវា។ |
| Chosen | បានជ្រើស |
| Nothing on this list yet — add them in Ministries & contacts. | មិនទាន់មានអ្វីក្នុងបញ្ជីនេះទេ — បន្ថែមវានៅក្នុង កិច្ចការបម្រើ និងទំនាក់ទំនង។ |
| New on the schedule | ថ្មីនៅលើកាលវិភាគ |
| Change this | ផ្លាស់ប្តូរនេះ |
| What is it called? | តើវាឈ្មោះអ្វី? |
| Which outside ministry? | កិច្ចការបម្រើខាងក្រៅមួយណា? |
| Which base ministry? | កិច្ចការបម្រើក្នុងមូលដ្ឋានមួយណា? |
| Icon | រូបតំណាង |
| What, e.g. Lunch | អ្វី ឧ. អាហារថ្ងៃត្រង់ |
| The ministries teams serve with: who leads each one, where it is, who to call and when it can host a team. For staff only — teams never see the contacts. | កិច្ចការបម្រើដែលក្រុមនានាបម្រើជាមួយ៖ អ្នកណាដឹកនាំនីមួយៗ វានៅឯណា ត្រូវទាក់ទងអ្នកណា និងពេលណាវាអាចទទួលក្រុមបាន។ សម្រាប់បុគ្គលិកតែប៉ុណ្ណោះ — ក្រុមមិនដែលឃើញទំនាក់ទំនងទេ។ |
| Add an outside ministry… | បន្ថែមកិច្ចការបម្រើខាងក្រៅ… |
| Add a base ministry… | បន្ថែមកិច្ចការបម្រើក្នុងមូលដ្ឋាន… |
| The work of the base teams help with — each duty on its own. | ការងាររបស់មូលដ្ឋានដែលក្រុមជួយ — ការងារនីមួយៗដាច់ដោយឡែក។ |
| Add a work duty… | បន្ថែមការងារបម្រើ… |
| No set times — any time can be booked | គ្មានម៉ោងកំណត់ — អាចកក់បានគ្រប់ពេល |
| Changing its details | កំពុងផ្លាស់ប្តូរព័ត៌មានលម្អិតរបស់វា |
| Which list is it on? | តើវានៅក្នុងបញ្ជីមួយណា? |
| One of the Work duties | ការងារបម្រើមួយក្នុងចំណោមការងារទាំងនោះ |
| Role or Telegram (optional) | តួនាទី ឬ Telegram (មិនចាំបាច់) |
| No contacts yet. | មិនទាន់មានទំនាក់ទំនងទេ។ |
| No times set: a team can be booked any time. | មិនទាន់កំណត់ម៉ោង៖ អាចកក់ក្រុមបានគ្រប់ពេល។ |
| How many people at once (empty: no limit) | ចំនួនមនុស្សក្នុងពេលតែមួយ (ទទេ៖ គ្មានកំណត់) |
| Days it runs | ថ្ងៃដែលវាដំណើរការ |
| No schedule yet | មិនទាន់មានកាលវិភាគ |
| Changes to publish | មានការផ្លាស់ប្តូរដែលត្រូវផ្សាយ |
| Teams here or coming | ក្រុមដែលនៅទីនេះ ឬនឹងមក |
| {n} of {m} shown | បង្ហាញ {n} ក្នុងចំណោម {m} |
| Hide all | លាក់ទាំងអស់ |
| Show {team} on the calendar | បង្ហាញ {team} នៅលើប្រតិទិន |
| {n} more without dates yet — they are on Teams. | {n} ទៀតមិនទាន់មានកាលបរិច្ឆេទ — ពួកគេនៅក្នុង ក្រុម។ |
| Tick a team to show it on the calendar; tap its name to plan its days. A team leaves this list once its stay is over. | ធីកក្រុមមួយដើម្បីបង្ហាញវានៅលើប្រតិទិន ចុចលើឈ្មោះរបស់វាដើម្បីរៀបចំថ្ងៃរបស់វា។ ក្រុមមួយចេញពីបញ្ជីនេះនៅពេលការស្នាក់នៅរបស់វាចប់។ |
| No teams | គ្មានក្រុម |
| {n} visits | ការទៅលេង {n} |
| None of the teams you’re showing are here this day. | គ្មានក្រុមណាដែលអ្នកកំពុងបង្ហាញនៅទីនេះនៅថ្ងៃនេះទេ។ |
| Tick a team above to see its days here. | ធីកក្រុមមួយខាងលើដើម្បីមើលថ្ងៃរបស់វានៅទីនេះ។ |
| Nothing planned yet for the teams here. | មិនទាន់មានអ្វីរៀបចំសម្រាប់ក្រុមដែលនៅទីនេះទេ។ |
| Plan a team’s days: | រៀបចំថ្ងៃរបស់ក្រុម៖ |
| The team before | ក្រុមមុន |
| Switch team | ប្តូរក្រុម |
| The next team | ក្រុមបន្ទាប់ |
| Hi {ministry} team! 🙌 | សួស្តីក្រុម {ministry}! 🙌 |
| Outreach teams are planned to serve with {ministry} on these days: | ក្រុមបេសកកម្មត្រូវបានរៀបចំឲ្យបម្រើជាមួយ {ministry} នៅថ្ងៃទាំងនេះ៖ |
| Do these days and times work for you? Let us know if anything needs to change. | តើថ្ងៃ និងម៉ោងទាំងនេះសមស្របសម្រាប់អ្នកទេ? សូមប្រាប់យើង ប្រសិនបើមានអ្វីត្រូវផ្លាស់ប្តូរ។ |
| The ministries teams are booked with in the next eight weeks — drafts too, so you can ask before you publish. Send each one its days and ask if they work. | កិច្ចការបម្រើដែលក្រុមត្រូវបានកក់ជាមួយក្នុងរយៈពេលប្រាំបីសប្តាហ៍ខាងមុខ — រួមទាំងសេចក្តីព្រាង ដូច្នេះអ្នកអាចសួរមុនពេលផ្សាយ។ ផ្ញើថ្ងៃរបស់វាទៅនីមួយៗ ហើយសួរថាតើវាសមស្របឬទេ។ |
| No teams are booked with a ministry in the next eight weeks. | គ្មានក្រុមណាត្រូវបានកក់ជាមួយកិច្ចការបម្រើណាមួយក្នុងរយៈពេលប្រាំបីសប្តាហ៍ខាងមុខទេ។ |
| {n} not published yet — ask them before you publish. | {n} មិនទាន់ផ្សាយ — សួរពួកគេមុនពេលអ្នកផ្សាយ។ |
| Copied — paste it to them | បានចម្លង — បិទភ្ជាប់វាផ្ញើទៅពួកគេ |
| Teams coming to help | ក្រុមដែលនឹងមកជួយ |
| the next four weeks | បួនសប្តាហ៍ខាងមុខ |
| {n} more on the Calendar | {n} ទៀតនៅលើប្រតិទិន |
| Planned by Outreach Teams. Something doesn’t work? Talk to them. | រៀបចំដោយក្រុមបេសកកម្ម។ មានអ្វីមិនសមស្រប? សូមនិយាយជាមួយពួកគេ។ |
| Each ministry | កិច្ចការបម្រើនីមួយៗ |
| Tell ministries | ប្រាប់កិច្ចការបម្រើ |
| Sabbath | ថ្ងៃសប្ប័ទ |
| Arriving: {names} | មកដល់៖ {names} |
| Leaving: {names} | ចាកចេញ៖ {names} |

## 223. Birthdays from a team's passports (api.js, portal.html, 06-numbers-contract.js, 36-outreach.js, Dec 2026)

SR Hospitality sees the birthdays that fall while each team is here, read from the passports (only the day and month), so the base can celebrate. The team or staff can add or fix one on the portal's people list. "Passport" is លិខិតឆ្លងដែន.

| English | Khmer (draft) |
|---|---|
| Birthdays while they’re here | ថ្ងៃកំណើតពេលពួកគេនៅទីនេះ |
| No birthdays found during the teams’ stays yet. | មិនទាន់រកឃើញថ្ងៃកំណើតក្នុងអំឡុងពេលក្រុមស្នាក់នៅទេ។ |
| Today! | ថ្ងៃនេះ! |
| {team} has passports not read yet. | {team} មានលិខិតឆ្លងដែនមិនទាន់អាន។ |
| {n} teams have passports not read yet. | ក្រុម {n} មានលិខិតឆ្លងដែនមិនទាន់អាន។ |
| Find birthdays in the passports | រកថ្ងៃកំណើតក្នុងលិខិតឆ្លងដែន |
| Read from each team’s passports when they upload them — only the day and month are kept. The team can add or fix one on the portal. | អានពីលិខិតឆ្លងដែនរបស់ក្រុមនីមួយៗ នៅពេលពួកគេផ្ទុកឡើង — រក្សាទុកតែថ្ងៃ និងខែប៉ុណ្ណោះ។ ក្រុមអាចបន្ថែម ឬកែវានៅលើ Portal។ |
| Each team can add birthdays on the portal, on its list of people. | ក្រុមនីមួយៗអាចបន្ថែមថ្ងៃកំណើតនៅលើ Portal ក្នុងបញ្ជីឈ្មោះរបស់ខ្លួន។ |
| Reading the passports — open this again in a minute or two. | កំពុងអានលិខិតឆ្លងដែន — បើកនេះម្តងទៀតក្នុងមួយ ឬពីរនាទី។ |
| Nothing new to read. | គ្មានអ្វីថ្មីត្រូវអានទេ។ |
| Could not start — try again. | មិនអាចចាប់ផ្តើមបានទេ — សូមព្យាយាមម្តងទៀត។ |
| {name}’s birthday ({team}) | ថ្ងៃកំណើតរបស់ {name} ({team}) |
| {name}’s birthday | ថ្ងៃកំណើតរបស់ {name} |
| From their passport — tap to change | ពីលិខិតឆ្លងដែនរបស់ពួកគេ — ចុចដើម្បីផ្លាស់ប្តូរ |
| Tap to change | ចុចដើម្បីផ្លាស់ប្តូរ |
| Add {name}’s birthday | បន្ថែមថ្ងៃកំណើតរបស់ {name} |
| Found in a passport — who is this? | រកឃើញក្នុងលិខិតឆ្លងដែន — តើនេះជាអ្នកណា? |
| Who is it? | តើជាអ្នកណា? |
| {n} of {m} birthdays known | ដឹងថ្ងៃកំណើត {n} ក្នុងចំណោម {m} |
| We read them from the passports (only the day and month are kept) so the base can celebrate a birthday while you are here. | យើងអានវាពីលិខិតឆ្លងដែន (រក្សាទុកតែថ្ងៃ និងខែ) ដើម្បីឲ្យមូលដ្ឋានអាចអបអរថ្ងៃកំណើត ពេលអ្នកនៅទីនេះ។ |
| Add each person’s birthday so the base can celebrate it while you are here. | បន្ថែមថ្ងៃកំណើតរបស់ម្នាក់ៗ ដើម្បីឲ្យមូលដ្ឋានអាចអបអរវា ពេលអ្នកនៅទីនេះ។ |
| 1 passport still to read — the birthdays show here in a minute or two. | នៅសល់លិខិតឆ្លងដែន ១ ត្រូវអាន — ថ្ងៃកំណើតនឹងបង្ហាញនៅទីនេះក្នុងមួយ ឬពីរនាទី។ |
| {n} passports still to read — the birthdays show here in a minute or two. | នៅសល់លិខិតឆ្លងដែន {n} ត្រូវអាន — ថ្ងៃកំណើតនឹងបង្ហាញនៅទីនេះក្នុងមួយ ឬពីរនាទី។ |
| Read the passports again | អានលិខិតឆ្លងដែនម្តងទៀត |
| Birthday saved | បានរក្សាទុកថ្ងៃកំណើត |
| Birthday cleared | បានលុបថ្ងៃកំណើត |
| That date isn’t right. | កាលបរិច្ឆេទនោះមិនត្រឹមត្រូវទេ។ |
| Reading the passports — the birthdays show here in a minute or two. | កំពុងអានលិខិតឆ្លងដែន — ថ្ងៃកំណើតនឹងបង្ហាញនៅទីនេះក្នុងមួយ ឬពីរនាទី។ |
| No passports uploaded yet. | មិនទាន់មានលិខិតឆ្លងដែនផ្ទុកឡើងទេ។ |

## 226. A team’s own app, seen by staff from the portal (43-teamapp.js, portal.html, Dec 2026)

Portal staff open a real team’s GP app read only (“See their team app”), with everyone on the team marked as in the app or not yet. “App” here is the YWAM GP app on the phone.

| English | Khmer (draft) |
|---|---|
| You don’t work with this team’s application, so you can’t open its app. | អ្នកមិនបានធ្វើការជាមួយពាក្យសុំរបស់ក្រុមនេះទេ ដូច្នេះអ្នកមិនអាចបើកកម្មវិធីរបស់វាបានទេ។ |
| Could not open the team’s app — try again. | មិនអាចបើកកម្មវិធីរបស់ក្រុមបានទេ — សូមព្យាយាមម្តងទៀត។ |
| You’re seeing {team}’s app as they see it — their real dates, numbers and schedule. Nothing you change here is kept. | អ្នកកំពុងមើលកម្មវិធីរបស់ {team} ដូចដែលពួកគេមើលឃើញ — កាលបរិច្ឆេទ លេខ និងកាលវិភាគពិតរបស់ពួកគេ។ អ្វីដែលអ្នកផ្លាស់ប្តូរនៅទីនេះ មិនត្រូវបានរក្សាទុកទេ។ |
| {n} of {m} have joined the app | {n} ក្នុងចំណោម {m} បានចូលកម្មវិធីហើយ |
| Not in the app yet | មិនទាន់ចូលកម្មវិធីនៅឡើយ |
| See their team app | មើលកម្មវិធីក្រុមរបស់ពួកគេ |
| Show the link and who has joined | បង្ហាញតំណ និងអ្នកដែលបានចូលរួម |

## 227. Outreach schedules: a school’s days with one time, a team in groups, base ministries can take more, the calendar’s week (36-outreach.js, Dec 2026)

Drafts by Claude, not yet reviewed. "Group" here is a smaller part of a visiting team, not a small group or a ministry.

| English | Khmer (draft) |
|---|---|
| {n} already booked — that’s fine on the base | បានកក់រួចហើយ {n} នាក់ — មិនអីទេនៅលើមូលដ្ឋាន |
| Use its time: {times} | ប្រើម៉ោងរបស់វា៖ {times} |
| It runs {when}. Pick the days your team goes below — nothing is added for you. | វាដំណើរការ {when}។ ជ្រើសរើសថ្ងៃដែលក្រុមរបស់អ្នកទៅ នៅខាងក្រោម — គ្មានអ្វីត្រូវបានបន្ថែមឲ្យអ្នកដោយស្វ័យប្រវត្តិទេ។ |
| Who goes? | នរណាទៅ? |
| Whole team | ក្រុមទាំងមូល |
| Group {n} | ក្រុមទី {n} |
| Split the team into groups | បែងចែកក្រុមជាក្រុមតូចៗ |
| How many groups? The team is shared out evenly — change any name or size. | ប៉ុន្មានក្រុម? ក្រុមត្រូវបានចែកស្មើៗគ្នា — អ្នកអាចប្តូរឈ្មោះ ឬចំនួនណាមួយបាន។ |
| {n} groups | {n} ក្រុម |
| Group name | ឈ្មោះក្រុម |
| How many in it | ចំនួនមនុស្សក្នុងក្រុម |
| Another group | ក្រុមមួយទៀត |
| The groups add up to {n} of {size} people | ក្រុមទាំងអស់មានសរុប {n} ក្នុងចំណោម {size} នាក់ |
| The groups add up to {n} people | ក្រុមទាំងអស់មានសរុប {n} នាក់ |
| Save the groups | រក្សាទុកក្រុម |
| Back to one team (no groups) | ត្រឡប់ទៅជាក្រុមតែមួយវិញ (គ្មានក្រុមតូចៗ) |
| One team · {n} people | ក្រុមតែមួយ · {n} នាក់ |
| One team | ក្រុមតែមួយ |
| Split into groups | បែងចែកជាក្រុមតូចៗ |
| Change the groups | ប្តូរក្រុម |
| Back to one team? Visits planned for a group become the whole team’s. | ត្រឡប់ទៅជាក្រុមតែមួយវិញ? ការទៅលេងដែលបានគ្រោងសម្រាប់ក្រុមតូចមួយ នឹងក្លាយជារបស់ក្រុមទាំងមូល។ |
| Only one group — save it anyway? | មានតែក្រុមមួយ — រក្សាទុកដដែលឬ? |
| Groups saved — pick a group when you add a visit | បានរក្សាទុកក្រុម — ជ្រើសរើសក្រុមមួយ ពេលអ្នកបន្ថែមការទៅលេង |
| Other days, at another time | ថ្ងៃផ្សេងទៀត នៅម៉ោងផ្សេង |
| Tick every day it runs | គូសធីកគ្រប់ថ្ងៃដែលវាដំណើរការ |
| One time for all of them — the same every week. | ម៉ោងតែមួយសម្រាប់ថ្ងៃទាំងអស់ — ដូចគ្នារៀងរាល់សប្តាហ៍។ |
| Some days at a different time | ថ្ងៃខ្លះនៅម៉ោងផ្សេង |
| Like LTN’s schools: each with where it is, the days it runs and its time. When you plan a team, you’ll see them — you still pick the team’s own days. | ដូចជាសាលារបស់ LTN៖ នីមួយៗមានទីតាំង ថ្ងៃដែលវាដំណើរការ និងម៉ោងរបស់វា។ ពេលអ្នករៀបចំផែនការក្រុម អ្នកនឹងឃើញវា — អ្នកនៅតែជ្រើសរើសថ្ងៃរបស់ក្រុមខ្លួនឯង។ |
| When it can host a team | ពេលដែលវាអាចទទួលក្រុមបាន |
| A school or place | សាលា ឬទីកន្លែងមួយ |
| {where}: the time needs an end after its start. | {where}៖ ម៉ោងបញ្ចប់ត្រូវតែក្រោយម៉ោងចាប់ផ្តើម។ |
| Each team in its own colour. Tap a visit to open it. On a phone, slide the week sideways. | ក្រុមនីមួយៗមានពណ៌ផ្ទាល់ខ្លួន។ ចុចលើការទៅលេងដើម្បីបើកវា។ នៅលើទូរស័ព្ទ រុញសប្តាហ៍ទៅឆ្វេងស្តាំ។ |

## 228. Secret Santa and the days till Christmas (20-game.js, Dec 2026)

A big button on My Home in December: each staff member spins once (like a slot machine) and gets one person on the staff team to buy a small gift for, in secret. "Draw" means drawing a name by lot. `${n}` is a price in US dollars.

| English | Khmer (draft) |
|---|---|
| Secret Santa | សាន់តាសម្ងាត់ |
| Merry Christmas! | រីករាយបុណ្យណូអែល! |
| 1 day till Christmas | នៅសល់ ១ ថ្ងៃទៀតដល់បុណ្យណូអែល |
| {n} days till Christmas | នៅសល់ {n} ថ្ងៃទៀតដល់បុណ្យណូអែល |
| You’ve drawn your person — tap to see who | អ្នកបានចាប់ឆ្នោតហើយ — ចុចដើម្បីមើលថាជាអ្នកណា |
| Tap to draw your person · a gift of ${n} at most | ចុចដើម្បីចាប់ឆ្នោតរកមនុស្សរបស់អ្នក · អំណោយច្រើនបំផុត ${n} |
| You are Secret Santa for | អ្នកជាសាន់តាសម្ងាត់របស់ |
| Locked in — this is your person. | បានកំណត់រួចហើយ — នេះជាមនុស្សរបស់អ្នក។ |
| Buy them a gift of ${n} at most, and keep it a secret! | ទិញអំណោយឲ្យគាត់ច្រើនបំផុត ${n} ហើយរក្សាជាការសម្ងាត់! |
| Everyone on our staff team draws one person to buy a small gift for. Spin to find out who you get! | បុគ្គលិកម្នាក់ៗចាប់ឆ្នោតបានមនុស្សម្នាក់ ដើម្បីទិញអំណោយតូចមួយឲ្យ។ បង្វិលដើម្បីដឹងថាអ្នកបានអ្នកណា! |
| Spinning… | កំពុងបង្វិល… |
| Spin! | បង្វិល! |
| A gift of ${n} at most | អំណោយច្រើនបំផុត ${n} |
| Keep it a secret | រក្សាជាការសម្ងាត់ |
| Draw by {date} | ចាប់ឆ្នោតត្រឹម {date} |
| {n} of {m} have drawn | {n} នាក់ក្នុងចំណោម {m} នាក់បានចាប់ឆ្នោតហើយ |
| Not drawn yet ({n}) | មិនទាន់ចាប់ឆ្នោត ({n}) |
| You got {name}! | អ្នកបាន {name}! |
| Secret Santa isn’t open right now. | សាន់តាសម្ងាត់មិនទាន់បើកនៅពេលនេះទេ។ |
| Could not draw — try again. | មិនអាចចាប់ឆ្នោតបានទេ — សូមព្យាយាមម្តងទៀត។ |

## 229. Outreach schedules: several teams at once from the calendar, the sliding team bar, details on hover or a long press (36-outreach.js, Dec 2026)

Drafts by Claude, not yet reviewed. "Visit" is a team going to a ministry.

| English | Khmer (draft) |
|---|---|
| Also add the same to | បន្ថែមដូចគ្នានេះទៅ |
| Also add a copy to | បន្ថែមច្បាប់ចម្លងទៅ |
| For things the teams share — each team gets its own copy, to change later on its own. | សម្រាប់អ្វីដែលក្រុមនានាធ្វើរួមគ្នា — ក្រុមនីមួយៗទទួលបានច្បាប់ចម្លងផ្ទាល់ខ្លួន ដែលអាចកែប្រែពេលក្រោយដោយឡែក។ |
| Saved for {n} teams | បានរក្សាទុកសម្រាប់ {n} ក្រុម |
| Tick to show a team; tap its name to open its schedule. Slide for more. | គូសធីកដើម្បីបង្ហាញក្រុម។ ចុចលើឈ្មោះដើម្បីបើកកាលវិភាគរបស់វា។ រុញដើម្បីមើលបន្ថែម។ |
| Add a visit this day | បន្ថែមការទៅលេងនៅថ្ងៃនេះ |
| Open a team’s schedule: | បើកកាលវិភាគរបស់ក្រុម៖ |
| Draft — not published yet | សេចក្តីព្រាង — មិនទាន់បានផ្សព្វផ្សាយនៅឡើយ |
| Each team in its own colour. Tap a visit to change it; tap an empty time to add one. Hover, or press and hold, to see its details. | ក្រុមនីមួយៗមានពណ៌ផ្ទាល់ខ្លួន។ ចុចលើការទៅលេងដើម្បីកែប្រែ ចុចលើម៉ោងទំនេរដើម្បីបន្ថែម។ ដាក់កណ្តុរលើ ឬចុចសង្កត់ ដើម្បីមើលព័ត៌មានលម្អិត។ |
| {team}’s schedule | កាលវិភាគរបស់ {team} |
| For which team? | សម្រាប់ក្រុមណា? |

## 230. Outreach: swiping between teams, the week in its own scrolling box, the team app’s calendar (36-outreach.js, 43-teamapp.js, Dec 2026)

Drafts by Claude, not yet reviewed.

| English | Khmer (draft) |
|---|---|
| Swipe left or right to go to the next team | អូសទៅឆ្វេង ឬស្តាំ ដើម្បីទៅក្រុមបន្ទាប់ |
| Tap something on the week to see it here. | ចុចលើអ្វីមួយក្នុងសប្តាហ៍ ដើម្បីមើលវានៅទីនេះ។ |

## 231. GPDTS → Finances: how the money came in (Dec 2026)

The four choices for where a payment came in. ABA and Subsplash are names and stay as they are. The school keeps its own ABA account and cash box for fees and later hands them to the base in one go; "Base ABA/Cash" is money already given to the base.

| English | Khmer (draft) |
|---|---|
| DTS ABA | ABA របស់ DTS |
| DTS Cash | សាច់ប្រាក់ DTS |
| Base ABA/Cash | ABA/សាច់ប្រាក់របស់មូលដ្ឋាន |
| Subsplash/US | Subsplash/អាមេរិក (the US account) |
| Say how it came in: DTS ABA, DTS Cash, Base ABA/Cash or Subsplash/US. | សូមប្រាប់ថាវាចូលមកតាមរបៀបណា៖ ABA របស់ DTS, សាច់ប្រាក់ DTS, ABA/សាច់ប្រាក់របស់មូលដ្ឋាន ឬ Subsplash/US។ |
## 232. The scavenger hunt in a team’s app, and Outreach Teams’ tool for it (43-teamapp.js, 36-outreach.js, Dec 2026)

A team’s list of places in town to find and things to try in Khmer; the hunt’s own items carry their Khmer in the list itself. Unreviewed drafts.

| English | Draft Khmer |
|---|---|
| Scavenger hunt | ល្បែងស្វែងរក |
| Hunt | ស្វែងរក |
| Found by {name} | {name} បានរកឃើញ |
| Found | បានរកឃើញ |
| See the photo | មើលរូបថត |
| Teams edition | សម្រាប់ក្រុម |
| {n} of {m} found | រកឃើញ {n} ក្នុងចំណោម {m} |
| You found them all! Well done, team! | អ្នករកឃើញទាំងអស់ហើយ! ល្អណាស់ ក្រុម! |
| Find each one around town together. Tick it when you have — add a photo if you like. Everyone on your team sees the same list. | រកមួយៗនៅក្នុងទីក្រុងជាមួយគ្នា។ ធីកវានៅពេលរកឃើញ — ថែមរូបថតបើចង់។ មនុស្សគ្រប់គ្នាក្នុងក្រុមឃើញបញ្ជីដូចគ្នា។ |
| Places to find | កន្លែងដែលត្រូវរក |
| Try it in Khmer | សាកនិយាយជាភាសាខ្មែរ |
| Untick it? Its photo goes too. | ដោះធីកវាចេញ? រូបថតរបស់វាក៏ត្រូវលុបដែរ។ |
| Saving the photo… | កំពុងរក្សាទុករូបថត… |
| That photo could not be read. | មិនអាចអានរូបថតនោះបានទេ។ |
| That photo is too big. | រូបថតនោះធំពេក។ |
| Remove this photo? The item stays ticked. | លុបរូបថតនេះ? វានៅតែបានធីក។ |
| The scavenger hunt in each team’s app: places in town to find and things to try in Khmer. Here is how far each team has got. | ល្បែងស្វែងរកនៅក្នុងកម្មវិធីរបស់ក្រុមនីមួយៗ៖ កន្លែងក្នុងទីក្រុងដែលត្រូវរក និងអ្វីដែលត្រូវសាកជាភាសាខ្មែរ។ នេះគឺជាដំណើររបស់ក្រុមនីមួយៗ។ |
| No teams here or coming yet. | មិនទាន់មានក្រុមនៅទីនេះ ឬកំពុងមកនៅឡើយទេ។ |
| the base’s sheet | សន្លឹករបស់មូលដ្ឋាន |
| Change the list | ផ្លាស់ប្ដូរបញ្ជី |
| Change the scavenger hunt | ផ្លាស់ប្ដូរល្បែងស្វែងរក |
| Each thing: what to find or do, its Khmer, and a tip (the words to say). Every team’s app follows at once. | រឿងនីមួយៗ៖ អ្វីដែលត្រូវរក ឬធ្វើ ភាសាខ្មែររបស់វា និងគន្លឹះ (ពាក្យដែលត្រូវនិយាយ)។ កម្មវិធីរបស់ក្រុមទាំងអស់ធ្វើតាមភ្លាមៗ។ |
| A place to find | កន្លែងដែលត្រូវរក |
| e.g. A fruit vendor | ឧ. អ្នកលក់ផ្លែឈើ |
| In Khmer (optional) | ជាភាសាខ្មែរ (ស្រេចចិត្ត) |
| A tip, e.g. the words to say (optional) | គន្លឹះ ឧ. ពាក្យដែលត្រូវនិយាយ (ស្រេចចិត្ត) |
| A tip (optional) | គន្លឹះ (ស្រេចចិត្ត) |
| Back to the base’s sheet | ត្រឡប់ទៅសន្លឹករបស់មូលដ្ឋាន |
| Keep at least one thing on the list. | ទុកយ៉ាងហោចណាស់មួយនៅក្នុងបញ្ជី។ |
| Go back to the base’s own sheet? The changes here go. | ត្រឡប់ទៅសន្លឹករបស់មូលដ្ឋានវិញ? ការផ្លាស់ប្ដូរនៅទីនេះនឹងបាត់។ |
| How far each team has got, and the list | ដំណើររបស់ក្រុមនីមួយៗ និងបញ្ជី |

## 233. Secret Santa: a fresh start on Tuesday with a countdown, and who is here for Christmas (20-game.js, Dec 2026)

Unreviewed drafts.

| English | Draft Khmer |
|---|---|
| Starts {date} · {n} | ចាប់ផ្ដើម {date} · {n} |
| Campus staff and YAP draw — tap to say who’s here for Christmas | បុគ្គលិកបរិវេណ និង YAP ចាប់ឆ្នោត — ចុចដើម្បីប្រាប់ថាអ្នកណានៅទីនេះពេលបុណ្យណូអែល |
| Your person won’t be here for Christmas — tap to draw again | មនុស្សរបស់អ្នកនឹងមិននៅទីនេះពេលបុណ្យណូអែលទេ — ចុចដើម្បីចាប់ឆ្នោតម្ដងទៀត |
| The draw opens {date} | ការចាប់ឆ្នោតបើកនៅ {date} |
| Campus staff and YAP who are here for Christmas each draw one person to buy a small gift for. Come back then and spin! | បុគ្គលិកបរិវេណ និង YAP ដែលនៅទីនេះពេលបុណ្យណូអែល ម្នាក់ៗចាប់ឆ្នោតយកមនុស្សម្នាក់ដើម្បីទិញអំណោយតូចមួយឲ្យ។ ត្រឡប់មកវិញនៅពេលនោះ ហើយបង្វិល! |
| Campus staff and YAP draw one person each. Below, say who is here for Christmas. | បុគ្គលិកបរិវេណ និង YAP ម្នាក់ៗចាប់ឆ្នោតយកមនុស្សម្នាក់។ ខាងក្រោម សូមប្រាប់ថាអ្នកណានៅទីនេះពេលបុណ្យណូអែល។ |
| The person you drew won’t be here for Christmas — spin again for someone new. | មនុស្សដែលអ្នកចាប់បាន នឹងមិននៅទីនេះពេលបុណ្យណូអែលទេ — បង្វិលម្ដងទៀតដើម្បីបានមនុស្សថ្មី។ |
| Campus staff and YAP who are here for Christmas each draw one person to buy a small gift for. Spin to find out who you get! | បុគ្គលិកបរិវេណ និង YAP ដែលនៅទីនេះពេលបុណ្យណូអែល ម្នាក់ៗចាប់ឆ្នោតយកមនុស្សម្នាក់ដើម្បីទិញអំណោយតូចមួយឲ្យ។ បង្វិលដើម្បីដឹងថាអ្នកបានអ្នកណា! |
| {m} people in the draw | មនុស្ស {m} នាក់ក្នុងការចាប់ឆ្នោត |
| {n} days to go | នៅសល់ {n} ថ្ងៃទៀត |
| 1 day to go | នៅសល់ ១ ថ្ងៃទៀត |
| {n} hours to go | នៅសល់ {n} ម៉ោងទៀត |
| Almost time! | ជិតដល់ម៉ោងហើយ! |
| days | ថ្ងៃ |
| minutes | នាទី |
| seconds | វិនាទី |
| Who’s here for Christmas ({n}) | អ្នកដែលនៅទីនេះពេលបុណ្យណូអែល ({n}) |
| Campus staff and YAP are in. Untick anyone who won’t be here — whoever drew them draws again. Tick anyone else who should join. | បុគ្គលិកបរិវេណ និង YAP ចូលរួម។ ដោះធីកអ្នកណាដែលនឹងមិននៅទីនេះ — អ្នកដែលចាប់បានគេនឹងចាប់ម្ដងទៀត។ ធីកអ្នកផ្សេងទៀតដែលគួរចូលរួម។ |
| away for Christmas | មិននៅពេលបុណ្យណូអែល |
| added | បានបន្ថែម |
| not campus staff or YAP | មិនមែនបុគ្គលិកបរិវេណ ឬ YAP |
| {name} is in | {name} ចូលរួម |
| {name} is out this Christmas | {name} មិនចូលរួមបុណ្យណូអែលនេះទេ |
| The draw opens {date}. | ការចាប់ឆ្នោតបើកនៅ {date}។ |

## 234. Outreach: update every team's schedule at once (36-outreach.js, Dec 2026)

Unreviewed drafts.

| English | Draft Khmer |
|---|---|
| Every team can see its latest schedule. | ក្រុមនីមួយៗអាចមើលឃើញកាលវិភាគចុងក្រោយរបស់ខ្លួន។ |
| {n} teams have changes they can’t see yet | ក្រុម {n} មានការផ្លាស់ប្ដូរដែលពួកគេមិនទាន់ឃើញ |
| Update all teams’ schedules | ធ្វើបច្ចុប្បន្នភាពកាលវិភាគក្រុមទាំងអស់ |
| Publish the schedules of {n} teams? Each team sees its days at once, and the ministries they visit are told. | ផ្សព្វផ្សាយកាលវិភាគរបស់ក្រុម {n}? ក្រុមនីមួយៗឃើញថ្ងៃរបស់ខ្លួនភ្លាមៗ ហើយកិច្ចការបម្រើដែលពួកគេទៅលេងនឹងត្រូវបានជូនដំណឹង។ |
| {n} teams’ schedules updated | បានធ្វើបច្ចុប្បន្នភាពកាលវិភាគរបស់ក្រុម {n} |

## 235. The scavenger hunt as a race between small groups (43-teamapp.js, Dec 2026)

The group names (Lotus, Mango…) are said in Khmer when the app is. Unreviewed drafts.

| English | Draft Khmer |
|---|---|
| Your group found them all! | ក្រុមរបស់អ្នករកឃើញទាំងអស់ហើយ! |
| Your group’s list: tick each find and take a selfie there for the extra points. Everyone sees the photos come in. | បញ្ជីរបស់ក្រុមអ្នក៖ ធីករឿងនីមួយៗដែលរកឃើញ ហើយថតរូបសែលហ្វីនៅទីនោះ ដើម្បីបានពិន្ទុបន្ថែម។ មនុស្សគ្រប់គ្នាឃើញរូបថតដែលផ្ញើចូល។ |
| Make it a race | ធ្វើជាការប្រកួត |
| Split the team into groups of 4–5 — a guy in each where we can — start a timer, and see which group finds everything first. Points for every find, and more with a selfie. | បែងចែកក្រុមជាក្រុមតូចៗ ៤–៥ នាក់ — មានប្រុសម្នាក់ក្នុងក្រុមនីមួយៗបើអាច — ចាប់ផ្ដើមម៉ោង ហើយមើលថាក្រុមណារកឃើញទាំងអស់មុនគេ។ ពិន្ទុសម្រាប់ការរកឃើញនីមួយៗ និងបន្ថែមទៀតជាមួយរូបសែលហ្វី។ |
| Make the groups | បង្កើតក្រុម |
| The race | ការប្រកួត |
| Your group: | ក្រុមរបស់អ្នក៖ |
| Tap the group to move them to. | ចុចលើក្រុមដែលត្រូវផ្លាស់ពួកគេទៅ។ |
| Tap someone to move them to another group. | ចុចលើនរណាម្នាក់ដើម្បីផ្លាស់ពួកគេទៅក្រុមផ្សេង។ |
| Your leader will start the race. Get ready! | អ្នកដឹកនាំរបស់អ្នកនឹងចាប់ផ្ដើមការប្រកួត។ ត្រៀមខ្លួន! |
| Not in a group yet: {names} | មិនទាន់នៅក្នុងក្រុមទេ៖ {names} |
| Shuffle again | ច្របល់ម្ដងទៀត |
| How long? | រយៈពេលប៉ុន្មាន? |
| Start the race | ចាប់ផ្ដើមការប្រកួត |
| Time left | ពេលនៅសល់ |
| {name} win! | {name} ឈ្នះ! |
| That’s your group — well done! | នោះជាក្រុមរបស់អ្នក — ល្អណាស់! |
| The race is over. | ការប្រកួតបានបញ្ចប់។ |
| You’re not in a group — ask your leader to put you in one. | អ្នកមិននៅក្នុងក្រុមទេ — សុំអ្នកដឹកនាំដាក់អ្នកក្នុងក្រុមមួយ។ |
| Leaderboard | តារាងពិន្ទុ |
| {a} points a find, +{b} with a photo, +{c} for finding everything. The first group to finish wins. | {a} ពិន្ទុក្នុងមួយការរកឃើញ +{b} ជាមួយរូបថត +{c} សម្រាប់ការរកឃើញទាំងអស់។ ក្រុមដែលបញ្ចប់មុនគេជាអ្នកឈ្នះ។ |
| Live from the groups | ផ្ទាល់ពីក្រុមនានា |
| Finds and selfies show here as they come in. | ការរកឃើញ និងរូបសែលហ្វីបង្ហាញនៅទីនេះនៅពេលពួកវាចូលមក។ |
| End the race now | បញ្ចប់ការប្រកួតឥឡូវនេះ |
| Race again | ប្រកួតម្ដងទៀត |
| New groups | ក្រុមថ្មី |
| Only your team leader can do that. | មានតែអ្នកដឹកនាំក្រុមរបស់អ្នកទេដែលអាចធ្វើបាន។ |
| The race is on — end it first. | ការប្រកួតកំពុងដំណើរការ — បញ្ចប់វាជាមុនសិន។ |
| Make the groups first. | បង្កើតក្រុមជាមុនសិន។ |
| The race isn’t on. | ការប្រកួតមិនកំពុងដំណើរការទេ។ |
| Make new groups? Everyone is shuffled again. | បង្កើតក្រុមថ្មី? មនុស្សគ្រប់គ្នានឹងត្រូវច្របល់ម្ដងទៀត។ |
| Start the race now? Everyone’s timer starts — {time}. | ចាប់ផ្ដើមការប្រកួតឥឡូវនេះ? ម៉ោងរបស់មនុស្សគ្រប់គ្នាចាប់ផ្ដើម — {time}។ |
| Go! The race has started. | ទៅ! ការប្រកួតបានចាប់ផ្ដើមហើយ។ |
| End the race for everyone now? | បញ្ចប់ការប្រកួតសម្រាប់មនុស្សគ្រប់គ្នាឥឡូវនេះ? |
| Race again with the same groups? The points start from zero. | ប្រកួតម្ដងទៀតជាមួយក្រុមដដែល? ពិន្ទុចាប់ផ្ដើមពីសូន្យ។ |
| Race on | កំពុងប្រកួត |
| {name} leads with {n} | {name} នាំមុខដោយ {n} |
| {name} won | {name} បានឈ្នះ |
| Race over | ការប្រកួតបានបញ្ចប់ |
| {n} groups ready | ក្រុម {n} រួចរាល់ |
| Mango | ស្វាយ |
| Tuk-tuk | តុកតុក |
| Coconut | ដូង |
| Lantern | គោម |
| Durian | ធុរេន |

## 236. Outreach: every week at the base on the all-teams calendar (36-outreach.js, Dec 2026)

Unreviewed draft.

| English | Draft Khmer |
|---|---|
| In grey: what happens at the base every week — meals, chores, worship, intercession, Community Night. | ពណ៌ប្រផេះ៖ អ្វីដែលកើតឡើងនៅមូលដ្ឋានរៀងរាល់សប្ដាហ៍ — អាហារ ការងារផ្ទះ ការថ្វាយបង្គំ ការអធិស្ឋានអង្វរ និង Community Night។ |

## 237. Outreach: several work duties at once, a number for each (36-outreach.js, Dec 2026)

A new visit on a team's outreach schedule can take more than one of the Work duties (Media, Cafe, Hospitality, Kitchen), each with how many people go; it is saved as one visit a duty. Unreviewed draft.

| English | Draft Khmer |
|---|---|
| Tap more than one to send people to several duties at once, each with its own number. | ចុចលើច្រើនជាងមួយ ដើម្បីបញ្ជូនមនុស្សទៅការងារច្រើនក្នុងពេលតែមួយ ដោយមានចំនួនរៀងៗខ្លួន។ |
| {n} work duties | ការងារ {n} |
| How many on each duty? | ប៉ុន្មាននាក់សម្រាប់ការងារនីមួយៗ? |
| People on {duty} | មនុស្សនៅ {duty} |
| Saved as {n} visits at the same time — each can be changed later on its own. | រក្សាទុកជា {n} ដំណើរ នៅពេលតែមួយ — អាចកែនីមួយៗដោយឡែកបាននៅពេលក្រោយ។ |
| {n} work duties added | បានបន្ថែមការងារ {n} |

## 238. SR Ministries: a school's own team, what happened, bringing numbers in from a spreadsheet (38-srmin.js, Dec 2026)

Unreviewed draft. Sry Noi, LTN and Ponlork School's quarterly book. The spreadsheet headings (Year, Quarter, School…) stay in English inside the Khmer, as they are what the sheet must say.

| English | Draft Khmer |
|---|---|
| Bring in from a spreadsheet | នាំចូលពីតារាងទិន្នន័យ |
| Download {year} as a spreadsheet | ទាញយកឆ្នាំ {year} ជាតារាងទិន្នន័យ |
| What happened | អ្វីដែលបានកើតឡើង |
| Teachers & staff | គ្រូ និងបុគ្គលិក |
| Count each teacher or volunteer once — at their school above, or here if they serve across the whole ministry. | រាប់គ្រូ ឬអ្នកស្ម័គ្រចិត្តម្នាក់ៗតែម្ដង — នៅសាលារបស់គាត់ខាងលើ ឬនៅទីនេះ បើគាត់បម្រើទូទាំងកិច្ចការបម្រើទាំងមូល។ |
| Staff (whole ministry) | បុគ្គលិក (កិច្ចការបម្រើទាំងមូល) |
| Volunteers (whole ministry) | អ្នកស្ម័គ្រចិត្ត (កិច្ចការបម្រើទាំងមូល) |
| What happened this quarter (optional) | អ្វីដែលបានកើតឡើងក្នុងត្រីមាសនេះ (មិនចាំបាច់) |
| Events, stories, answers to prayer… | ព្រឹត្តិការណ៍ រឿងរ៉ាវ ចម្លើយនៃការអធិស្ឋាន… |
| {t} teachers & staff · {v} volunteers | គ្រូ និងបុគ្គលិក {t} · អ្នកស្ម័គ្រចិត្ត {v} |
| Each school, and each place you serve like a village children’s ministry. | សាលានីមួយៗ និងកន្លែងនីមួយៗដែលអ្នកបម្រើ ដូចជាកិច្ចការបម្រើកុមារនៅភូមិ។ |
| Who leads it (optional) | អ្នកដឹកនាំ (មិនចាំបាច់) |
| Classes and levels (optional) | ថ្នាក់ និងកម្រិត (មិនចាំបាច់) |
| e.g. Preschool to Level 5 | ឧ. មត្តេយ្យ ដល់កម្រិតទី ៥ |
| That would be more than 10 age groups — match the spreadsheet’s age groups to ours first. | នោះនឹងលើសពី ១០ ក្រុមអាយុ — សូមផ្គូផ្គងក្រុមអាយុក្នុងតារាងទិន្នន័យ ឲ្យដូចក្រុមអាយុរបស់យើងជាមុនសិន។ |
| One of those quarters can’t be entered yet. | ត្រីមាសមួយក្នុងចំណោមនោះ មិនទាន់អាចបញ្ចូលបានទេ។ |
| Row {n}: no year or quarter | ជួរទី {n}៖ គ្មានឆ្នាំ ឬត្រីមាស |
| Row {n}: {q} hasn’t come yet | ជួរទី {n}៖ {q} មិនទាន់មកដល់ទេ |
| Row {n}: a number that isn’t one was left as 0 | ជួរទី {n}៖ អ្វីដែលមិនមែនជាលេខ ត្រូវបានទុកជា 0 |
| All ages | គ្រប់អាយុ |
| Copy the rows from your spreadsheet (or open a CSV and copy all of it) and paste them here. The first row must be the headings: Year, Quarter, School, Age group, Boys, Girls — and if you have them, Teachers, Volunteers, Salvations, Healings, What happened. | ចម្លងជួរពីតារាងទិន្នន័យរបស់អ្នក (ឬបើកឯកសារ CSV ហើយចម្លងទាំងអស់) ហើយបិទភ្ជាប់នៅទីនេះ។ ជួរទីមួយត្រូវតែជាចំណងជើង៖ Year, Quarter, School, Age group, Boys, Girls — ហើយបើមាន Teachers, Volunteers, Salvations, Healings, What happened។ |
| Download a template with our schools and age groups | ទាញយកគំរូ ដែលមានសាលា និងក្រុមអាយុរបស់យើង |
| Check it | ពិនិត្យមើល |
| Nothing to read yet — paste the headings and at least one row. | មិនទាន់មានអ្វីត្រូវអានទេ — សូមបិទភ្ជាប់ចំណងជើង និងយ៉ាងហោចណាស់មួយជួរ។ |
| The first row needs the headings, with Year and Quarter. | ជួរទីមួយត្រូវមានចំណងជើង រួមទាំង Year និង Quarter។ |
| {n} quarters found | រកឃើញ {n} ត្រីមាស |
| replaces what is there | ជំនួសអ្វីដែលមានស្រាប់ |
| New schools to add: | សាលាថ្មីដែលត្រូវបន្ថែម៖ |
| New age groups to add: | ក្រុមអាយុថ្មីដែលត្រូវបន្ថែម៖ |
| {n} rows to look at | មាន {n} ជួរដែលត្រូវពិនិត្យ |
| Bring in {n} quarters | នាំចូល {n} ត្រីមាស |
| Could not download | មិនអាចទាញយកបានទេ |
| This replaces what was entered for {list}. Bring it in? | នេះនឹងជំនួសអ្វីដែលបានបញ្ចូលសម្រាប់ {list}។ នាំចូលឬ? |
| {n} quarters brought in | បាននាំចូល {n} ត្រីមាស |

## 239. A team's outreach: 12-hour times and where the day is now (43-teamapp.js, Dec 2026)

Unreviewed draft. The label on the line across today in the team's week, and in today's list.

| English | Draft Khmer |
|---|---|
| Now · {time} | ឥឡូវ · {time} |

## 240. A team's legal-documents link: only Outreach Teams staff or an admin make it (portal.html, Dec 2026)

Shown on a team's portal dashboard (the leader) and on the staff record's signing-link card. "outreach teams staff" = the Outreach Teams ministry's people.

| English | Draft Khmer |
|---|---|
| A signing link was made on {date}. | តំណសម្រាប់ចុះហត្ថលេខាត្រូវបានបង្កើតនៅថ្ងៃ {date}។ |
| Our outreach teams staff sent you this link — ask them if you need it again. | បុគ្គលិកក្រុមផ្សព្វផ្សាយរបស់យើងបានផ្ញើតំណនេះមកអ្នក — សូមសួរពួកគេ ប្រសិនបើអ្នកត្រូវការវាម្តងទៀត។ |
| Our outreach teams staff will send you this link once you’re getting ready to come. | បុគ្គលិកក្រុមផ្សព្វផ្សាយរបស់យើងនឹងផ្ញើតំណនេះមកអ្នក នៅពេលអ្នកកំពុងរៀបចំមក។ |
| Only the outreach teams staff or an admin can make this link. | មានតែបុគ្គលិកក្រុមផ្សព្វផ្សាយ ឬអ្នកគ្រប់គ្រងប៉ុណ្ណោះ ដែលអាចបង្កើតតំណនេះបាន។ |
| See who has signed | មើលអ្នកដែលបានចុះហត្ថលេខា |

## 241. Weekly schedules: which team each name is with, and Next box (duty.js, 07-health-leave.js, Dec 2026)

"Teams:" heads the line under a schedule saying what each team's letters stand for ("EC Example Church"). "Next box" moves the name picker on to the next chore or meal.

| English | Draft Khmer |
|---|---|
| Teams: | ក្រុម៖ |
| Next box | ប្រអប់បន្ទាប់ |

## 242. The staff scavenger hunt: Admin → Scavenger hunt, who is playing (43-teamapp.js, Dec 2026)

An admin picks which staff play a scavenger hunt race; only those staff see it, in their ☰ menu. "Staff edition" sits under the title, as "Teams edition" does for teams.

| English | Draft Khmer |
|---|---|
| Staff edition | ជំនាន់សម្រាប់បុគ្គលិក |
| The list for the race. Once it starts, your group ticks each find here and takes a selfie there for extra points. | បញ្ជីសម្រាប់ការប្រណាំង។ ពេលចាប់ផ្តើម ក្រុមរបស់អ្នកគូសធីករបស់ដែលរកឃើញនៅទីនេះ ហើយថតរូបសែលហ្វីនៅទីនោះ ដើម្បីបានពិន្ទុបន្ថែម។ |
| You’re playing! An admin will make the groups and start the race. | អ្នកកំពុងលេង! អ្នកគ្រប់គ្រងនឹងបង្កើតក្រុម ហើយចាប់ផ្តើមការប្រណាំង។ |
| Choose who is playing first — then make the groups. | សូមជ្រើសរើសអ្នកលេងជាមុនសិន — បន្ទាប់មកបង្កើតក្រុម។ |
| Choose the players first. | សូមជ្រើសរើសអ្នកលេងជាមុនសិន។ |
| You’re not playing in this hunt. | អ្នកមិនបានចូលលេងការស្វែងរកនេះទេ។ |
| Who is playing | អ្នកដែលចូលលេង |
| The race is on — end it to change who is playing. | ការប្រណាំងកំពុងដំណើរការ — សូមបញ្ចប់វាសិន ដើម្បីប្តូរអ្នកលេង។ |
| Nobody yet. Choose the staff who will play — only they see the hunt. | មិនទាន់មាននរណាម្នាក់ទេ។ សូមជ្រើសរើសបុគ្គលិកដែលនឹងលេង — មានតែពួកគេទេដែលឃើញការស្វែងរកនេះ។ |
| Change who is playing | ប្តូរអ្នកលេង |
| Choose the players | ជ្រើសរើសអ្នកលេង |
| Search staff | ស្វែងរកបុគ្គលិក |
| Select everyone shown | ជ្រើសរើសអ្នកទាំងអស់ដែលបង្ហាញ |
| Save the players | រក្សាទុកអ្នកលេង |
| A scavenger hunt race for staff. Choose who is playing — only they see it, in their ☰ menu — then make the groups and start the race. | ការប្រណាំងស្វែងរករបស់សម្រាប់បុគ្គលិក។ សូមជ្រើសរើសអ្នកលេង — មានតែពួកគេទេដែលឃើញវា នៅក្នុងម៉ឺនុយ ☰ — បន្ទាប់មកបង្កើតក្រុម ហើយចាប់ផ្តើមការប្រណាំង។ |
| {n} playing | {n} នាក់កំពុងលេង |
| A race for staff: choose who plays, make the groups, start it | ការប្រណាំងសម្រាប់បុគ្គលិក៖ ជ្រើសរើសអ្នកលេង បង្កើតក្រុម ហើយចាប់ផ្តើម |

## 243. SR Ministries: each school's weekly times (38-srmin.js, 36-outreach.js, Dec 2026)

LTN, Sry Noi and Ponlork School's new "Weekly schedule" tab: each school's days, times and what happens (classes, Friday Christian values, church service…). Outreach Teams see the same times when they plan a team's visit.

| English | Draft Khmer |
|---|---|
| Our week | សប្តាហ៍របស់យើង |
| When each school runs and what happens. Outreach Teams see these times when they plan a team’s visit. | ពេលដែលសាលានីមួយៗដំណើរការ និងអ្វីដែលកើតឡើង។ ក្រុមចេញផ្សព្វផ្សាយឃើញម៉ោងទាំងនេះ នៅពេលពួកគេរៀបចំផែនការមកលេងរបស់ក្រុម។ |
| No times yet. | មិនទាន់មានម៉ោងនៅឡើយទេ។ |
| No times yet — add each school’s days and times below. | មិនទាន់មានម៉ោងនៅឡើយទេ — សូមបន្ថែមថ្ងៃ និងម៉ោងរបស់សាលានីមួយៗខាងក្រោម។ |
| Each school’s times | ម៉ោងរបស់សាលានីមួយៗ |
| No times yet | មិនទាន់មានម៉ោង |
| Add times | បន្ថែមម៉ោង |
| What it is — e.g. Classes, Friday Christian values, Church service | វាជាអ្វី — ឧ. ថ្នាក់រៀន តម្លៃគ្រីស្ទានថ្ងៃសុក្រ ការថ្វាយបង្គំព្រះវិហារ |
| Save the times | រក្សាទុកម៉ោង |
| Each time needs an end after its start. | ម៉ោងនីមួយៗត្រូវមានម៉ោងបញ្ចប់ក្រោយម៉ោងចាប់ផ្តើម។ |
| Times saved | បានរក្សាទុកម៉ោង |
| No times set yet | មិនទាន់កំណត់ម៉ោង |
| From {ministry}’s My Ministry — its times are changed there. | ពីទំព័រកិច្ចការបម្រើរបស់ {ministry} — ម៉ោងរបស់វាត្រូវកែនៅទីនោះ។ |
| Weekly schedule | កាលវិភាគប្រចាំសប្តាហ៍ |
| Classes | ថ្នាក់រៀន |
| Friday Christian values | តម្លៃគ្រីស្ទានថ្ងៃសុក្រ |
| Church service | ការថ្វាយបង្គំព្រះវិហារ |
| Kids club | ក្លឹបកុមារ |
| Bible study | ការសិក្សាព្រះគម្ពីរ |
| Feeding program | កម្មវិធីផ្តល់អាហារ |

## 244. SR Ministries: classes and levels, one school a screen (38-srmin.js, Dec 2026)

Each school's own list of classes (Preschool, Level 1…), boys and girls entered per class each quarter, and entering a quarter one school per screen. Translated by Claude, not yet reviewed. "Level" is a school level (grade), not a skill level.

| English | Khmer (draft) |
|---|---|
| By class | តាមថ្នាក់ |
| boys · girls | ប្រុស · ស្រី |
| Team & fruit | ក្រុម និងផល |
| not running | មិនដំណើរការ |
| School {n} of {m} | សាលាទី {n} ក្នុងចំណោម {m} |
| This quarter was entered by age group. | ត្រីមាសនេះត្រូវបានបញ្ចូលតាមក្រុមអាយុ។ |
| Count it by class instead | រាប់តាមថ្នាក់វិញ |
| Count this school class by class: add its classes on Schools & ages. | រាប់សាលានេះតាមថ្នាក់នីមួយៗ៖ បន្ថែមថ្នាក់របស់វានៅលើ សាលា និងអាយុ។ |
| Add its classes | បន្ថែមថ្នាក់របស់វា |
| Not running this quarter — tick it if it ran. | មិនដំណើរការត្រីមាសនេះ — សូមធីកបើវាបានដំណើរការ។ |
| Classes and levels | ថ្នាក់ និងកម្រិត |
| Each quarter you’ll enter boys and girls in each class. The age group says where its students count on the dashboard. | រៀងរាល់ត្រីមាស អ្នកនឹងបញ្ចូលសិស្សប្រុស និងស្រីក្នុងថ្នាក់នីមួយៗ។ ក្រុមអាយុប្រាប់ថាសិស្សរបស់វារាប់នៅកន្លែងណាលើផ្ទាំងសង្ខេប។ |
| Written before: {text} | បានសរសេរពីមុន៖ {text} |
| Class, e.g. Level 1 | ថ្នាក់ ឧ. កម្រិត ១ |
| Teacher (optional) | គ្រូ (មិនចាំបាច់) |
| Preschool + levels 1 to | មត្តេយ្យ + កម្រិត ១ ដល់ |
| How many levels | ប៉ុន្មានកម្រិត |
| These classes have numbers in a quarter, so they can’t be taken off: {list} | ថ្នាក់ទាំងនេះមានលេខក្នុងត្រីមាសមួយ ដូច្នេះមិនអាចដកចេញបានទេ៖ {list} |
| Preschool | មត្តេយ្យ |
| Level {n} | កម្រិត {n} |
| {n} classes | {n} ថ្នាក់ |

## 245. Admin → Accounts: the archived in their own section (05-admin-hr.js, Dec 2026)

The archived people folded into their own section at the foot of Accounts, and "Bring them back" on their page. Translated by Claude, not yet reviewed.

| English | Khmer (draft) |
|---|---|
| Since {date} | តាំងពី {date} |
| No reason given | មិនបានផ្តល់មូលហេតុ |
| They can’t sign in and aren’t counted on the base. | ពួកគេមិនអាចចូលបានទេ ហើយមិនត្រូវបានរាប់នៅមូលដ្ឋានទេ។ |
| Bring them back | នាំពួកគេត្រឡប់មកវិញ |
| Everyone here is archived. | អ្នកទាំងអស់នៅទីនេះត្រូវបានដាក់ក្នុងបណ្ណសារ។ |
| They can’t sign in and aren’t counted. Open someone to see why, or to bring them back. | ពួកគេមិនអាចចូលបាន ហើយមិនត្រូវបានរាប់ទេ។ បើកម្នាក់ដើម្បីមើលមូលហេតុ ឬដើម្បីនាំពួកគេត្រឡប់មកវិញ។ |
| Bring {name} back? They can sign in again and are counted on the base. | នាំ {name} ត្រឡប់មកវិញឬ? ពួកគេអាចចូលម្តងទៀត ហើយត្រូវបានរាប់នៅមូលដ្ឋាន។ |

## 246. SR Ministries: a Class column in the import (38-srmin.js, Dec 2026)

Translated by Claude, not yet reviewed. "Class" in the first line is the spreadsheet heading and stays in English.

| English | Khmer (draft) |
|---|---|
| Add a Class column to count each school class by class. | បន្ថែមជួរឈរ Class ដើម្បីរាប់សាលានីមួយៗតាមថ្នាក់។ |
| {school} would have more than 20 classes. | {school} នឹងមានថ្នាក់លើសពី ២០។ |

## 247. Evangelism’s week: the bridge to the ministries (49-evhub.js, Dec 2026)

Evangelism’s My Ministry built round the EV leader: the shared team schedule, ministries to ask, transport to book. Translated by Claude, not yet reviewed.

| English | Khmer (draft) |
|---|---|
| This week | សប្តាហ៍នេះ |
| Team schedule | កាលវិភាគក្រុម |
| The bridge between our teams and the ministries | ស្ពានរវាងក្រុមរបស់យើង និងកិច្ចការបម្រើនានា |
| Lead evangelism with the outreach teams and our campus staff. | ដឹកនាំការប្រកាសដំណឹងល្អជាមួយក្រុមចេញផ្សព្វផ្សាយ និងបុគ្គលិកមូលដ្ឋានរបស់យើង។ |
| Help the outreach coordinator: ask the ministries — on the base and outside — to host teams, and confirm the days. | ជួយអ្នកសម្របសម្រួលក្រុមចេញផ្សព្វផ្សាយ៖ ស្នើសុំកិច្ចការបម្រើ — នៅក្នុង និងក្រៅមូលដ្ឋាន — ឲ្យទទួលក្រុម ហើយបញ្ជាក់ថ្ងៃ។ |
| Book transport for teams going to and from the ministries. | កក់ការដឹកជញ្ជូនសម្រាប់ក្រុមដែលទៅ និងមកពីកិច្ចការបម្រើនានា។ |
| Run the local outreach calendar and Community Night’s outreach side. | រៀបចំប្រតិទិនចេញផ្សព្វផ្សាយក្នុងតំបន់ និងផ្នែកផ្សព្វផ្សាយនៃយប់សហគមន៍។ |
| Read the whole job description | អានការពិពណ៌នាការងារទាំងមូល |
| Teams here and coming | ក្រុមដែលនៅទីនេះ និងកំពុងមក |
| the next 30 days | ៣០ ថ្ងៃខាងមុខ |
| Schedule in draft | កាលវិភាគជាសេចក្តីព្រាង |
| Schedule published | កាលវិភាគបានផ្សព្វផ្សាយ |
| No teams here or coming in the next 30 days. | គ្មានក្រុមនៅទីនេះ ឬកំពុងមកក្នុង ៣០ ថ្ងៃខាងមុខទេ។ |
| This week’s visits | ការទៅលេងនៅសប្តាហ៍នេះ |
| No team visits in the next seven days. | គ្មានការទៅលេងរបស់ក្រុមក្នុង ៧ ថ្ងៃខាងមុខទេ។ |
| Open the team schedule | បើកកាលវិភាគក្រុម |
| Ministries to ask | កិច្ចការបម្រើដែលត្រូវសួរ |
| Each visit in the next four weeks that a ministry hasn’t said yes to yet. Send them the message, then mark what they said. | ការទៅលេងនីមួយៗក្នុងបួនសប្តាហ៍ខាងមុខ ដែលកិច្ចការបម្រើមិនទាន់យល់ព្រម។ ផ្ញើសារទៅពួកគេ រួចសម្គាល់អ្វីដែលពួកគេបាននិយាយ។ |
| Every ministry has said yes to its visits in the next four weeks. | កិច្ចការបម្រើទាំងអស់បានយល់ព្រមចំពោះការទៅលេងរបស់ខ្លួនក្នុងបួនសប្តាហ៍ខាងមុខ។ |
| Asked | បានសួរ |
| They said yes | ពួកគេយល់ព្រម |
| Can’t host | មិនអាចទទួលបាន |
| Can’t | មិនបាន |
| Not asked yet | មិនទាន់សួរ |
| Transport needed | ត្រូវការការដឹកជញ្ជូន |
| No transport needed | មិនត្រូវការការដឹកជញ្ជូន |
| Outside ministry | កិច្ចការបម្រើខាងក្រៅ |
| Base ministry | កិច្ចការបម្រើក្នុងមូលដ្ឋាន |
| Who drives, pickup time… | អ្នកណាបើកបរ ម៉ោងមកទទួល… |
| Book it | កក់ |
| Not needed | មិនត្រូវការ |
| Not booked | មិនទាន់កក់ |
| Transport to book | ការដឹកជញ្ជូនដែលត្រូវកក់ |
| Visits to outside ministries in the next two weeks, and any marked as needing transport. Once booked, the team sees it on their schedule. | ការទៅលេងកិច្ចការបម្រើខាងក្រៅក្នុងពីរសប្តាហ៍ខាងមុខ និងការទៅលេងណាដែលត្រូវបានសម្គាល់ថាត្រូវការការដឹកជញ្ជូន។ ពេលកក់រួច ក្រុមនឹងឃើញវានៅលើកាលវិភាគរបស់ពួកគេ។ |
| Nothing to book in the next two weeks. | គ្មានអ្វីត្រូវកក់ក្នុងពីរសប្តាហ៍ខាងមុខទេ។ |
| {n} booked | បានកក់ {n} |
| Count today’s outreach | រាប់ការចេញផ្សព្វផ្សាយថ្ងៃនេះ |
| Transport booked | បានកក់ការដឹកជញ្ជូន |
| Transport arranged | បានរៀបចំការដឹកជញ្ជូន |
| Only Outreach Teams, Evangelism and admins can change this. | មានតែក្រុមចេញផ្សព្វផ្សាយ ការប្រកាសដំណឹងល្អ និងអ្នកគ្រប់គ្រងប៉ុណ្ណោះ ដែលអាចផ្លាស់ប្តូររឿងនេះ។ |

## 248. GPDTS → Finances → Advances (16-dts.js, Dec 2026)

The DTS team’s side of the Finance office’s advances: logging what they spend from each one, the receipt ticks, what is left over, and the settled ones. ប្រាក់បុរេប្រទាន is the word used for an advance here — check it reads naturally to the finance and DTS teams. Short labels: "Advanced", "Left over", "Over" sit in small boxes.

- `Advances` → ប្រាក់បុរេប្រទាន
- `1 day out` → ចេញ ១ ថ្ងៃហើយ
- `1 out now` → ១ កំពុងនៅខាងក្រៅ
- `Advanced` → បានផ្តល់ជាមុន
- `All of it is spent. Bring the receipts to the Finance office — once they settle it, these spends become expenses.` → វាត្រូវបានចំណាយអស់ហើយ។ សូមយកបង្កាន់ដៃទៅការិយាល័យហិរញ្ញវត្ថុ — ពេលពួកគេទូទាត់វារួច ការចំណាយទាំងនេះនឹងក្លាយជាចំណាយ។
- `Bring the receipts and the {money} left over to the Finance office — once they settle it, these spends become expenses.` → សូមយកបង្កាន់ដៃ និង {money} ដែលនៅសល់ទៅការិយាល័យហិរញ្ញវត្ថុ — ពេលពួកគេទូទាត់វារួច ការចំណាយទាំងនេះនឹងក្លាយជាចំណាយ។
- `Change this spend` → កែការចំណាយនេះ
- `Delete this spend?` → លុបការចំណាយនេះឬ?
- `Has a receipt` → មានបង្កាន់ដៃ
- `Left over` → នៅសល់
- `Log a spend` → កត់ការចំណាយ
- `No advance is out right now. When the Finance office gives the school cash or an ABA transfer, it shows here — then log what you spend from it.` → ឥឡូវនេះមិនមានប្រាក់បុរេប្រទាននៅខាងក្រៅទេ។ ពេលការិយាល័យហិរញ្ញវត្ថុផ្តល់សាច់ប្រាក់ ឬការផ្ទេរ ABA ដល់សាលា វានឹងបង្ហាញនៅទីនេះ — បន្ទាប់មកសូមកត់អ្វីដែលអ្នកចំណាយពីវា។
- `Not counted as spent in the Budget until the Finance office settles the advance.` → មិនទាន់រាប់ជាការចំណាយក្នុងថវិកាទេ រហូតដល់ការិយាល័យហិរញ្ញវត្ថុទូទាត់ប្រាក់បុរេប្រទាន។
- `Nothing logged yet. Log each thing as you buy it.` → មិនទាន់មានអ្វីត្រូវបានកត់ទេ។ សូមកត់របស់នីមួយៗពេលអ្នកទិញវា។
- `Nothing was logged from it here.` → គ្មានអ្វីត្រូវបានកត់ពីវានៅទីនេះទេ។
- `One spend still needs a receipt — tick its box when you have it.` → ការចំណាយមួយនៅត្រូវការបង្កាន់ដៃ — សូមធីកប្រអប់របស់វាពេលអ្នកមានវា។
- `Over` → លើស
- `Over the advance` → លើសប្រាក់បុរេប្រទាន
- `Settled ({n})` → បានទូទាត់ ({n})
- `Settled by the office: {spent} spent · {back} returned` → ការិយាល័យបានទូទាត់៖ ចំណាយ {spent} · ប្រគល់វិញ {back}
- `Spent from advances, by budget line` → ចំណាយពីប្រាក់បុរេប្រទាន តាមបន្ទាត់ថវិកា
- `Spent from it` → បានចំណាយពីវា
- `The Finance office has settled this advance — its spends can’t change now.` → ការិយាល័យហិរញ្ញវត្ថុបានទូទាត់ប្រាក់បុរេប្រទាននេះហើយ — ការចំណាយរបស់វាមិនអាចផ្លាស់ប្តូរបានទៀតទេ។
- `Which part of the budget` → ផ្នែកណាមួយនៃថវិកា
- `You’ve spent {money} more than the advance. Bring the receipts to the Finance office — once they settle it, these spends become expenses.` → អ្នកបានចំណាយលើសប្រាក់បុរេប្រទាន {money}។ សូមយកបង្កាន់ដៃទៅការិយាល័យហិរញ្ញវត្ថុ — ពេលពួកគេទូទាត់វារួច ការចំណាយទាំងនេះនឹងក្លាយជាចំណាយ។
- `e.g. Snacks for the week 2 lectures` → ឧ. អាហារសម្រន់សម្រាប់មេរៀនសប្តាហ៍ទី ២
- `given {day}` → ផ្តល់ឲ្យ {day}
- `more than the advances` → លើសប្រាក់បុរេប្រទាន
- `{cat} · not on a line` → {cat} · មិននៅលើបន្ទាត់
- `{money} advance` → ប្រាក់បុរេប្រទាន {money}
- `{money} left over` → នៅសល់ {money}
- `{money} logged here is now in Expenses` → {money} ដែលបានកត់នៅទីនេះ ឥឡូវនៅក្នុងចំណាយហើយ
- `{money} out on advance from the Finance office · {spent} spent · {left}` → ប្រាក់បុរេប្រទាន {money} ពីការិយាល័យហិរញ្ញវត្ថុ · ចំណាយ {spent} · {left}
- `{money} over` → លើស {money}
- `{n} days out` → ចេញ {n} ថ្ងៃហើយ
- `{n} out now` → {n} កំពុងនៅខាងក្រៅ
- `{n} spends still need a receipt — tick each box when you have it.` → ការចំណាយ {n} នៅត្រូវការបង្កាន់ដៃ — សូមធីកប្រអប់នីមួយៗពេលអ្នកមានវា។

## 249. Outreach schedules: a visit to several places at once (36-outreach.js, Dec 2026)

On a new visit, several ministries or schools can be ticked; each becomes its own visit. Translated by Claude, not yet reviewed.

| English | Khmer (draft) |
|---|---|
| Tap more than one to add the same visit to several places at once — each is saved as its own visit. | ចុចលើច្រើនជាងមួយ ដើម្បីបន្ថែមដំណើរទស្សនកិច្ចដូចគ្នាទៅកន្លែងច្រើនក្នុងពេលតែមួយ — នីមួយៗត្រូវបានរក្សាទុកជាដំណើរទស្សនកិច្ចដាច់ដោយឡែក។ |
| {n} places | {n} កន្លែង |
| How many going to each? | តើមានប៉ុន្មាននាក់ទៅកន្លែងនីមួយៗ? |
| {n} visits added | បានបន្ថែមដំណើរទស្សនកិច្ច {n} |

## 250. Outreach Teams and a team’s app: the churches we go to (51-churches.js, Dec 2026)

The churches our staff attend, where they are and who goes, for arranging Sunday with the teams. "Church" is ព្រះវិហារ as elsewhere in the app. Translated by Claude, not yet reviewed.

| English | Khmer (draft) |
|---|---|
| Churches | ព្រះវិហារ |
| Open in Maps | បើកក្នុងផែនទី |
| From our staff: | បុគ្គលិករបស់យើង៖ |
| The churches our staff go to and serve at, so we can help the teams join one on Sunday. Teams see these in their app, with who of our staff goes. | ព្រះវិហារដែលបុគ្គលិករបស់យើងទៅ និងបម្រើ ដើម្បីយើងអាចជួយក្រុមនានាឲ្យចូលរួមមួយនៅថ្ងៃអាទិត្យ។ ក្រុមនានាមើលឃើញវានៅក្នុងកម្មវិធីរបស់ពួកគេ ព្រមទាំងបុគ្គលិករបស់យើងណាខ្លះដែលទៅទីនោះ។ |
| No churches on the list yet. | មិនទាន់មានព្រះវិហារក្នុងបញ្ជីនៅឡើយទេ។ |
| Hidden from teams | លាក់ពីក្រុម |
| I go here | ខ្ញុំទៅទីនេះ |
| Add a church | បន្ថែមព្រះវិហារ |
| Edit the church | កែព្រះវិហារ |
| e.g. Grace Church Siem Reap | ឧ. ព្រះវិហារព្រះគុណ សៀមរាប |
| e.g. Sala Kamreuk, near the market | ឧ. សាលាកំរើក ក្បែរផ្សារ |
| Map link (optional) | តំណផែនទី (មិនចាំបាច់) |
| In Google Maps, find the church, tap Share and copy the link here. | នៅក្នុង Google Maps រកព្រះវិហារ ចុច ចែករំលែក ហើយចម្លងតំណមកដាក់ទីនេះ។ |
| Service times | ម៉ោងថ្វាយបង្គំ |
| e.g. Sunday 9:00 AM | ឧ. ថ្ងៃអាទិត្យ ម៉ោង ៩:០០ ព្រឹក |
| Our staff who go there | បុគ្គលិករបស់យើងដែលទៅទីនោះ |
| A note for teams (optional) | កំណត់សម្គាល់សម្រាប់ក្រុម (មិនចាំបាច់) |
| e.g. Translation into English is offered. Dress modestly. | ឧ. មានការបកប្រែជាភាសាអង់គ្លេស។ សូមស្លៀកពាក់សមរម្យ។ |
| Contact (staff only, optional) | ទំនាក់ទំនង (សម្រាប់តែបុគ្គលិក មិនចាំបាច់) |
| e.g. Pastor Vannak · 012 345 678 | ឧ. គ្រូគង្វាល វណ្ណៈ · ០១២ ៣៤៥ ៦៧៨ |
| Hide it from the teams’ app | លាក់វាពីកម្មវិធីរបស់ក្រុម |
| Remove this church | លុបព្រះវិហារនេះ |
| Give the church a name. | សូមដាក់ឈ្មោះឲ្យព្រះវិហារ។ |
| The list is full. | បញ្ជីពេញហើយ។ |
| Marked — teams can see you go there | បានសម្គាល់ — ក្រុមនានាអាចមើលឃើញថាអ្នកទៅទីនោះ |
| Taken off | បានដកចេញ |
| Remove this church from the list? | លុបព្រះវិហារនេះចេញពីបញ្ជីឬ? |
| Churches near us | ព្រះវិហារនៅជិតយើង |
| The churches our staff go to. Ask your outreach coordinator which one your team will join on Sunday. | ព្រះវិហារដែលបុគ្គលិករបស់យើងទៅ។ សូមសួរអ្នកសម្របសម្រួលបេសកកម្មរបស់អ្នក ថាតើក្រុមរបស់អ្នកនឹងចូលរួមព្រះវិហារណានៅថ្ងៃអាទិត្យ។ |
| The churches we go to, where they are, and who of us goes | ព្រះវិហារដែលយើងទៅ ទីតាំងរបស់វា និងអ្នកណាខ្លះក្នុងចំណោមយើងដែលទៅ |
| Khmer and English | ខ្មែរ និងអង់គ្លេស |

## 251. The Cafe’s events and who will join (50-cafeev.js, Dec 2026)

The Cafe plans its events; staff and teams say whether they’ll join. Translated by Claude, not yet reviewed.

| English | Khmer (draft) |
|---|---|
| Coming up at the Cafe | នឹងមាននៅហាងកាហ្វេ |
| 1 person is joining | មានមនុស្ស ១ នាក់ចូលរួម |
| {n} people are joining | មានមនុស្ស {n} នាក់ចូលរួម |
| I’ll join | ខ្ញុំនឹងចូលរួម |
| Not this time | លើកនេះមិនបានទេ |
| Our events | កម្មវិធីរបស់យើង |
| Planned here, they show on every staff member’s and every team’s app, who can say if they’ll join. | រៀបចំនៅទីនេះ ពួកវាបង្ហាញនៅលើកម្មវិធីរបស់បុគ្គលិកនិងក្រុមគ្រប់គ្នា ដែលអាចប្រាប់ថាពួកគេនឹងចូលរួមឬអត់។ |
| Who answered | អ្នកដែលបានឆ្លើយ |
| No events planned in the next 30 days. | គ្មានកម្មវិធីគ្រោងទុកក្នុង ៣០ ថ្ងៃខាងមុខទេ។ |
| Plan an event | រៀបចំកម្មវិធីមួយ |
| What is it? | តើវាជាអ្វី? |
| e.g. Game night, Open mic | ឧ. យប់លេងល្បែង យប់តន្ត្រីសេរី |
| Game night | យប់លេងល្បែង |
| Music / open mic | តន្ត្រី / យប់តន្ត្រីសេរី |
| Event | កម្មវិធី |
| A note (optional) | កំណត់សម្គាល់ (មិនចាំបាច់) |
| See you there! | ជួបគ្នានៅទីនោះ! |
| Thanks for letting them know | អរគុណដែលបានប្រាប់ពួកគេ |
| Answer taken back | បានដកចម្លើយវិញ |
| Saved — everyone can see it now | បានរក្សាទុក — ឥឡូវនេះអ្នករាល់គ្នាអាចមើលឃើញ |
| Remove this event? The answers go with it. | លុបកម្មវិធីនេះឬ? ចម្លើយទាំងអស់នឹងបាត់ទៅជាមួយ។ |
| Give the event a name. | សូមដាក់ឈ្មោះឲ្យកម្មវិធី។ |
| Pick a day from today on. | សូមជ្រើសថ្ងៃចាប់ពីថ្ងៃនេះទៅ។ |
| The end has to be after the start. | ម៉ោងបញ្ចប់ត្រូវនៅក្រោយម៉ោងចាប់ផ្តើម។ |

## 252. Outreach schedules: the Teams drop-down, and zoom the week (36-outreach.js, Dec 2026)

The calendar's teams chosen from a drop-down of tick boxes, a team picked from a drop-down, and − / Whole week / ＋ to zoom the week in and out (pinch works too). "ក្រុម" in the sentences is the Teams button's own name. Translated by Claude, not yet reviewed.

| English | Khmer (draft) |
|---|---|
| All the teams at once, like a calendar: choose the teams to show under Teams, then tap a day or a visit. | ក្រុមទាំងអស់ក្នុងពេលតែមួយ ដូចប្រតិទិន៖ ជ្រើសក្រុមដែលត្រូវបង្ហាញនៅក្រោម ក្រុម រួចចុចលើថ្ងៃ ឬការទៅសួរសុខទុក្ខមួយ។ |
| Open {team}’s schedule | បើកកាលវិភាគរបស់ {team} |
| No teams ticked — open Teams to choose which to show. | មិនទាន់គូសធីកក្រុមណាទេ — បើក ក្រុម ដើម្បីជ្រើសក្រុមដែលត្រូវបង្ហាញ។ |
| Choose a team under Teams to see its days here. | ជ្រើសក្រុមមួយនៅក្រោម ក្រុម ដើម្បីមើលថ្ងៃរបស់វានៅទីនេះ។ |
| Zoom | ពង្រីក/បង្រួម |
| Zoom out | បង្រួម |
| Zoom in | ពង្រីក |
| Whole week | មួយសប្តាហ៍ពេញ |


## 253. Kitchen Finance in five parts: Overview · Budget · Expenses · Advances · Stats (32-kitchen.js, Dec 2026)
Culinary's Kitchen Finance tab. Short labels: Stats, Custom (the period chips Month · Quarter · Year · Custom). "Advance" is money the finance office hands the kitchen before buying (ប្រាក់បុរេប្រទាន); "settled" is the office closing it with the receipts.

| English | Khmer (draft) |
|---|---|
| The office has settled that advance — it can’t change now. | ការិយាល័យបានទូទាត់ប្រាក់បុរេប្រទាននោះរួចហើយ — មិនអាចកែប្រែបានទៀតទេ។ |
| That isn’t there any more — pull down to refresh. | វាមិននៅទីនោះទៀតទេ — ទាញចុះក្រោមដើម្បីផ្ទុកឡើងវិញ។ |
| Bar = spent, dark line = the budget, figure = under (−) or over (+). | របារ = បានចំណាយ បន្ទាត់ខ្មៅ = ថវិកា លេខ = ក្រោម (−) ឬលើស (+)។ |
| Grocery bills | វិក្កយបត្រគ្រឿងទេស |
| {n} meals this week | {n} អាហារសប្តាហ៍នេះ |
| Cash on advance | សាច់ប្រាក់បុរេប្រទាន |
| Where it went this week | ចំណាយទៅលើអ្វីខ្លះសប្តាហ៍នេះ |
| Nothing spent yet this week. | មិនទាន់មានការចំណាយសប្តាហ៍នេះទេ។ |
| Foreigner food ({a}) isn’t counted against the budget — change that on Budget. | អាហារបរទេស ({a}) មិនរាប់ក្នុងថវិកាទេ — ប្តូរវានៅទំព័រថវិកា។ |
| so far | រហូតមកដល់ពេលនេះ |
| Budget and spending, last 6 weeks | ថវិកា និងការចំណាយ ៦ សប្តាហ៍ចុងក្រោយ |
| Also count against the budget | រាប់បញ្ចូលក្នុងថវិកាផងដែរ |
| One setting for every week. The finance office sees the same. | ការកំណត់តែមួយសម្រាប់គ្រប់សប្តាហ៍។ ការិយាល័យហិរញ្ញវត្ថុឃើញដូចគ្នា។ |
| Rates | អត្រា |
| Breakfast {b} a person (Mon–Fri) · Lunch {l} (Mon–Fri) · Dinner {d} (Mon–Sat). | អាហារពេលព្រឹក {b} ក្នុងម្នាក់ (ច័ន្ទ–សុក្រ) · អាហារថ្ងៃត្រង់ {l} (ច័ន្ទ–សុក្រ) · អាហារពេលល្ងាច {d} (ច័ន្ទ–សៅរ៍)។ |
| From settled advances | ពីប្រាក់បុរេប្រទានដែលបានទូទាត់ |
| Once the office settles an advance, what was logged on it counts here, in the week it was bought. | ពេលការិយាល័យទូទាត់ប្រាក់បុរេប្រទាន អ្វីដែលបានកត់ត្រាលើវានឹងរាប់នៅទីនេះ ក្នុងសប្តាហ៍ដែលបានទិញ។ |
| Spent this week | បានចំណាយសប្តាហ៍នេះ |
| Receipts missing | បង្កាន់ដៃខ្វះ |
| {a} advance | ប្រាក់បុរេប្រទាន {a} |
| From the finance tool | ពីឧបករណ៍ហិរញ្ញវត្ថុ |
| given {date} | បានផ្តល់ {date} |
| receipt | បង្កាន់ដៃ |
| Nothing logged from it yet. | មិនទាន់មានអ្វីកត់ត្រាពីវាទេ។ |
| {n} without a receipt — tick it when you have it. | {n} គ្មានបង្កាន់ដៃ — គូសវាពេលអ្នកមានបង្កាន់ដៃ។ |
| You’ve spent {a} more than the advance. | អ្នកបានចំណាយលើសប្រាក់បុរេប្រទាន {a}។ |
| Bring the receipts and the {a} left over to the finance office. | យកបង្កាន់ដៃ និង {a} ដែលនៅសល់ ទៅការិយាល័យហិរញ្ញវត្ថុ។ |
| Once they settle it, these spends count in Expenses. | ពេលពួកគេទូទាត់វា ការចំណាយទាំងនេះនឹងរាប់ក្នុងការចំណាយ។ |
| No advance is out right now. When the finance office gives the kitchen an advance in the finance tool (fund: Kitchen), it shows here by itself — then log what you spend from it. | មិនមានប្រាក់បុរេប្រទាននៅខាងក្រៅទេឥឡូវនេះ។ ពេលការិយាល័យហិរញ្ញវត្ថុផ្តល់ប្រាក់បុរេប្រទានដល់ផ្ទះបាយក្នុងឧបករណ៍ហិរញ្ញវត្ថុ (មូលនិធិ៖ ផ្ទះបាយ) វានឹងបង្ហាញនៅទីនេះដោយខ្លួនឯង — បន្ទាប់មកកត់ត្រាអ្វីដែលអ្នកចំណាយពីវា។ |
| settled {date} | បានទូទាត់ {date} |
| {s} spent · {r} returned · {n} spends logged | បានចំណាយ {s} · បានប្រគល់វិញ {r} · បានកត់ត្រា {n} ការចំណាយ |
| The start is after the end — change one of them. | ថ្ងៃចាប់ផ្តើមនៅក្រោយថ្ងៃបញ្ចប់ — ប្តូរមួយក្នុងចំណោមពួកវា។ |
| Any week that touches these dates is counted. | សប្តាហ៍ណាដែលប៉ះកាលបរិច្ឆេទទាំងនេះ ត្រូវបានរាប់។ |
| Nothing logged in this period yet. | មិនទាន់មានអ្វីកត់ត្រាក្នុងរយៈពេលនេះទេ។ |
| over the budget | លើសថវិកា |
| under budget, of {a} | ក្រោមថវិកា នៃ {a} |
| {a} spent · {p}% | បានចំណាយ {a} · {p}% |
| Average a week | មធ្យមក្នុងមួយសប្តាហ៍ |
| budget {a} | ថវិកា {a} |
| Food cost a meal | តម្លៃម្ហូបក្នុងមួយអាហារ |
| {n} meals served | បានបម្រើ {n} អាហារ |
| Weeks over budget | សប្តាហ៍លើសថវិកា |
| Months over budget | ខែលើសថវិកា |
| Most in a week | ច្រើនបំផុតក្នុងមួយសប្តាហ៍ |
| least {a} | តិចបំផុត {a} |
| Month by month | ខែម្តងៗ |
| Nothing spent in this period. | គ្មានការចំណាយក្នុងរយៈពេលនេះទេ។ |
| People at each meal | មនុស្សនៅអាហារនីមួយៗ |
| Same every day | ដូចគ្នារៀងរាល់ថ្ងៃ |
| Change by the day | ប្តូរតាមថ្ងៃ |
| Type each day’s number — a day of fasting, a team arriving, a Saturday with fewer people. A dash: that meal isn’t cooked that day. | វាយចំនួនរបស់ថ្ងៃនីមួយៗ — ថ្ងៃតមអាហារ ក្រុមមកដល់ ថ្ងៃសៅរ៍ដែលមានមនុស្សតិច។ សញ្ញាដាច់៖ អាហារនោះមិនចម្អិនថ្ងៃនោះទេ។ |
| How many eat at each meal — the same number every day. The budget follows as you type. | មនុស្សប៉ុន្មាននាក់ញ៉ាំនៅអាហារនីមួយៗ — ចំនួនដូចគ្នារៀងរាល់ថ្ងៃ។ ថវិកាប្តូរតាមពេលអ្នកវាយ។ |
| Fill every day with the usual numbers | បំពេញគ្រប់ថ្ងៃដោយចំនួនធម្មតា |
| This week’s food budget | ថវិកាម្ហូបសប្តាហ៍នេះ |
| left of {a} | នៅសល់ពី {a} |
| {d}% of the week is gone and {s}% of the budget is spent. | {d}% នៃសប្តាហ៍បានកន្លងផុត ហើយ {s}% នៃថវិកាត្រូវបានចំណាយ។ |
| Spending is running ahead. | ការចំណាយកំពុងលឿនជាងពេល។ |
| invoice | វិក្កយបត្រ |
| Have the invoice | មានវិក្កយបត្រ |
| Log a grocery bill | កត់ត្រាវិក្កយបត្រគ្រឿងទេស |
| The vendor’s bill — log it when the office pays it. More than one a week is fine. | វិក្កយបត្ររបស់អ្នកលក់ — កត់ត្រាវាពេលការិយាល័យបង់ប្រាក់។ ច្រើនជាងមួយក្នុងមួយសប្តាហ៍ក៏បាន។ |
| Kept apart from the advances — often bought by whoever is cooking it. | ដាក់ដាច់ពីប្រាក់បុរេប្រទាន — ជាញឹកញាប់ទិញដោយអ្នកដែលចម្អិនវា។ |
| Paid another way — not from an advance. These count towards the budget. | បង់ដោយវិធីផ្សេង — មិនមែនពីប្រាក់បុរេប្រទានទេ។ ទាំងនេះរាប់ក្នុងថវិកា។ |
| Stats | ស្ថិតិ |
| Custom | កំណត់ខ្លួនឯង |

## 254. Strings the clean-through found still in English (Dec 2026)

The outreach visit form's hints under Base / Outside / Something else, the visit picker's states, "Published … by …" on a team's schedule, two labels on the invite QR page's editor, and four of the admin-only "who sees this" lines in the ☰ menu.

| English | Khmer (draft) |
|---|---|
| On our base | នៅក្នុងមូលដ្ឋានរបស់យើង |
| A ministry we partner with | កិច្ចការបម្រើដែលយើងធ្វើការជាមួយ |
| Orientation, a holiday, a base tour… | ការណែនាំ ថ្ងៃឈប់សម្រាក ការដើរមើលមូលដ្ឋាន… |
| No set times | គ្មានម៉ោងកំណត់ |
| Not at that time | មិនមែនម៉ោងនោះទេ |
| Not that day | មិនមែនថ្ងៃនោះទេ |
| Published {date} by {name} | បានផ្សាយ {date} ដោយ {name} |
| Welcome line | ពាក្យស្វាគមន៍ |
| A line about it | មួយឃ្លាអំពីវា |
| Only the staff an admin picks to play the scavenger hunt | តែបុគ្គលិកដែលអ្នកគ្រប់គ្រងជ្រើសឲ្យលេងល្បែងស្វែងរកប៉ុណ្ណោះ |
| Every staff member (Evangelism, Outreach Teams and admins plan it) | បុគ្គលិកគ្រប់រូប (ការប្រកាសដំណឹងល្អ ក្រុមចេញផ្សព្វផ្សាយ និងអ្នកគ្រប់គ្រង ជាអ្នករៀបចំ) |
| Every staff member (the Community Night team sees the names at the door) | បុគ្គលិកគ្រប់រូប (ក្រុមយប់សហគមន៍ឃើញឈ្មោះនៅមាត់ទ្វារ) |
| Every staff member (Community Night, Evangelism and their department’s director fill it in) | បុគ្គលិកគ្រប់រូប (យប់សហគមន៍ ការប្រកាសដំណឹងល្អ និងនាយកផ្នែករបស់ពួកគេ ជាអ្នកបំពេញ) |

## 255. Evangelism highlighted, the Team calendar, and Coming up with the Now line (36-outreach.js, 49-evhub.js, Dec 2026)

On Evangelism's My Ministry, visits to Evangelism are marked 📣 on the teams' calendar, with a chip to show only those; its "Team schedule" tab is now "Team calendar". The calendar gains a "Coming up" list day by day with a red "Now" line; Outreach Teams' Today shows today and tomorrow. Translated by Claude, not yet reviewed.

| English | Khmer (draft) |
|---|---|
| Team calendar | ប្រតិទិនក្រុម |
| Evangelism is highlighted | ការផ្សាយដំណឹងល្អត្រូវបានគូសបញ្ជាក់ |
| 1 in the next 7 days | ១ ក្នុង ៧ ថ្ងៃខាងមុខ |
| {n} in the next 7 days | {n} ក្នុង ៧ ថ្ងៃខាងមុខ |
| Evangelism only | តែការផ្សាយដំណឹងល្អ |
| Nothing more planned today. | ថ្ងៃនេះគ្មានអ្វីគ្រោងទុកទៀតទេ។ |
| Nothing planned in these days for the teams you’re showing. | គ្មានអ្វីគ្រោងទុកក្នុងថ្ងៃទាំងនេះសម្រាប់ក្រុមដែលអ្នកកំពុងបង្ហាញទេ។ |
| Show more days | បង្ហាញថ្ងៃបន្ថែម |
| today and tomorrow | ថ្ងៃនេះ និងថ្ងៃស្អែក |
| No teams here or coming. | គ្មានក្រុមនៅទីនេះ ឬកំពុងមកទេ។ |
| See everything coming | មើលអ្វីៗទាំងអស់ដែលនឹងមកដល់ |
| All the teams on one calendar | ក្រុមទាំងអស់នៅលើប្រតិទិនតែមួយ |
| Tick the teams you want to see together. Evangelism is highlighted 📣 | គូសធីកក្រុមដែលអ្នកចង់មើលជាមួយគ្នា។ ការផ្សាយដំណឹងល្អត្រូវបានគូសបញ្ជាក់ 📣 |

## 256. Cash advances and ABA advances (Dec 2026)
An advance is either cash handed over or money sent to a joint ABA account (e.g. the Kitchen joint ABA). Kitchen Finance → Advances, GPDTS → Finances → Advances.

| English | Khmer (draft) |
|---|---|
| {money} ABA advance | ប្រាក់បុរេប្រទាន ABA {money} |
| {money} cash advance | ប្រាក់បុរេប្រទានជាសាច់ប្រាក់ {money} |
| sent to {to} | បានផ្ញើទៅ {to} |
| {a} ABA advance | ប្រាក់បុរេប្រទាន ABA {a} |
| {a} cash advance | ប្រាក់បុរេប្រទានជាសាច់ប្រាក់ {a} |
| Bring the receipts to the finance office; the {a} left stays in the joint ABA until they settle it. | យកវិក្កយបត្រទៅការិយាល័យហិរញ្ញវត្ថុ។ ប្រាក់ {a} ដែលនៅសល់ ទុកក្នុងគណនី ABA រួម រហូតដល់ពួកគេទូទាត់វា។ |
| Cash advances | ប្រាក់បុរេប្រទានជាសាច់ប្រាក់ |
| ABA advances | ប្រាក់បុរេប្រទាន ABA |
| {a} left | នៅសល់ {a} |
| No advance is out right now. When the finance office gives the kitchen a cash advance or an ABA advance (to the kitchen’s joint ABA) in the finance tool (fund: Kitchen), it shows here by itself — then log what you spend from it. | មិនមានប្រាក់បុរេប្រទានណាមួយនៅខាងក្រៅទេឥឡូវនេះ។ ពេលការិយាល័យហិរញ្ញវត្ថុផ្តល់ប្រាក់បុរេប្រទានជាសាច់ប្រាក់ ឬប្រាក់បុរេប្រទាន ABA (ទៅគណនី ABA រួមរបស់ផ្ទះបាយ) ឲ្យផ្ទះបាយក្នុងឧបករណ៍ហិរញ្ញវត្ថុ (មូលនិធិ៖ ផ្ទះបាយ) វានឹងបង្ហាញនៅទីនេះដោយខ្លួនឯង — បន្ទាប់មកកត់ត្រាអ្វីដែលអ្នកចំណាយពីវា។ |


## 257. Hospitality's finances (52-hospfin.js, Dec 2026)
Hospitality's My Ministry → Finance: a month at a time, expenses, guest-nights from the bookings, cash and ABA advances, stats. "Finance" is the tab's label.

| English | Khmer (draft) |
|---|---|
| This advance has already been settled. | ប្រាក់បុរេប្រទាននេះត្រូវបានទូទាត់រួចហើយ។ |
| Earlier month | ខែមុន |
| Later month | ខែក្រោយ |
| Back to this month | ត្រឡប់ទៅខែនេះ |
| Spent this month | បានចំណាយខែនេះ |
| Spent in {m} | បានចំណាយក្នុង {m} |
| {a} more than last month | ច្រើនជាងខែមុន {a} |
| {a} less than last month | តិចជាងខែមុន {a} |
| the same as last month | ដូចខែមុន |
| No budget yet — this is what was spent. | មិនទាន់មានថវិកាទេ — នេះជាអ្វីដែលបានចំណាយ។ |
| Guest-nights hosted | យប់ស្នាក់នៅរបស់ភ្ញៀវ |
| Cost a guest-night | ថ្លៃមួយយប់ក្នុងភ្ញៀវម្នាក់ |
| Still out on advances | នៅខាងក្រៅជាប្រាក់បុរេប្រទាន |
| Guest-nights this month | យប់ស្នាក់នៅរបស់ភ្ញៀវខែនេះ |
| From SR Hospitality’s bookings — nothing to type. People living here are not counted. | ពីការកក់របស់ SR Hospitality — មិនចាំបាច់វាយបញ្ចូលទេ។ អ្នករស់នៅទីនេះមិនត្រូវបានរាប់ទេ។ |
| Nothing spent yet this month. | មិនទាន់មានការចំណាយនៅខែនេះទេ។ |
| Nothing logged this month yet. | មិនទាន់មានអ្វីកត់ត្រានៅខែនេះទេ។ |
| Log an expense | កត់ត្រាការចំណាយ |
| What Hospitality bought this month — not from an advance. Tick the receipt when it’s in hand. | អ្វីដែលផ្នែកស្វាគមន៍បានទិញខែនេះ — មិនមែនពីប្រាក់បុរេប្រទានទេ។ គូសវិក្កយបត្រពេលវាមកដល់ដៃ។ |
| Once the office settles an advance, what was logged on it counts here, in the month it was bought. | ពេលការិយាល័យទូទាត់ប្រាក់បុរេប្រទាន អ្វីដែលបានកត់ត្រាលើវានឹងរាប់នៅទីនេះ ក្នុងខែដែលបានទិញ។ |
| No advance is out right now. When the finance office gives Hospitality a cash advance or an ABA advance in the finance tool (fund: Hospitality), it shows here by itself — then log what you spend from it. | មិនមានប្រាក់បុរេប្រទានណាមួយនៅខាងក្រៅទេឥឡូវនេះ។ ពេលការិយាល័យហិរញ្ញវត្ថុផ្តល់ប្រាក់បុរេប្រទានជាសាច់ប្រាក់ ឬប្រាក់បុរេប្រទាន ABA ឲ្យផ្នែកស្វាគមន៍ក្នុងឧបករណ៍ហិរញ្ញវត្ថុ (មូលនិធិ៖ ស្វាគមន៍) វានឹងបង្ហាញនៅទីនេះដោយខ្លួនឯង — បន្ទាប់មកកត់ត្រាអ្វីដែលអ្នកចំណាយពីវា។ |
| Average a month | មធ្យមក្នុងមួយខែ |
| {n} months | {n} ខែ |
| Busiest month | ខែរវល់បំផុត |
| {n} guest-nights | {n} យប់ស្នាក់នៅ |
| Most spent | ចំណាយច្រើនបំផុត |
| spent · {n} guest-nights | បានចំណាយ · {n} យប់ស្នាក់នៅ |
| Hospitality’s finances are for Hospitality and the office. | ហិរញ្ញវត្ថុរបស់ផ្នែកស្វាគមន៍ គឺសម្រាប់ផ្នែកស្វាគមន៍ និងការិយាល័យ។ |
| Couldn’t load Hospitality’s finances. | មិនអាចផ្ទុកហិរញ្ញវត្ថុរបស់ផ្នែកស្វាគមន៍បានទេ។ |
| 🧽 Cleaning supplies | 🧽 សម្ភារៈសម្អាត |
| 🧺 Laundry | 🧺 បោកគក់ |
| 🛏️ Linens & towels | 🛏️ កម្រាលពូក និងកន្សែង |
| 💧 Guest welcome | 💧 ការស្វាគមន៍ភ្ញៀវ |
| 🔧 Repairs | 🔧 ការជួសជុល |
| 📦 Other | 📦 ផ្សេងៗ |
| Speakers | អ្នកនិយាយ |


## 258. YDC's finances (53-ydcfin.js, Dec 2026)

YDC's Finance tab on My Ministry: the term's students (paid / not paid — never names), fees collected, expenses paid by the base, advances, YDC's funds (YDC ABA, YDC Cash, Base ABA/Cash) and transfers to the base (storing funds, and the rent once a term). "Term" (វគ្គ) is YDC's three-month quarter. Drafts by Claude, unreviewed.

| English | Draft Khmer |
|---|---|
| this term | វគ្គនេះ |
| Back to this term | ត្រឡប់ទៅវគ្គនេះ |
| How many students are in this term? Set it under Income, then fees show as paid and not paid. | តើមានសិស្សប៉ុន្មាននាក់ក្នុងវគ្គនេះ? កំណត់វានៅក្រោម ចំណូល រួចថ្លៃសិក្សានឹងបង្ហាញថាបានបង់ និងមិនទាន់បង់។ |
| {n} students paid for this month. | សិស្ស {n} នាក់បានបង់សម្រាប់ខែនេះ។ |
| Total students | សិស្សសរុប |
| Students this term · {n} | សិស្សក្នុងវគ្គនេះ · {n} |
| {p} paid · {n} not | បានបង់ {p} · មិនទាន់ {n} |
| YDC’s funds | មូលនិធិរបស់ YDC |
| Base ABA/Cash is YDC’s money kept by the base — fees paid straight to the base, and funds YDC stored there. Rent sent to the base isn’t YDC’s any more. | ABA/សាច់ប្រាក់មូលដ្ឋាន គឺជាលុយរបស់ YDC ដែលមូលដ្ឋានរក្សាទុក — ថ្លៃសិក្សាដែលបង់ផ្ទាល់ទៅមូលដ្ឋាន និងមូលនិធិដែល YDC ផ្ញើទុកនៅទីនោះ។ ថ្លៃឈ្នួលដែលបានផ្ញើទៅមូលដ្ឋាន លែងជារបស់ YDC ទៀតហើយ។ |
| After this term’s rent ({r}): {a} | ក្រោយបង់ថ្លៃឈ្នួលវគ្គនេះ ({r})៖ {a} |
| This term’s rent ({r}) isn’t sent yet — after it: {a} | ថ្លៃឈ្នួលវគ្គនេះ ({r}) មិនទាន់ផ្ញើទេ — ក្រោយបង់៖ {a} |
| No rent is set yet — see Transfers. | មិនទាន់កំណត់ថ្លៃឈ្នួលទេ — មើល ការផ្ទេរ។ |
| Rent is sent once a term — see Transfers. | ថ្លៃឈ្នួលផ្ញើម្តងក្នុងមួយវគ្គ — មើល ការផ្ទេរ។ |
| Spent more than came in | ចំណាយច្រើនជាងចំណូល |
| Came in, less what was spent | ចំណូល ដកចំណាយ |
| Advance money still out | ប្រាក់បុរេប្រទានដែលនៅខាងក្រៅ |
| Month by month this term | ខែនីមួយៗក្នុងវគ្គនេះ |
| three months | បីខែ |
| Number of students in {q} | ចំនួនសិស្សក្នុង {q} |
| Everyone enrolled this term. Change it when someone joins or leaves. | អ្នកដែលចុះឈ្មោះទាំងអស់ក្នុងវគ្គនេះ។ ប្តូរវានៅពេលមាននរណាម្នាក់ចូល ឬចាកចេញ។ |
| 🏠 Paid to the base | 🏠 បង់ទៅមូលដ្ឋាន |
| 💵 YDC Cash | 💵 សាច់ប្រាក់ YDC |
| 🏦 Into the YDC ABA | 🏦 ចូល ABA របស់ YDC |
| 🏦 YDC ABA | 🏦 ABA របស់ YDC |
| 🏠 Base ABA/Cash | 🏠 ABA/សាច់ប្រាក់មូលដ្ឋាន |
| {n} students paid for {f} | សិស្ស {n} នាក់បានបង់សម្រាប់ {f} |
| No fees logged in this period yet. | មិនទាន់មានថ្លៃសិក្សាកត់ត្រាក្នុងរយៈពេលនេះទេ។ |
| Log fees collected | កត់ត្រាថ្លៃសិក្សាដែលប្រមូលបាន |
| Fees collected | ថ្លៃសិក្សាដែលប្រមូលបាន |
| How many students paid, for which months, and how much — no names. | សិស្សប៉ុន្មាននាក់បានបង់ សម្រាប់ខែណា និងប៉ុន្មាន — គ្មានឈ្មោះ។ |
| This month · {m} | ខែនេះ · {m} |
| 2 months · {a} – {b} | ២ ខែ · {a} – {b} |
| The whole quarter | ពេញមួយត្រីមាស |
| Paying for | បង់សម្រាប់ |
| How many students paid | សិស្សប៉ុន្មាននាក់បានបង់ |
| Total ($) | សរុប ($) |
| Where did it go? | តើវាទៅណា? |
| From an advance | ពីប្រាក់បុរេប្រទាន |
| Paid by the base | មូលដ្ឋានជាអ្នកបង់ |
| Nothing in this period. | គ្មានអ្វីក្នុងរយៈពេលនេះទេ។ |
| Paid with base money for now, or from a settled advance. Tick the receipt when it’s in hand. | សម្រាប់ពេលនេះ បង់ដោយលុយមូលដ្ឋាន ឬពីប្រាក់បុរេប្រទានដែលបានទូទាត់។ ធីកវិក្កយបត្រនៅពេលវានៅក្នុងដៃ។ |
| Advanced, out now | បុរេប្រទាន ដែលនៅខាងក្រៅឥឡូវ |
| Spent from them | ចំណាយពីវា |
| No advance is out right now. When the finance office gives YDC a cash advance or an ABA advance in the finance tool (fund: YDC), it shows here by itself — then log what you spend from it. | ឥឡូវគ្មានប្រាក់បុរេប្រទាននៅខាងក្រៅទេ។ នៅពេលការិយាល័យហិរញ្ញវត្ថុផ្តល់ប្រាក់បុរេប្រទានជាសាច់ប្រាក់ ឬតាម ABA ដល់ YDC ក្នុងឧបករណ៍ហិរញ្ញវត្ថុ (មូលនិធិ៖ YDC) វានឹងបង្ហាញនៅទីនេះដោយខ្លួនឯង — រួចកត់ត្រាអ្វីដែលអ្នកចំណាយពីវា។ |
| Stored at the base | ផ្ញើទុកនៅមូលដ្ឋាន |
| kept for YDC | រក្សាទុកសម្រាប់ YDC |
| Rent sent | ថ្លៃឈ្នួលដែលបានផ្ញើ |
| once a term | ម្តងក្នុងមួយវគ្គ |
| Rent for {q} | ថ្លៃឈ្នួលសម្រាប់ {q} |
| {r} classrooms × {p} a month × 3 months = {q} for the term | ថ្នាក់រៀន {r} × {p} ក្នុងមួយខែ × ៣ ខែ = {q} សម្រាប់វគ្គ |
| {d} days a week · about {a} a classroom per teaching day. | {d} ថ្ងៃក្នុងមួយសប្តាហ៍ · ប្រហែល {a} ក្នុងមួយថ្នាក់ ក្នុងមួយថ្ងៃបង្រៀន។ |
| No rent set yet. Set what a classroom costs a month below. | មិនទាន់កំណត់ថ្លៃឈ្នួលទេ។ កំណត់ថ្លៃមួយថ្នាក់ក្នុងមួយខែខាងក្រោម។ |
| Sent {date} | បានផ្ញើ {date} |
| Not sent yet | មិនទាន់ផ្ញើ |
| sent once a term | ផ្ញើម្តងក្នុងមួយវគ្គ |
| Send this term’s rent · {a} | ផ្ញើថ្លៃឈ្នួលវគ្គនេះ · {a} |
| Change the rent | ប្តូរថ្លៃឈ្នួល |
| Per classroom, a month ($) | មួយថ្នាក់ ក្នុងមួយខែ ($) |
| Classrooms | ថ្នាក់រៀន |
| Days a week they’re used | ចំនួនថ្ងៃក្នុងមួយសប្តាហ៍ដែលប្រើ |
| Rent | ថ្លៃឈ្នួល |
| Storing funds | ផ្ញើមូលនិធិទុក |
| from {f} | ពី {f} |
| Nothing sent to the base yet. | មិនទាន់មានអ្វីផ្ញើទៅមូលដ្ឋានទេ។ |
| Amount ($) | ចំនួន ($) |
| Log a transfer to the base | កត់ត្រាការផ្ទេរទៅមូលដ្ឋាន |
| Transfers to the base | ការផ្ទេរទៅមូលដ្ឋាន |
| Storing funds keeps YDC’s money at the base (it stays in YDC’s funds, under Base ABA/Cash). Rent is paid to the base. Neither is an expense. | ការផ្ញើមូលនិធិទុក គឺរក្សាលុយរបស់ YDC នៅមូលដ្ឋាន (វានៅតែក្នុងមូលនិធិរបស់ YDC ក្រោម ABA/សាច់ប្រាក់មូលដ្ឋាន)។ ថ្លៃឈ្នួលគឺបង់ទៅមូលដ្ឋាន។ ទាំងពីរមិនមែនជាចំណាយទេ។ |
| YDC’s finances are for YDC and the office. | ហិរញ្ញវត្ថុរបស់ YDC គឺសម្រាប់ YDC និងការិយាល័យ។ |
| Couldn’t load YDC’s finances. | មិនអាចផ្ទុកហិរញ្ញវត្ថុរបស់ YDC បានទេ។ |
| How many students paid? | តើសិស្សប៉ុន្មាននាក់បានបង់? |
| Check the rent, classrooms and days. | ពិនិត្យថ្លៃឈ្នួល ថ្នាក់រៀន និងចំនួនថ្ងៃ។ |
| Quarter (term) | ត្រីមាស (វគ្គ) |
| {a} a month each | {a} ក្នុងមួយខែ ម្នាក់ |
| {a} a student a month | {a} ក្នុងមួយសិស្ស ក្នុងមួយខែ |
| Students · {m} | សិស្ស · {m} |
| 📚 Books | 📚 សៀវភៅ |
| ✏️ Supplies | ✏️ សម្ភារៈ |
| ☕ Snacks | ☕ អាហារសម្រន់ |
| 🚐 Transport / delivery | 🚐 ការដឹកជញ្ជូន |
| 🖨️ Printing | 🖨️ ការបោះពុម្ព |
| Tab: Finance | ហិរញ្ញវត្ថុ |

## 259. The life game (teams/54-lifegame.js) — in the file, not km.js
Every Khmer line of the life game is written beside its English inside `public/teams/54-lifegame.js`: the screen's words
(`LG_TX`), the six stats (`LG_STATS`), the ten characters — name, one line, special moves, weak spots (`LG_CLASSES`) — the
eighteen games (`LG_GAMES`) and the six life stages (`LG_STAGES`). Drafts by Claude, not yet read by a native speaker. To
check first: "game" is ហ្គេម throughout; "quest" is បេសកកម្ម; the character names (អ្នកត្រួសត្រាយ, អ្នកប្រកាស, អ្នកគង្វាល, អ្នកប្រាជ្ញ,
អ្នកយាម, អ្នកសាងសង់, អ្នកយុទ្ធសាស្ត្រ, អ្នកច្នៃប្រឌិត, ម្ចាស់ផ្ទះ, មេក្រុម); and the line "if you end up isolated, you lost the game".


## §260 A quarter away, and why (Dec 2026)
The year's plan and the life game ask why someone is away for a quarter, and offer serving at our other campus.

| English | Khmer (draft) |
|---|---|
| Serve at our other campus | បម្រើនៅទីតាំងមួយទៀតរបស់យើង |
| Which base, and why? | មូលដ្ឋានណា ហើយហេតុអ្វី? |
| What would you do there, and why? | អ្នកនឹងធ្វើអ្វីនៅទីនោះ ហើយហេតុអ្វី? |
| Which school, and why? | សាលាណា ហើយហេតុអ្វី? |
| Where, for how long, and why? | នៅឯណា រយៈពេលប៉ុន្មាន ហើយហេតុអ្វី? |
| When, for how long, and why? | ពេលណា រយៈពេលប៉ុន្មាន ហើយហេតុអ្វី? |

## §261 My UofN degree (Dec 2026)
The ☰ item and the Tests tile. The page's own words are {en, km} in teams/55-uofn.js (`UO_TX`), drafts. UofN course names stay in English.

| English | Khmer (draft) |
|---|---|
| My UofN degree | សញ្ញាបត្រ UofN របស់ខ្ញុំ |
## 262. YDC's other income (53-ydcfin.js, Dec 2026)

At the bottom of YDC's Income tab: money that isn't class fees (a gift, a donation, a fundraiser) — where it came from, how much, and which of YDC's funds it went into. Drafts by Claude, unreviewed.

| English | Draft Khmer |
|---|---|
| Log other income | កត់ត្រាចំណូលផ្សេងទៀត |
| No other income in this period. | មិនទាន់មានចំណូលផ្សេងទៀតក្នុងរយៈពេលនេះទេ។ |
| Where did it come from? | មកពីណា? |
| e.g. a gift from a church, a fundraiser | ឧ. អំណោយពីព្រះវិហារ ការរៃអង្គាសប្រាក់ |
| Gifts, donations, a fundraiser or anything else that isn’t class fees. | អំណោយ ការបរិច្ចាគ ការរៃអង្គាសប្រាក់ ឬអ្វីផ្សេងទៀតដែលមិនមែនជាថ្លៃសិក្សា។ |

## 263. The advance tile: Cash and ABA apart (32-kitchen.js, Dec 2026)

On the Overview of Kitchen Finance, Hospitality's Finance and YDC's Finance, the tile with the advance money still out says how much
of it is cash and how much was sent to a joint ABA account, each on its own line. "ABA" is the bank's name and stays as it is. Drafts
by Claude, unreviewed.

| English | Draft Khmer |
|---|---|
| Out on advances | ប្រាក់បុរេប្រទាននៅខាងក្រៅ |

## 264. My Home's habit row, made smaller (19-ux.js, Dec 2026)
The small ▾ beside "Habits" in My Home's card; a screen reader reads it. It opens the extras: an earlier day, streaks, choosing habits.

| English | Draft Khmer |
|---|---|
| More habit options | ជម្រើសទម្លាប់បន្ថែម |
## 265. The weekly schedules: a team out on its outreach (07-health-leave.js, Dec 2026)
In the cooking schedule and morning chores editor: a name whose team is out on outreach at that time. {what} is the time and the
ministry ("9:00 AM–11:00 AM · LTN"), {days} days ("Tue, Thu").

| English | Draft Khmer |
|---|---|
| On outreach {what} | កំពុងចុះផ្សាយ {what} |
| On outreach {days} | កំពុងចុះផ្សាយ {days} |
| out on outreach | ចេញទៅចុះផ្សាយ |
| {n} name is on while their team is out on outreach — marked in red | មានឈ្មោះ {n} ត្រូវបានដាក់ ពេលក្រុមរបស់គេចេញទៅចុះផ្សាយ — បានគូសពណ៌ក្រហម |
| {n} names are on while their team is out on outreach — marked in red | (same) |

## 266. Students: Add students, the class link, Our students, My class (62-students.js, Dec 2026)
Admin → Add people → Add students (campus, school, names, one link for the class); My Ministry → Our students for a school's staff; the student app's My class. Claude's drafts, not yet reviewed. The class-link message is sent to students on Telegram, so it should read naturally.

- Hi! Here is the link for {school} in the YWAM GP app. → សួស្ដី! នេះជាតំណសម្រាប់ {school} ក្នុងកម្មវិធី YWAM GP។
- 1. Open it on your phone. → ១. បើកវានៅលើទូរស័ព្ទរបស់អ្នក។
- 2. Tap your name. → ២. ចុចលើឈ្មោះរបស់អ្នក។
- 3. Sign in with your Google (Gmail) account. → ៣. ចូលដោយប្រើគណនី Google (Gmail) របស់អ្នក។
- Hi {name}! Here is your link to the YWAM GP app. → សួស្ដី {name}! នេះជាតំណរបស់អ្នកទៅកម្មវិធី YWAM GP។
- Open it on your phone and sign in with your Google (Gmail) account. → បើកវានៅលើទូរស័ព្ទរបស់អ្នក ហើយចូលដោយប្រើគណនី Google (Gmail) របស់អ្នក។
- One link for the whole class · {school} → តំណតែមួយសម្រាប់ថ្នាក់ទាំងមូល · {school}
- Send it to the class: each student opens it, taps their name and signs in with Google. Then they are in the student app. → ផ្ញើវាទៅថ្នាក់៖ សិស្សម្នាក់ៗបើកវា ចុចលើឈ្មោះខ្លួន ហើយចូលដោយ Google។ បន្ទាប់មកពួកគេនៅក្នុងកម្មវិធីសិស្ស។
- The class link → តំណរបស់ថ្នាក់
- Keep this link — the app keeps only a lock for it, so it can’t show it again. Making a new one turns this one off. → រក្សាតំណនេះទុក — កម្មវិធីរក្សាទុកតែសោរបស់វា ដូច្នេះវាមិនអាចបង្ហាញវាម្ដងទៀតបានទេ។ ការបង្កើតតំណថ្មីនឹងបិទតំណនេះ។
- Make a new class link (the old one stops working) → បង្កើតតំណថ្នាក់ថ្មី (តំណចាស់ឈប់ដំណើរការ)
- Make the class link → បង្កើតតំណរបស់ថ្នាក់
- This class already has a link. If you still have it, send that one. → ថ្នាក់នេះមានតំណរួចហើយ។ បើអ្នកនៅមានវា សូមផ្ញើតំណនោះ។
- Make a new class link? The old one stops working. → បង្កើតតំណថ្នាក់ថ្មី? តំណចាស់នឹងឈប់ដំណើរការ។
- Add students → បន្ថែមសិស្ស
- Pick the campus and the school, type the students’ names, then send the class one link. Each student taps their name and signs in with Google, and has the student app. → ជ្រើសរើសទីតាំង និងសាលា វាយឈ្មោះសិស្ស បន្ទាប់មកផ្ញើតំណតែមួយទៅថ្នាក់។ សិស្សម្នាក់ៗចុចលើឈ្មោះខ្លួន ហើយចូលដោយ Google ហើយមានកម្មវិធីសិស្ស។
- {n} students added to {school} · {campus} → បានបន្ថែមសិស្ស {n} នាក់ទៅ {school} · {campus}
- already a student on this campus → ជាសិស្សនៅទីតាំងនេះរួចហើយ
- typed twice → វាយពីរដង
- not added → មិនបានបន្ថែម
- Or send each one their own link → ឬផ្ញើតំណផ្ទាល់ខ្លួនទៅម្នាក់ៗ
- Copy their link → ចម្លងតំណរបស់ពួកគេ
- Add more students → បន្ថែមសិស្សទៀត
- Their names — one a line → ឈ្មោះរបស់ពួកគេ — មួយបន្ទាត់ម្នាក់
- Add {n} students → បន្ថែមសិស្ស {n} នាក់
- Add the student → បន្ថែមសិស្ស
- Type at least one name. → វាយឈ្មោះយ៉ាងហោចណាស់មួយ។
- Our {school} students → សិស្ស {school} របស់យើង
- Only this school’s staff can see its students. → មានតែបុគ្គលិករបស់សាលានេះទេដែលអាចមើលឃើញសិស្សរបស់វា។
- {n} students · {j} in the app → សិស្ស {n} នាក់ · {j} នាក់នៅក្នុងកម្មវិធី
- No students yet. An admin adds them in Admin → Add people → Add students. → មិនទាន់មានសិស្សនៅឡើយ។ អ្នកគ្រប់គ្រងបន្ថែមពួកគេនៅក្នុង អ្នកគ្រប់គ្រង → បន្ថែមមនុស្ស → បន្ថែមសិស្ស។
- Goals {d}/{n} → គោលដៅ {d}/{n}
- See their app → មើលកម្មវិធីរបស់ពួកគេ
- Copy their own link → ចម្លងតំណផ្ទាល់ខ្លួនរបស់ពួកគេ
- Could not open their app → មិនអាចបើកកម្មវិធីរបស់ពួកគេបានទេ
- My class · {school} → ថ្នាក់របស់ខ្ញុំ · {school}
- Your classmates, and what each has chosen to share from their tests. → មិត្តរួមថ្នាក់របស់អ្នក និងអ្វីដែលម្នាក់ៗបានជ្រើសរើសចែករំលែកពីតេស្តរបស់ពួកគេ។
- Strengths many of you share → ចំណុចខ្លាំងដែលអ្នករាល់គ្នាជាច្រើនមានដូចគ្នា
- Take the personality and strengths tests under About me, and your classmates will see yours too. → ធ្វើតេស្តបុគ្គលិកលក្ខណៈ និងចំណុចខ្លាំងនៅក្រោម អំពីខ្ញុំ ហើយមិត្តរួមថ្នាក់របស់អ្នកក៏នឹងឃើញរបស់អ្នកដែរ។
- No tests shared yet → មិនទាន់បានចែករំលែកតេស្តនៅឡើយ
- Our students → សិស្សរបស់យើង
- Every student, their mentor and strengths, and the class link → សិស្សគ្រប់រូប អ្នកណែនាំ និងចំណុចខ្លាំងរបស់ពួកគេ និងតំណរបស់ថ្នាក់
- My class (classmates and their strengths) → ថ្នាក់របស់ខ្ញុំ (មិត្តរួមថ្នាក់ និងចំណុចខ្លាំងរបស់ពួកគេ)

## 267. Admin → Add people: Staff · Students · Teams, each school's link, typing your name on it (62-students.js, 43-teamapp.js, Dec 2026)
Students left HR for Admin → Add people. Claude's drafts, not yet reviewed; the join page's lines are read by new students.

- 2. Tap your name — or type it if it isn’t on the list. → ២. ចុចលើឈ្មោះរបស់អ្នក — ឬវាយវា បើវាមិនមាននៅក្នុងបញ្ជី។
- Also let people not on the list join by typing their name → អនុញ្ញាតឲ្យអ្នកដែលមិនមាននៅក្នុងបញ្ជី ចូលរួមដោយវាយឈ្មោះរបស់ពួកគេផងដែរ
- Only the list → តែក្នុងបញ្ជីប៉ុណ្ណោះ
- This class already has a link (made {date}). → ថ្នាក់នេះមានតំណរួចហើយ (បានបង្កើតនៅ {date})។
- {n} of {m} extra places used. → កន្លែងបន្ថែម {n} ក្នុងចំណោម {m} ត្រូវបានប្រើ។
- If you still have it, send that one. → បើអ្នកនៅមានវា សូមផ្ញើតំណនោះ។
- Each school on this campus, with the students accepted through the portal and anyone added by hand. Invite to app makes one link for the school: each student taps their name, signs in with Google, and has the student app. → សាលានីមួយៗនៅទីតាំងនេះ ជាមួយសិស្សដែលបានទទួលតាមរយៈវិបផតថល និងអ្នកដែលបានបន្ថែមដោយដៃ។ អញ្ជើញចូលកម្មវិធី បង្កើតតំណតែមួយសម្រាប់សាលា៖ សិស្សម្នាក់ៗចុចលើឈ្មោះខ្លួន ចូលដោយ Google ហើយមានកម្មវិធីសិស្ស។
- They are on their school’s card below — Invite to app sends the class its link. → ពួកគេនៅលើកាតសាលារបស់ពួកគេខាងក្រោម — អញ្ជើញចូលកម្មវិធី ផ្ញើតំណទៅថ្នាក់។
- Add names by hand · {campus} → បន្ថែមឈ្មោះដោយដៃ · {campus}
- Add names by hand → បន្ថែមឈ្មោះដោយដៃ
- Schools · {campus} → សាលា · {campus}
- {n} on the list · {a} accepted · {j} in the app → {n} នាក់ក្នុងបញ្ជី · បានទទួល {a} នាក់ · {j} នាក់នៅក្នុងកម្មវិធី
- Nobody on the list yet → មិនទាន់មាននរណាម្នាក់ក្នុងបញ្ជីនៅឡើយ
- has a link → មានតំណ
- ⏳ still applying — the app opens once they are accepted. → ⏳ នៅកំពុងដាក់ពាក្យ — កម្មវិធីបើក នៅពេលពួកគេត្រូវបានទទួល។
- Invite to app → អញ្ជើញចូលកម្មវិធី
- Every student profile — see their app, or archive a finished school → ប្រវត្តិរូបសិស្សទាំងអស់ — មើលកម្មវិធីរបស់ពួកគេ ឬទុកសាលាដែលបានបញ្ចប់ក្នុងបណ្ណសារ
- Each team that applied through the portal. Make its app link and send it to the team: each person taps their name and signs in with Google, and has the team’s view of the app. → ក្រុមនីមួយៗដែលបានដាក់ពាក្យតាមរយៈវិបផតថល។ បង្កើតតំណកម្មវិធីរបស់វា ហើយផ្ញើទៅក្រុម៖ ម្នាក់ៗចុចលើឈ្មោះខ្លួន ហើយចូលដោយ Google ហើយមានទិដ្ឋភាពរបស់ក្រុមនៃកម្មវិធី។
- No teams from the portal here or coming. A team gets its link once it applies through the portal. → មិនមានក្រុមពីវិបផតថលនៅទីនេះ ឬកំពុងមកទេ។ ក្រុមមួយទទួលបានតំណរបស់វា នៅពេលវាដាក់ពាក្យតាមរយៈវិបផតថល។
- Not on the list? Type your full name → មិនមាននៅក្នុងបញ្ជី? វាយឈ្មោះពេញរបស់អ្នក
- Type your full name → វាយឈ្មោះពេញរបស់អ្នក
- Your full name → ឈ្មោះពេញរបស់អ្នក
- ✓ That’s me → ✓ នោះគឺខ្ញុំ
- Use this name → ប្រើឈ្មោះនេះ
- Every place on this link is taken — ask the school’s staff for a new link. → កន្លែងទាំងអស់នៅលើតំណនេះត្រូវបានយកអស់ហើយ — សុំតំណថ្មីពីបុគ្គលិករបស់សាលា។
- That name is already on the list — tap it above instead. → ឈ្មោះនោះមាននៅក្នុងបញ្ជីរួចហើយ — សូមចុចលើវានៅខាងលើជំនួសវិញ។
- The people on our base: staff and their contracts, and everyone on their way in. → មនុស្សនៅមូលដ្ឋានរបស់យើង៖ បុគ្គលិក និងកិច្ចសន្យារបស់ពួកគេ និងអ្នកទាំងអស់ដែលកំពុងចូលមក។
- Back to My Ministry → ត្រឡប់ទៅការបម្រើរបស់ខ្ញុំ
- Back to Admin → ត្រឡប់ទៅអ្នកគ្រប់គ្រង
- Staff, students and teams — added by hand, with a link to send → បុគ្គលិក សិស្ស និងក្រុម — បន្ថែមដោយដៃ ជាមួយតំណដើម្បីផ្ញើ
- Staff → បុគ្គលិក
- Students → សិស្ស
- Teams → ក្រុម

## 268. No Gmail: a username and PIN on a school's link (43-teamapp.js, Dec 2026)

Shown on the join page once a student has picked or typed their name; the error lines show under it.

- No Gmail? Make a username and PIN instead → គ្មាន Gmail ទេ? បង្កើតឈ្មោះអ្នកប្រើ និងលេខ PIN ជំនួសវិញ
- Make a username and PIN → បង្កើតឈ្មោះអ្នកប្រើ និងលេខ PIN
- e.g. sokha.dts → ឧ. sokha.dts
- PIN (4 numbers) → លេខ PIN (លេខ ៤ ខ្ទង់)
- The same PIN again → លេខ PIN ដដែលម្តងទៀត
- Write them down. Next time, sign in on the YWAM GP Portal with this username and PIN, then tap Go to GP app. → សូមកត់ទុក។ លើកក្រោយ សូមចូលក្នុង YWAM GP Portal ដោយប្រើឈ្មោះអ្នកប្រើ និងលេខ PIN នេះ រួចចុច ទៅកាន់កម្មវិធី GP។
- Make my account → បង្កើតគណនីរបស់ខ្ញុំ
- A username is 2 to 20 letters or numbers (a dot, dash or _ is fine too), no spaces. → ឈ្មោះអ្នកប្រើមានអក្សរ ឬលេខពី ២ ដល់ ២០ (អាចប្រើចំណុច សញ្ញាដាច់ ឬ _ ក៏បាន) គ្មានដកឃ្លា។
- The PIN is 4 numbers. → លេខ PIN មានលេខ ៤ ខ្ទង់។
- The two PINs aren’t the same — type them again. → លេខ PIN ទាំងពីរមិនដូចគ្នាទេ — សូមវាយម្តងទៀត។
- That username is taken — choose another. → ឈ្មោះអ្នកប្រើនេះមានគេប្រើហើយ — សូមជ្រើសរើសឈ្មោះផ្សេង។
- You’ve already joined — sign in with the Google account or username you used before. → អ្នកបានចូលរួមរួចហើយ — សូមចូលដោយប្រើគណនី Google ឬឈ្មោះអ្នកប្រើដែលអ្នកបានប្រើពីមុន។

## 269. Live views: a school's student app and a team's app, for staff (05-admin-hr.js, 62-students.js, 43-teamapp.js, Dec 2026)

The bar over a read-only student or team app staff open; "See it as" picks the class or one student.

- Could not open the student app → មិនអាចបើកកម្មវិធីសិស្សបានទេ
- {school} as its students see it — live, read only → {school} ដូចដែលសិស្សរបស់វាឃើញ — ផ្ទាល់ អានបានតែប៉ុណ្ណោះ
- Viewing {name}’s app — live, read only → កំពុងមើលកម្មវិធីរបស់ {name} — ផ្ទាល់ អានបានតែប៉ុណ្ណោះ
- See it as → មើលជា
- The class · {school} → ថ្នាក់ · {school}
- Refresh → ធ្វើឲ្យថ្មី
- See the student app → មើលកម្មវិធីសិស្ស
- {n} in it → {n} នាក់នៅក្នុងនោះ
- See {school}’s student app → មើលកម្មវិធីសិស្សរបស់ {school}
- You’re seeing {team}’s app as they see it — live: their dates, numbers, strengths and schedule. Nothing you change here is kept. → អ្នកកំពុងមើលកម្មវិធីរបស់ {team} ដូចដែលពួកគេឃើញ — ផ្ទាល់៖ កាលបរិច្ឆេទ លេខ ចំណុចខ្លាំង និងកាលវិភាគរបស់ពួកគេ។ អ្វីដែលអ្នកផ្លាស់ប្តូរនៅទីនេះមិនត្រូវបានរក្សាទុកទេ។

## 270. Which DTS: naming a DTS school so its link is for it alone (62-students.js, Dec 2026)

On a campus's plain DTS card (Admin → Add people → Students, and My Ministry → Our students).

- Say which DTS this is first, so its link is for that school and nobody else. → សូមប្រាប់ជាមុនសិនថាវាជា DTS មួយណា ដើម្បីឲ្យតំណរបស់វាសម្រាប់តែសាលានោះ ហើយមិនសម្រាប់អ្នកផ្សេង។
- Set up a DTS school, so its students and its link belong to it. → រៀបចំសាលា DTS មួយ ដើម្បីឲ្យសិស្ស និងតំណរបស់វាជាកម្មសិទ្ធិរបស់សាលានោះ។
- Which DTS? → DTS មួយណា?
- e.g. October 2026 → ឧ. ខែតុលា ២០២៦
- Ends (if known) → បញ្ចប់ (បើដឹង)
- Make it this school → ធ្វើឲ្យវាជាសាលានេះ
- Set up a DTS school → រៀបចំសាលា DTS មួយ
- Say which DTS — for example October 2026. → សូមប្រាប់ថា DTS មួយណា — ឧទាហរណ៍ ខែតុលា ២០២៦។
- Add the day it starts, or the year in its name. → សូមបន្ថែមថ្ងៃដែលវាចាប់ផ្តើម ឬឆ្នាំនៅក្នុងឈ្មោះរបស់វា។
- Check the name and the dates. → សូមពិនិត្យឈ្មោះ និងកាលបរិច្ឆេទ។
- Only admins and the DTS staff can do this. → មានតែអ្នកគ្រប់គ្រង និងបុគ្គលិក DTS ទេដែលអាចធ្វើការនេះបាន។
- {school} is set up — its link is for it alone. → {school} ត្រូវបានរៀបចំហើយ — តំណរបស់វាសម្រាប់តែសាលានោះប៉ុណ្ណោះ។

## 271. A school's students: in the student app, accepted but not in it yet, still applying (62-students.js, Dec 2026)

The school card says who is in the student app (✓), who is accepted but still needs the link, and who is still applying (⏳ — they use the portal until they are accepted).

- `{n} on the list · {a} accepted · {j} in the student app` — {n} នាក់នៅក្នុងបញ្ជី · {a} នាក់ត្រូវបានទទួល · {j} នាក់នៅក្នុងកម្មវិធីសិស្ស
- `In the student app ({n})` — នៅក្នុងកម្មវិធីសិស្ស ({n})
- `Accepted, not in the student app yet ({n}) — send them the link with Invite to app.` — ត្រូវបានទទួល ប៉ុន្តែមិនទាន់នៅក្នុងកម្មវិធីសិស្ស ({n}) — ផ្ញើតំណឲ្យពួកគេដោយប្រើ អញ្ជើញចូលកម្មវិធី។
- `Still applying ({n}) — the portal only for now. The student app opens once they are accepted.` — កំពុងដាក់ពាក្យ ({n}) — សម្រាប់ពេលនេះ មានតែវិបផតថលប៉ុណ្ណោះ។ កម្មវិធីសិស្សនឹងបើក នៅពេលពួកគេត្រូវបានទទួល។
- `{n} students · {j} in the student app` — សិស្ស {n} នាក់ · {j} នាក់នៅក្នុងកម្មវិធីសិស្ស
- `In the student app` — នៅក្នុងកម្មវិធីសិស្ស
- `Has an account — hasn’t opened the student app yet` — មានគណនីហើយ — ប៉ុន្តែមិនទាន់បើកកម្មវិធីសិស្សនៅឡើយ

## 272. Admin → Your campus: switching the app between Siem Reap and Poipet (05-admin-hr.js, Dec 2026)

- `Your campus` — ទីតាំងរបស់អ្នក
- `Switch the app between Siem Reap and Poipet: My Ministry, Base, Team and the rest open on the campus you pick.` — ប្តូរកម្មវិធីរវាងសៀមរាប និងប៉ោយប៉ែត៖ កិច្ចការបម្រើរបស់ខ្ញុំ មូលដ្ឋាន ក្រុម និងផ្នែកផ្សេងទៀត បើកលើទីតាំងដែលអ្នកជ្រើសរើស។
- `Switching…` — កំពុងប្តូរ…
- `Could not switch campus — try again.` — មិនអាចប្តូរទីតាំងបានទេ — សូមព្យាយាមម្តងទៀត។

## 273. Outreach schedules: Repeat, like Google Calendar (36-outreach.js, Dec 2026)

The visit form's Repeat: Does not repeat · Every day · Every weekday · Pick the days (a round button a day), and Until.

- `Every weekday (Mon–Fri)` — រៀងរាល់ថ្ងៃធ្វើការ (ច័ន្ទ–សុក្រ)
- `Pick the days` — ជ្រើសរើសថ្ងៃ
- `Which days` — ថ្ងៃណាខ្លះ
- `Until the team leaves.` — រហូតដល់ក្រុមចាកចេញ។
- `Stops before the team leaves.` — ឈប់មុនពេលក្រុមចាកចេញ។
- `Every {days}` — រៀងរាល់ {days}
- `from {a} until {b}` — ពី {a} ដល់ {b}

## 274. A spend on an advance: change it, delete it, go over (32-kitchen.js, 16-dts.js, Dec 2026)
- `That’s fine — your own money or the exchange rate. The finance office sorts it out when they settle it.` — មិនអីទេ — ប្រហែលជាលុយផ្ទាល់ខ្លួនរបស់អ្នក ឬអត្រាប្តូរប្រាក់។ ការិយាល័យហិរញ្ញវត្ថុនឹងដោះស្រាយវា នៅពេលពួកគេទូទាត់។ (under an advance whose spends are more than it)
- `Tap a spend to change or delete it.` — ចុចលើការចំណាយមួយ ដើម្បីកែ ឬលុបវា។ (GPDTS → Finances → Advances)

## 276. Outreach groups: who is in which group (36-outreach.js, Dec 2026)
- `Who is in which group` — អ្នកណានៅក្រុមណា
- `Share everyone out` — ចែកគ្រប់គ្នាចូលក្រុម
- `Tap a group by each name. When a group is out on a visit, its people show as on outreach on the cooking and chores schedules (once the schedule is published).` — ចុចលើក្រុមមួយនៅក្បែរឈ្មោះនីមួយៗ។ ពេលក្រុមមួយចេញទៅធ្វើទស្សនកិច្ច អ្នកនៅក្នុងក្រុមនោះនឹងបង្ហាញថា «ចេញទៅផ្សព្វផ្សាយ» នៅលើកាលវិភាគចម្អិនម្ហូប និងការងារផ្ទះ (ពេលកាលវិភាគត្រូវបានផ្សព្វផ្សាយ)។
- `{n} not in a group yet` — {n} នាក់ មិនទាន់នៅក្នុងក្រុមណាទេ
- `Everyone is in a group` — គ្រប់គ្នានៅក្នុងក្រុមហើយ
- `Put the team’s names in their groups (Change the groups), so the cooking and chores schedules know who is out.` — ដាក់ឈ្មោះសមាជិកក្រុមទៅក្នុងក្រុមរបស់ពួកគេ (ប្តូរក្រុម) ដើម្បីឲ្យកាលវិភាគចម្អិនម្ហូប និងការងារផ្ទះដឹងថាអ្នកណាចេញទៅ។

## 277. The Cafe’s year report from the till (Dec 2026)
The Cafe Dashboard → Year card for HangPopok’s yearly report (cups, profit, cups of each kind).

- The till’s report for {year} → របាយការណ៍ពីម៉ាស៊ីនលក់សម្រាប់ឆ្នាំ {year}
- From HangPopok’s report for the year: its dates, the cups sold, the profit and the cups of each kind. → ពីរបាយការណ៍ប្រចាំឆ្នាំរបស់ HangPopok៖ កាលបរិច្ឆេទ ចំនួនកែវដែលបានលក់ ប្រាក់ចំណេញ និងចំនួនកែវនៃប្រភេទនីមួយៗ។
- Total cups sold → ចំនួនកែវដែលបានលក់សរុប
- Total profit (US$) → ប្រាក់ចំណេញសរុប (ដុល្លារ)
- Total profit → ប្រាក់ចំណេញសរុប
- Cups of each kind → ចំនួនកែវនៃប្រភេទនីមួយៗ
- Take it away → ដកវាចេញ
- Have the till’s report for {year}? Put its cups and profit in for the year’s recap. → មានរបាយការណ៍ពីម៉ាស៊ីនលក់សម្រាប់ឆ្នាំ {year} ទេ? ដាក់ចំនួនកែវ និងប្រាក់ចំណេញចូល សម្រាប់សេចក្តីសង្ខេបប្រចាំឆ្នាំ។
- Add the till’s report → បន្ថែមរបាយការណ៍ពីម៉ាស៊ីនលក់
- Entered by {name}. The year’s figure from the till — the weeks below are what the app counted. → បញ្ចូលដោយ {name}។ តួលេខប្រចាំឆ្នាំពីម៉ាស៊ីនលក់ — សប្តាហ៍ខាងក្រោម គឺជាអ្វីដែលកម្មវិធីបានរាប់។
- Type the cups and profit first. → វាយចំនួនកែវ និងប្រាក់ចំណេញជាមុនសិន។
- Take this report away? → ដករបាយការណ៍នេះចេញ?
- That isn’t here any more. → នោះមិននៅទីនេះទៀតទេ។
- No connection — try again. → គ្មានការតភ្ជាប់ — សូមព្យាយាមម្តងទៀត។

## 278. YDC in beta: the Dashboard first, the tools (24-school.js, 06-numbers-contract.js, Dec 2026)
The rest of the YDC page's words are {en, km} inside 24-school.js (YD_TX).
- The English level test: the link to send, and who it placed → តេស្តកម្រិតភាសាអង់គ្លេស៖ តំណសម្រាប់ផ្ញើ និងអ្នកដែលវាបានដាក់ថ្នាក់
- Fees in, expenses, advances and the rent → ថ្លៃសិក្សាចូល ការចំណាយ ប្រាក់បុរេប្រទាន និងថ្លៃជួល

## 279. A team’s numbers, fewer boxes: kids by boys and girls, hours worked out (06-numbers-contract.js, 43-teamapp.js, portal.html, Dec 2026)

The team’s weekly numbers no longer ask for gospel presentations, hours of service or men / women reached; the children they reached are two boxes, boys and girls, with the total under them. Labels are short (a box label in a two-column row).

- Children reached → កុមារដែលបានជួប
- Total kids → កុមារសរុប
- Boys Reached → ក្មេងប្រុសដែលបានជួប
- Girls Reached → ក្មេងស្រីដែលបានជួប
- Hours of service (everyone) → ម៉ោងបម្រើ (ទាំងអស់គ្នា)
- {h} hours of service each · {all} in all → ម្នាក់ៗបម្រើ {h} ម៉ោង · សរុប {all} ម៉ោង
- {h} hours of service each → ម្នាក់ៗបម្រើ {h} ម៉ោង
- Hours of service are worked out: 30 hours a week each — {h} hours each for these dates. → ម៉ោងបម្រើត្រូវបានគណនាដោយស្វ័យប្រវត្តិ៖ ម្នាក់ៗ ៣០ ម៉ោងក្នុងមួយសប្តាហ៍ — ម្នាក់ៗ {h} ម៉ោង សម្រាប់កាលបរិច្ឆេទទាំងនេះ។
- Hours of service each person on a team gives while with us: 30 hours a week, worked out by the app from the team's dates. → ម៉ោងបម្រើដែលសមាជិកក្រុមម្នាក់ៗផ្តល់ ពេលនៅជាមួយយើង៖ ៣០ ម៉ោងក្នុងមួយសប្តាហ៍ ដែលកម្មវិធីគណនាពីកាលបរិច្ឆេទរបស់ក្រុម។
- Boys among the children your team reached this week. → ក្មេងប្រុសក្នុងចំណោមកុមារដែលក្រុមរបស់អ្នកបានជួបសប្តាហ៍នេះ។
- Girls among the children your team reached this week. → ក្មេងស្រីក្នុងចំណោមកុមារដែលក្រុមរបស់អ្នកបានជួបសប្តាហ៍នេះ។

## 280. Our year: the recap story, in beta (59-beta.js, recap.html, Dec 2026)

The ☰ item that opens the year’s story. The story itself is English for now.

- Our year → ឆ្នាំរបស់យើង

## 281. By quarter: YDC's and GP Media's numbers a quarter at a time (41-mbook.js, Dec 2026)

The quarterly book on YDC's and GP Media's My Ministry: tab label, the boxes' names (short — they sit in small tiles), and the lines round them.

- {year} — the whole year → {year} — ពេញមួយឆ្នាំ
- Enter each quarter’s numbers once. They go into the year’s story and the report for supporters. → បញ្ចូលលេខរបស់ត្រីមាសនីមួយៗម្ដង។ វានឹងចូលទៅក្នុងរឿងរ៉ាវប្រចាំឆ្នាំ និងរបាយការណ៍សម្រាប់អ្នកគាំទ្រ។
- This year’s total was entered as one figure for the whole year. → ចំនួនសរុបឆ្នាំនេះ ត្រូវបានបញ្ចូលជាលេខតែមួយសម្រាប់ពេញមួយឆ្នាំ។
- Each quarter → ត្រីមាសនីមួយៗ
- Only if you have just the year’s total → តែនៅពេលអ្នកមានត្រឹមតែចំនួនសរុបប្រចាំឆ្នាំ
- Highlights — top posts, what stood out (optional) → ចំណុចលេចធ្លោ — ការបង្ហោះល្អបំផុត អ្វីដែលលេចធ្លោ (មិនចាំបាច់)
- Clear these numbers → លុបលេខទាំងនេះ
- That quarter can’t be entered yet. → មិនទាន់អាចបញ្ចូលត្រីមាសនោះបានទេ។
- Clear these numbers? → លុបលេខទាំងនេះឬ?
- Passed → ជាប់
- Failed → ធ្លាក់
- Facebook views → ការមើលលើ Facebook
- Facebook interactions → អន្តរកម្មលើ Facebook
- Facebook posts → ការបង្ហោះលើ Facebook
- Instagram views → ការមើលលើ Instagram
- Instagram reach → ការឈានដល់លើ Instagram
- Instagram interactions → អន្តរកម្មលើ Instagram
- Instagram posts → ការបង្ហោះលើ Instagram
- Views (Facebook + Instagram) → ការមើល (Facebook + Instagram)
- Interactions → អន្តរកម្ម
- Posts → ការបង្ហោះ

## 282. The Cafe: count the cash before opening and at closing (04-ministry-strengths.js, Dec 2026)

- Count the cash in the drawer ($) → រាប់សាច់ប្រាក់ក្នុងថត ($)
- Count it before you open. At closing you count it again. → រាប់វាមុនពេលបើក។ ពេលបិទ អ្នករាប់វាម្ដងទៀត។
- started with {amount} cash → ចាប់ផ្ដើមដោយសាច់ប្រាក់ {amount}
- Started with {a} · closed with {b} · {c} more cash in the drawer → ចាប់ផ្ដើម {a} · បិទ {b} · សាច់ប្រាក់ក្នុងថតកើនឡើង {c}
- Count the cash in the drawer now ($) → រាប់សាច់ប្រាក់ក្នុងថតឥឡូវនេះ ($)
- You started today with {amount}. → ថ្ងៃនេះអ្នកចាប់ផ្ដើមដោយ {amount}។
- Count the cash in the drawer first → សូមរាប់សាច់ប្រាក់ក្នុងថតជាមុនសិន
- Opening the cafe counts the day as open. Conversations, salvations, events and expenses fill this week’s numbers by themselves; the cups sold and the income come from the POS and are typed once a week, on Friday. → ការបើកហាងកាហ្វេ រាប់ថ្ងៃនោះថាបានបើក។ ការសន្ទនា ការទទួលសេចក្ដីសង្គ្រោះ កម្មវិធី និងការចំណាយ បំពេញលេខរបស់សប្តាហ៍នេះដោយខ្លួនឯង; ចំនួនកែវដែលបានលក់ និងចំណូល មកពីម៉ាស៊ីន POS ហើយវាយបញ្ចូលម្ដងក្នុងមួយសប្តាហ៍ នៅថ្ងៃសុក្រ។

## 283. The Cafe's day step by step, its Dashboard, and an event's people (66-cafeday.js, 50-cafeev.js, Dec 2026)

The walk-through's own words are {en, km} in CF_TX (66-cafeday.js), a draft. Through t():
- Scoreboard and numbers → តារាងពិន្ទុ និងលេខ
- Not decided yet → មិនទាន់សម្រេច
- Who is helping? → តើនរណាជួយ?
- Partnering with a ministry? (optional) → ធ្វើការជាមួយកិច្ចការបម្រើណាមួយទេ? (ស្រេចចិត្ត)
- e.g. Evangelism, YDC, a local church → ឧ. ការផ្សាយដំណឹងល្អ YDC ព្រះវិហារក្នុងតំបន់

## 284. Evangelism's Dashboard (49-evhub.js, Dec 2026)

Its words are {en, km} in EV_TX (49-evhub.js), a draft; "Healings" (the shared outreach numbers) uses the existing entry.
## 285. My finances: support from the finance office by month, and base money held (34-myfinance.js, Dec 2026)
The finance office's support report and advances, as linked in the finance tool's Link tab, on each person's My finances
Overview. "Base money" is the base's money an advance puts in someone's hands — not their support. Drafts, unreviewed.
- "Your support", "Month before" / "Month after" (arrow labels), "Support received in {month}", "{n} supporters"
- "If someone you expected is missing, or an amount looks wrong, tell the finance office."
- "Base money you’re holding", "Base money with you now · {n}" (n = how many advances), "Advance", "ABA advance"
- "given {date} · {n} days out", "Hand in the receipts and any cash left to the office."

## 286. GPDTS: what is spent from an advance is an expense at once (16-dts.js, Dec 2026)
A spend logged on an advance shows in Expenses straight away, marked as from the advance. Drafts, unreviewed.
- "From an advance" (a tag under the expense), "With the advance" (in the "receipt given to the office" column)
- "Counted as spent in Expenses and the Budget as soon as it is logged."
- "Pick its line on Advances" (a button)

## 287. The Cafe's bank report for the year (04-ministry-strengths.js, Dec 2026)
On the Cafe's Dashboard → Year, beside the till's report: what the cafe started the year with in ABA, what it spent (ABA, cash) and what is left (ABA, cash). Drafts, unreviewed.
- "The bank report", "The year’s reports for {year}" (headings)
- "Started the year with (ABA)", "Spent from ABA", "Spent in cash", "Left in ABA" (box labels); "Started with", "Left over", "in ABA", "cash" (short labels on the figures)
- "What the cafe started the year with, what it spent and what is left. Money left over, not income."
- "Money left over, not income or sales." — it matters this one is clear: the figure is not money earned
- "Have the till’s report or the bank report for {year}? Put them in for the year’s recap."
- "Type the cups and profit, or the bank figures, first."

## 288. An accepted staff applicant opens the staff app from the portal (portal.html, Dec 2026)
On a staff applicant's portal dashboard. Before they are accepted, a line says a button will come; once accepted, the button turns their account into their staff account and opens the GP app. Drafts, unreviewed.
- "Open the YWAM GP staff app" (the button)
- "Once you are accepted, a button here opens the YWAM GP staff app for you, with the same sign-in."
- "You’re accepted! This turns your account into your staff account — sign in to the GP app the same way you sign in here. A few questions come first: your ministry, your mentor and your staff papers."
- "Your application isn’t accepted yet.", "Could not open the staff app — try again, or message our team." (messages)

## 290. Admin → App problems (70-problems.js, Dec 2026)
An admin's list of what broke in the app. The page's own words are {en, km} in AP_TX (70-problems.js). Drafts, unreviewed.
- "App problems" (the tool's name)
- "What broke on people’s phones or on the server — never who" (its line on Admin's home)

## 289. Guests and speakers are emailed: their request, then their booking (portal.html, 06-numbers-contract.js, Dec 2026)
After a guest or speaker sends the stay form with an email, the thank-you says one is on its way; SR Hospitality's request card says what each guest was emailed, with Send again. The emails themselves are written in api.js (stayMailWords_), Khmer under the English when the form was filled in Khmer. Drafts, unreviewed.
- "We have emailed a confirmation to {email}. This is not a booking yet — you will get another email once your room is booked." (the guest's thank-you)
- "Request confirmation emailed {date}", "Request confirmation not emailed", "The request confirmation could not be sent" (on the card)
- "“Your room is booked” emailed {date}", "Not emailed that their room is booked yet", "The “room is booked” email could not be sent", "Email them that it’s booked", "Send again"
- "No email given — call or message them to say their room is booked."
- "Booking saved — {name} has been emailed that their room is booked", "Booking saved — but the email to them could not be sent", "Email sent" (messages)
- "Emails aren’t set up for the app yet.", "They didn’t give an email.", "Book their beds first.", "The email could not be sent — try again." (errors)

## 291. A meeting's task into someone's big 3
The message when the person's three weekly goals are already full.

- They already have three goals that week. It stays in their tasks.

## 292. More scorecard numbers that count themselves
Short names on a ministry's Scorecard, each with its one-line explanation under the ⓘ; and two boxes the Community Night door team fills in.

- Guest Nights
- Nights our guests, speakers, teams and students slept here this week, one for each person each night (counts itself).
- Occupancy Rate (%)
- How full our beds were this week, from SR Hospitality’s bookings (counts itself).
- Repairs Completed
- Repairs finished this week — jobs other ministries asked Technical to fix (counts itself).
- Repairs Waiting
- Repairs asked for and not finished yet (counts itself).
- Average Days to Fix
- Days from when a repair was asked for to when it was done, on average, for this week’s repairs (counts itself).
- Maintenance Checks Done
- Checks ticked and rooms checked this week on Technical’s page (counts itself).
- Food Cost per Meal ($)
- Food money spent in a finished week divided by the meals served, from Kitchen Finance (counts itself).
- Attendance Rate (%)
- Students who were in class out of everyone on the roll this week (counts itself).
- New Students
- Students who started this week (counts itself).
- Everyone who came that night
- People who said yes to Jesus
- Scorecard check
- Which ministries’ numbers fill themselves in, and which have nothing yet
- Finish a job here or in GP Tasks and it counts by itself: one another ministry asked for is a repair, our own is a project.

## 293. Our socials: several pages, and each quarter
- Followers come in by themselves every morning, and Facebook’s views, interactions and posts for each quarter (see By quarter). Nobody types them. TikTok is still typed.
- a long-lived Page access token for each of this campus’s Facebook pages, with commas between (Meta for Developers → Graph API Explorer). An Instagram must be a business or creator account linked to its page.
- Our socials counted {n}. A number typed here replaces it.

## 294. GP Media: Dashboard, Posts, Gear
The page's own words are beside their English in public/teams/76-media.js (MD_TX) — drafts. Check "មក Community Night" and the ideas to start from (MD_START) first: young followers may read words like these.

- Each quarter’s views, interactions and posts
- Days Filmed
- Days GP Media went out filming this week (counts itself).
- Facebook Followers Gained
- New Facebook followers this week, less those who left (counts itself).
- Facebook Interactions
- Likes, comments, shares and taps on our Facebook posts this week (counts itself).
- Instagram Likes and Comments
- Likes and comments on the Instagram posts that went out this week (counts itself).
- Stories Told for Ministries
- Stories other ministries sent GP Media that went out this week (counts itself).

## 295. Technical: every A/C, tools and what to buy
The page's own words are beside their English in public/teams/77-tech.js (TC_TX) — drafts.

- A/Cs Cleaned
- A/C filters rinsed and full cleans done this week (counts itself).
- A/Cs on Schedule (%)
- A/Cs whose cleaning is not late, out of every A/C on the base (counts itself).

## 296. DBS, BCS, SMS and SOMD on GPDTS’s page (public/teams/16-dts.js, Dec 2026)
The lecture fee a school sets for itself (Database → Lecture fees).

- Set what this school costs for students from country A, B and C (US$). Then the total counts itself.
- Change the prices
- Counted from the portal: every student accepted for this school, at the price for the country they are from. It changes by itself as students are accepted.

## 297. Numbers that count themselves: Finances and the kitchen

Scorecard names and the KPI guide's one line under each.

| English | Khmer draft |
|---|---|
| Days Since Reconciled | ថ្ងៃគិតពីការផ្ទៀងផ្ទាត់ចុងក្រោយ |
| Days since the books were last matched to the bank, when the week ended (counts itself from the finance tool). | ថ្ងៃគិតពីការផ្ទៀងផ្ទាត់បញ្ជីជាមួយធនាគារចុងក្រោយ នៅចុងសប្តាហ៍ (រាប់ដោយខ្លួនឯងពីឧបករណ៍ហិរញ្ញវត្ថុ)។ |
| Advances Still Open | បុរេប្រទានមិនទាន់ទូទាត់ |
| Advances given out and not settled yet, when the week ended (counts itself from the finance tool). | បុរេប្រទានដែលបានផ្តល់ ហើយមិនទាន់ទូទាត់ នៅចុងសប្តាហ៍ (រាប់ដោយខ្លួនឯងពីឧបករណ៍ហិរញ្ញវត្ថុ)។ |
| The most people at one meal this week (counts itself from Kitchen Finance). | ចំនួនមនុស្សច្រើនបំផុតនៅពេលអាហារមួយ ក្នុងសប្តាហ៍នេះ (រាប់ដោយខ្លួនឯងពីហិរញ្ញវត្ថុផ្ទះបាយ)។ |

## 298. GP Music's numbers from Worship Hub, and who is on campus for the kitchen

Scorecard names with their guide lines, and a small table on Kitchen Finance → Budget.

| English | Khmer draft |
|---|---|
| People Serving in Worship | អ្នកបម្រើក្នុងការថ្វាយបង្គំ |
| Services with a team on the plan whose day has come this week (counts itself from Worship Hub). | កម្មវិធីដែលមានក្រុមក្នុងផែនការ ហើយដល់ថ្ងៃហើយក្នុងសប្តាហ៍នេះ (រាប់ដោយខ្លួនឯងពី Worship Hub)។ |
| Different people on this week’s worship teams (counts itself from Worship Hub). | ចំនួនមនុស្សផ្សេងៗគ្នាក្នុងក្រុមថ្វាយបង្គំសប្តាហ៍នេះ (រាប់ដោយខ្លួនឯងពី Worship Hub)។ |
| On campus each day, by the app | អ្នកនៅមូលដ្ឋានរៀងរាល់ថ្ងៃ តាមកម្មវិធី |
| {n} people now | ឥឡូវ {n} នាក់ |
| Staff not on leave and everyone booked in SR Hospitality. Not everyone eats every meal, so you decide. | បុគ្គលិកដែលមិនឈប់សម្រាក និងអ្នកទាំងអស់ដែលបានកក់ក្នុង SR Hospitality។ មិនមែនគ្រប់គ្នាញ៉ាំគ្រប់ពេលទេ ដូច្នេះអ្នកសម្រេច។ |
| Guests | ភ្ញៀវ |

## 299. Church Partnerships: Dashboard and Churches
The page's own words are beside their English in public/teams/80-churchp.js (CPT_TX) — drafts. "Visit" is ទៅលេង throughout: check it is respectful enough for a visit to a pastor.

## 300. Intercession: the Dashboard

The page's own words are beside their English in public/teams/84-prayhub.js (PRH_TX) — drafts. Check first: "Amen, finish", and the line asking not to read private needs out loud.

| English | Khmer draft |
|---|---|
| Every Wednesday, planned or past | ថ្ងៃពុធទាំងអស់ បានរៀបចំ ឬកន្លងទៅ |

## 301. Sports: the Dashboard, Players, Coaches and kit

The page’s own words are beside their English in public/teams/86-sports.js (SPR_TX) — drafts. Check first: “Gone quiet”, “I checked on them” and “Being discipled”.

## 302. Around the department meeting

The page’s own words are beside their English in public/teams/87-deptlook.js (DL_TX, DL_WAIT, DL_SAY) — drafts. Check first: what a director says in each part (DL_SAY), as it is read out loud.

## 303. Teach a Library book: the slides (draft)

Not in km.js: the slide words for all 72 books are in `public/library-teach.js` (`km`), and the buttons and the teacher's notes in
`public/teams/88-teach.js` (`TCH_TX`, `TCH_S`, `TCH_N`). Worth a native speaker's eye first, since people will teach from them: the EOS books,
Why Not Women?, the marriage books, and Spiritual Warfare (its line from Genesis 3:15 against the Khmer Bible's own wording).

## 304. Staff debt on your own profile

The card on Profile & settings: "Staff debt: $75", with one short line under it.

- `You have paid ahead`
- `in credit`
- `for the two of you`
- `no balance under your name`

## 305. The Library's hundred books

- `Faith & mission`

The new shelf's name; the 28 new books' own Khmer is in `public/library-km.js` and `public/library-teach.js`. Read first: Killing Fields, Living
Fields (the names, and the chapter on the years of loss), The Hiding Place, The Cost of Discipleship, and every title.
- `Finish every task under this rock first. Then it is done by itself.`

## 306. The verse of the day: what God spoke to me

- `What God spoke to me`
- `What did God speak to you from this verse?`
- `Nobody has written yet today. Be the first.`
- `The Bible Recap`
- `Read today · {n}`
- `Nobody has ticked today’s reading yet`
- `Everyone sees that you read today, never what you read.`
- `Khmer 2005`

The pop-up behind My Home's verse. "What God spoke to me" is the title over what everyone writes. "The Bible Recap" is the podcast's own name and stays in English.

## 311. The Advisory Board: numbers linked to the leaders' scorecards (Dec 2026)

On the board's Overview, Campuses and Board room. "Base staff" = campus staff and YAP together; "on target last week" = the goal was reached.

- {b} base staff · {m} ministry staff
- Leadership’s Scorecard
- {d} of {n} on target last week
- no figures last week
- no numbers starred yet
- Used the app last week
- Used the app
- of the staff last week
- Check-ins answered last week
- {d} of {n} staff
- on target last week
- The director’s Scorecard
- usual week
- {campus}: what its leaders are watching
- The numbers on their own meeting’s Scorecard, last week against the goal. To read.
- Its leaders haven’t starred a number yet.
- Both campuses together
- Base staff (campus and YAP)
- Weekly check-ins answered (%)
- Staff who used the app (%)
- Staff who set weekly goals (%)
- Staff with a mentor (%)
- Contracts in force (%)
- Rocks on track (%)
- Cash and bank ($)
- Staff debt ($)
- as of {date}

## 312. The board: before the meeting, trend lines; two things missing from a profile (Dec 2026)

"rising / falling / steady" sit under a small line chart, very little room.

- rising
- falling
- steady
- {n} weeks: from {a} to {b}
- The board’s own numbers
- Before the meeting
- Before the board meeting
- {d} of {n} numbers reached their goal last week. Only the ones that didn’t are here.
- {d} of {n} numbers reached their goal last week.
- No number with a goal had a figure last week.
- Rocks off track
- Everything reached its goal.
- Copy to send to the board
- Two quick things about you
- One quick thing about you
- So the base knows who is here. You can change it any time in your profile.
- Pick one first.

## 307. SR Hospitality: Stays, Book it, Arrived and Left

- `Choose beds myself`
- `Picked {a} of {b} beds and put {n} names in them. Check them, then Save.`
- `Picked {a} of {b} beds. Check them, then Save.`
- `No beds free for all of those nights — the booking can still hold the number of beds, to pick later.`
- `Due {date} — here yet?`
- `Arriving today`
- `Leaving today`
- `Arrived {date}`
- `Stay ended {date}`
- `Here early`
- `Not here yet`
- `Undo arrived`
- `Moved out`
- `Undo left`
- `Rooms to get ready`
- `After {names} · {date}`
- `Next: {name} {date}`
- `Ready`
- `Coming later`
- `Living here`
- `Left in the last 2 weeks`
- `Older stays`
- `Has {name} moved out? Their bed is free from tonight.`
- `Marked as arrived — their application is ticked Arrived too`
- `That’s already marked.`
- `Their first night hasn’t come yet.`
- `Nothing to take back.`

The hospitality team's booking page. Arrived / Left are buttons a stay is marked with as people come and go; "Book it" picks the beds for a request in one tap. Short labels on buttons — keep them short.

## 308. SR Hospitality: where is ___ sleeping, and the way to the Dashboard

- `Where is ___ sleeping?`
- `Nobody by that name in a stay now or coming.`
- `lives here`
- `no bed yet`
- `1 thing needs you — on Hospitality’s Dashboard`
- `{n} things need you — on Hospitality’s Dashboard`
- `{n} pts`

The search box on Hospitality's Dashboard ("___" stands for a person's name); the line on Stays that goes to the Dashboard;
the points under your name on My Home.

## 309. SR Hospitality: mattresses on the floor, Pick for me, how to read the beds

- `Pick for me`
- `Not enough beds free for those nights — short by {n}. Tap ＋ Mattresses on a room to put mattresses on its floor; they are picked for this booking straight away.`
- `Each box is one bed on this night. Filled in = someone sleeps there (their name is under it). White = free. A dashed edge = a mattress or extra space. To move someone: tap them, then tap the bed they go to. Full? ＋ Mattresses on a room adds floor spaces.`
- `How to read this`
- `Each row is a room, each column a night. The number in a box is how many beds in that room are still free that night.`
- `Green — the whole room is free`
- `Yellow — some beds are taken; the number is what is still free`
- `Grey — full`
- `Tap any box to open that night: every room, and who sleeps in which bed.`
- `Mattresses`
- `Mattresses on the floor:`
- `Add {n}`
- `Take away the empty ones ({n})`
- `{n} mattresses added and picked for this booking`
- `{n} mattresses added to {room}`
- `Empty mattresses taken away`
- `{n} more need a place — add mattresses to a room below (＋ Mattresses).`

"Mattresses" is the button on each room that adds floor spaces when the beds run out; the long lines explain the Free beds grid and the bed board.

## 310. My Home: Weekly goals as a widget

- `No goals for this week yet — tap to set three.`

The Weekly goals widget on My Home's card, when the week has none.


## §311 Outreach schedule, one step at a time; Staff away (Dec 2026)

The outreach visit form now goes step by step (team, what, when, details) with a summary on top; SR Hospitality's Staff away joins follow-on leave and marks one still waiting.

- away until {date} → នៅឆ្ងាយរហូតដល់ {date}
- Not approved yet — these dates may change → មិនទាន់អនុម័តនៅឡើយ — កាលបរិច្ឆេទទាំងនេះអាចផ្លាស់ប្តូរ
- You are changing → អ្នកកំពុងកែប្រែ
- You are adding → អ្នកកំពុងបន្ថែម
- What — not chosen yet → អ្វី — មិនទាន់ជ្រើសរើសនៅឡើយ
- Step {n} of {m} → ជំហានទី {n} នៃ {m}
- When → ពេលណា
- Which team is this for? → នេះសម្រាប់ក្រុមណា?
- What are they doing? → តើពួកគេធ្វើអ្វី?
- When is it? → តើវានៅពេលណា?
- Who goes, and anything to add → អ្នកណាទៅ និងអ្វីដែលត្រូវបន្ថែម
- {min} runs {when}. → {min} ដំណើរការ {when}។
- How many on each was set with what they are doing. → ចំនួនមនុស្សសម្រាប់នីមួយៗ ត្រូវបានកំណត់រួចនៅពេលជ្រើសអ្វីដែលពួកគេធ្វើ។
- Still saving — one moment. → កំពុងរក្សាទុក — សូមរង់ចាំបន្តិច។
- Could not save — check your connection and tap Save again. What you typed is still here. → មិនអាចរក្សាទុកបានទេ — សូមពិនិត្យអ៊ីនធឺណិត ហើយចុចរក្សាទុកម្តងទៀត។ អ្វីដែលអ្នកបានវាយនៅដដែល។


## §312 Admin → Leave: change or remove a request (Dec 2026)

- Change this request → កែប្រែសំណើនេះ
- Changed by {name} → កែប្រែដោយ {name}
- Kind of leave → ប្រភេទច្បាប់
- They are told on their phone when the days, kind or status change. → ពួកគេនឹងទទួលបានដំណឹងនៅលើទូរស័ព្ទ នៅពេលថ្ងៃ ប្រភេទ ឬស្ថានភាពផ្លាស់ប្តូរ។
- Remove this request → លុបសំណើនេះ
- Pick both days. → សូមជ្រើសរើសថ្ងៃទាំងពីរ។
- The last day must be on or after the first. → ថ្ងៃចុងក្រោយត្រូវតែនៅថ្ងៃដំបូង ឬក្រោយនោះ។
- That is longer than leave can be. → នោះវែងជាងរយៈពេលច្បាប់ដែលអនុញ្ញាត។
- That request isn’t there any more. → សំណើនោះមិនមានទៀតទេ។
- Leave request changed → បានកែប្រែសំណើសុំច្បាប់
- Leave request removed → បានលុបសំណើសុំច្បាប់
- Remove this leave request? It is gone for good. → លុបសំណើសុំច្បាប់នេះឬ? វានឹងបាត់ជារៀងរហូត។

## §313 SR Hospitality: the guest booking link beside New booking (Dec 2026)

A button beside ＋ New booking on Stays; a tap shows the link a guest or speaker fills in to ask for a room.

| English | Draft Khmer |
|---|---|
| Guest booking link | តំណកក់បន្ទប់សម្រាប់ភ្ញៀវ |

## 315. SR Hospitality, simpler: Move people, the how-to, the booking form in steps (Dec 2026)

Short button labels (Move rooms, Move people, Pick this room) sit beside names on a phone: keep them short. "Room for all {n}" is a small badge.

- Their dates say they left on {date}, so their beds are free: {beds} → កាលបរិច្ឆេទរបស់ពួកគេបង្ហាញថាពួកគេបានចាកចេញនៅ {date} ដូច្នេះគ្រែរបស់ពួកគេទំនេរហើយ៖ {beds}
- {a} → {b} people → {a} → {b} នាក់
- Their booking is for {n} now. Beds freed: {beds} → ការកក់របស់ពួកគេឥឡូវសម្រាប់ {n} នាក់។ គ្រែដែលទំនេរ៖ {beds}
- Their booking is for {n} now. → ការកក់របស់ពួកគេឥឡូវសម្រាប់ {n} នាក់។
- Their booking is for {n} now — pick {m} more beds. → ការកក់របស់ពួកគេឥឡូវសម្រាប់ {n} នាក់ — ជ្រើសគ្រែ {m} ទៀត។
- How many? → ប៉ុន្មាននាក់?
- Names · {n} → ឈ្មោះ · {n}
- Names (optional) → ឈ្មោះ (មិនចាំបាច់)
- add, paste or bring them in from the portal → បន្ថែម បិទភ្ជាប់ ឬនាំចូលពីផតថល
- Beds · all {n} picked ✓ → គ្រែ · បានជ្រើសទាំង {n} ✓
- Change beds → ប្តូរគ្រែ
- Done with beds → ជ្រើសគ្រែរួចហើយ
- Or tap the beds yourself. You can leave some to pick later. → ឬចុចលើគ្រែដោយខ្លួនឯង។ អ្នកអាចទុកខ្លះជ្រើសពេលក្រោយ។
- Every bed they need is picked — the rest are greyed. → គ្រែទាំងអស់ដែលពួកគេត្រូវការបានជ្រើសហើយ — គ្រែផ្សេងទៀតត្រូវបានធ្វើឲ្យស្រអាប់។
- Hide the full rooms → លាក់បន្ទប់ដែលពេញ
- Show the full rooms ({n}) → បង្ហាញបន្ទប់ដែលពេញ ({n})
- Add a note → បន្ថែមកំណត់សម្គាល់
- diet, arrival time, who to contact → អាហារ ម៉ោងមកដល់ អ្នកត្រូវទាក់ទង
- Move rooms → ប្តូរបន្ទប់
- Move people → ផ្លាស់ប្តូរមនុស្ស
- Lives here → រស់នៅទីនេះ
- Here now · until {date} → នៅទីនេះឥឡូវ · ដល់ {date}
- Coming {date} → មកដល់ {date}
- Back to Stays → ត្រឡប់ទៅការស្នាក់នៅ
- Back to moving {name} → ត្រឡប់ទៅផ្លាស់ប្តូរ {name}
- Who is moving? Pick the team or guest. → តើនរណាផ្លាស់ប្តូរ? ជ្រើសក្រុម ឬភ្ញៀវ។
- Nobody is in a bed now or in the next 60 days. → គ្មាននរណាម្នាក់នៅលើគ្រែឥឡូវ ឬក្នុង ៦០ ថ្ងៃខាងមុខទេ។
- Find a name… → រកឈ្មោះ…
- {n} in beds → {n} នាក់នៅលើគ្រែ
- Someone else → អ្នកផ្សេង
- Who moves? Tap the people — or a whole room. → តើនរណាផ្លាស់ប្តូរ? ចុចលើមនុស្ស — ឬបន្ទប់ទាំងមូល។
- {n} picked → បានជ្រើស {n}
- Nobody picked yet → មិនទាន់ជ្រើសនរណាទេ
- Unpick everyone → ដោះចេញទាំងអស់
- Pick everyone → ជ្រើសទាំងអស់
- Bed not found → រកគ្រែមិនឃើញ
- Unpick this room → ដោះបន្ទប់នេះចេញ
- Pick this room → ជ្រើសបន្ទប់នេះ
- Bed → គ្រែ
- Where to? Tap a room for the {n} you picked. The count is the beds free for their stay, from tonight. → ទៅណា? ចុចលើបន្ទប់សម្រាប់ {n} នាក់ដែលអ្នកបានជ្រើស។ ចំនួននោះគឺគ្រែទំនេរសម្រាប់ការស្នាក់នៅរបស់ពួកគេ ចាប់ពីយប់នេះ។
- Men’s room → បន្ទប់បុរស
- Women’s room → បន្ទប់ស្ត្រី
- They’re in here → ពួកគេនៅទីនេះ
- Room for all {n} → មានកន្លែងសម្រាប់ទាំង {n}
- Move 1 person here → ផ្លាស់ ១ នាក់មកទីនេះ
- Move {n} people here → ផ្លាស់ {n} នាក់មកទីនេះ
- Move {n} here — the rest stay where they are → ផ្លាស់ {n} នាក់មកទីនេះ — អ្នកផ្សេងនៅកន្លែងដដែល
- To make space, tap someone below to move them somewhere else first. Or tap a bed to swap one of your people with whoever is in it. → ដើម្បីរកកន្លែង ចុចលើនរណាម្នាក់ខាងក្រោមដើម្បីផ្លាស់ពួកគេទៅកន្លែងផ្សេងជាមុនសិន។ ឬចុចលើគ្រែដើម្បីប្តូរមនុស្សម្នាក់របស់អ្នកជាមួយអ្នកដែលនៅទីនោះ។
- That bed is taken by {name} on some of those nights. Try another room. → គ្រែនោះ {name} បានយកហើយនៅយប់ខ្លះ។ សូមសាកបន្ទប់ផ្សេង។
- Someone moved in the meantime — the list is fresh now, try again. → មាននរណាម្នាក់បានផ្លាស់ប្តូរក្នុងពេលនេះ — បញ្ជីត្រូវបានធ្វើឲ្យថ្មីហើយ សូមសាកម្តងទៀត។
- Couldn’t move them — check your connection and try again. → មិនអាចផ្លាស់ពួកគេបានទេ — សូមពិនិត្យការតភ្ជាប់ ហើយសាកម្តងទៀត។
- Moved back → បានផ្លាស់ត្រឡប់វិញ
- Moved 1 person to {room} → បានផ្លាស់ ១ នាក់ទៅ {room}
- Moved {n} people to {room} → បានផ្លាស់ {n} នាក់ទៅ {room}
- Swap with {name} → ប្តូរជាមួយ {name}
- Move {name} somewhere else → ផ្លាស់ {name} ទៅកន្លែងផ្សេង
- To swap, pick just one of your people first. → ដើម្បីប្តូរ សូមជ្រើសមនុស្សតែម្នាក់របស់អ្នកជាមុនសិន។
- Swapped with {name} → បានប្តូរជាមួយ {name}
- How SR Hospitality works → របៀបប្រើ SR Hospitality
- Someone asks to stay → មាននរណាម្នាក់សុំស្នាក់នៅ
- Their request waits under “Waiting for beds” on Stays. Tap ✨ Book it: the app picks beds and puts names in. Check it, then Save. → សំណើរបស់ពួកគេរង់ចាំនៅក្រោម “រង់ចាំគ្រែ” ក្នុងការស្នាក់នៅ។ ចុច ✨ កក់វា៖ កម្មវិធីជ្រើសគ្រែ ហើយដាក់ឈ្មោះឲ្យ។ ពិនិត្យវា រួចរក្សាទុក។
- They arrive → ពួកគេមកដល់
- Tap ✓ Arrived on their card. When they go, tap ✓ Left, and their beds are free from that night. → ចុច ✓ បានមកដល់ លើកាតរបស់ពួកគេ។ ពេលពួកគេចេញ ចុច ✓ បានចាកចេញ ហើយគ្រែរបស់ពួកគេទំនេរចាប់ពីយប់នោះ។
- Move people to another room → ផ្លាស់មនុស្សទៅបន្ទប់ផ្សេង
- Tap 🔀 Move people (or 🔀 Move rooms on someone’s card). Pick who moves, then the room. Full room? Tap who is in it to move them out first, or swap. → ចុច 🔀 ផ្លាស់ប្តូរមនុស្ស (ឬ 🔀 ប្តូរបន្ទប់ លើកាតរបស់នរណាម្នាក់)។ ជ្រើសអ្នកដែលផ្លាស់ រួចជ្រើសបន្ទប់។ បន្ទប់ពេញ? ចុចលើអ្នកដែលនៅទីនោះដើម្បីផ្លាស់ពួកគេចេញជាមុន ឬប្តូរ។
- See who sleeps where → មើលថាអ្នកណាគេងនៅណា
- The Beds tab: Free beds shows which rooms have space each night; the Bed board shows every bed on one night. → ផ្ទាំងគ្រែ៖ គ្រែទំនេរ បង្ហាញបន្ទប់ណាមានកន្លែងរៀងរាល់យប់ ផ្ទាំងគ្រែ បង្ហាញគ្រែទាំងអស់ក្នុងមួយយប់។
- A guest or speaker wants a room → ភ្ញៀវ ឬអ្នកអធិប្បាយចង់បានបន្ទប់
- Tap 🔗 Guest booking link and send it to them. What they fill in comes here as a request. → ចុច 🔗 តំណកក់បន្ទប់សម្រាប់ភ្ញៀវ ហើយផ្ញើទៅពួកគេ។ អ្វីដែលពួកគេបំពេញ នឹងមកទីនេះជាសំណើ។
- Rooms and beds → បន្ទប់ និងគ្រែ
- Set up: add or change rooms, beds and who on staff lives where. → រៀបចំ៖ បន្ថែម ឬប្តូរបន្ទប់ គ្រែ និងបុគ្គលិកណារស់នៅណា។
## 314. The morning chores and the cooking schedule (Dec 2026)

How the base's own chores and meals read when the app is in Khmer, on the schedule, My Home and the shared picture. Check the everyday words for cleaning. The first is the link under the verse of the day.

- Read this verse in Khmer
- Courtyard
- Parking and garbage area
- Sweep and clean the courtyard, the eating area and in front of the coffee shop.
- Sweep and clean the parking area and the road in front of the base.
- Empty the bins, take the garbage out and clean the garbage area.
- The parking and garbage area needs at least as many people as the courtyard ({p} there, {c} in the courtyard).
- Photo Release Form
- Accident Waiver and Release of Liability Form
- Liability Release Waiver
- Acceptance of Place
- Child Protection Agreement — YWAM Siem Reap
- Breakfast 7:30
- Cooking 6:00
- Morning chore – Dishes
- Lunch 12:30
- Cooking 11:00
- Pray – Announcements
- Lunch dishes · Sweep-mop
- Dinner 6:30
- Cooking 5:00
- Dinner dishes · Sweep-mop
- Morning chores (8–8:30 AM)
- Family house
- Trash bags (weekend)
- Change all the trash bags around the base and sweep around the building.
- Saturday and Sunday.
- Plants (weekend)
- Water the plants around the base.
- Morning dishes
- Put away dishes, wash dishes, clean the sink, wipe all surfaces.
- Stairs 1–4
- Sweep and mop stairs 1–4.
- Office room
- Media room
- Sweep and mop inside and outside the room.
- Clean the bathroom and take out the trash.
- Bathroom on the rooftop
- Bathroom in the coffee shop and near the kitchen
- Clean the toilet, sink, floor, wall and mirror, and change the trash bags.
- Classroom 2 · Worship room
- Sweep and mop.
- Set out tables and chairs.
- Rooftop
- Sweep and mop the rooftop.
- Kitchen towels
- Change all the kitchen towels, put out the mopping liquid and clean the buckets.
- Open the doors 102, 103, 104, 203, 204, 205, 303, 304, 305
- Open the doors to every room for 15 minutes.
- Bean bags · green stage
- Wipe all the bean bags and vacuum the green stage.
- Stair railings
- Wipe the stair railings in hallways 1, 2, 3 and the Media room.
- Hallway 3
- Hallway 2
- Hallway 1
- Courtyard and parking area
- Sweep and clean the road in front of the base, the eating area and the coffee shop.
- Trash bags
- Glass doors, inside and outside
- Mon: classroom 2 · Tue: classroom 3, rooftop · Wed: meeting room, Media and office · Thu: classroom 2 · Fri: classroom 3, rooftop
- Air conditioners
- Mon: rooms 203, 204, 401 · Tue: rooms 205, 303, Media · Wed: 304, 305, office · Thu: coffee shop, worship room, classroom 1 · Fri: rooms 101–104 and the DTS classroom
- Plants
- Tables outside
- Clean all tables and chairs, and put them in order.
- Classroom 3 (rooftop) · tables
- Wipe all tables and chairs, and change the trash bags.
- Classroom 3 (rooftop) · rooms
- Sweep and mop inside and outside the classroom and around rooms 401 and 402.
- Classroom 1 (downstairs)
- Sweep and mop the stairs and vacuum.
- Mon, Wed, Fri: clean the glass door · Tue, Thu: clean the sofa and table.
- Coffee shop
- Clean all the tables in the coffee shop.
- Coffee shop glass door
- Clean the glass door inside and outside.
- Sweep under the house, change the trash bags and take the trash out.
- Sweep and clean the road in front.
- Sweep and mop the stairs.
- Water the plants around the house.
- Wipe the stair railings in hallways 1, 2, 3.
- Bathroom downstairs
- Clean the toilet, sink, floor, wall and mirror, and change the trash.

## 316. The outreach visit form on one page; Our papers in the Library (Dec 2026)

"Our papers" is a Library row heading: the papers HR asks everyone to read.

- Our papers → ឯកសាររបស់យើង
- Upload the staff manual and other papers in HR → ✍️ Required, and they show here for everyone. → ផ្ទុកសៀវភៅណែនាំបុគ្គលិក និងឯកសារផ្សេងទៀតឡើងក្នុង HR → ✍️ ចាំបាច់ ហើយវានឹងបង្ហាញនៅទីនេះសម្រាប់គ្រប់គ្នា។
- To read and sign → ត្រូវអាន និងចុះហត្ថលេខា
- To sign one, go to Profile → My contract. → ដើម្បីចុះហត្ថលេខា សូមចូលទៅ ប្រវត្តិរូប → កិច្ចសន្យារបស់ខ្ញុំ។
- Remove every day → លុបចេញគ្រប់ថ្ងៃ
- Which team? → ក្រុមណា?
- a note → កំណត់សម្គាល់
- +{n} teams → +{n} ក្រុម
- Description, who goes, other teams → ការពិពណ៌នា អ្នកណាទៅ ក្រុមផ្សេងទៀត
- Who goes, a note, other teams → អ្នកណាទៅ កំណត់សម្គាល់ ក្រុមផ្សេងទៀត
- Change this event → កែប្រែកម្មវិធីនេះ
## 315. The Library, simpler (Dec 2026)

A book's page has three big buttons — Read, Listen, Slideshow — with a small line under each, so keep these short. "My reading" is a tab beside "Books".

- My reading
- Habits & work
- Slideshow
- To watch or teach
- Read aloud to you
- Slides as PowerPoint
- Print the teacher’s notes
- Key idea {n}
- More options

## 317. Admin's campus view; Campus Leadership's Mentors (Dec 2026)
Admin → Look at a campus is only a view now (the profile never moves); Campus Leadership's My Ministry has a Mentors tab.

- Look at a campus → មើលមណ្ឌលមួយ
- See the app as the other campus sees it: My Ministry, Base, Team and the rest. Only a view — your profile stays where it is, and you still count in your own campus. → មើលកម្មវិធីដូចមណ្ឌលម្ខាងទៀតមើល៖ ការបម្រើរបស់ខ្ញុំ មូលដ្ឋាន ក្រុម និងផ្នែកផ្សេងទៀត។ គ្រាន់តែជាការមើលប៉ុណ្ណោះ — ប្រវត្តិរូបរបស់អ្នកនៅដដែល ហើយអ្នកនៅតែរាប់ក្នុងមណ្ឌលរបស់អ្នក។
- Your campus: {campus} → មណ្ឌលរបស់អ្នក៖ {campus}
- to change it, edit your own account under Accounts → ដើម្បីប្ដូរ សូមកែគណនីរបស់អ្នកនៅក្នុង គណនី
- Looking at {campus} → កំពុងមើល {campus}
- Back to {campus} → ត្រឡប់ទៅ {campus}
- Could not load the mentors. → មិនអាចផ្ទុកអ្នកណែនាំបានទេ។
- Who mentors whom on this campus. Tap someone to set or change their mentor. → អ្នកណាណែនាំអ្នកណានៅមណ្ឌលនេះ។ ចុចលើនរណាម្នាក់ ដើម្បីដាក់ ឬប្ដូរអ្នកណែនាំរបស់គេ។
- Mentors and the people they mentor → អ្នកណែនាំ និងអ្នកដែលពួកគេណែនាំ
- Choose their mentor → ជ្រើសអ្នកណែនាំរបស់គេ
- Mentor for {name} → អ្នកណែនាំសម្រាប់ {name}
- Someone can’t mentor themselves. → មនុស្សម្នាក់មិនអាចណែនាំខ្លួនឯងបានទេ។
- Mentor taken off → បានដកអ្នកណែនាំចេញ
- Choose their mentor first → សូមជ្រើសអ្នកណែនាំរបស់គេជាមុនសិន
- Take off their mentor? → ដកអ្នកណែនាំរបស់គេចេញ?

## 318. The leadership meeting: who is here, before Start (Dec 2026)
Shown above Start, over the faces of the leaders who have the meeting open.

- Here now · {n} → នៅទីនេះឥឡូវ · {n}
- Faces light up as people open the meeting → មុខរបស់អ្នកដែលបើកកិច្ចប្រជុំនឹងភ្លឺឡើង

## 319. SR Hospitality: the bed board, men's and women's rooms (Dec 2026)
On SR Hospitality → Beds → Bed board: the groups on top, placing people, the ♂ | ♀ switch on a room, and the messages when a move isn't allowed.

- {from}: {n} more people than beds → {from}៖ មនុស្សច្រើនជាងគ្រែ {n} នាក់
- {from} – {to}: up to {n} more people than beds → {from} – {to}៖ មនុស្សច្រើនជាងគ្រែរហូតដល់ {n} នាក់
- Men or women? → បុរស ឬស្ត្រី?
- {room} is a women’s room and {who} is a man. Pick a men’s room — or tap ♂ on the room if it is now a men’s room. → {room} ជាបន្ទប់ស្ត្រី ហើយ {who} ជាបុរស។ សូមជ្រើសបន្ទប់បុរស — ឬចុច ♂ លើបន្ទប់ ប្រសិនបើឥឡូវវាជាបន្ទប់បុរស។
- {room} is a men’s room and {who} is a woman. Pick a women’s room — or tap ♀ on the room if it is now a women’s room. → {room} ជាបន្ទប់បុរស ហើយ {who} ជាស្ត្រី។ សូមជ្រើសបន្ទប់ស្ត្រី — ឬចុច ♀ លើបន្ទប់ ប្រសិនបើឥឡូវវាជាបន្ទប់ស្ត្រី។
- {room} is a women’s room, and every woman in {name} already has a bed — the ones still waiting are men. → {room} ជាបន្ទប់ស្ត្រី ហើយស្ត្រីទាំងអស់ក្នុង {name} មានគ្រែរួចហើយ — អ្នកដែលនៅរង់ចាំគឺជាបុរស។
- {room} is a men’s room, and every man in {name} already has a bed — the ones still waiting are women. → {room} ជាបន្ទប់បុរស ហើយបុរសទាំងអស់ក្នុង {name} មានគ្រែរួចហើយ — អ្នកដែលនៅរង់ចាំគឺជាស្ត្រី។
- Men’s or women’s room → បន្ទប់បុរស ឬបន្ទប់ស្ត្រី
- {n} more people than beds on this night → យប់នេះមនុស្សច្រើនជាងគ្រែ {n} នាក់
- Add mattresses to a room (＋ Mattresses), or move a stay to other dates. → បន្ថែមពូកក្នុងបន្ទប់ (＋ ពូក) ឬប្ដូរការស្នាក់នៅទៅថ្ងៃផ្សេង។
- Two bookings in one bed → ការកក់ពីរនៅលើគ្រែតែមួយ
- Tap one of them, then a free bed, to move them. → ចុចលើម្នាក់ រួចចុចគ្រែទំនេរ ដើម្បីប្ដូរគេ។
- Here this night · {n} person → នៅទីនេះយប់នេះ · {n} នាក់
- Here this night · {n} people → នៅទីនេះយប់នេះ · {n} នាក់
- Tap a group to see its beds → ចុចលើក្រុមមួយ ដើម្បីមើលគ្រែរបស់ក្រុមនោះ
- {n} needs a bed → {n} នាក់ត្រូវការគ្រែ
- {n} need a bed → {n} នាក់ត្រូវការគ្រែ
- Placing {name} → កំពុងដាក់ {name} ចូលគ្រែ
- {n} person still needs a bed → នៅសល់ {n} នាក់ត្រូវការគ្រែ
- {n} people still need a bed → នៅសល់ {n} នាក់ត្រូវការគ្រែ
- Tap a free bed to put one person in it, or “Put … here” on a room to fill it. They keep the bed for the rest of their stay. → ចុចគ្រែទំនេរដើម្បីដាក់មនុស្សម្នាក់ ឬចុច «ដាក់ … នៅទីនេះ» លើបន្ទប់ដើម្បីបំពេញបន្ទប់។ ពួកគេរក្សាគ្រែនោះរហូតដល់ចប់ការស្នាក់នៅ។
- Who is in this bed? → តើអ្នកណានៅគ្រែនេះ?
- Type a name → វាយឈ្មោះ
- Save name → រក្សាទុកឈ្មោះ
- Blue is a men’s room, pink a women’s. The number is the beds free that night. → ពណ៌ខៀវជាបន្ទប់បុរស ពណ៌ផ្កាឈូកជាបន្ទប់ស្ត្រី។ លេខគឺចំនួនគ្រែទំនេរនៅយប់នោះ។
- Put {n} here → ដាក់ {n} នាក់នៅទីនេះ
- Nobody is waiting for a bed on this night. To move someone here, tap them first, then this bed. → យប់នេះគ្មាននរណារង់ចាំគ្រែទេ។ ដើម្បីប្ដូរនរណាម្នាក់មកទីនេះ សូមចុចលើគេជាមុន រួចចុចគ្រែនេះ។
- New booking in this bed → ការកក់ថ្មីសម្រាប់គ្រែនេះ
- How the bed board works → របៀបប្រើផ្ទាំងគ្រែ
- A group in amber on top still has people without a bed: tap it, then tap free beds — or “Put … here” on a room. ♂ | ♀ on a room says whose room it is; tap the other one to switch it. → ក្រុមពណ៌លឿងខាងលើនៅមានមនុស្សគ្មានគ្រែ៖ ចុចលើវា រួចចុចគ្រែទំនេរ — ឬចុច «ដាក់ … នៅទីនេះ» លើបន្ទប់។ ♂ | ♀ លើបន្ទប់ប្រាប់ថាជាបន្ទប់របស់អ្នកណា ចុចមួយទៀតដើម្បីប្ដូរ។
- {name} taken off {bed} → បានដក {name} ចេញពី {bed}
- {name} · 1 person put in {bed} → {name} · បានដាក់ ១ នាក់ក្នុង {bed}
- Moved to {bed} → បានប្ដូរទៅ {bed}
- Everyone in {name} has a bed ✓ → គ្រប់គ្នាក្នុង {name} មានគ្រែហើយ ✓
- Someone else has that bed later in their stay — pick another one. → មានអ្នកផ្សេងកក់គ្រែនោះនៅពេលក្រោយក្នុងការស្នាក់នៅរបស់ពួកគេ — សូមជ្រើសគ្រែផ្សេង។
- That bed is taken — tap a free one. → គ្រែនោះមានគេហើយ — សូមចុចគ្រែទំនេរ។
- {name} · {n} person put in {room} → {name} · បានដាក់ {n} នាក់ក្នុង {room}
- {name} · {n} people put in {room} → {name} · បានដាក់ {n} នាក់ក្នុង {room}
- {n} still need a bed → នៅសល់ {n} នាក់ត្រូវការគ្រែ
- {n} person sleeps in {room} tonight. Make it a women’s room? → យប់នេះមាន {n} នាក់គេងក្នុង {room}។ ធ្វើវាជាបន្ទប់ស្ត្រី?
- {n} people sleep in {room} tonight. Make it a women’s room? → យប់នេះមាន {n} នាក់គេងក្នុង {room}។ ធ្វើវាជាបន្ទប់ស្ត្រី?
- {n} person sleeps in {room} tonight. Make it a men’s room? → យប់នេះមាន {n} នាក់គេងក្នុង {room}។ ធ្វើវាជាបន្ទប់បុរស?
- {n} people sleep in {room} tonight. Make it a men’s room? → យប់នេះមាន {n} នាក់គេងក្នុង {room}។ ធ្វើវាជាបន្ទប់បុរស?
- {room} is a women’s room now → ឥឡូវ {room} ជាបន្ទប់ស្ត្រី
- {room} is a men’s room now → ឥឡូវ {room} ជាបន្ទប់បុរស
- Say who the room is for — men or women. → សូមប្រាប់ថាបន្ទប់នេះសម្រាប់អ្នកណា — បុរស ឬស្ត្រី។
- Not set — men or women? → មិនទាន់កំណត់ — បុរស ឬស្ត្រី?
- Choose… → ជ្រើសរើស…
- Women’s room → បន្ទប់ស្ត្រី
- Not set → មិនទាន់កំណត់

## 320. New Year, and points for finishing things (Dec 2026)
The board's "Where my points came from" list, on Team → This week. (The New Year look's own words are inline in 20-game.js, NY_TX.)
- Projects finished → គម្រោងដែលបានបញ្ចប់
- Rocks finished → ថ្មធំដែលបានបញ្ចប់
- 1-on-1s with a time set → ជំនួប 1-on-1 ដែលបានកំណត់ពេល
- Fireworks popped → កាំជ្រួចដែលបានបំផ្ទុះ
- {n} when one holds points, up to {m} a day → {n} ពេលមួយណាមានពិន្ទុ រហូតដល់ {m} ក្នុងមួយថ្ងៃ
- Finish a project → បញ្ចប់គម្រោងមួយ

## 321. Guests, and a photo on the request to stay (Dec 2026)
The guests' own form (portal, asked once). The Guests page's words are beside the English in 01-core.js (TOC_TX).
- A photo of you (optional) → រូបថតរបស់អ្នក (មិនបង្ខំ)
- So our team knows who to welcome. Only our staff see it. → ដើម្បីឲ្យក្រុមយើងស្គាល់អ្នកដែលត្រូវស្វាគមន៍។ មានតែបុគ្គលិករបស់យើងប៉ុណ្ណោះដែលឃើញ។

## 322. The round back button on every page (Dec 2026)
Read out by a screen reader; {name} is the page it goes to.
- Back to {name} → ត្រឡប់ទៅ {name}

## 323. YDC for parents (Dec 2026) — draft Khmer to review
- Parents → ឪពុកម្តាយ
- Parents and enrollment → ឪពុកម្តាយ និងការចុះឈ្មោះ
- Send parents this link, or let them scan it. They add their child, the child takes the level test and is put in the nearest class, and they pay. → ផ្ញើតំណនេះទៅឪពុកម្តាយ ឬឲ្យពួកគេស្កេន។ ពួកគេបន្ថែមកូន កូនធ្វើតេស្តកម្រិត រួចត្រូវបានដាក់ក្នុងថ្នាក់ជិតបំផុត ហើយពួកគេបង់ប្រាក់។
- Enrolling is closed. Parents with an account can still sign in. → ការចុះឈ្មោះបានបិទ។ ឪពុកម្តាយដែលមានគណនីនៅតែអាចចូលបាន។
- Open enrolling → បើកការចុះឈ្មោះ
- Close enrolling → បិទការចុះឈ្មោះ
- The YDC leader opens it. → អ្នកដឹកនាំ YDC ជាអ្នកបើក។
- Poster to print → ផ្ទាំងរូបភាពសម្រាប់បោះពុម្ព
- Before you send it → មុនពេលផ្ញើ
- No level test yet, so children skip it and you pick their class. → មិនទាន់មានតេស្តកម្រិត ដូច្នេះកុមាររំលងវា ហើយអ្នកជ្រើសថ្នាក់ឲ្យ។
- No class has a level. Give each class its level so children are placed by themselves. → គ្មានថ្នាក់ណាមានកម្រិតទេ។ សូមកំណត់កម្រិតឲ្យថ្នាក់នីមួយៗ ដើម្បីដាក់កុមារដោយស្វ័យប្រវត្តិ។
- The fee isn’t set. → មិនទាន់កំណត់តម្លៃ។
- Parents can’t see how to pay by bank yet. Add it below. → ឪពុកម្តាយមិនទាន់ឃើញរបៀបបង់តាមធនាគារទេ។ សូមបន្ថែមខាងក្រោម។
- Waiting to start · {n} → រង់ចាំចាប់ផ្តើម · {n}
- Nobody is waiting. → គ្មាននរណារង់ចាំទេ។
- Hasn’t taken the test → មិនទាន់ធ្វើតេស្ត
- Not paid → មិនទាន់បង់
- Will pay cash here → នឹងបង់សាច់ប្រាក់នៅទីនេះ
- Says they paid by bank → ប្រាប់ថាបានបង់តាមធនាគារ
- Tested Level {q}, put in Level {n} → តេស្តបានកម្រិត {q} ដាក់ក្នុងកម្រិត {n}
- written answers still to mark → ចម្លើយសរសេរមិនទាន់ដាក់ពិន្ទុ
- Transaction {r} → ប្រតិបត្តិការ {r}
- Parent → ឪពុកម្តាយ
- Fee received, let them in → បានទទួលប្រាក់ ឲ្យចូលរៀន
- Amount each month (US$) → ចំនួនក្នុងមួយខែ (US$)
- Amount (US$) → ចំនួន (US$)
- Months paid → ចំនួនខែដែលបានបង់
- First month → ខែដំបូង
- Paid by → បង់តាម
- Class → ថ្នាក់
- Let them come free → ឲ្យរៀនដោយឥតគិតថ្លៃ
- Let {name} start without paying? → ឲ្យ {name} ចាប់ផ្តើមដោយមិនបង់ប្រាក់?
- Take off the list → ដកចេញពីបញ្ជី
- Take {name} off the list? → ដក {name} ចេញពីបញ្ជី?
- They’re in ✓ → បានចូលរៀន ✓
- Payments to check · {n} → ការបង់ប្រាក់ត្រូវពិនិត្យ · {n}
- Received, record it → បានទទួល កត់ត្រា
- Not received → មិនបានទទួល
- Take this off the list? Nothing is recorded. → ដកវាចេញពីបញ្ជី? គ្មានអ្វីត្រូវបានកត់ត្រាទេ។
- How parents pay → របៀបឪពុកម្តាយបង់ប្រាក់
- Parents see this on the Pay page. They can always pay cash at YDC. → ឪពុកម្តាយឃើញវានៅទំព័របង់ប្រាក់។ ពួកគេតែងតែអាចបង់សាច់ប្រាក់នៅ YDC។
- Account name → ឈ្មោះគណនី
- Account number → លេខគណនី
- ABA payment link → តំណបង់ប្រាក់ ABA
- A note for parents → កំណត់ចំណាំសម្រាប់ឪពុកម្តាយ
- KHQR picture → រូបភាព KHQR
- Remove the picture → ដករូបភាពចេញ
- Parents with an account · {n} → ឪពុកម្តាយមានគណនី · {n}
- New PIN link → តំណលេខសម្ងាត់ថ្មី
- Send this to {name}. It works once, for 30 days. → ផ្ញើវាទៅ {name}។ ប្រើបានម្តង ក្នុងរយៈពេល ៣០ ថ្ងៃ។
- Unlink {name} → ផ្តាច់ {name}
- This parent will no longer see {name}. Go ahead? → ឪពុកម្តាយនេះនឹងលែងឃើញ {name}។ បន្ត?
- Their parent’s page → ទំព័រឪពុកម្តាយ
- Make a link for their parent, to follow attendance and scores on their own phone. → បង្កើតតំណសម្រាប់ឪពុកម្តាយ ដើម្បីតាមដានវត្តមាន និងពិន្ទុនៅលើទូរស័ព្ទ។
- Make the parent’s link → បង្កើតតំណឪពុកម្តាយ
- Children waiting to start: {n} → កុមារ {n} នាក់រង់ចាំចាប់ផ្តើម
- Payments to check: {n} → ការបង់ប្រាក់ {n} ត្រូវពិនិត្យ
- Open → បើក
- The link has to start with https:// → តំណត្រូវចាប់ផ្តើមដោយ https://
- Their parent enrolled them. Let them in from Parents once the fee is in. → ឪពុកម្តាយបានចុះឈ្មោះ។ ឲ្យចូលពីផ្នែកឪពុកម្តាយ ពេលបានទទួលប្រាក់។
- Somebody already did that. → មាននរណាម្នាក់បានធ្វើរួចហើយ។

**The parents’ page (public/ydc.html)** — please check the agreement and the payment lines first.
- Siem Reap → សៀមរាប
- Poipet → ប៉ោយប៉ែត
- That phone number or PIN isn’t right → លេខទូរស័ព្ទ ឬលេខសម្ងាត់មិនត្រឹមត្រូវ
- Too many tries. Wait 15 minutes → ព្យាយាមច្រើនដងពេក។ សូមរង់ចាំ ១៥ នាទី
- This number already has an account. Use its PIN to sign in → លេខនេះមានគណនីរួចហើយ។ សូមចូលដោយលេខសម្ងាត់របស់អ្នក
- Check the phone number → សូមពិនិត្យលេខទូរស័ព្ទ
- The PIN needs 6 numbers → លេខសម្ងាត់ត្រូវមាន ៦ ខ្ទង់
- The two PINs aren’t the same → លេខសម្ងាត់ទាំងពីរមិនដូចគ្នា
- Write the name → សូមសរសេរឈ្មោះ
- Check the date of birth → សូមពិនិត្យថ្ងៃខែឆ្នាំកំណើត
- Tick the box to agree → សូមធីកប្រអប់យល់ព្រម
- YDC isn’t enrolling right now → YDC មិនទាន់បើកចុះឈ្មោះទេ
- Too many for today. Ask YDC → ច្រើនពេកសម្រាប់ថ្ងៃនេះ។ សូមសួរ YDC
- The list is full. Ask YDC → បញ្ជីពេញហើយ។ សូមសួរ YDC
- That isn’t here any more. Ask YDC → រកមិនឃើញ។ សូមសួរ YDC
- Choose a class → សូមជ្រើសរើសថ្នាក់
- No internet. Try again → គ្មានអ៊ីនធឺណិត។ សូមព្យាយាមម្តងទៀត
- Sun → អាទិត្យ
- Mon → ចន្ទ
- Tue → អង្គារ
- Wed → ពុធ
- Thu → ព្រហស្បតិ៍
- Fri → សុក្រ
- Sat → សៅរ៍
- Upgrade your life. → កសាងជីវិតរបស់អ្នក
- Enroll my child → ចុះឈ្មោះកូន
- I already have an account → ចូលគណនី
- Make a parent account → បង្កើតគណនីឪពុកម្តាយ
- Your name (parent or guardian) → ឈ្មោះរបស់អ្នក (ឪពុក ម្តាយ ឬអាណាព្យាបាល)
- Phone number → លេខទូរស័ព្ទ
- Choose a 6-number PIN → បង្កើតលេខសម្ងាត់ ៦ ខ្ទង់
- Type the PIN again → វាយលេខសម្ងាត់ម្តងទៀត
- Next → បន្ទាប់
- Back → ត្រឡប់
- Sign in → ចូលគណនី
- PIN → លេខសម្ងាត់
- Sign in → ចូល
- Forgot your PIN? Ask YDC to send you a new link → ភ្លេចលេខសម្ងាត់? សូមសួរ YDC ឲ្យផ្ញើតំណថ្មី
- Go to the start → ទៅទំព័រដើម
- Choose a new PIN → បង្កើតលេខសម្ងាត់ថ្មី
- Your name → ឈ្មោះរបស់អ្នក
- 6-number PIN → លេខសម្ងាត់ ៦ ខ្ទង់
- If you already have an account, use the PIN you have → បើអ្នកមានគណនីរួចហើយ សូមប្រើលេខសម្ងាត់ចាស់
- New 6-number PIN → លេខសម្ងាត់ថ្មី ៦ ខ្ទង់
- Continue → បន្ត
- Add your child → បន្ថែមកូន
- Name in Khmer → ឈ្មោះជាភាសាខ្មែរ
- Name in English letters → ឈ្មោះជាអក្សរឡាតាំង
- Date of birth → ថ្ងៃខែឆ្នាំកំណើត
- Boy → ប្រុស
- Girl → ស្រី
- I am the parent or guardian, and I agree to YDC keeping this and my child’s school results → ខ្ញុំជាឪពុកម្តាយ ឬអាណាព្យាបាល ហើយយល់ព្រមឲ្យ YDC រក្សាទុកព័ត៌មាននេះ និងលទ្ធផលសិក្សា
- Level test → តេស្តកម្រិត
- Please don’t help. It finds the right class. Nobody passes or fails → កុំជួយឆ្លើយ។ តេស្តនេះរកថ្នាក់ដែលត្រឹមត្រូវ គ្មានជាប់ ឬធ្លាក់ទេ
- Start → ចាប់ផ្តើម
- Do it later → ធ្វើពេលក្រោយ
- Finish the test → ផ្ញើតេស្ត
- Choose a class → ជ្រើសរើសថ្នាក់
- YDC will tell you which class → YDC នឹងប្រាប់អ្នកអំពីថ្នាក់
- Great job! → ល្អណាស់!
- The test says Level  →  គឺជាថ្នាក់ជិតបំផុតដែលយើងមាន
- Level  →  គឺជាកន្លែងល្អដើម្បីចាប់ផ្តើម
- A teacher will check this and confirm the level → គ្រូនឹងពិនិត្យម្តងទៀត មុនពេលបញ្ជាក់កម្រិត
- Pay → បង់ប្រាក់
- Pay later → បង់ពេលក្រោយ
- YDC will tell you the fee → YDC នឹងប្រាប់អ្នកអំពីតម្លៃ
- Please pay before the first class → សូមបង់មុនពេលចូលរៀនថ្ងៃដំបូង
- Bank app → ធនាគារ
- Cash at YDC → សាច់ប្រាក់នៅ YDC
- Open ABA → បើកកម្មវិធី ABA
- Transaction number (if you have it) → លេខយោងប្រតិបត្តិការ (បើមាន)
- Ask YDC how to pay by bank → សូមសួរ YDC អំពីរបៀបបង់តាមធនាគារ
- I will pay at YDC → ខ្ញុំនឹងបង់នៅ YDC
- I have paid → ខ្ញុំបានបង់រួច
- Thank you! → អរគុណ!
- Bring the money to YDC before class → សូមយកប្រាក់មក YDC មុនពេលចូលរៀន
- YDC will check the payment and confirm it here → YDC នឹងពិនិត្យការបង់ប្រាក់ រួចបញ្ជាក់នៅទីនេះ
- Home → ទំព័រដើម
- The level test is next → នៅសល់តេស្តកម្រិត
- Pay at YDC before class → សូមបង់នៅ YDC មុនពេលចូលរៀន
- YDC is checking the payment → YDC កំពុងពិនិត្យការបង់ប្រាក់
- Pay before the first class → សូមបង់ប្រាក់មុនពេលចូលរៀន
- Take the test → ធ្វើតេស្ត
- Change how I pay → ប្តូររបៀបបង់ប្រាក់
- The YWAM GP library → បណ្ណាល័យ YWAM GP
- Sign out → ចេញពីគណនី
- l → យឺត
- e → ច្បាប់
- a → អវត្តមាន
- Attendance this month → វត្តមានខែនេះ
- No class days yet → មិនទាន់មានថ្ងៃរៀន
- Weekly scores (out of 10) → ពិន្ទុប្រចាំសប្តាហ៍ (ពី ១០)
- Week of → សប្តាហ៍
- Quiz → តេស្តខ្លី
- Homework → កិច្ចការផ្ទះ
- No scores yet → មិនទាន់មានពិន្ទុ
- Tests → តេស្ត
- From the teacher → ពីគ្រូ
- Still to pay → នៅសល់ត្រូវបង់
- Paid → បង់ប្រាក់រួចហើយ
- Payments → ការបង់ប្រាក់
- YDC is checking your payment → YDC កំពុងពិនិត្យការបង់ប្រាក់របស់អ្នក
- Learn English at YDC! → រៀនភាសាអង់គ្លេសនៅ YDC!
- Scan to enroll your child → ស្កេនដើម្បីចុះឈ្មោះកូនរបស់អ្នក
- Print → បោះពុម្ព
- Try again → ព្យាយាមម្តងទៀត

## 322. The words board: what it all says together, and keeping it (Dec 2026) — draft Khmer to review
- What it all says together → អ្វីដែលពាក្យទាំងអស់និយាយរួមគ្នា
- Finds the common thread and groups every word by theme, in English and Khmer. → រកចំណុចរួម ហើយដាក់ពាក្យនីមួយៗតាមប្រធានបទ ជាភាសាអង់គ្លេស និងខ្មែរ។
- Find the common theme → រកចំណុចរួម
- Write it again → សរសេរម្ដងទៀត
- Reading every word… this takes about half a minute. → កំពុងអានពាក្យទាំងអស់… ប្រហែលកន្លះនាទី។
- It could not be written just now. Try again in a minute. → មិនអាចសរសេរបានទេឥឡូវនេះ។ សូមព្យាយាមម្ដងទៀតក្នុងមួយនាទី។
- {n} words came in after this was written. → មាន {n} ពាក្យចូលមកក្រោយពេលសរសេរនេះ។
- 1 word came in after this was written. → មាន 1 ពាក្យចូលមកក្រោយពេលសរសេរនេះ។
- Show it on the big screen → បង្ហាញលើអេក្រង់ធំ
- Take it off the big screen → ដកចេញពីអេក្រង់ធំ
- On the big screen and phones now → កំពុងបង្ហាញលើអេក្រង់ធំ និងទូរសព្ទ
- Change the wording → កែពាក្យ
- Written by Claude from the words. Read it before you share it. → សរសេរដោយ Claude ពីពាក្យទាំងនោះ។ សូមអានមុនពេលចែករំលែក។
- The common thread → ចំណុចរួម
- Summary → សង្ខេប
- Save or share → រក្សាទុក ឬចែករំលែក
- PDF or print → PDF ឬបោះពុម្ព
- Copy as text → ចម្លងជាអក្សរ
- Copied. Paste it in the group chat. → បានចម្លង។ បិទភ្ជាប់ក្នុងក្រុមជជែក។
- Share → ចែករំលែក

## 323. The structure: adding someone keeps the ministry they are in (Dec 2026) — draft Khmer to review
- Someone already in a ministry stays there and serves here too. → អ្នកដែលនៅក្នុងការបម្រើមួយរួចហើយ នៅតែនៅទីនោះ ហើយបម្រើនៅទីនេះផងដែរ។
- Make main → ធ្វើជាចម្បង
- {name} is in {box} too, and still in {main} → {name} ក៏នៅក្នុង {box} ដែរ ហើយនៅតែនៅក្នុង {main}
- Add here too → បន្ថែមនៅទីនេះផងដែរ
- Move here → ផ្លាស់មកទីនេះ

## 324. The structure: the year and its quarters (Dec 2026) — draft Khmer to review
- over → ចប់ហើយ
- Whole year → ពេញមួយឆ្នាំ
- A plan for later: nobody’s profile changes. You can make Q{q} {year} live once it is the next quarter. → ផែនការសម្រាប់ពេលក្រោយ៖ ប្រវត្តិរូបគ្មាននរណាផ្លាស់ប្ដូរទេ។ អ្នកអាចធ្វើឱ្យ Q{q} {year} ដំណើរការ នៅពេលវាជាត្រីមាសបន្ទាប់។
- Where everyone is planned to be. Tap a quarter to change it. → កន្លែងដែលគ្រោងថាអ្នករាល់គ្នានឹងនៅ។ ចុចលើត្រីមាសមួយដើម្បីប្ដូរ។
- Changing during the year → ផ្លាស់ប្ដូរក្នុងឆ្នាំ
- Nobody yet. Open a later quarter and make a change there. → មិនទាន់មាននរណាទេ។ បើកត្រីមាសក្រោយ ហើយធ្វើការផ្លាស់ប្ដូរនៅទីនោះ។
- In the same place all year → នៅកន្លែងដដែលពេញមួយឆ្នាំ
- {campus} · {year} → {campus} · {year}

## 325. GP Tasks' sheets (Dec 2026) — draft Khmer, inline in teams/94-gptodo.js (GD_TX: where, cancel, newL, newR, newPj, toLQ, toLOk) and 74-somd.js (i_guide)

## 326. People in a project or rock (Dec 2026) — draft Khmer, inline in teams/94-gptodo.js (GD_TX: pplAdd, pplQ, pplS) and PUSH_TEXT.projIn

## 327. Asked into a list, project or rock; a stuck task (30 Dec 2026)
In the files, {en, km}, drafts: 12-tasks.js `GPT_INV_TX` (asks you to join, Accept, Decline, Leave, waiting, You are in…, You left…); 94-gptodo.js `GD_TX` (pplS, stuck, isStuck, unstuck and their second lines); api.js `PUSH_TEXT` (projIn, shareNo, shareLeft). Also the sample project words (smp, smpT, smpS, smpOwn, smpDone). And whose issue it is (iMine, iMineS, iWho, iForMe, iForTeam, stuckQ, stuckQMe).

## 328. The portal's import key (Dec 2026) — draft Khmer to review
- Let Claude import for you → ឱ្យ Claude នាំចូលជំនួសអ្នក
- Send Claude the application PDFs and it adds them here. It needs an import key: the key can only add applications to one school. It cannot read or change anything. → ផ្ញើពាក្យសុំជា PDF ទៅ Claude ហើយវានឹងបន្ថែមនៅទីនេះ។ វាត្រូវការសោនាំចូល៖ សោនេះអាចត្រឹមតែបន្ថែមពាក្យសុំទៅសាលាមួយប៉ុណ្ណោះ។ វាមិនអាចអាន ឬកែអ្វីបានទេ។
- Copy the key now. It is shown only once. → សូមចម្លងសោឥឡូវនេះ។ វាបង្ហាញតែម្ដងប៉ុណ្ណោះ។
- Paste it only into the secure form Claude opens, never into a chat. → សូមបិទភ្ជាប់តែក្នុងទម្រង់សុវត្ថិភាពដែល Claude បើក កុំដាក់ក្នុងការជជែក។
- A key is on for {school}, {campus}, until {date}. → មានសោកំពុងប្រើសម្រាប់ {school}, {campus} រហូតដល់ {date}។
- Last used {date}: {n} added. → ប្រើចុងក្រោយ {date}៖ បានបន្ថែម {n}។
- Turn the key off → បិទសោ
- Make a key for {school}, {campus} → បង្កើតសោសម្រាប់ {school}, {campus}
- Could not do that — try again. → មិនអាចធ្វើបានទេ — សូមព្យាយាមម្ដងទៀត។

## 329. New notification, and Report an app problem (30 Dec 2026)
In teams/70-problems.js `AP_TX` {en, km}, drafts; api.js `PUSH_TEXT` appRep, appRepDone; "{name} asks you to be their mentor" in km.js.

## 330. The couple check-up by season, and love languages (30 Dec 2026)
In teams/98-couple.js {en, km}, drafts: `MC_SEASON` (150 statements, 30 areas and their questions), `MC3_TX`, `LL_KINDS`, `LL_SAY`, `LL_TX`. Please read the ones on intimacy, limits and safety first: they need the gentlest words.


## 331. YWAM GP goals for the year (30 Dec 2026)
In teams/99-yeargoals.js {en, km}, drafts: `YG_ROWS` (the seven numbers, as on Uriah's goals slide) and `YG_TX`. The Khmer stands above the English on the page, so please read the big question and the prayer line first.

## 332. The vision on My Home (30 December 2026)
In teams/58-vision.js: `VS_KM` (why we exist, the 2033 target, the five values, this year's goals) and `homeTop` / `homeMore` / `homeBack` in `VS_TX`; in teams/99-yeargoals.js `both`, `shared`, `campuses`, `campusesNow`. Drafts. Please read why we exist first: everyone sees it on My Home.

## 333. A short-term team: Fix a name (31 December 2026)
In PENDING_KM, shown in public/teamfix.js to staff when two people on a team joined under each other's names:
- Names mixed up? Fix a name
- Fix a name
- Each Google account and the name it has. Choose the right name and save. If someone else has that name, the two swap.
- Name for {email}
- Fixed. Ask them to pull down in their app to refresh it.
- Could not change the name. Try again.

## 334. Campus Collab (31 December 2026)
In teams/100-collab.js {en, km}, drafts: `CLB_TX`. Please check the page's name first (សហការមូលដ្ឋានទាំងពីរ), then `sees` (it says who can see the page) and `minQ`.

## 335. Calmer reminders (1 January 2027)
In PENDING_KM, on Profile → Reminders; and api.js `PUSH_TEXT` more, oneononeAll:
- Right away: when someone is waiting for you
- Nothing buzzes from 9 at night to 7 in the morning.
- The weekly check-in, and what is on for you today
- When sign-ups are waiting for approval (Mondays and Thursdays)
- This month’s book, once a month

## 336. The Claude connector (1 Jan 2027)
Profile & settings → Connect Claude: how to add the app to Claude. Settings, Connectors, Add custom connector, Add and Connect are Claude's own
English buttons, so they stay in English. "Allow" is the button on connect.html (អនុញ្ញាត), whose Khmer is written in that page itself.

- Work in the app by talking to Claude: see and change projects, tasks and rocks. It can do only what you can do, it deletes nothing, and it can’t change your sign-in.
- {app} · connected {date}
- Connect another Claude
- How to connect
- 1. Copy this address
- Copy the address
- 2. Open claude.ai in a browser and sign in to Claude. Go to Settings → Connectors → Add custom connector.
- 3. Name it YWAM GP, paste the address, and tap Add. Then tap Connect.
- 4. Sign in to the app and tap Allow. Now ask Claude, for example: “What are my tasks this week?”
- For Claude Code: a key instead
- The key is like a password. Put it only in Claude Code’s own secure form for this site, never in a chat or a message.
- Most people don’t need this. It is for people who write code with Claude.
- Open Claude’s connectors
- Send these steps to a teammate
- Connect Claude to the YWAM GP app

## 337. The fasting look (1 January 2027)
In teams/102-fastlook.js {en, km}, drafts: `FST_TX` (the names under the things that cruise by, and what is said when one is sliced or tapped). In PENDING_KM, the
habit's name, said as "I fasted today" (តម):
- Fast

## 338. Team chat: pins, search, seen, everyone (1 January 2027)
In teams/101-chat.js {en, km}, drafts: the first line of `CHT_TX`.

## 339. Tests: the last heading (Jan 2027)

| English | ខ្មែរ |
|---|---|
| Plans & reviews | ផែនការ និងការវាយតម្លៃ |

## 340. Compare with someone (Jan 2027)
In teams/103-compare.js, [English, Khmer] side by side, drafts: every line (`CMP_TX`, `CMP_PSAME`, `CMP_PDIFF`, `CMP_SMISS`, `CMP_APAIR`, `CMP_ATIP`, `CMP_WTIP`, `CMP_E`, `CMP_EPAIR`).

## 341. The Beta page and the Calendar (2 January 2027)
The Beta page's own words are {en, km} in teams/59-beta.js (`BETA_GO`, `BT_TX`), drafts. The Calendar's switch: `Show tasks that are due`.
