/* The app's scripts share one global scope, so a function two files both define is silently the later one's everywhere (Dec 2026: the
   90-day plan's soDate_ took the student app's, and its outreach counters broke). Every top-level name belongs to one file. */
import fs from 'node:fs';
import { REPO } from './env.mjs';
const page = fs.readFileSync(REPO + '/public/teams.html', 'utf8'), seen = {}, twice = [];
const files = [...page.matchAll(/<script[^>]*src="([\w./-]+\.js)"/g)].map((m) => m[1]);
for (const f of files) for (const m of fs.readFileSync(REPO + '/public/' + f, 'utf8').matchAll(/^(?:async )?(?:function|var|let|const) ([\w$]+)/gm)) {
  if (seen[m[1]] && seen[m[1]] !== f) twice.push(m[1] + ': ' + seen[m[1]] + ' and ' + f);
  seen[m[1]] = f;
}
const good = files.length > 40 && Object.keys(seen).length > 1000 && !twice.length;
console.log((good ? 'ok   ' : 'FAIL ') + 'no name is defined by two of the page\'s files' + (twice.length ? '  → ' + twice.join('; ') : '') + ' (' + files.length + ' files)');
process.exit(good ? 0 : 1);
