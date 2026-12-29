/* The finance tool's Other attachments (api.js — fin2AttUpload, fin2AttGet, fin2AttEdit; the list rides on fin2Get).

   The Finances office adds any other report — a PDF, a photo, an Excel sheet — in parts; whoever opens
   Finances (the office, Campus Leadership) reads the list and opens a file; anyone else is refused.
   Only kinds of files people read are taken; a removed file's parts go too. All files are made up. */
import { tmpDir } from './env.mjs';
import { REPO } from './env.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';

const TMP = tmpDir('fin2att');
fs.mkdirSync(TMP + '/node_modules/@netlify/blobs', { recursive: true });
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/index.js', `
const stores={};
export function getStore(o){
  const name=(typeof o==='string') ? o : o.name;
  const mem=stores[name]||(stores[name]=new Map());
  return {
    get: async (k,opt)=>{ if(!mem.has(k)) return null; const v=mem.get(k); return (opt&&opt.type==='text') ? v : JSON.parse(v); },
    set: async (k,v)=>{ mem.set(k, String(v)); },
    setJSON: async (k,v)=>{ mem.set(k, JSON.stringify(v)); },
    delete: async (k)=>{ mem.delete(k); },
    list: ()=>({ [Symbol.asyncIterator]: async function*(){ yield { blobs: [...mem.keys()].map(key=>({key})), directories: [] }; } })
  };
}
export const __stores=stores;
`);
fs.writeFileSync(TMP + '/node_modules/@netlify/blobs/package.json', JSON.stringify({ name: '@netlify/blobs', version: '0.0.0', type: 'module', main: 'index.js' }));
fs.writeFileSync(TMP + '/package.json', JSON.stringify({ type: 'module' }));
for (const f of fs.readdirSync(REPO + '/netlify/functions')) fs.copyFileSync(REPO + '/netlify/functions/' + f, TMP + '/' + f);
process.env.GP_LEADER_CODE = 'leadercode';
const blobs = await import(TMP + '/node_modules/@netlify/blobs/index.js');
const api = await import(TMP + '/api.js');
const mem = blobs.__stores['gp-data'] || (blobs.getStore({ name: 'gp-data' }), blobs.__stores['gp-data']);

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const mkHash = (pin, salt) => crypto.createHash('sha256').update(salt + ':' + String(pin), 'utf8').digest('hex');
const withPin = (s) => ({ ...s, pinSalt: s.id, pinHash: mkHash('1234', s.id) });
await blobs.getStore({ name: 'gp-data' }).setJSON('staff', [
  withPin({ id: 'st_fin', name: 'Bopha Keo', username: 'bopha', campus: 'poipet', dept: 'Skills Training', ministry: 'Finances', active: true }),
  withPin({ id: 'st_fin2', name: 'Lina Ros', username: 'lina', campus: 'poipet', dept: 'Skills Training', ministry: 'Kitchen', ministries: ['Skills Training|Finances'], active: true }),
  withPin({ id: 'st_cd', name: 'Mark Hill', username: 'mark', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', active: true }),
  withPin({ id: 'st_dl', name: 'Sophea Lim', username: 'sophea', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Community Service', active: true }),
  withPin({ id: 'st_dara', name: 'Dara Sok', username: 'dara', campus: 'poipet', dept: 'Community Service', ministry: 'Cafe', active: true }),
  withPin({ id: 'st_vanna', name: 'Vanna Chan', username: 'vanna', campus: 'poipet', dept: 'Youth Education', ministry: 'Kids Club', active: true }),
  withPin({ id: 'st_pich', name: 'Srey Pich', username: 'pich', campus: 'poipet', dept: 'Youth Education', ministry: 'Kids Club', active: true }),
  withPin({ id: 'st_sr', name: 'Tom Ray', username: 'tom', campus: 'siemreap', dept: 'Campus Leadership', ministry: 'Campus Director', active: true }),
  withPin({ id: 'st_team', name: 'Team Member', username: 'tm', campus: 'siemreap', kind: 'applicant', teamMember: { candId: 'c1', key: 'm1' }, active: true }),
  withPin({ id: 'st_wait', name: 'Waiting Person', username: 'wt', campus: 'poipet', active: false, awaiting: true }),
  withPin({ id: 'st_admin', name: 'Ada Min', username: 'ada', campus: 'poipet', dept: 'Campus Leadership', ministry: 'Campus Director', active: true, isAdmin: true })
]);
async function call(fn, args) { const res = await api.default({ method: 'POST', json: async () => ({ fn, args }), headers: new Map() }, {}); return res.json(); }
const U = (u) => [u, '1234'];
const st1 = { bal: [{ asOf: '2026-11-16', aba: 50000, us: 20000, cash: 1671.15, at: 1 }], incomes: [], expenses: [], published: {}, junk: 'x' };

// who may read

const b64 = (txt) => Buffer.from(txt).toString('base64');
let r = await call('fin2Get', [...U('bopha')]);
ok('fin2Get carries an empty list of attachments', r.ok && Array.isArray(r.att) && r.att.length === 0);

r = await call('fin2AttUpload', [...U('bopha'), '', { title: 'Audit 2026', date: '2026-12-01', note: 'From the auditor', name: 'audit.pdf', mime: 'application/pdf', size: 9 }, 0, 1, b64('%PDF-1.4 x'), '']);
ok('the office adds a PDF in one part', r.ok && r.done && r.att.length === 1 && r.att[0].title === 'Audit 2026' && r.att[0].mime === 'application/pdf', JSON.stringify(r).slice(0, 120));
const pdfId = r.att[0].id;
ok('the list is kept apart from the finance document', mem.has('fin2att:poipet') && !mem.has('fin2:poipet'));

// a file in three parts
const whole = b64('col1,col2\n1,2\n3,4\n'), parts = [whole.slice(0, 8), whole.slice(8, 16), whole.slice(16)];   // one file cut at whole groups of 4, as the page does
r = await call('fin2AttUpload', [...U('bopha'), '', { name: 'Budget.xlsx', size: 30 }, 0, 3, parts[0], '']);
const up = r.id;
ok('part 1 of 3 is taken, and it asks for the next', r.ok && !r.done && r.next === 1 && !!up);
r = await call('fin2AttUpload', [...U('bopha'), '', null, 2, 3, parts[2], up]);
ok('a part out of order is refused', !r.ok && r.err === 'out_of_order');
r = await call('fin2AttUpload', [...U('mark'), '', null, 1, 3, parts[1], up]);
ok('someone else cannot carry on another person’s upload', !r.ok);
r = await call('fin2AttUpload', [...U('bopha'), '', null, 1, 3, parts[1], up]);
r = await call('fin2AttUpload', [...U('bopha'), '', null, 2, 3, parts[2], up]);
ok('the last part finishes it: an Excel file, titled from its name', r.ok && r.done && r.att[0].title === 'Budget' && r.att[0].parts === 3 && /spreadsheetml/.test(r.att[0].mime));
const xId = r.att[0].id;
ok('the half-sent note is gone', !mem.has('fin2attu:' + xId));

r = await call('fin2AttUpload', [...U('bopha'), '', { name: 'run.exe' }, 0, 1, b64('MZ'), '']);
ok('a program is refused', !r.ok && r.err === 'bad_type');
r = await call('fin2AttUpload', [...U('bopha'), '', { name: 'a.pdf' }, 0, 11, b64('x'), '']);
ok('more than ten parts is refused', !r.ok && r.err === 'too_large');
r = await call('fin2AttUpload', [...U('mark'), '', { name: 'a.pdf' }, 0, 1, b64('x'), '']);
ok('Campus Leadership cannot add one', !r.ok && r.err === 'not_authorized');
r = await call('fin2AttUpload', [...U('dara'), '', { name: 'a.pdf' }, 0, 1, b64('x'), '']);
ok('ordinary staff cannot add one', !r.ok && r.err === 'not_authorized');

// reading
r = await call('fin2Get', [...U('mark')]);
ok('Campus Leadership sees the list on fin2Get', r.ok && r.att.length === 2 && r.att.every(a => !a.by));
let got = [];
for (let n = 0; n < 3; n++) { const g = await call('fin2AttGet', [...U('mark'), '', xId, n]); got.push(g.ok ? g.data : ''); }
ok('Campus Leadership opens the file, part by part, exactly as sent', Buffer.from(got.join(''), 'base64').toString() === 'col1,col2\n1,2\n3,4\n');
r = await call('fin2AttGet', [...U('dara'), '', pdfId, 0]);
ok('ordinary staff cannot open one', !r.ok && r.err === 'not_authorized');
r = await call('fin2AttGet', [...U('tom'), 'poipet', pdfId, 0]);
ok('the other campus’s leadership reads its own campus only', !r.ok);
r = await call('fin2AttGet', [...U('ada'), 'poipet', pdfId, 0]);
ok('an admin opens it', r.ok && r.name === 'audit.pdf');

// editing and removing
r = await call('fin2AttEdit', [...U('mark'), '', pdfId, null]);
ok('Campus Leadership cannot remove one', !r.ok && r.err === 'not_authorized');
r = await call('fin2AttEdit', [...U('bopha'), '', pdfId, { title: 'Audit 2026 (final)' }]);
ok('the office renames one', r.ok && r.att.find(a => a.id === pdfId).title === 'Audit 2026 (final)');
r = await call('fin2AttEdit', [...U('bopha'), '', xId, null]);
ok('the office removes one, and its parts go', r.ok && r.att.length === 1 && !mem.has('fin2attp:' + xId + ':0') && !mem.has('fin2attp:' + xId + ':2'));
r = await call('fin2AttGet', [...U('bopha'), '', xId, 0]);
ok('a removed file cannot be opened', !r.ok && r.err === 'not_found');

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
