/* ==================== The reading notes Gemini read out, clipped off (Dec 2026, Uriah) ====================
   "Clip all the director's notes without re-recording." Gemini was sent notes on how to read ("DIRECTOR'S NOTES … Never
   speak these notes or the headings") and read them out at the start of many recordings — and again where a page of two
   pieces was joined. Nothing is recorded again and nothing in the store is changed: audio.js clips as it plays.
   Every recording is 24 kHz, 48 kbps, mono MP3 — each frame 144 bytes and 24 ms — so whole frames are left out and the
   rest plays exactly as it did.
   - Book pages: where the notes are was measured once, recording by recording (book-clip-data.js: BOOK_CLIP = {the first
     12 hex of the file's sha256: [[fromFrame, toFrame]…]}). A page recorded since is another file, so it is left alone.
   - Learn Khmer's words: a word or a sentence takes a few seconds, so one over CLIP_WORD_SECS begins with the notes, and
     the word follows the longest silence after them. Silence is read off the frames' own gain, with no decoding. */
import crypto from 'node:crypto';
import { BOOK_CLIP } from './book-clip-data.js';

export const CLIP_FRAME = 144, CLIP_WORD_SECS = 11;   // new clip data: raise CLIP_V in library-audio-lib.js, so phones fetch the pages again
const MS = 0.024, QUIET = 160, GAP = 14;
const sync_ = function (b, at) { return b[at] === 0xff && b[at + 1] === 0xf3; };   // MPEG-2 layer III, no checksum
const whole_ = function (b) { return !!b && b.length >= CLIP_FRAME && b.length % CLIP_FRAME === 0 && sync_(b, 0); };

export function clipKey(buf) { return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12); }
/* the recording without the frames from–to, or null when a cut would not land on a frame */
export function dropFrames(buf, cuts) {
  const n = buf.length / CLIP_FRAME, parts = [];
  let at = 0;
  for (const c of cuts) {
    if (!(c[0] >= at && c[1] > c[0] && c[1] < n) || !sync_(buf, c[0] * CLIP_FRAME) || !sync_(buf, c[1] * CLIP_FRAME)) return null;
    parts.push(buf.subarray(at * CLIP_FRAME, c[0] * CLIP_FRAME)); at = c[1];
  }
  parts.push(buf.subarray(at * CLIP_FRAME));
  return Buffer.concat(parts);
}
export function clipPage(raw, data) {
  const buf = Buffer.from(raw);
  if (!whole_(buf)) return buf;
  const cuts = (data || BOOK_CLIP)[clipKey(buf)];
  return (cuts && dropFrames(buf, cuts)) || buf;
}
/* how loud a frame is: its global gain, 30 bits into the side information (after the 4-byte header) */
function gain_(b, i) { const at = i * CLIP_FRAME + 4; return ((b[at + 3] & 3) << 6) | (b[at + 4] >> 2); }
export function clipWord(raw) {
  const buf = Buffer.from(raw);
  if (!whole_(buf)) return buf;
  const n = buf.length / CLIP_FRAME;
  if (n * MS < CLIP_WORD_SECS) return buf;
  let best = null, st = -1;
  for (let i = Math.floor(CLIP_WORD_SECS / MS); i < n; i++) {
    if (gain_(buf, i) <= QUIET) { if (st < 0) st = i; continue; }
    if (st >= 0 && i - st >= GAP && n - i >= 8 && (!best || i - st > best[1] - best[0])) best = [st, i];
    st = -1;
  }
  return (best && dropFrames(buf, [[0, Math.max(best[0] + 3, best[1] - 8)]])) || buf;
}
