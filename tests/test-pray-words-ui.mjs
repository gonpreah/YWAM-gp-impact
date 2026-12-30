/* The intercession words board (teams/93-praywords.js, public/pray.html) against the real api.js: the team makes it on Intercession's
   Dashboard, a phone scans and writes, the big screen shows it live, the team hides one and closes writing. Every name is made up.
   PW_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { pinAll } from './clock.mjs';
await pinAll('2026-12-28T03:00:00Z');   // Monday, 10:00 in Cambodia
const { chromium, devices } = await import('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('praywords-ui'), SHOTS = process.env.PW_SHOTS || ''; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
delete process.env.ANTHROPIC_API_KEY;
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Youth Education', ministry: 'Intercession', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id) }, o);
mem.staff = [mk({ id: 'ina', name: 'Ina Prayer' }), mk({ id: 'ora', name: 'Ora Lead', leads: ['Youth Education|Intercession'] }), mk({ id: 'cal', name: 'Cal Fay', dept: 'Community Service', ministry: 'Cafe', leads: ['Community Service|Cafe'] })];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/api?icw=')) { const r = await api.default({ method: 'GET', url: 'http://x' + req.url, headers: new Map() }, {}); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  if (req.url.startsWith('/.netlify/functions/api')) { const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const f = path.join(PUBLIC, req.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
const call = async (fn, args) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).text());
async function open(user) {
  const ctx = await br.newContext(Object.assign({}, devices['iPhone 13']));
  await ctx.addInitScript((u) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', 'en'); localStorage.setItem('gp-notype-test', '1'); }, user);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button', { state: 'attached' }); await page.waitForTimeout(500); await page.evaluate(() => { S.view = 'ministry'; render(); }); await page.waitForTimeout(700); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.waitForTimeout(150); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

/* ---------- the team makes it ---------- */
let p = await open('ina');
await p.click('.mmTabs [data-mmtab="prhdash"]'); await p.waitForTimeout(300);
await p.waitForSelector('#icwForm', { timeout: 8000 });
ok('the Dashboard has the words board, with what it is for', /big screen/i.test(await txt(p, '#icwCard')) && /English and Khmer/.test(await txt(p, '#icwCard')));
await p.click('#icwMake'); await p.waitForTimeout(400); ok('no topic: nothing is made', !Object.keys(mem).some((k) => k.startsWith('icpWord:')));
await p.fill('#icwEn', 'What is the Lord saying over our campuses for 2027?'); await p.fill('#icwKm', 'តើព្រះអម្ចាស់មានបន្ទូលអ្វីលើមូលដ្ឋានរបស់យើងសម្រាប់ឆ្នាំ ២០២៧?');
await p.evaluate(() => render()); ok('typing keeps through a redraw', (await p.inputValue('#icwEn')).includes('2027'));
await p.click('#icwMake'); await p.waitForSelector('#icwBoard', { timeout: 6000 }); await p.waitForTimeout(1000);
const id = await p.getAttribute('#icwBoard', 'data-icwid'), b = mem['icpWord:' + id], tok = b.id + '.' + b.secret;
ok('made: the QR, the topic and how many words', !!(await p.$('#icwQr svg')) && /2027/.test(await txt(p, '#icwTopic')) && /0 words/.test(await txt(p, '#icwN')));
ok('… a link for the big screen and one for a phone', (await p.getAttribute('#icwBig', 'href')).endsWith('/pray.html?b=' + encodeURIComponent(tok) + '&tv=1') && (await p.getAttribute('#icwPhone', 'href')).endsWith('/pray.html?b=' + encodeURIComponent(tok)));
ok('the card doesn’t widen the phone', (await over(p)) <= 1);
await p.evaluate(() => document.getElementById('icwCard').scrollIntoView()); await shot(p, '1-dashboard');

