/* ==================== Talk it through → tasks, in the background ====================
   A background function (the "-background" in its name): Netlify answers the page at once with 202 and lets this
   run for minutes, where the API function is stopped after about 10 seconds — too short for Claude to answer with
   tasks, today's focus and a plan for the day. The page posts {user, pin, id, text, opts}; runVoiceJob (api.js,
   "Talk it through → tasks") signs the person in, asks Claude, and keeps the answer in `voiceJob:<id>` for them
   alone; the page asks voiceResult for it every two seconds. With {kind:'hear', id, spoke} it writes down the recording
   the page sent to voiceAudio instead (runVoiceHear: Gemini, the Wispr-Flow-style clean-up), answered the same way. */
import { runVoiceJob, runVoiceHear, runCoachJob, runCallJob, runBdayJob, runUofnJob, runCaptionJob, runIcwTranslate, runIcwSummary } from './api.js';

export default async function (req) {
  if (req.method !== 'POST') return;
  let b = null;
  try { b = await req.json(); } catch (e) { return; }
  if (!b || typeof b !== 'object') return;
  try {
    if (b.kind === 'icw') { await runIcwTranslate(String(b.id || '')); return; }   // the other language for the words on an intercession board (api.js "Words from the Lord"): no sign-in, it only fills in what is missing
    if (b.kind === 'icwsum') { await runIcwSummary(String(b.id || '')); return; }   // the words on a board, summed up: only while its team has asked for it
    if (b.kind === 'bday') { await runBdayJob(String(b.id || '')); return; }   // birthdays from a team's passports (api.js "Birthdays from the passports"): a one-use job id, no sign-in
    if (b.kind === 'uofn') { await runUofnJob(String(b.user || ''), String(b.pin || ''), String(b.id || '')); return; }   // read a UofN transcript (api.js "Read my transcript")
    if (b.kind === 'coach') { await runCoachJob(String(b.user || ''), String(b.pin || ''), String(b.id || ''), b.payload && typeof b.payload === 'object' ? b.payload : {}); return; }   // the coach (api.js "The coach")
    if (b.kind === 'call') { await runCallJob(String(b.user || ''), String(b.pin || ''), String(b.id || ''), b.payload && typeof b.payload === 'object' ? b.payload : {}); return; }   // a turn of the voice call (api.js "Call the coach")
    if (b.kind === 'caption') { await runCaptionJob(String(b.user || ''), String(b.pin || ''), String(b.id || ''), b.payload && typeof b.payload === 'object' ? b.payload : {}); return; }   // GP Media's caption (api.js "GP Media: its Dashboard and its Plan")
    if (b.kind === 'hear') { await runVoiceHear(String(b.user || ''), String(b.pin || ''), String(b.id || ''), String(b.spoke || '')); return; }
    await runVoiceJob(String(b.user || ''), String(b.pin || ''), String(b.id || ''), String(b.text || ''), b.opts && typeof b.opts === 'object' ? b.opts : {});
  } catch (e) {
    console.error('voice-background failed', e && e.message);
  }
}
