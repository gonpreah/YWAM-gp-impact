/* GP Media: our socials count themselves (Nov 2026, Uriah: "can you connect to our socials"), against the real api.js and a
   stand-in Facebook Graph API and YouTube Data API on a local port — no test calls Meta or Google. Who may read, save and
   bring the numbers in; that nothing is called without a key; the counts written as tool:socials rows, never over a typed
   number; the channel cleaned; the tokens never sent to the page; the boot's socialAuto; the morning run. */
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-23T10:00:00+07:00');
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';

const TMP = tmpDir('socials');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
export function getStore(){ return {
  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,
  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of ['api.js', 'team-seed.js', 'portal-forms-default.js', 'legal-docs-default.js', 'legal-pdf.js', 'library-audio-lib.js'])
  fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);

/* the stand-in: Graph /me for a page token, YouTube /channels by handle or id */
const seen = [];
let fbFollowers = 1520, ig = { username: 'ywamgp_sr', followers_count: 3400 }, ytSubs = '812';
const PAGES = { 'PAGE-TOKEN-SR': { id: '111', views: 100, inter: 10, posts: ['2026-12-31T16:59:00+0000', '2026-12-31T17:01:00+0000', '2026-08-02T03:00:00+0000'] },
  'PAGE-YDC': { id: '301', name: 'YDC Poipet', n: 1000, views: 5, inter: 2, posts: ['2026-11-02T03:00:00+0000'] }, 'PAGE-UOFN': { id: '302', name: 'UofN Poipet', n: 200, views: 3, inter: 1, posts: ['2026-11-03T03:00:00+0000'] } };
let igInsights = false, insightsDown = false;
/* one figure a day, `until` left out — as Facebook answers */
function graph(res, u, m, P) {
  const q = u.searchParams, err = (t) => { res.statusCode = 400; res.end(JSON.stringify({ error: { message: t } })); }, days = (Date.parse(q.get('until')) - Date.parse(q.get('since'))) / 864e5;
  if (m[2] === 'insights' && m[1] === '222') return igInsights ? (days > 30 ? err('30 days at most') : res.end(JSON.stringify({ data: [{ name: 'views', total_value: { value: days * 7 } }, { name: 'total_interactions', total_value: { value: days } }] }))) : err('Application does not have permission for this action');
  if (m[2] === 'insights') return insightsDown && P.id === '302' ? err('Please retry') : res.end(JSON.stringify({ data: [['page_media_view', P.views], ['page_post_engagements', P.inter]].map(([name, v]) => ({ name, values: Array.from({ length: days }, () => ({ value: v })) })) }));
  if (m[2] === 'media') return res.end(JSON.stringify({ data: [{ timestamp: '2026-11-04T03:00:00+0000' }, { timestamp: '2026-08-04T03:00:00+0000' }] }));
  const l = P.posts.filter((t) => Date.parse(t) >= q.get('since') * 1000 && Date.parse(t) < q.get('until') * 1000).map((t) => ({ created_time: t })), at = Number(q.get('after') || 0);
  res.end(JSON.stringify({ data: l.slice(at, at + 1), paging: { cursors: { after: String(at + 1) }, ...(at + 1 < l.length ? { next: 'x' } : {}) } }));
}
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); seen.push(u.pathname + '?' + u.searchParams.toString());
  res.setHeader('content-type', 'application/json');
  const key = String(req.headers.authorization || '').replace('Bearer ', ''), m = u.pathname.match(/^\/graph\/(\w+)\/(insights|published_posts|media)$/), P = PAGES[key];
  if (m && P) return graph(res, u, m, P);
  if (u.pathname === '/graph/me') {
    if (!PAGES[key]) { res.statusCode = 400; return res.end(JSON.stringify({ error: { message: 'Invalid OAuth access token.' } })); }
    if (P.id !== '111') return res.end(JSON.stringify({ id: P.id, name: P.name, followers_count: P.n }));
    return res.end(JSON.stringify({ id: '111', name: 'YWAM GP Siem Reap', followers_count: fbFollowers, ...(ig ? { instagram_business_account: { id: '222', ...ig } } : {}) }));
  }
  if (u.pathname === '/yt/channels') {
    if (u.searchParams.get('key') !== 'YT-KEY') { res.statusCode = 400; return res.end(JSON.stringify({ error: { message: 'API key not valid.' } })); }
    const h = u.searchParams.get('forHandle'), id = u.searchParams.get('id');
    if (h === '@ywamgp' || id === 'UC1234567890abcdefghijkl') return res.end(JSON.stringify({ items: [{ snippet: { title: 'YWAM GP' }, statistics: { subscriberCount: ytSubs, hiddenSubscriberCount: false } }] }));
    return res.end(JSON.stringify({ items: [] }));
  }
  res.statusCode = 404; res.end('{}');
});
await new Promise((r) => srv.listen(0, r));
const BASE = 'http://127.0.0.1:' + srv.address().port;
process.env.GP_SOCIAL_GRAPH_BASE = BASE + '/graph';
process.env.GP_SOCIAL_YT_BASE = BASE + '/yt';
process.env.GP_LEADER_CODE = 'leadercode';
process.env.GP_ADMIN_CODE = 'admincode';

