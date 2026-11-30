/* The HR page in the browser.

   Drives the real page as an admin: the HR item in the menu with its
   renewals badge; the home page's tiles, the renewals-due list and the
   status chips; a person's page with their contracts, adding a renewal,
   attaching a file, and archiving; a staff member without HR never sees
   the menu item. */
import { PUBLIC, CHROMIUM } from './env.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = req.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(PUBLIC, p);
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  res.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(4489, r));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok   ' + name + (extra !== undefined ? '  → ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra !== undefined ? '  → ' + extra : '')); }
}
const Y = new Date().getFullYear(), M = new Date().getMonth() + 1;
const ym = (y, m) => { while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + '-' + ('0' + m).slice(-2); };
const base = { campus: 'siemreap', photo: '', mentorId: '', isAdmin: false, leads: [], active: true, archived: null, contracts: [], joined: '', hr: false, staffType: 'ministry' };
const ADMIN = { ...base, id: 'st_admin', name: 'Uriah Lyford', username: 'uriah', dept: 'Campus Leadership', ministry: 'Campus Director', role: 'Director', isAdmin: true, staffType: 'campus' };
const DARA = { ...base, id: 'st_dara', name: 'Dara Pen', username: 'dara', dept: 'Community Service', ministry: 'Cafe', role: 'Barista' };
let staff = [ADMIN,
  { ...base, id: 'st_1', name: 'Andrew Lee', username: 'andrew', dept: 'Community Service', ministry: 'Cafe', role: 'Base Leader', contracts: [{ id: 'c1', signed: ym(Y - 5, M + 1), years: 5, notes: 'first term', files: [{ id: 'f1', name: 'contract 2021.pdf', mime: 'application/pdf', size: 245000 }] }] },
  { ...base, id: 'st_2', name: 'Sreilea Chan', username: 'spicy', dept: 'Community Service', ministry: 'Cafe', contracts: [{ id: 'c2', signed: ym(Y - 3, M - 1), years: 2, files: [] }] },   // ran out about 13 months ago
  DARA,
  { ...base, id: 'st_4', name: 'Tinh Vong', username: 'tinh', dept: 'Youth Education', ministry: 'GP Media', joined: '2022', staffType: '' },
  { ...base, id: 'st_5', name: 'Sokna Non', username: 'sokna', dept: 'Community Service', ministry: 'Cafe', active: false, archived: { at: '2026-07-16', reason: 'Finished term', by: 'st_admin' } },
];

const browser = await chromium.launch({ executablePath: CHROMIUM });
async function open(who, query, waitFor) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 } });
  const page = await ctx.newPage();
  const errors = [], sent = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.googleapis|ERR_CERT|ERR_CONNECTION/.test(m.text())) errors.push('console: ' + m.text()); });
  await ctx.route('**/.netlify/functions/api', r => {
    const b = JSON.parse(r.request().postData() || '{}'); sent.push(b);
    let out = { ok: true };
    const find = id => staff.find(x => x.id === id);
    if (b.fn === 'getMyBoot') out = { ok: true, staff: who, profile: {}, roster: staff.filter(s => s.active), logs: [], habits: null, mentees: [], mentorRequests: [], goals: [], checkins: [], ministry: null, personal: { ok: true, entries: {} },
      trips: { ok: true, trips: [], totals: {}, reasons: { work: [], personal: [] }, hasMentor: false }, tripRequests: [], base: { leader: false, entries: {}, okrs: [], survey: [], metricOverrides: [] }, hrDue: who.isAdmin ? 2 : null, required: who.required || null };
    else if (b.fn === 'getData') out = { entries: {}, okrs: [], survey: [] };
    else if (b.fn === 'hrList') out = { ok: true, staff, legalDocs: [{ id: 'photo', title: 'Photo Release Form' }, { id: 'child', title: 'Child Protection Agreement — YWAM Siem Reap' }] };
    else if (b.fn === 'hrSendContract') { const p = find(b.args[2]); p.contracts = p.contracts.filter(c => c.id !== 'cdig').concat([{ id: 'cdig', signed: b.args[3].from, years: b.args[3].years, files: [], digital: { status: 'awaiting_staff', sentAt: '2026-10-09T01:00:00Z', linkToken: 'abc123def4567890abc123def4567890' } }]); out = { ok: true, staff: p, contractId: 'cdig' }; }
    else if (b.fn === 'myContract') out = who.myc || { ok: false };
    else if (b.fn === 'mySaveStart') out = { ok: true, staff: { ...who.myc.me, ywamSince: b.args[2].ywamSince } };
    else if (b.fn === 'hrLegalPdf' || b.fn === 'hrContractPdf') out = { ok: true, name: 'signed.pdf', mime: 'application/pdf', dataUrl: 'data:application/pdf;base64,JVBERi0xLjQ=' };
    else if (b.fn === 'hrSaveStart') { const p = find(b.args[2]); const d = b.args[3]; if (d.ywamSince !== undefined) p.ywamSince = d.ywamSince === '' ? null : d.ywamSince; if (d.baseSince !== undefined) p.baseSince = d.baseSince; if (d.starts) { p.starts = { ...(p.starts || {}), ...d.starts }; Object.keys(p.starts).forEach(k => { if (!p.starts[k]) delete p.starts[k]; }); p.baseSince = p.starts[p.campus] || ''; } out = { ok: true, staff: p }; }
    else if (b.fn === 'hrSaveContract') { const p = find(b.args[2]); const c = b.args[3]; if (c.ywamSince !== undefined) p.ywamSince = c.ywamSince === '' ? null : c.ywamSince; const rec = { id: c.id || 'c_new', signed: c.signed, years: c.years, notes: c.notes, campus: c.campus, files: [] }; p.contracts = p.contracts.filter(x => x.id !== rec.id).concat([rec]).sort((a, b2) => a.signed < b2.signed ? -1 : 1); out = { ok: true, staff: p }; }
    else if (b.fn === 'hrUploadFile') { const p = find(b.args[2]); const c = p.contracts.find(x => x.id === b.args[3]); const meta = { id: 'f_new', name: b.args[4], mime: b.args[5], size: Math.floor(b.args[6].length * 3 / 4) }; c.files = c.files.concat([meta]); out = { ok: true, staff: p, file: meta }; }
    else if (b.fn === 'hrGetFile') out = { ok: true, id: b.args[2], name: 'contract 2021.pdf', mime: 'application/pdf', dataUrl: 'data:application/pdf;base64,JVBERi0xLjQ=' };
    else if (b.fn === 'hrArchive') { const p = find(b.args[2]); p.active = false; p.archived = { at: b.args[3].at, reason: b.args[3].reason, by: 'st_admin' }; out = { ok: true, staff: p }; }
    else if (b.fn === 'hrUnarchive') { const p = find(b.args[2]); p.active = true; p.archived = null; out = { ok: true, staff: p }; }
    else if (/^getMy/.test(b.fn)) out = { ok: true, logs: [], goals: [], checkins: [], mentees: [], requests: [] };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
  });
  await page.addInitScript(u => localStorage.setItem('gp-staff', JSON.stringify({ user: u, pin: '1234' })), who.username);
  await page.goto('http://localhost:4489/teams.html' + (query || ''), { waitUntil: 'load' });
  await page.waitForSelector(waitFor || '.hero', { timeout: 15000 });
  await page.waitForTimeout(500);
  return { ctx, page, errors, sent };
}
const chipsOf = (page) => page.evaluate(() => [].map.call(document.querySelectorAll('#hrList [data-hrrow]'), r => r.querySelector('.rowName').textContent.trim() + '=' + r.querySelector('.hrChip').textContent.trim()));

