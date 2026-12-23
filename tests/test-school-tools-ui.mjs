/* DBS, BCS, SMS and SOMD on GPDTS's page (teams/16-dts.js, S.dtsFor) against the real api.js: each school's own page in its own name, and
   going from one school to another never shows one in the other's place. Every name is made up. STT_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('school-tools-ui'), SHOTS = process.env.STT_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Skills Training', ministry: 'Technical', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id } }, o);
const LD = 'Leadership Development'; mem.staff = [mk({ id: 'bib', name: 'Bib Bee', dept: LD, ministry: 'DBS', leads: [LD + '|DBS'] }), mk({ id: 'dir', name: 'Di Rector', dept: 'Campus Leadership', ministry: LD }), mk({ id: 'ser', name: 'Ser Vant', dept: LD, ministry: 'SOMD', leads: [LD + '|SOMD'] })];
const NOW = new Date().toISOString(), cand = (o) => ({ campus: 'siemreap', type: 'student', stage: 'accepted', log: [{ at: NOW, by: 'x', kind: 'stage', text: 'accepted' }], archived: null, created: NOW, updated: NOW, portal: { submittedAt: NOW, form: { answers: { gender: 'Female' } } }, ...o });
mem.candidates = [cand({ id: 'c1', name: 'Dora Dibs', school: 'dbs', country: 'Cambodia' }), cand({ id: 'c2', name: 'Dan Dibs', school: 'dbs', country: 'Australia', stage: 'arrived', log: [{ at: NOW, kind: 'stage', text: 'arrived' }] }), cand({ id: 'c3', name: 'Tess Tee', school: 'dts', country: 'Cambodia' })];
{ const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), Y = Number(day(60).slice(0, 4)); mem['dtsDb:siemreap:dbs'] = { schools: [{ id: 's1', year: Y, name: 'January DBS', from: day(20), to: day(110) }], events: [], resp: [], resources: [], teams: [] }; mem['dtsDb:siemreap'] = { schools: [{ id: 't1', year: Y, name: 'January DTS', from: day(21), to: day(170) }], events: [], resp: [], resources: [], teams: [] };
  mem['dtsLect:siemreap:dbs'] = { lectures: [{ id: 'l1', schoolId: 's1', date: day(22), topic: 'Genesis', speaker: 'Sam Speaker' }, { id: 'l2', schoolId: 's1', date: day(29), topic: 'Exodus', speaker: '' }] }; }
const calls = [], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api')) { try { calls.push(JSON.parse(b).fn); } catch (e) {} const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const u = req.url.split('?')[0];
  const f = path.join(PUBLIC, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function open(user, o) {
  o = o || {}; const ctx = await br.newContext(o.wide ? { viewport: { width: 1180, height: 900 } } : Object.assign({}, devices['iPhone 13'], o.w ? { viewport: { width: o.w, height: 720 } } : {}));
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); localStorage.setItem('gp-ops-test', '1'); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html' + (o.q || '')); await page.waitForSelector('nav.bottom button', { state: 'attached' }); if (o.q === undefined) { await page.waitForTimeout(500); await page.evaluate(() => { S.view = 'ministry'; render(); }); }
  await page.waitForTimeout(700); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const tab = async (p, k) => { await p.click('.mmTabs [data-mmtab="' + k + '"]'); await p.waitForTimeout(250); };

const pane = (p) => txt(p, '.mmPane'), go = async (p, min) => { await p.evaluate((m) => { S.mmBrowseDept = 'Leadership Development'; S.mmBrowseMinistry = m; S.mmTab = ''; render(); }, min); await p.waitForTimeout(500); };
const p = await open('bib'); ok('DBS opens on its Dashboard, with its own tabs', /Dashboard Database Finances Our students/.test((await txt(p, '.mmTabs')).replace(/\s+/g, ' ')), await txt(p, '.mmTabs'));
let x = await pane(p); ok('where its students are; its name, never DTS', /Where everyone is/.test(x) && /DBS applications/.test(x) && !/DTS/.test(x), (x.match(/.{20}DTS.{20}/) || [])[0]); ok('nothing runs off the phone', (await over(p)) <= 0, await over(p)); await shot(p, 'dash');
await tab(p, 'dtsdb'); x = await pane(p); ok('its Database: the school, a speaker still needed, two students accepted', /January DBS/.test(x) && /1 need a speaker/.test(x) && /2 accepted/.test(x) && !/DTS/.test(x), (x.match(/.{20}DTS.{20}/) || [x.slice(0, 200)])[0]); await shot(p, 'db');
await p.click('[data-dtssec="speakers"]'); await p.waitForTimeout(200); ok('the speaker schedule', /Genesis[\s\S]*Exodus/.test(await pane(p))); await p.click('#dtsHome'); await p.click('[data-dtssec="students"]'); await p.waitForTimeout(200); ok('its students, not the DTS’s', /Dora Dibs/.test(await pane(p)) && !/Tess/.test(await pane(p)));
await p.click('#dtsHome'); await p.click('[data-dtssec="fees"]'); await p.waitForTimeout(200); ok('no price made up: it asks', !!(await p.$('#sttPrices')) && (await txt(p, '#dtsFeeTotal')) === '$0'); for (const [c, v] of [['A', 1800], ['B', 1200], ['C', 500]]) await p.fill('[data-sttprice="' + c + '"]', String(v)); await p.click('#sttPriceSave'); await p.waitForTimeout(400); ok('… and counts by itself: one from A, one from C', (await txt(p, '#dtsFeeTotal')) === '$2,300', await txt(p, '#dtsFeeTotal')); await shot(p, 'fees');
await tab(p, 'dtsfin'); x = await pane(p); ok('its money, in its name', /January DBS/.test(x) && !/DTS/.test(x), (x.match(/.{20}DTS.{20}/) || [])[0]); await shot(p, 'fin'); await p.click('[data-dtsfinsec="budget"]').catch(() => {}); await p.waitForTimeout(200); ok('no DTS budget offered as its own', !(await p.$('#dtsBudTemplate')));
ok('every call names the school', !calls.includes('dtsBoard') && calls.includes('schoolTool'), [...new Set(calls)].filter((c) => /dts|school/i.test(c)));
const q = await open('dir'); await go(q, 'GPDTS'); await tab(q, 'dtsdb'); ok('the director: GPDTS', /January DTS/.test(await pane(q))); await go(q, 'DBS'); await tab(q, 'dtsdb'); ok('… DBS', /January DBS/.test(await pane(q)) && !/January DTS/.test(await pane(q))); await go(q, 'GPDTS'); await tab(q, 'dtsdb'); ok('… and GPDTS again, still itself', /January DTS/.test(await pane(q)) && !/DBS/.test(await pane(q)));
await q.evaluate(() => { S.mmBrowseMinistry = 'BCS'; S.mmTab = 'dtsdb'; render(); S.mmBrowseMinistry = 'GPDTS'; render(); }); await q.waitForTimeout(600); ok('a quick change of mind: a late answer never lands on the wrong school', /January DTS/.test(await pane(q)) && !/BCS/.test(await pane(q)), (await pane(q)).slice(0, 120)); await go(q, 'BCS'); await tab(q, 'dtsdb'); ok('BCS has none yet: how to start, in its name', /BCS/.test(await pane(q)) && !/DTS/.test(await pane(q)), (await pane(q)).slice(0, 200)); await shot(q, 'bcs');
const s = await open('ser', { lang: 'km', theme: 'dark', w: 320 }); ok('SOMD: no applications to follow, in Khmer', !(await s.$('#dtsPipe')) && !!(await s.$('#sttNext')) && (await over(s)) <= 0, await over(s)); await shot(s, 'somd'); await tab(s, 'dtsdb'); await s.click('#dtsSchoolAdd'); await s.waitForTimeout(200); await s.click('#dtsSchoolSave'); await s.waitForTimeout(500); ok('… its school added; no Students or Lecture fees tile', !!(await s.$('[data-dtssec="speakers"]')) && !(await s.$('[data-dtssec="students"]')) && !(await s.$('[data-dtssec="fees"]')) && (await over(s)) <= 0); await shot(s, 'somd-db');
ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