const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ active: true, campus: 'siemreap', ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
mem.staff = [
  withPin({ id: 'st_lead', name: 'Lina Lens', username: 'lina', dept: 'Youth Education', ministry: 'GP Media', leads: ['Youth Education|GP Media'] }),
  withPin({ id: 'st_mem', name: 'Mo Clip', username: 'mo', dept: 'Youth Education', ministry: 'GP Media' }),
  withPin({ id: 'st_cafe', name: 'Cal Fay', username: 'cal', dept: 'Community Service', ministry: 'Cafe' }),
  withPin({ id: 'st_admin', name: 'Admin Person', username: 'admin', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }),
  withPin({ id: 'st_pp', name: 'Poi Pet', username: 'poi', campus: 'poipet', dept: 'Youth Education', ministry: 'GP Media' }),
  withPin({ id: 'st_app', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }),
];
async function call(fn, args) {
  const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {});
  return { status: res.status, body: await res.json().catch(() => null) };
}
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const rows = (m) => (mem.entries || []).filter((r) => r.campus === 'siemreap' && r.ministry === 'GP Media' && r.metric === m);

console.log('=== who may open it ===');
ok('a GP Media member reads it', (await call('getSocials', ['mo', '1234'])).body.ok === true);
ok('… but cannot change the channel', (await call('saveSocials', ['mo', '1234', 'siemreap', { youtube: '@ywamgp' }])).body.err === 'not_authorized');
ok('someone in another ministry cannot open it', (await call('getSocials', ['cal', '1234'])).body.err === 'not_authorized');
ok('an applicant cannot', (await call('getSocials', ['appl', '1234'])).body.ok === false);
ok('a wrong PIN cannot', (await call('getSocials', ['lina', '9999'])).body.ok === false);

console.log('=== nothing set up: nothing called ===');
let r = (await call('getSocials', ['lina', '1234'])).body;
ok('the page is told neither key is set, and the leader may edit', r.keys.meta === false && r.keys.youtube === false && r.canEdit === true);
r = (await call('socialsSyncNow', ['lina', '1234', 'siemreap'])).body;
ok('"Bring the numbers in now" says it isn’t set up, and calls nobody', r.err === 'not_set_up' && seen.length === 0, seen.length);