console.log('=== the menu ===');
{
  const { ctx, page, errors } = await open(DARA);
  await page.click('#menuBtn');
  await page.waitForTimeout(300);
  ok('a staff member without HR sees no HR item in the menu', await page.$('[data-menu-item="hr"]') === null);
  await ctx.close();
}
{
  const { ctx, page, errors, sent } = await open(ADMIN);
  await page.click('#menuBtn');
  await page.waitForTimeout(300);
  const label = await page.evaluate(() => (document.querySelector('[data-menu-item="hr"] .drawerLabel') || {}).textContent || '');
  ok('an admin sees HR in the menu, with the renewals-due count from boot', /HR/.test(label) && /2/.test(label), label);
  await page.click('[data-menu-item="hr"]');
  await page.waitForTimeout(800);

  console.log('\n=== the HR home ===');
  ok('opening it loads the staff list once', sent.filter(x => x.fn === 'hrList').length === 1);
  const tiles = await page.evaluate(() => [].map.call(document.querySelectorAll('.mmTile'), t => t.querySelector('.mmTileName').textContent.trim() + '=' + t.querySelector('.mmTileNum').textContent.trim()));
  ok('tiles: active staff, contracts on file, renewals due, archived', JSON.stringify(tiles) === JSON.stringify(['Active staff=5', 'Contracts on file=2 / 5', 'Renewals due=2', 'Archived=1']), tiles.join(' | '));
  const due = await page.evaluate(() => [].map.call(document.querySelectorAll('#hrDueList [data-hrrow]'), r => r.querySelector('.rowName').textContent.trim()));
  ok('renewals due lists the expired one first, then the one running out', JSON.stringify(due) === JSON.stringify(['Sreilea Chan', 'Andrew Lee']), due.join(','));
  const chips = await chipsOf(page);
  ok('every row carries a short status chip', chips.includes('Andrew Lee=Renew soon') && chips.includes('Sreilea Chan=Expired') && chips.includes('Dara Pen=No contract') && chips.includes('Tinh Vong=No contract'), chips.join(' | '));
  ok('archived people are hidden until asked for', !chips.some(c => /Sokna/.test(c)));
  const names = () => page.evaluate(() => [].map.call(document.querySelectorAll('#hrList [data-hrrow]'), r => r.querySelector('.rowName').textContent.trim()));
  ok('the list goes by contract end: run out first, then renew soon, then the rest, no contract at the bottom', JSON.stringify(await names()) === JSON.stringify(['Sreilea Chan', 'Andrew Lee', 'Dara Pen', 'Tinh Vong', 'Uriah Lyford']), (await names()).join(','));
  const fchips = await page.$$eval('[data-hrstatusf]', bs => bs.map(b => b.textContent.trim()));
  ok('filters with counts: all, expired, renew soon, current, no contract, paper only', JSON.stringify(fchips) === JSON.stringify(['All · 5', 'Expired · 1', 'Renew soon · 1', 'Current · 0', 'No contract · 3', 'Paper only · 2']), fchips.join(' | '));
  ok('each row says whether the contract on file is paper or digital', /📄 Paper/.test(await page.$eval('[data-hrperson="st_1"]', e => e.textContent)) && !/Paper|Digital/.test(await page.$eval('[data-hrperson="st_dara"]', e => e.textContent)));
  await page.click('[data-hrstatusf="expired"]'); await page.waitForTimeout(200);
  ok('Expired shows only who has run out', JSON.stringify(await names()) === JSON.stringify(['Sreilea Chan']));
  await page.click('[data-hrstatusf="none"]'); await page.waitForTimeout(200);
  ok('No contract shows who has none', JSON.stringify(await names()) === JSON.stringify(['Dara Pen', 'Tinh Vong', 'Uriah Lyford']));
  await page.click('[data-hrstatusf="paper"]'); await page.waitForTimeout(200);
  ok('Paper only: who still has to move to the digital contract', JSON.stringify(await names()) === JSON.stringify(['Sreilea Chan', 'Andrew Lee']));
  await page.click('[data-hrstatusf="all"]'); await page.click('[data-hrgroupby="ministry"]'); await page.waitForTimeout(200);
  const groups = await page.evaluate(() => [].map.call(document.querySelectorAll('#hrList [data-hrgroup]'), g => g.getAttribute('data-hrgroup') + ':' + g.querySelector('.mentorLabel').textContent.trim() + ':' + [].map.call(g.querySelectorAll('.rowName'), r => r.textContent.trim()).join('/')));
  ok('By ministry: the same two groups as Admin → Accounts, then whoever is not sorted yet', JSON.stringify(groups) === JSON.stringify(['ministry:Siem Reap ministries · 3:Andrew Lee/Dara Pen/Sreilea Chan', 'campus:YAP and Campus staff · 1:Uriah Lyford', 'unset:Kind of staff not set yet · 1:Tinh Vong']), JSON.stringify(groups));
  await page.click('#hrShowArchived');
  await page.waitForTimeout(300);
  ok('Show archived brings them in, marked', (await chipsOf(page)).includes('Sokna Non=Archived'));
  await page.fill('#hrSearch', 'andrew');
  await page.waitForTimeout(200);
  ok('a search hides the groups with no match', JSON.stringify(await page.evaluate(() => [].map.call(document.querySelectorAll('#hrList [data-hrgroup]'), g => g.style.display === 'none' ? 'hidden' : 'shown'))) === JSON.stringify(['shown', 'hidden', 'hidden']));
  await page.waitForTimeout(200);
  const visible = await page.evaluate(() => [].filter.call(document.querySelectorAll('#hrList [data-hrrow]'), r => r.style.display !== 'none').length);
  ok('the search narrows the list without a request', visible === 1 && sent.filter(x => x.fn === 'hrList').length === 1);
  ok('nothing scrolls sideways', !(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)));

  console.log('\n=== a person ===');
  await page.click('[data-hrperson="st_1"]');
  await page.waitForTimeout(400);
  const person = await page.evaluate(() => ({
    name: document.querySelector('.adminPersonHead .pname').textContent.trim(),
    serving: [].map.call(document.querySelectorAll('.pmeta'), e => e.textContent).join(' | '),
    banner: document.querySelector('.hrBanner').textContent.trim(), bannerClass: document.querySelector('.hrBanner').className,
    contracts: document.querySelectorAll('[data-hrcontract]').length, files: document.querySelectorAll('.hrFile').length,
    addLabel: document.querySelector('#hrAddContract').textContent.trim(),
    archiveBtn: !!document.querySelector('#hrArchive'), search: !!document.querySelector('#hrSearch'),
  }));
  ok('their page: name, how long they have served, since when', person.name === 'Andrew Lee' && /4 yr 11 mo with YWAM GP/.test(person.serving) && /YWAM Siem Reap: since/.test(person.serving), person.serving);
  ok('the banner says the contract is coming up for renewal', /due/.test(person.bannerClass) && /Renew in \d+ days/.test(person.banner) && /5 years/.test(person.banner), person.banner);
  ok('their contract is listed with its attached paper', person.contracts === 1 && person.files === 1);
  ok('the add button offers a renewal, and the archive box is there; the list is not', /renewal/.test(person.addLabel) && person.archiveBtn && !person.search);
  await page.click('[data-hrfileopen="f1"]');
  await page.waitForTimeout(400);
  ok('Open fetches the file by id', sent.some(x => x.fn === 'hrGetFile' && x.args[2] === 'f1'));

  // add a renewal
  await page.click('#hrAddContract');
  await page.waitForTimeout(300);
  await page.click('#hrContractSave');
  await page.waitForTimeout(200);
  ok('saving with nothing filled in is stopped on the page', !sent.some(x => x.fn === 'hrSaveContract'));
  await page.fill('#hr_signed', ym(Y, M + 1));
  await page.fill('#hr_years', '2');
  await page.fill('#hr_notes', 'second term');
  ok('the form names the campus for the contract years, and no longer asks about YWAM', /Years serving in YWAM Siem Reap/.test(await page.$eval('#hrContractForm', e => e.textContent)) && !(await page.$('#hrContractForm #hr_ywamsince')));
  await page.click('#hrContractSave');
  await page.waitForTimeout(600);
  const sv = sent.find(x => x.fn === 'hrSaveContract');
  ok('Save posts the month signed, the years and the note for this person', sv && sv.args[2] === 'st_1' && sv.args[3].signed === ym(Y, M + 1) && sv.args[3].years === 2 && sv.args[3].notes === 'second term' && sv.args[3].ywamSince === undefined, sv && JSON.stringify(sv.args[3]));
  const after = await page.evaluate(() => ({ contracts: document.querySelectorAll('[data-hrcontract]').length, banner: document.querySelector('.hrBanner').className, form: !!document.querySelector('#hrContractForm') }));
  ok('the renewal shows as a second contract and the banner turns green', after.contracts === 2 && /active/.test(after.banner) && !after.form, JSON.stringify(after));
  const sinceBefore = await page.$eval('.adminPersonHead', e => e.textContent);
  ok('a renewal doesn’t move when they started here — still the first contract', /4 yr 11 mo with YWAM GP/.test(sinceBefore) && /YWAM Siem Reap: since .* 4 yr 11 mo/.test(sinceBefore), sinceBefore);

  // the starts, in the profile at the top — each with a small edit
  ok('the profile lines: In YWAM (add the year), Serving YWAM GP, and Siem Reap under it — each with ✏️; Poipet can be added', /Started in YWAM — add the year \(e\.g\. their DTS\)/.test(await page.$eval('#hrYwamSince', e => e.textContent)) && !!(await page.$('#hrYwamSince [data-hrstartedit="ywam"]')) && !!(await page.$('[data-hrperiod="siemreap"] [data-hrstartedit="start:siemreap"]')) && /＋ Add time in YWAM Poipet/.test(await page.$eval('.hrAddCampus', e => e.textContent)) && !(await page.$('#hrStarts')));
  await page.click('[data-hrstartedit="ywam"]'); await page.waitForTimeout(200);
  await page.fill('#hr_start', '2003'); await page.press('#hr_start', 'Enter'); await page.waitForTimeout(500);
  let ss = sent.filter(x => x.fn === 'hrSaveStart').pop();
  ok('✏️ on In YWAM edits just the year, right there', ss && ss.args[2] === 'st_1' && ss.args[3].ywamSince === 2003 && ss.args[3].starts === undefined && /Started in YWAM in 2003/.test(await page.$eval('#hrYwamSince', e => e.textContent)) && !(await page.$('#hrStartBox')), ss && JSON.stringify(ss.args[3]));
  await page.click('[data-hrstartedit="start:siemreap"]'); await page.waitForTimeout(200);
  ok('✏️ on Siem Reap opens a month, filled with where it counts from now', await page.$eval('#hr_start', e => e.value) === ym(Y - 5, M + 1));
  await page.fill('#hr_start', ym(Y + 1, 1)); await page.click('#hrStartSave'); await page.waitForTimeout(300);
  ok('a start month in the future is stopped on the page', sent.filter(x => x.fn === 'hrSaveStart').length === 1);
  await page.fill('#hr_start', ym(Y - 2, 3)); await page.click('#hrStartSave'); await page.waitForTimeout(500);
  ss = sent.filter(x => x.fn === 'hrSaveStart').pop();
  ok('… and saves the month they started in Siem Reap', ss.args[3].starts && ss.args[3].starts.siemreap === ym(Y - 2, 3) && ss.args[3].ywamSince === undefined && /YWAM Siem Reap: since/.test(await page.$eval('[data-hrperiod="siemreap"]', e => e.textContent)));
  await page.click('.hrAddCampus'); await page.waitForTimeout(200);
  await page.fill('#hr_start', ym(Y - 6, 1)); await page.click('#hrStartSave'); await page.waitForTimeout(500);
  ss = sent.filter(x => x.fn === 'hrSaveStart').pop();
  const both = await page.evaluate(() => ({ gp: document.querySelector('#hrGpSince').textContent, per: [].map.call(document.querySelectorAll('[data-hrperiod]'), e => e.getAttribute('data-hrperiod') + ': ' + e.textContent.replace(/\s+/g, ' ').trim()) }));
  ok('＋ Add time in Poipet: Poipet runs until they started in Siem Reap, and YWAM GP counts both', ss.args[3].starts.poipet === ym(Y - 6, 1) && both.per.length === 2 && /^poipet: 📍 YWAM Poipet: Jan \d{4} – Mar \d{4} · 4 yr 2 mo/.test(both.per[0]) && /^siemreap:/.test(both.per[1]) && /6 yr .*with YWAM GP/.test(both.gp) && new RegExp('since Jan ' + (Y - 6)).test(both.gp), JSON.stringify(both));
  {
    /* Naomie's case: DTS in 2018, with YWAM GP since Oct 2021 — two different lines */
    const nao = await page.evaluate(() => {
      const div = document.createElement('div');
      div.innerHTML = hrStartsHtml_({ id: 'st_nao', name: 'Naomie Example', campus: 'siemreap', ywamSince: 2018, joined: '2018', starts: { siemreap: '2021-10' }, contracts: [] });
      const guess = document.createElement('div');
      guess.innerHTML = hrStartsHtml_({ id: 'st_nao2', name: 'Naomie Example', campus: 'siemreap', ywamSince: 2018, joined: '2018', contracts: [] });
      const fromC = document.createElement('div');
      fromC.innerHTML = hrStartsHtml_({ id: 'st_nao3', name: 'Naomie Example', campus: 'siemreap', ywamSince: 2018, joined: '2018', contracts: [{ id: 'c2', signed: '2023-10', years: 2 }, { id: 'c1', signed: '2021-10', years: 2 }] });
      return { ywam: div.querySelector('#hrYwamSince').textContent, gp: div.querySelector('#hrGpSince').textContent, guess: guess.querySelector('#hrGpSince').textContent, fromC: fromC.querySelector('#hrGpSince').textContent };
    });
    ok('started in YWAM and with YWAM GP are said apart: “Started in YWAM in 2018” and “With YWAM GP since Oct 2021”', /Started in YWAM in 2018/.test(nao.ywam) && /e\.g\. their DTS/.test(nao.ywam) && /With YWAM GP since Oct 2021/.test(nao.gp) && !/guess/.test(nao.gp), JSON.stringify(nao));
    ok('… with no start month set, YWAM GP time counts from their earliest contract (Oct 2021), not the profile year', /With YWAM GP since Oct 2021/.test(nao.fromC) && /from their first contract/.test(nao.fromC), nao.fromC);
    ok('… and with no start month and no contract, YWAM GP time is not guessed from their profile year — it waits for the first contract', !/2018/.test(nao.guess) && /counts from their first contract/.test(nao.guess), nao.guess);
  }

  // attach a file to the new contract
  const input = await page.$('[data-hrattach="c_new"]');
  await input.setInputFiles({ name: 'renewal.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 renewal') });
  await page.waitForTimeout(700);
  const up = sent.find(x => x.fn === 'hrUploadFile');
  ok('picking a file uploads it against that contract as base64', up && up.args[2] === 'st_1' && up.args[3] === 'c_new' && up.args[4] === 'renewal.pdf' && up.args[5] === 'application/pdf' && Buffer.from(up.args[6], 'base64').toString() === '%PDF-1.4 renewal', up && JSON.stringify(up.args.slice(2, 6)));
  ok('and it appears under the contract', (await page.evaluate(() => document.querySelectorAll('.hrFile').length)) === 2);

  await page.click('#hrBack');
  await page.waitForTimeout(400);
  ok('Back keeps the search in the box', (await page.evaluate(() => document.querySelector('#hrSearch').value)) === 'andrew');
  await page.fill('#hrSearch', '');
  await page.waitForTimeout(200);
  await page.click('[data-hrperson="st_4"]');
  await page.waitForTimeout(300);
  await page.click('#hrAddContract');
  await page.waitForTimeout(300);
  ok('a person with no contract gets an empty form — nothing pre-filled from anywhere', await page.evaluate(() => document.querySelector('#hr_signed').value === '' && !document.querySelector('.hrSuggest')));

  console.log('\n=== archiving ===');
  await page.click('#hrContractCancel');
  await page.waitForTimeout(200);
  await page.fill('#hr_reason', 'Moved home');
  page.once('dialog', d => d.accept());
  await page.click('#hrArchive');
  await page.waitForTimeout(600);
  const ar = sent.find(x => x.fn === 'hrArchive');
  ok('Archive asks, then posts the date and the reason', ar && ar.args[2] === 'st_4' && /^\d{4}-\d{2}-\d{2}$/.test(ar.args[3].at) && ar.args[3].reason === 'Moved home', ar && JSON.stringify(ar.args[3]));
  const arch = await page.evaluate(() => ({ banner: document.querySelector('.hrBanner').className, un: !!document.querySelector('#hrUnarchive'), box: !!document.querySelector('#hrArchive'), text: document.body.innerText }));
  ok('the page now shows them archived with the reason, and offers to bring them back', /archived/.test(arch.banner) && arch.un && !arch.box && /Moved home/.test(arch.text));
  await page.click('#hrBack');
  await page.waitForTimeout(400);
  const tiles2 = await page.evaluate(() => [].map.call(document.querySelectorAll('.mmTile'), t => t.querySelector('.mmTileNum').textContent.trim()));
  ok('the home tiles follow: one fewer active, one more archived', tiles2[0] === '4' && tiles2[3] === '2', tiles2.join(','));
  ok('no page errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// signed with Poipet, moved to Siem Reap when it was pioneered
staff.push({ ...base, id: 'st_6', name: 'Mora Moved', username: 'mora', dept: 'Community Service', ministry: 'Cafe', ywamSince: 2010, baseSince: ym(Y - 2, 1), contracts: [{ id: 'c6', signed: ym(Y - 4, 1), years: 6, campus: 'poipet', files: [] }] });
{
  const { ctx, page, errors, sent } = await open(ADMIN);
  await page.click('#menuBtn'); await page.waitForTimeout(300);
  await page.click('[data-menu-item="hr"]'); await page.waitForTimeout(800);
  console.log('\n=== moved from Poipet to Siem Reap ===');
  await page.click('[data-hrperson="st_6"]'); await page.waitForTimeout(300);
  const mora = await page.evaluate(() => ({ ywam: document.querySelector('#hrYwamSince').textContent, gp: (document.querySelector('#hrGpSince') || {}).textContent || '', base: document.querySelector('[data-hrperiod="siemreap"]').textContent, poipet: document.querySelector('[data-hrperiod="poipet"]').textContent, tag: document.querySelector('[data-hrcontract="c6"] .hrCampusTag').textContent }));
  ok('their Poipet contract says Poipet', mora.tag === 'YWAM Poipet', mora.tag);
  ok('YWAM anywhere; YWAM GP from their Poipet contract; Poipet until they moved; Siem Reap since', /Started in YWAM in 2010/.test(mora.ywam) && new RegExp('With YWAM GP since Jan ' + (Y - 4) + ' · 4 yr.* with YWAM GP').test(mora.gp) && new RegExp('YWAM Poipet: Jan ' + (Y - 4) + ' – Jan ' + (Y - 2) + ' · 2 yr \\(from the first contract\\)').test(mora.poipet) && new RegExp('YWAM Siem Reap: since Jan ' + (Y - 2) + ' · 2 yr').test(mora.base), JSON.stringify(mora));
  await page.click('#hrAddContract'); await page.waitForTimeout(300);
  ok('a new contract is with the campus they are on now', await page.$eval('[data-hrcampus].on', b => b.getAttribute('data-hrcampus')) === 'siemreap' && /Years serving in YWAM Siem Reap/.test(await page.$eval('#hrContractForm', e => e.textContent)));
  await page.click('[data-hrcampus="poipet"]'); await page.waitForTimeout(150);
  ok('picking Poipet says so on the years too', /Years serving in YWAM Poipet/.test(await page.$eval('#hrContractForm', e => e.textContent)));
  await page.click('[data-hrcampus="siemreap"]'); await page.waitForTimeout(150);
  await page.fill('#hr_signed', ym(Y, M)); await page.fill('#hr_years', '3'); await page.click('#hrContractSave'); await page.waitForTimeout(500);
  const mc = sent.filter(x => x.fn === 'hrSaveContract').pop();
  ok('the contract is saved with its campus', mc.args[2] === 'st_6' && mc.args[3].campus === 'siemreap');
  ok('the Siem Reap start stays where it was set', new RegExp('since Jan ' + (Y - 2)).test(await page.$eval('[data-hrperiod="siemreap"]', e => e.textContent)));
  await page.click('[data-hredit="c6"]'); await page.waitForTimeout(300);
  ok('editing the old one keeps it Poipet', await page.$eval('[data-hrcampus].on', b => b.getAttribute('data-hrcampus')) === 'poipet');

  ok('no page errors (moved)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

console.log('\n=== signing: the legal documents and the staff contract ===');
{
  const req = (c) => ({ items: [{ id: 'legal:child', kind: 'legal', title: 'Child Protection Agreement', done: false, at: '' }, { id: 'contract', kind: 'contract', title: 'Staff contract', ...c }], done: c.done ? 1 : 0, total: 2, finished: false });
  let o;
  o = await open({ ...DARA, required: req({ done: true, state: 'current', ends: '2026-12-01', soon: true, toSign: false }) });
  ok('a contract ending soon: when, and to talk to HR about renewing', /ends Dec 1, 2026 — talk to HR about renewing/.test(await o.page.$eval('#goMyContract', e => e.textContent)));
  ok('no page errors (notice)', o.errors.length === 0, o.errors.join(' | '));
  await o.ctx.close();
  o = await open({ ...DARA, required: req({ done: true, state: 'current', ends: '2028-12-01', soon: false, toSign: false }) });
  ok('a contract that runs a while yet: no notice', !(await o.page.$('#goMyContract')));
  await o.ctx.close();
}
{
  const me = { ...DARA, ywamSince: null, contracts: [{ id: 'cold', signed: ym(Y - 1, M), years: 3, files: [] }, { id: 'cdig', signed: ym(Y, M + 1), years: 2, files: [], digital: { status: 'awaiting_staff', sentAt: '2026-10-09T01:00:00Z' } }],
    legal: { liability: { at: '2026-03-01T00:00:00.000Z', name: 'Dara Pen', from: 'portal', candId: 'c_1' } } };
  const who = { ...DARA, myc: { ok: true, me, legalDocs: [{ id: 'liability', title: 'Release of Liability' }, { id: 'child', title: 'Child Protection Agreement — YWAM Siem Reap' }] } };
  const { ctx, page, errors, sent } = await open(who);
  await page.click('#menuBtn'); await page.waitForTimeout(350);
  ok('the ☰ menu has no HR for them', !(await page.$('[data-menu-item="hr"]')));
  await page.keyboard.press('Escape'); await page.evaluate(() => { S.menuOpen = false; renderMenu(); });
  await page.click('nav.bottom [data-tab="profile"]'); await page.waitForSelector('#profMyContract');
  ok('My contract is in Profile & settings for every staff member', /My contract/.test(await page.$eval('#profMyContract', e => e.textContent)));
  await page.click('#profMyContract'); await page.waitForSelector('#mycLegal');
  ok('it asks for their own profile', sent.some(x => x.fn === 'myContract' && x.args[0] === 'dara'));
  {
    /* back from signing on the portal, already signed in on this phone: My contract, not My Home */
    const b = await open(who, '?view=mycontract', '#mycLegal');
    ok('“Back to My contract” from the portal lands on My contract when the phone is already signed in', !!(await b.page.$('#mycLegal')) && !(await b.page.$('.hero')));
    await b.ctx.close();
  }
  const txt = await page.evaluate(() => document.body.textContent);
  ok('their profile like HR’s: name, time in YWAM, and each campus', /Dara Pen/.test(txt) && /Started in YWAM/.test(txt) && /Siem Reap/.test(txt) && /Add time in [^\n]*Poipet/.test(txt));
  ok('their contract is there; one HR has started but not signed with them is not, and there is nothing for them to sign', /On file with HR/.test(await page.$eval('[data-myc="cold"]', e => e.textContent)) && !(await page.$('[data-myc="cdig"]')) && !(await page.$('[data-mycsign]')) && !(await page.$('a[href*="contract%3A"]')));
  ok('legal documents: one signed in the portal, with its PDF; the Child Protection Agreement to read and sign', /1\/2/.test(await page.$eval('#mycLegal', e => e.previousElementSibling.textContent)) && /in the portal/.test(await page.$eval('[data-myclegal="liability"]', e => e.textContent)) && (await page.$eval('[data-myclegal="child"] a', a => a.getAttribute('href'))) === 'portal.html?staff=1&doc=child' && /revised Child Protection Agreement/.test(await page.$eval('#mycLegal', e => e.textContent)));
  await page.click('[data-myclegalpdf="liability"]'); await page.waitForTimeout(300);
  ok('their PDF is asked for as their own', sent.some(x => x.fn === 'hrLegalPdf' && x.args[2] === '' && x.args[3] === 'liability'));
  await page.click('[data-hrstartedit="ywam"]'); await page.waitForSelector('#hr_start');
  await page.fill('#hr_start', '2015'); await page.click('#hrStartSave'); await page.waitForTimeout(400);
  const ms = sent.filter(x => x.fn === 'mySaveStart').pop();
  ok('they add when they joined YWAM themselves', ms && ms.args[2].ywamSince === 2015 && /Started in YWAM in 2015/.test(await page.$eval('#hrYwamSince', e => e.textContent)));
  ok('no page errors (My contract)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
{
  const d = staff.find(x => x.id === 'st_dara'); d.contracts = []; d.legal = { photo: { at: '2026-10-08T03:00:00Z', name: 'Dara Pen' }, child: { at: '2026-10-08T03:05:00Z', name: 'Dara Pen', disclose: true } };
  const { ctx, page, errors, sent } = await open(ADMIN);
  await page.click('#menuBtn'); await page.waitForTimeout(300); await page.click('[data-menu-item="hr"]'); await page.waitForTimeout(800);
  await page.click('[data-hrperson="st_dara"]'); await page.waitForSelector('#hrLegal');
  ok('their HR page shows the legal documents they signed, each with a PDF, and flags a private disclosure', /2\/2/.test(await page.$eval('#hrLegal', e => e.previousElementSibling.textContent)) && (await page.$$('[data-hrlegalpdf]')).length === 2 && /has something to disclose privately/.test(await page.$eval('[data-hrlegal="child"]', e => e.textContent)));
  await page.click('[data-hrlegalpdf="photo"]'); await page.waitForTimeout(300);
  ok('PDF asks for that document of theirs', sent.some(x => x.fn === 'hrLegalPdf' && x.args[2] === 'st_dara' && x.args[3] === 'photo'));
  await page.click('#hrSendContract'); await page.waitForSelector('#hrSendForm');
  ok('Send staff contract opens with this month and two years when they have none — a one-time link, not handing the phone over', /Send staff contract/.test(await page.$eval('#hrSendForm', e => e.textContent)) && /one-time link/.test(await page.$eval('#hrSendForm', e => e.textContent)) && !/hand the phone/.test(await page.$eval('#hrSendForm', e => e.textContent)) && /Make the link for/.test(await page.$eval('#hrSendSave', e => e.textContent)) && /^\d{4}-\d{2}$/.test(await page.$eval('#hr_send_from', i => i.value)) && await page.$eval('#hr_send_years', s => s.value) === '2');
  ok('years is a number box, not a 1-2-3 list', await page.$eval('#hr_send_years', i => i.tagName === 'INPUT' && i.type === 'number'));
  await page.fill('#hr_send_from', '2026-11');
  await page.fill('#hr_send_years', '0'); await page.click('#hrSendSave'); await page.waitForTimeout(200);
  ok('0 years is refused before anything is sent', !sent.some(x => x.fn === 'hrSendContract') && /from 0\.25 to 30/.test(await page.$eval('body', e => e.textContent)));
  await page.fill('#hr_send_years', '5.5');
  await page.click('#hrSendSave'); await page.waitForTimeout(600);
  const sc = sent.filter(x => x.fn === 'hrSendContract').pop();
  ok('any number of years (5.5): it starts one with that period — and stays here, with the one-time link to send them, Copy, and Fill out and sign now', sc && sc.args[2] === 'st_dara' && sc.args[3].from === '2026-11' && sc.args[3].years === 5.5 && /portal\.html\?contract=abc123def4567890abc123def4567890$/.test(await page.$eval('#hrContractLink', i => i.value)) && !!(await page.$('[data-hrcopylink]')) && /portal\.html\?staff=1&hr=st_dara&doc=contract%3Acdig/.test(await page.$eval('[data-hrfillout="cdig"]', a => a.getAttribute('href'))) && /portal\.html/.test(page.url()) === false);
  await ctx.close();
}
{
  /* "Back to HR" from the portal, already signed in: that person's HR profile */
  const b = await open(ADMIN, '?view=hr&hr=st_dara', '[data-hrcontract="cdig"]');
  ok('“Back to HR” from the portal lands on that person’s HR profile when the phone is already signed in', !!(await b.page.$('[data-hrcontract="cdig"]')) && !(await b.page.$('.hero')));
  await b.ctx.close();
}
{
  const { ctx, page, errors } = await open(ADMIN);
  await page.click('#menuBtn'); await page.waitForTimeout(300); await page.click('[data-menu-item="hr"]'); await page.waitForTimeout(800);
  await page.click('[data-hrperson="st_dara"]'); await page.waitForSelector('[data-hrcontract="cdig"]');
  ok('until it is signed, HR sees it waiting, with a way back into the signing page — and it does not count yet', /Not signed yet — send Dara Pen this link/.test(await page.$eval('[data-hrcontract="cdig"]', e => e.textContent)) && (await page.$eval('[data-hrfillout="cdig"]', a => a.getAttribute('href'))) === 'portal.html?staff=1&hr=st_dara&doc=' + encodeURIComponent('contract:cdig') && /No contract on file/.test(await page.$eval('.hrBanner', e => e.textContent)));
  await page.click('[data-hrback]').catch(() => {}); await page.waitForTimeout(300);
  await page.click('[data-hrperson="st_1"]'); await page.waitForSelector('#hrSendContract');
  await page.click('#hrSendContract'); await page.waitForSelector('#hrSendForm');
  const andrewCur = staff.find(x => x.id === 'st_1').contracts.slice().sort((a, b) => a.signed < b.signed ? -1 : 1).pop();
  ok('for someone on a paper contract, it starts from their current contract’s month and years — to redo it digitally', await page.$eval('#hr_send_from', i => i.value) === andrewCur.signed && await page.$eval('#hr_send_years', s => s.value) === String(andrewCur.years) && /Redoing their paper contract/.test(await page.$eval('#hrSendForm', e => e.textContent)), [await page.$eval('#hr_send_from', i => i.value), andrewCur.signed].join());
  ok('no page errors (HR signing)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
{
  const d = staff.find(x => x.id === 'st_dara'); d.contracts[0].digital = { status: 'signed', staffName: 'Dara Pen', leaderName: 'Uriah Lyford' };
  const o = await open(ADMIN);
  await o.page.click('#menuBtn'); await o.page.waitForTimeout(300); await o.page.click('[data-menu-item="hr"]'); await o.page.waitForTimeout(800);
  await o.page.click('[data-hrperson="st_dara"]'); await o.page.waitForSelector('[data-hrcontractpdf]');
  ok('signed by both: a PDF of the contract, and it counts as their contract', /Signed by Dara Pen · approved by Uriah Lyford/.test(await o.page.$eval('[data-hrcontract="cdig"]', e => e.textContent)) && !/No contract on file/.test(await o.page.$eval('.hrBanner', e => e.textContent)));
  await o.ctx.close();
  d.contracts = []; delete d.legal;
}

console.log('=== Campus Leadership: HR, like the HR team (Nov 2026) ===');
{
  const LEAD = { ...base, id: 'st_lead', name: 'Lena Lead', username: 'lena', dept: 'Campus Leadership', ministry: 'Community Service', hr: true };   // hr: the server's canHR_
  const { ctx, page, errors } = await open(LEAD);
  await page.click('#menuBtn'); await page.waitForTimeout(300);
  ok('Campus Leadership has HR in the menu', !!(await page.$('[data-menu-item="hr"]')));
  await page.click('[data-menu-item="hr"]'); await page.waitForTimeout(800);
  ok('all four tabs, and people open', !!(await page.$('[data-hrtab="docs"]')) && !!(await page.$('[data-hrperson="st_1"]')));
  await page.click('[data-hrperson="st_1"]'); await page.waitForTimeout(500);
  ok('… to their contracts', /contract 2021\.pdf/.test(await page.$eval('#main', e => e.textContent)));
  ok('no page errors (Campus Leadership)', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

await browser.close();
server.close();
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
