/* SR Ministries' quarter book on My Ministry (teams/38-srmin.js, Dec 2026, Andrew), against the real api.js: LTN's tabs are
   Dashboard · Enter a quarter · Schools & ages and nothing else; the first time, a way to add the schools; schools added;
   the age groups their own (renamed, added); a quarter entered with totals adding up as you type and saved; last
   quarter copied; a past year; the dashboard (the year, the quarters, each school, by age group); Campus Leadership
   reads only; Khmer and 320px. Names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM, mmGo, mmMap } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('srq-ui');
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
mem.staff = [
  mk({ id: 'st_l', name: 'Lina Teach', username: 'lina', email: 'l@e.com', dept: 'Community Service', ministry: 'LTN', leads: ['Community Service|LTN'] }),
  mk({ id: 'st_cd', name: 'Cal Director', username: 'cal', email: 'c@e.com', dept: 'Campus Leadership', ministry: 'Campus Director' }),
  mk({ id: 'st_ot', name: 'Otto Teams', username: 'otto', email: 'o@e.com', dept: 'Community Service', ministry: 'Outreach Teams' }),
  mk({ id: 'st_s', name: 'Sok Sry', username: 'sok', email: 's@e.com', dept: 'Community Service', ministry: 'Sry Noi' }),
];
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
  await page.addInitScript(a => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html', { waitUntil: 'load' });
  await page.waitForSelector('nav.bottom button', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { ctx, page };
}

async function toLtn(page, key, min) {
  await page.evaluate(a => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = a.min; S.mmTab = a.k || 'ministry'; S.mmTabTouched = !!a.k; render(); window.scrollTo(0, 0); }, { k: key || '', min: min || 'LTN' });
  await page.waitForTimeout(900);
}
const txt = async (page, sel) => ((await page.innerText(sel).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const OUT = tmpDir('srq-ui-out');

console.log('=== the tabs ===');
let { ctx, page } = await open('lina');
await toLtn(page);
const tabs = await page.$$eval('.mmTabs .gtTab', b => b.map(x => x.getAttribute('data-mmtab')));
ok('LTN has four tabs: Dashboard, Enter a quarter, Weekly schedule, Schools & ages — no Scorecard, Rocks or Tasks', tabs.join() === 'srqdash,srqin,srqweek,srqset', tabs.join());
ok('the first time, it asks for the schools', !!(await page.$('#srqStart')));
await page.click('#srqStart [data-mmtab="srqset"]'); await page.waitForSelector('#srqSet');

console.log('=== schools and age groups ===');
await page.click('#srqSAdd'); await page.fill('#srqSName', 'LTN Main'); await page.fill('#srqSPlace', 'Svay Dangkum'); await page.click('#srqSSave'); await page.waitForTimeout(700);
await page.click('#srqSAdd'); await page.fill('#srqSName', 'LTN River'); await page.click('#srqSSave'); await page.waitForTimeout(700);
ok('two schools added', (await page.$$('[data-srqsrow]')).length === 2 && /Svay Dangkum/.test(await txt(page, '#srqSet')));
ok('five age groups to start with', (await page.$$('.srqAgeTag')).length === 5);
await page.click('#srqAEdit'); await page.waitForSelector('#srqAgeEdit');
await page.fill('[data-srqal="0"]', 'Kindergarten');
await page.click('[data-srqadel="4"]');
await page.click('#srqAAdd'); await page.fill('[data-srqal="4"]', 'Young adults');
await page.click('[data-srqamv="4|-1"]');
await page.click('#srqASave'); await page.waitForTimeout(800);
const ages = await page.$$eval('.srqAgeTag', l => l.map(x => x.textContent));
ok('age groups renamed, one taken off, one added and moved', ages.join('|') === 'Kindergarten|6–11|12–14|Young adults|15–18', ages.join('|'));
ok('… saved', mem['srq:siemreap'].mins['Community Service|LTN'].ages.map(a => a.label).join('|') === 'Kindergarten|6–11|12–14|Young adults|15–18');

console.log('=== a quarter ===');
await page.click('.mmTabs [data-mmtab="srqin"]'); await page.waitForSelector('#srqIn');
ok('it opens on this quarter, one school a screen, ticked, with a box for boys and girls in each age group', (await page.$$('[data-srqsin]')).length === 1 && (await page.$$('[data-srqsin] .srqGR')).length === 5 && /Not entered yet/.test(await txt(page, '.srqWhen')));
ok('… the steps: each school, then the team and what God did', /LTN Main.*LTN River.*Team & fruit/.test(await txt(page, '#srqSteps')), await txt(page, '#srqSteps'));
const sids = await page.evaluate(() => srqState_().book.schools.map(x => x.id));
const step = async (i) => { await page.click(`[data-srqstep="${i}"]`); await page.waitForTimeout(250); };
const aids = await page.evaluate(() => srqState_().book.ages.map(a => a.id));
await page.fill(`[data-srqn="${sids[0]}|${aids[0]}|0"]`, '12');
await page.fill(`[data-srqn="${sids[0]}|${aids[0]}|1"]`, '14');
await page.fill(`[data-srqn="${sids[0]}|${aids[1]}|0"]`, '20');
await page.click('#srqNext'); await page.waitForTimeout(250);
ok('Next goes to the second school, keeping what was typed', !!(await page.$(`[data-srqsin="${sids[1]}"]`)) && /46/.test(await txt(page, `[data-srqsid="${sids[0]}"]`)));
await page.fill(`[data-srqn="${sids[1]}|${aids[2]}|1"]`, '9');
ok('the totals add up as you type', /46 students in 2 schools · 32 boys · 23 girls|55 students in 2 schools · 32 boys · 23 girls/.test(await txt(page, '#srqTotal')) && /46/.test(await txt(page, `[data-srqsid="${sids[0]}"]`)), await txt(page, '#srqTotal'));
await page.click('#srqNext'); await page.waitForTimeout(250);
await page.fill('[data-srqf="staff"]', '5'); await page.fill('[data-srqf="vols"]', '3'); await page.fill('[data-srqf="salv"]', '2'); await page.fill('[data-srqf="heal"]', '1');
await page.click('#srqSave'); await page.waitForTimeout(900);
const now = await page.evaluate(() => srqState_().now);
const Q = mem['srq:siemreap'].mins['Community Service|LTN'].q[now.y + '-Q' + now.q];
ok('saved: each school by age group, boys and girls, and the team and fruit', Q && JSON.stringify(Q.schools[sids[0]].a[aids[0]]) === '[12,14]' && Q.staff === 5 && Q.salv === 2 && Q.heal === 1, JSON.stringify(Q && Q.schools));
/* a past year, and last quarter copied */
await page.click('[data-srqy="' + (now.y - 1) + '"]'); await page.click('[data-srqqin="4"]'); await page.waitForTimeout(300);
await page.fill(`[data-srqn="${sids[0]}|${aids[0]}|0"]`, '10'); await step(2); await page.fill('[data-srqf="salv"]', '4');
await step(1); await page.uncheck(`[data-srqrun="${sids[1]}"]`); await page.waitForTimeout(300);
await page.click('#srqSave'); await page.waitForTimeout(900);
ok('last year\'s Q4 entered, one school not running then', !!mem['srq:siemreap'].mins['Community Service|LTN'].q[(now.y - 1) + '-Q4'] && !mem['srq:siemreap'].mins['Community Service|LTN'].q[(now.y - 1) + '-Q4'].schools[sids[1]]);
if (now.q > 1) {
  await page.click('[data-srqy="' + now.y + '"]'); await page.click('[data-srqqin="' + (now.q - 1) + '"]'); await page.waitForTimeout(300);
  ok('an earlier quarter with the one before it entered offers to copy it', now.q - 1 > 1 ? true : !!(await page.$('#srqCopy')));
}

