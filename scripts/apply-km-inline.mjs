/* Writes Gemini's Khmer into the newer screens' own {en:'…', km:'…'} words (the pages' files), from km-gemini.json —
   the answers of https://<site>/.netlify/functions/km-gemini?out=1, saved as {English: {km, model}}. The finder is the job's own
   (netlify/functions/km-gemini-lib.js). An answer is left out when its {placeholders} or tags differ, or it has no Khmer. Still a
   draft no native speaker has read. After it: node scripts/build-tasks-page.mjs, the tests, commit.
     node scripts/apply-km-inline.mjs [--dry-run] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KM_INLINE_RE, inlineFiles, litOf, houseOk } from '../netlify/functions/km-gemini-lib.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), got = JSON.parse(fs.readFileSync(path.join(ROOT, 'km-gemini.json'), 'utf8'));
const marks = (s) => (String(s).match(/\{[a-zA-Z0-9_]+\}|<[^>]+>/g) || []).sort().join();
let n = 0, left = 0;
for (const f of inlineFiles(ROOT)) {
  const was = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const now = was.replace(KM_INLINE_RE, (all, en, mid, km) => {
    const r = got[litOf(en)], v = r && String(r.km || '').trim();
    if (!v || v === litOf(km) || !/[ក-៿]/.test(litOf(km))) return all;
    if (!houseOk(v, litOf(km)) || !/[ក-៿]/.test(v) || marks(v) !== marks(litOf(en)) || /[\n\r\u2028\u2029]/.test(v)) { left++; return all; }
    n++; return all.slice(0, all.length - km.length) + "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  });
  if (now !== was && !process.argv.includes('--dry-run')) fs.writeFileSync(path.join(ROOT, f), now);
}
console.log(n + ' phrases now Gemini’s, ' + left + ' left as they were');
