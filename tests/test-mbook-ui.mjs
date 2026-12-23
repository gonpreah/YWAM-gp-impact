/* Month by month on My Ministry (Dec 2026, Andrew): Technical enters a month's repairs, projects and hours; the year and its
   quarters add up; Hospitality sees SR Hospitality's beds beside its box and what it types is added; Culinary has the tab
   beside Kitchen Finance; the Cafe beside its Dashboard; Poipet has none yet; Khmer and 320px. Real api.js. */
import { pinAll } from './clock.mjs';
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo, mmMap } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('mbook-ui');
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
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex');
const mk = o => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem['socials:poipet'] = { q: { '2026-Q4': { v: { fbViews: 1328626, fbInter: 205777, fbPosts: 52 } } } };
mem.staff = [
  mk({ id: 'st_t', name: 'Tom Tech', username: 'tom', email: 't@e.com', dept: 'Skills Training', ministry: 'Technical', leads: ['Skills Training|Technical'] }),
  mk({ id: 'st_h', name: 'Hana Host', username: 'hana', email: 'h@e.com', dept: 'Skills Training', ministry: 'Hospitality' }),
  mk({ id: 'st_k', name: 'Kim Cook', username: 'kim', email: 'k@e.com', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'st_c', name: 'Cora Cafe', username: 'cora', email: 'co@e.com', dept: 'Community Service', ministry: 'Cafe' }),
  mk({ id: 'st_cd', name: 'Cal Director', username: 'cal', email: 'c@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st_y', name: 'Yan Teacher', username: 'yan', email: 'y@e.com', dept: 'Youth Education', ministry: 'YDC', leads: ['Youth Education|YDC'] }),
  mk({ id: 'st_m', name: 'Mey Media', username: 'mey', email: 'm@e.com', dept: 'Youth Education', ministry: 'GP Media' }),
  mk({ id: 'st_pm', name: 'Pov Media', username: 'pov', email: 'pm@e.com', campus: 'poipet', dept: 'Youth Education', ministry: 'GP Media' }),
  mk({ id: 'st_p', name: 'Pong Poipet', username: 'pong', email: 'p@e.com', campus: 'poipet', dept: 'Skills Training', ministry: 'Technical' }),
];
mem['hosp:siemreap'] = { buildings: [], rooms: [], bookings: [{ id: 'b1', category: 'team', name: 'Team', from: '2026-10-28', to: '2026-11-02', count: 12, bedIds: [] }] };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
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
await pinAll('2026-11-20T10:00:00+07:00');
const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(user + ' PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_|404/.test(m.text())) errors.push(user + ' CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); if (a.nt) localStorage.setItem('gp-notype-test', '1'); }, { u: user, km: !!opts.km, nt: !!opts.notype });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}


async function toMin(page, dept, min) {
  await page.evaluate(a => { S.view = 'ministry'; S.mmBrowseDept = a.d; S.mmBrowseMinistry = a.m; S.mmTab = 'ministry'; render(); window.scrollTo(0, 0); }, { d: dept, m: min });
  await page.waitForTimeout(700);
}
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const tabs = (page) => page.$$eval('.mmTabs .gtTab', b => b.map(x => x.getAttribute('data-mmtab') || x.getAttribute('data-cafetab')));