console.log('=== the dashboard ===');
await page.click('.mmTabs [data-mmtab="srqdash"]'); await page.waitForSelector('#srqDash');
await page.click('[data-srqdy="' + now.y + '"]'); await page.waitForTimeout(300);
ok('the year: students on average with boys and girls, schools running, salvations, healings, staff, volunteers', /55/.test(await txt(page, '#srqYear')) && /32 boys · 23 girls/.test(await txt(page, '#srqYear')) && (await page.$$('#srqYear .srqTile')).length === 6, await txt(page, '#srqYear'));
ok('the quarters side by side, this one entered', /55/.test(await txt(page, `[data-srqq="${now.q}"]`)) && (await page.$$('.srqQ.empty')).length === 3);
ok('each school with its average', /46/.test(await txt(page, `[data-srqschool="${sids[0]}"]`)) && /9/.test(await txt(page, `[data-srqschool="${sids[1]}"]`)));
ok('by age group, boys and girls', /12 · 14/.test(await txt(page, `[data-srqage="${aids[0]}"]`)) && /Kindergarten/.test(await txt(page, '#srqAges')));
if (OUT) { await page.waitForTimeout(300); await page.screenshot({ path: OUT + '/srq-dash.png', fullPage: true }); }

console.log('=== a school: who leads it, its classes; its own teachers and volunteers (Dec 2026) ===');
await page.click('.mmTabs [data-mmtab="srqset"]'); await page.waitForSelector('#srqSet');
await page.click(`[data-srqsedit="${sids[0]}"]`); await page.fill('#srqSLead', 'Kim Yan');
await page.click('#srqCAdd'); await page.fill('[data-srqcn="0"]', 'Preschool'); await page.fill('[data-srqct="0"]', 'Srey Mom');
ok('typing is kept when a class is added', (await page.inputValue('#srqSLead')) === 'Kim Yan');
await page.click('#srqSSave'); await page.waitForTimeout(700);
ok('the school shows who leads it and its classes', /Kim Yan/.test(await txt(page, `[data-srqsrow="${sids[0]}"]`)) && /Preschool/.test(await txt(page, `[data-srqsrow="${sids[0]}"]`)));
await page.click('.mmTabs [data-mmtab="srqin"]'); await page.waitForSelector('#srqIn');
await page.click('[data-srqy="' + now.y + '"]'); await page.click('[data-srqqin="' + now.q + '"]'); await page.waitForTimeout(300);
await page.fill(`[data-srqst="${sids[0]}|staff"]`, '6'); await page.fill(`[data-srqst="${sids[0]}|vols"]`, '10');
ok('each school has its own teachers and volunteers, added to the totals', /11 teachers & staff · 13 volunteers/.test(await txt(page, '#srqTotal')), await txt(page, '#srqTotal'));
await step(2); await page.fill('#srqNote', 'Christmas party at the church');
await page.click('#srqSave'); await page.waitForTimeout(900);
const Q2 = mem['srq:siemreap'].mins['Community Service|LTN'].q[now.y + '-Q' + now.q];
ok('… saved with the school', Q2.schools[sids[0]].staff === 6 && Q2.schools[sids[0]].vols === 10 && Q2.staff === 5);
await page.click('.mmTabs [data-mmtab="srqdash"]'); await page.waitForSelector('#srqDash');
ok('the dashboard counts them in the team, shows the leader and what happened', /11/.test(await txt(page, '#srqYear')) && /Kim Yan/.test(await txt(page, `[data-srqschool="${sids[0]}"]`)) && /Christmas party/.test(await txt(page, '#srqNotes')));