console.log('=== keys set: Facebook, Instagram and YouTube come in ===');
process.env.GP_META_TOKEN_SIEMREAP = 'PAGE-TOKEN-SR';
process.env.GP_YOUTUBE_KEY = 'YT-KEY';
ok('a channel that isn’t one is refused', (await call('saveSocials', ['lina', '1234', 'siemreap', { youtube: 'not a channel at all!' }])).body.err === 'bad_channel');
r = (await call('saveSocials', ['lina', '1234', 'siemreap', { youtube: 'https://www.youtube.com/@ywamgp' }])).body;
ok('a pasted link is kept as its @handle', r.ok && r.youtube === '@ywamgp', r.youtube);
ok('saving reads them at once: Facebook 1,520 · Instagram 3,400 · YouTube 812', r.last && r.last.counts['Facebook Followers'] === 1520 && r.last.counts['Instagram Followers'] === 3400 && r.last.counts['YouTube Followers'] === 812, JSON.stringify(r.last && r.last.counts));
ok('… with the names of the accounts', r.last.names.facebook === 'YWAM GP Siem Reap' && r.last.names.instagram === 'ywamgp_sr' && r.last.names.youtube === 'YWAM GP');
ok('… written as this week’s numbers, tagged tool:socials', ['Facebook Followers', 'Instagram Followers', 'YouTube Followers'].every((m) => rows(m).length === 1 && rows(m)[0].by === 'tool:socials'), JSON.stringify((mem.entries || []).filter(x => x.ministry === 'GP Media')));
ok('TikTok is left alone (no API)', rows('TikTok Followers').length === 0);
ok('the token and the key never reach the page', !JSON.stringify(r).includes('PAGE-TOKEN-SR') && !JSON.stringify(r).includes('YT-KEY'));
const id = r.last.counts;
ok('a channel id works too', (await call('saveSocials', ['lina', '1234', 'siemreap', { youtube: 'UC1234567890abcdefghijkl' }])).body.last.counts['YouTube Followers'] === 812);

console.log('=== the next read moves the number; a typed number is kept ===');
fbFollowers = 1600;
const wk = rows('Facebook Followers')[0].week, yr = rows('Facebook Followers')[0].year;
mem.entries.push({ campus: 'siemreap', dept: 'Youth Education', ministry: 'GP Media', metric: 'Instagram Followers', week: wk, year: yr, value: 3333, by: 'st_mem' });
mem.entries = mem.entries.filter((x) => !(x.metric === 'Instagram Followers' && x.by === 'tool:socials'));
r = (await call('socialsSyncNow', ['mo', '1234', 'siemreap'])).body;
ok('a member can bring them in now: Facebook moves to 1,600', r.ok && rows('Facebook Followers')[0].value === 1600, rows('Facebook Followers')[0].value);
ok('… and the Instagram number someone typed this week is kept, and said so', rows('Instagram Followers').length === 1 && rows('Instagram Followers')[0].value === 3333 && r.last.skipped.includes('Instagram Followers'));

console.log('=== what goes wrong is said, without the token ===');
ig = null; process.env.GP_META_TOKEN_SIEMREAP = 'WRONG';
r = (await call('socialsSyncNow', ['lina', '1234', 'siemreap'])).body;
ok('a token Facebook refuses: its own words, no token in them', /Facebook: Invalid OAuth access token/.test(r.last.errs.facebook || '') && !JSON.stringify(r).includes('WRONG'), r.last.errs.facebook);
ok('… and the numbers already in stay', rows('Facebook Followers')[0].value === 1600);
process.env.GP_META_TOKEN_SIEMREAP = 'PAGE-TOKEN-SR';
r = (await call('socialsSyncNow', ['lina', '1234', 'siemreap'])).body;
ok('a page with no Instagram linked says so', /No Instagram business account/.test(r.last.errs.instagram || ''), r.last.errs.instagram);

console.log('=== the boot, the other campus, an admin, the morning run ===');
const boot = (await call('getMyBoot', ['mo', '1234'])).body;
ok('the boot carries which followers count themselves, per campus', Array.isArray(boot.socialAuto && boot.socialAuto.siemreap) && boot.socialAuto.siemreap.includes('Facebook Followers') && boot.socialAuto.poipet.length === 0, JSON.stringify(boot.socialAuto));
r = (await call('getSocials', ['poi', '1234', 'siemreap'])).body;
ok('Poipet’s GP Media sees its own campus, not Siem Reap’s', r.ok && r.campus === 'poipet' && r.keys.meta === false && !r.youtube);
r = (await call('getSocials', ['admin', '1234', 'poipet'])).body;
ok('an admin may open the other campus', r.ok && r.campus === 'poipet' && r.canEdit === true);
fbFollowers = 1700;
const run = await api.runSocialsSync();
ok('the morning run reads Siem Reap and skips Poipet (not set up)', run.siemreap && run.siemreap.counts['Facebook Followers'] === 1700 && run.poipet === 'not set up', JSON.stringify(run));