console.log('=== Technical ===');
let { ctx, page } = await open('tom');
await toMin(page, 'Skills Training', 'Technical');
ok('Technical has a By month tab right after Today', (await tabs(page)).slice(0, 2).join() === 'mmtoday,mbook', (await tabs(page)).join());
await page.click('.mmTabs [data-mmtab="mbook"]'); await page.waitForSelector('#mbBook');
ok('it opens on this year with every month so far, the newest first', /2026 so far/.test(await txt(page, '#mbYear')) && (await page.$$('[data-mbrow]')).length === 11 && (await page.$eval('[data-mbrow]', e => e.getAttribute('data-mbrow'))) === '2026-11');
ok('… all of them not entered yet', /Not entered yet/.test(await txt(page, '[data-mbrow="2026-11"]')));
await page.click('[data-mbedit="2026-03"]'); await page.waitForSelector('#mbForm');
ok('Edit opens March\'s boxes in its place', (await page.$eval('#mbForm', e => e.getAttribute('data-mbmonth'))) === '2026-03' && !!(await page.$('#mbIn_repairs')) && !!(await page.$('#mbIn_hours')));
await page.fill('#mbIn_repairs', '14'); await page.fill('#mbIn_projects', '2'); await page.fill('#mbIn_hours', '61'); await page.fill('#mbNoteIn', 'The roof over the dorm');
await page.click('#mbSave'); await page.waitForSelector('[data-mbrow="2026-03"]');
ok('saved: March shows its numbers and note, marked entered', /14/.test(await txt(page, '[data-mbrow="2026-03"]')) && /61/.test(await txt(page, '[data-mbrow="2026-03"]')) && /roof/.test(await txt(page, '[data-mbrow="2026-03"]')) && (await page.$eval('[data-mbrow="2026-03"]', e => e.classList.contains('in'))));
await page.click('[data-mbedit="2026-05"]'); await page.waitForSelector('#mbForm'); await page.fill('#mbIn_repairs', '6'); await page.click('#mbSave'); await page.waitForTimeout(700);
ok('the year adds up', /20/.test(await txt(page, '[data-mbtile="repairs"]')) && /61/.test(await txt(page, '[data-mbtile="hours"]')), await txt(page, '#mbYear'));
ok('… and its quarters', /14/.test(await txt(page, '[data-mbq="1"]')) && /6/.test(await txt(page, '[data-mbq="2"]')));
await page.click('[data-mby="2025"]'); await page.waitForTimeout(300);
ok('2025 has its twelve months to enter', (await page.$$('[data-mbrow]')).length === 12);
await page.click('[data-mby="2026"]'); await page.waitForTimeout(200); await page.click('[data-mbedit="2026-05"]'); await page.waitForSelector('#mbClear');
await page.click('#mbClear'); await page.waitForTimeout(800);
ok('a month can be cleared', /Not entered yet/.test(await txt(page, '[data-mbrow="2026-05"]')));
await ctx.close();

console.log('=== Hospitality: SR Hospitality\'s beds, and more added ===');
({ ctx, page } = await open('hana'));
await toMin(page, 'Skills Training', 'Hospitality');
await page.click('.mmTabs [data-mmtab="mbook"]'); await page.waitForSelector('#mbBook');
ok('October shows the 12 beds from SR Hospitality, from the app', /12/.test(await txt(page, '[data-mbrow="2026-10"]')) && /From the app/.test(await txt(page, '[data-mbrow="2026-10"]')));
await page.click('[data-mbedit="2026-10"]'); await page.waitForSelector('#mbForm');
ok('the box says where the 12 came from and that what is typed is added', /SR Hospitality has 12 beds/.test(await txt(page, '#mbForm')) && /added/.test(await txt(page, '#mbForm')));
await page.fill('#mbIn_beds', '5'); await page.click('#mbSave'); await page.waitForTimeout(800);
ok('typed 5 more: October is 17 beds made', /17/.test(await txt(page, '[data-mbrow="2026-10"]')), await txt(page, '[data-mbrow="2026-10"]'));
await ctx.close();

console.log('=== Culinary and the Cafe ===');
({ ctx, page } = await open('kim'));
await toMin(page, 'Skills Training', 'Culinary');
ok('Culinary: Today, Kitchen Finance, By month', (await tabs(page)).slice(0, 3).join() === 'mmtoday,kfin,mbook', (await tabs(page)).join());
await ctx.close();
({ ctx, page } = await open('cora'));
await toMin(page, 'Community Service', 'Cafe');
ok('the Cafe: Today, Dashboard, By month', (await tabs(page)).slice(0, 3).join() === 'today,cafedash,mbook', (await tabs(page)).join());
await page.click('.mmTabs [data-mmtab="mbook"]'); await page.waitForSelector('#mbBook');
ok('… cups sold and events hosted', /Cups sold/.test(await txt(page, '#mbYear')) && /Events hosted/.test(await txt(page, '#mbYear')));
await ctx.close();

console.log('=== who may ===');
/* the Campus Director reads the book (tests/test-mbook.mjs): Technical isn't one of their My Ministry pages */
({ ctx, page } = await open('pong'));
await toMin(page, 'Skills Training', 'Technical');
ok('Poipet has no By month yet', !(await tabs(page)).includes('mbook'));
await ctx.close();