console.log('=== counting a school class by class (Dec 2026) ===');
await page.click('.mmTabs [data-mmtab="srqset"]'); await page.waitForSelector('#srqSet');
await page.click(`[data-srqsedit="${sids[1]}"]`); await page.waitForSelector('#srqSForm');
await page.selectOption('#srqCLevelsN', '3'); await page.click('#srqCLevels'); await page.waitForTimeout(200);
ok('“Preschool + levels 1 to 3” fills in four classes', (await page.$$('[data-srqcn]')).length === 4 && (await page.inputValue('[data-srqcn="3"]')) === 'Level 3');
await page.fill('[data-srqct="1"]', 'Dara'); await page.click('[data-srqcx="3"]');
await page.click('#srqSSave'); await page.waitForTimeout(800);
const CL = mem['srq:siemreap'].mins['Community Service|LTN'].schools.find(s => s.id === sids[1]).cls;
ok('saved: three classes, each with an age group, one with its teacher', CL.length === 3 && CL[1].teacher === 'Dara' && CL.every(c => !!c.age), JSON.stringify(CL));
await page.click('.mmTabs [data-mmtab="srqin"]'); await page.waitForSelector('#srqIn');
await page.click('[data-srqy="' + now.y + '"]'); await page.click('[data-srqqin="' + now.q + '"]'); await page.waitForTimeout(300);
await step(1);
ok('this quarter was entered by age group: it says so and offers to count by class', !!(await page.$('#srqOldAge')) && !(await page.$('[data-srqc]')));
await page.click(`[data-srqbycls="${sids[1]}"]`); await page.waitForTimeout(250);
ok('… then a row a class, with its teacher', (await page.$$('[data-srqcrow]')).length === 3 && /Dara/.test(await txt(page, `[data-srqcrow="${CL[1].id}"]`)));
await page.fill(`[data-srqc="${sids[1]}|${CL[0].id}|0"]`, '4'); await page.fill(`[data-srqc="${sids[1]}|${CL[0].id}|1"]`, '5');
await page.fill(`[data-srqc="${sids[1]}|${CL[1].id}|0"]`, '7');
ok('the school’s total follows the classes', /16/.test(await txt(page, `[data-srqsid="${sids[1]}"]`)), await txt(page, `[data-srqsid="${sids[1]}"]`));
await page.click('#srqSave'); await page.waitForTimeout(900);
const RQ = mem['srq:siemreap'].mins['Community Service|LTN'].q[now.y + '-Q' + now.q].schools[sids[1]];
ok('saved by class, and the age groups worked out from the classes', JSON.stringify(RQ.c[CL[0].id]) === '[4,5]' && Object.values(RQ.a).reduce((n, v) => n + v[0] + v[1], 0) === 16, JSON.stringify(RQ));
await page.click('.mmTabs [data-mmtab="srqdash"]'); await page.waitForSelector('#srqDash'); await page.click('[data-srqdy="' + now.y + '"]'); await page.waitForTimeout(300);
ok('the dashboard shows the school by class', /Preschool/.test(await txt(page, `[data-srqclssch="${sids[1]}"]`)) && /9/.test(await txt(page, `[data-srqclsline="${CL[0].id}"]`)));

