/* Admin → Add people on the page (Dec 2026, Andrew: "make it easier for admin to add new people"), real api.js: the tool is
   on Admin's home; type a name and Gmail, ＋ Another person, paste a list from a sheet; Add puts them in (with the campus,
   department and ministry chosen), a card per person with the message to send (Copy, Telegram), what wasn't added and why
   stays in the boxes to fix; "No Gmail?" makes a sign-in link and the message carries it; someone not an admin has no
   Admin; Khmer and 320px. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('admin-add-ui');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json',
  JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) {
  if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
}
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe',
  role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'ad', name: 'Uriah Admin', username: 'uriah', email: 'u@e.com', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  mk({ id: 'cf', name: 'Cora Cafe', username: 'cora', email: 'c@e.com' })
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
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  if (opts.at) await page.clock.setFixedTime(opts.at);
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => {
    localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' }));
    if (a.km) localStorage.setItem('gp-lang', 'km');
  }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.click('nav.bottom button[data-tab="week"]');
  await page.waitForTimeout(400);
  return { ctx, page };
}





const toAdd = async (page) => {
  await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); }); await page.waitForTimeout(800);
  await page.click('[data-adminsub="add"]'); await page.waitForSelector('#addpForm');
};
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();

let { ctx, page } = await open('uriah');
await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'home'; render(); }); await page.waitForTimeout(800);
ok('Admin\'s home has ➕ Add people among the People tools', /Add people/.test(await txt(page, '[data-adminsub="add"]')));
await page.click('[data-adminsub="add"]'); await page.waitForSelector('#addpForm');
ok('it opens on one empty row, the campus picked', (await page.$$('[data-addprow]')).length === 1 && (await page.$eval('#addpCampus', (s) => s.value)) === 'siemreap');
ok('… Add is off until someone is typed', await page.$eval('#addpGo', (b) => b.disabled));
await page.selectOption('#addpDept', 'Skills Training'); await page.waitForSelector('#addpMin');
await page.selectOption('#addpMin', 'Culinary');
await page.fill('[data-addpname="0"]', 'Sokha Chan'); await page.fill('[data-addpemail="0"]', 'sokha.chan@gmail.com');
await page.click('#addpMore');
ok('＋ Another person adds a row, and the typing stays', (await page.$$('[data-addprow]')).length === 2 && (await page.$eval('[data-addpname="0"]', (i) => i.value)) === 'Sokha Chan');
await page.fill('[data-addpname="1"]', 'Copy Cora'); await page.fill('[data-addpemail="1"]', 'c@e.com');
await page.click('#addpPasteOpen'); await page.waitForSelector('#addpPaste');
await page.fill('#addpPaste', 'Dara Lim, dara@gmail.com\nPich Sok\tpich.sok@gmail.com\n\nNo Email Here');
await page.click('#addpPasteUse'); await page.waitForSelector('#addpRows');
ok('a pasted list joins the rows: name and Gmail split by a comma or a tab', (await page.$$('[data-addprow]')).length === 5 && (await page.$eval('[data-addpemail="3"]', (i) => i.value)) === 'pich.sok@gmail.com' && (await page.$eval('[data-addpname="3"]', (i) => i.value)) === 'Pich Sok');
ok('… and the button counts them', /Add 5 people/.test(await txt(page, '#addpGo')));
await page.click('#addpGo'); await page.waitForSelector('#addpDone');
ok('three added, each with the message to send', (await page.$$('[data-addpdone]')).length === 3 && /Sokha Chan/.test(await txt(page, '#addpDone')));
const msg = await page.$eval('[data-addpmsg]', (t) => t.value);
ok('… the message says to open the app and Continue with Google with their Gmail', /teams\.html/.test(msg) && /Continue with Google/.test(msg) && /sokha\.chan@gmail\.com/.test(msg), msg);
ok('… with Copy and Telegram', !!(await page.$('[data-addpcopy]')) && /t\.me\/share/.test(await page.$eval('[data-addptg]', (a) => a.href)));
ok('what wasn\'t added says why: the email already on Cora\'s profile, and no email', /already on Cora Cafe/.test(await txt(page, '#addpSkip')) && /not an email/.test(await txt(page, '#addpSkip')));
ok('… and stays in the boxes to fix', (await page.$$('[data-addprow]')).length === 2 && (await page.$eval('[data-addpname="0"]', (i) => i.value)) === 'Copy Cora');
const sok = mem.staff.find((s) => s.name === 'Sokha Chan');
ok('Sokha is in: active, Skills Training › Culinary, no approval waiting', sok && sok.active && sok.dept === 'Skills Training' && sok.ministry === 'Culinary' && !sok.awaiting);
await page.click('[data-addplink="' + sok.id + '"]'); await page.waitForTimeout(800);
const m2 = await page.$eval('[data-addpmsg="' + sok.id + '"]', (t) => t.value);
ok('No Gmail? makes a sign-in link and the message carries it', /\?signin=[a-f0-9]{48}/.test(m2), m2);
await page.click('#addpDoneClose'); await page.waitForTimeout(300);
ok('Done puts the card away', !(await page.$('#addpDone')));
await page.waitForSelector('#jcSave', { timeout: 8000 });
ok('the access code card: off until an admin sets one', /Off/.test(await txt(page, '#jcState')));
await page.fill('#jcIn', 'Blue Door'); await page.click('#jcSave'); await page.waitForSelector('#jcOff', { timeout: 8000 });
ok('… set here, it is on — and the code itself is never shown back', mem.joinCode && mem.joinCode.on === true && /On/.test(await txt(page, '#jcState')) && !/blue door/i.test(await txt(page, '#jcCard')));
await page.click('#addpOr [data-adminsub="groups"]'); await page.waitForTimeout(600);
ok('"Send an invite link instead" opens the invite page', !!(await page.$('#invForm')));
await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'accounts'; render(); }); await page.waitForTimeout(1200);
ok('Accounts lists the new people', /Sokha Chan/.test(await txt(page, '#main')) && /Dara Lim/.test(await txt(page, '#main')));
/* Admin → User view (Dec 2026): the app as each kind of person sees it, on the made-up preview campus */
await page.evaluate(() => { S.view = 'admin'; S.adminSub = 'uview'; render(); }); await page.waitForSelector('#uvList');
ok('User view lists guest, staff, ministry leader, campus leadership, student, team and admin', (await page.$$eval('[data-uv]', bs => bs.map(b => b.getAttribute('data-uv')).join())) === 'guest,staff,leader,cl,student,team,admin');
const staffBefore = JSON.stringify(mem.staff);
await page.click('[data-uv="leader"]'); await page.waitForSelector('#demoBar', { timeout: 15000 }); await page.waitForTimeout(600);
ok('as a ministry leader: the made-up Sophea, who leads the Cafe, with a bar saying so', /Ministry leader/.test(await txt(page, '#demoBar')) && await page.evaluate(() => S.me && S.me.name === 'Sophea Chan'));
ok('… the admin’s own sign-in stays on the phone, and nothing real is touched', JSON.parse(await page.evaluate(() => localStorage.getItem('gp-staff'))).user === 'uriah' && JSON.stringify(mem.staff) === staffBefore);
await page.click('#uvBack'); await page.waitForSelector('#uvList', { timeout: 15000 });
ok('Back to Admin: back on User view, as the admin', await page.evaluate(() => S.me && S.me.username === 'uriah' && !S.demo));
await page.click('[data-uv="cl"]'); await page.waitForSelector('#demoBar', { timeout: 15000 }); await page.waitForTimeout(600);
ok('as campus leadership: the made-up Campus Director', await page.evaluate(() => S.me && S.me.name === 'Vuthy Heng'));
await page.click('#uvBack'); await page.waitForSelector('#uvList', { timeout: 15000 });
await page.click('[data-uv="team"]'); await page.waitForSelector('#teamHero', { timeout: 8000 });
ok('as a team: a made-up team in the team’s own view', /Sample Church Team/.test(await txt(page, '#teamHero')) && (await page.$$('#bottomNav [data-tab]')).length === 5);
await page.click('#menuBtn'); await page.click('#teamOut'); await page.waitForSelector('#uvList', { timeout: 15000 });
ok('… and back', await page.evaluate(() => !S.teamApp));
await page.click('[data-uv="student"]'); await page.waitForTimeout(600);
ok('as a student: the made-up student’s app', await page.evaluate(() => S.student === true && !!S.stuPreview));
await page.click('#stuPreviewExit'); await page.waitForSelector('#uvList', { timeout: 15000 });
ok('… and back to User view', !!(await page.$('#uvList')));
await ctx.close();

({ ctx, page } = await open('cora'));
ok('someone not an admin has no Admin', !(await page.evaluate(() => (typeof S.me.isAdmin !== 'undefined') && S.me.isAdmin)));
await ctx.close();

({ ctx, page } = await open('uriah', { km: true, small: true }));
await toAdd(page);
ok('in Khmer', /[ក-៿]/.test(await txt(page, '#addpForm')));
ok('nothing wider than a 320px phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
await ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
