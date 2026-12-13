/* Community Service counts itself (Dec 2026): local outreach, invite QR scans and Community Night invites become Evangelism's
   and Community Night's numbers (tool:cs), never over a typed number. */
import { REPO, tmpDir } from './env.mjs';
import fs from 'node:fs';
import vm from 'node:vm';

const TMP = tmpDir('csauto');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', [
  'const mem={};',
  'export function getStore(){ return {',
  '  get: async (k)=> (k in mem)?JSON.parse(JSON.stringify(mem[k])):null,',
  '  setJSON: async (k,v)=>{ mem[k]=JSON.parse(JSON.stringify(v)); },',
  '  delete: async (k)=>{ Reflect.deleteProperty(mem, k); },',
  '};}',
  'export const __mem=mem;'].join('\n'));
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) if (f.endsWith('.js')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__mem;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
}
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(new Date());
mem.staff = []; mem.candidates = [];
mem['localOut:siemreap'] = { events: [], sign: {}, res: { ['ev1|' + today]: { reached: 12, salv: 2, note: '' }, ['ev2|' + today]: { reached: 5 } },
  logs: [{ id: 'g1', date: today, min: 'Community Service|Cafe', nums: { reached: 3, salv: 1 } }] };
mem['localOut:poipet'] = { events: [], sign: {}, res: { ['ev9|' + today]: { reached: 4 } }, logs: [] };
mem.evRefs = { by: {}, refs: { r1: { kind: 'staff', id: 's1', campus: 'siemreap' }, r2: { kind: 'staff', id: 's2', campus: 'poipet' } } };
mem.evScans = { refs: { r1: { n: 7, days: { [today]: 7 } }, r2: { n: 2, days: { [today]: 2 } } } };
mem['cnInv:siemreap'] = { inv: [{ id: 'i1', date: today, count: 5, came: 3 }, { id: 'i2', date: today, count: 2, came: null }], door: {} };
await api.runDtsSync();
const E = () => mem.entries || [];
const v = (campus, dept, min, m) => E().filter((r) => r.campus === campus && r.dept === dept && r.ministry === min && r.metric === m).reduce((a, r) => a + Number(r.value), 0);
ok('Siem Reap: three outreaches (two on the calendar, one logged), under Community Service', v('siemreap', 'Community Service', 'Evangelism', 'Local Outreaches Held') === 3, E());
ok('people reached and salvations added up', v('siemreap', 'Community Service', 'Evangelism', 'People Reached in Local Outreach') === 20 && v('siemreap', 'Community Service', 'Evangelism', 'Salvations in Local Outreach') === 3);
ok('QR scans by campus', v('siemreap', 'Community Service', 'Evangelism', 'Invite QR Scans') === 7 && v('poipet', 'Leadership Development', 'Evangelism', 'Invite QR Scans') === 2);
ok('Poipet\'s Evangelism stays in Leadership Development', v('poipet', 'Leadership Development', 'Evangelism', 'People Reached in Local Outreach') === 4);
ok('Community Night: invited and who came', v('siemreap', 'Community Service', 'Community Night', 'People Invited') === 7 && v('siemreap', 'Community Service', 'Community Night', 'Invited Who Came') === 3);
ok('every row is the tool\'s', E().every((r) => r.by === 'tool:cs'));
const typed = E().find((r) => r.metric === 'People Invited'); typed.by = 'st_x'; typed.value = 40;
mem['cnInv:siemreap'].inv = [];
await api.runDtsSync();
ok('a typed number stays', E().some((r) => r.metric === 'People Invited' && r.value === 40));
ok('a row with nothing behind it goes', !E().some((r) => r.metric === 'Invited Who Came'));
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(REPO + '/public/taxonomy.js', 'utf8') + ';this.autoMetricsFor=autoMetricsFor;this.getDepartments=getDepartments;', ctx);
const src = fs.readFileSync(REPO + '/netlify/functions/api.js', 'utf8');
const srv = Function('return ' + src.match(/const CS_AUTO = (\{[\s\S]*?\});/)[1])();
ok('the page names the same numbers', JSON.stringify(ctx.autoMetricsFor('siemreap', 'Community Service', 'Evangelism')) === JSON.stringify(srv.Evangelism) && JSON.stringify(ctx.autoMetricsFor('poipet', 'Leadership Development', 'Community Night')) === JSON.stringify(srv['Community Night']));
ok('the numbers are in both ministries\' lists', srv.Evangelism.every((m) => ctx.getDepartments('siemreap')['Community Service'].Evangelism.includes(m)) && srv['Community Night'].every((m) => ctx.getDepartments('poipet')['Leadership Development']['Community Night'].includes(m)));
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