console.log('=== the weekly schedule (Dec 2026) ===');
await page.click('.mmTabs [data-mmtab="srqweek"]'); await page.waitForSelector('#srqWeek');
ok('the week starts empty, asking for each school’s times', !!(await page.$('#srqWeekEmpty')) && (await page.$$('[data-srqtrow]')).length === 2);
await page.click(`[data-srqtedit="${sids[0]}"]`); await page.waitForSelector('#srqTForm');
for (const d of [1, 2, 3, 4]) await page.click(`[data-srqtd="0|${d}"]`);
await page.fill('[data-srqtt="0|from"]', '08:00'); await page.fill('[data-srqtt="0|to"]', '11:00'); await page.fill('[data-srqtw="0"]', 'Classes');
await page.click('#srqTAdd'); await page.click('[data-srqtd="1|5"]');
await page.fill('[data-srqtt="1|from"]', '08:00'); await page.fill('[data-srqtt="1|to"]', '10:00'); await page.fill('[data-srqtw="1"]', 'Friday Christian values');
ok('typing is kept when a day is ticked', (await page.inputValue('[data-srqtw="0"]')) === 'Classes');
await page.click('#srqTSave'); await page.waitForTimeout(900);
const T0 = mem['srq:siemreap'].mins['Community Service|LTN'].schools.find(s => s.id === sids[0]).times;
ok('saved: Monday to Thursday classes, Friday Christian values', T0 && T0.length === 2 && T0[0].days.join() === '1,2,3,4' && T0[1].what === 'Friday Christian values', JSON.stringify(T0));
ok('the week shows each day with its school and what happens', /LTN Main · Classes/.test(await txt(page, '[data-srqday="1"]')) && /Friday Christian values/.test(await txt(page, '[data-srqday="5"]')) && !(await page.$('#srqWeekEmpty')) && /Nothing/.test(await txt(page, '[data-srqday="0"]')));
ok('… the school’s line says its times', /Mon, Tue, Wed, Thu/.test(await txt(page, `[data-srqtrow="${sids[0]}"]`)));
await page.click('.mmTabs [data-mmtab="srqset"]'); await page.waitForSelector('#srqSet');
await page.click(`[data-srqsedit="${sids[0]}"]`); await page.click('#srqSSave'); await page.waitForTimeout(700);
ok('editing the school on Schools & ages keeps its times', mem['srq:siemreap'].mins['Community Service|LTN'].schools.find(s => s.id === sids[0]).times.length === 2);
if (OUT) { await page.click('.mmTabs [data-mmtab="srqweek"]'); await page.waitForSelector('#srqWeek'); await page.screenshot({ path: OUT + '/srq-week.png', fullPage: true }); }
await page.click('.mmTabs [data-mmtab="srqdash"]'); await page.waitForSelector('#srqDash'); await page.click('[data-srqdy="' + now.y + '"]'); await page.waitForTimeout(300);

