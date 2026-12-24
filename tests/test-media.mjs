/* GP Media's page on the server (api.js "GP Media: its Dashboard and its Plan"), with a stand-in Facebook on a local port: what is read off
   a page and an Instagram, who may see and change what, a story or a filming day sent by another ministry and who hears of it, the kit
   (who has which camera), and that no page key ever leaves. Every name and figure is made up. */
import { pinNodeClock } from './clock.mjs';
pinNodeClock('2026-12-23T10:00:00+07:00');
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs'; import http from 'node:http'; import crypto from 'node:crypto';
const TMP = tmpDir('media');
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


let down = false; const D = 864e5, day = (n) => new Date(Date.parse('2026-12-23T03:00:00Z') + n * D).toISOString();
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), q = u.searchParams, key = String(req.headers.authorization || ''), say = (o) => res.end(JSON.stringify(o)); res.setHeader('content-type', 'application/json');
  if (key !== 'Bearer SECRET-PAGE-KEY' || down) { res.statusCode = 400; return say({ error: { message: 'Please retry' } }); }
  if (/\/me$/.test(u.pathname)) return say({ id: '1110001', name: 'Mango Base', followers_count: 5000, instagram_business_account: { id: '2220001', username: 'mango.base', followers_count: 700 } });
  if (/1110001\/insights$/.test(u.pathname) && q.get('metric') === 'page_follows_country') return say({ data: [{ name: 'page_follows_country', values: [{ value: { KH: 4000, TH: 300, xx1: 5 }, end_time: day(-1) }] }] });
  if (/1110001\/insights$/.test(u.pathname)) { const n = Math.min(400, Math.round((Date.parse(q.get('until')) - Date.parse(q.get('since'))) / D)), V = { page_media_view: 100, page_post_engagements: 10, page_daily_follows_unique: 5, page_daily_unfollows_unique: 2 };
    return say({ data: q.get('metric').split(',').map((name) => ({ name, values: Array.from({ length: n }, (_, i) => ({ value: V[name] || 0, end_time: new Date(Date.parse(q.get('since')) + (i + 1) * D).toISOString() })) })) }); }
  if (/1110001\/published_posts$/.test(u.pathname)) return say({ data: [{ id: '1110001_9', created_time: day(-1), message: 'A river  baptism See less', permalink_url: 'https://www.facebook.com/reel/9/', full_picture: 'https://x.example/9.jpg', insights: { data: [{ name: 'post_media_view', values: [{ value: 900 }] }, { name: 'post_reactions_by_type_total', values: [{ value: { like: 30, love: 12 } }] }, { name: 'post_activity_by_action_type', values: [{ value: { comment: 4, share: 6 } }] }] } }, { id: '1110001_8', created_time: day(-5), permalink_url: 'javascript:alert(1)', attachments: { data: [{ media_type: 'album' }] } }] });
  if (/2220001\/media$/.test(u.pathname)) return say({ data: [{ id: '77', caption: 'Hi', media_type: 'VIDEO', thumbnail_url: 'https://x.example/t.jpg', media_url: 'https://x.example/v.mp4', permalink: 'https://www.instagram.com/p/77/', timestamp: day(-2), like_count: 50, comments_count: 2 }] });
  say({ data: [] });
});
await new Promise((r) => srv.listen(0, r)); process.env.GP_SOCIAL_GRAPH_BASE = 'http://127.0.0.1:' + srv.address().port + '/graph'; process.env.GP_META_TOKEN_SIEMREAP = 'SECRET-PAGE-KEY'; delete process.env.ANTHROPIC_API_KEY;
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

let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const call = async (user, fn, ...a) => JSON.parse(await (await api.default({ method: 'POST', json: async () => ({ fn, args: [user, '1234', ...a] }), headers: new Map() }, {})).text());

