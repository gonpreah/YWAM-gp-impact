/* A deploy step (netlify.toml → [build] command): names every file teams.html loads with
   its own version, so a phone can keep each one and open the app without asking the
   network for twenty-odd files every time.

   Nov 2026 (Uriah): "when the app loads, it's getting a little slow … can you speed up the
   load time". sw.js is network first for everything — right for the page itself (a push to
   main must be live at once), but it meant each open waited on the network for the
   stylesheet, the fourteen teams/ scripts, km.js, logo.js, the fonts …, even when not one
   of them had changed. Here each of those is rewritten in teams.html as `file?v=<hash of
   its contents>`; sw.js keeps a `?v=` file the first time and from then on serves it at
   once (`versioned_`). A file that changes gets a new hash, so the new teams.html — still
   fetched from the network first — asks for the new file. Nothing can be stale: the
   version is the content.

   Rewritten: <script src="…js">, <link href="…css">, and every `fonts/….woff2` (the
   preload links and the @font-face url()s must match, or a font loads twice). Only
   local paths, only files that exist. It changes the deployed copy, never the repository
   (Netlify runs it in its build folder); run by hand it rewrites public/teams.html, so
   don't commit that. Anything that goes wrong leaves teams.html as it was and the deploy
   goes ahead — the app works the old way, just slower.

   A release costs a phone only what changed (Dec 2026). Two more things, both only in the deployed copy:
   - **sw.js is told each kept file's version** (`swStamp`, its `GP_VERS` line). Its install used to fetch every file
     in PRECACHE again on each release (3.3 MB a phone); now it keeps those it has and fetches the rest.
   - **The two big files are sent in parts** (`splitKm`, `splitCss`): km.js's drafts and teams.css, which change in most
     releases. A part ends where its own last line says so (content-defined: a hash of the line), so a change moves no
     other part's edges and only the part it is in gets a new name. The parts are checked to add up to exactly the
     original; if they don't, or anything throws, that file goes out whole as before.

   node scripts/stamp-assets.mjs            stamps public/teams.html
   node scripts/stamp-assets.mjs --check    says what it would do, changes nothing */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const PAGES = ['teams.html', 'tasks.html', 'portal.html'];   // tasks.html: GP Tasks, the app of its own (built from teams.html); portal.html: the YWAM GP Portal (Dec 2026)

function hashOf(root, rel) {
  const f = path.join(root, rel);
  if (!rel || rel.indexOf('..') > -1 || !fs.existsSync(f) || !fs.statSync(f).isFile()) return '';
  return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 12);
}
const local = (u) => u && !/^[a-z]+:|^\/\/|^\/|^#/i.test(u) && u.indexOf('?') === -1;

/* teams.html's text → { html, stamped: [files], missing: [files] } */
export function stampHtml(html, root) {
  const stamped = [], missing = [];
  const tag = function (rel) {
    const h = hashOf(root, rel);
    if (!h) { if (missing.indexOf(rel) === -1) missing.push(rel); return rel; }
    if (stamped.indexOf(rel) === -1) stamped.push(rel);
    return rel + '?v=' + h;
  };
  let out = html.replace(/(<script\b[^>]*\bsrc=")([^"]+\.js)(")/g, function (m, a, u, b) { return local(u) ? a + tag(u) + b : m; });
  out = out.replace(/(<link\b[^>]*\bhref=")([^"]+\.css)(")/g, function (m, a, u, b) { return local(u) ? a + tag(u) + b : m; });
  out = out.replace(/\bfonts\/[a-z0-9-]+\.woff2(?![?\w])/gi, function (u) { return tag(u); });
  return { html: out, stamped: stamped, missing: missing };
}

const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);
/* lines → parts: a part may end after line i (`ok(i)`) once it is `min` long and that line's hash says so (1 in `every`) */
export function cutParts(lines, ok, min, every) {
  const out = []; let from = 0, size = 0;
  for (let i = 0; i < lines.length; i++) {
    size += lines[i].length + 1;
    if (i === lines.length - 1 || (size >= min && ok(i) && parseInt(hash(lines[i]).slice(0, 8), 16) % every === 0)) { out.push(lines.slice(from, i + 1)); from = i + 1; size = 0; }
  }
  return out;
}
/* km.js → [{name, text}]: the drafts (PENDING_KM) in parts, one phrase a line, then km-core.js with everything else. Throws if they don't
   add up to exactly the same phrases. */
export function splitKm(src) {
  const a = src.indexOf('\nvar PENDING_KM = {'), b = src.indexOf('\nvar REVIEWED_KM = ', a);
  if (a < 0 || b < 0) throw new Error('km.js is not laid out as expected');
  const want = new Function(src.slice(a, b) + '\nreturn PENDING_KM;')(), k = Object.keys(want);
  const lines = k.map((x) => JSON.stringify(x) + ':' + JSON.stringify(want[x]) + ',');
  const parts = cutParts(lines, () => true, 40000, 200).map((p) => p.join('\n')), got = Object.assign({}, ...parts.map((t) => new Function('return {\n' + t + '\n};')()));
  if (Object.keys(got).length !== k.length || k.some((x) => want[x] !== got[x])) throw new Error('km.js: the parts do not add up');
  const files = parts.map((t) => { const text = 'var GP_KM_PARTS = GP_KM_PARTS || [];\nGP_KM_PARTS.push({\n' + t + '\n});\n'; return { name: 'km-p-' + hash(text) + '.js', text }; });
  files.push({ name: 'km-core.js', text: src.slice(0, a) + "\nvar PENDING_KM = Object.assign.apply(null, [{}].concat(typeof GP_KM_PARTS === 'undefined' ? [] : GP_KM_PARTS));" + src.slice(b) });
  return files;
}
/* teams.css → parts, cut only between whole rules */
export function splitCss(src) {
  const L = src.split('\n'), free = []; let depth = 0, note = false, q = '';
  for (const l of L) {
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (note) { if (c === '*' && l[i + 1] === '/') { note = false; i++; } continue; }
      if (q) { if (c === '\\') i++; else if (c === q) q = ''; continue; }
      if (c === '/' && l[i + 1] === '*') { note = true; i++; } else if (c === '"' || c === "'") q = c; else if (c === '{') depth++; else if (c === '}') depth--;
    }
    free.push(depth === 0 && !note && !q && /[};]\s*$|\*\/\s*$|^\s*$/.test(l));
  }
  if (depth || note || q) throw new Error('teams.css does not close');
  const parts = cutParts(L, (i) => free[i], 50000, 16).map((p) => p.join('\n'));
  if (parts.join('\n') !== src) throw new Error('teams.css: the parts do not add up');
  return parts.map((text) => ({ name: 'teams/css-' + hash(text) + '.css', text }));
}
/* the pages' text with a file's tag replaced by its parts' tags */
function useParts(html, tagRe, files, tag) { const m = html.match(tagRe); return m ? html.replace(tagRe, () => files.map((f) => tag(f.name, m)).join('\n')) : html; }
/* sw.js's text, its GP_VERS line filled in: {file: version} for what it keeps (never a page: those stay network first), and
   the files now sent in parts */