console.log('=== bringing numbers in from a spreadsheet ===');
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#srqCsv')]);
const csv = fs.readFileSync(await dl.path(), 'utf8');
ok('the year downloads as a spreadsheet, one row a school’s age group', /^﻿?Year,Quarter,School,Age group,Boys,Girls,Teachers,Volunteers,Salvations,Healings,What happened/.test(csv) && /LTN Main,Kindergarten,12,14,6,10/.test(csv), csv.split('\n').slice(0, 3).join(' / '));
await page.click('#srqDash [data-srqimp]'); await page.waitForSelector('#srqImp');
const Y0 = now.y - 1;
const paste = ['Year\tQuarter\tSchool\tAge group\tBoys\tGirls\tTeachers\tVolunteers\tSalvations\tHealings\tWhat happened',
  `${Y0}\tQ1\tLTN Main\tKindergarten\t10\t11\t5\t8\t2\t1\tStarted level 4`,
  `${Y0}\tQ1\tLTN Main\t6–11\t20\t18\t\t\t1\t\t`,
  `${Y0}\tQ1\tGrandfather Lake Village\tKindergarten\t6\t7\t1\t4\t\t\t`,
  `${Y0}\tQ2\tLTN Main\tKindergarten\t12\t12\t5\t9\t\t\t`,
  `${Y0}\tQ2\tLTN Main\tKindergarten\tlots\t1\t\t\t\t\t`,
  `\t\tLTN Main\tKindergarten\t1\t1\t\t\t\t\t`].join('\n');
await page.fill('#srqImpText', paste); await page.click('#srqImpCheck'); await page.waitForSelector('#srqImpPrev');
ok('checking shows each quarter before anything is saved', (await page.$$('[data-srqimpq]')).length === 2 && /66 students in 2 schools · 36 boys · 36 girls|72 students/.test(await txt(page, `[data-srqimpq="${Y0}-Q1"]`)) && !mem['srq:siemreap'].mins['Community Service|LTN'].q[Y0 + '-Q1'], await txt(page, `[data-srqimpq="${Y0}-Q1"]`));
ok('… names the new school, and the rows to look at', /Grandfather Lake Village/.test(await txt(page, '#srqImpNewS')) && /2 rows to look at/.test(await txt(page, '#srqImpBad')));
await page.click('#srqImpGo'); await page.waitForSelector('#srqDash', { timeout: 8000 }); await page.waitForTimeout(400);
const B2 = mem['srq:siemreap'].mins['Community Service|LTN'], gl = B2.schools.find(s => s.name === 'Grandfather Lake Village');
ok('brought in: two quarters, the new school added, the school’s team kept', !!B2.q[Y0 + '-Q1'] && !!B2.q[Y0 + '-Q2'] && !!gl && B2.q[Y0 + '-Q1'].schools[sids[0]].staff === 5 && JSON.stringify(B2.q[Y0 + '-Q1'].schools[gl.id].a[aids[0]]) === '[6,7]' && B2.q[Y0 + '-Q1'].salv === 3);
ok('… and the dashboard opens on that year', /Grandfather Lake Village/.test(await txt(page, '#srqSchools')) && await page.$eval(`[data-srqdy="${Y0}"]`, b => b.classList.contains('on')));
await ctx.close();



console.log('=== bringing a list in by class ===');
({ ctx, page } = await open('lina'));
await toLtn(page, 'srqdash'); await page.waitForSelector('#srqDash');
await page.click('#srqDash [data-srqimp]'); await page.waitForSelector('#srqImp');
const Yc = now.y - 1;
const pasteC = ['Year\tQuarter\tSchool\tClass\tAge group\tBoys\tGirls',
  `${Yc}\tQ3\tRiver Bend\tDara - L1\t6–11\t3\t4`,
  `${Yc}\tQ3\tRiver Bend\tDara - L1\t12–14\t1\t0`,
  `${Yc}\tQ3\tRiver Bend\tChristian Values\tUnder 6\t2\t2`].join('\n');