/* ---------- the big screen and a phone ---------- */
const tvCtx = await br.newContext({ viewport: { width: 1600, height: 900 } }), tv = await tvCtx.newPage(); tv.on('pageerror', (e) => errs.push('tv: ' + e));
await tv.goto(BASE + '/pray.html?b=' + encodeURIComponent(tok) + '&tv=1'); await tv.waitForTimeout(1800);
ok('the big screen: the topic in Khmer and English, the QR, and how to join', /២០២៧/.test(await txt(tv, '.tvTopic')) && /2027/.test(await txt(tv, '.tvTopic')) && !!(await tv.$('.tvQr svg')) && /Scan and write/.test(await txt(tv, '.tvScan')));
ok('… nothing yet says scan and write', /Scan the QR code/.test(await txt(tv, '#feed')));
const phCtx = await br.newContext(devices['iPhone 13']), ph = await phCtx.newPage(); ph.on('pageerror', (e) => errs.push('phone: ' + e));
await ph.goto(BASE + '/pray.html?b=' + encodeURIComponent(tok)); await ph.waitForSelector('#txt');
ok('a phone: the topic, the question in Khmer and English', /២០២៧/.test(await txt(ph, '.topic')) && /What is the Lord saying to you/.test(await txt(ph, 'label[for="txt"]')) && /ព្រះអម្ចាស់/.test(await txt(ph, 'label[for="txt"]')));
await shot(ph, '2-phone');
await ph.fill('#txt', 'I saw a river flowing from Poipet to Siem Reap, and people drinking from it.'); await ph.fill('#nm', 'Sok');
await ph.click('#send'); await ph.waitForSelector('.thanks', { timeout: 6000 });
ok('sent: thank you, and their word is in the list, marked as theirs', /Thank you/.test(await txt(ph, '.thanks')) && /river flowing/.test(await txt(ph, '.word.mine')) && /Sok/.test(await txt(ph, '.word.mine')));
ok('the phone page fits the phone', (await over(ph)) <= 1);
await shot(ph, '3-phone-sent');
await tv.waitForTimeout(4600);
ok('the big screen shows it within seconds, lit up as new', /river flowing/.test(await txt(tv, '#feed')) && !!(await tv.$('.tvWord.new')) && /1 · /.test(await txt(tv, '.tvCount')));
await call('icpWordPlay', [tok, 'add', { text: 'ផ្លូវថ្មីសម្រាប់ក្មេងៗ' }]);
await call('icpWordPlay', [tok, 'add', { text: 'Isaiah 43:19 — See, I am doing a new thing!', name: 'Dara' }]);
await tv.waitForTimeout(4600); ok('… and the next ones, Khmer too', /ផ្លូវថ្មី/.test(await txt(tv, '#feed')) && (await tv.$$('.tvWord')).length === 3);
await shot(tv, '4-big-screen');

