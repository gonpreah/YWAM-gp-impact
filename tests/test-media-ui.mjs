/* GP Media's page (teams/76-media.js) against the real api.js: Dashboard, Posts, Gear, and a story sent by another ministry.
   Every page, name and post is made up. MD_SHOTS=<folder> saves pictures. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const TMP = tmpDir('media-ui'), SHOTS = process.env.MD_SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', 'const mem={}; export function getStore(){ return { get:async k=>k in mem?JSON.parse(JSON.stringify(mem[k])):null, setJSON:async(k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); }, delete:async k=>{ delete mem[k]; } }; } export const __mem=mem;');
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const mem = (await import(TMP + '/node_modules/@netlify/blobs/index.js')).__mem, api = await import(TMP + '/api.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + p, 'utf8').digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id, dept: 'Youth Education', ministry: 'GP Media', username: o.id, pinSalt: o.id, pinHash: H('1234', o.id), google: { sub: 'g_' + o.id } }, o);
mem.staff = [mk({ id: 'vee', name: 'Vee Film', leads: ['Youth Education|GP Media'] }), mk({ id: 'pich', name: 'Pich Lens' }), mk({ id: 'tom', name: 'Tom Fixit', dept: 'Skills Training', ministry: 'Technical' })];
/* three made-up pages: a big one, a small one gone quiet, an Instagram */
const DAY = 864e5, iso = (n) => new Date(Date.now() + 7 * 36e5 - n * DAY).toISOString().slice(0, 10), at = (n, h) => iso(n) + 'T' + ('0' + (h - 7)).slice(-2) + ':00:00+0000';
const days = (v, back) => Object.fromEntries(Array.from({ length: 180 }, (_, i) => [iso(i + 1), i < back ? [0, 0, 0] : [Math.round(v * (1 + Math.sin(i / 2.3) / 2)), Math.round(v / 20), Math.round(v / 100) - (i % 9 === 0 ? 4 : 0)]]));
const KIND = ['reel', 'photo', 'reel', 'album'], post = (p, i, n, v) => ({ id: p + 'p' + i, t: at(n, i % 2 ? 19 : 12), text: ['A new word in Khmer', 'Come to Community Night', 'One minute with our cooks', 'Photos from Saturday'][i % 4] + ' ' + (i + 1), kind: KIND[i % 4], url: 'https://example.org/' + p + i, pic: '/pic/' + (i % 6) + '.svg', v: KIND[i % 4] === 'reel' ? v * 3 : v, l: 40 + i, c: 3, s: 5 });
const POSTS = (p, n0, step, n, v) => Array.from({ length: n }, (_, i) => post(p, i, n0 + i * step, v * (i === 2 ? 4 : 1)));
const DASH = { at: new Date().toISOString(), pages: [
  { id: '111000', kind: 'fb', name: 'Mango Base', n: 45210, days: days(4000, 0), posts: POSTS('a', 1, 3, 30, 5000), where: { all: 45000, KH: 38000, TH: 3000, US: 1200 } },
  { id: '222000', kind: 'fb', name: 'Lotus School', n: 2100, days: days(120, 0), posts: POSTS('b', 23, 9, 9, 300), where: { all: 2100, KH: 2000 } },
  { id: 'ig333000', kind: 'ig', name: 'mango.base', n: 1980, days: {}, posts: POSTS('c', 4, 6, 20, 0).map((p) => Object.assign(p, { v: null, l: p.kind === 'reel' ? 300 : 60 })), where: {} }] };
