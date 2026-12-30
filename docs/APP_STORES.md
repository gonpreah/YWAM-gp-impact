# My YWAM GP in the App Store and Google Play

Started 30 December 2026. The app is owned by the US nonprofit. Store rules below were read on that day; check them again before submitting.

## 1. What a person has to do (in this order)

### A. The D-U-N-S number — first, it can take up to 30 days
Both stores ask an organisation for one. It is free.
1. Look the nonprofit up first: it may already have one. Start from Apple's lookup, linked on https://developer.apple.com/programs/enroll/
2. If not, ask for one there. Use the **exact legal name and address on the IRS letter** — not a short name, a "doing business as" name or a branch. The stores compare them.
3. Have ready: the IRS determination letter (501(c)(3)), the EIN, the registered address, a phone number someone answers.

### B. An email and a website at our own domain
Apple wants a work email at the organisation's domain and a public website on it. Decide which domain is the nonprofit's own (gonpreah.org, if that is where it lives) and make one mailbox several people can read, for example `apps@…`. Turn on two-step sign-in for it. Don't use one person's Gmail: whoever holds this account holds the app.

### C. Apple Developer Program — organisation
1. https://developer.apple.com/programs/enroll/ → sign in with an Apple Account on the mailbox from B → **Organization**.
2. The person enrolling must be allowed to sign contracts for the nonprofit. Apple may ring to check.
3. US$99 a year. As a recognised nonprofit, **choose the fee waiver while enrolling**. It is for organisations that don't sell anything through their apps; Apple decides.

### D. Google Play Console — organisation
1. https://play.google.com/console/signup → **An organisation**, the same D-U-N-S number and legal name. US$25, once, by card.
2. Not a personal account: those must first run a closed test with 12 people for 14 days.

### E. Tell the developer
- both accounts are open (invite them with their own login; never send a password)
- the legal name exactly as registered
- the decisions in section 3

## 2. Where the work is

| | Android | iPhone |
|---|---|---|
| The app itself | **Built** (`android/`): the site full screen, its notifications as the app's own, links to `teams.html` open in it | Not started |
| Tried on a real phone | Not yet | — |
| Signing | Needs the Play account | Needs the Apple account; built on GitHub's Mac runners |
| Proof that the site and the app are ours | `public/.well-known/assetlinks.json`, once Play shows its signing fingerprint. Until then the app shows an address bar | An associated-domains file, the same way |
| Google sign-in | Works as in Chrome | Has to be made again: Google refuses to sign in inside a wrapped page. Apple may ask for Sign in with Apple beside it (guideline 4.8), unless the staff exception covers us |
| Notifications | Work as today | Need Apple's own push |
| Main risk | Low | Guideline 4.2: "more than a repackaged website". Real phone features and an **unlisted** listing (a link only, not in search) make the best case; Apple can still say no |

### Building the Android app
JDK 17 or newer, Gradle 8.14, Android SDK 36: `cd android && gradle bundleRelease`. A signed release needs `GP_ANDROID_KEYSTORE` (a path), `GP_ANDROID_KEYSTORE_PASSWORD`, and if they differ `GP_ANDROID_KEY_ALIAS` / `GP_ANDROID_KEY_PASSWORD` in the environment. **The key and its passwords never go in the repository or a chat.** The app's id is `org.gonpreah.ywamgp`; it can't be changed after the first upload.

## 3. Both stores need, and we don't have yet
- **Deleting an account from inside the app**, and a web page to ask for it (required because people can sign up in the app). To decide: what is kept after someone deletes theirs — signed papers and contracts, ministry numbers they entered.
- **A privacy policy page** (draft: docs/drafts/privacy-policy.md). It must say truthfully what is kept (health check-ins, photos, passports in the portal, finances, 1-on-1 notes), who sees it, and which services it goes to (Netlify, Google, Anthropic, Resend, Microsoft). Someone from leadership should read it before it is public.
- **A login for the reviewers** that opens the made-up campus ("Look around"), never the real one.
- The stores' questions about data, the age rating, pictures of each screen, a short and a long description (English and Khmer).
