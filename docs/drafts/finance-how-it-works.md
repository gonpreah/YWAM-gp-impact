# Finances draft — how it all fits together

The reference for `docs/drafts/finance-redesign.html` (the preview of the Finances section on
My Ministry). **Read this before changing a rule in the draft, and change this file in the same
commit** when a rule changes. Every number on the page comes from one of the parts below, and
most parts move another — that is where mistakes hide.

Plain words first; the code names are in brackets for whoever edits the draft.

---

## 1. The two things the page keeps track of

There are two separate pictures of the money, and they must never be mixed up:

| | **Where the money is** | **What the money is for** |
|---|---|---|
| What | ABA bank, US bank, Cash on hand | The six categories and their sub-categories (Admin, Funds, Ministry, Savings, War relief, Designated…) |
| Typed in at | 🏦 Balances | 📊 Allocations |
| Code | `BAL_DAYS`, `BAL.accts` | `ALLOC` (each category's `items`) |
| Total | **Total liquid assets** | **Allocated** |

The two totals should be equal ("✓ Every dollar is allocated"). When they aren't, the page says
how much is not allocated, or over-allocated.

An internal transfer between **accounts** (ABA → Cash) changes only the left side. A transfer
between **funds** (Kitchen → Hospitality) changes only the right side. **An account can never
move to or from a fund** — the page refuses it; money gets into a fund through Allocations or
Income.

---

## 2. Each part, what it changes

### 🔍 Search (top of Input, 26 Nov 2026)
- A fold of its own above everything else (`inSearchHtml_`, `S.srch`): words (memo, name, kind, category, account, file,
  the import description — every word must be there), from / to dates, an amount (exact, or the digits it starts with:
  "134" finds $13,463.11), what it is (income, expense, transfer, Financial tools), the kind, the account (ABA, US, Cash,
  no bank) and the category (`srMatch_`). Results update as you type (`#srOut`), newest first, 60 at most, with their
  income − expenses. Each has **✏️ Edit** — the same edit as in the lists (`editBtnHtml_` → `startEdit_`: the entry
  comes off and its form opens filled in) — or **✅ Approved**, which can't be edited. Clear the search empties it.
- **✏️ Edit here** (26 Nov 2026, `srStart_` / `srEditHtml_` / `srSave_`, `S.srEdit`, `S.srD`): the entry opens for editing
  right in its search result. Not approved: date, amount, kind, category (income: empty = follow the kind's formula),
  account (or no bank), name, memo; transfers and Financial tools: from, to, and the 📈 tick. Saving takes the old effect
  off the categories and puts the new one on (one 🕘 History step). **An entry in an approved report can be changed
  in full too** (26 Nov 2026, `srApprDay_` — the newest approved day that holds it; its date stays on or before that
  day). The form says what the change moves ("Kitchen $42 · Hospitality −$60 · Cash −$18", `srDelta_`) and asks the bulk
  import's questions about that day (`srApprHtml_`): **change its approved total liquid assets?** (when an account moves;
  No by default, Yes moves `P.bal` and its balances entry), **its approved allocations** — **Leave them** (default) with
  **Yes — write a fix line** (default: a Financial tools adjustment per category, dated the day, in its report, undoing
  the change — so Live doesn't move either and only the income and expenses change) or No — let Live move; or **Change
  them** (the approved groups and Live both move) — then the day as it would be and the gap fix. Kept as an amendment
  ("an approved entry edited").

### 🏦 Balances
- One entry per day: ABA, US bank, Cash, for the **Reports as of** day. Saving the same day again
  replaces it (`BAL_DAYS`, newest first; `at` = when it was saved).
- The newest day is the starting point for every account estimate in Live (section 4).
- Changes nothing else.

### 📊 Allocations
- Every sub-fund's amount, typed for the Reports as of day. Saving **overwrites** the fund
  amounts with what was typed and keeps a copy for that day (`ALLOC_HIST`).
- The form opens on the funds as they stand now — i.e. including every income, expense and
  transfer already entered — so saving without changing a box keeps those.

### 💵 Income
- Each income has a kind, an amount, a bank account (ABA / US / Cash) and a date.
- **Funds:** the amount is shared out by the kind's formula (e.g. Team contributions → 40%
  Office/General, 25% Kitchen …). A kind with no formula asks which one fund it goes to.
  The funds go up **at once, when it is saved** (`flApply_` → `fundMove_`).
- **Accounts:** adds to the chosen account in the Live estimate (section 4).
- Can come one at a time, or from a QuickBooks import / bulk import (same result per line).
- **The Dashboard's Income allocation** (`flowHtml('inc')`) opens on **2026 so far** (26 Nov 2026; `S.flowPer.inc='ytd'`)
  — the year up to the report day. Also: the report day's month (with ▲ / ▼ against the month before) and **Custom**
  (from / to, `S.flowRange`, `flowRange_`: starts on the 1st of the month, never past the report day; no comparison).
  Details › follows the same choice. **Expense allocation is the same choice**: picking a period (or a custom range)
  on either moves both (`S.flowPer.inc` = `S.flowPer.exp`, one `S.flowRange.both`).

### 🧾 Expenses
- Each expense has a kind (the QuickBooks account list, plus Honorarium 54000, **Refund** — money given back to people —
  and **Accounting** — tax and the like sent to the national office — both ours with no QuickBooks number (26 Nov 2026;
  the import guesses them from "refund / reimburse / paid back" and "national office"), and Not sure),
  the category it is paid from (picked by hand, or from its QuickBooks class), a bank account,
  an amount and a date. No formulas.
- **Funds:** that one fund goes down at once.
- **Accounts:** takes off the chosen account in the Live estimate.

### 📥 Bulk import — a QuickBooks Profit and Loss Detail, and a mix of places (25 Nov 2026)
- **These lines are from** has **A mix of places — each line says which account** (`mix`): no one account for the
  whole file; each line's own account column is used. **It is the default** (26 Nov 2026); pick a bank statement or the cash book
  when every line in the file is from that one account.
- **A Profit and Loss Detail** (QuickBooks: Transaction date · Transaction type · Number · Name · Location · Class
  full name · Description · Item split account · Amount · Balance) is recognised by its Income / Expenses
  sections (`bulkFromSheet_` → `isPL`). It is read as a mix of places unless an account was picked on purpose
  (`S.bulkSrcSet`). For each line (`bulkGuess_`, `t.qbSec`):
  - **income or expense** from the section it sits in (every amount is positive there; a negative one goes the
    other way);
  - **the kind** from the account heading above it: an expense by its account number (`expFromHead_`: 50500 Food,
    53200 Supplies, 54000 → Honorarium, 57000 Vehicle Expenses…, else by the heading's words); income from the
    account number too (26 Nov 2026, `INC_ACCOUNTS` / `incFromHead_`, from the office's chart of accounts): 41000
    Donation, 41950 Undesignated donations and 43000 Gifts in kind → General donations; 41100 Khmer Staff support,
    41200 Child Sponsorship, 41500 Specified Donation, 41900 Land/Building Projects → Designated donation; 45000
    Training and 45100 Lecture Contribution → the school in the class or memo (DTS, DBS, SOMD; else Other schools);
    45200 Outreach Contribution → DTS outreach (or the school named); **44000 Contribution** (staff *and* team
    contributions) → from the memo: team → Team contributions, KSS / YAP, rent, Antonia, and staff or **a pledge →
    Staff contributions**; anything else left to pick. 44500 Staff gathering and 49500 Miscellaneous are left to pick.
    Income groups show the account numbers their lines came from ("💵 Income · Staff contributions · 44000");
    **Office income** (a kind of its own since 26 Nov 2026, 100% to Office/General — any legal income): anything whose
    words or account say **interest** or **tax** (whole word, so not "taxi"). **Guest** income is part of teams → Team
    contributions. A line whose **name is one of our staff** (`isStaffName_`: the campus staff list, or a spelling linked
    on Staff debt) and that is otherwise unclear (44000 Contribution, no kind found) → Staff contributions. An account
    heading with no number ("Guest Income") is read as a heading too; QuickBooks' "Total for Income" is no longer
    checked as if it were an account.
  - **A Pledge** (QuickBooks' transaction type) with no account of its own goes **into ABA bank**;
  - **the account** from Item split account (ABA → ABA bank, Cash on Hand → Cash, **Sub Splash** or US Bank → US
    bank);
  - **the category** from the class (`classFund_`): the one picked for that class before (`EXP_MAP['class:…']`),
    else a school named in it (DTS, DBS, SOMD; **BCS, SMS or "school" → Other Schools**), else the class's words.
    **Picking a category for a line with a class remembers it** for next time and gives every other line of that
    class in the file the same (unless set by hand), with a toast saying how many.
  - **A Journal Entry is worked out but waits for approval** (26 Nov 2026; before, it was never guessed): `bulkGuess_`
    reads it like any line — income or expense from its P&L section, the kind from its account, the account from its
    split account, the category from its class (or a transfer from two bank accounts) — and keeps `journal`. Journal
    entries sit in their own groups first: **📓 Journal entries — income / expenses / transfers**, and "— not worked
    out" for any it couldn't read. Each line has **✓ Approve** (ticks it; if something is still missing, its edit
    opens), **✗ Leave out** and Edit; each group has **✓ Approve all** and **🗑 Leave all n out**; "Bring them back"
    puts left-out ones back while the import is open. A journal entry that won't be income or an expense by itself —
    admin, or a transfer touching a category — has **📈 Show in the Ministries profit and loss**
    (`bulkPlAble_`, `[data-bulkpl]`; the group has "📈 All n in the profit and loss"); the adjustment or transfer it
    becomes carries `pl`, so it counts as income or spending there. **Tick every complete line** skips journal entries, and the
    description box doesn't change them.
    **A journal entry is one of four** (26 Nov 2026): **💵 Income**, **🧾 Expense**, **🔁 Transfer** (moving categories) or
    **🛠 Admin (fixing)** (journal entries only, `BULK_KIND.admin`; groups "📓 Journal entries — income / expenses /
    transfers / admin (fixing)"). Its account can be **N/A — no bank**: one worked out as income or an expense with no
    bank in its split account starts there. **Income and expense journal entries are real income and expenses**, in the
    profit and loss and the income / expense allocation like any other — with N/A they are saved with no bank
    (`bank:''`, `journal:true`), so they move the categories and no account. **Admin** picks a category and whether it
    **adds to it** or **takes from it** (`adir`, from the line's direction by default) and is saved as a Financial tools
    adjustment ("… · journal entry — admin (fixing)"): it moves the category, no bank, and isn't in the profit and loss
    unless ticked.
    **Every journal entry is from a category** (26 Nov 2026): its class's (`classFund_`, a class picked before, or a school
    named in it), picked by hand, or **N/A — no category** (`fund:'na'`, `bulkJCatSel_`; the default when the class says
    nothing). Income or an expense needs one of these before it can be approved. On journal income a category takes all
    of it, whatever the kind's formula; N/A income follows the formula (a kind with no formula then needs a category). An
    N/A expense is saved with no category (`split [{f:''}]`): it counts as spending and moves no category. Admin always
    needs a real category.
    "📓 Journal entries to check" has **🗑 Leave all n out** (`data-bulkgrpdrop`) — they are usually not needed in these
    reports; "Bring them back" undoes it while the import is open (`S.bulkJOut`).
- **A line stays put while it is being edited** (26 Nov 2026): it stays in the group it was in when ✏️ Edit was tapped
  (`S.bulkEditKey`, `bulkPlace_`), whatever is changed, so it is easy to find. Changes are only collected
  (`S.bulkSame.ch`, `bulkSet_`).
- **Done, then the same for the rest of the group**: if what it is, its kind, category, account, from or to changed
  and other lines in that group would change too, Done first asks under the line "Do the same for the other n lines in
  “group”?" with every change listed — **Yes — all n** makes the same changes to them, **Just this one** doesn't. Then
  the line closes (`bulkClose_`) and it (and any others changed) moves to its group.
- The "Total for …" lines are QuickBooks' own sums: each account's lines are checked against them, "✓ Every account
  adds up to QuickBooks' own total" or what doesn't match.
- **Dates written as text** follow the file's day/month order, decided from all its dates (the reading where they sit
  closest together, none in the future) and flippable with "Read them the other way" — not always QuickBooks'
  MM/DD (the Poipet export is DD/MM). Dates stored as real spreadsheet dates are read as they are.

### 📥 Bulk import — look out for duplicates (26 Nov 2026)
- **🔍 Look out for duplicates** — a tick under the description (`#bulkDups`, `S.bulkDups`), also turned on by the words
  ("look out for duplicates", "double entries", "already entered" — `bulkNoteRead_` → `dups`).
- Each line read is checked against what is already entered (`bulkDupOf_` → `r.dupOf`): **same day, same amount, and
  the same person when both have a name** — money in against the income, money out against the expenses, anything
  against the transfers and Financial tools.
- With it on, those lines come first in **⚠️ Possible duplicates — already entered?**, each saying what it matches
  ("Already entered: 3 Nov · $50 · income · Staff contributions · Person A · from aba-nov.pdf"), with **✓ Input this
  anyway** (`dupOk`: it goes back to its own group, ticked) or **🗑 Delete — already entered** (left out; "Bring them
  back" undoes); the group has **Delete all — already entered** and **Input all anyway**. Without it, a same-day,
  same-amount line only carries the quiet "already in?" tag and isn't ticked by Tick all, as before.

### 📥 Bulk import — lines grouped by kind (25 Nov 2026)
- The lines to check come in **groups**, one per kind of income or expense (`bulkGroupsHtml_`, key `bulkGroupKey_` =
  kind + kind of income / expense — for a P&L Detail that is one per account code, e.g. "🧾 Expense · Food · 50500"),
  plus "📓 Journal entries to check" and "❓ Not sure what they are" first, and "🔁 Transfers" last; income groups then
  expense groups, biggest total first.
- An open group has **Show all · n / Show ticked · n / Show unticked · n** (26 Nov 2026, `S.bulkShow`, `bulkShowHtml_`,
  default Show all; one setting for every group; the line being edited always shows).
- Each group's heading: its name, how many lines, where they go (one category, "shared out by its formula", or "n
  categories"), how many are ticked, how many still need something, and its total. **Folded** until tapped
  (`S.bulkOpen`; the group of a line being edited stays open).
- **✓ Tick all** on a group ticks every complete line in it ("already in?" lines are left for a look); tapped again
  when all are ticked, **Untick all**. Lines can still be ticked one by one inside. The "Tick every complete line" /
  "Untick all" above still do the whole file. A line that is changed moves to its new group.

### 📥 Bulk import — describing what is imported (25 Nov 2026)
- Under "These lines are from" there is **Describe what you're importing** (optional, `S.bulkNote`), e.g. "This
  import is the ABA expenses from the class Admin in QBO — this corresponds to Office/General in our system".
- The page reads three things out of the words (`bulkNoteRead_`) and says what it found under the box as you type:
  an **account** (ABA / US bank / Cash — "us" on its own is not the US bank), **what the lines are** (expenses,
  income or transfers — only when the words name one kind) and a **category** — the sub-category named *last*, so
  "class Admin … corresponds to Office/General" gives Office/General (a one-item category like Savings by its own
  name too).
- When a file is read, what it found goes on **every line** (`bulkNoteApply_`), over the guess from that line's own
  words: the kind (not against the line's direction — an "expenses" description never turns money-in into an
  expense), the account for income and expenses, the category for expenses (and for income of a kind with no
  formula), marked "suggested — from your description". Changing the words after the file is read: **Put it on
  every line**. Lines are still ticked by hand before they're added.
- **A mix of categories, and classes** (26 Nov 2026): `bulkNoteRead_` now finds *every* category named, in order (by
  name, the words in brackets "LT Fund", the part before a "/" "office", or the first word "kitchen" — never "other",
  "general"…: `noteAliases_`, `noteFunds_`). Two or more — or one with "mix", "both", "various" — is **a mix**
  ("a mix of Office and Kitchen", "DTS and DBS income"). "**class X is / = / → / goes to / corresponds to Y**" maps
  a QuickBooks class to a category (also the old one-sentence form "the class Admin in QBO … corresponds to
  Office/General"); each is remembered for next time like a category picked for a class (`EXP_MAP['class:…']`). On a
  line (`noteFundFor_`): its class's category from the description, else the one of the mix its words or class name,
  else — when one was named — that one; anything still open gets the mix as **one-tap buttons** under the line
  (`r.mixOf`, `bulkMixHtml_`, `[data-bulkmix]`, "Which one?"). An income line put in a ministry takes the kind of
  income that goes 100% there (`incTypeForFund_`: DTS → School contributions — DTS).
- The words are kept on every entry added from that file (`impNote`) and show at the end of its memo in the
  Detailed breakdown ("Import: …"). Once every line is added, the box empties for the next file.

### 📥 Bulk import — lines on or before an approved day (25 Nov 2026, redone the same day)
- A month imported in one go can hold lines dated on or before an approved day (e.g. the 16th). Tick **Some of these
  lines are on or before an approved day** (shown once something is approved) and pick the day; each such line is
  tagged "✅ in the … approved report" and, when added, goes into that day's approved report (`bulkPre_` →
  `addToApproved_`, `x.preApproved`) — so it always **counts in the income and expenses** (profit and loss, Ministries).
- **It asks by itself** (26 Nov 2026): when a file (PDF, Excel or CSV) is read and any line is dated on or before the
  latest approved day, and the tick isn't on yet, the lines are held back behind "⚠️ n of these m lines are on or
  before 16 Nov — already approved. Do you want to continue?" (`S.bulk.ask`, `bulkAskHtml_`, `#bulkAsk`): **Yes —
  continue** turns the tick on with that day (the two questions below show); **Leave those n out, keep the rest**
  (when some are later); **No — stop this import** (nothing added).
  Two questions (`S.bulkPre = {on, day, liq, alloc, fix, gapTo}`), both with a default, so Add never waits:
- **1. Should they change the 16 Nov approved total liquid assets?** **No** (default): the balances typed for that day
  already hold them — ABA, US and Cash stay as approved, and in Live an approved line on or before the balances is
  inside them (section 4). **Yes**: the bottom box shows each account old → new and the total, the Add button reads
  **Approve adjustments to 16 Nov total liquid assets · add n lines**, and adding moves that day's approved balances
  (`P.bal`) and its balances entry (`BAL_DAYS`, only by lines dated on or before it — later ones already count on top in
  Live) (`bulkPreLiq_`). The page warns that Yes counts lines twice if the balances came from the statement / cash count.
- **2. What happens to the 16 Nov approved allocations?** **Leave them** is the default (26 Nov 2026; it was Change
  them): the allocations already had them; then **write a fix line** (also the default, `bulkFix_`: one Financial tools
  adjustment per sub-category, dated the day, in its report, funds left as approved, `src:'bulkfix'`) or **let them go
  down** in Live. **Change them** (a ministry spent or received money that wasn't in the allocations): each category
  moves by its lines, in that day's approved groups and in Live. Lines after the approved day are never touched — they
  are new spending. So by default (No · Leave them · Yes — write a fix line) lines on or before the day change only the
  income and expenses: no bank, no approved allocation, no Live category.
- **Is it still 100%?** The bottom box (`bulkPreSumHtml_`, `bulkPreDay_`) shows the day as it would be: total liquid
  assets, allocated, and allocated as a % of it. When they differ (No + Change them always leaves a gap the size of the
  lines) it says so — fine to leave, or **Put the $X into / Take the $X out of [category]** (`bulkGapTo`): one Financial
  tools adjustment dated the day, in its report, moving the category there and in Live (`bulkGap_`, `src:'bulkgap'`).
- **Amendments**: every import that changed an approved day is kept on it (`P.amend: [{at, file, n, liq, alloc, gap,
  fix}]`); the Approved view's "Reports as of" bar shows **✏️ amended {date}**, which opens the list (`#amendList`).
  The whole import is one 🕘 History entry, so Undo takes all of it back.

### 🔁 Internal transfers (`TRANSFERS`)
- **Dated on or before the latest approved day** (26 Nov 2026 — the same options as bulk import; nothing shows for a
  later date): the form shows "⚠️ {date} is on or before 16 Nov — already approved" (`xferPreHtml_`, `#xfPre`) and the
  transfer goes in that approved report (`xferPreApply_` → `addToApproved_`). Only the questions that apply:
  **Should it change the approved total liquid assets?** when a side is an account (No by default; Yes moves that day's
  approved balances and its balances entry, shown old → new); **What happens to the approved allocations?** when a side
  is a category (Change them — default — or **Leave them**, which asks the bulk import's second question: **Yes — write a
  fix line** (default) — one Financial tools adjustment per category it moved, dated the approved day, in its report,
  approved allocations left as they were (`src:'xffix'`, `fixOf`) — so **📡 Live doesn't change at all** while the
  transfer still shows in each ministry's profit and loss (with "📈 Show in the Ministries profit and loss" ticked, as
  income and spending); or **No — let them move** in Live). Then the day as it would be — total
  liquid assets, allocated, the % — and, when it isn't 100%, the one-tap gap fix into a category. Kept on the day as an
  amendment ("✏️ amended", "an internal transfer"). It replaces the old "Add it to the approved report as well" tick here
  (income and expenses keep that tick).
- **Fund → fund:** one fund down, the other up, at once. Accounts and the totals don't change.
- **Account → account:** one account down, the other up, in the Live estimate. Funds and the
  totals don't change.
- Every transfer shows in the transfer history.

### 🛠 Financial tools (`TOOL_XFERS`) — fixing a mistake
- "Add income" → a fund or account goes **up** with no real income behind it.
  "Remove income" → a fund or account goes **down** with no real expense.
- A fund adjustment moves that fund at once. An account adjustment moves that account in the
  Live estimate — and so the total liquid assets.
- Shown in the transfer history and in Income → History → Financial tools, nowhere else.

### 🤝 Advances — their own report
- **Two kinds** (11 Dec 2026): a **cash advance** (cash handed over) or an **ABA advance** (sent to a joint ABA
  account, e.g. the Kitchen joint ABA — `kind:'aba'`, `to` = that account's name, offered again once used). The form
  starts on Cash; "Out now" groups them as Cash advances / ABA advances; the report can show one kind. Giving and
  settling are the same for both. No `kind` = cash. Kitchen Finance and GPDTS show the kind and the joint ABA.
- **Advances never move an account or a category, and are not in Live or the Detailed
  breakdown** (23 Nov 2026 — they belong to a different report). The real spending comes in
  with the expenses, like any other.
- **Given out:** who, date, fund, account, amount, pre-budgeted or not — recorded in the
  Advances list only.
- **Settled:** day, spent, returned, QuickBooks reference — recorded on the advance only. It no
  longer makes an expense.
  - Spent + returned don't have to equal the advance; over 20% or $50 apart, it warns first.
- On the Dashboard advances are **always as they are now** — no day to pick. More than a month
  out (schools not counted) is flagged.
- Data from before this: an expense a settled advance made (`src:'advance'`) is taken back out
  of the expenses, and off its fund, the first time the page is opened (`loadState_`).

### 💳 Staff debt
- Its own world: attach the A/R Ageing spreadsheet; it carries its own "as of" day from the
  file. It goes straight onto the Dashboard — **not** through Update and approve, and it moves
  no account or fund.

### 🗂 Category list
- The list of categories and sub-categories everything else uses. A sub-category's key is
  `category|name` (e.g. `adm|Kitchen`).
- **Teams** (`adm|Teams`, under Admin / Operational, before Other) was added 26 Nov 2026. A saved list from before gets
  it once, at $0, on load — unless it was deleted (Category list → deleted). Add another this way in the same list.
- **Rename / move:** the key changes, and everything that pointed at it follows — formulas,
  incomes, expenses, transfers, Financial tools, advances, remembered import answers, the
  saved allocation days and the approved days (`catRekey_`).
- **Add:** starts at $0. In an approved day from before, it shows as $0.
- **Delete:** only when it holds $0 and no formula uses it. It goes to History (Bring back
  restores it at $0). In an approved day that had it, it keeps its amount, marked "(deleted)"
  (`mergeSnap_`). A whole deleted category shows the same way (`ghostGroups_`).
- Up to 8 categories (the bar's colours).

### 📒 Detailed breakdown
- Where every transaction is kept, one line each. Columns: **Date · Account · Transaction type ·
  Name · Memo · Amount · Category amount · Category · Approved** (`LEDGER_COLS`,
  `inLedgerHtml_`, `ledgerLines_`).
- **Two money columns:**
  - **Amount** is real money — what is in, or moves through, a bank account or the cash box.
  - **Category amount** is money being given its *home* (a category). It is not income; it moves
    money, so it never touches Amount.
  - Both are + when they go up: real money coming in, a category's balance growing. So
    **real money − category amounts = $0 when every dollar has a home**.
- **Approved** says which approved report a line is in (✅ and that day), or "Not yet".
- The lines are built from what has been entered — nothing is typed into the breakdown itself.
  Newest day first (the ↓ / ↑ on the Date heading flips it to oldest first, `S.ledAsc`); within a
  day, balance entries, then manual allocations, then income, expenses, internal transfers and
  adjustments. Memos are cut short to one line;
  tapping one shows it whole.
- **💧 Estimated liquid assets — from the breakdown** (a drop-down, `ledgerLiquid_`,
  `ledLiquidHtml_`): for a day picked (today to start), each account worked out from the breakdown
  alone: its latest Balance entry on or before the day, then the Amount of every line after it up
  to the day, and of every line on or before it that isn't approved yet. Under each account,
  where it was worked out from. **For today these are the Dashboard's Live figures** (section 4).
  Folded, it shows the day and the total.
- **📊 Estimated allocation breakdown — from the breakdown** (a drop-down, `ledgerCats_`,
  `ledCatsHtml_`): for the same day, every Category amount up to it added up for each
  sub-category, grouped by category, with the total allocated. A category no longer on the list
  shows "(deleted)". No resets — allocations already hold only what changed. For today it comes
  to the same as the Dashboard's categories (which move as entries are saved).
- Both share one day picker value (`S.ledLiqDay`).
- **Filters** (`LED_FILTERS`, `S.ledF`): tap Account, Transaction type, Category or Approved to
  pick which values to show — All, or any number of them (blank values are "(blank)"). Only lines
  matching every column's picks show, with "Showing n of N lines" and Clear filters. The check
  above the table always uses every line, whatever is filtered.
- **Total row** at the bottom (stuck to the foot of the table box): the Amount and the Category
  amount of every line that can be seen, added up — with a filter on, only the lines it shows,
  and it says "n lines shown". It is a plain sum: with more than one balances day the Amount
  total adds the balance entries together (the 💧 box is the one that resets at each).
- The table scrolls inside its own box (up to 70% of the screen high) with the headings stuck at
  the top, so it can be swiped sideways wherever you are in it.
- **Balance entry** (from 🏦 Balances) — the **gold standard**: straight from the bank and the cash
  box. Each balances day gives three lines (ABA bank, US bank, Cash on hand) with the Amount
  typed; Name, Memo, Category blank. Approved: the approved day whose frozen balances are that
  same day with the same three amounts.
- **Manual allocation** (from saving 📊 Allocations by hand, `MANUAL_ALLOCS`) — one line per
  sub-category the save changed, in **Category amount**: what it changed by (+ when the
  category's balance goes up). The first manual
  allocation starts from nothing, so its lines are the whole amounts. A later one only has the
  sub-categories whose amount was changed (moving $100 Kitchen → Hospitality by re-typing =
  Kitchen −$100, Hospitality +$100). Account, Name, Memo, Amount blank. Approved: the first
  approved day on or after it that was approved after it was saved.
  - Data saved before manual allocations were kept gets one from the first approved day's
    allocations (else the first saved allocations day) when it is opened.
  - Category renames and moves carry into them (`catRekey_`).
- **Expense** (from 🧾 Expenses, one entry or imported) — Date, Account (the bank account it came
  out of), Name (who was paid), Memo (the kind of expense, then the memo), and the same amount
  **negative in both Amount and Category amount**: it lowers our real balance and the category's
  "virtual bank account" alike. One line per category it was paid from. Approved: the approved day whose frozen list holds it
  (`PUBLISHED[day].ids.exp`), else "Not yet".
- **Income** (from 💵 Income, one entry or imported) — Date, Account (the bank account it came
  into), Name (who it came from), Memo (the kind of income, then the memo), and the same amount
  **positive in both Amount and Category amount**. One line per category its formula shares it
  out to; each line's Amount is that share, so the lines add up to the whole income. Approved:
  the approved day whose frozen list holds it (`PUBLISHED[day].ids.inc`), else "Not yet".
- **Internal transfer** (from 🔁 Internal transfers) — two lines: the side it left (−) and the side
  it reached (+), the memo starting "→ where it went" / "← where it came from". Category to
  category: only **Category amount** moves (no Account, no Amount). Account to account: only
  **Amount** moves (no Category). Approved: `PUBLISHED[day].ids.xf`.
- **Adjustment (Financial tools)** — one line on the side it fixes: an account (Amount) or a
  category (Category amount); + for "Add income", − for "Remove income", memo saying which.
  It has no other side, so it moves the check: adding to an account leaves that much with no
  home until it is allocated; adding to a category gives a home to money that isn't there.
  Approved: `PUBLISHED[day].ids.tool`.
- **The check above the table** (`ledgerCheck_`): real money = the newest balances day's total
  (balances are levels, not movements, so only the newest counts) + the Amount of every line
  that came after those balances (the same rule as the Live estimates, `afterBal_`) − every
  Category amount. An expense from before the newest balances is already in them; its
  Category amount still counts, which is right because the allocations saved since already
  start from the funds after it.
  $0 → "✓ Every dollar has a home"; otherwise how much has no home, or how much more is given a
  home than there is.
- Everything that moves money is in it (advances are their own report and move nothing).

### 🏛 Ministries (a tab of its own, 25 Nov 2026 — in Impact since 26 Nov 2026: the office's Ministries tab, read-only on leadership's Finances tab)
- One allocation's own report — mostly the ministries, but any sub-category can be picked (`minsHtml_`, `S.mn`).
  **Everything on it is the 📒 Detailed breakdown added up** for the sub-categories picked (matched by `cat`
  = `fundLabel_`).
- **✅ Approved / 📡 Live** on top — the Dashboard's own switch (one setting, `S.dashMode`, so changing it on either
  tab changes both). **Approved** counts only lines that are in an approved report (`appr` set) — the fully
  checked picture; it says which approved day is the latest and that anything after it isn't counted yet, and with
  nothing approved it says so and points to Live. **Live** counts every line, approved or not — the newest picture,
  marked estimated. The balance, its share of the total liquid assets (`ledgerLiquid_` on the same lines), the
  profit and loss and the comparison all follow the switch.
- **Time filter** on top (`MN_PERIODS`, `mnPeriod_`): This week (Monday to today) · This month · Last week ·
  Last month · Year to date · All time · Custom (from / to); it opens on Year to date. Each is compared with the period before it: this
  week / this month / year to date with the **same days** of last week / last month / last year (so a part
  period isn't set against a whole one); last week and last month with the one before; custom with the same
  number of days just before; all time with nothing.
- **Picker** (`mnPickerHtml_`): Ministry budgets first, then "Other allocations". Tap to add or take one away;
  "All n" — or tapping the category's name — picks a whole category (tapped again: just its first one). **Clear all** (shown when two or more are picked) empties the picks, back to
  "Nothing selected yet" and N/A; taking away the last one does the same. Several picked are added together, with an "Each one" table under the report.
  **Opens on Office/General.** Taking every pick away (Clear all, or untapping the last) leaves nothing selected:
  "Showing" says "Nothing selected yet" and every figure reads **N/A** (the total liquid assets still shows — it is
  the base's, not a ministry's) until one is picked.
- **💰 Balance**: every Category amount of those sub-categories up to the period's last day (as `ledgerCats_`),
  how it moved since the period's first day, and its share of the total liquid assets that day
  (`ledgerLiquid_`).
- **📈 Profit and loss**: Income = their Income lines' Category amounts in the period; Expenses = their Expense
  lines' (shown as a positive number); Net = income − expenses; each with ▲ / ▼ against the period before (green
  when income rises or spending falls). Then where the income came from and where the money went, by kind
  of income / expense, and the transactions themselves (folded). **Each kind opens** (26 Nov 2026, `[data-mnkind]`,
  `S.mn.kOpen`): tapped, a row of "Where the income came from" / "Where the money went" lists the lines behind it, with
  how many — the incomes, the expenses, and the transfers ticked into the profit and loss ("🔁 From Office/General",
  "🔁 To Hospitality") with their memo and the other side (`x.mnKey`, set in `mnPL_`).
- **🔁 Internal transfers & adjustments** (25 Nov 2026; widened 26 Nov 2026), in grey
  (`#mnXf`, below "Where the income came from / where the money went"): **everything of those sub-categories not in the profit and loss** — transfers between ministries without the
  📈 tick, journal entries, Financial tools (the fix lines and gap fixes that keep the approved and live allocations
  right among them) and manual allocations — as In, Out and In − out (`mnPL_` → `xin` / `xout` / `xnet`). Not in the
  net. **Tapped, it opens as its own in and out** (`#mnXfBtn`, `S.mn.xfOpen`): Came in / Went out, grouped
  (`mnXfGroup_`: 🔁 From / To each category, 📓 Journal entries, 🛠 Fix lines — to match the approved report, 🛠 To make
  the allocations 100%, 🛠 Financial tools — Add / Remove income, 📊 Allocations), each group opening to its lines
  (`[data-mnkind]` with `xin|` / `xout|`), with totals. (The old "Allocations and adjustments also moved it" line is part
  of this now.) A transfer between two picked sub-categories shows both sides, so it nets to nothing.
- **The transactions list's filters** (26 Nov 2026, `mnFiltHtml_` / `mnLineFilter_`, `S.mn.lf`): All / 💵 Income /
  🧾 Expenses / 🔁 Transfers; a kind picker (the kinds of income or expense in the list, "Internal transfer"); and the
  account — ABA bank / US bank / Cash on hand / **Other** (no account: a transfer between categories). Each with its
  count; "Showing n of m · net …" and Clear filters.
- **In the profit and loss or not** (26 Nov 2026): the list also holds what is *not* in the profit and loss — internal
  transfers without the 📈 tick, Financial tools adjustments (journal entries set to N/A among them, marked 📓), manual
  allocations — with **🛠 Adjustments** beside Transfers and a row **In or not · 📈 In the profit and loss · Not in it**
  (`mnLineIn_`). A transfer or adjustment has a button on its row (`[data-mnpl]`, `mnLineCan_`): "Not in the profit and
  loss — include" / "📈 In the profit and loss — take out", which sets or clears `pl` on the entry (one 🕘 History step);
  the profit and loss above follows at once. Income and expenses are always in; manual allocations never.
- **📈 Show in the Ministries profit and loss** (25 Nov 2026): a tick on the internal transfer form (`#xfPl`, `S.xfer.pl`)
  and on each fund-to-fund transfer in "Transfers made" (`[data-xfpltog]`, changed any time, even once approved — it only
  changes how the Ministries tab reads it). Saved as `pl: true` on the transfer. Ticked, it is paying for something
  (accommodation, food): in `mnPL_` it counts as **spending** for the sub-category it leaves ("🔁 To Hospitality") and
  **income** for the one it reaches ("🔁 From Office/General"), so it is in the net and the ▲ / ▼; it leaves the grey row.
  Unticked (the default, for accounting moves) it stays grey. **A Financial tools adjustment on a category can have it
  too** (26 Nov 2026 — the tick on the form was ignored for those before): Add income counts as income ("🛠 Added
  (Financial tools)"), Remove income as spending ("🛠 Removed"); fix lines and gap fixes never offer it. With the tick,
  the transactions list's Income / Expenses filters count it on that side. In ✅ Approved, as for everything, only once
  it is in an approved report.
- **Not income or expenses**: manual allocations and Financial tools move the balance only; their total for the
  period is one line under the profit and loss.

---

## 3. Approved and Live

The Dashboard has two views.

### ✅ Approved
- Only days someone approved with **Update and approve** (`PUBLISHED`). Nothing approved →
  "Nothing approved yet".
- Approving day D freezes, for that day:
  - the balances of D (or the latest day before it);
  - the funds as they stood on D (the saved allocation day on or before D);
  - the list of incomes, expenses, transfers and adjustments dated on or before D, by id.
- Later entries never change an approved day by themselves. **The one exception:** an entry
  dated on or before the approved day asks "add it to the approved report?" — tick yes and it
  is added to that day's funds and list (`addToApproved_`, marked "Added to the … approval
  later").
- The ticks beside each part (Balances, Allocations, Income, Expenses, Transfers) are only ever
  ticked by hand. Approving with some unticked asks first. Staff debt is never part of it.

### 📡 Live
- "Up to today": the newest balances plus everything entered since (section 4), and the funds
  as they stand now.
- Every figure that isn't typed directly is labelled **Estimated**.

---

## 4. The estimates in Live — how each account is worked out

**Since 23 Nov 2026 the Dashboard reads these from the 📒 Detailed breakdown** (`liveLiquid_` →
`ledgerLiquid_` for today; `acctAmt_`, `liveNet_` and `total()` in Live all go through it, as do
the transfer form's "more than the account holds" checks and the breakdown's check). Each
account = its latest Balance entry + the Amount of every line after it, or not approved yet. The
sum below is what that comes to.

For each account (ABA, US bank, Cash):

```
estimate = the newest balances entry for that account
         + incomes into it              − expenses out of it
         + transfers into it            − transfers out of it
         + Financial tools adding to it − Financial tools removing from it
```

…counting **only entries that came after the balances** (`afterBal_`). An entry counts on top of
the newest balances when:

1. **It is dated after the balances day**, or
2. **it isn't approved yet** — whatever its date and whenever it was typed. Only an entry that is
   in an approved report is taken to be inside the balances. *(23 Nov 2026, the rule from the
   office: "we only don't count stuff if it's approved". It replaced "typed after the balances
   were saved", which left out a $1,272.80 Financial tools adjustment on Cash typed before the
   23rd's balances were saved, though nothing was approved.)*

So in Live an unapproved entry can be counted on top of a balance that already holds it (e.g.
an expense paid, then the cash counted and typed, neither approved). That is accepted: Live may
not line up; approving is when real money and category amounts must match.

**Total liquid assets (Live)** = the three account estimates added up. An account → account
transfer cancels out, so it never changes the total.

Advances move nothing — see Advances.

The **funds** need no estimate: income, expenses, fund transfers and fund adjustments already
moved them when they were saved. Live shows the funds as they are now.

### Worked example
Balances for 20 Nov saved: ABA $10,000 · US $0 · Cash $1,000 → total $11,000.

| Then | ABA | Cash | Total | Funds |
|---|---|---|---|---|
| Transfer ABA → Cash $500, dated 22 Nov | 9,500 | 1,500 | 11,000 | no change |
| Income $300 into Cash, kind Staff contributions, 22 Nov | 9,500 | 1,800 | 11,300 | Office/General +300 |
| Expense $100 out of ABA, from Kitchen, 22 Nov | 9,400 | 1,800 | 11,200 | Kitchen −100 |
| Advance $200 to Sam out of Cash, from DTS, 22 Nov | 9,400 | 1,800 | 11,200 | no change (advances move nothing) |
| Settled: $150 spent, $50 returned to Cash | 9,400 | 1,800 | 11,200 | no change |
| Balances for 20 Nov saved again, same numbers | 9,400 | 1,800 | 11,200 | (still counted — all dated after the 20th) |

---

## 5. Undo and History (the sticky bar on Input)

- **↩ Undo** takes back the last input (asks for a second tap).
- **🕘 History** lists the last 40 inputs on this device, newest first. Any one can be undone **on
  its own**: only what that input changed is taken back — amounts by the difference, entries by
  their id — and everything done since stays (`merge3_`).
- If something entered later changed the very same thing (e.g. a sub-category was added and
  then money moved into it), it can't be pulled apart; it offers **Go back to before it**, which
  also undoes the inputs after it, and says how many.
- An undo made from History is itself in History, so it can be cancelled.
- Each section's own 🕘 History link (Balances, Allocations, Transfers, Advances, Staff debt,
  Category list) is the record of that part — not the same thing as this undo list.

---

## 6. Where it is kept

- **The demo** (this draft, published as an artifact): in that browser (`localStorage`: `gp-fin-draft-v1` for the
  data, `gp-fin-draft-undo` for History), with sample numbers to start from. Its top bar has
  **📤 Copy my entries for Impact**.
- **Impact** (`public/finance.html`, built from this file by `scripts/build-finance-page.mjs` with
  `window.GP_FIN_APP`): on the server, one document per campus (`fin2:<campus>`, `fin2Get` / `fin2Save`), saved a
  moment after each change ("Saving…" / "✓ Saved" bottom left; "⚠️ Not saved — tap to try again" when it
  couldn't). If someone else saved first, the newer copy is shown and the last change has to be entered again.
  No sample numbers. The Finances office edits; Campus Leadership sees the Dashboard only. The Advisory Board reads the Dashboard of either campus the same way (`?as=board` reads a board member's own sign-in, `gp-board`; the server never lets a board member save). History (undo) stays
  on each device. **📥 Bring in entries from the demo** on Input replaces this campus's document with the
  pasted copy (Undo puts it back).
- **Inside My Ministry it is one page with the app**: the frame is as tall as the page, so the app's tabs and
  the finance page scroll together; the "Reports as of" bar still sticks to the top of the screen and pop-ups open
  on screen.
  - **Phone and computer alike** (25 Nov 2026): on a computer the app's bar is a rail down the left, so it covers
    none of the bottom — the app only counts a bar that sits along the bottom (`fin2NavH_`). The app also sends the
    screen's height (`sh` → `--sh`), which sizes the breakdown and grid boxes (not the part of the page showing,
    which changes as you scroll). A pop-up open: the app dims the rest of its screen too (`{gpFin:'sheet'}` →
    `#fin2Dim`; a tap there closes it), raising the frame and cutting it to the part on screen so it never covers the
    phone's bottom bar. From 780px wide the page is 800px wide instead of phone width. "✓ Saved" shows for 2½ s.
- Real reports and names never go in the repository.

## 7. Agreed, not built yet (23 Nov 2026)

The direction: **every input builds the 📒 Detailed breakdown, and every report is the breakdown
added up** — e.g. Account = ABA bank and Approved up to the 16th gives ABA in the 16th's approved
report; every line gives Live.

1. **A balance entry resets its account.** Adding up an account starts from its latest Balance
   entry (the whole amount, as typed — nothing before it counts) and adds only the lines after
   it. A balance entry exists only where one was typed under 🏦 Balances; a day without one has
   just the *expected* balance (the last entry + lines since). Balance entry lines stay as they
   are now — the rule is in how they're added up.
   - Agreed: a line dated on or before the balance entry is inside it only if it is approved;
     otherwise it is added on top (the same rule as the Live estimate, section 4).
2. **Categories are added up as they are**: every Category amount, no resets (manual allocations
   already hold only what changed).
3. **Real money and category amounts only have to match to approve.** In Live they may differ —
   the check above the breakdown is information then, not a warning. To approve day D:
   real money (each account by rule 1, up to D) − category amounts (rule 2, up to D) must be
   **$0**; otherwise Update and approve says how far apart they are and doesn't approve.
4. **"Approved up to D"**: a report for D is every line approved on D or earlier, not only the
   lines first approved on D.
5. **Order to build in**: rule 1 in the adding up (the 💧 box in the breakdown already uses it); then approving by rule 3; then the Dashboard read from the
   breakdown, checked figure by figure against what it shows today.

Example (made up): balances 16 Nov ABA 50,000 · US 20,000 · Cash 1,671.15, allocations, approved;
17th ABA → Cash 500 and Office/General → Kitchen 300; 18th income 1,000 into ABA (Team
contributions) and food 120 from Cash; 19th advance 200 from Cash for DTS, settled 150 spent,
50 back (moves nothing). Breakdown added up, no balance entry after the 16th: ABA 50,500 · US
20,000 · Cash 2,051.15 = 72,551.15, the same as the Dashboard's Live · categories 72,551.15 ·
real − category $0. With a balance entry on the 20th (ABA 50,400 · Cash 2,051.15), the accounts reset to
those and match the Dashboard's Live figures today.

## 8. Before changing a rule — checklist

1. Which part is it, and which other parts does it move (section 2)?
2. Does it change Approved, Live, or both (section 3)?
3. Does it change when an entry counts in an estimate (section 4)? Re-check the worked example.
4. Does it rename or move a category key? Then everything in the Category list bullet must
   follow.
5. Can it still be undone on its own from History?
6. Update this file in the same commit.

## Bringing the demo's entries into Impact — adding only what is new (26 Nov 2026)
- Input → 📥 Bring in entries from the demo: paste the demo's 📤 text, then **Check what's new** (`impPlan_`). Nothing
  changes until **Add n new** (`impMerge_`).
- **Already in Impact** (left out): the same id — it came over before — or the same thing typed in both places: same
  day, amount, kind and bank (income / expenses), same day, amount, from and to (transfers, Financial tools), same day,
  amount, who and category (advances). These are **counted**: two $5 pledges on one day in the paste and one in Impact
  → one is added.
- **Added**: the new entries, each moving its categories exactly as if typed here (income by its split, expenses,
  transfers, Financial tools), into 📡 Live — never into an approved report (`addedTo` / `preApproved` dropped); new
  balances days (a day Impact already has with different numbers keeps Impact's, and the check says so); staff debt
  reports for days Impact lacks, and the paste's current staff debt when it is newer; allocations saved by hand that
  Impact lacks — their change laid on the categories (the demo's very first "from nothing" one only into an Impact with
  none); categories and kinds the demo made (categories at $0, before the entries move them); remembered answers and
  staff-debt links Impact doesn't have. Approvals are never brought over.
- One 🕘 History step undoes all of it. Pasting the same text again finds nothing new.
- **Replace everything** is still there ("Or replace everything here with the paste", a second tap to be sure).
- tests/test-fin2-page.mjs §4.


## Allocations below zero — over budget (7 Dec 2026)
An allocation may be negative, in 📡 Live and in an approved report: Input → Allocations takes a minus amount (− or -),
and an internal transfer may take a fund below zero (the form warns, it no longer refuses — a bank account still can't).
A negative allocation means a ministry has spent more than was set aside for it. The Allocation report then leads with
`#alOver` (`alOverHtml_` / `alOverList_`): "⚠️ $X over budget — n allocations are below zero in this approved report.
Money needs moving to them from another allocation", with each one listed. $X is the sum of every sub-allocation below
zero. Those rows and group amounts are in the amber colour; a negative group has no width in the bar.

## Bulk import: one line's category changes only that line (7 Dec 2026)
Picking a category for one line no longer moves every other line with the same QuickBooks class (it used to, silently,
and remembered it). Only that line changes; on **Done** the question (`bulkSameHtml_`, `#bulkSame`) offers:
**All n others in “group”** (`#bulkSameAll` — the same kind, every change made to the line), **All m others with the class
“X”** (`#bulkSameCls` — the category only, and only then is the class remembered for next time in `EXP_MAP['class:x']`),
**Pick which ones…** (`#bulkSamePickOn` → a ticked list of those lines, `[data-bulksamepick]`, `#bulkSamePicked`) and
**Just this one** (`#bulkSameNo`). `bulkSamePool_` = the group's other lines ∪ the class's (`bulkSameClass_`). Writing
"class X is Y" in the description box still sets a whole class, as asked there.

## Other attachments (29 Dec 2026)
Uriah: "a section at the bottom of the input … to input other PDFs and Excel sheets … accessed from the very bottom of the
dashboard … other reports … not a normal part … PDF, JPEG, Excel … the leadership team or anyone can just view them".
- **Input → 📎 Other attachments** (the last card, `attInHtml_`): a title, the date it is for, a note, then a file — PDF, photos,
  Excel / CSV, Word, PowerPoint, Numbers / Pages, text; about 20 MB at most. The office removes one with ✕ (a second tap).
- **Dashboard → 📎 Other attachments** (the very last section, `attDashHtml_`, in Live and Approved alike, only when there is
  one): a tap opens it in a sheet with Open and ⬇ Download (a photo is shown there too).
- **Never in the finance document, never part of History or Approve**: the list is `fin2att:<campus>`, each file in base64
  parts `fin2attp:<id>:<n>` (≤ 3,000,000 characters a part, 10 parts), so a big file still goes up through normal requests.
  `fin2AttUpload` (the office), `fin2AttGet` (whoever opens Finances — the office, Campus Leadership, the Advisory Board and
  YWAM GP's own team, as `fin2Get`), `fin2AttEdit` (the office: rename or remove; removing deletes the parts). The list comes
  with `fin2Get` (`att`). Only kinds of files people read are taken (by the file's ending).
- In the demo a file stays on the page until it is reloaded.