mem.beta = { open: { mediastory: { at: Date.now(), by: 'admin' } } };   // Tell GP Media a story is in beta (Dec 2026)
mem['mediaDash:siemreap'] = DASH; process.env.GP_META_TOKEN_SIEMREAP = 'made-up'; process.env.ANTHROPIC_API_KEY = 'made-up';
const calls = [], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (req, res) => {
  let b = ''; for await (const c of req) b += c;
  if (req.url.startsWith('/.netlify/functions/voice-background')) { const j = JSON.parse(b); calls.push('bg:' + j.kind); mem['voiceJob:' + j.id] = { staffId: 'vee', at: new Date().toISOString(), result: { ok: true, km: 'សួស្តី!', en: 'Hello there!', tags: ['#Cambodia'] } }; res.writeHead(202); res.end(); return; }
  if (req.url.startsWith('/.netlify/functions/api')) { try { calls.push(JSON.parse(b).fn); } catch (e) {} const r = await api.default({ method: 'POST', json: async () => JSON.parse(b || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const u = req.url.split('?')[0], pic = /^\/pic\/(\d)/.exec(u); if (pic) { const h = Number(pic[1]) * 55; res.writeHead(200, { 'Content-Type': 'image/svg+xml' }); res.end('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><rect width="400" height="500" fill="hsl(' + h + ',55%,62%)"/><circle cx="290" cy="150" r="60" fill="hsl(' + (h + 40) + ',85%,75%)"/><path d="M0 500 L150 260 L260 400 L320 320 L400 420 V500Z" fill="hsl(' + h + ',45%,34%)"/></svg>'); return; }
  const f = path.join(PUBLIC, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, r)); const BASE = 'http://127.0.0.1:' + srv.address().port;
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const br = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {}), errs = [];
async function open(user, o) {
  o = o || {}; const ctx = await br.newContext(o.wide ? { viewport: { width: 1180, height: 900 } } : Object.assign({}, devices['iPhone 13'], o.w ? { viewport: { width: o.w, height: 720 } } : {}));
  await ctx.addInitScript(([u, lang, th]) => { localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })); localStorage.setItem('gp-lang', lang); if (th) localStorage.setItem('gp-theme', th); }, [user, o.lang || 'en', o.theme || '']);
  const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e))); page.on('dialog', (d) => d.accept());
  await page.goto(BASE + '/teams.html' + (o.q || '')); await page.waitForSelector('nav.bottom button', { state: 'attached' }); if (o.q === undefined) { await page.waitForTimeout(500); await page.evaluate(() => { S.view = 'ministry'; render(); }); }
  await page.waitForTimeout(700); return page;
}
const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };
const txt = (p, s) => p.$eval(s, (e) => e.innerText).catch(() => ''), over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const tab = async (p, k) => { await p.click('.mmTabs [data-mmtab="' + k + '"]'); await p.waitForTimeout(250); };

/* ---- Dashboard ---- */
let v = await open('vee');
ok('GP Media opens on its Dashboard', !!(await v.$('#mdDash')) && /Dashboard/.test(await txt(v, '.mmTabs .on')), await txt(v, '.mmTabs'));
ok('its own tabs: Dashboard, Posts, Gear, Our tools, Our plan', (await txt(v, '.mmTabs')).replace(/\s+/g, ' ').trim() === 'Dashboard Posts Gear Our tools Our plan', await txt(v, '.mmTabs'));
ok('everyone who follows us, added up', /49,290/.test(await txt(v, '#mdHero')), await txt(v, '#mdHero'));
ok('four numbers, each against the days before', (await v.$$('#mdTrend [data-mdstat]')).length === 4 && /[▲▼＝]/.test(await txt(v, '[data-mdstat="views"]')));
ok('no tab breaks inside a word', await v.$$eval('.mmTabs .gtTab', (l) => l.every((b) => b.scrollWidth <= b.clientWidth + 1 && b.innerText.split(/\s+/).length * 22 + 26 >= b.clientHeight - 10)));
ok('28 columns for 28 days', (await v.$$('#mdChart .mdBar')).length === 28);
await v.click('[data-md="win|90"]'); ok('90 days: a column a week', (await v.$$('#mdChart .mdBar')).length === 12, (await v.$$('#mdChart .mdBar')).length);
await v.click('[data-mdstat="posts"]'); ok('a number tapped is the chart', (await v.$('[data-mdstat="posts"].on')) && /[Pp]osts/.test(await v.$eval('#mdChart [data-mdtip]', (e) => e.getAttribute('data-t'))));
await v.locator('#mdChart [data-mdtip="5"]').dispatchEvent('pointerdown'); ok('a column says its number', !(await v.$eval('#mdTip', (e) => e.hidden)));
await v.click('[data-md="win|28"]'); await v.click('[data-mdstat="views"]');
ok('the quiet page is said, with a way to plan a post', /Lotus School has been quiet for 23 days/.test(await txt(v, '#mdTips')) && !!(await v.$('[data-md="new|222000"]')), await txt(v, '#mdTips'));
ok('what kind does best, against our usual post', /Reels and videos do best/.test(await txt(v, '#mdTips')) && /Reels/.test(await txt(v, '#mdKinds')));
ok('where followers live', /Cambodia/.test(await txt(v, '#mdWhere')) && /84%|85%|86%/.test(await txt(v, '#mdWhere')), await txt(v, '#mdWhere'));
ok('best posts are pictures, the first one large', (await v.$$('#mdPosts .mdPost')).length === 5 && (await v.$$('#mdPosts .mdPost.big img')).length === 1);
ok('the Scorecard is one tap away, and says it fills itself in', /fill in your Scorecard by themselves/.test(await txt(v, '#mdScore')) && !!(await v.$('[data-md="score"]')));
await shot(v, 'dash');
await v.click('[data-md="page|ig333000"]'); ok('Instagram alone: likes and comments, no made-up views', /—/.test(await txt(v, '[data-mdstat="views"]')) && !/👁/.test(await txt(v, '#mdPosts')) && !!(await v.$('[data-mdstat="posts"].on')));
await shot(v, 'dash-ig'); await v.click('[data-md="page|all"]');
ok('nothing wider than the phone', (await over(v)) <= 0, await over(v));

