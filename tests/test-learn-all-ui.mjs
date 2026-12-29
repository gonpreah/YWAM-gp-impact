/* The first rock for everyone, on the page (Dec 2026, Uriah): made by itself when the app opens, what was already done ticked, Show me
   and the tick in GP Tasks for someone without the Projects page; a second open makes nothing more. Real api.js; made-up names. */
import { pinAll } from './clock.mjs';
await pinAll('2026-12-23');
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
const TMP = tmpDir('learn-all-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Youth Education', ministry: 'Sports', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'lee', name: 'Lee Long', username: 'lee', created: '2026-01-05T03:00:00Z', dashLayout: { apps: [] }, libRead: { 'atomic-habits': '2026-11-01' } }),
  mk({ id: 'gus', name: 'Gus Now', username: 'gus', created: '2026-01-05T03:00:00Z' }),
  mk({ id: 'pia', name: 'Pia Plain', username: 'pia', campus: 'poipet', created: '2026-01-05T03:00:00Z' })
];

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const q = JSON.parse(b || '{}');

    const r = await api.default({ method: 'POST', json: async () => q, headers: new Map() }, {});
    const t = await r.text(); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); }
}
const call = async (fn, ...args) => { const r = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return JSON.parse(await r.text()); };

const browser = await chromium.launch(CHROMIUM);
const open = async (who, flag) => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 800 }, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.route('**fonts.g**', (rt) => rt.abort());
  await page.addInitScript(([u, f]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); if (f) localStorage.setItem('gp-learn-test', '1'); }, [who, flag]);
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForFunction(() => !S.bootStale && S.me && S.me.id, null, { timeout: 15000 });
  page._errs = errs; return page;
};
const mine = (id) => ((mem.gpTasks || {}).tasks || []).filter((t) => t.learn && t.by === id);
let p = await open('pia', false); await p.waitForTimeout(2500);
ok('a test browser without the flag makes nothing', !mine('pia').length); await p.context().close();
p = await open('lee', true);
await p.waitForFunction(() => S.learnG && S.learnG.made, null, { timeout: 15000 }).catch(() => {});
ok('opening the app makes the rock', mine('lee').length === 27 && mem.rocks.rocks.some((r) => r.id === 'rk_learn_lee'), mine('lee').length);
ok('what was already done is ticked', mine('lee').filter((t) => t.done).map((t) => t.learn).sort().join() === 'book,home', mine('lee').filter((t) => t.done).map((t) => t.learn));
ok('the page has the tasks and says so', await p.evaluate(() => !!(S.gpt && S.gpt.tasks.some((t) => t.learn)) && S.learnG.of === 27));
ok('the rock is on the phone', await p.evaluate(() => rocksAll_().some((r) => r.learn && r.owner === S.me.id)));
await p.evaluate(() => { S.view = 'tasks'; S.gptPageScope = null; S.gptList = S.gpt.tasks.filter((t) => t.learn)[0].listId; render(); });
const tg = mine('lee').find((t) => t.learn === 'goals');
await p.evaluate((id) => { S.gptOpen = id; render(); }, tg.id);
await p.waitForSelector('[data-learn="show|goals"]', { timeout: 8000 }).catch(() => {});
ok('an open step has Show me', (await p.locator('[data-learn="show|goals"]').count()) === 1);
await p.evaluate(() => document.querySelector('[data-learn="show|goals"]').click()); await p.waitForTimeout(900);
ok('Show me takes them to the place', await p.evaluate(() => !!S.learn && S.learn.key === 'goals' && S.view !== 'tasks'), await p.evaluate(() => [S.view, S.learn]));
await p.evaluate(() => learnTick_()); await p.waitForTimeout(900);
ok('then back to its own list in GP Tasks to tick it', await p.evaluate((id) => S.view === 'tasks' && !!document.querySelector('[data-gptdone="' + id + '"]'), tg.id), await p.evaluate(() => S.view));
await p.evaluate(() => { if (typeof learnStop_ === 'function') learnStop_(); });
const t0 = mine('lee').filter((t) => !t.done)[0];
await p.evaluate((id) => { const b = document.querySelector('[data-gptdone="' + id + '"]'); if (b) b.click(); }, t0.id);
await p.waitForFunction((id) => { const t = S.gpt.tasks.find((x) => x.id === id); return t && t.done; }, t0.id, { timeout: 8000 }).catch(() => {});
ok('they tick one themselves', mine('lee').find((t) => t.id === t0.id).done === true);
ok('no script errors', !p._errs.length, p._errs); await p.context().close();
p = await open('lee', true); await p.waitForTimeout(2500);
ok('a second open makes nothing more', mine('lee').length === 27 && mem.rocks.rocks.filter((r) => r.id === 'rk_learn_lee').length === 1); await p.context().close();
/* where GP Tasks is Today · Upcoming · Projects · Issues — what everyone has (Dec 2026, Uriah: "make sure the project list, to-do list, aligns
   with how the new project and task list is laid out with issues and everything") */