export function swStamp(sw, root, split) {
  const m = sw.match(/var PRECACHE = (\[[\s\S]*?\n\]);/), line = 'var GP_VERS = {}, GP_SPLIT = {};';
  if (!m || sw.split(line).length !== 2) throw new Error('sw.js is not laid out as expected');
  const list = new Function('return ' + m[1])(), vers = {}, gone = {};
  Object.keys(split || {}).forEach((f) => { gone[f] = 1; split[f].forEach((p) => { vers[p.name] = hashOf(root, p.name); }); });
  list.forEach((f) => { const h = !/\.html$/.test(f) && !gone[f] && hashOf(root, f); if (h) vers[f] = h; });
  return sw.replace(line, () => 'var GP_VERS = ' + JSON.stringify(vers) + ', GP_SPLIT = ' + JSON.stringify(gone) + ';');
}
/* the whole deploy step on a folder → what it did */
export function stampSite(root, check) {
  const say = [], split = {}, put = (f, text) => { if (check) return; fs.writeFileSync(f + '.tmp', text); fs.renameSync(f + '.tmp', f); };
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  if (PAGES.some((p) => { try { return /\?v=[0-9a-f]{12}/.test(read(p)); } catch (e) { return false; } })) return ['stamped already — left as it is'];
  for (const [f, cut] of [['km.js', splitKm], ['teams/teams.css', splitCss]]) {
    try { const files = cut(read(f)); files.forEach((x) => put(path.join(root, x.name), x.text)); if (!check) split[f] = files; say.push(f + ' — ' + files.length + ' parts'); }
    catch (e) { say.push(f + ' goes out whole — ' + (e && e.message)); }
  }
  for (const page of PAGES) {
    try {
      let html = read(page);
      if (split['km.js']) html = useParts(html, /<script src="km\.js"([^>]*)><\/script>/, split['km.js'], (n, m) => '<script src="' + n + '"' + m[1] + '></script>');
      if (split['teams/teams.css']) html = useParts(html, /<link rel="stylesheet" href="teams\/teams\.css">/, split['teams/teams.css'], (n) => '<link rel="stylesheet" href="' + n + '">');
      const r = stampHtml(html, root); put(path.join(root, page), r.html);
      say.push(page + ' — ' + r.stamped.length + ' files named by version' + (r.missing.length ? '; not found, left plain: ' + r.missing.join(', ') : ''));
    } catch (e) { say.push(page + ' left as it was — ' + (e && e.message)); }   // never fail the deploy over this
  }
  try { put(path.join(root, 'sw.js'), swStamp(read('sw.js'), root, split)); say.push('sw.js — knows each file’s version'); } catch (e) { say.push('sw.js left as it was — ' + (e && e.message)); }
  return say;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.indexOf('--check') > -1;
  try { stampSite(ROOT, check).forEach((l) => console.log('stamp-assets: ' + l + (check ? ' (check only)' : ''))); }
  catch (e) { console.log('stamp-assets: left as it was — ' + (e && e.message)); }   // never fail the deploy over this
}