/* what is read */
let d = await call('mo', 'getMedia'); ok('before the first read: connected, nothing yet', d.ok && d.set && !d.at && !d.pages.length, d);
d = await call('mo', 'mediaRefresh'); const fb = (d.pages || [])[0] || {}, ig = (d.pages || [])[1] || {};
ok('the page: followers, half a year of days, gained less lost', fb.n === 5000 && Object.keys(fb.days).length >= 175 && String(fb.days['2026-12-20']) === '100,10,3', [fb.n, fb.days && Object.keys(fb.days).length, fb.err]);
ok('a post: views, every reaction, comments, shares', fb.posts[0].v === 900 && fb.posts[0].l === 42 && fb.posts[0].c === 4 && fb.posts[0].s === 6 && fb.posts[0].kind === 'reel' && fb.posts[0].text === 'A river baptism', fb.posts[0]);
ok('an odd link is never kept', fb.posts[1].url === '' && fb.posts[1].kind === 'album');
ok('where they live, by country', fb.where.KH === 4000 && fb.where.TH === 300 && !fb.where.xx1, fb.where);
ok('Instagram: likes and comments, no views made up, its followers from today on', ig.kind === 'ig' && ig.posts[0].l === 50 && ig.posts[0].v === null && ig.hist['2026-12-23'] === 700 && ig.posts[0].pic.endsWith('t.jpg'), ig);
/* the Scorecard fills itself in: week 51 is Monday 14 to Sunday 20 December */
const row = (m, w) => (mem.entries || []).find((r) => r.campus === 'siemreap' && r.ministry === 'GP Media' && r.metric === m && Number(r.week) === w && r.year === 2026) || {}, wk = row('Facebook Pieces Published', 52).week ? 52 : 0;
ok('a finished week: views, interactions, followers gained', row('Facebook Views', 51).value === 700 && row('Facebook Interactions', 51).value === 70 && row('Facebook Followers Gained', 51).value === 21 && row('Facebook Views', 51).by === 'tool:media', row('Facebook Views', 51));
ok('… and the weeks before it was connected, as far as Facebook goes back', row('Facebook Views', 30).value === 700 && !row('Facebook Views', 10).week, [row('Facebook Views', 30).value, row('Facebook Views', 10).value]);
ok('followers of a past week: today’s less what came since', row('Facebook Followers', 51).value === 5000 - 3 * Object.keys(fb.days).filter((x) => x > '2026-12-20' && x <= '2026-12-23').length, row('Facebook Followers', 51));
ok('posts, and Instagram’s likes and comments, in the week they went out', wk === 52 && row('Facebook Pieces Published', 52).value === 1 && row('Facebook Pieces Published', 51).value === 1 && row('Instagram Likes and Comments', 52).value === 52, [row('Facebook Pieces Published', 52), row('Instagram Likes and Comments', 52)]);
row('Facebook Views', 50).value = 5; row('Facebook Views', 50).by = 'st_lead'; mem.entries.push({ campus: 'siemreap', dept: 'Youth Education', ministry: 'GP Media', metric: 'Facebook Views', week: 12, year: 2026, value: 321, by: 'tool:media' });
mem['mediaDash:siemreap'].at = '2026-12-22T00:00:00.000Z'; await call('mo', 'mediaRefresh');
ok('a number typed stays, and so does a week Facebook no longer sends', row('Facebook Views', 50).value === 5 && row('Facebook Views', 12).value === 321);
const boot0 = await call('lina', 'getMyBoot'); ok('the page doesn’t ask for what counts itself', ['Facebook Views', 'Stories Told for Ministries', 'Instagram Pieces Published'].every((m) => boot0.socialAuto.siemreap.includes(m)) && !boot0.socialAuto.poipet.length, boot0.socialAuto);
down = true; mem['mediaDash:siemreap'].at = '2026-12-22T00:00:00.000Z'; d = await call('mo', 'mediaRefresh'); down = false;
ok('Facebook down: it says so and what we had stays', d.ok === false && d.err === 'facebook' && d.pages.length === 2, [d.ok, d.err, (d.pages || []).length]);
ok('no key in anything sent', !JSON.stringify([d, await call('lina', 'getMedia')]).includes('SECRET'));

/* who */
for (const u of ['cal', 'appl']) { ok(u + ' cannot open or change GP Media’s page', !(await call(u, 'getMedia')).ok && !(await call(u, 'mediaSave', { title: 'x' })).ok && !(await call(u, 'mediaKit', { list: 'gear', rec: { name: 'x' } })).ok && !(await call(u, 'mediaCaption', { title: 'x' })).ok); }
ok('an applicant cannot send a story', !(await call('appl', 'mediaStory', { title: 'x' })).ok);
ok('in beta: a story from someone on staff waits until an admin opens it', (await call('cal', 'mediaStory', { title: 'x' })).err === 'beta');
mem.beta = { open: { mediastory: { at: Date.now(), by: 'admin' } } };
ok('the other campus has its own', !(await call('poi', 'getMedia')).pages.length);
ok('the goal is the leader’s', !(await call('mo', 'mediaSave', { goal: 9 })).ok && (await call('lina', 'mediaSave', { goal: 5 })).goal === 5);