mem.beta = { open: { gptodo: { at: '', by: 'x' }, projects: { at: '', by: 'x' } } };
p = await open('gus', true); await p.evaluate(() => { window.confirm = () => true; });
await p.waitForFunction(() => S.learnG && S.learnG.made && S.gpt, null, { timeout: 15000 });
ok('with Projects and Issues open: all 32 steps and three issues', mine('gus').length === 32 && mem.projects.issues.filter((i) => i.learn).length === 3, mine('gus').length);
const say = () => p.evaluate(() => { const g = document.getElementById('learnGuide'); return g ? g.getAttribute('data-learnsay') + (g.firstChild.hidden ? '' : '*') : ''; }), rung = async (k, s) => { const o = await p.waitForFunction((x) => { const g = document.getElementById('learnGuide'); return g && g.getAttribute('data-learnsay') === x && !g.firstChild.hidden; }, s, { timeout: 5000 }).then(() => true, () => false); ok(k, o, await say()); };
const go = (k) => p.evaluate((x) => { learnStop_(); learnShow_(x); }, k), id = (k) => mine('gus').find((t) => t.learn === k).id;
await go('move'); await rung('the rock: ringed in the Projects list', 'gCard'); await p.click('[data-gdkey="rock|rk_learn_gus"]'); await rung('… and its bar once it is open', 'gBar');
ok('each step on its page has Show me', (await p.$$('#gdTasks .learnShow')).length >= 30); if (process.env.GD_SHOTS) { fs.mkdirSync(process.env.GD_SHOTS, { recursive: true }); await p.screenshot({ path: process.env.GD_SHOTS + '/learn-rock.png' }); }
await p.click('.learnBox [data-learn="tick"]'); await rung('… then back on the rock, ringing that task’s circle', 'tick'); await p.click('[data-gptdone="' + id('move') + '"]'); await p.waitForFunction(() => /^✓/.test(document.querySelector('.learnBox p').textContent)); await p.waitForTimeout(400);
ok('they tick it there', mine('gus').find((t) => t.learn === 'move').done);
await go('goals'); await rung('top 3: an empty place on Today', 'gTop'); await p.click('[data-gda="pick3"]'); await rung('… then what to put in it', 'gPick'); if (process.env.GD_SHOTS) await p.screenshot({ path: process.env.GD_SHOTS + '/learn-top3.png' });
await p.evaluate(() => { learnStop_(); S.gpt.tasks.forEach((t) => { if (t.learn && !t.done) t.due = '2026-01-06'; }); gdGo_('today'); });
ok('Today has the next three steps, not a pile of late ones', (await p.$$('#gdPage .gdTask')).length === 3 && !(await p.$('#gdPage .gdSec.late')), await p.innerText('#gdPage'));
await go('task'); await rung('a task: the ＋', 'plus'); await p.click('#gdPlus'); await rung('… then the box', 'gTask');
await go('think'); await rung('the three issues are on Issues, with what each can become', 'gThink'); if (process.env.GD_SHOTS) await p.screenshot({ path: process.env.GD_SHOTS + '/learn-issues.png' });
await go('issue'); await rung('an issue: Add an issue', 'gIss'); await p.click('[data-gda="newi"]'); await rung('… then the box', 'issue');
await go('project'); await rung('a project: New project', 'gNewP'); await p.click('[data-gda="newp"]'); await rung('… its name', 'gName'); await p.fill('#gdPName', 'A coaching day'); await p.click('[data-gda="pgo"]'); await rung('… how important', 'gPri'); await p.click('#gdSheet [data-gdv="high"]'); await rung('… and its tasks, typed on its page', 'gThree');
await go('rock'); await p.click('[data-gda="newp"]'); await rung('a rock of their own: a project, just theirs', 'gMine'); await p.selectOption('#gdPTeam', 'me'); await p.fill('#gdPName', 'Read the whole Bible'); await p.click('[data-gda="pgo"]'); await rung('… raised to Rock', 'gRock'); await p.click('#gdSheet [data-gdv="rock"]'); await p.waitForTimeout(700);
ok('… and it is one', mem.rocks.rocks.some((r) => r.title === 'Read the whole Bible' && r.owner === 'gus'));
await p.evaluate(() => { learnStop_(); gdOpenSheet_({ k: 'task', id: S.gpt.tasks.find((t) => t.learn === 'issue').id }); }); ok('an open step has Show me in its sheet', !!(await p.$('#gdSheet .learnShow')));
/* one made before keeps its old words in the store and reads as the steps do now; what somebody wrote stays */
const old = (k, t, n) => { const r = mem.gpTasks.tasks.find((x) => x.learn === k && x.by === 'gus'); if (t) r.title = t; r.notes = n; return r.id; };
const a1 = old('move', 'Move this rock to Doing', 'Open it on the Projects board and tap Doing. Now anyone can see at a glance what is moving.'), a2 = old('think', '', 'They are waiting on your Issues list, about Sports. Write what you decide on each, turn it into a project, or give it to your team.'), a3 = old('task', 'My own words', 'Mine too');
const got = (await call('getGpTasks', 'gus', '1234')).tasks, g3 = (x) => got.find((t) => t.id === x);
ok('a rock made before reads as the new steps', g3(a1).title === 'Open this rock in Projects' && /Rocks come first/.test(g3(a1).notes) && /on Issues, about Sports\./.test(g3(a2).notes), [g3(a1), g3(a2)]);
ok('… words they changed are left alone', g3(a3).title === 'My own words' && g3(a3).notes === 'Mine too');
ok('no script errors there', !p._errs.length, p._errs); await p.context().close();
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
