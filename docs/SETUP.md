# Running the app for your own YWAM base

This is the app YWAM GonPreah (YWAM GP) built for its two campuses in Cambodia, Siem Reap
and Poipet. Any YWAM base is welcome to run its own copy, change it as it likes, and keep
getting YWAM GP's improvements when it wants them. It is free to use under the MIT licence
(see `LICENSE` — a few parts, like YWAM GP's logo and the Khmer vocabulary book, aren't
ours to give away, and the licence lists them).

**Your copy is completely separate from YWAM GP's.** You get your own website and your own
storage. None of YWAM GP's people, check-ins, numbers or finances come with the code. Your
copy starts empty, and nothing you put in it ever reaches YWAM GP.

You need about an hour, a free **GitHub** account and a free **Netlify** account. You don't
need to know how to code, although changing the app later is much easier with help from
someone who does, or with Claude Code (see "Changing it" below).

---

## 1. Make your own copy on GitHub (a "fork")

1. Sign in to GitHub and open **https://github.com/gonpreah/YWAM-gp-impact**.
2. Tap **Fork** (top right). Choose your own account, or your base's GitHub organisation,
   and give it a name, such as `ywam-yourbase-app`. Tap **Create fork**.

You now have your own copy of the code. A fork stays connected to YWAM GP's, so later you
can pull in YWAM GP's updates with one button (step 6).

> A fork of a public repository is public too. That's fine: the code holds no one's data.
> Everything people type into your app lives in Netlify's storage, never on GitHub.
> Never put passwords or keys into files on GitHub. They go in Netlify's settings (step 3).

## 2. Put it on the web with Netlify

1. Sign in to **https://app.netlify.com** (signing in with GitHub is easiest).
2. **Add new site → Import an existing project → GitHub**, and pick your fork.
3. Leave the build settings as Netlify fills them in. The file `netlify.toml` in the code
   already tells Netlify everything it needs. Tap **Deploy**.
4. After a minute or two your app is live at an address like
   `https://something-random.netlify.app`. You can change that name under
   **Site configuration → Site details → Change site name**, or use your own domain under
   **Domain management**.

Every time you change the code on GitHub, Netlify builds and publishes it again
automatically (each build counts towards Netlify's free monthly allowance).

## 3. The two settings you must add

In Netlify: **Site configuration → Environment variables → Add a variable**. Add these two,
then go to **Deploys → Trigger deploy → Deploy site** so the app picks them up.

| Setting | What to put | What it is for |
|---|---|---|
| `GP_ADMIN_CODE` | A long secret phrase only you know | Makes the first admin (step 4), and lets Campus Leadership become admins later. |
| `GP_LEADER_CODE` | A different long secret phrase | The leadership code for the few figures only leadership may see. |

Treat both like passwords. Don't email them or put them in a chat group, and change them
in Netlify if they ever get out.

## 4. Become the first admin

1. Open your app's address on your phone and tap **Create my profile**.
2. Sign up with your name, email, a username and a PIN (Google sign-in comes in step 5),
   and answer the setup questions. Pick any campus for now — step 7 renames the campuses.
3. You'll land on **"Waiting for an admin"**. Because your new site has no admin yet, the
   page shows **"Setting up this site?"**. Type your `GP_ADMIN_CODE` there and tap **Open
   the app**.

You are now the site's first admin, in Campus Leadership. From then on, every new sign-up
waits for an admin to approve it (Admin → Approvals), and that admin-code box no longer
appears for anyone.

To bring your staff in, use **Admin → ➕ Add people** (a name and a Gmail each) or
**Admin → ✉️ Invite staff** (one link that lets people straight in).

## 5. Optional settings — each one switches a part on

The app works without any of these. Add the ones you want the same way as step 3, then
deploy again. Anything that costs money is billed to your own account with that company,
never to YWAM GP.

**Signing in with Google** (recommended — it means nobody forgets a PIN)
- `GP_GOOGLE_CLIENT_ID` — In Google Cloud Console, create an *OAuth client ID* of type
  *Web application*, and add your app's address (for example `https://yourapp.netlify.app`)
  under *Authorised JavaScript origins*.
- `GP_GOOGLE_REDIRECT` — set it to `on` only after you've also added
  `https://<your address>/teams.html` under *Authorised redirect URIs*. It helps iPhone
  Home Screen apps sign in.

**Claude** (the coach, "talk it through" into tasks, accomplishments from finished tasks,
reading transcripts and passports)
- `ANTHROPIC_API_KEY` — a key from console.anthropic.com, billed to your account.
- `GP_CALL_MODEL`, `GP_TW_MODEL` — only if you want different Claude models than the
  defaults.

**Hearing and speaking** (voice notes, the coach's phone call, recorded Library and Khmer
audio)
- `GP_GEMINI_KEY` — a Google Gemini API key. `GP_GEMINI_MODEL`, `GP_GEMINI_TTS_MODEL`
  and `GP_GEMINI_VOICE` change its models and voice.
  `GP_GEMINI_KM_MODEL` picks the model for writing the app's unreviewed Khmer again (a one-time job).
  The Library's recordings (Admin → Book audio) use the same key; `GP_GEMINI_BOOK_MODEL` picks their model,
  `GP_BOOK_AUDIO_PAR` how many pages are made at once (8 by default, up to 12) and `GP_GEMINI_WAIT_MS` how long
  to wait before trying again when Gemini is busy.
- or `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` — Microsoft Azure Speech instead.

**The Bible's words** (the verse of the day and the reading plans' reader)
- Nothing is needed: the whole Berean Standard Bible (public domain) is in the app, with its recording streamed from
  bible.helloao.org (openbible.com when that has nothing).