console.log('=== several pages a base; each quarter\'s views, interactions and posts ===');
const book = async (who) => (await call('mbookGet', [who, '1234', 'Youth Education', 'GP Media'])).body;
let a = (await book('mo')).auto;
ok('this quarter so far: views and interactions a day at a time, posts by Cambodia\'s day', a['2026-Q4'].fbViews === 84 * 100 && a['2026-Q4'].fbInter === 840 && a['2026-Q3'].fbPosts === 1 && a['2026-Q4'].fbPosts === 0, JSON.stringify(a));
ok('… and the quarters before, from the start of the year', ['2026-Q1', '2026-Q2', '2026-Q3'].every((q) => a[q]) && a['2026-Q1'].fbViews === 9000 && a['2026-Q3'].fbViews === 9200 && !a['2025-Q4']);
ok('Instagram\'s views wait for the permission, and nothing breaks', a['2026-Q4'].igViews === undefined && a['2026-Q4'].fbViews > 0);
ig = { username: 'ywamgp_sr', followers_count: 3400 }; igInsights = true; await call('socialsSyncNow', ['lina', '1234', 'siemreap']); a = (await book('mo')).auto;
ok('… once it is given: thirty days at a time, added up', a['2026-Q4'].igViews === 84 * 7 && a['2026-Q4'].igInter === 84 && a['2026-Q4'].igPosts === 1, JSON.stringify(a['2026-Q4']));
const n0 = seen.length; await call('socialsSyncNow', ['lina', '1234', 'siemreap']); ok('a quarter that is over is read once', !seen.slice(n0).some((x) => /2026-07-01/.test(x)));
process.env.GP_META_TOKEN_POIPET = 'PAGE-YDC, PAGE-UOFN';
r = (await call('socialsSyncNow', ['poi', '1234'])).body; ok('Poipet\'s two pages are added together, each named', r.last.counts['Facebook Followers'] === 1200 && r.last.names.facebook === 'YDC Poipet · UofN Poipet' && /these Facebook pages/.test(r.last.errs.instagram), JSON.stringify(r.last));
a = (await book('poi')).auto; ok('… their quarter too', a['2026-Q4'].fbViews === 84 * 8 && a['2026-Q4'].fbPosts === 2, JSON.stringify(a['2026-Q4']));
insightsDown = true; PAGES['PAGE-YDC'].views = 50; await call('socialsSyncNow', ['poi', '1234']); a = (await book('poi')).auto; ok('one page not answering never makes the total smaller', a['2026-Q4'].fbViews === 84 * 8 && a['2026-Q4'].fbPosts === 2);
process.env.GP_META_TOKEN_POIPET = 'PAGE-YDC,BAD'; r = (await call('socialsSyncNow', ['poi', '1234'])).body; ok('… nor a key that stopped working: the followers stay', r.last.counts['Facebook Followers'] === undefined && /Invalid OAuth/.test(r.last.errs.facebook) && mem.entries.find((x) => x.campus === 'poipet' && x.metric === 'Facebook Followers').value === 1200);
await call('mbookSave', ['mo', '1234', 'Youth Education', 'GP Media', '2026-Q1', { v: { fbViews: 5 } }]); mem.beta = { open: { recap: { at: 'x' } } };
const rc = (await call('getRecap', ['mo', '1234', 2026])).body; ok('Our year reads them, a typed number winning', rc.qbookBy.siemreap['GP Media'].fbViews === 5 + 9100 + 9200 + 8400 && rc.qbook['GP Media'].fbViews > rc.qbookBy.siemreap['GP Media'].fbViews, JSON.stringify(rc.qbookBy));
ok('no key is ever sent out or put in an address', !seen.some((x) => /PAGE-/.test(x)) && !JSON.stringify([rc, r, a]).includes('PAGE-'));

srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
