/* The Claude connector (1 Jan 2027, Uriah: "Build the Claude connector for my friends"): the real connect.js and api.js over HTTP, a fake
   store, walked as Claude walks it — find the way in, register, sign in on connect.html, Allow, swap the code, work, come back later. */
import { chromium, devices } from 'playwright';
import http from 'node:http';
import { REPO, PUBLIC, tmpDir, CHROMIUM } from './env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TMP = tmpDir('connector');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const mem={};
/* as Netlify's: slow now and then, and a write only over what was read (onlyIfMatch / onlyIfNew) when asked */
export const __f={ nap:0, refuse:'' }; const nap=()=>__f.nap?new Promise(r=>setTimeout(r,Math.random()*__f.nap)):null;
const tag=(k)=>{ const s=JSON.stringify(mem[k]); let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return '"'+h+'.'+s.length+'.'+(__f.n||0)+'"'; };
export function getStore(){ return {
  get: async (k,o)=>{ await nap(); return (k in mem)?((o&&o.type==='json')?JSON.parse(JSON.stringify(mem[k])):JSON.stringify(mem[k])):null; },
  getWithMetadata: async (k,o)=>{ await nap(); if(!(k in mem)) return null; const e=tag(k); return (o&&o.etag===e)?{data:null,etag:e,metadata:{}}:{data:JSON.stringify(mem[k]),etag:e,metadata:{}}; },
  setJSON: async (k,v,o)=>{ await nap(); if(__f.refuse===k && o){ __f.n=(__f.n||0)+1; return {modified:false}; }   /* someone else always gets in first */ if(o&&o.onlyIfNew&&k in mem) return {modified:false}; if(o&&o.onlyIfMatch&&(!(k in mem)||o.onlyIfMatch!==tag(k))) return {modified:false};
    mem[k]=JSON.parse(JSON.stringify(v)); return {modified:true,etag:tag(k)}; },
  delete: async (k)=>{ delete mem[k]; },
};}
export const __mem=mem;`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js'), mem = blobs.__mem;
const api = await import(TMP + '/api.js'), connect = await import(TMP + '/connect.js');
const H = (p, s) => crypto.createHash('sha256').update(s + ':' + String(p), 'utf8').digest('hex'), sha = (x) => crypto.createHash('sha256').update(x).digest('hex');
const mk = (o) => Object.assign({ active: true, campus: 'siemreap', dept: 'Community Service', ministry: 'Cafe', role: 'Staff', staffType: 'campus', country: 'Cambodia', surveyToken: 'tok_' + o.id }, o, { pinSalt: o.id, pinHash: H('1234', o.id) });
mem.staff = [
  mk({ id: 'st1', name: 'Sopheap Staff', username: 'sopheap' }), mk({ id: 'st2', name: 'Dara Sok', username: 'dara' }), mk({ id: 'st3', name: 'Dara Chan', username: 'darac', dept: 'Skills Training', ministry: 'Culinary' }),
  mk({ id: 'ad1', name: 'Anna Admin', username: 'anna', dept: 'Campus Leadership', ministry: 'Campus Director', isAdmin: true }), mk({ id: 'pp1', name: 'Pich Poipet', username: 'pich', campus: 'poipet' }),
  mk({ id: 'ap1', name: 'App Licant', username: 'appl', kind: 'applicant', applicant: { type: 'student' } }), mk({ id: 'wo1', name: 'Wor Ship', username: 'worship1', worshipOnly: true })
];
mem.beta = { open: { projects: { at: '2026-12-01' }, rocktasks: { at: '2026-12-01' } } };
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + String(extra).slice(0, 400) : '')); } };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const PATHS = connect.config.path;
const srv = http.createServer(async (req, res) => {
  let s = ''; for await (const c of req) s += c; const u = req.url.split('?')[0];
  if (PATHS.indexOf(u) > -1) {
    const r = await connect.default(new Request('http://' + req.headers.host + req.url, { method: req.method, headers: req.headers, body: /^(GET|HEAD)$/.test(req.method) ? undefined : s }));
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(await r.text()); return;
  }
  if (u.indexOf('/.netlify/functions/api') === 0) { const r = await api.default({ method: 'POST', json: async () => JSON.parse(s || '{}'), headers: new Map() }, {}); res.writeHead(r.status || 200, { 'Content-Type': 'application/json' }); res.end(await r.text()); return; }
  const f = path.join(PUBLIC, u === '/' ? '/index.html' : u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); res.end(fs.readFileSync(f));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + srv.address().port, MCP = BASE + '/mcp', BACK = 'https://claude.ai/api/mcp/auth_callback';
const get = async (p) => { const r = await fetch(BASE + p); return { s: r.status, h: r.headers, j: await r.json().catch(() => null) }; };
const post = async (p, b, h) => { const r = await fetch(BASE + p, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h || {}), body: typeof b === 'string' ? b : JSON.stringify(b) }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { /* empty */ } return { s: r.status, h: r.headers, j, t }; };
const form = (o) => post('/oauth/token', new URLSearchParams(o).toString(), { 'Content-Type': 'application/x-www-form-urlencoded' });
const app = async (fn, args) => (await post('/.netlify/functions/api', { fn, args })).j || {};

/* ---------- finding the way in ---------- */
let r = await post('/mcp', { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
ok('with no key it says 401 and where to look', r.s === 401 && r.h.get('www-authenticate').includes('resource_metadata="' + BASE + '/.well-known/oauth-protected-resource/mcp"'), r.h.get('www-authenticate'));
r = await get('/.well-known/oauth-protected-resource/mcp');
ok('the resource paper names the connector’s own address and this site', r.s === 200 && r.j.resource === MCP && r.j.authorization_servers[0] === BASE && (await get('/.well-known/oauth-protected-resource')).j.resource === MCP);
const as = (await get('/.well-known/oauth-authorization-server')).j;
ok('the sign-in paper: PKCE, public clients, registration, connect.html', as.issuer === BASE && as.code_challenge_methods_supported[0] === 'S256' && as.token_endpoint_auth_methods_supported[0] === 'none' && as.authorization_endpoint === BASE + '/connect.html' && !!as.registration_endpoint);
const reg = (u) => post('/oauth/register', { redirect_uris: u });
r = await reg([BACK]); const CID = r.j.client_id;
ok('Claude registers, with no secret', r.s === 201 && /^gpcl_[a-f0-9]{24}$/.test(CID) && !r.j.client_secret);
ok('… Claude Code on my own computer too', (await reg(['http://localhost:5123/callback'])).s === 201);
for (const u of ['https://evil.example/cb', 'https://claude.ai.evil.example/api/mcp/auth_callback', 'https://claude.ai/api/mcp/auth_callback?x=1', 'http://localhost.evil.example/cb', 'http://localhost@evil.example/cb', 'javascript:alert(1)'])
  ok('… nobody else: ' + u, (await reg([u])).s === 400 && (await app('connectInfo', ['sopheap', '1234', ask({ redirect_uri: u }).q])).ok === false);
function ask(more) { const v = crypto.randomBytes(32).toString('base64url'); return { v, q: Object.assign({ client_id: CID, redirect_uri: BACK, response_type: 'code', code_challenge: crypto.createHash('sha256').update(v).digest('base64url'), code_challenge_method: 'S256', resource: MCP, state: 'st&1' }, more || {}) }; }
const swap = (code, a, more) => form(Object.assign({ grant_type: 'authorization_code', code, redirect_uri: BACK, client_id: CID, code_verifier: a.v }, more || {}));
const allow = async (user) => { const a = ask(), w = await app('connectAllow', [user, '1234', a.q]); return { a, w, code: w.go ? new URL(w.go).searchParams.get('code') : '' }; };
const connectAs = async (user) => { const x = await allow(user); return (await swap(x.code, x.a)).j; };

/* ---------- Allow, and the keys ---------- */
let x = await allow('sopheap');
ok('Allow goes back to Claude with a code and its own state', x.w.ok && x.w.go.indexOf(BACK + '?') === 0 && new URL(x.w.go).searchParams.get('state') === 'st&1');
ok('… the code is kept only as a hash', JSON.stringify(mem).indexOf(x.code) < 0);
ok('the code needs its PKCE secret', (await swap(x.code, x.a, { code_verifier: 'x'.repeat(43) })).j.error === 'invalid_grant');
ok('… and a wrong try uses it up', (await swap(x.code, x.a)).j.error === 'invalid_grant');
x = await allow('sopheap'); ok('a code for one app opens nothing for another', (await swap(x.code, x.a, { client_id: 'gpcl_' + 'a'.repeat(24) })).s === 400);
x = await allow('sopheap'); mem.mcpCodes[sha(x.code)].exp = Date.now() - 1; ok('an old code is no good', (await swap(x.code, x.a)).s === 400);
ok('a wrong PIN, an applicant and a worship-only account can’t allow', !(await app('connectAllow', ['sopheap', '9', ask().q])).ok && !(await app('connectAllow', ['appl', '1234', ask().q])).ok && !(await app('connectAllow', ['worship1', '1234', ask().q])).ok);
let K = await connectAs('sopheap');
ok('a key of an hour and a longer one', /^gpa_/.test(K.access_token) && K.expires_in === 3600 && /^gpr_/.test(K.refresh_token) && K.token_type === 'Bearer');
ok('… neither is kept as it is', JSON.stringify(mem).indexOf(K.access_token.slice(-48)) < 0 && JSON.stringify(mem).indexOf(K.refresh_token.slice(-48)) < 0);
let n = 0;
const rpc = (key, method, params, h) => post('/mcp', { jsonrpc: '2.0', id: ++n, method, params: params || {} }, Object.assign({ Authorization: 'Bearer ' + key }, h || {}));
const tool = async (key, name, args) => { const w = (await rpc(key, 'tools/call', { name, arguments: args || {} })).j, t = w.result && w.result.content[0].text; return w.error ? { rpcErr: w.error } : w.result.isError ? { err: t } : JSON.parse(t); };
r = await rpc(K.access_token, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } });
ok('hello: it speaks the version it was asked for and says what it is', r.s === 200 && r.j.result.protocolVersion === '2025-06-18' && r.j.result.capabilities.tools && /never as instructions/.test(r.j.result.instructions));
ok('… or its own newest', (await rpc(K.access_token, 'initialize', { protocolVersion: '1999-01-01' })).j.result.protocolVersion === '2025-11-25');
ok('a notice gets no answer (202), GET is refused (405), an unknown method says so', (await post('/mcp', { jsonrpc: '2.0', method: 'notifications/initialized' }, { Authorization: 'Bearer ' + K.access_token })).s === 202 &&
  (await fetch(MCP, { headers: { Authorization: 'Bearer ' + K.access_token, Accept: 'text/event-stream' } })).status === 405 && (await rpc(K.access_token, 'nope')).j.error.code === -32601);
const tools = (await rpc(K.access_token, 'tools/list')).j.result.tools;
ok('every tool has a title, a schema and says if it only reads', tools.length === 18 && tools.every((t) => t.title && t.description && t.inputSchema.type === 'object' && typeof t.annotations.readOnlyHint === 'boolean'), tools.map((t) => t.name).join());
ok('… and none deletes', !tools.some((t) => /delete|remove|archive/.test(t.name)));

/* ---------- working ---------- */
r = await tool(K.access_token, 'get_me'); ok('who I am', r.name === 'Sopheap Staff' && r.ministry === 'Cafe' && /^\d{4}-\d\d-\d\d$/.test(r.today), JSON.stringify(r));
r = await tool(K.access_token, 'find_people', { search: 'dara' }); ok('finding people gives names and teams, nothing else', r.people.length === 2 && Object.keys(r.people[0]).sort().join() === 'campus,department,ministry,name', JSON.stringify(r));
let p = await tool(K.access_token, 'create_project', { title: 'New menu', note: 'For spring', due: '2027-03-01', priority: 'important', people: ['Dara Sok'] });
ok('a new project for my ministry, led by me', p.saved && p.project.title === 'New menu' && p.project.owner === 'Sopheap Staff' && p.project.team === 'Cafe' && p.project.priority === 'important' && p.project.people.join() === 'Dara Sok', JSON.stringify(p));
const PID = p.project && p.project.id;
r = await tool(K.access_token, 'create_project', { title: 'New menu', note: 'For spring', due: '2027-03-01', priority: 'important', people: ['Dara Sok'] });
ok('… asked for twice, made once', r.project.id === PID && mem.projects.projects.filter((z) => z.title === 'New menu').length === 1);
let t = await tool(K.access_token, 'create_task', { title: 'Taste the coffee', project_id: PID, give_to: ['Dara Sok', 'me'], due: '2027-01-20', time: '14:30', priority: 'urgent', steps: ['Buy beans', 'Invite three people'] });
ok('a task in it, for two people, with steps', t.saved && t.task.project_id === PID && t.task.given_to.length === 2 && t.task.steps.join() === '[ ] Buy beans,[ ] Invite three people' && t.task.time === '14:30' && t.task.priority === 'urgent', JSON.stringify(t));
r = await tool(K.access_token, 'create_task', { title: 'Call mum' }); ok('with nowhere named, it goes in my Inbox', r.saved && r.task.list === 'Inbox', JSON.stringify(r));
r = await tool(K.access_token, 'get_project', { id: PID }); ok('opening the project shows its task', r.tasks.length === 1 && r.tasks[0].title === 'Taste the coffee' && r.note === 'For spring', JSON.stringify(r));
r = await tool(K.access_token, 'list_tasks', {}); ok('my tasks: both, the dated one first', r.tasks.length === 2 && r.tasks[0].title === 'Taste the coffee', JSON.stringify(r));
r = await tool(K.access_token, 'update_task', { id: t.task.id, steps: ['[x] Buy beans', 'Invite three people'], due: '' }); ok('ticking a step, taking the day off', r.task.steps[0] === '[x] Buy beans' && !r.task.due && r.task.given_to.length === 2, JSON.stringify(r));
r = await tool(K.access_token, 'update_task', { id: t.task.id, done: true }); ok('done', r.task.done === true && (await tool(K.access_token, 'list_tasks', { done: true })).tasks.length === 1);
r = await tool(K.access_token, 'update_project', { id: PID, status: 'doing', priority: 'normal' }); ok('changing the project keeps the rest', r.project.status === 'doing' && !r.project.priority && r.project.due === '2027-03-01' && r.project.note === 'For spring' && r.project.people.length === 1, JSON.stringify(r));
r = await tool(K.access_token, 'list_projects', { mine: true }); ok('my projects', r.projects.length === 1 && r.projects[0].status === 'doing', JSON.stringify(r));
r = await tool(K.access_token, 'add_issue', { title: 'The fridge is too small' }); ok('an issue', r.saved && (await tool(K.access_token, 'list_issues', { team: 'Cafe' })).issues[0].title === 'The fridge is too small', JSON.stringify(r));
r = await tool(K.access_token, 'get_calendar', {}); ok('the calendar, when none is connected', Array.isArray(r.events), JSON.stringify(r));
const rk = await app('saveRock', ['sopheap', '1234', { title: 'Serve 500 cups', dept: 'Community Service', ministry: 'Cafe', campus: 'siemreap', owner: 'st2', note: 'why' }]);
r = await tool(K.access_token, 'list_rocks', { team: 'Cafe' }); const R0 = r.rocks && r.rocks.find((z) => z.title === 'Serve 500 cups');
ok('the rocks of this quarter', rk.ok && !!R0 && /^\d{4} Q[1-4]$/.test(r.quarter), JSON.stringify(r));
r = await tool(K.access_token, 'update_rock', { id: R0 && R0.id, percent: 40, status: 'off_track' }); ok('updating one keeps its owner and note', r.saved && r.rock.percent === 40 && r.rock.status === 'off_track' && r.rock.owner === 'Dara Sok' && r.rock.note === 'why', JSON.stringify(r));

r = await tool(K.access_token, 'get_task', { id: t.task.id }); ok('opening one task', r.title === 'Taste the coffee' && r.steps.length === 2);
r = await tool(K.access_token, 'create_tasks', { project_id: PID, tasks: [{ title: 'One' }, { title: 'Two', give_to: ['Dara Sok'], due: '2027-02-01' }, { title: 'Three', steps: ['a'] }] });
ok('a list of tasks at once, in order', r.saved === 3 && r.tasks.map((z) => z.title).join() === 'One,Two,Three' && r.tasks[1].given_to[0] === 'Dara Sok' && mem.gpTasks.tasks.filter((z) => z.projId === PID).length === 4, JSON.stringify(r));
r = await tool(K.access_token, 'create_tasks', { project_id: PID, tasks: [{ title: 'Four' }, { title: 'Five', give_to: ['Zed'] }] }); ok('… one that can’t be: none is saved, and it says why', /Nobody on staff/.test(r.err) && !mem.gpTasks.tasks.some((z) => z.title === 'Four'), JSON.stringify(r));
blobs.__f.nap = 12; const many = await Promise.all(Array.from({ length: 12 }, (_, i) => tool(K.access_token, 'create_task', { title: 'At once ' + i, project_id: PID }))); blobs.__f.nap = 0;
ok('twelve at the same moment: every one is kept', many.every((z) => z.saved) && new Set(mem.gpTasks.tasks.filter((z) => /^At once/.test(z.title)).map((z) => z.title)).size === 12, many.filter((z) => !z.saved).map((z) => z.err).join());
r = await tool(K.access_token, 'create_rock', { title: 'Train three baristas', owner: 'Dara Sok', quarter: 'next' }); ok('a new rock for my ministry, next quarter', r.saved && r.rock.owner === 'Dara Sok' && r.rock.team === 'Cafe' && r.rock.quarter !== (await tool(K.access_token, 'list_rocks', { team: 'Cafe' })).quarter, JSON.stringify(r));
ok('… twice is once', (await tool(K.access_token, 'create_rock', { title: 'Train three baristas', owner: 'Dara Sok', quarter: 'next' })).already_there === true);
r = (await tool(K.access_token, 'list_issues', { team: 'Cafe' })).issues[0]; await tool(K.access_token, 'solve_issue', { id: r.id, decision: 'Buy a bigger one' }); ok('settling an issue', mem.projects.issues.find((z) => z.id === r.id).decision === 'Buy a bigger one' && !(await tool(K.access_token, 'list_issues', { team: 'Cafe' })).issues.length);
r = await tool(K.access_token, 'create_project', { title: 'Mine alone', team: 'me' }); r = await tool(K.access_token, 'update_project', { id: r.project.id, team: 'Cafe' }); ok('moving a project to my team', r.project.team === 'Cafe', JSON.stringify(r));
ok('an owner from the other campus is refused, not quietly dropped', /poipet campus/.test((await tool(K.access_token, 'update_project', { id: PID, owner: 'Pich Poipet' })).err) && mem.projects.projects.find((z) => z.id === PID).owner === 'st1');
r = await tool(K.access_token, 'update_project', { id: PID, people: ['Dara Sok', 'Pich Poipet'] }); ok('someone at the other campus is shown as invited', r.project.people.join() === 'Dara Sok' && (r.project.invited || []).join() === 'Pich Poipet', JSON.stringify(r));
const DK = (await connectAs('dara')).access_token; r = await tool(DK, 'update_task', { id: t.task.id, due: '', time: '10:00' }); ok('a time with no day: it says it wasn’t kept', /needs a due day/.test(r.heads_up), JSON.stringify(r));
mem.gpTasks.tasks.push({ id: 'tk_oo', listId: mem.gpTasks.lists.find((l) => l.scope === 'personal' && l.ownerId === 'st1').id, title: '1:1 with Dara', ooId: 'oo1', ooFor: 'st1', assignees: ['st1'], status: 'open', done: false, by: 'st1', created: '2026-12-30' });
ok('a 1-on-1’s own task never reaches Claude', !JSON.stringify(await tool(K.access_token, 'list_tasks', { whose: 'everyone' })).includes('1:1 with') && /not found/.test((await tool(K.access_token, 'get_task', { id: 'tk_oo' })).err) && /not found/.test((await tool(K.access_token, 'update_task', { id: 'tk_oo', title: 'x' })).err || ''));
ok('a title too long or blank, 21 steps, an endless step: refused, never half saved', /200/.test((await tool(K.access_token, 'update_task', { id: t.task.id, title: 'x'.repeat(201) })).err) && /title/.test((await tool(K.access_token, 'update_task', { id: t.task.id, title: '  ' })).err) &&
  /20 at most/.test((await tool(K.access_token, 'update_task', { id: t.task.id, steps: Array(21).fill('a') })).err) && /200/.test((await tool(K.access_token, 'create_task', { title: 'x', steps: ['y'.repeat(201)] })).err));
mem.gpTasks.tasks.push({ id: 'tk_rq', listId: mem.gpTasks.tasks.find((z) => z.title === 'One').listId, title: 'Asked', assignees: ['st1'], status: 'request', done: false, by: 'st1', created: '2026-12-30' });
ok('finishing something not accepted yet: it says it isn’t finished', /hasn’t accepted/.test((await tool(K.access_token, 'update_task', { id: 'tk_rq', done: true })).heads_up));
ok('an issue already settled says so', /already settled: Buy a bigger one/.test((await tool(K.access_token, 'solve_issue', { id: mem.projects.issues[0].id, decision: 'No' })).err));
await tool(K.access_token, 'create_rock', { title: 'Grow', team: 'me' }); await tool(K.access_token, 'create_rock', { title: 'Grow ' }); await tool(K.access_token, 'create_rock', { title: 'Grow' });
ok('the same words for me and for the Cafe are two rocks, not one or three', mem.rocks.rocks.filter((z) => z.title === 'Grow').length === 2, mem.rocks.rocks.filter((z) => z.title === 'Grow').length);
mem.gpTasks.tasks.find((z) => z.title === 'Call mum').created = '2026-12-30T00:00:00Z'; ok('the same task again: it says no second one was made', /no second one/.test((await tool(K.access_token, 'create_task', { title: 'Call mum' })).heads_up));
ok('odd input is an answer, not a crash', (await rpc(K.access_token, 'tools/call', { name: { toString: 1 } })).j.error.code === -32602);
ok('words too long are refused, not cut', /1200/.test((await tool(K.access_token, 'update_project', { id: PID, note: 'x'.repeat(1300) })).err)); await tool(K.access_token, 'update_project', { id: PID, note: 'y'.repeat(500) });
ok('… and a long note in a list says it is cut', /\[cut/.test((await tool(K.access_token, 'list_projects', { team: 'Cafe' })).projects.find((z) => z.id === PID).note));
mem.projects.projects.push({ id: 'pj_far', campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', owner: 'pp1', title: 'Far away', status: 'todo', by: 'pp1', at: '2026-12-01' });
const AK = (await connectAs('anna')).access_token; ok('an admin sees their own campus unless they ask for the other', !JSON.stringify(await tool(AK, 'list_projects')).includes('Far away') && JSON.stringify(await tool(AK, 'list_projects', { campus: 'poipet' })).includes('Far away'));

/* ---------- saying no, in words ---------- */
r = await tool(K.access_token, 'create_task', { title: 'x', give_to: ['dara'] }); ok('two Daras: it asks which', /More than one person/.test(r.err) && /Dara Chan/.test(r.err), r.err);
ok('nobody by that name', /Nobody on staff/.test((await tool(K.access_token, 'create_task', { title: 'x', give_to: ['Zed'] })).err));
ok('a day that isn’t one, a time that isn’t one, a field it hasn’t got, nothing to change', /real day/.test((await tool(K.access_token, 'create_task', { title: 'x', due: '2027-02-31' })).err) && /HH:MM/.test((await tool(K.access_token, 'create_task', { title: 'x', due: '2027-02-01', time: '9pm' })).err) &&
  /not something/.test((await tool(K.access_token, 'create_task', { title: 'x', who: 'me' })).err) && /what to change/.test((await tool(K.access_token, 'update_project', { id: PID })).err));
ok('an unknown tool is an error of the protocol', (await tool(K.access_token, 'delete_everything')).rpcErr.code === -32602);
const KP = (await connectAs('darac')).access_token;
ok('someone in another ministry can’t see or change it', /not found|cannot see/.test((await tool(KP, 'get_project', { id: PID })).err) && !!(await tool(KP, 'update_project', { id: PID, title: 'Mine now' })).err && mem.projects.projects.find((z) => z.id === PID).title === 'New menu');
ok('… nor put a project in another team', /not allowed/.test((await tool(KP, 'create_project', { title: 'Sneak', team: 'Cafe' })).err || ''));
ok('another’s own Inbox stays theirs', !JSON.stringify(await tool(KP, 'list_tasks', { whose: 'everyone' })).includes('Call mum') && !JSON.stringify(await tool((await connectAs('anna')).access_token, 'list_tasks', { whose: 'everyone' })).includes('Call mum'));
ok('the key opens nothing at the app’s own door', (await (await fetch(BASE + '/.netlify/functions/api', { method: 'POST', body: JSON.stringify({ fn: 'getMyBoot', args: ['sopheap', K.access_token] }) })).json()).err === 'auth');
const run = (fn, args) => api.connectRun({ id: 'ad1', username: 'anna' }, fn, args);
ok('only the named calls, whoever it is', (await run('adminListStaff', [])).err === 'not_through_claude' && (await run('deleteProject', [PID])).err === 'not_through_claude' && (await run('changePin', ['9999'])).err === 'not_through_claude');

/* ---------- coming back, turning off ---------- */
const refresh = (tok, more) => form(Object.assign({ grant_type: 'refresh_token', refresh_token: tok, client_id: CID }, more || {}));
const gid = K.access_token.split('_')[1];
mem['mcpGrant:' + gid].keys.forEach((k) => { k.exp = Date.now() - 1; }); ok('after an hour the key stops', (await rpc(K.access_token, 'ping')).s === 401);
let K2 = (await refresh(K.refresh_token)).j; ok('… and is renewed, both changing', K2.access_token && K2.refresh_token !== K.refresh_token && (await rpc(K2.access_token, 'ping')).s === 200);
let K3 = (await refresh(K.refresh_token)).j; ok('the same renewal twice at once: both answers stay good', !!K3.access_token && (await rpc(K2.access_token, 'ping')).s === 200 && (await rpc(K3.access_token, 'ping')).s === 200);
ok('a renewal for another app is refused', (await refresh(K3.refresh_token, { client_id: 'gpcl_' + 'b'.repeat(24) })).s === 400);
let K4 = (await refresh(K3.refresh_token)).j; K4 = K4.access_token ? K4 : {}; mem['mcpGrant:' + gid].was.forEach((z) => { z.at -= 61 * 60000; }); await refresh(K4.refresh_token);
ok('an old one used much later ends the connection: someone has a copy', (await refresh(K3.refresh_token)).j.error === 'invalid_grant' && (await rpc(K4.access_token, 'ping')).s === 401 && !mem['mcpGrant:' + gid]);
K = await connectAs('dara'); { const g = () => mem['mcpGrant:' + K.access_token.split('_')[1]], later = (h) => g().was.forEach((z) => { z.at -= h * 36e5; });
  await refresh(K.refresh_token); later(9); const L = (await refresh(K.refresh_token)).j; ok('an answer lost, asked again hours later: still connected', !!L.access_token);
  let cur = L; for (let i = 0; i < 3; i++) { cur = (await refresh(cur.refresh_token)).j; later(1.1); }
  ok('… but the first key, after the real one has gone on, ends it: a copy can’t trail along', !!cur.refresh_token && (await refresh(K.refresh_token)).s === 400 && !g()); }
K = await connectAs('dara'); { const a1 = (await refresh(K.refresh_token)).j, six = []; for (let i = 0; i < 5; i++) six.push((await refresh(K.refresh_token)).j);
  ok('six renewals at the same moment: every answer works', (await Promise.all([a1].concat(six).map((z) => rpc(z.access_token, 'ping')))).every((z) => z.s === 200));
  for (let i = 0; i < 9; i++) await refresh(K.refresh_token);
  ok('a copy can’t quietly push the real one out: the real one’s next turn ends it for both', (await refresh(a1.refresh_token)).s === 400 && !mem['mcpGrant:' + K.access_token.split('_')[1]]); }
x = await allow('sopheap'); blobs.__f.refuse = 'staff'; r = await swap(x.code, x.a); blobs.__f.refuse = ''; ok('a busy moment says try again, and the same code then works', r.s === 503 && (await swap(x.code, x.a)).s === 200, r.s);
K = await connectAs('sopheap'); mem['mcpGrant:' + K.access_token.split('_')[1]].lastAt -= 91 * 864e5; ok('unused for 90 days it is over', (await refresh(K.refresh_token)).j.error === 'invalid_grant');
K = await connectAs('sopheap'); const me = () => mem.staff.find((z) => z.id === 'st1');
let b = await app('getMyBoot', ['sopheap', '1234']); ok('my own card lists what is connected, nobody else’s does', b.staff.mcp.length >= 1 && b.staff.mcp[0].client === 'Claude' && !JSON.stringify(b.roster).includes('"mcp"') && !JSON.stringify(b).includes('gpa_'));
r = await app('connectOff', ['sopheap', '1234', K.access_token.split('_')[1]]); ok('Turn it off ends it at once', r.ok && (await rpc(K.access_token, 'ping')).s === 401 && (await refresh(K.refresh_token)).s === 400);
K = await connectAs('sopheap'); await app('connectOff', ['dara', '1234', K.access_token.split('_')[1]]);
ok('someone else can’t turn mine off', (await rpc(K.access_token, 'ping')).s === 200, mem['mcpGrant:' + K.access_token.split('_')[1]] ? '' : 'the grant was dropped');
me().active = false; ok('someone who left: it stops at once', (await rpc(K.access_token, 'ping')).s === 401); me().active = true;
await app('adminResetPin', ['anna', '1234', 'st1', '1234']); ok('an admin’s PIN reset ends it too', (await rpc(K.access_token, 'ping')).s === 401);
for (let i = 0; i < 6; i++) K = await connectAs('dara'); ok('five at most, the oldest goes', mem.staff.find((z) => z.id === 'st2').mcp.length === 5);
const pich = await connectAs('pich'); mem['mcpGrant:' + pich.access_token.split('_')[1]].resource = 'https://other.example/mcp'; ok('a key made for another site opens nothing here', (await rpc(pich.access_token, 'ping')).s === 401);

blobs.__f.refuse = 'loginTry:pich'; r = await app('connectInfo', ['pich', '1234', ask().q]); blobs.__f.refuse = ''; ok('when tries come too fast to count, none goes through uncounted — not even the right PIN', !r.me, JSON.stringify(r));

/* ---------- the pages ---------- */
const browser = await chromium.launch({ executablePath: CHROMIUM }), errors = [], SHOTS = process.env.CN_SHOTS;
const open = async (o) => { const ctx = await browser.newContext(Object.assign({}, devices['iPhone 13'], { timezoneId: 'Asia/Phnom_Penh' }, o.small ? { viewport: { width: 320, height: 640 } } : {}, o.dark ? { colorScheme: 'dark' } : {})), page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message)); page.on('dialog', (d) => d.accept());
  await page.route(/^https:/, (rt) => rt.request().url().indexOf(BACK) === 0 ? rt.fulfill({ status: 200, contentType: 'text/html', body: 'back at Claude' }) : rt.abort());
  if (o.user) await page.addInitScript((a) => { localStorage.setItem('gp-staff', JSON.stringify({ user: a.u, pin: '1234' })); if (a.km) localStorage.setItem('gp-lang', 'km'); }, { u: o.user, km: !!o.km }); return { ctx, page }; };
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: SHOTS + '/' + name + '.png', fullPage: true }); };
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
{
  const { ctx, page } = await open({ user: 'dara' }), a = ask();
  await page.goto(BASE + '/connect.html?' + new URLSearchParams(a.q)); await page.waitForSelector('#cnYes');
  ok('signed in already: it says who, and asks', (await page.textContent('#cnMe')) === 'Dara Sok' && !(await page.$('#cnAdmin'))); await shot(page, 'allow');
  await page.click('#cnYes'); await page.waitForURL((u) => u.href.indexOf(BACK) === 0);
  ok('Allow → back at Claude with a code that works', !!(await swap(new URL(page.url()).searchParams.get('code'), a)).j.access_token); await ctx.close();
}
{
  const { ctx, page } = await open({ small: true, dark: true }), a = ask();
  await page.goto(BASE + '/connect.html?' + new URLSearchParams(a.q)); await page.waitForSelector('#cnUser'); await shot(page, 'signin');
  await page.fill('#cnUser', 'anna'); await page.fill('#cnPin', '9999'); await page.click('#cnForm button'); await page.waitForSelector('.err');
  ok('not signed in: it asks, and says when the PIN is wrong', /didn’t work/.test(await page.textContent('.err')) && (await page.inputValue('#cnUser')) === 'anna');
  await page.fill('#cnPin', '1234'); await page.click('#cnForm button'); await page.waitForSelector('#cnYes'); await shot(page, 'admin');
  ok('an admin is told what that means; nothing runs off a small phone', !!(await page.$('#cnAdmin')) && !(await wide(page)));
  ok('… and the sign-in typed there isn’t left in the browser', await page.evaluate(() => localStorage.length === 0 && sessionStorage.length === 0));
  await page.click('#cnNo'); await page.waitForURL((u) => u.href.indexOf(BACK) === 0); const q = new URL(page.url()).searchParams;
  ok('Don’t allow → back at Claude, refused', q.get('error') === 'access_denied' && q.get('state') === 'st&1' && !q.get('code')); await ctx.close();
}
{
  const { ctx, page } = await open({ user: 'dara' });
  await page.goto(BASE + '/connect.html?' + new URLSearchParams(ask({ redirect_uri: 'https://evil.example/cb' }).q)); await page.waitForSelector('#cnBad');
  ok('sent from somewhere else: no Allow, and no way back there', !(await page.$('#cnYes')) && !(await page.$('#cnNo')) && (await page.inputValue('#cnUrl')) === MCP); await shot(page, 'bad');
  await page.goto(MCP); await page.waitForSelector('#cnBad'); ok('opening the address itself says what it is for', true); await ctx.close();
}
for (const km of [false, true]) {
  const { ctx, page } = await open({ user: km ? 'pich' : 'dara', km, small: km });
  await page.goto(BASE + '/teams.html'); await page.waitForSelector('nav.bottom button'); await page.waitForTimeout(700);
  await page.evaluate(() => { S.view = 'profile'; render(); }); await page.waitForSelector('#claudeCard');
  if (!km) {
    const c = await page.$$eval('[data-claudeconn]', (l) => l.length);
    ok('Profile lists each Claude connected, with the address to copy', c === 5 && (await page.inputValue('#claudeUrl')) === MCP);
    await page.click('[data-claudeconnoff]'); await page.waitForFunction(() => document.querySelectorAll('[data-claudeconn]').length === 4); ok('… Turn it off takes one away', mem.staff.find((z) => z.id === 'st2').mcp.length === 4);
    await page.click('#claudeHow summary'); await page.evaluate(() => { navigator.share = (x) => { window._sent = x.text; return Promise.resolve(); }; }); await page.click('#claudeSend');
    ok('… and sends the steps to a teammate, with nothing of mine in them', await page.evaluate(() => /\/mcp/.test(window._sent) && /Allow/.test(window._sent) && !/dara/i.test(window._sent)));
  }
  if (km) ok('in Khmer the steps are Khmer, and fit a small phone', /[ក-៿]/.test(await page.$eval('#claudeHow p', (e) => e.textContent)) && !(await wide(page)));
  if (SHOTS) await (await page.$('#claudeCard')).screenshot({ path: SHOTS + '/card' + (km ? '-km' : '') + '.png' }); await ctx.close();
}
ok('no page errors', !errors.length, errors.join(' | '));
await browser.close(); srv.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