console.log('=== By quarter: GP Media and YDC (Dec 2026) ===');
({ ctx, page } = await open('mey', { notype: true }));
await toMin(page, 'Youth Education', 'GP Media');
await page.click('.mmTabs [data-mmtab="mmtools"]');
ok('GP Media has By quarter on Our tools, even with typing switched off', /By quarter/.test(await txt(page, '#mmTools')));
await page.click('#mmTools [data-mmtab="mbook"]'); await page.waitForSelector('#mbBook.mbQBook');
ok('this year\'s four quarters to enter (Q4 first), then the whole year', (await page.$$eval('[data-mbrow]', r => r.map(x => x.getAttribute('data-mbrow')).join())) === '2026-Q4,2026-Q3,2026-Q2,2026-Q1,2026');
await page.click('[data-mbedit="2026"]'); await page.waitForSelector('#mbForm');
ok('the whole year\'s boxes: Facebook and Instagram', !!(await page.$('#mbIn_fbViews')) && !!(await page.$('#mbIn_igReach')) && /highlights/i.test(await txt(page, '#mbForm')));
await page.fill('#mbIn_fbViews', '24134730'); await page.fill('#mbIn_igViews', '639736'); await page.fill('#mbIn_fbPosts', '138'); await page.fill('#mbIn_igPosts', '101');
await page.fill('#mbNoteIn', 'Top posts: 16 Mar, 31 Jan');
await page.click('#mbSave'); await page.waitForSelector('[data-mbrow="2026"].in');
ok('the year: views together (24.8M) and posts (239), worked out', /24\.8M/.test(await txt(page, '[data-mbtile="totViews"]')) && /239/.test(await txt(page, '[data-mbtile="totPosts"]')), await txt(page, '#mbYear'));
ok('… said to be one figure for the whole year', !!(await page.$('#mbWholeNote')) && /Top posts/.test(await txt(page, '[data-mbrow="2026"]')));
await ctx.close();
({ ctx, page } = await open('yan', { notype: true }));
await toMin(page, 'Youth Education', 'YDC');
ok('YDC has By quarter too', (await tabs(page)).includes('mbook'), (await tabs(page)).join());
await page.click('.mmTabs [data-mmtab="mbook"]'); await page.waitForSelector('#mbBook.mbQBook');
await page.click('[data-mbedit="2026-Q4"]'); await page.waitForSelector('#mbForm');
await page.fill('#mbIn_students', '26'); await page.fill('#mbIn_passed', '25'); await page.fill('#mbIn_failed', '1');
await page.click('#mbSave'); await page.waitForSelector('[data-mbrow="2026-Q4"].in');
ok('Q4: 26 students, 96% passed', /96%/.test(await txt(page, '[data-mbrow="2026-Q4"]')) && /96%/.test(await txt(page, '[data-mbtile="rate"]')) && /26/.test(await txt(page, '[data-mbtile="students"]')));
await ctx.close();
({ ctx, page } = await open('pov'));
await toMin(page, 'Youth Education', 'GP Media');
await page.click('.mmTabs [data-mmtab="mmtools"]');
ok('Poipet\'s GP Media has it too', !!(await page.$('#mmTools [data-mmtab="mbook"]')));
await page.click('#mmTools [data-mmtab="mbook"]'); await page.waitForSelector('#mbMonths .mbRow.auto');
ok('what our socials counted shows by itself, in the quarter and the year', /From the app/.test(await txt(page, '#mbMonths .mbRow.auto')) && /1,328,626/.test(await txt(page, '#mbMonths .mbRow.auto')) && /1\.3M/.test(await txt(page, '#mbYear [data-mbtile="fbViews"]')), await txt(page, '#mbMonths .mbRow.auto'));
await ctx.close();

console.log('=== Khmer, 320px ===');
({ ctx, page } = await open('tom', { km: true, small: true }));
await toMin(page, 'Skills Training', 'Technical');
await page.click('.mmTabs [data-mmtab="mbook"]'); await page.waitForSelector('#mbBook');
ok('in Khmer', /[ក-៿]/.test(await txt(page, '#mbBook')) && /តាមខែ/.test(await txt(page, '.mmTabs')));
ok('nothing wider than the phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
await ctx.close();

ok('no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
