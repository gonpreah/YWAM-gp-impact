/* What our tasks got done (api.js twRun_ / taskWinSet / taskWinsGet; teams/57-taskwins.js): finished GP Tasks read by Claude (a stand-in
   here) into kinds of accomplishment, counted into each ministry's numbers, correctable, and listed for the year. Names made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fakeAnthropic } from './voice-fixtures.mjs';

const TMP = tmpDir('taskwins');
const OUT = tmpDir('taskwins-out');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
}
process.env.GP_LEADER_CODE = 'leadercode';
process.env.ANTHROPIC_API_KEY = 'sk-test';
const claude = fakeAnthropic(TMP);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
mem.beta = { open: { wins: { at: '2026-12-01T00:00:00Z', by: 'test' } } };   // in beta since Dec 2026 (Andrew): opened to everyone here, to test the part itself
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st2', name: 'Kanha Lim', username: 'kanha', email: 'k@e.com', sex: 'female', birthday: '2001-03-04',
    personality: { type: 'ENFP', scores: { E: 80, S: 20, T: 30, J: 25 }, share: true },
    gstrengths: { top: ['welcomer', 'hardworker', 'friendmaker', 'careful', 'goalsetter'], scores: {}, share: true },
    apest: { top: ['a', 'e', 'p', 't', 's'], scores: { a: 92, e: 80, p: 60, t: 30, s: 20 }, share: true },
    wenergy: { top: ['dream', 'rally', 'weigh', 'plan', 'help', 'finish'], scores: { dream: 95, rally: 85, weigh: 50, plan: 40, help: 30, finish: 15 }, share: true } }),
  mk({ id: 'st3', name: 'Dara Sok', username: 'dara', email: 'd@e.com' }),
  mk({ id: 'st4', name: 'Vuthy Chan', username: 'vuthy', email: 'v@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st5', name: 'Bopha Poi', username: 'bopha', email: 'b@e.com', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  { id: 'ap1', kind: 'applicant', name: 'App Licant', username: 'appl', active: true, campus: 'siemreap', pinSalt: 'ap1', pinHash: H('1234', 'ap1'), applicant: { type: 'student', school: 'dts' } }
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer(async (req, res) => {
  if (req.url.indexOf('/.netlify/functions/api') === 0) {
    let b = ''; for await (const c of req) b += c;
    const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {});
    const t = await r.text(); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(t); return;
  }
  let u = req.url.split('?')[0]; if (u === '/') u = '/index.html';
  const f = path.join(PUBLIC, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise(r => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? '  → ' + extra : '')); }
}



const call = async (fn, args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json());
const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
/* Cafe has logged these before, so they are its numbers */
mem.entries = [{ campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Gospel Conversations', week: 1, year: 2026, value: 3 },
  { campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', metric: 'Salvations', week: 1, year: 2026, value: 1 }];
claude.reply = function (req) {
  const items = JSON.parse(req.messages[0].content).tasks;
  return { tasks: items.map(x => ({ id: x.id, kinds: /gospel/i.test(x.title) ? [{ k: 'gospel', n: 5 }, { k: 'salvation', n: 2 }] : /Pastor/.test(x.title) ? [{ k: 'partner', n: 1 }] : /roof/i.test(x.title) ? [{ k: 'project', n: 1 }, { k: 'nonsense', n: 9 }] : [] })) };
};
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
try {
  const gk = await call('getGpTasks', ['kanha', '1234']), ki = gk.lists.find(l => l.scope === 'personal');
  const cafe = gk.lists.find(l => l.scope === 'ministry' && l.ministry === 'Cafe');
  const gv = await call('getGpTasks', ['vuthy', '1234']), vi = gv.lists.find(l => l.scope === 'personal');
  const mk = async (u, listId, title) => { const r = await call('saveGpTask', [u, '1234', { listId, title, due: today }]); const t = (r.tasks || []).find(x => x.title === title); await call('saveGpTask', [u, '1234', { id: t.id, done: true }]); return t.id; };
  const tG = await mk('kanha', cafe.id, 'Shared the gospel at the market with 5 people');
  const tP = await mk('kanha', ki.id, 'Buy printer ink');
  const tR = await mk('kanha', ki.id, 'Finished the kitchen roof');
  const tV = await mk('vuthy', vi.id, 'Coffee with Pastor Sok about partnering');
  const open = await (async () => { const r = await call('saveGpTask', ['kanha', '1234', { listId: ki.id, title: 'Not done yet', due: today }]); return r; })();

  let r = await api.runTaskWins({ waitMs: 5000 });
  ok('the hour’s run reads the finished tasks in one batch', r.ok && claude.calls.length === 1 && r.read === 4, JSON.stringify(r));
  ok('… only finished ones are sent', !JSON.stringify(claude.calls[0].messages).includes('Not done yet'));
  const W = mem.taskWins || {};
  ok('ordinary admin counts for nothing', !W.t[tP] && W.skip[tP] === 1);
  ok('a gospel task counts people who heard and salvations', JSON.stringify(W.t[tG].kinds) === JSON.stringify([{ k: 'gospel', n: 5 }, { k: 'salvation', n: 2 }]) && W.t[tG].ministry === 'Cafe');
  ok('… an unknown kind is dropped', JSON.stringify(W.t[tR].kinds) === JSON.stringify([{ k: 'project', n: 1 }]));
  const e = (m, min) => (mem.entries || []).find(x => x.metric === m && x.ministry === (min || 'Cafe') && x.by && /^tool:/.test(x.by));
  ok('the Cafe’s numbers move: gospel into its own metric, and salvations', (e('Gospel Conversations') || {}).value === 5 && (e('Salvations') || {}).value === 2, JSON.stringify(mem.entries.slice(-4)));
  ok('… never into a number the Cafe has never logged (Projects Completed)', !(mem.entries || []).some(x => x.metric === 'Projects Completed'));
  ok('a leader’s partner connection becomes Campus Leadership’s number, as “My week” did', (e('Partner Connections', 'Campus Director') || {}).value === 1);
  r = await api.runTaskWins({ waitMs: 5000 });
  ok('a task is read once', claude.calls.length === 1, JSON.stringify(r));

  /* correcting */
  r = await call('taskWinSet', ['dara', '1234', tR, [{ k: 'project', n: 2 }]]);
  ok('someone else can’t change a task on another person’s own list', !r.ok, JSON.stringify(r));
  r = await call('taskWinSet', ['kanha', '1234', tP, [{ k: 'win', n: 1 }]]);
  ok('the owner can count a task the app passed over', r.ok && r.win && r.win.src === 'person' && mem.taskWins.t[tP]);
  r = await call('taskWinSet', ['dara', '1234', tG, []]);
  ok('a ministry member can say a Cafe task doesn’t count', r.ok && !mem.taskWins.t[tG] && r.skipped);
  ok('… and the numbers follow (its rows cleared)', !e('Gospel Conversations') && !e('Salvations'));
  r = await call('taskWinSet', ['dara', '1234', tG, [{ k: 'gospel', n: 8 }]]);
  ok('… or put it right', (e('Gospel Conversations') || {}).value === 8);
  r = await api.runTaskWins({ waitMs: 5000 });
  ok('a task a person set is never read again', claude.calls.length === 1);

  /* un-finished: the win goes on the next run */
  await call('saveGpTask', ['kanha', '1234', { id: tR, done: false }]);
  await api.runTaskWins({ waitMs: 5000 });
  ok('a task ticked back to not done stops counting', !mem.taskWins.t[tR]);

  /* who sees the year's list */
  const gs = async u => (await call('taskWinsGet', [u, '1234'])).items || [];
  const kItems = await gs('kanha'), dItems = await gs('dara'), vItems = await gs('vuthy');
  ok('the owner sees their own, the personal list’s too', kItems.some(x => x.id === tP) && kItems.some(x => x.id === tG));
  ok('a ministry member sees the Cafe list’s task, not someone’s own list', dItems.some(x => x.id === tG) && !dItems.some(x => x.id === tP));
  ok('Campus Leadership sees the whole campus', vItems.some(x => x.id === tP) && vItems.some(x => x.id === tV));
  ok('the other campus sees none of it', (await gs('bopha')).length === 0);
  const ap = await call('taskWinsGet', ['appl', '1234']);
  ok('an applicant gets nothing', !ap.ok);
  const gk2 = await call('getGpTasks', ['kanha', '1234']);
  ok('GP Tasks sends each finished task’s kinds', gk2.wins && gk2.wins[tG] && gk2.wins[tG].kinds[0].k === 'gospel');
  delete process.env.ANTHROPIC_API_KEY; r = await api.runTaskWins(); process.env.ANTHROPIC_API_KEY = 'sk-test';
  ok('no key, no run', !r.ok && r.err === 'not_set_up');

  /* the page */
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(() => { localStorage.setItem('gp-staff', JSON.stringify({ user: 'dara', pin: '1234' })); });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' }); await page.waitForSelector('nav.bottom button', { timeout: 15000 }); await page.waitForTimeout(700);
  await page.evaluate(() => { gptOpenPage_(); }); await page.waitForTimeout(1500);
  await page.evaluate(() => { const L = S.gpt.lists.find(l => l.ministry === 'Cafe'); S.gptList = L.id; S.gptShowDone = true; render(); }); await page.waitForTimeout(500);
  const doneOpen = await page.$('[data-gptdoneopen], #gtShowDone, .gtDoneHead'); if (doneOpen) { await doneOpen.click().catch(() => {}); await page.waitForTimeout(400); }
  const tag = await page.$('[data-twtag="' + tG + '"]');
  ok('a finished task carries its tag in GP Tasks', !!tag && /Gospel shared ×8/.test(await tag.innerText()), tag ? await tag.innerText() : 'none');
  if (tag) { await tag.click(); await page.waitForSelector('#twSheet');
    ok('a tap opens the sheet to fix it, without opening the task', !!(await page.$('#twSheet [data-twk="gospel"].on')) && await page.evaluate(() => !S.gptOpen));
    await page.click('#twSheet [data-twk="event"]'); await page.click('#twSave'); await page.waitForTimeout(800);
    ok('… and saves the change', mem.taskWins.t[tG].kinds.some(x => x.k === 'event')); }
  await page.evaluate(() => { twOpenPage_(); }); await page.waitForTimeout(1200);
  ok('☰ → Accomplishments: the year’s totals and the tasks by kind', !!(await page.$('#twTiles [data-twtile="gospel"]')) && /market/.test(await page.$eval('#main', e => e.innerText)));
  await page.click('#menuBtn'); ok('… and it is in ☰', !!(await page.$('[data-menu-item="wins"]')));
  await ctx.close();
  ok('no page errors', !errors.length, errors.join(' | '));
} catch (e) { fail++; console.log('CRASH', e && e.stack || e); }
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