/* the plan */
d = await call('lina', 'mediaSave', { title: ' A day  in our kitchen\n', kind: 'reel', stage: 'making', date: '2026-12-24', time: '18:30', who: 'st_mem', pages: ['1110001', 'bad id'], link: 'javascript:x', rid: 'abc123456' });
const it = d.items[0]; ok('a post is cleaned and kept', it.title === 'A day  in our kitchen' && it.time === '18:30' && it.who === 'st_mem' && it.pages.length === 1 && it.link === '', it);
d = await call('lina', 'mediaSave', { title: 'again', rid: 'abc123456' }); ok('the same tap twice makes one', d.items.length === 1);
ok('no title, no post; only our own campus’s people', (await call('mo', 'mediaSave', { title: ' ' })).err === 'no_title' && (await call('mo', 'mediaSave', { id: it.id, who: 'st_pp' })).items[0].who === '');
d = await call('cal', 'mediaStory', { title: 'The new roof', film: true, date: '2026-12-26', place: 'Workshop', rid: 'film12345' }); ok('another ministry asks for filming', d.ok && !d.items, d);
await call('cal', 'mediaStory', { title: 'The new roof', film: true, rid: 'film12345' });
let I = (await call('mo', 'getMedia')).items, ask = I.find((x) => x.from); ok('it waits as an idea, a filming day with its place, sent once', I.length === 2 && ask.kind === 'shoot' && ask.stage === 'idea' && ask.date === '2026-12-26' && ask.place === 'Workshop' && ask.from.name === 'Cal Fay', ask);
d = await call('mo', 'mediaSave', { id: ask.id, stage: 'making', crew: ['st_mem', 'st_mem', 'st_app', 'st_pp', 'st_lead'] }); ask = d.items.find((x) => x.id === ask.id);
ok('taken on, with a crew of our own staff; who sent it is told once', String(ask.crew) === 'st_mem,st_lead' && ask.toldYes === true && ask.from.id === 'st_cafe', ask);
ok('nobody can rewrite who sent it', (await call('mo', 'mediaSave', { id: ask.id, from: { id: 'st_mem' } })).items.find((x) => x.id === ask.id).from.id === 'st_cafe');
{ await call('cal', 'mediaStory', { title: 'Told', rid: 'told12345' }); const st = (await call('mo', 'getMedia')).items.find((x) => x.title === 'Told'); await call('mo', 'mediaSave', { id: st.id, stage: 'posted', date: '2026-12-23' });
  ok('a story told for another ministry counts the moment it is out', row('Stories Told for Ministries', 52).value === 1, row('Stories Told for Ministries', 52));
  await call('mo', 'mediaSave', { id: st.id, stage: 'ready' }); ok('… and stops counting when it isn’t', row('Stories Told for Ministries', 52).value === 0); await call('mo', 'mediaSave', { id: st.id, remove: true }); }
for (let i = 0; i < 9; i++) await call('cal', 'mediaStory', { title: 'Story ' + i }); ok('ten a day from one person', (await call('cal', 'mediaStory', { title: 'One more' })).err === 'day_limit');
d = await call('mo', 'mediaSave', { id: it.id, remove: true }); ok('taken off', !d.items.some((x) => x.id === it.id) && (await call('mo', 'mediaSave', { id: 'md_nope', remove: true })).err === 'not_found');

/* on opening the app */
let boot = await call('lina', 'getMyBoot'); ok('the boot says what I film, and how many wait', boot.media && boot.media.mine.length === 1 && boot.media.mine[0].place === 'Workshop' && boot.media.asks === 9 && !JSON.stringify(boot.media).includes('Cal Fay'), boot.media);
ok('… and nothing to those with nothing', (await call('cal', 'getMyBoot')).media === null);

/* the kit */
d = await call('mo', 'mediaKit', { list: 'gear', rec: { name: 'Camera A', note: '35 mm' } }); const cam = d.kit.gear[0].id;
d = await call('mo', 'mediaKit', { take: cam, who: 'st_mem', until: '2026-12-24' }); ok('Mo has the camera', d.kit.gear[0].whoName === 'Mo Clip' && d.kit.gear[0].out === '2026-12-23' && d.kit.gear[0].until === '2026-12-24', d.kit);
ok('nobody else can take it too', (await call('lina', 'mediaKit', { take: cam, who: 'st_lead' })).err === 'taken');
d = await call('mo', 'mediaKit', { list: 'gear', rec: { id: cam, name: 'Camera A', broken: true } }); ok('changing its note doesn’t bring it back', d.kit.gear[0].whoName === 'Mo Clip' && d.kit.gear[0].broken);
ok('back on the shelf', !(await call('lina', 'mediaKit', { back: cam })).kit.gear[0].out);
for (const u of ['javascript:alert(1)', 'https://a b', 'me@x.org', 'https://user:pw@x.org/']) ok('not a link: ' + u, (await call('mo', 'mediaKit', { list: 'links', rec: { name: 'x', url: u } })).err === 'bad_link');
d = await call('mo', 'mediaKit', { list: 'links', rec: { name: 'Photos', url: 'www.youtube.com/@mango?x=1' } }); ok('a link is made safe', d.kit.links[0].url === 'https://www.youtube.com/@mango?x=1', d.kit && d.kit.links);
ok('words need words; a list that isn’t one', (await call('mo', 'mediaKit', { list: 'words', rec: { name: 'x' } })).err === 'empty' && (await call('mo', 'mediaKit', { list: 'items', rec: { name: 'x' } })).err === 'bad_kind');
ok('the plan is untouched by the kit', (await call('mo', 'getMedia')).items.length === 10, (await call('mo', 'getMedia')).items.length);
ok('no key for Claude: no caption, said plainly', (await call('mo', 'mediaCaption', { title: 'x' })).err === 'not_set_up' && (await call('mo', 'getMedia')).ai === false);
srv.close(); console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
