/* The life game (teams/54-lifegame.js; api.js lifeGame*): a person's own life plan beside the year's plan — the character
   worked out from the four tests, the games they level up, their vision, and each quarter's quest. Private to the person.
   Server rules first, then the page on a phone. All names are made up. */
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import { chromium, devices } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('lifegame');
const OUT = tmpDir('lifegame-out');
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




const browser = await chromium.launch({ executablePath: CHROMIUM });
const errors = [];
async function open(user, opts) {
  opts = opts || {};
  const ctx = await browser.newContext(opts.small ? { viewport: { width: 320, height: 700 }, deviceScaleFactor: 1, timezoneId: 'Asia/Phnom_Penh' } : { ...devices['iPhone 13'], deviceScaleFactor: 1, timezoneId: 'Asia/Phnom_Penh' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**fonts.g**', r => r.abort());
  await page.addInitScript(a => { if (a.u) localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: user, km: !!opts.km });
  await page.goto(BASE + '/teams.html' + (opts.q || ''), { waitUntil: 'load' });
  if (user) await page.waitForSelector('nav.bottom button', { timeout: 15000 }); else await page.waitForSelector('#loginBtn', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const main = (page) => page.$eval('#main', e => e.innerText);
const fits = async (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const call = async (fn, args) => (await (await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {})).json());
const SHOTS = process.env.LG_SHOTS || '';
const shot = async (page, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: SHOTS + '/' + n + '.png', fullPage: true }); } };

/* ---------- 1. the server ---------- */
{
  let r = await call('lifeGameGet', ['kanha', '1234']);
  ok('nothing yet → game null', r.ok && r.game === null);
  r = await call('lifeGameSave', ['kanha', '1234', { sex: 'f', games: ['founder', 'nope', 'media', 'c:  Tour | guide  ', 'teacher', 'founder'], outside: 'An entrepreneur', v10: 'x'.repeat(2000), evil: 1,
    q: { '1': { game: 'media', why: 'Because', book: 'good-to-great' }, '2': { game: 'teacher', why: 'not one of mine' }, '9': { game: 'media' }, '3': { book: '../../x' } } }]);
  ok('saved: three games at most, unknown ones dropped, a custom one tidied', r.ok && JSON.stringify(r.game.games) === JSON.stringify(['founder', 'media', 'c:Tour guide']), JSON.stringify(r.game && r.game.games));
  ok('text is cut to its limit; nothing extra kept', r.game.v10.length === 900 && r.game.evil === undefined);
  ok('a quarter keeps only a game I picked, a real book id, quarters 1–4', r.game.q['1'].game === 'media' && r.game.q['1'].book === 'good-to-great' && r.game.q['2'].game === '' && r.game.q['2'].why && !r.game.q['9'] && !r.game.q['3']);
  r = await call('lifeGameGet', ['kanha', '1234']);
  ok('read back by its owner', r.ok && r.game.outside === 'An entrepreneur' && r.game.sex === 'f');
  r = await call('lifeGameGet', ['dara', '1234']);
  ok('nobody else is sent it', r.ok && r.game === null);
  r = await call('jobPlansAll', ['vuthy', '1234', 'siemreap']);
  ok('campus leadership reads the campus’s life games', r.ok && r.games && r.games.st2 && r.games.st2.outside === 'An entrepreneur' && !r.games.st3);
  r = await call('jobPlansAll', ['dara', '1234', 'siemreap']);
  ok('someone who is not leadership cannot', r.ok === false);
  r = await call('jobPlansAll', ['bopha', '1234', 'siemreap']);
  ok('another campus’s leadership sees none of them', r.ok && !(r.games && r.games.st2));
  ok('an applicant is refused', (await call('lifeGameGet', ['appl', '1234'])).ok === false && (await call('lifeGameSave', ['appl', '1234', { games: ['founder'] }])).ok === false);
  r = await call('lifeGameSave', ['kanha', '1234', { sex: 'f', games: ['founder'], look: { hair: 'puffs', eyes: 'wink', mouth: 'nope', skin: 3, hairCol: 99, extra: 'glasses', evil: 1 } }]);
  r = await call('lifeGameGet', ['kanha', '1234']);
  ok('the look keeps only real choices', JSON.stringify(r.game.look) === JSON.stringify({ hair: 'puffs', eyes: 'wink', extra: 'glasses', skin: 3 }), JSON.stringify(r.game.look));
  { const pg = fs.readFileSync(path.join(REPO, 'public/teams/54-lifegame.js'), 'utf8'), ap = fs.readFileSync(path.join(REPO, 'netlify/functions/api.js'), 'utf8');
    const grab = (src, re) => JSON.stringify(Function('return ' + src.match(re)[1])());
    ok('the page and the server list the same look choices', grab(pg, /var LG_LOOK_OPTS = (\{[\s\S]*?\n\});/) === grab(ap, /const LG_LOOK_OPTS = (\{[\s\S]*?\n\});/)); }
  ok('a wrong PIN is refused', (await call('lifeGameSave', ['kanha', '9999', { games: [] }])).ok === false);
  const boot = JSON.stringify(await call('getMyBoot', ['dara', '1234']));
  ok('not in anyone else’s boot or the roster', boot.indexOf('An entrepreneur') === -1 && boot.indexOf('Tour guide') === -1);
  ok('the page’s games are the server’s games', (() => { const src = fs.readFileSync(PUBLIC + '/teams/54-lifegame.js', 'utf8'), api2 = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
    const page = [...src.slice(src.indexOf('var LG_GAMES'), src.indexOf('function lgGame_')).matchAll(/^\s*\['([a-z]+)'/gm)].map(m => m[1]);
    const srvIds = [...api2.slice(api2.indexOf('const LG_GAMES'), api2.indexOf('const LG_MAX')).matchAll(/'([a-z]+)'/g)].map(m => m[1]);
    return page.length === 18 && JSON.stringify(page) === JSON.stringify(srvIds); })());
  delete mem.lifeGame;
}

/* ---------- 2. the page ---------- */
{
  const { ctx, page } = await open('kanha', { q: '?view=jobs&tab=game' });
  await page.waitForSelector('#lgStart', { timeout: 10000 });
  ok('Jobs & your plan has the 🎮 tab, opening on the title screen', !!(await page.$('[data-jptab="game"].on')) && /GAME OF LIFE/.test(await main(page)));
  await shot(page, '0-start');
  await page.click('#lgStart'); await page.waitForSelector('#lgChar');
  const cls = await page.$eval('#lgChar', e => e.getAttribute('data-lgclass'));
  ok('the character comes from the four tests (an apostolic dreamer who rallies → The Pioneer)', cls === 'pioneer', cls);
  ok('six stat bars, special moves and weak spots', (await page.$$('#lgStats [data-lgstat]')).length === 6 && /SPECIAL MOVES/.test(await main(page)) && /WEAK SPOTS/.test(await main(page)));
  ok('all four tests counted', /4 of 4 tests/.test(await page.$eval('#lgTestsN', e => e.innerText)));
  ok('the gear comes from the tests: a helmet, a weapon, boots and a shield', (await page.$$('#lgGear [data-lggear]:not(.locked)')).length === 4 && (await page.$eval('[data-lggear="weapon"]', e => e.getAttribute('data-lggearkey'))) === 'a');
  ok('the character has a story, and the armory marks my four pieces', (await page.$eval('#lgStory p', e => e.textContent.length)) > 60 && (await page.$$('#lgArmory .lgArmItem')).length === 19 && (await page.$$('#lgArmory .lgArmItem.mine')).length === 4);
  await shot(page, '1-character');
  await page.click('#lgCustomOpen'); await page.waitForSelector('#lgCustom');
  ok('Make it yours opens the hair choices', (await page.$$('#lgCustom [data-lglk^="hair|"]')).length === 12);
  await page.click('[data-lglk="hair|puffs"]'); await page.waitForTimeout(150);
  await page.click('[data-lgcpart="colour"]'); await page.click('[data-lglk="hairCol|7"]'); await page.click('[data-lglk="skin|4"]');
  await page.click('[data-lgcpart="face"]'); await page.click('[data-lglk="eyes|wink"]'); await page.click('[data-lglk="mouth|laugh"]');
  await page.click('[data-lgcpart="extra"]'); await page.click('[data-lglk="extra|roundGlasses"]'); await page.waitForTimeout(150);
  ok('the hero wears the choices', (await page.$eval('#lgChar .lgChar', e => e.getAttribute('data-lglook'))) === 'puffs-4-7-wink-arched-laugh-roundGlasses' || /^puffs-4-7-wink-[a-z]+-laugh-roundGlasses$/.test(await page.$eval('#lgChar .lgChar', e => e.getAttribute('data-lglook'))));
  await shot(page, '1a-custom');
  await page.waitForTimeout(1300);
  { const g = (await call('lifeGameGet', ['kanha', '1234'])).game; ok('… and they are saved', g.look && g.look.hair === 'puffs' && g.look.hairCol === 7 && g.look.extra === 'roundGlasses', JSON.stringify(g.look)); }
  await page.click('#lgCustomDone'); await page.waitForTimeout(100);
  ok('a squad role and five skills: a passive, three skills and an ultimate', (await page.$eval('#lgRole', e => e.getAttribute('data-lgrole'))) === 'vanguard' && (await page.$$('#lgSkills [data-lgskill]')).length === 5 && !!(await page.$('#lgSkills .lgSkill.ult')));
  await page.click('[data-lgskillslot="ult"]'); await page.waitForSelector('#lgSkillInfo');
  ok('a tap on a skill reads it (the ultimate is the class’s own)', /New Ground/.test(await page.$eval('#lgSkillInfo', e => e.innerText)));
  ok('each hero has its own look (hair, skin), not ten copies', new Set(await page.$$eval('#lgRoster .lgChar', a => a.map(e => e.getAttribute('data-lglook')))).size === 10);
  ok('every hero has its own face too', new Set(await page.$$eval('#lgRoster .lgChar', a => a.map(e => e.getAttribute('data-lglook').split('-').slice(3).join('-')))).size === 10);
  ok('the roster has all ten heroes, mine marked', (await page.$$('#lgRoster [data-lghero]')).length === 10 && (await page.$eval('#lgRoster .lgHeroTile.mine', e => e.getAttribute('data-lghero'))) === 'pioneer');
  await page.click('[data-lghero="shepherd"]'); await page.waitForSelector('#lgPeek');
  ok('another hero can be looked at, with their role and story', (await page.$eval('#lgPeek', e => e.getAttribute('data-lgpeek'))) === 'shepherd' && (await page.$eval('#lgPeek #lgRole', e => e.getAttribute('data-lgrole'))) === 'support' && !(await page.$('#lgChar')));
  await shot(page, '1b-peek');
  await page.click('#lgPeekBack'); await page.waitForSelector('#lgChar');
  ok('… and back to my own', (await page.$eval('#lgChar', e => e.getAttribute('data-lgclass'))) === 'pioneer');
  await page.click('[data-lgsex="m"]'); await page.waitForTimeout(150);
  ok('male / female changes the picture', (await page.$eval('#lgChar .lgChar', e => e.getAttribute('data-lgsexpic'))) === 'm');
  await page.click('#lgNext'); await page.waitForSelector('#lgMap');
  ok('the map: six life stages, the one for a 25-year-old marked', (await page.$$('[data-lgstage]')).length === 6 && !!(await page.$('[data-lgstage="1"].here')));
  await shot(page, '2-map');
  await page.click('#lgNext'); await page.waitForSelector('#lgGames');
  ok('games that fit the character come first', await page.$eval('#lgGames .lgGame', e => !!e.querySelector('em')));
  await page.click('[data-lggame="founder"]'); await page.click('[data-lggame="media"]'); await page.click('[data-lggame="teacher"]'); await page.waitForTimeout(150);
  await page.click('[data-lggame="tech"]'); await page.waitForTimeout(200);
  ok('three games at most', (await page.$$('#lgGames .lgGame.on')).length === 3 && /3 of 3/.test(await page.$eval('#lgPicked', e => e.innerText)));
  ok('a picked game says where to level it up at the base', /Level it up here: .*GP Media/.test(await page.$eval('[data-lggame="media"]', e => e.innerText)));
  await page.fill('#lgIn_outside', 'An entrepreneur who builds media companies');
  await shot(page, '3-games');
  await page.click('#lgNext'); await page.waitForSelector('#lgIn_legacy');
  await page.fill('#lgIn_legacy', 'She started things that outlived her'); await page.fill('#lgIn_v10', 'Running a media school in three nations');
  await page.fill('#lgIn_v5', 'Leading GP Media'); await page.fill('#lgIn_v1', 'Finished two courses');
  await shot(page, '4-vision');
  await page.click('#lgNext'); await page.waitForSelector('[data-lgq="1"]');
  ok('each quarter offers the away choices, our other campus included', (await page.$$('[data-lgawayq="2"] [data-lgaway]')).length === 5 && !!(await page.$('[data-lgaway="2|x:campus"]')));
  await page.click('[data-lgaway="2|x:student"]'); await page.waitForSelector('#lgAN_2');
  ok('picking one asks why', /Which school, and why/.test(await page.$eval('[data-lgawayq="2"]', e => e.innerText)));
  await page.fill('#lgAN_2', 'A DTS at YWAM Kona — to grow in teaching'); await page.waitForTimeout(1400);
  { const jp = await call('jobPlanGet', ['kanha', '1234', '']); const q2 = jp.plan && jp.plan.q && jp.plan.q['2'];
    ok('… and it is in the year’s plan with the why', !!q2 && q2.a === 'x:student' && /YWAM Kona/.test(q2.note), JSON.stringify(q2)); }
  await page.evaluate(() => { S.jp.draft.q['3'].a = 'Community Service|Cafe'; render(); });
  await page.click('[data-lgaway="3|x:campus"]'); await page.waitForTimeout(150);
  ok('an away choice keeps the job picked, as the second choice', await page.evaluate(() => S.jp.draft.q['3'].a === 'x:campus' && S.jp.draft.q['3'].b === 'Community Service|Cafe'));
  await page.click('[data-lgaway="3|x:campus"]'); await page.waitForTimeout(150);
  ok('… and taking it off puts the job back', await page.evaluate(() => S.jp.draft.q['3'].a === 'Community Service|Cafe' && !S.jp.draft.q['3'].b));
  await page.selectOption('#lgQG_1', 'media'); await page.waitForSelector('#lgQB_1', { timeout: 10000 });
  await page.fill('#lgQW_1', 'To learn to tell stories well');
  const book = await page.$eval('#lgQB_1', e => e.options[1].value); await page.selectOption('#lgQB_1', book);
  ok('a quarter: its game, why, and a book from the Library on that subject', (await page.$$eval('#lgQB_1 option', o => o.length)) > 2);
  await shot(page, '5-year');
  await page.click('#lgNext'); await page.waitForSelector('#lgPlayer');
  const card = await page.$eval('#lgPlayer', e => e.innerText);
  ok('the player card: name, class, games, outside YWAM, 10 years, the quarter', /Kanha Lim/.test(card) && /The Pioneer/.test(card) && /Entrepreneur/.test(card) && /builds media companies/.test(card) && /three nations/.test(card) && /Media & storytelling/.test(card) && /tell stories/.test(card));
  await shot(page, '6-card');
  ok('fits the phone', (await fits(page)) <= 1);
  await page.waitForTimeout(1300);
  const saved = mem.lifeGame && mem.lifeGame.people && mem.lifeGame.people.st2;
  ok('saved as she went', !!saved && saved.games.length === 3 && saved.v10 === 'Running a media school in three nations' && saved.q['1'].game === 'media' && saved.q['1'].book === book && saved.sex === 'm', JSON.stringify(saved || null).slice(0, 200));
  await page.click('#lgToPlan'); await page.waitForSelector('#jpIntro', { timeout: 8000 });
  ok('"hand in my plan" goes to My plan, which points back to the game', !!(await page.$('#lgBanner')));
  await ctx.close();
}
/* someone with no tests, in Khmer, on a small phone */
{
  const { ctx, page } = await open('dara', { q: '?view=jobs&tab=game', km: true, small: true });
  await page.waitForSelector('#lgStart', { timeout: 10000 });
  ok('in Khmer', /ហ្គេមនៃជីវិត/.test(await main(page)));
  await page.click('#lgStart'); await page.waitForSelector('#lgNoChar');
  ok('no tests yet → the character is locked, with the way to the tests', !!(await page.$('#lgGoTests')));
  await page.click('[data-lgstep="3"]'); await page.waitForSelector('#lgGames');
  ok('fits a 320px phone in Khmer', (await fits(page)) <= 1);
  await page.click('#lgGoTests').catch(() => {});
  await ctx.close();
}

/* campus leadership reads it in Everyone's plans */
{
  const { ctx, page } = await open('vuthy', { q: '?view=jobs&tab=all' });
  await page.waitForSelector('#lgAll', { timeout: 10000 });
  await page.$eval('#lgAll', d => { d.open = true; d.querySelectorAll('details').forEach(x => x.open = true); });
  const txt = await page.$eval('#lgAll', e => e.innerText);
  ok('leadership sees each person’s life game in Everyone’s plans', /Kanha Lim/.test(txt) && /Running a media school in three nations/.test(txt), txt.slice(0, 200));
  ok('the leader’s list fits the phone', (await fits(page)) <= 1);
  await ctx.close();
}

ok('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
