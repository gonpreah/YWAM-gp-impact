/* The finance tool in Impact (Nov 2026): public/finance.html is docs/drafts/finance-redesign.html — the
   demo the Finances office designed it in — with window.GP_FIN_APP set, which makes the same code load
   from and save to the server (fin2Get / fin2Save in api.js), drop the sample numbers and the draft bar,
   and (inside My Ministry, ?embed=1) leave the tab row to the app. Built, never edited by hand, so the
   demo and Impact can't drift. How it works: docs/drafts/finance-how-it-works.md.

   node scripts/build-finance-page.mjs           writes public/finance.html
   node scripts/build-finance-page.mjs --check   fails if public/finance.html isn't what it would write
   Run it after changing the draft (tests/test-fin2-page.mjs runs the check).

   It also writes public/finance-demo.html (Dec 2026): the same draft as the demo it was — the sample numbers,
   everything kept only on this phone (its own keys) — with a bar saying so, ← Back to Impact and Start again,
   and no "Copy my entries for Impact", so nothing from the demo can reach the real books. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHANGES = [
  ['<head>\n', '<head>\n<!-- Built from docs/drafts/finance-redesign.html by scripts/build-finance-page.mjs — edit the draft and run it again, never this file. -->\n<script>window.GP_FIN_APP=true;</script>\n'],
  ['<title>Finances Redesign Draft</title>', '<title>Finances</title>\n<link rel="icon" type="image/png" sizes="180x180" href="icon-180.png">']
];
const DEMO_CHANGES = [
  ['<head>\n', '<head>\n<!-- Built from docs/drafts/finance-redesign.html by scripts/build-finance-page.mjs — edit the draft and run it again, never this file. -->\n<script>window.GP_FIN_DEMO=true;</script>\n<style>.tab[data-tab="tasks"], .tab[data-tab="okrs"]{ display:none; }</style>\n'],
  ['<title>Finances Redesign Draft</title>', '<title>Finances demo</title>\n<link rel="icon" type="image/png" sizes="180x180" href="icon-180.png">'],
  ['<div class="draftBar"><b>Draft preview</b> · Finances on My Ministry · sample numbers only <span class="sp"></span><button id="copyForImpact" type="button">📤 Copy my entries for Impact</button> <button id="themeBtn" type="button">🌙 Dark</button></div>',
   '<div class="draftBar" id="finDemoBar"><b>🧪 Demo</b> <span>sample numbers only — try anything, nothing here reaches the real books</span> <span class="sp"></span><a href="teams.html" id="finDemoBack" style="color:inherit;font-weight:700">← Back to Impact</a> <button id="finDemoReset" type="button">↺ Start again</button> <button id="themeBtn" type="button">🌙 Dark</button></div>'],
  ["var KEEP_KEY='gp-fin-draft-v1';", "var KEEP_KEY=window.GP_FIN_DEMO ? 'gp-fin-demo-v1' : 'gp-fin-draft-v1';"],
  ["var UNDO_KEY=APP ? 'gp-fin-app-undo' : 'gp-fin-draft-undo'", "var UNDO_KEY=APP ? 'gp-fin-app-undo' : window.GP_FIN_DEMO ? 'gp-fin-demo-undo' : 'gp-fin-draft-undo'"],
  ['</body>', '<script>/* the demo in Impact: Start again drops what was tried on this phone */\ndocument.getElementById(\'finDemoReset\').onclick=function(){ if(!confirm(\'Start the demo again? What you tried here is cleared.\')) return; try { localStorage.removeItem(\'gp-fin-demo-v1\'); localStorage.removeItem(\'gp-fin-demo-undo\'); } catch(e){} location.reload(); };</script>\n</body>']
];
function apply_(draft, changes) {
  let out = draft;
  for (const [from, to] of changes) {
    const n = out.split(from).length - 1;
    if (n !== 1) throw new Error('build-finance-page: expected one "' + from.trim() + '" in the draft, found ' + n);
    out = out.replace(from, to);
  }
  // the draft reaches the app's files (fonts, pdf.js) from docs/drafts/; the page sits beside them
  return out.split('../../public/').join('');
}
export function buildFinancePage(draft) { return apply_(draft, CHANGES); }
export function buildFinanceDemoPage(draft) { return apply_(draft, DEMO_CHANGES); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const draft = fs.readFileSync(path.join(ROOT, 'docs/drafts/finance-redesign.html'), 'utf8');
  for (const [name, want] of [['finance.html', buildFinancePage(draft)], ['finance-demo.html', buildFinanceDemoPage(draft)]]) {
    const f = path.join(ROOT, 'public', name);
    if (process.argv.indexOf('--check') > -1) {
      const have = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
      if (have !== want) { console.log('public/' + name + ' is out of date — run: node scripts/build-finance-page.mjs'); process.exit(1); }
      console.log('public/' + name + ' is up to date');
    } else { fs.writeFileSync(f, want); console.log('wrote public/' + name); }
  }
}