- `GP_ESV_KEY` — a key from api.esv.org. With it English is the ESV, read and heard.
- `GP_YOUVERSION_KEY` — an app key from platform.youversion.com. With it Khmer is the Khmer Standard Version 2005, and
  English the NIV when there is no ESV key. Make an app there, then accept the licence of those two Bibles for it.
  (`GP_YOUVERSION_URL` is only for the tests' stand-in.)

**Emails to guests and speakers** (SR Hospitality's stay link: "we have your request", then "your room is booked")
- `GP_EMAIL_KEY` — an API key from resend.com (free for up to 3,000 emails a month).
- `GP_EMAIL_FROM` — who the emails are from, on a domain you have verified in Resend, e.g.
  `YWAM Siem Reap <stay@yourdomain.org>`.
- `GP_EMAIL_REPLY_TO` (optional) — where a guest's reply goes, e.g. your hospitality inbox.
  Without the key and the from address, nobody is emailed and nothing else changes.

**Your social media followers** (GP Media's numbers count themselves)
- `GP_META_TOKEN_SIEMREAP`, `GP_META_TOKEN_POIPET` — a Facebook Page access token for
  each of the campus's pages, with commas between them (an Instagram must be linked to its page).
  Permissions: `pages_show_list`, `pages_read_engagement`, `read_insights`, `instagram_basic`,
  and `instagram_manage_insights` for Instagram's views and interactions.
- `GP_YOUTUBE_KEY` — a YouTube Data API key.

**QuickBooks Online** (the finance office's reports straight from the books)
- `QBO_CLIENT_ID`, `QBO_CLIENT_SECRET` — from an app at developer.intuit.com, with the
  redirect URI `https://<your address>/.netlify/functions/quickbooks`. `QBO_ENV=sandbox`
  uses Intuit's test company; `QBO_REDIRECT_URI` only if your address is unusual.

**Phone reminders** need nothing: an admin turns them on in Admin → Reminders. If you'd
rather set the keys yourself: `GP_VAPID_PUBLIC`, `GP_VAPID_PRIVATE`, `GP_VAPID_SUBJECT`.

**Rarely needed**
- `GP_FAST_HABIT` — `off` keeps the daily "Fast" habit off everyone's habits in January.
- `GP_SEED_DATA` — `on` loads YWAM GP's sample starting data (its old outreach teams and
  Siem Reap's rooms). Leave it unset: a copy starts empty.
- `GP_LEGACY_YEAR` — only for data brought in from an older version of the app.

## 6. Getting YWAM GP's updates later

YWAM GP keeps improving the app. To bring those improvements into your copy:

1. Open your fork on GitHub. Under the green **Code** button it will say something like
   *"This branch is 12 commits behind gonpreah/YWAM-gp-impact:main"*.
2. Tap **Sync fork → Update branch**. Netlify publishes the update a minute later.

Things to know:
- **It's your choice.** Nothing changes in your copy until you tap Sync.
- **If you've changed the same files**, GitHub may say there's a conflict and ask you to
  sort it out — that's where a developer or Claude Code helps. The fewer of YWAM GP's files
  you change, the easier syncing stays (see "Changing it" below).
- **Read what's new first.** YWAM GP builds for its own bases, so an update may add
  something you don't need. Each update's description says what it does.
- Your data is never touched by a sync — only the code changes.

## 7. Making it yours

The app was built around YWAM GP, so a few things carry its name and shape. From easiest
to hardest:

1. **Your campus names.** In `public/taxonomy.js`, change the `name` and `short` of the two
   campuses (`'YWAM Poipet'`, `'Poipet'` …) to yours. Keep the ids `poipet` and `siemreap`
   as they are: many parts of the app use them inside. With one campus, just use one and
   leave the other empty.
2. **Your departments and ministries.** Also in `public/taxonomy.js` (`getDepartments` and
   the metric lists below it). What each ministry is for is in `public/jobfocus.js` and
   `public/help.html`; the job descriptions are in `public/jobs.js`.
3. **Your logo and icons.** `public/logo.js` (the two marks as pictures written out as
   text), the `public/icon-*.png` files and `public/manifest.json` (the name on a phone's
   Home Screen). Please use your own: YWAM GP's marks are YWAM GP's.
4. **The name "YWAM GP".** It appears in many on-screen sentences across `public/teams/`.
   Changing it everywhere is a search-and-replace job for a developer or Claude Code.
5. **Time zone and language.** The app runs on Cambodia's clock (UTC+7) and is bilingual
   English / Khmer. Another time zone or another language means changes in many places —
   doable with help, but not a setting.

**Claude as a helper in the app:** nothing to set up. Each staff member finds the steps in Profile & settings → Connect Claude: they add
`https://<your site>/mcp` to Claude as a custom connector, sign in and tap Allow.

**Changing it with Claude Code:** the file `CLAUDE.md` in the repo describes how the whole
app works, so Claude Code (claude.ai/code) can make changes for you. Open your fork there
and say what you want changed, in plain words.

## Costs

GitHub's and Netlify's free plans cover a base of a few dozen staff. Netlify counts each
time the site is built and how much it is used. If you outgrow the free allowance, Netlify
will ask you to upgrade. The optional services in step 5 bill their own accounts.

## If something goes wrong

- **The site won't build:** in Netlify, open **Deploys**, tap the failed one, and read the
  last lines of the log.
- **Nobody can get in:** check `GP_ADMIN_CODE` is set (step 3) and that you deployed again
  after setting it.
- **Data:** Netlify keeps your data in its storage ("Blobs"). The app backs itself up every
  night into a second store on your site (`netlify/functions/backup.js`), and
  `scripts/restore-backup.mjs` restores a night if you ever need it.