/* ---- a post, planned, written and out ---- */
await v.click('#mdPosts .mdPost.big [data-md^="like|"]'); ok('make one like it: the sheet opens filled in', !!(await v.$('#mdSheet')) && (await v.inputValue('#mdF_title')).length > 5);
await v.click('#mdSheet [data-md="shut"]'); await tab(v, 'mediaplan');
ok('no story or idea yet: ideas to start from', (await v.$$('#mdIdeas [data-md^="start|"]')).length === 7);
await v.click('[data-md="goal"]'); await v.fill('[data-mdin="goalV"]', '5'); await v.click('[data-md="goalSave"]'); await v.waitForTimeout(300);
ok('its leader sets the goal of posts a week', / of 5 posts out/.test(await txt(v, '#mdGoal')), await txt(v, '#mdGoal'));
await v.click('#mdNew'); await v.fill('#mdF_title', 'A day in our kitchen'); await v.selectOption('#mdF_who', 'pich'); await v.fill('#mdF_date', iso(0)); await v.click('[data-md="set|stage|making"]'); await v.click('[data-md="pg|111000"]'); await v.fill('#mdF_note', 'Rice for sixty');
await v.evaluate(() => { S.mdPollMs = 50; }); await v.click('[data-md="ai"]'); await v.waitForTimeout(600);
ok('a caption in Khmer and English, my notes kept under it', /សួស្តី![\s\S]*Hello there![\s\S]*#Cambodia[\s\S]*Rice for sixty/.test(await v.inputValue('#mdF_note')) && calls.includes('bg:caption'));
await shot(v, 'sheet'); await v.click('[data-md="save"]'); await v.waitForTimeout(400);
ok('it is on its day, with who makes it', /A day in our kitchen[\s\S]*Pich[\s\S]*Making/.test(await txt(v, '[data-mdday="' + iso(0) + '"]')), await txt(v, '[data-mdday="' + iso(0) + '"]'));
await v.click('#mdShoot'); await v.fill('#mdF_title', 'Film the baptism'); await v.fill('#mdF_date', iso(-1)); await v.fill('#mdF_place', 'The river'); await v.selectOption('#mdF_crew', 'pich'); await v.waitForTimeout(100); await v.click('[data-md="save"]'); await v.waitForTimeout(400);
ok('a filming day has a place and a crew', /📍 The river · 👥 Vee, Pich/.test(await txt(v, '#mdPlan')), await txt(v, '#mdMine'));

/* ---- another ministry sends a story and asks for filming ---- */
const t = await open('tom'); await t.evaluate(() => mdStoryOpen_()); await t.fill('#mdS_title', 'A neighbour came to faith'); await t.click('[data-md="sSend"]'); await t.waitForTimeout(400);
ok('anyone on staff sends a story', mem['mediaPlan:siemreap'].items.some((x) => x.from && x.from.id === 'tom' && x.stage === 'idea') && !(await t.$('#mdStory')));
await t.evaluate(() => mdStoryOpen_()); await t.click('[data-md="sFilm|1"]'); await t.fill('#mdS_title', 'The new roof'); await t.fill('#mdS_date', iso(-2)); await t.fill('#mdS_place', 'Workshop'); await shot(t, 'story'); await t.click('[data-md="sSend"]'); await t.waitForTimeout(400);
const p = await open('pich', { q: '?view=media' });
ok('the phone alert opens Posts, with what was sent to us', !!(await p.$('#mdPlan')) && /The new roof/.test(await txt(p, '#mdStories')) && /from Tom, Technical/.test(await txt(p, '#mdStories')), await txt(p, '#mdStories'));
ok('what is mine comes first', /A day in our kitchen/.test(await txt(p, '#mdMine')) && !(await p.$('[data-md="goal"]')));
await shot(p, 'plan');
const roof = mem['mediaPlan:siemreap'].items.find((x) => x.title === 'The new roof');
await p.click('#mdStories [data-mditem="' + roof.id + '"]'); await p.click('[data-md="set|stage|making"]'); await p.click('[data-md="save"]'); await p.waitForTimeout(400);
ok('taken on: it moves to its day', !/The new roof/.test(await txt(p, '#mdStories')) && mem['mediaPlan:siemreap'].items.find((x) => x.id === roof.id).toldYes === true);
const kit0 = mem['mediaPlan:siemreap'].items.find((x) => x.title === 'A day in our kitchen');
await p.click('[data-mditem="' + kit0.id + '"]'); await p.click('[data-md="set|stage|posted"]'); await p.selectOption('#mdF_post', 'ap0'); await p.click('[data-md="save"]'); await p.waitForTimeout(400);
ok('out, joined to its post: its results show on the plan', /👁 15K/.test(await txt(p, '[data-mditem="' + kit0.id + '"]')), await txt(p, '[data-mditem="' + kit0.id + '"]'));

/* ---- gear & files ---- */
await tab(p, 'mediakit'); await p.click('[data-md="kNew|gear"]'); await p.fill('[data-mdkf="name"]', 'Camera A'); await p.fill('[data-mdkf="note"]', '35 mm lens'); await p.click('[data-md="kSave"]'); await p.waitForTimeout(300);
await p.click('[data-md^="gTake|"]'); await p.click('[data-md="gTakeGo"]'); await p.waitForTimeout(300); ok('who has the camera', /Pich Lens has it/.test(await txt(p, '#mdGear')), await txt(p, '#mdGear'));
await p.click('[data-md="kNew|links"]'); await p.fill('[data-mdkf="name"]', 'Photo folder'); await p.fill('[data-mdkf="url"]', 'javascript:alert(1)'); await p.click('[data-md="kSave"]'); await p.waitForTimeout(300); ok('only a real link is kept', !!(await p.$('#mdKf')));
await p.fill('[data-mdkf="url"]', 'drive.example.org/photos'); await p.click('[data-md="kSave"]'); await p.waitForTimeout(300); ok('a link everyone finds', (await p.$eval('#mdLinks .mdLinkRow a', (a) => a.href)) === 'https://drive.example.org/photos');
await p.click('[data-md="kNew|words"]'); await p.fill('[data-mdkf="name"]', 'Our hashtags'); await p.fill('[data-mdkf="text"]', '#MangoBase #Cambodia'); await p.click('[data-md="kSave"]'); await p.waitForTimeout(300); await shot(p, 'kit');
await tab(p, 'mediaplan'); await p.click('#mdNew'); await p.click('[data-md^="addWords|"]'); ok('saved words go into any caption', /#MangoBase/.test(await p.inputValue('#mdF_note'))); await p.click('#mdSheet [data-md="shut"]');
await tab(p, 'mediakit'); await p.click('[data-md^="gBack|"]'); await p.waitForTimeout(300); ok('and it is back on the shelf', /On the shelf/.test(await txt(p, '#mdGear')));

/* ---- the month, the days worth a post, the picture, the bell and the calendar ---- */
await tab(p, 'mediaplan'); await p.click('[data-md="look|month"]'); await p.click('[data-md="day|' + iso(-1) + '"]').catch(async () => { await p.click('[data-md="mo|1"]'); await p.click('[data-md="day|' + iso(-1) + '"]'); });
ok('a month at a glance, a day opened under it', /Film the baptism/.test(await txt(p, '#mdMonth .mdDay')) && (await p.$$('#mdMonth .mdCal button')).length >= 28 && !!(await p.$('.mdCal .mdDots .film')), await txt(p, '#mdMonth .mdDay')); await shot(p, 'month');
const sp = await p.evaluate(() => [mdSpecial_('2027-01-01', '2027-12-31').map((x) => x.date + ' ' + x.t).join('; '), mdEaster_(2027), mdEaster_(2030)]);
ok('days worth a post: Khmer New Year, Easter worked out', /2027-04-14 Khmer New Year/.test(sp[0]) && sp[1] === '2027-03-28' && sp[2] === '2030-04-21', sp);
await p.click('#mdDays [data-md^="spec|"]'); ok('one tap plans it on its day', (await p.inputValue('#mdF_title')).length > 3 && !!(await p.inputValue('#mdF_date'))); await p.click('#mdSheet [data-md="shut"]');
const bell = await p.evaluate(() => mdNotifItems_().map((x) => x.text).join(' | ')); ok('the bell: what I film tomorrow, and what waits for the team', /You are filming “Film the baptism” tomorrow · The river/.test(bell) && /1 waiting for GP Media/.test(bell), bell);
ok('and it is on my GP Calendar', await p.evaluate((d) => mdCalEvents_(d, d).some((e) => /Film the baptism/.test(e.title) && e.where === 'The river'), iso(-1)));
await tab(p, 'mediadash'); await p.click('[data-md="pic"]'); await p.waitForSelector('#mdPicSheet img', { timeout: 9000 }); ok('a picture to share, made on the phone', (await p.$eval('#mdPicSheet img', (i) => i.decode().then(() => i.naturalWidth + 'x' + i.naturalHeight))) === '1080x1350');
if (SHOTS) fs.writeFileSync(SHOTS + '/picture.png', Buffer.from(await p.evaluate(async () => { const b = new Uint8Array(await S.md.pic.blob.arrayBuffer()); let s = ''; b.forEach((x) => { s += String.fromCharCode(x); }); return btoa(s); }), 'base64')); await p.click('#mdPicSheet [data-md="picShut"]');
await t.goto(BASE + '/teams.html'); await t.waitForTimeout(700); ok('a ministry’s own staff hear nothing of the team’s list', await t.evaluate(() => !S.mediaMine));

/* ---- a teammate's change comes by itself; Facebook gone quiet is said ---- */
mem['mediaPlan:siemreap'].goal = 7; mem['mediaDash:siemreap'] = Object.assign({}, DASH, { at: new Date(Date.now() - 5 * DAY).toISOString() });
await p.evaluate(() => { S.md.at = Date.now() - 4 * 60000; render(); }); await p.waitForTimeout(500);
ok('what a teammate changed comes by itself', await p.evaluate(() => S.md.d.goal === 7)); ok('old numbers say they are old', /hasn’t answered since/.test(await txt(p, '#mdOld')));
mem['mediaDash:siemreap'] = DASH;

/* ---- Khmer, dark, 320px, a computer ---- */
const k = await open('vee', { lang: 'km', theme: 'dark', w: 320 });
ok('Khmer', /ផ្ទាំងគ្រប់គ្រង/.test(await txt(k, '.mmTabs')) && /អ្នកតាមដាន/.test(await txt(k, '#mdHero')));
for (const x of ['mediadash', 'mediaplan', 'mediakit']) { await tab(k, x); ok('320px, ' + x + ': nothing runs off', (await over(k)) <= 0, await over(k)); await shot(k, 'km-dark-' + x); }
const w = await open('vee', { wide: true }); await shot(w, 'wide'); ok('a computer: four posts across', (await w.$eval('.mdGal', (e) => getComputedStyle(e).gridTemplateColumns.split(' ').length)) === 4);
ok('no script errors', !errs.length, errs.slice(0, 3));
await br.close(); srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