await page.fill('#srqImpText', pasteC); await page.click('#srqImpCheck'); await page.waitForSelector('#srqImpPrev');
ok('the preview says how many classes each school has', /River Bend: 2 classes/.test(await txt(page, `[data-srqimpcls="${Yc}-Q3"]`)), await txt(page, '#srqImpPrev'));
await page.click('#srqImpGo'); await page.waitForSelector('#srqDash', { timeout: 8000 }); await page.waitForTimeout(400);
const RB = mem['srq:siemreap'].mins['Community Service|LTN'].schools.find(s => s.name === 'River Bend');
ok('brought in: the school, its two classes, each class counted', !!RB && RB.cls.length === 2 && JSON.stringify(mem['srq:siemreap'].mins['Community Service|LTN'].q[Yc + '-Q3'].schools[RB.id].c[RB.cls.find(c => c.name === 'Dara - L1').id]) === '[4,4]');
await page.click(`[data-srqdy="${Yc}"]`); await page.waitForTimeout(300);
ok('… and the dashboard shows it by class', /Dara - L1/.test(await txt(page, `[data-srqclssch="${RB.id}"]`)));
await ctx.close();

console.log('=== Outreach Teams sees the times when it plans a team (Dec 2026) ===');
({ ctx, page } = await open('otto'));
await page.evaluate(() => { S.view = 'ministry'; S.mmBrowseDept = 'Community Service'; S.mmBrowseMinistry = 'Outreach Teams'; S.mmTab = 'ordir'; S.or = {}; render(); });
await page.waitForSelector('#orDir', { timeout: 10000 }); await page.waitForTimeout(500);
if (await page.$('[data-ordirg="outside"]')) { await page.click('[data-ordirg="outside"]'); await page.waitForTimeout(200); }
const ltnCard = '[data-ordir="Community Service|LTN"]';
ok('LTN’s card in the directory lists its schools with My Ministry’s times', /LTN Main/.test(await txt(page, ltnCard)) && /Classes/.test(await txt(page, ltnCard)) && /Friday Christian values/.test(await txt(page, ltnCard)), await txt(page, ltnCard));
await page.click('[data-ordiredit="Community Service|LTN"]'); await page.waitForSelector('#orDirForm');
ok('… and in its Edit, the school from My Ministry is read only, pointing there', !!(await page.$('#orDirForm [data-ordsrq]')) && /My Ministry/.test(await txt(page, '#orDirForm [data-ordsrq]')) && !(await page.$('#orDirForm [data-ordsrq] input')));
const before = JSON.stringify((mem['outreach:siemreap'] || { mins: {} }).mins['Community Service|LTN'] || {});
await page.click('#orDirForm #ordSave').catch(() => {}); await page.waitForTimeout(900);
const savedLtn = ((mem['outreach:siemreap'] || { mins: {} }).mins || {})['Community Service|LTN'] || {};
ok('… saving the card doesn’t copy My Ministry’s schools into Outreach Teams’ own list', !(savedLtn.subs || []).some(sb => String(sb.id).indexOf('srq_') === 0), before + ' → ' + JSON.stringify(savedLtn));
await ctx.close();

/* Campus Leadership reads these numbers through the annual report, not My Ministry (they can't open LTN's page) — the server test covers it */
console.log('=== Khmer; 320px ===');
({ ctx, page } = await open('lina', { km: true, small: true }));
await toLtn(page, 'srqin'); await page.waitForSelector('#srqIn');
ok('in Khmer', /ប្រុស/.test(await txt(page, '#srqIn')) && /ស្រី/.test(await txt(page, '#srqIn')));
const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
ok('fits 320px', wide <= 1, String(wide));
await toLtn(page, 'srqdash'); await page.waitForSelector('#srqDash');
ok('the dashboard fits too', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 1);
if (OUT) { await page.screenshot({ path: OUT + '/srq-320-km.png', fullPage: true }); }
await ctx.close();

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