/* ---------- the team keeps it tidy ---------- */
await p.click('[data-icw="refresh"]'); await p.waitForTimeout(700);
ok('the team sees the words come in', /3 words/.test(await txt(p, '#icwN')));
await p.click('#icwWords summary'); await p.waitForTimeout(200);
const words = () => Object.keys(mem).filter((k) => k.indexOf('icpWord:' + id) === 0).reduce((all, k) => all.concat(mem[k].entries || []), []);   // the board's words are kept in parts
const river = words().find((e) => /river/.test(e.text)).id;
await p.click('[data-icw="hide|' + river + '|1"]'); await p.waitForTimeout(700);
ok('hidden from the screen, still in the team’s list', words().find((e) => e.id === river).hidden === true && /Hidden from the screen/.test(await txt(p, '#icwWords')));
await tv.waitForTimeout(4600); ok('… gone from the big screen', !/river flowing/.test(await txt(tv, '#feed')));
await p.click('#icwOpenBtn'); await p.waitForTimeout(700);
ok('writing closed: the card says so', mem['icpWord:' + id].open === false && /Writing is closed/.test(await txt(p, '#icwClosed')));
await ph.goto(BASE + '/pray.html?b=' + encodeURIComponent(tok)); await ph.waitForTimeout(1500); ok('… a phone that opens it now can’t write', !(await ph.$('#txt')) && /closed/i.test(await txt(ph, '.closed')));
/* ---------- what it all says together, and keeping it ---------- */
{
  const { fakeAnthropic } = await import('./voice-fixtures.mjs'); const G = fakeAnthropic(TMP); process.env.ANTHROPIC_API_KEY = 'test-key';
  await call('icpWords', ['ina', '1234', 'hide', { id, entryId: river, hidden: false }]);
  const two = (en, km) => ({ en, km });
  G.reply = () => ({ title: two('God is making something new', 'ព្រះកំពុងធ្វើអ្វីមួយថ្មី'), text: two('People saw a river, a new road and a new thing.', 'មនុស្សបានឃើញទន្លេ ផ្លូវថ្មី និងការថ្មី។'), themes: [{ name: two('A new thing', 'ការថ្មី'), say: two('Something new is starting.', 'អ្វីមួយថ្មីកំពុងចាប់ផ្ដើម។'), words: [2, 3] }, { name: two('One river', 'ទន្លេតែមួយ'), say: two('Both campuses drink from it.', 'មូលដ្ឋានទាំងពីរផឹកពីវា។'), words: [1] }] });
  await p.click('[data-icw="refresh"]'); await p.waitForSelector('#icwSumGo'); ok('the card offers to find the common theme', /common/i.test(await txt(p, '#icwSum')));
  await p.click('#icwSumGo'); await p.waitForSelector('.icwSumT'); await p.waitForTimeout(300);
  ok('the thread and the themes with how many words', /something new/.test(await txt(p, '#icwSum')) && /A new thing\s*2/.test(await txt(p, '.icwThemes')) && (await over(p)) <= 1);
  await p.evaluate(() => document.getElementById('icwSum').scrollIntoView()); await shot(p, '5-summary');
  ok('not on the big screen yet', !(await tv.$('.tvSumT')));
  await p.click('#icwSumShow'); await p.waitForSelector('#icwSumIsOn'); await tv.waitForSelector('.tvSumT', { timeout: 9000 });
  ok('shown: the big screen has the thread, and every word under its theme', /something new/.test(await txt(tv, '.tvSumT')) && (await tv.$$('.tvTheme')).length === 2 && (await tv.$$('.tvWord')).length === 3 && /river flowing/.test(await txt(tv, '#feed')));
  await shot(tv, '6-big-screen-summary');
  await call('icpWords', ['ina', '1234', 'save', { id, open: true }]); await call('icpWordPlay', [tok, 'add', { text: 'One more word' }]); await tv.waitForTimeout(4700);
  ok('a word after the summary still shows', /One more word/.test(await txt(tv, '#feed')) && /Just in/.test(await txt(tv, '#feed')));
  await p.click('[data-icw="refresh"]'); await p.waitForSelector('#icwSumNew'); ok('… and the card says one came in after', /1 word came in/.test(await txt(p, '#icwSumNew')));
  await p.click('#icwSumEdit'); await p.fill('#icwS_titleen', 'A new river'); await p.click('#icwSumSave'); await p.waitForTimeout(700); ok('the wording can be changed', /A new river/.test(await txt(p, '.icwSumT')));
  const plain = await p.evaluate(() => icwPlain_(S.icw.b)); ok('copied as text: the thread and every word', /A new river/.test(plain) && /river flowing/.test(plain) && /ផ្លូវថ្មី/.test(plain) && /One more word/.test(plain), plain);
  const dc = await phCtx.newPage(); dc.on('pageerror', (e) => errs.push('doc: ' + e)); await dc.goto(await p.getAttribute('#icwPdf', 'href')); await dc.waitForSelector('.docSum');
  ok('the page to print: the thread, the themes, every word', /A new river/.test(await txt(dc, '.docSum')) && (await dc.$$('.docW')).length === 4 && !!(await dc.$('#print')) && (await over(dc)) <= 1); await shot(dc, '7-document');
  await dc.goto(BASE + '/pray.html?b=' + encodeURIComponent(tok)); await dc.waitForSelector('#sumCard'); ok('a phone has it on top of the words', /A new river/.test(await txt(dc, '#sumCard')) && (await over(dc)) <= 1); await shot(dc, '8-phone-summary'); await dc.close();
  delete process.env.ANTHROPIC_API_KEY;
}
await p.click('#icwNew'); await p.waitForTimeout(300); ok('another board can be made for another week', !!(await p.$('#icwForm')));
await p.close(); await ph.close(); await tv.close();

/* ---------- someone outside the team ---------- */
p = await open('cal'); await p.evaluate(() => { S.mmBrowseDept = 'Youth Education'; S.mmBrowseMinistry = 'Intercession'; render(); }); await p.waitForTimeout(600);
ok('someone outside the team never sees the card', !(await p.$('#icwCard')));
await p.close();
ok('no page errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
