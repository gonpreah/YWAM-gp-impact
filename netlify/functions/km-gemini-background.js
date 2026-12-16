/* ==================== The app's unreviewed Khmer, written again by Gemini: the background run ====================
   A background function: Netlify answers at once with 202 and lets this run for up to 15 minutes. The hourly
   reminders ask it to start or carry on (km-gemini-lib.js kmGeminiNudge); a run that isn't finished asks itself to go
   on. A stranger's post can only do the same: the job runs once, and a second run at the same moment stands down. */
import { runKmGemini } from './km-gemini-lib.js';

export default async function (req) {
  if (req.method !== 'POST') return;
  try {
    const r = await runKmGemini();
    console.log('km gemini', JSON.stringify(r));
  } catch (e) {
    console.error('km gemini failed', e && e.message);
  }
}
