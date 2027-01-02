/* public/worship.html is built, never edited: node scripts/build-worship-page.mjs
   Source: docs/drafts/worship-hub.html — Worship's own Worship Hub, as written for claude.ai. The
   build leaves its code as it is and adds only:
   - public/worship-shim.js first, which hands the hub the app's sign-in and the app's server in place
     of claude.ai's document store (window.claude.use('db' | 'user'));
   - the app's colours (teams.html's theme tokens, renamed --gp-*) laid over the hub's own --bg/--tx/…,
     so it follows the app's light and dark, and the app's own Kantumruy Pro files under the hub's
     font names (no Google Fonts);
   - in the app (?embed=1): no language button and no bottom bar of its own (the app has them), and
     its menu always showing, on a row of its own under the title;
   - the person's name and photo from the app as the sign-up form's start.
   tests/test-worship-hub-page.mjs fails while public/worship.html is out of date. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export function buildWorshipPage() {
  const src = fs.readFileSync(path.join(ROOT, 'docs/drafts/worship-hub.html'), 'utf8');
  const teams = fs.readFileSync(path.join(ROOT, 'public/teams.html'), 'utf8');
  let h = src.slice(src.indexOf('<!DOCTYPE html>'));
  h = h.replace(/<link rel="preconnect"[^>]*>\n?/g, '').replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\n?/g, '');
  // the app's colours, renamed so they can't collide with the hub's own --bg / --tx
  const a = teams.indexOf('/* ==================== THEME TOKENS'), b = teams.indexOf(':root { --spring');
  const tokens = teams.slice(teams.indexOf('*/', a) + 2, b).replace(/--([a-zA-Z])/g, '--gp-$1');
  // the app's font files under the hub's font names
  const faces = teams.match(/@font-face \{ font-family:'Kantumruy Pro';[^}]+\}/g) || [];
  const alias = ['Unbounded', 'Space Grotesk', 'Noto Sans Khmer'].map(n => faces.map(f => f.replace("'Kantumruy Pro'", "'" + n + "'").replace('font-weight:400 700', 'font-weight:300 800')).join('\n')).join('\n');
  const head = `<script>window.GP_WS_APP=true;</script>
<script src="worship-shim.js"></script>
<style>
${alias}
${tokens}
</style>`;
  const over = `<style>
/* the app's look over the hub's own (scripts/build-worship-page.mjs) */
:root:root:root{--bg:var(--gp-bg);--pg:var(--gp-bg);--bx:var(--gp-surface);--tx:var(--gp-ink);--mu:var(--gp-muted);--bd:var(--gp-border);
  --in:color-mix(in srgb,var(--gp-ink) 7%,transparent);--cd:var(--gp-surface);--g1:transparent;--g2:transparent;--ac:var(--gp-accent);--acx:var(--gp-accent);--on:var(--gp-accentInk)}
:root:root:root{--plg:var(--gp-accent)}
.phdr .calc.pl-done.gpok,.lg.pl-done.gpok{background:#2b7d3c;color:#fff}
/* (the ✕ is small so the face shows; its reach is wider than its circle) */
.tpp.tpp .x::after{content:'';position:absolute;inset:-9px -9px -4px -4px}
/* a team member is their face, with a small first name under it; several stand side by side from the left (1 Jan 2027) */
.tpl2.tpl2{gap:10px 12px;align-items:flex-start}
.tpp.tpp{position:relative;flex-direction:column;gap:4px;width:64px;padding:0;background:none;border-radius:0;text-align:center}
.tpp .gpFace{position:relative;width:60px;height:60px;display:block}
.tpp .gpFace .av,.tpp .gpFace .tpav{width:60px;height:60px;font-size:24px;border-radius:50%}
.tpp.tpp b{display:block;width:100%;max-width:none;font-size:11.5px;line-height:1.35;color:var(--tx)}
.tpp .gpFace .tpi{position:absolute;right:-3px;bottom:-2px;width:20px;height:20px;font-size:11px;background:var(--bx)}
.tpp.tpp .x{position:absolute;top:-5px;right:-3px;width:22px!important;height:22px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0;border-radius:50%;background:var(--bx);border:1px solid var(--bd);color:var(--tx);font-size:10px;line-height:1;display:grid;place-items:center}
.tpl2 .gpAdd{align-self:flex-start;margin-top:15px}
#gpDoneOn{color:var(--gp-good)}#gpDoneBtn:disabled{opacity:.45;cursor:not-allowed}
html .heroframe.heroframe{background:radial-gradient(ellipse 80% 70% at 75% 10%,color-mix(in srgb,var(--gp-accent) 42%,transparent),transparent 70%),var(--gp-headerBg);
  --bg:var(--gp-headerBg);--acx:var(--gp-amber);--ac:var(--gp-accent);--on:#fff}
.edp.on{background:color-mix(in srgb,var(--gp-accent) 30%,transparent);box-shadow:0 0 0 2px var(--gp-accent)}
.edchip.on{background:var(--gp-accent);color:var(--gp-accentInk);border-color:var(--gp-accent)}
/* no personal page at the top (Nov 2026): the avatar and its menu (My page, Profile) are gone; Requests (n) still shows while someone is waiting on an answer */
#who .uwrap{display:none!important}
html.gpEmbed #who .lgsw{display:none!important}
html.gpEmbed #bnav{display:none!important}
html.gpEmbed header{position:sticky;top:0;flex-wrap:wrap;row-gap:4px;padding:8px 12px 4px}
html.gpEmbed header nav{display:flex!important;order:3;flex:1 1 100%;min-width:0;overflow-x:auto;gap:2px;scrollbar-width:none}
html.gpEmbed header nav::-webkit-scrollbar{display:none}
html.gpEmbed header nav a{white-space:nowrap}
html.gpAppTabs header{display:none!important}   /* inside My Ministry (Dec 2026): no campus name, no bell, no links — the app's header and tabs say it all */
html.gpEmbed #savecue{bottom:18px}
/* One page, one scroll (Dec 2026): inside the app the frame is as tall as the hub, and the app's page scrolls. The app says
   which part of the frame is on screen (--vt: its top, --vh: its height, worship-shim.js); what stuck to the top or the
   bottom of the hub's screen (the header, sheets, pop-ups, the chart on its own) sits there, and nothing measures the
   frame's own height (vh) — that would grow it for ever. */
/* smaller inside the app (Dec 2026): the app already says where you are, so the hub's own bar and page titles step down */
html.gpEmbed header{padding:4px 12px 2px!important;min-height:0}
html.gpEmbed .logo{font-size:11px!important;letter-spacing:.12em}
html.gpEmbed .bellbtn{width:28px;height:28px}
html.gpEmbed .bellbtn svg{width:15px;height:15px}
html.gpEmbed .sec h2{font-size:20px!important;margin:2px 0 10px!important;letter-spacing:0}
html.gpEmbed main,html.gpEmbed #view{padding-top:6px}
html.gpEmbed,html.gpEmbed body{overflow:hidden!important}   /* the app's page scrolls, never the frame (a stray pixel would catch the wheel) */
html.gpEmbed body{min-height:0!important}
html.gpEmbed header{top:var(--vt,0px)}
html.gpEmbed .plwrap{min-height:calc(var(--vh,100vh) - 200px)}
html.gpEmbed .plside,html.gpEmbed .plin{top:calc(var(--vt,0px) + 76px)!important;max-height:calc(var(--vh,100vh) - 96px)!important}
html.gpEmbed .edtxt{min-height:calc(var(--vh,100vh) * .62)}
html.gpEmbed .edbar{top:calc(var(--vt,0px) + 60px)}
html.gpEmbed .chbar,html.gpEmbed .pvroot:not(.pvfull) .pvbar{top:calc(var(--vt,0px) + 40px)!important}
html.gpEmbed .modal,html.gpEmbed #fview,html.gpEmbed #psheet,html.gpEmbed .cside-bg,html.gpEmbed .pvroot.pvfull,html.gpEmbed .plback.on{inset:auto 0 auto 0!important;top:var(--vt,0px)!important;height:var(--vh,100vh)!important}
html.gpEmbed .cside{top:var(--vt,0px)!important;bottom:auto!important;height:var(--vh,100vh)!important}
@media(max-width:900px){html.gpEmbed .plside{bottom:auto!important;height:var(--vh,100vh)!important;max-height:none!important;top:var(--vt,0px)!important}}
html.gpEmbed .sheet{bottom:calc(100% - var(--vt,0px) - var(--vh,100%))!important;max-height:calc(var(--vh,100vh) * .6)!important}
html.gpEmbed #status{bottom:calc(100% - var(--vt,0px) - var(--vh,100%) + 18px)!important;max-height:none}
html.gpEmbed #savecue{bottom:calc(100% - var(--vt,0px) - var(--vh,100%) + 18px)!important}
html.gpEmbed .pop{max-height:calc(var(--vh,100vh) * .75)}
@media(max-width:700px){html.gpEmbed .pop{top:calc(var(--vt,0px) + 80px)!important}html.gpEmbed .bellpanel{top:calc(var(--vt,0px) + 66px)!important}}
html.gpEmbed .bellpanel{max-height:min(calc(var(--vh,100vh) * .7),520px)}
/* inside My Ministry the hub's header is hidden (gpAppTabs), so nothing sticks below where it was: the chord editor's bar
   (Cancel · Chords · Text · Save chart) sits at the top of what is on screen, on a solid background, and never on the chart (Dec 2026) */
html.gpAppTabs.gpEmbed .edbar{top:var(--vt,0px)!important;background:var(--bg)!important;margin:0 0 12px!important;border-bottom:1px solid var(--bd)}
html.gpAppTabs.gpEmbed .chbar,html.gpAppTabs.gpEmbed .pvroot:not(.pvfull) .pvbar{top:var(--vt,0px)!important}
@media(min-width:901px){html.gpAppTabs.gpEmbed .plside,html.gpAppTabs.gpEmbed .plin{top:calc(var(--vt,0px) + 12px)!important}}
</style>`;
  h = h.replace(/<head>([\s\S]*?)<style>/, (m, pre) => '<head>' + pre + head + '\n<style>');
  h = h.replace('</style></head>', '</style>\n' + over + '</head>');
  // the sign-up form starts with the person's name and photo from the app
  const hook = "uid=user?await user.id():null;";
  if (h.indexOf(hook) === -1) throw new Error('worship hub: sign-in hook not found');
  h = h.replace(hook, hook + "try{const gm=window.GP_WS&&GP_WS.me();if(gm&&!pf.name){pf.name=gm.name||'';if(gm.photo&&!pf.photo)pf.photo=gm.photo}}catch(e){}");
  /* No Home, no Sign up and no People (Nov 2026): it opens on Plans; people come from the app; everyone in Worship has a profile made from the
     app's (whubLoad); "Requests (n)" shows only while someone is waiting on their answer, and My page
     (availability, what they play) is in the avatar menu. */
  const swap = (from, to) => { if (h.indexOf(from) === -1) throw new Error('worship hub: not found: ' + from.slice(0, 60)); h = h.split(from).join(to); };
  swap("const it=[['home','Home'],['plans','Plans'],['songs','Songs'],...(A()?[['people','People']]:[]),['signup',me?'Me':'Sign up']];",
    "const it=[['plans','Plans'],['songs','Songs'],...(A()?[['review','Admin']]:[]),...(me?[['signup','Requests']]:[])];");
  swap("$('nav').innerHTML=[['home','Home'],['plans','Plans'],['songs','Songs'],...(A()?[['people','People']]:[]),['signup',me?'My page'+(pend()?' ('+pend()+')':''):'Sign up'],]",
    "$('nav').innerHTML=gpNavPost([['plans','Plans'],['songs','Songs'],...(A()?[['review','Admin']]:[]),...(me?[['signup','Requests'+(pend()?' ('+pend()+')':'')]]:[])])");
  swap("go('home');\n(async", "go('plans');\n(async");
  // no ⚙ Services and roles on Plans (Dec 2026, asked for): the recurring services and the roles stay as they are set
  swap(`<button class="btn sm" onclick="planView='setup';svcSub='';render();window.scrollTo(0,0)">⚙ Services and roles</button>`, '');
  swap("onclick=\"go('home')\"", "onclick=\"gpLogo()\"");   // the title: My Home in the app on its own page, Plans inside My Ministry (worship-shim.js)
  swap('<button type="button" role="menuitem" onclick="openProfile()">Profile</button>',
    '<button type="button" role="menuitem" onclick="menuGo(\'signup\')">My page</button><button type="button" role="menuitem" onclick="openProfile()">Profile</button>');
  /* the hub asks GP_CLAUDE (worship-shim.js), not window.claude — a page that has its own window.claude
     (claude.ai's preview has one) must never answer in the app's place */
  h = h.split('claude.use(').join('GP_CLAUDE.use(');
  /* Approved time off (the app's leave, laid over each profile by worship-shim.js as unavail entries with
     leave:true): the hub warns about a day someone marked unavailable and lets the leader send anyway —
     approved leave it refuses, one request or Request all (the server refuses it too, whubSet). */
  swap("const ud=cxUnav(n);\n  if(ud.length&&!await ask(",
    "const ud=cxUnav(n);\n  {const lv=ud.filter(d=>n.unavail[d]&&n.unavail[d].leave);if(lv.length){status(n.name+' is on approved time off ('+lv.map(d=>fmt(d).slice(0,-5)).join(', ')+'), so they can’t be asked for this.');return}}\n  if(ud.length&&!await ask(");
  swap("todo=[],skip=[],unav=[],L=cxLeader();", "todo=[],skip=[],unav=[],leave=[],L=cxLeader();");
  swap("todo.push({n,role});if(cxUnav(n).length)unav.push(n.name)});",
    "if(cxUnav(n).some(d=>n.unavail[d]&&n.unavail[d].leave)){leave.push(n.name);return}todo.push({n,role});if(cxUnav(n).length)unav.push(n.name)});");
  swap("if(!todo.length){if(!quiet)status(skip.length?",
    "if(!todo.length){if(!quiet)status(leave.length?'Not asked — on approved time off: '+[...new Set(leave)].join(', ')+'.':skip.length?");
  swap("(unav.length?' Marked unavailable on some days: '+[...new Set(unav)].join(', ')+'.':'')",
    "(unav.length?' Marked unavailable on some days: '+[...new Set(unav)].join(', ')+'.':'')+(leave.length?' Not asked — on approved time off: '+[...new Set(leave)].join(', ')+'.':'')");
  /* The worship leader of a plan builds its run sheet (Nov 2026): whoever is set as a week's (or an event's) worship
     leader may add, move and remove songs and items on that plan's Order — and add songs to it from Songs — though
     not an admin; everyone else on the team sees it read only. The server takes only those run sheets from such a
     save (whubSet → whubLeaderSave_), so nothing else in the plan book can change that way. */
  swap("const ev0=curEv(),can=ev0?canEditEvt(ev0):canEditWeek(wkKey(k)),ref=", "const ev0=curEv(),can=(ev0?canEditEvt(ev0):canEditWeek(wkKey(k)))||gpLeads(ev0,k),ref=");
  swap("${canEditWeek(wkKey(sel||nextPlanDay()))?`<div class=\"row\"><button class=\"btn\" style=\"padding:6px 16px\" onclick=\"addToPlan(${i})\">",
    "${(canEditWeek(wkKey(sel||nextPlanDay()))||gpLeads(curEv(),sel||nextPlanDay()))?`<div class=\"row\"><button class=\"btn\" style=\"padding:6px 16px\" onclick=\"addToPlan(${i})\">");
  swap("  if(!A()||!doc)return;\n  pendingSave=true;", "  if(!(A()||gpLeads(curEv(),sel))||!doc)return;\n  pendingSave=true;");
  swap("go('plans');\n(async", "function gpLeads(ev,k){if(!uid||A())return false;return ev?ev.leaderId===uid:!!k&&(S.leaderIds||{})[wkKey(k)]===uid}\ngo('plans');\n(async");
  /* The plan's calendar closes when you tap anywhere else (Nov 2026) — in the hub or on the app around it (24-worship.js
     posts {gpWs:'away'}) — or press Esc: watched before any other click
     handler (capture), so the tap still does what it was for; inside the calendar or on its own 📅 button, nothing changes. */
  swap("</script></body></html>", `</script>
<script>
document.addEventListener('click',function(e){
  if(typeof calOpen==='undefined'||!calOpen)return;
  var t=e.target;if(t&&t.closest&&(t.closest('.pop')||t.closest('[onclick*="calOpen=!calOpen"]')))return;
  calOpen=false;setTimeout(function(){if(document.querySelector('.card.pop'))render()},0);
},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&typeof calOpen!=='undefined'&&calOpen){calOpen=false;render()}});
window.addEventListener('message',function(e){if(e.source===window.parent&&e.data&&e.data.gpWs==='away'&&typeof calOpen!=='undefined'&&calOpen){calOpen=false;render()}});
</script></body></html>`);
  /* No "⚠ n weeks need attention" chip or its list on Plans (Nov 2026) */
  swap("const iss=canSch()?issuesBar():{flag:'',panel:''};", "const iss={flag:'',panel:''};");
  /* + New event: one time, or repeating (Nov 2026, "an option for a reoccurring event or one time") — every week, every
     2 weeks, or every month on the same weekday of the month (the 4th Friday, the last Wednesday), until a day (3 months
     if left empty, a year at most, 60 events at most). Each date is an event of its own — its own team and run sheet —
     and they share a `series` id. */
  swap('<input id="evm" type="time" style="width:auto">',
    '<input id="evm" type="time" style="width:auto"><select id="evr" style="width:auto" aria-label="Repeat" onchange="document.getElementById(\'evuw\').style.display=this.value?\'\':\'none\'"><option value="">One time</option><option value="week">Every week</option><option value="2week">Every 2 weeks</option><option value="month">Every month (same weekday)</option></select><span id="evuw" style="display:none;align-items:center;gap:6px"><span class="mu" style="font-size:12px">Until</span><input id="evu" type="date" style="width:auto"></span>');
  swap("  const id=Date.now().toString(36);\n  (S.events=S.events||[]).push({id,title:t,date:d,time:$('evm').value,note:$('evn').value.trim(),slots:{}});\n  evOpen=id;setSel(d);planEdit=false;evDef='';evForm=false;save();status('Event created. Add the team on the right.');render();",
    "  const id=Date.now().toString(36),rep=($('evr')||{}).value||'',dates=gpSeries(d,rep,($('evu')||{}).value||''),sid=dates.length>1?'s'+id:'';\n  dates.forEach((k,i)=>{const e={id:i?id+'-'+i:id,title:t,date:k,time:$('evm').value,note:$('evn').value.trim(),slots:{}};if(sid)e.series=sid;(S.events=S.events||[]).push(e)});\n  evOpen=id;setSel(d);planEdit=false;evDef='';evForm=false;save();status(dates.length>1?'Created '+dates.length+' events, the last on '+fmt(dates[dates.length-1])+'. Add the team for each on its own date.':'Event created. Add the team on the right.');render();");
  swap("go('plans');\n(async", `function gpSeries(date,repeat,until){
  const out=[date];if(['week','2week','month'].indexOf(repeat)<0)return out;
  const cap=addD(date,366),end=until&&until>date?(until<cap?until:cap):addD(date,91);
  if(repeat=='month'){const d0=pd(date),y=d0.getFullYear(),m=d0.getMonth(),dim=(yy,mm)=>new Date(yy,mm+1,0).getDate(),nth=d0.getDate()+7>dim(y,m)?4:Math.floor((d0.getDate()-1)/7),dow=d0.getDay();
    for(let i=1;i<60;i++){const x=new Date(y,m+i,1),yy=x.getFullYear(),mm=x.getMonth();let day=1+((dow-x.getDay()+7)%7);if(nth==4){while(day+7<=dim(yy,mm))day+=7}else day+=7*nth;const k=ymd(new Date(yy,mm,day));if(k>end)break;out.push(k)}
    return out}
  for(let k=addD(date,repeat=='2week'?14:7);k<=end&&out.length<60;k=addD(k,repeat=='2week'?14:7))out.push(k);
  return out}
go('plans');
(async`);
  /* Month review (Nov 2026): for Worship's leaders, a tab after Songs — for a month, who is off and when (approved time off
     from the app, days marked unavailable) and how many times each person is scheduled: the week's team on each service
     day (a day's own swap counts for that day), the week's worship leader, and events. */
  /* No availability on Requests (Dec 2026): the app's own leave is the one place for time away — approved leave is
     still laid over each profile by worship-shim.js and still stops a request. */
  swap("+rq.wait+pl.up+availFold()+rq.later", "+rq.wait+pl.up+rq.later");
  swap(",['Check your availability',Object.keys(mm.unavail||{}).length>0||seenFlag('avail'),\"availOpen=true;go('signup')\"]", "");
  swap("page=='signup'?signup():", "page=='signup'?signup():page=='review'&&A()?gpReview():");
  swap("go('plans');\n(async", `/* Inside the app's My Ministry (&apptabs=1, Dec 2026) the app draws these pages as its own tabs: tell it which there are and
   where we are, and go where its tab says (35-worshiphub.js) */
if(/[?&]apptabs=1/.test(location.search))document.documentElement.classList.add('gpAppTabs');
let gpNavLast='';
function gpNavPost(items){try{if(parent!==window){const pg=page=='chart'?'songs':page,m=JSON.stringify([items.map(x=>[x[0],x[0]=='signup'?pend():0]),pg]);if(m!==gpNavLast){gpNavLast=m;parent.postMessage({gpWs:'nav',items:JSON.parse(m)[0],page:pg},'*')}}}catch(e){}return items}
window.addEventListener('message',function(e){if(e.source===window.parent&&e.data&&e.data.gpWs==='go'&&typeof e.data.page==='string'){const p=e.data.page;if(['plans','songs','review','signup'].indexOf(p)>-1){if(page==p||(p=='songs'&&page=='chart')){gpNavLast='';render()}else go(p)}}});
/* A picture for each role, beside each name on the Admin page (2 Jan 2027, GP Music's leader: "so they can see clearly …
   what they play for each week"). Drawn here: an emoji can't tell acoustic, electric and bass apart. [colour, paths] */
const GP_RIC={
  'Worship leader':['#9a6700','<path d="M4 18h16M4 15l-1-8 5 4 4-6 4 6 5-4-1 8z"/>'],
  'Lead vocals':['#b3366b','<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>'],
  'Backing vocals':['#8a4fb5','<rect x="5" y="4" width="5" height="9" rx="2.5"/><rect x="14" y="4" width="5" height="9" rx="2.5"/><path d="M3.5 11.5a4 4 0 0 0 8 0M12.5 11.5a4 4 0 0 0 8 0M7.5 15.5V20M16.5 15.5V20"/>'],
  'Acoustic guitar':['#a8501f','<path d="M13.5 10.5c-1.3-1.3-3.4-1.2-4.5.1-.7.9-.9 1.4-2.2 1.7a4.7 4.7 0 1 0 4.9 4.9c.3-1.3.8-1.5 1.7-2.2 1.3-1.1 1.4-3.2.1-4.5z"/><circle cx="9.5" cy="14.5" r="1.3"/><path d="M12.5 11.5 19 5M17.5 3.5l3 3"/>'],
  'Electric guitar':['#c0322b','<path d="M12.5 9 11 11.5 7.5 9.5 8 13l-4 3.5c-1 1.5 0 3.5 1.8 4 2 .5 3.2-.5 4.2-2l4.5-1.5-2-2.5 2.5-1.5z"/><path d="M12 12 19.5 4.5M18 3l3.5 2.5"/><path d="M7 16l1.5 1.5"/>'],
  'Bass':['#1f6f8b','<path d="M10.5 11.5c-2-.5-3 .5-3.5 2-2.5.3-4 2-3.5 4.3.5 2 2.7 3.2 4.7 2.5 1.5-.5 2-1.5 2.3-2.8 1.5-.5 2.5-1.5 2-3.5z"/><path d="M11.5 12.5 20 4M16 4.5l1.3 1.3M18 2.5l1.3 1.3M18.2 6.7l1.3 1.3M20.2 4.7l1.3 1.3"/>'],
  'Keys':['#3457c9','<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M9 12v7M15 12v7"/><path d="M7.5 5h3v7h-3zM13.5 5h3v7h-3z" fill="currentColor"/>'],
  'Drums':['#2b7d3c','<ellipse cx="12" cy="11" rx="8" ry="3"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6M8 14v5.5M16 14v5.5M10 9 4 3M14 9l6-6"/>'],
  'Percussion':['#4d7a1f','<ellipse cx="12" cy="6" rx="6" ry="2.5"/><path d="M6 6l2 13c0 1 1.8 2 4 2s4-1 4-2l2-13M7 12l5 3 5-3"/>'],
  'Violin':['#8a5a2b','<path d="M11 10c-3-1-4 1-3.5 3-2.5 0-4.5 2-3.5 4.5s4 3.5 5.5 1.5c.8-1 .8-1.5 1-2.5 2 .5 4-.5 3-3.5z"/><path d="M12 12 20 4M14 20 21 9"/>'],
  'Sound':['#5b6472','<path d="M6 3v18M12 3v18M18 3v18"/><path d="M4 8h4v3H4zM10 14h4v3h-4zM16 6h4v3h-4z" fill="currentColor"/>'],
  'Slides':['#0f766e','<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8M7 8h10M7 12h6"/>'],
  'Lights':['#96690a','<path d="M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0c-.5.5-.5 1-.5 3H9c0-2 0-2.5-.5-3z"/>'],
  'Video':['#6a4bc4','<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3z"/>'],
  '':['#5b6472','<path d="M9 18V5l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="15" r="2.5"/>']};
const gpRoleIc=(r,z)=>{const x=GP_RIC[r]||GP_RIC[''];return '<span class="gpRic" data-ric="'+esc(r)+'" role="img" aria-label="'+esc(trs(r))+'" title="'+esc(trs(r))+'" style="display:inline-flex;align-items:center;justify-content:center;flex:none;width:'+z+'px;height:'+z+'px;border-radius:'+Math.round(z*.3)+'px;background:'+x[0]+';color:#fff"><svg viewBox="0 0 24 24" width="'+Math.round(z*.7)+'" height="'+Math.round(z*.7)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+x[1]+'</svg></span>'};
let rvM=null;
function rvNav(d){const n=new Date(),c=rvM||[n.getFullYear(),n.getMonth()],x=new Date(c[0],c[1]+d,1);rvM=[x.getFullYear(),x.getMonth()];render()}
function gpReview(){
  const n=new Date(),c=rvM||[n.getFullYear(),n.getMonth()],y=c[0],m=c[1],first=ymd(new Date(y,m,1)),last=ymd(new Date(y,m+1,0));
  const people=ppl.map(norm).filter(p=>p.name),tally={},short=d=>fmt(d).slice(0,-5);
  const find=(nm,id)=>id?people.find(x=>x._id==id):people.find(x=>x.name.trim().toLowerCase()==String(nm||'').trim().toLowerCase());
  const add=(nm,id,d,role,what)=>{if(!String(nm||'').trim())return;const p=find(nm,id),k=p?p._id:'n:'+String(nm).trim().toLowerCase();
    const t=tally[k]||(tally[k]={name:p?p.name:String(nm).trim(),app:!!p,times:[]});t.times.push({d,role,what})};
  let svcN=0,evN=0;
  for(let d=first;d<=last;d=addD(d,1)){
    const dow=pd(d).getDay();if(!REGD().includes(dow))continue;
    const ef=effFor(d),sv=svcName(dow),has=Object.values(ef.slots).some(v=>String(v||'').trim())||!!leaderOf(d);if(has)svcN++;
    Object.keys(ef.slots).forEach(r=>{if(typeof isRoleKey=='function'&&!isRoleKey(r))return;add(ef.slots[r],ef.ids[r],d,typeof baseOf=='function'?baseOf(r):r,sv)});
    add(leaderOf(d),leaderIdOf(d),d,'Worship leader',sv);
  }
  (S.events||[]).forEach(e=>{if(!e||e.date<first||e.date>last)return;evN++;Object.keys(e.slots||{}).forEach(r=>add(e.slots[r],(e.ids||{})[r],e.date,r,e.title||'Event'));add(e.leader,e.leaderId,e.date,'Worship leader',e.title||'Event')});
  /* who is off: runs of days with the same reason */
  const off=[];
  people.forEach(p=>{let run=null;
    for(let d=first;d<=last;d=addD(d,1)){const u=(p.unavail||{})[d],lab=u?(u.leave?'Approved time off':'Marked unavailable'+(u.r?': '+u.r:'')+(u.n?' — '+u.n:'')):'';
      if(lab&&run&&run.lab==lab&&run.to==addD(d,-1))run.to=d;else{if(run)off.push(run);run=lab?{name:p.name,from:d,to:d,lab,leave:!!(u&&u.leave)}:null}}
    if(run)off.push(run)});
  off.sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:a.name<b.name?-1:1);
  const rows=Object.values(tally);rows.forEach(t=>{t.n=new Set(t.times.map(x=>x.d+'|'+x.what)).size});rows.sort((a,b)=>b.n-a.n||(a.name<b.name?-1:1));
  const none=people.filter(p=>!tally[p._id]).map(p=>p.name).sort();
  const most=rows.length?rows[0].n:0;
  const nav=\`<div class="row" style="justify-content:space-between;align-items:center;margin:0 0 12px"><button class="btn" style="padding:4px 14px" onclick="rvNav(-1)" aria-label="Previous month">←</button><b style="font-size:18px">\${MONTHS[m]} \${y}</b><button class="btn" style="padding:4px 14px" onclick="rvNav(1)" aria-label="Next month">→</button></div>\`;
  const offH=off.length?off.map(o=>\`<div style="display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--bd)"><b data-notr style="flex:0 0 auto;min-width:110px">\${esc(o.name)}</b><span style="flex:1"><span>\${o.from==o.to?short(o.from):short(o.from)+' – '+short(o.to)}</span><div class="mu" style="font-size:13px">\${o.leave?'🌴 ':''}\${esc(o.lab)}</div></span></div>\`).join(''):'<p class="mu" style="margin:4px 0 0">Nobody is off this month.</p>';
  /* what they do week by week, straight from the plan: days of a week with the same roles on one line, ✓ once that week is Done */
  const order=['Worship leader',...(S.instruments||[])],byOrd=(a,b)=>(order.indexOf(a)+99)%99-(order.indexOf(b)+99)%99;
  const weeksOf=r=>{const by={},out=[];r.times.forEach(x=>(by[x.d]=by[x.d]||new Set()).add(x.role));
    Object.keys(by).sort().forEach(d=>{const ro=[...by[d]].sort(byOrd),w=wkKey(d),l=out[out.length-1];if(l&&l.w==w&&l.ro.join()==ro.join())l.days.push(d);else out.push({w,ro,days:[d]})});return out};
  const schH=rows.length?rows.map(r=>{const roles=[...new Set(r.times.map(x=>x.role))].sort(byOrd);
    return \`<div class="gpSch" style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--bd)"><span class="pill" style="flex:0 0 auto;min-width:34px;text-align:center;font-weight:700\${r.n==most&&most>2?';border-color:#d9a441;color:#d9a441':''}">\${r.n}</span><div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:center;justify-content:space-between"><span style="min-width:0"><b data-notr>\${esc(r.name)}</b>\${r.app?'':' <span class="mu" style="font-size:12px">(not signed up)</span>'}</span><span class="gpRics" style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;flex:0 1 auto;max-width:60%">\${roles.map(x=>gpRoleIc(x,32)).join('')}</span></div>\${weeksOf(r).map(x=>\`<div class="gpWkl" data-wk="\${x.w}" style="margin-top:7px"><div class="mu" style="font-size:12px">\${x.days.map(short).join(' · ')}\${gpWeekOk(x.w)?' <b class="gpWkOk" style="color:#2b9a4a" title="Done">✓</b>':''}</div><div style="display:flex;flex-wrap:wrap;gap:3px 12px;font-size:13px;margin-top:3px">\${x.ro.map(k=>'<span style="display:inline-flex;align-items:center;gap:5px">'+gpRoleIc(k,18)+'<span>'+esc(k)+'</span></span>').join('')}</div></div>\`).join('')}</div></div>\`}).join(''):'<p class="mu" style="margin:4px 0 0">Nobody is scheduled this month yet.</p>';
  return \`<div class="sec"><h2>Month review</h2></div>\${nav}
<p class="mu" style="margin:0 0 12px">\${svcN} service\${svcN==1?'':'s'} with a team and \${evN} event\${evN==1?'':'s'} this month.</p>
<div class="card" style="margin-bottom:12px"><div class="tag">Who is off</div>\${offH}</div>
<div class="card" style="margin-bottom:12px"><div class="tag">Times scheduled</div><p class="mu" style="font-size:12px;margin:4px 0 6px">Each service day and event someone serves on. The pictures show what they do each week, and ✓ means that week is Done.</p>\${schH}</div>
<div class="card"><div class="tag">Not scheduled this month</div>\${none.length?'<p data-notr style="margin:6px 0 0">'+none.map(esc).join(', ')+'</p>':'<p class="mu" style="margin:4px 0 0">Everyone is scheduled at least once.</p>'}</div>\`;
}
go('plans');
(async`);
  /* ＋ Add from the base (1 Jan 2027): whoever leads GP Music puts any staff member on the plan's team by hand — from either
     campus, in a role they pick. Someone added this way isn't in Worship and can't open the Hub, so they are never sent a
     request: their name just says "Added by hand". The server lets only the ministry's leader do it (whubStaff / whubGuest). */
