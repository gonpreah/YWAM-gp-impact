/* ==================== GP Media's followers, every morning ====================
   Reads each campus's Facebook page, its linked Instagram and its YouTube channel and writes this week's
   followers into GP Media's numbers (runSocialsSync in api.js — see "GP Media: our socials count themselves").
   Nothing is called for a campus with no token or channel set. 06:20 Phnom Penh.

   A scheduled function cannot be called by URL on the live site; Netlify's "Run now" on the function page runs it. */
import { runSocialsSync } from './api.js';

export const config = { schedule: '20 23 * * *' };

export default async function () {
  try {
    console.log('socials-sync', JSON.stringify(await runSocialsSync()));
  } catch (e) {
    console.error('socials-sync failed', e && e.message);
  }
}
