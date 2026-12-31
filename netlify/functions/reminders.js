/* ==================== reminders, every hour ====================
   Sends each person's reminder at the hour they chose in Profile & settings →
   Reminders (Phnom Penh time): one notification with whatever applies to them — see
   "Reminders: web push" in api.js, which does the work (runReminders). An hour that
   already ran is not sent twice. Nothing happens until an admin has turned reminders
   on (Admin → Reminders) or the VAPID keys are in Netlify's environment.

   A scheduled function cannot be called by URL on the live site; Netlify's "Run now"
   on the function page runs it.

   The same hour also banks each finished week of the week's board for its all-time board (runGameBank). */
import { runReminders, runGameBank, runLevelBank, runPoipetEos, runBoardScore, runDutyKm, runStarterGone, runLearnGone, runIssuesHome, runDtsWelcome } from './api.js';
import { kmGeminiNudge } from './km-gemini-lib.js';
import { vocabJobNudge } from './audio.js';
import { bookTrimNudge } from './book-trim.js';

export const config = { schedule: '0 * * * *' };

export default async function () {
  /* Learn Khmer's words and sentences in Gemini's voice: start the recording, or carry on (audio.js runVocabJob) */
  try { await vocabJobNudge(); } catch (e) { console.error('vocab nudge failed', e && e.message); }
  /* the books recorded before: the noise at the end of each piece cut off, once (book-trim.js) */
  try { await bookTrimNudge(); } catch (e) { console.error('book trim nudge failed', e && e.message); }
  try {
    const r = await runReminders();
    console.log('reminders', JSON.stringify(r));
  } catch (e) {
    console.error('reminders failed', e && e.message);
  }
  /* Poipet's leadership meeting: the app's own scorecard numbers and example rocks, once (api.js runPoipetEos) */
  try {
    const p = await runPoipetEos();
    if (p && !p.skipped) console.log('poipet eos set up', JSON.stringify(p));
  } catch (e) {
    console.error('poipet eos failed', e && e.message);
  }
  /* Khmer for chores, meals and notes a ministry typed on its schedules itself (api.js runDutyKm) */
  try {
    const k = await runDutyKm();
    if (k && (k.n || k.err)) console.log('schedule khmer', JSON.stringify(k));
  } catch (e) {
    console.error('schedule khmer failed', e && e.message);
  }
  /* the Advisory Board's scorecard: a first set of numbers the app counts, once (api.js runBoardScore) */
  try {
    const b = await runBoardScore();
    if (b && !b.skipped) console.log('board scorecard', JSON.stringify(b));
  } catch (e) {
    console.error('board scorecard failed', e && e.message);
  }
  /* the app's unreviewed Khmer, written again by Gemini: start it once, or carry on a run gone quiet (km-gemini-lib.js) */
  try {
    if (await kmGeminiNudge()) console.log('km gemini asked to run');
  } catch (e) {
    console.error('km gemini nudge failed', e && e.message);
  }
  /* the week's board: bank each finished week's points for the all-time board (api.js "All time") */
  /* the starter rocks, projects and tasks of 24 Dec 2026 are taken away again, once (26 Dec 2026, Andrew); none are put in any more */
  try { const x = await runStarterGone(); if (!x.ok || !x.already) console.log('starter sets removed', JSON.stringify(x)); } catch (e) { console.error('starter removal failed', e && e.message); }
  /* the 32-task "Learn the YWAM GP app" rocks go, once: the guide of ten steps is the one we keep (30 Dec 2026, Andrew) */
  try { const x = await runLearnGone(); if (!x.ok || (!x.already && !x.waiting)) console.log('learn rocks removed', JSON.stringify(x)); } catch (e) { console.error('learn rock removal failed', e && e.message); }
  try { const x = await runIssuesHome(); if (!x.ok || !x.already) console.log('personal issues went home', JSON.stringify(x)); } catch (e) { console.error('issues home failed', e && e.message); }   // once
  try { const x = await runDtsWelcome(); if (!x.ok || !x.already) console.log('gpdts welcome day', JSON.stringify(x)); } catch (e) { console.error('gpdts welcome day failed', e && e.message); }   // once
  try { await runLevelBank(); } catch (e) { console.error('scorecard levels failed', e && e.message); }   // who has a mentor, rocks on track: kept once a week
  try {
    const g = await runGameBank();
    if (g && g.banked && g.banked.length) console.log('game weeks banked', JSON.stringify(g.banked));
  } catch (e) {
    console.error('game bank failed', e && e.message);
  }
}