// GP Music's leader: every role's own + opens the list of both bases (1 Jan 2027: "in each function … Poipet and Siem Reap just appear")
  swap("${can?(window.innerWidth<=700&&addRole!=r?`", "${can?(gpMine()?`<button class=\"btn sm gpAdd\" data-r=\"${esc(r)}\" onclick=\"gpBase(this.dataset.r)\">+ Add</button>`:window.innerWidth<=700&&addRole!=r?`");
  swap("${lp?lp.pill:''}${window.innerWidth<=700&&addRole!='Worship leader'?`", "${lp?lp.pill:''}${gpMine()?`<button class=\"btn sm gpAdd\" data-r=\"Worship leader\" onclick=\"gpBase(this.dataset.r)\">+ Add</button>`:window.innerWidth<=700&&addRole!='Worship leader'?`");
  swap("reqs[n._id]=items;status('Request sent to '+n.name+'.');", "reqs[n._id]=items;\n  if(n._id==((window.GP_WS&&GP_WS.me())||{}).id){const r={...(resp[n._id]||{}),[it.id]:{s:'accepted',t:Date.now()}};await DB.doc('responses/'+n._id).set({r});resp[n._id]=r;myResp=r;status('You are on the team.');return}\n  status('Request sent to '+n.name+'.');");
  swap("async function setLeader(v){\n  const e=curEv(),all=ppl.map(norm);let oldName,oldId,n=v.trim()?findPerson(v):null;", "async function setLeader(v,pid){\n  const e=curEv(),all=ppl.map(norm);let oldName,oldId,n=pid?all.find(x=>x._id==pid):v.trim()?findPerson(v):null;");
  swap("const n=slotPerson(role,val);if(!n)return {k:'nomatch'};", "const n=slotPerson(role,val);if(!n)return {k:'nomatch'};if(n.guest)return {k:'guest',n};");
  swap("if(i&&i.k=='nomatch')notes.push(", "if(i&&i.k=='nomatch')notes.push(");
  swap("  if((reqs[n._id]||[]).some(x=>cxMatch(x,role)))return;\n  const ud=cxUnav(n);", "  if(n.guest){const lv=cxUnav(n);status(n.name+' is on the team.'+(lv.length?' They are on approved time off ('+lv.map(d=>fmt(d).slice(0,-5)).join(', ')+').':''));return}\n  if((reqs[n._id]||[]).some(x=>cxMatch(x,role)))return;\n  const ud=cxUnav(n);");
  swap("const n=slotPerson(role,val);if(!n){skip.push(val.trim());return}", "const n=slotPerson(role,val);if(!n){skip.push(val.trim());return}if(n.guest)return;");
  swap("people.filter(p=>!tally[p._id])", "people.filter(p=>!tally[p._id]&&!p.guest)");
  swap("go('plans');\n(async", String.raw`Object.assign(KM,{"+ Add":"+ បន្ថែម","(me)":"(ខ្ញុំ)","Add this name anyway":"បន្ថែមឈ្មោះនេះ","You are on the team.":"អ្នកនៅក្នុងក្រុមហើយ។","Add from the base":"បន្ថែមពីមូលដ្ឋាន","Added by hand":"បានបន្ថែមដោយដៃ","Search a name":"ស្វែងរកឈ្មោះ","Add":"បន្ថែម","Added":"បានបន្ថែម","Nobody by that name.":"គ្មាននរណាម្នាក់មានឈ្មោះនេះទេ។","Take off the list":"ដកចេញពីបញ្ជី","Loading…":"កំពុងផ្ទុក…","Done":"រួចរាល់",
  "The music team gets a request to answer. Everyone else goes straight onto the team, so tell them yourself.":"ក្រុមតន្ត្រីទទួលបានសំណើដើម្បីឆ្លើយតប។ អ្នកផ្សេងទៀតចូលក្នុងក្រុមភ្លាម ដូច្នេះសូមប្រាប់ពួកគេដោយខ្លួនឯង។","Could not load the list. Close this and try again.":"មិនអាចផ្ទុកបញ្ជីបានទេ។ សូមបិទ ហើយព្យាយាមម្តងទៀត។"});
const gpMine=()=>!!(window.GP_WS&&(GP_WS.me()||{}).leads);
async function gpBase(role){
  const ov=document.createElement('div');ov.className='modal';ov.id='gpBase';
  const camps=[['poipet','Poipet'],['siemreap','Siem Reap']];
  let d=null,camp=(GP_WS.me()||{}).campus||'poipet',busyId='';
  const on=()=>{if(role=='Worship leader')return [cxLeader().id];const o=cxObj();return Object.keys(o.ids||{}).filter(k=>(k==role||baseOf(k)==role)&&((o.slots||{})[k]||'').trim()).map(k=>o.ids[k])};
  ov.innerHTML='<div class="card mbox" role="dialog" aria-modal="true" aria-label="Add from the base" style="max-width:440px;display:flex;flex-direction:column;max-height:100%"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b id="gpBaseRole" data-notr>'+esc(trs(role))+'</b><button class="btn sm" data-x="1">Done</button></div><div class="row" id="gpBaseCamp" style="gap:6px;margin:10px 0 8px"></div><input id="gpBaseQ" placeholder="Search a name" style="width:100%;margin-bottom:6px"><div id="gpBaseList" style="overflow-y:auto;overscroll-behavior:contain;min-height:120px"></div><p class="mu" style="font-size:12px;margin:8px 0 0">The music team gets a request to answer. Everyone else goes straight onto the team, so tell them yourself.</p></div>';
  const el=id=>ov.querySelector('#'+id);
  const draw=()=>{
    el('gpBaseCamp').innerHTML=camps.map(c=>'<button class="btn sm '+(c[0]==camp?'f':'')+'" data-c="'+c[0]+'">'+c[1]+'</button>').join('');
    if(!d){el('gpBaseList').innerHTML='<p class="mu">Loading…</p>';trDom(ov);return}
    const q0=el('gpBaseQ').value.trim(),q=q0.toLowerCase(),has=on(),rank=p=>p.me?0:p.member?1:2;
    const l=d.people.filter(p=>(p.me||p.campus==camp)&&(!q||p.name.toLowerCase().includes(q))).sort((a,b)=>rank(a)-rank(b));
    el('gpBaseList').innerHTML=(l.map(p=>'<div class="row" data-who="'+esc(p.id)+'" style="flex-wrap:nowrap;gap:10px;padding:8px 0;border-top:1px solid var(--bd)">'+(p.photo?'<img class="av" style="width:34px;height:34px;flex:none" loading="lazy" alt="" src="'+esc(p.photo)+'">':avatar(p,34))+'<span style="flex:1;min-width:0"><b data-notr>'+esc(p.name)+'</b>'+(p.me?' <span class="mu">(me)</span>':'')+(p.ministry?'<div class="mu" data-notr style="font-size:12px">'+esc(p.ministry=='Worship'?'GP Music':p.ministry)+'</div>':'')+(p.added&&!p.member?'<a href="#" style="font-size:12px" data-off="'+esc(p.id)+'">Take off the list</a>':'')+'</span>'+(has.includes(p.id)?'<span class="ok">✓ <span>Added</span></span>':'<button class="btn sm f" data-add="'+esc(p.id)+'"'+(busyId?' disabled':'')+'>Add</button>')+'</div>').join('')||'<p class="mu">Nobody by that name.</p>')
      +(q0&&!l.length?'<button class="btn sm" data-typed="1"><span>Add this name anyway</span>: <span data-notr>'+esc(q0)+'</span></button>':'');
    trDom(ov);
  };
  const shut=()=>{ov.remove();render()},put=(n,id)=>role=='Worship leader'?setLeader(n,id):teamAdd(role,n,id);
  ov.oninput=e=>{if(e.target.id=='gpBaseQ')draw()};
  ov.onclick=async e=>{
    if(e.target===ov)return shut();
    const b=e.target.closest('button,a');if(!b)return;
    if(b.dataset.x)return shut();
    if(b.dataset.c){camp=b.dataset.c;return draw()}
    if(busyId)return e.preventDefault();
    if(b.dataset.typed){const n=el('gpBaseQ').value.trim();busyId='typed';try{await put(n)}catch(x){status('Could not do that: '+(x&&x.message||x))}return shut()}
    const id=b.dataset.add||b.dataset.off;if(!id)return;
    e.preventDefault();
    const p=d.people.find(x=>x.id==id);busyId=id;draw();
    try{
      if(b.dataset.off){await GP_WS.guest(id,false);p.added=false;status(p.name+' is off the list. Plans they are on already keep their name.')}
      else{if(!p.added){await GP_WS.guest(id,true);p.added=true}await put(p.name,id)}
    }catch(x){status('Could not do that: '+(x&&x.message||x))}
    busyId='';draw();
  };
  document.body.appendChild(ov);draw();
  try{d=await GP_WS.staff()}catch(x){el('gpBaseList').innerHTML='<p class="mu">Could not load the list. Close this and try again.</p>';trDom(ov);return}
  draw();
}
go('plans');
(async`);
  /* ===== Done with a week (1 Jan 2027, GP Music's leader: "when I set up full people … I click done, and then the calendar turns
     green. If I'm not set up the full people yet, do not let me click done"): S.weekOk[<Monday>] = {at, by}. Full = the worship
     leader and every role have someone who hasn't said no; green = Done AND still full, so a no or an empty role takes it away. ===== */
  swap("${S.instruments.map(r=>tpPos(r,true,maps)).join('')}</div></div>${reqPanel()}`;", "${S.instruments.map(r=>tpPos(r,true,maps)).join('')}</div>${e?'':gpDoneBar(wkKey(sel))}</div>${reqPanel()}`;");
  swap("(adm?((wd[w]=wd[w]===undefined?weekDone(w):wd[w])?' pl-done':' pl-work')", "(adm?((wd[w]=wd[w]===undefined?gpWeekOk(w):wd[w])?' pl-done gpok':' pl-work')");
  swap('<i class="lg pl-done"></i> Plan ready</span>', '<i class="lg pl-done gpok"></i> Team done</span>');
  swap("if(S.leaderIds)delete S.leaderIds[w]}\n  const mine=", "if(S.leaderIds)delete S.leaderIds[w];if(S.weekOk)delete S.weekOk[w]}\n  const mine=");
  /* faces, and a team pasted into another week (1 Jan 2027, GP Music's leader: "just show the picture but bigger … just the first
     name and smaller" · "use the thing that I already set, and paste it … in another week as well") ===== */
  swap("{pill:`<span class=\"tpp\">${pp?avatar(pp,18):`<span class=\"tpav\">${esc((name||'?').trim().charAt(0).toUpperCase())}</span>`}<b data-notr>${esc(name)}</b>${ic}${can?",
    "{pill:`<span class=\"tpp\" title=\"${esc(name)}${i&&i.k=='guest'?' · '+esc(trs('Added by hand')):''}\"><span class=\"gpFace\">${pp?avatar(pp,60):`<span class=\"tpav\">${esc((name||'?').trim().charAt(0).toUpperCase())}</span>`}${ic}</span><b data-notr>${esc(gpFirst(name))}</b>${can?");
  for (const k of ['none', 'nomatch']) swap("if(i&&i.k=='" + k + "')notes.push(`${esc(name)}:", "if(i&&i.k=='" + k + "')notes.push(`${esc(gpFirst(name))}:");
  swap("notes.push(`<span data-notr>${esc(name)}: ${esc(i.why)}</span>`)", "notes.push(`<span data-notr>${esc(gpFirst(name))}: ${esc(i.why)}</span>`)");
  swap('<button class="btn sm" onclick="clearTeam()">Clear team</button>', '${!e&&gpMine()&&gpWeekN(wkKey(sel))?`<button class="btn sm" id="gpCopy" onclick="gpCopyOpen()">Copy to another week</button>`:\'\'}<button class="btn sm" onclick="clearTeam()">Clear team</button>');
  swap("go('plans');\n(async", String.raw`Object.assign(KM,{"Times scheduled":"ចំនួនដងដែលបានកំណត់","Each service day and event someone serves on. The pictures show what they do each week, and ✓ means that week is Done.":"ថ្ងៃកម្មវិធី និងព្រឹត្តិការណ៍ដែលម្នាក់ៗបម្រើ។ រូបបង្ហាញពីអ្វីដែលពួកគេធ្វើរៀងរាល់សប្តាហ៍ ហើយ ✓ មានន័យថាសប្តាហ៍នោះរួចរាល់។"});
Object.assign(KM,{"Copy to another week":"ចម្លងទៅសប្តាហ៍ផ្សេង","Copy this team":"ចម្លងក្រុមនេះ","Paste":"បិទភ្ជាប់","Pasted":"បានបិទភ្ជាប់","Pasting…":"កំពុងបិទភ្ជាប់…","No team yet":"មិនទាន់មានក្រុម","Has a team already":"មានក្រុមរួចហើយ","Replace":"ជំនួស","Not free that week":"មិនទំនេរនៅសប្តាហ៍នោះ",
  "The same people in the same roles. The music team is asked again for the new week.":"មនុស្សដដែល ក្នុងតួនាទីដដែល។ ក្រុមតន្ត្រីនឹងត្រូវបានសួរម្តងទៀតសម្រាប់សប្តាហ៍ថ្មី។","That week already has a team. Put this team in its place?":"សប្តាហ៍នោះមានក្រុមរួចហើយ។ ដាក់ក្រុមនេះជំនួសឬ?"});
const gpFirst=n=>(n||'').trim().split(/\s+/)[0]||'?';
const gpWeekN=w=>Object.entries(((S.teams||{})[w]||{}).slots||{}).filter(([k,v])=>isRoleKey(k)&&(v||'').trim()).length+(((S.leaders||{})[w]||'').trim()?1:0);
// the week's team and worship leader into week w; requests for w that no longer fit go, the music team is asked, my own is a yes
async function gpPaste(from,w){
  const t=JSON.parse(JSON.stringify((S.teams||{})[from]||{})),L=(S.leaders||{})[from],li=(S.leaderIds||{})[from];
  t.slots=t.slots||{};t.ids=t.ids||{};
  const who=r=>r=='Worship leader'?li:t.ids[r],stale=(pid,x)=>!x.ev&&wkKey(x.date)==w&&who(x.role)!=pid;
  const sn=await DB.collection('requests').get();
  for(const d of sn.docs){
    const items=d.data().items||[],gone=items.filter(x=>stale(d.id,x));if(!gone.length)continue;
    const keep=items.filter(x=>!stale(d.id,x)),rr=resp[d.id]||{};
    await DB.doc('requests/'+d.id).set({items:keep});reqs[d.id]=keep;
    if(gone.some(x=>rr[x.id])){const nr={...rr};gone.forEach(x=>delete nr[x.id]);await DB.doc('responses/'+d.id).set({r:nr});resp[d.id]=nr}
  }
  (S.teams=S.teams||{})[w]=t;S.leaders=S.leaders||{};S.leaderIds=S.leaderIds||{};
  if(L)S.leaders[w]=L;else delete S.leaders[w];
  if(li)S.leaderIds[w]=li;else delete S.leaderIds[w];
  if(S.weekOk)delete S.weekOk[w];
  save();
  const c=sel;sel=w;try{await requestAll(true)}finally{sel=c}
  const me=((GP_WS.me()||{}).id),mine=(reqs[me]||[]).filter(x=>!x.ev&&wkKey(x.date)==w&&!((resp[me]||{})[x.id]||{}).s);
  if(mine.length){const r={...(resp[me]||{})};mine.forEach(x=>r[x.id]={s:'accepted',t:Date.now()});await DB.doc('responses/'+me).set({r});resp[me]=r;myResp=r}
  const ids=new Set([li,...Object.values(t.ids)].filter(Boolean));
  return ppl.map(norm).filter(p=>ids.has(p._id)&&unavDays(p,w).length).map(p=>gpFirst(p.name));
}
function gpCopyOpen(){
  const from=wkKey(sel),now=wkKey(ymd(new Date())),ov=document.createElement('div'),done={};let busyW='',last='';
  if(!gpMine())return;
  ov.className='modal';ov.id='gpCopyBox';
  const wks=[];for(let i=0;wks.length<12;i++){const w=addD(now,i*7);if(w!=from&&addD(w,Math.max(0,...svcOffsets()))>=ymd(new Date()))wks.push(w)}
  const draw=()=>{const sc=(ov.querySelector('#gpCopyList')||{}).scrollTop||0;
    ov.innerHTML='<div class="card mbox" role="dialog" aria-modal="true" aria-label="Copy this team" style="max-width:440px;display:flex;flex-direction:column;max-height:100%"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b><span>Copy this team</span> · <span>'+wkLabel(from)+'</span></b><button class="btn sm" data-x="1">Done</button></div><p class="mu" style="font-size:13px;margin:8px 0">The same people in the same roles. The music team is asked again for the new week.</p><div id="gpCopyList" style="overflow-y:auto;overscroll-behavior:contain">'
      +wks.map(w=>'<div class="row" data-wk="'+w+'" style="flex-wrap:nowrap;gap:10px;padding:9px 0;border-top:1px solid var(--bd)"><span style="flex:1;min-width:0"><b>'+wkLabel(w)+'</b><div class="mu" style="font-size:12px">'+(done[w]?(done[w].length?'<span>Not free that week</span>: <span data-notr>'+done[w].map(esc).join(', ')+'</span>':''):'<span>'+(gpWeekN(w)?'Has a team already':'No team yet')+'</span>')+'</div></span>'
        +(done[w]?'<span class="ok">✓ <span>Pasted</span></span>':'<button class="btn sm f" data-to="'+w+'"'+(busyW?' disabled':'')+'>'+(busyW==w?'Pasting…':'Paste')+'</button>')+'</div>').join('')+'</div></div>';
    ov.querySelector('#gpCopyList').scrollTop=sc;trDom(ov)};
  // closing goes to the week last pasted into, so the new team is what you see
  const shut=()=>{if(busyW)return;ov.remove();if(last){sel=addD(last,svcOffsets()[0]||0);const d=pd(sel);wcM=[d.getFullYear(),d.getMonth()]}render()};
  ov.onclick=async e=>{
    if(e.target===ov)return shut();
    const b=e.target.closest('button');if(!b||busyW)return;
    if(b.dataset.x)return shut();
    const w=b.dataset.to;if(!w)return;
    if(gpWeekN(w)&&!await ask('That week already has a team. Put this team in its place?','Replace'))return;
    busyW=w;draw();
    try{done[w]=await gpPaste(from,w);last=w}catch(x){status('Could not do that: '+(x&&x.message||x))}
    busyW='';draw();
  };
  document.body.appendChild(ov);draw();
}
go('plans');
(async`);
  swap("go('plans');\n(async", String.raw`Object.assign(KM,{"Team done":"ក្រុមរួចរាល់","Team is done":"ក្រុមរួចរាល់ហើយ","Still to fill":"នៅខ្វះ","Every role has someone. Tap Done to turn this week green.":"គ្រប់តួនាទីមានមនុស្សហើយ។ ចុច រួចរាល់ ដើម្បីឲ្យសប្តាហ៍នេះក្លាយជាពណ៌បៃតង។","Not done after all":"មិនទាន់រួចរាល់ទេ","This week is green on the calendar.":"សប្តាហ៍នេះពណ៌បៃតងនៅលើប្រតិទិន។","This week is back to needs work.":"សប្តាហ៍នេះត្រូវរៀបចំបន្តទៀត។"});
function gpOpenRoles(w){
  const t=(S.teams||{})[w]||{},sl=t.slots||{},ids=t.ids||{},P=ppl.map(norm);
  const has=(role,v,id)=>{v=(v||'').trim();if(!v)return false;const p=id?P.find(x=>x._id==id):findPerson(v);if(!p)return true;
    const it=((reqs||{})[p._id]||[]).find(x=>x.role==role&&!x.ev&&wkKey(x.date)==w);return !it||reqState(p._id,it)!='declined'};
  return [...(has('Worship leader',(S.leaders||{})[w],(S.leaderIds||{})[w])?[]:['Worship leader']),
    ...(S.instruments||[]).filter(r=>!Object.keys(sl).some(k=>(k==r||baseOf(k)==r)&&has(k,sl[k],ids[k])))];
}
const gpWeekOk=w=>!!(S.weekOk||{})[w]&&!gpOpenRoles(w).length;
function gpDoneBar(w){
  if(addD(w,6)<ymd(new Date()))return '';
  const left=gpOpenRoles(w),on=gpWeekOk(w),lead=gpMine();
  if(!lead&&!on)return '';
  return '<div id="gpDone" class="row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--bd);gap:12px;align-items:center">'
    +(on?'<b id="gpDoneOn">✓ <span>Team is done</span></b>'+(lead?'<button class="btn sm" id="gpDoneOff" onclick="gpDoneSet(false)">Not done after all</button>':'')
      :'<button class="btn f" id="gpDoneBtn"'+(left.length?' disabled':'')+' onclick="gpDoneSet(true)">Done</button><span class="mu" id="gpDoneSay" style="flex:1;min-width:180px;font-size:13px">'
        +(left.length?'<span>Still to fill</span>: '+left.map(r=>'<span>'+esc(r)+'</span>').join(', '):'Every role has someone. Tap Done to turn this week green.')+'</span>')+'</div>';
}
function gpDoneSet(on){
  const w=wkKey(sel);if(!gpMine()||(on&&gpOpenRoles(w).length))return;
  S.weekOk=S.weekOk||{};if(on)S.weekOk[w]={at:new Date().toISOString(),by:uid};else delete S.weekOk[w];
  save();status(on?'This week is green on the calendar.':'This week is back to needs work.');render();
}
go('plans');
(async`);
  // the campus in its title
  h = h.replace("$('lg').innerHTML='YWAM <b>SIEM REAP</b><small>Worship</small>';", "$('lg').innerHTML='YWAM <b>'+((window.GP_WS&&GP_WS.me()&&GP_WS.me().campus=='poipet')?'POIPET':'SIEM REAP')+'</b><small>Worship</small>';");
  return h.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Built by scripts/build-worship-page.mjs from docs/drafts/worship-hub.html — do not edit. -->');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.join(ROOT, 'public/worship.html'), buildWorshipPage());
  console.log('wrote public/worship.html');
}
