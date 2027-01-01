/* ==================== Projects — beta part 'projects' (Dec 2026, Uriah) ====================
   "Rolling the rocks and tasks into a Project Management tool … switch between kanban and list view and has some of the projects
   as rocks and leaves others as just projects, also … an issues list … issues can become projects or rocks as needed."
   GP Tasks has one row of parts while this is on: Calendar | Tasks | Projects | Issues (`pjSegHtml_`, through ctSegHtml_; Projects and Issues are `S.view='projects'`).
   - A rock is a project with a quarter's promise on it. Rocks stay in the one rocks store (28-rocks.js, the meeting, Home), ordinary
     projects in `projects` (api.js "Projects"); here they are one set of cards — To do, Doing, Stuck, Done — to drag or tap.
   - A card opens in a sheet: name, who, notes, its tasks, and "Make it a rock" / "Make it just a project".
   - Issues: a line each; → Project, → Rock, or Solved with what was decided. Campus Leadership's are the meeting's own agenda.
   Tasks and Projects are the same thing (24 Dec 2026, Uriah: "if you click on projects, it's actually the same thing, but just in a board, not a
   list format … as soon as you add a list, it becomes one of the projects"): one row of tabs on both (`pjTabsHtml_`, the open one is S.wk: 'all',
   '' = the list in S.gptList, or 'project|id' / 'rock|id'); Tasks shows the open tab as a list, Projects as To do · Doing · Stuck · Done.
   Then one page (24 Dec 2026, Uriah: "instead of having it as tasks and projects, if it was just projects with lists or a board view"): the row on
   top is Calendar | Projects | Issues, and every tab has List | Board (`pjLookHtml_`, `pjLook_`). Underneath, a tab as a list is still GP Tasks'
   own page (S.view 'tasks'), All and every board S.view 'projects' — `pjPlace_` picks. The Inbox is the first tab: where a loose task goes.
   One listener on the document for the taps; typing is kept in S.pj and never redraws. The page's words are inline {en, km} (drafts). */
var PJ_TX={
  addTasks:{en:'Add tasks',km:'បន្ថែមកិច្ចការ'}, wkN:{en:'{n} weeks left',km:'នៅសល់ {n} សប្តាហ៍'}, wk1:{en:'Last week',km:'សប្តាហ៍ចុងក្រោយ'}, noRocks:{en:'No rocks yet. A rock is what must get done this quarter.',km:'មិនទាន់មានថ្មធំទេ។ ថ្មធំគឺអ្វីដែលត្រូវតែរួចក្នុងត្រីមាសនេះ។'}, noProjs:{en:'No projects yet. Tap ＋ to add one.',km:'មិនទាន់មានគម្រោងទេ។ ចុច ＋ ដើម្បីបន្ថែម។'},
  pWhat:{en:'Work with a few steps',km:'ការងារដែលមានជំហានខ្លះ'}, rWhat:{en:'Must get done this quarter',km:'ត្រូវតែរួចក្នុងត្រីមាសនេះ'}, added:{en:'Added',km:'បានបន្ថែម'}, decide:{en:'Decide',km:'សម្រេច'},
  cP:{en:'Make it a project',km:'ធ្វើជាគម្រោង'}, cR:{en:'Make it a rock',km:'ធ្វើជាថ្មធំ'}, cS:{en:'It is solved',km:'ដោះស្រាយរួចហើយ'}, cPw:{en:'It needs a few steps',km:'វាត្រូវការជំហានខ្លះ'}, cRw:{en:'It must get done this quarter',km:'វាត្រូវតែរួចក្នុងត្រីមាសនេះ'}, cSw:{en:'Write down what you decided',km:'សរសេរអ្វីដែលអ្នកបានសម្រេច'},
  cUd:{en:'Send it to the department leader',km:'បញ្ជូនទៅអ្នកដឹកនាំផ្នែក'}, cUl:{en:'Send it to the leadership team',km:'បញ្ជូនទៅក្រុមដឹកនាំ'}, cUw:{en:'It is bigger than us',km:'វាធំជាងពួកយើង'},
  toTeam:{en:'Give it to my team',km:'ប្រគល់ឲ្យក្រុមខ្ញុំ'},
  calendar:{en:'Calendar',km:'ប្រតិទិន'}, tasks:{en:'Tasks',km:'កិច្ចការ'}, projects:{en:'Projects',km:'គម្រោង'}, issues:{en:'Issues',km:'បញ្ហា'},
  board:{en:'Board',km:'ក្តារ'}, list:{en:'List',km:'បញ្ជី'},
  sub:{en:'🪨 A rock must get done this quarter. 📁 A project is everything else.',km:'🪨 ថ្មធំត្រូវតែរួចក្នុងត្រីមាសនេះ។ 📁 គម្រោងគឺអ្វីៗផ្សេងទៀត។'}, addOne:{en:'Add a project or rock',km:'បន្ថែមគម្រោង ឬថ្មធំ'},
  isub:{en:'Write down what is in the way. Then decide: a project, a rock, or solved.',km:'សរសេរអ្វីដែលរារាំង។ បន្ទាប់មកសម្រេច៖ គម្រោង ថ្មធំ ឬដោះស្រាយរួច។'},
  all:{en:'All',km:'ទាំងអស់'}, rocks:{en:'Rocks',km:'ថ្មធំ'}, just:{en:'Just projects',km:'តែគម្រោង'},
  whose:{en:'Whose work to show',km:'បង្ហាញការងាររបស់អ្នកណា'}, mine:{en:'My teams and mine',km:'ក្រុមខ្ញុំ និងរបស់ខ្ញុំ'}, me:{en:'Just mine',km:'តែរបស់ខ្ញុំ'},
  whole:{en:'{name} (the department)',km:'{name} (ផ្នែក)'}, lead:{en:'Leadership team',km:'ក្រុមដឹកនាំ'}, own:{en:'Only for me',km:'សម្រាប់តែខ្ញុំ'},
  todo:{en:'To do',km:'ត្រូវធ្វើ'}, doing:{en:'Doing',km:'កំពុងធ្វើ'}, stuck:{en:'Stuck',km:'ជាប់គាំង'}, done:{en:'Done',km:'រួចរាល់'},
  add:{en:'Add',km:'បន្ថែម'}, addPh:{en:'What needs doing?',km:'តើត្រូវធ្វើអ្វី?'}, addIs:{en:'What is the issue?',km:'តើមានបញ្ហាអ្វី?'}, forTeam:{en:'For',km:'សម្រាប់'},
  aProject:{en:'📁 Project',km:'📁 គម្រោង'}, aRock:{en:'🪨 Rock',km:'🪨 ថ្មធំ'},
  drag:{en:'Drag a card to another column to move it.',km:'អូសកាតទៅជួរឈរផ្សេងដើម្បីផ្លាស់ទី។'}, dragP:{en:'Hold a card, then drop it on a word above.',km:'សង្កត់កាត រួចដាក់លើពាក្យខាងលើ។'},
  none:{en:'Nothing here yet.',km:'មិនទាន់មានអ្វីនៅទីនេះទេ។'}, nOfM:{en:'{d} of {n} tasks done',km:'បានធ្វើ {d} នៃ {n} កិច្ចការ'}, noTasks:{en:'No tasks yet',km:'មិនទាន់មានកិច្ចការ'},
  team:{en:'The team',km:'ក្រុម'}, due:{en:'Due',km:'ថ្ងៃកំណត់'}, owner:{en:'Who is on it?',km:'តើអ្នកណាទទួលបន្ទុក?'}, notes:{en:'Notes',km:'កំណត់ចំណាំ'}, name:{en:'Name',km:'ឈ្មោះ'},
  addTask:{en:'Add a task',km:'បន្ថែមកិច្ចការ'}, close:{en:'Close',km:'បិទ'}, save:{en:'Save',km:'រក្សាទុក'}, where:{en:'Where is it?',km:'វាស្ថិតនៅណា?'},
  toRock:{en:'🪨 Make it a rock',km:'🪨 ធ្វើជាថ្មធំ'}, toProj:{en:'📁 Make it just a project',km:'📁 ធ្វើជាគម្រោងធម្មតា'}, which:{en:'For which quarter?',km:'សម្រាប់ត្រីមាសណា?'},
  qNow:{en:'This quarter (Q{q})',km:'ត្រីមាសនេះ (Q{q})'}, qNext:{en:'Next quarter (Q{q})',km:'ត្រីមាសក្រោយ (Q{q})'}, cancel:{en:'Cancel',km:'បោះបង់'},
  del:{en:'Delete',km:'លុប'}, delAsk:{en:'Delete “{title}”? Its tasks stay in GP Tasks.',km:'លុប “{title}”? កិច្ចការរបស់វានៅតែមានក្នុង GP Tasks។'}, delIs:{en:'Delete this issue?',km:'លុបបញ្ហានេះ?'},
  nowRock:{en:'It’s a rock for Q{q} now',km:'ឥឡូវវាជាថ្មធំសម្រាប់ Q{q}'}, nowProj:{en:'It’s a project now',km:'ឥឡូវវាជាគម្រោង'},
  meeting:{en:'From the leadership meeting',km:'ពីកិច្ចប្រជុំថ្នាក់ដឹកនាំ'}, readOnly:{en:'Change this one on the leadership meeting’s board.',km:'កែវានៅលើក្តារកិច្ចប្រជុំថ្នាក់ដឹកនាំ។'},
  toP:{en:'→ Project',km:'→ គម្រោង'}, toR:{en:'→ Rock',km:'→ ថ្មធំ'}, solved:{en:'✓ Solved',km:'✓ ដោះស្រាយរួច'}, decided:{en:'What did you decide?',km:'តើអ្នកបានសម្រេចអ្វី?'},
  open:{en:'Open',km:'បើក'}, closedIs:{en:'Settled ({n})',km:'បានដោះស្រាយ ({n})'}, becameP:{en:'Now a project',km:'ឥឡូវជាគម្រោង'}, becameR:{en:'Now a rock',km:'ឥឡូវជាថ្មធំ'}, reopen:{en:'Open again',km:'បើកឡើងវិញ'},
  upDept:{en:'↑ Department leader',km:'↑ អ្នកដឹកនាំផ្នែក'}, upLead:{en:'↑ Leadership team',km:'↑ ក្រុមដឹកនាំ'}, giveBack:{en:'Give it back',km:'ប្រគល់វិញ'},
  withDept:{en:'With the department leader',km:'នៅអ្នកដឹកនាំផ្នែក'}, withLead:{en:'With the leadership team ({n})',km:'នៅក្រុមដឹកនាំ ({n})'}, fromMin:{en:'↑ From {name}',km:'↑ ពី {name}'},
  didDept:{en:'Sent up to the department leader',km:'បានបញ្ជូនទៅអ្នកដឹកនាំផ្នែក'}, didLead:{en:'It’s on the leadership meeting’s agenda now',km:'ឥឡូវវានៅក្នុងរបៀបវារៈប្រជុំថ្នាក់ដឹកនាំ'}, didBack:{en:'Given back',km:'បានប្រគល់វិញ'},
  waitLead:{en:'You will see here what the meeting decides.',km:'អ្នកនឹងឃើញនៅទីនេះនូវអ្វីដែលកិច្ចប្រជុំសម្រេច។'}, bell:{en:'{name} pushed an issue up to you: {title}',km:'{name} បានបញ្ជូនបញ្ហាមួយមកអ្នក៖ {title}'},
  goalPick:{en:'＋ Pick from my projects and tasks…',km:'＋ ជ្រើសពីគម្រោង និងកិច្ចការរបស់ខ្ញុំ…'}, todoN:{en:'{n} to do',km:'ត្រូវធ្វើ {n}'}, lateN:{en:'{n} late',km:'យឺត {n}'}, openBoard:{en:'Open the board and list',km:'បើកក្តារ និងបញ្ជី'}, noProj:{en:'No projects or tasks yet',km:'មិនទាន់មានគម្រោង ឬកិច្ចការ'}, nIssues:{en:'{n} open',km:'នៅបើក {n}'}, addIssue:{en:'Tap to write one down',km:'ចុចដើម្បីសរសេរមួយ'},
  gvAdd1:{en:'Add {p} and 1 task',km:'បន្ថែម {p} និងកិច្ចការ ១'}, gvAddN:{en:'Add {p} and {n} tasks',km:'បន្ថែម {p} និងកិច្ចការ {n}'}, gvP1:{en:'1 project',km:'គម្រោង ១'}, gvPn:{en:'{n} projects',km:'គម្រោង {n}'}, gvDid1:{en:'Added {p} and 1 task',km:'បានបន្ថែម {p} និងកិច្ចការ ១'}, gvDidN:{en:'Added {p} and {n} tasks',km:'បានបន្ថែម {p} និងកិច្ចការ {n}'},
  aTask:{en:'Task',km:'កិច្ចការ'}, newP:{en:'New project',km:'គម្រោងថ្មី'}, details:{en:'Details',km:'ព័ត៌មានលម្អិត'}, prevT:{en:'Previous',km:'មុន'}, nextT:{en:'Next',km:'បន្ទាប់'}, qRocks:{en:'My rocks this quarter ›',km:'ថ្មធំរបស់ខ្ញុំក្នុងត្រីមាសនេះ ›'}, asked:{en:'Request',km:'សំណើ'},
  noIssues:{en:'No open issues.',km:'គ្មានបញ្ហានៅបើកទេ។'},
  leadOnly:{en:'The leadership team’s issues — what we bring to the leadership meeting. Only Campus Leadership sees them.',km:'បញ្ហារបស់ក្រុមដឹកនាំ — អ្វីដែលយើងយកមកកិច្ចប្រជុំក្រុមដឹកនាំ។ មានតែក្រុមដឹកនាំមណ្ឌលទេដែលឃើញ។'},
  carryT:{en:'Not finished last quarter',km:'មិនទាន់រួចកាលពីត្រីមាសមុន'}, carry:{en:'Carry on this quarter',km:'បន្តក្នុងត្រីមាសនេះ'}, carryP:{en:'Just a project',km:'តែជាគម្រោង'},
  part:{en:'Part of a project or rock',km:'ជាផ្នែកនៃគម្រោង ឬថ្មធំ'}, noPart:{en:'Not part of a project',km:'មិនមែនជាផ្នែកនៃគម្រោង'},
  myP:{en:'My projects',km:'គម្រោងរបស់ខ្ញុំ'}, openAll:{en:'Open all projects',km:'បើកគម្រោងទាំងអស់'}, seeBoard:{en:'See rocks and projects together',km:'មើលថ្មធំ និងគម្រោងជាមួយគ្នា'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, noLoad:{en:'Couldn’t load the projects.',km:'មិនអាចផ្ទុកគម្រោងបានទេ។'}, again:{en:'Try again',km:'ព្យាយាមម្តងទៀត'},
  need:{en:'Write it first.',km:'សូមសរសេរជាមុន។'}, failed:{en:'That didn’t save — try again.',km:'មិនបានរក្សាទុកទេ — សូមព្យាយាមម្តងទៀត។'}, noWay:{en:'Only its own team can change this.',km:'មានតែក្រុមរបស់វាប៉ុណ្ណោះដែលអាចកែបាន។'},
  full:{en:'That team has all the rocks it can hold this quarter ({n}). Finish one, or keep this a project.',km:'ក្រុមនោះមានថ្មធំពេញហើយក្នុងត្រីមាសនេះ ({n})។ បញ្ចប់មួយ ឬទុកវាជាគម្រោង។'},
  gone:{en:'Someone already settled that one.',km:'មានគេដោះស្រាយវារួចហើយ។'}, many:{en:'That team already has a lot open. Finish some first.',km:'ក្រុមនោះមានច្រើនកំពុងបើករួចហើយ។ សូមបញ្ចប់ខ្លះជាមុន។'}
};
function pj_(k, p){ var x=PJ_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
var PJ_COLS=['todo','doing','stuck','done'];
function pjOn_(){ return typeof featureOn_==='function' && featureOn_('projects') && !!S.me && !S.guest && !S.student && !S.board && !S.teamApp && !gpTasksApp_() && !(typeof brOn_==='function' && brOn_()); }
function pjT_(){ return S.pj || (S.pj={ d:null, part:'projects', look:lsGet('gp-pj-look2')==='list' ? 'list' : 'board', team:'mine', add:{ kind:'project' }, f:null, sheet:null, solve:'', solveTx:'', pick:'', t:{} }); }
function pjLoad_(){ var T=pjT_(); if(T.loading) return; T.loading=true; T.err=false;
  run('getProjects',[S.auth.user,S.auth.pin],function(d){ T.loading=false; if(d && d.ok) pjTake_(d); else T.err=true; render(); }, function(){ T.loading=false; T.err=true; render(); }); }
function pjNeed_(){ var T=pjT_(); if(!T.d && !T.loading && !T.err && !S.bootStale) setTimeout(function(){ if(!pjT_().d) pjLoad_(); }, 0); }
function pjTake_(d){ if(!d) return; var T=pjT_();
  if(Array.isArray(d.projects)) T.d={ projects:d.projects, issues:d.issues||[] };
  if(Array.isArray(d.rocks)) rocksTake_(d.rocks);
  if(T.d) S.projGlance=Object.assign({}, S.projGlance||{}, { up:[] }, pjIssGlance_(), { mine:T.d.projects.filter(function(p){ return (p.owner===S.me.id || pjIn_(p)) && p.status!=='done' && !p.lead; }) }); }
function pjIssGlance_(){ var l=(pjT_().d.issues||[]).filter(function(i){ return i.status==='open' && (i.lead || i.level!=='lead') && pjIssueShown_(i, 'mine'); }).sort(function(a, b){ return String(b.at||'').localeCompare(String(a.at||'')); });
  return { issueN:l.length, issues:l.slice(0, 6).map(function(i){ return { id:i.id, title:i.title, own:i.dept===ME_ROCK, level:i.lead ? 'lead' : (i.level||''), ministry:i.ministry||i.dept }; }) }; }
function pjOpen_(part, team){ var T=pjT_(); T.part=part||'projects'; if(team) T.team=team; T.sheet=null; T.addOpen=false; T.stFor=''; T.dec=''; T.f=null; T.err=false; if(T.part==='projects') S.wk='all'; S.gptOpen=null; S.view='projects'; if(T.d) pjLoad_(); render(); window.scrollTo(0,0); }

/* ---------- teams ---------- */
function pjKey_(x){ return x.campus+'|'+x.dept+'|'+(x.ministry||''); }
function pjTeams_(){   // Campus Collab comes last
  var l=pjTeams0_(); if(clbIn_()) l.push({ key:GP_ROCK.campus+'|'+GP_ROCK.dept+'|', name:'🤝 '+clb_('t') }); return l; }
function pjTeams0_(){   // [{key, name}] — whose work this person may open and add to (the server's projTeam_ decides)
  var me=S.me, c=me.campus, out=[], push=function(d, m, name){ var k=c+'|'+d+'|'+m; if(!out.some(function(o){ return o.key===k; })) out.push({ key:k, name:name }); };
  var deps=getDepartments(c), own=pjOwn_();
    if(me.dept===BL_DEPT || me.isAdmin){
    push(BL_DEPT, '', pj_('lead'));
    Object.keys(deps).forEach(function(d){ if(d===BL_DEPT) return; push(d, '', pj_('whole',{name:t(d)})); Object.keys(deps[d]).forEach(function(m){ push(d, m, t(m)); }); });
  } else own.forEach(function(k){ var p=k.split('|'); push(p[0], p[1], p[1] ? t(p[1]) : pj_('whole',{name:t(p[0])})); });
  return out;
}
function pjOwn_(){   // 'Dept|Ministry' of my own teams
  var me=S.me, l=[]; if(me.gpHome) return l;
  if(me.dept===BL_DEPT){ l.push(BL_DEPT+'|'); if(me.ministry && me.ministry!=='Campus Director') l.push(me.ministry+'|'); }
  else if(me.dept){ if(me.ministry) l.push(me.dept+'|'+me.ministry); l.push(me.dept+'|'); }
  return l.concat((me.ministries||[]).filter(function(k){ return k.split('|')[0]!==BL_DEPT; }), me.leads||[]).filter(function(k, i, a){ return a.indexOf(k)===i; });
}
function pjTeamName_(x){ if(x.campus===GP_ROCK.campus) return clb_('t'); if(x.dept===ME_ROCK) return pj_('own'); if(x.dept===BL_DEPT) return pj_('lead'); return t(x.ministry||x.dept); }
function pjIn_(x){ return !!x && (x.people||[]).indexOf(S.me.id)>-1; }   // added to it (30 Dec 2026)
function pjShares_(y){ var h=y && (y.projId ? ((pjT_().d||{}).projects||[]).filter(function(p){ return p.id===y.projId; })[0] : y.rockId ? rkFind_(y.rockId) : null); return !!h && (pjIn_(h) || (h.owner===S.me.id && (h.people||[]).length>0)); }   // a task of something I share with others
function pjShown_(x, team){   // does the team filter let it through
  var me=S.me, k=typeof team==='string' ? team : pjT_().team;
  if(k==='me') return x.owner===me.id || pjIn_(x);
  if(k!=='mine') return pjKey_(x)===k;
  return x.owner===me.id || pjIn_(x) || (x.campus===GP_ROCK.campus ? !!me.gpHome : (x.campus===me.campus && pjOwn_().indexOf(x.dept+'|'+(x.ministry||''))>-1));
}

/* ---------- one set of cards ---------- */
function pjRockCol_(r){ return r.status==='done' ? 'done' : r.status==='off' ? 'stuck' : (rockPctOf_(r)>0 || r.stage==='doing') ? 'doing' : 'todo'; }
function pjRockItem_(r){ var C=rkQ_('now'); return { k:'rock', id:r.id, people:r.people||[], title:r.title, note:r.note||'', owner:r.owner||'', campus:r.campus, dept:r.dept, ministry:r.ministry||'', col:pjRockCol_(r), pct:rockPctOf_(r), taskN:r.taskN||0, taskDone:r.taskDone||0, due:'',
  year:r.year, q:r.q, next:!(r.year===C.year && r.q===C.q), can:r.dept===ME_ROCK ? r.owner===S.me.id : rkCanWrite_(r.campus, r.dept, r.ministry||'') }; }
function pjProjItem_(p){ return { k:'project', id:p.id, people:p.people||[], title:p.title, note:p.note||'', owner:p.owner||'', campus:p.campus, dept:p.dept, ministry:p.ministry||'', col:p.status||'todo', pct:p.taskN ? Math.round(100*p.taskDone/p.taskN) : (p.status==='done' ? 100 : null), taskN:p.taskN||0, taskDone:p.taskDone||0, due:p.due||'', lead:!!p.lead, can:!p.lead, doneAt:p.doneAt||'' }; }
function pjItems_(){
  var T=pjT_(), C=rkQ_('now'), N=rkQ_('next'), out=[], old=new Date(Date.now()-60*864e5).toISOString();
  rocksAll_().forEach(function(r){ if((r.year===C.year && r.q===C.q) || (r.year===N.year && r.q===N.q) || rkPrevOpen_(r)) out.push(pjRockItem_(r)); });
  ((T.d && T.d.projects)||[]).forEach(function(p){ if(p.status==='done' && p.doneAt && p.doneAt<old) return; out.push(pjProjItem_(p)); });
  return out.filter(function(x){ return pjShown_(x); }).sort(function(a, b){ return (a.k==='rock'?0:1)-(b.k==='rock'?0:1) || (a.next?1:0)-(b.next?1:0) || String(a.due||'9999').localeCompare(String(b.due||'9999')) || a.title.localeCompare(b.title); });
}
function pjFind_(k, id){ var r; if(k==='task'){ r=((S.gpt||{}).tasks||[]).filter(function(y){ return y.id===id; })[0]; return r ? pjTaskItem_(r) : null; } if(k==='rock'){ r=rkFind_(id); return r ? pjRockItem_(r) : null; } r=((pjT_().d||{}).projects||[]).filter(function(p){ return p.id===id; })[0]; return r ? pjProjItem_(r) : null; }
/* a task as a card: To do, Doing and Stuck are its `stage`, Done is ticked */
function pjTaskItem_(y){ var L=gptListById_(y.listId), sub=y.subs||[]; return { k:'task', id:y.id, title:y.title, note:y.notes||'', owner:'', who:y.assignees||[], campus:'', dept:'', ministry:'', col:y.done ? 'done' : y.stage||'todo', pct:sub.length ? Math.round(100*sub.filter(function(z){ return z.done; }).length/sub.length) : null, taskN:0, due:y.due||'', ask:y.status==='request',
  can:y.status!=='request' && y.status!=='declined' && ((L && L.canEdit) || pjShares_(y) || y.by===S.me.id || (y.assignees||[]).indexOf(S.me.id)>-1), t:y }; }

/* ---------- one row of tabs for Tasks and Projects ---------- */
function pjWk_(){ if(!pjOn_() || !S.wk || S.wk==='all') return null; var k=ppickSplit_(S.wk); return pjFind_(k[0], k[1]); }   // the project or rock whose tab is open
function pjTabItems_(){   // my teams' open rocks of this quarter, then projects; and the open tab, whatever it is
  var C=rkQ_('now'), out=[], at=pjWk_();
  rocksAll_().forEach(function(r){ if(r.year===C.year && r.q===C.q && r.status!=='done') out.push(pjRockItem_(r)); });
  ((pjT_().d||{}).projects||[]).forEach(function(p){ if(p.status!=='done' && !p.lead) out.push(pjProjItem_(p)); });
  out=out.filter(function(x){ return pjShown_(x, 'mine'); }).sort(function(a, b){ return (a.k==='rock'?0:1)-(b.k==='rock'?0:1) || (a.owner===S.me.id?0:1)-(b.owner===S.me.id?0:1) || a.title.localeCompare(b.title); });
  if(at && !out.some(function(x){ return pjWay_(x)===pjWay_(at); })) out.unshift(at);
  return out;
}
function pjLook_(){ return S.view==='tasks' ? 'list' : pjT_().look; }
function pjPlace_(look){ S.view=S.wk==='all' || look==='board' ? 'projects' : 'tasks'; if(S.view==='tasks'){ S.gptPageScope=null; S.gptFrom='week'; } pjT_().part='projects'; pjT_().look=look; }
function pjLookHtml_(left){ var l=pjLook_(); return '<div class="pjBar">'+(left||'')+'<div class="ctSeg pjLook'+(left?'':' wide')+'" role="group">'+['list','board'].map(function(v){ return '<button class="ctTab'+(l===v?' on':'')+'" data-pjlook="'+v+'" aria-pressed="'+(l===v)+'">'+esc(pj_(v))+'</button>'; }).join('')+'</div></div>'; }
function pjTabKeys_(){ var m=gptMain_(), l=gptLists_(null); return ['all'].concat(l.filter(function(L){ return m && L.id===m.id; }).map(function(L){ return 'list|'+L.id; }), pjTabItems_().map(pjWay_), l.filter(function(L){ return !m || L.id!==m.id; }).map(function(L){ return 'list|'+L.id; })); }
function pjTabNow_(board){ var x=pjWk_(); return x ? pjWay_(x) : board && S.wk!=='' ? 'all' : 'list|'+(S.gptList||''); }
function pjGoTab_(key, slide){ var k=ppickSplit_(key), T=pjT_(), look=pjLook_(); T.sheet=null; T.f=null; T.tab=''; T.exp=''; T.stFor=''; if(k[0]==='list'){ gptGoList_(k[1], slide); return; } S.wk=key; pjPlace_(look); S.gtSlide=slide||''; S.gptOpen=null; S.gptDraft=null; S.gtMenu=false; S.gptDoneOpen=false; render(); }
function pjStep_(dir, board){ var l=pjTabKeys_(board), i=l.indexOf(pjTabNow_(board))+dir; if(i<0 || i>=l.length) return; gpTap(); pjGoTab_(l[i], dir>0 ? 'L' : 'R'); }
function pjTabsHtml_(board){
  var now=pjTabNow_(board), items={}; pjTabItems_().forEach(function(x){ items[pjWay_(x)]=x; });
  return '<div class="gtBar"><div class="gtTabs" role="tablist">'+pjTabKeys_(board).map(function(k){ var on=k===now, a='<button class="gtTab'+(on?' on':'')+'" role="tab" aria-selected="'+on+'" ', L;
    if(k==='all') return a+'data-pjgotab="all">'+esc(pj_('all'))+'</button>';
    if(items[k]) return a+'data-pjgotab="'+esc(k)+'"><span class="pjTabT">'+(items[k].k==='rock' ? '🪨 ' : '📁 ')+esc(items[k].title)+'</span></button>';
    L=gptListById_(k.slice(5)); return L ? a+'data-gptlist="'+esc(L.id)+'">'+gptKindIc_(L)+esc(gptChipName_(L))+gptColorDot_(L)+(gptIsMain_(L) ? gptBadge_(gptInboxCount_()) : '')+'</button>' : ''; }).join('')+
    '<button class="gtTab gtNewList" id="pjNewTab">＋ '+esc(pj_('newP'))+'</button></div>'+(board ? '' : '<button class="gtMenuBtn" id="gtMenuBtn" aria-label="'+esc(t('List options'))+'">⋮</button>')+'</div>';
}
function pjNavHtml_(board){ var l=pjTabKeys_(board), i=l.indexOf(pjTabNow_(board)); return '<span class="gtListNav"><button class="weekArrow" data-pjstep="-1"'+(i>0?'':' disabled')+' aria-label="'+esc(pj_('prevT'))+'">‹</button><button class="weekArrow" data-pjstep="1"'+(i<l.length-1?'':' disabled')+' aria-label="'+esc(pj_('nextT'))+'">›</button></span>'; }
/* the top of a project's tab: what it is, where it stands, how far, and its details */
function pjTabHeadHtml_(x, board){
  var T=pjT_(), key=pjWay_(x), st=T.stFor===key;
  return '<div class="pjTabHead" data-pjtabhead="'+esc(key)+'"><div class="gtListHead"><div class="gtListHeadTxt"><b>'+(x.k==='rock' ? '🪨 ' : '📁 ')+esc(x.title)+'</b><span>'+pjMeta_(x)+(x.taskN ? ' · '+esc(pj_('nOfM',{d:x.taskDone, n:x.taskN})) : '')+'</span></div>'+pjNavHtml_(board)+'</div>'+
    (x.pct!=null ? '<span class="rtBar"><i style="width:'+x.pct+'%"></i></span>' : '')+
    '<div class="pjBtns"><button class="pjChip" data-pjstat="'+esc(key)+'" aria-expanded="'+st+'" aria-label="'+esc(pj_('where')+' '+pj_(x.col))+'"'+(x.can ? '' : ' disabled')+'><i class="rtDot pj-'+x.col+'"></i>'+esc(pj_(x.col))+(x.can ? ' <span aria-hidden="true">▾</span>' : '')+'</button><button class="btn small ghost" data-pjdetail="'+esc(key)+'">'+esc(pj_('details'))+'</button></div>'+
    (st ? '<div class="pjStatus" role="group" aria-label="'+esc(pj_('where'))+'">'+pjStats_(x, 'data-pjmv')+'</div>' : '')+'</div>';
}
function pjTasksOf_(x){ var key=x.k==='rock' ? 'rockId' : 'projId'; return ((S.gpt||{}).tasks||[]).filter(function(y){ return y[key]===x.id && y.status!=='declined'; }); }
function pjCanAdd_(x){ return x.can || x.owner===S.me.id; }
/* a project's tab in Tasks: its tasks as a list, like any list there */
function pjTabListHtml_(x){
  var l=pjTasksOf_(x), open=l.filter(function(y){ return !y.done; }).sort(function(a, b){ return (a.order||0)-(b.order||0) || String(a.created).localeCompare(String(b.created)); }), done=l.filter(function(y){ return y.done; }), it=function(y){ return gtItemHtml_(y, gptListById_(y.listId)||{ id:y.listId }, { noDrag:true, noPart:true }); };
  var g=gptDayGroups_(open), plain=g.length===1 && !g[0].key;
  return '<div class="gtList'+(S.gtSlide ? ' gtSlide'+S.gtSlide : '')+'" id="pjTabList">'+pjTabHeadHtml_(x, false)+
    (open.length ? '' : '<div class="gtEmpty small"><div class="gtEmptyIc">'+GPT_SVG.tasks+'</div><p>'+esc(t('No tasks yet.'))+'</p></div>')+
    '<div class="gtOpen">'+g.map(function(d){ return (plain ? '' : '<div class="gtDay'+(d.key==='late'?' late':'')+'">'+esc(d.label)+'</div>')+d.items.map(it).join(''); }).join('')+'</div>'+
    (done.length ? '<button class="gtDoneHead" id="gptDoneToggle" aria-expanded="'+!!S.gptDoneOpen+'">'+esc(gpT('Completed ({n})',{n:done.length}))+' <span>'+(S.gptDoneOpen?'⌃':'⌄')+'</span></button>'+(S.gptDoneOpen ? '<div class="gtDone">'+done.map(it).join('')+'</div>' : '') : '')+'</div>';
}
/* any tab in Projects: its tasks on the board */
function pjTabBoardHtml_(){
  var x=pjWk_(), L=x ? null : gptListById_(S.gptList), l=x ? pjTasksOf_(x) : L ? gptTasksIn_(L) : [], old=new Date(Date.now()-60*864e5).toISOString();
  l=l.filter(function(y){ return !(y.done && y.doneAt && y.doneAt<old); }).map(pjTaskItem_).sort(function(a, b){ return a.col==='done' && b.col==='done' ? String(b.t.doneAt||'').localeCompare(String(a.t.doneAt||'')) : String(a.due||'9999').localeCompare(String(b.due||'9999')) || (a.t.order||0)-(b.t.order||0); });
  return (x ? pjTabHeadHtml_(x, true) : L ? '<div class="pjTabHead"><div class="gtListHead"><div class="gtListHeadTxt"><b>'+gptKindIc_(L)+esc(gptChipName_(L))+'</b><span>'+esc(gptListLabel_(L))+'</span></div>'+pjNavHtml_(true)+'</div></div>' : '')+pjBoardHtml_(l);
}
/* last quarter's rocks that weren't finished and haven't been carried on */
function pjLeft_(){
  var C=rkQ_('now'), y=C.q===1 ? C.year-1 : C.year, q=C.q===1 ? 4 : C.q-1, all=rocksAll_(), taken={};
  all.concat((pjT_().d||{}).projects||[]).forEach(function(x){ if(x.fromRock) taken[x.fromRock]=1; });
  return all.filter(function(r){ return r.year===y && r.q===q && r.status!=='done' && !taken[r.id]; }).map(pjRockItem_).filter(function(x){ return x.can && pjShown_(x); });
}
/* an issue is on its own team's list, and once pushed up on its department's too */
/* leaders' issues are the leadership team's alone (24 Dec 2026, Andrew: "make sure that what I see now it's only the issues discussed in
   our leadership team"): Campus Leadership and admins see only Campus Leadership's issues of their own campus — the meeting's agenda — and
   what a ministry of the department they direct pushed up to them (on its way to the leadership team); and the three questions
   their own first 90 days gave them to think through (`learn`, theirs alone) */
function pjIssLeadOnly_(){ return pjLeads_(); }
function pjLeadTeams_(){ var k=S.me.campus+'|'+BL_DEPT+'|'; return [{ key:k, name:pj_('lead') }]; }
function pjIssueShown_(i, team){ var k=team||pjT_().team, dk=i.campus+'|'+i.dept+'|'; if(k==='me') k='mine';
  if(pjIssLeadOnly_()) return (i.dept===ME_ROCK && i.owner===S.me.id) || i.campus===S.me.campus && (i.dept===BL_DEPT || ((i.level==='dept' || i.level==='lead') && pjOwn_().indexOf(i.dept+'|')>-1));   // and what a ministry of my own department pushed up to me, on its way there or already with the leadership team
  if(i.dept===ME_ROCK) return k==='mine' && i.owner===S.me.id;
  if(k!=='mine') return pjKey_(i)===k || (!!i.level && dk===k);
  if(i.campus===GP_ROCK.campus) return !!S.me.gpHome; var own=pjOwn_();
  return i.campus===S.me.campus && (own.indexOf(i.dept+'|'+(i.ministry||''))>-1 || (!!i.level && own.indexOf(i.dept+'|')>-1)); }
function pjLeads_(){ return S.me.dept===BL_DEPT || !!S.me.isAdmin; }
function pjWho_(x){ return x.owner ? (firstName_(staffName_(x.owner)) || t('Someone who has left')) : pj_('team'); }
function pjLate_(x){ return x.due && x.col!=='done' && x.due<todayStr(); }

/* ---------- the page ---------- */
function pjSegHtml_(on){
  if(!pjOn_()) return '';
  if(on==='tasks') on='projects';
  var n=((pjT_().d||{}).issues||[]).filter(function(i){ return i.status==='open' && (i.lead || i.level!=='lead') && pjIssueShown_(i); }).length;
  return '<div class="ctSeg pjSeg" id="pjSeg" role="tablist">'+(calHomeOn_() ? [] : [['calendar','']]).concat([['projects',gptBadge_(S.gpTaskInfo ? S.gpTaskInfo.inbox : 0)],['issues', n ? ' <span class="pjN">'+n+'</span>' : '']]).map(function(x){
    return '<button class="ctTab'+(on===x[0]?' on':'')+'" role="tab" aria-selected="'+(on===x[0])+'" data-pjpart="'+x[0]+'">'+esc(pj_(x[0]))+x[1]+'</button>'; }).join('')+'</div>';
}
function pjPageHtml_(){
  var T=pjT_(), iss=T.part==='issues'; S.gptScope=null;
  var h='<button class="linkbtn" id="pjBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button>'+ctSegHtml_(T.part);
  if(!T.d){ pjNeed_(); return h+'<div class="card"><p class="sub" style="margin:0">'+esc(pj_(T.err ? 'noLoad' : 'loading'))+'</p>'+(T.err ? '<button class="btn small" id="pjRetry" style="margin-top:10px">'+esc(pj_('again'))+'</button>' : '')+'</div>'; }
  var teams=iss && pjIssLeadOnly_() ? pjLeadTeams_() : pjTeams_();
  if(iss && pjIssLeadOnly_()) return h+'<p class="sub pjSub" id="pjLeadOnly">'+esc(pj_('leadOnly'))+'</p>'+pjAddHtml_(teams, true)+pjIssuesHtml_()+pjSheetHtml_();
  var sel='<select id="pjTeam" aria-label="'+esc(pj_('whose'))+'"><option value="mine"'+(T.team==='mine'?' selected':'')+'>'+esc(pj_('mine'))+'</option>'+(iss ? '' : '<option value="me"'+(T.team==='me'?' selected':'')+'>'+esc(pj_('me'))+'</option>')+
      teams.map(function(o){ return '<option value="'+esc(o.key)+'"'+(T.team===o.key?' selected':'')+'>'+esc(o.name)+'</option>'; }).join('')+'</select>';
  if(iss) return h+'<div class="pjBar">'+sel+'</div>'+pjAddHtml_(teams, true)+pjIssuesHtml_()+pjSheetHtml_();
  if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0);   // the lists' tabs, and the tasks
  h+=pjTabsHtml_(true);
  if(pjTabNow_(true)!=='all') return h+pjLookHtml_()+(S.gpt ? pjTabBoardHtml_() : '<p class="sub">'+esc(pj_('loading'))+'</p>')+pjFabsHtml_(teams)+pjSheetHtml_();
  h+=pjLookHtml_(sel);
  var left=pjLeft_(), lh='';
  if(left.length) lh='<details class="card pjLeft" id="pjLeft"'+(T.leftOpen ? ' open' : '')+'><summary><b>🪨 '+esc(pj_('carryT'))+'</b> <span class="pjN">'+left.length+'</span></summary>'+left.map(function(x){ return '<div class="pjLeftRow" data-pjleft="'+esc(x.id)+'"><span>🪨 '+esc(x.title)+' <small>'+esc(pjTeamName_(x))+' · '+x.pct+'%</small></span><span class="pjBtns"><button class="btn small" data-pjcarry="rock|'+esc(x.id)+'">'+esc(pj_('carry'))+'</button><button class="btn small ghost" data-pjcarry="project|'+esc(x.id)+'">'+esc(pj_('carryP'))+'</button></span></div>'; }).join('')+'</details>';
  var items=pjItems_();
  h+=T.look==='board' ? lh+pjBoardHtml_(items) : pjListHtml_(items, lh);
  if(typeof hwOn_==='function' && hwOn_()) h+='<button class="linkbtn pjMyRocks" data-pjmyrocks="1">'+esc(pj_('qRocks'))+'</button>';
  return h+pjFabsHtml_(teams)+pjSheetHtml_();
}
/* the round ＋ (a project on All, a task in a project or a list), the microphone, and the sheets they open */
function pjFabsHtml_(teams){
  var T=pjT_(), all=pjTabNow_(true)==='all', x=pjWk_(), L=x || all ? null : gptListById_(S.gptList);
  if(T.addOpen) return '<div class="scrim" id="pjAddScrim"></div>'+pjAddHtml_(teams, false);
  if(T.sheet) return '';
  return (all ? '<button class="gtFab" id="pjPlus" aria-label="'+esc(pj_('addOne'))+'">＋</button>' : (x ? pjCanAdd_(x) : L && (L.canEdit || L.scope!=='personal')) ? '<button class="gtFab" id="gtAdd" aria-label="'+esc(t('Add a task'))+'">'+GPT_SVG.plus+'</button>' : '')+
    gvFabHtml_()+(S.gv ? gvHtml_() : '')+(S.gtNew ? gtNewHtml_() : '')+(S.gptOpen && S.gpt ? gtDetailHtml_() : '');
}
function pjAddTeam_(teams){ var T=pjT_(); if(T.add.team && (T.add.team==='me' || teams.some(function(o){ return o.key===T.add.team; }))) return T.add.team;
  if(teams.some(function(o){ return o.key===T.team; })) return T.team; if(T.team==='me' && T.part!=='issues') return 'me';
  var me=S.me, k=me.gpHome ? GP_ROCK.campus+'|'+GP_ROCK.dept+'|' : me.campus+'|'+me.dept+'|'+(me.dept===BL_DEPT ? '' : (me.ministry||'')); return teams.some(function(o){ return o.key===k; }) ? k : (teams[0] ? teams[0].key : 'me'); }
function pjAddHtml_(teams, iss){
  var T=pjT_(), A=T.add, cur=pjAddTeam_(teams);
  if(!iss) return '<div class="gtSheet pjAddSheet" id="pjAddSheet" role="dialog" aria-label="'+esc(pj_('addOne'))+'"><div class="gtDetTop"><b class="pjAddT">'+esc(pj_('addOne'))+'</b><button class="gtTool" id="pjAddNo" aria-label="'+esc(pj_('close'))+'">✕</button></div>'+
    '<input type="text" class="pjAddIn" id="pjNew" maxlength="120" value="'+esc(A.title||'')+'" placeholder="'+esc(pj_('addPh'))+'" aria-label="'+esc(pj_('addPh'))+'"><div class="pjKindPick" role="group">'+[['project','aProject','pWhat'],['rock','aRock','rWhat']].map(function(x){ return '<button data-pjaddkind="'+x[0]+'" class="'+(A.kind===x[0]?'on':'')+'" aria-pressed="'+(A.kind===x[0])+'"><b>'+esc(pj_(x[1]))+'</b><small>'+esc(pj_(x[2]))+'</small></button>'; }).join('')+'</div>'+
    '<label class="pjFor">'+esc(pj_('forTeam'))+' <select id="pjAddTeam">'+teams.map(function(o){ return '<option value="'+esc(o.key)+'"'+(cur===o.key?' selected':'')+'>'+esc(o.name)+'</option>'; }).join('')+'<option value="me"'+(cur==='me'?' selected':'')+'>'+esc(pj_('own'))+'</option></select></label><button class="btn" id="pjAddBtn"'+(T.busy?' disabled':'')+'>'+esc(pj_('add'))+'</button></div>';
  return '<div class="card pjAdd">'+(((T.d.issues||[]).some(function(i){ return i.status==='open' && pjIssueShown_(i); })) ? '' : '<p class="hint" style="margin:0 0 8px">'+esc(pj_('isub'))+'</p>')+'<div class="lmAddRow"><input type="text" id="pjNew" maxlength="120" value="'+esc(A[iss?'issue':'title']||'')+'" placeholder="'+esc(pj_(iss ? 'addIs' : 'addPh'))+'" aria-label="'+esc(pj_(iss ? 'addIs' : 'addPh'))+'"><button class="btn small" id="pjAddBtn"'+(T.busy?' disabled':'')+'>'+esc(pj_('add'))+'</button></div>'+
    '<div class="pjAddOpts">'+
    '<label class="pjFor">'+esc(pj_('forTeam'))+' <select id="pjAddTeam">'+teams.map(function(o){ return '<option value="'+esc(o.key)+'"'+(cur===o.key?' selected':'')+'>'+esc(o.name)+'</option>'; }).join('')+'</select></label></div></div>';
}
function pjKindTag_(x){ if(x.k==='task'){ var L=S.wk==='' && x.t.listId!==S.gptList ? gptListById_(x.t.listId) : null; return (x.ask ? '<span class="pjTag">'+esc(pj_('asked'))+'</span>' : '')+(S.wk==='' ? pjChipHtml_(x.t) : '')+(L ? '<span class="pjTag">'+esc(gptChipName_(L))+'</span>' : ''); } return x.k==='rock' ? '<span class="pjTag rock">🪨 Q'+x.q+'</span>' : '<span class="pjTag">📁</span>'; }
function pjMeta_(x){ var a=x.k==='task' ? x.who.map(function(id){ return esc(firstName_(gptPerson_(id).name)); }) : [esc(pjWho_(x)), esc(pjTeamName_(x))]; if(x.due) a.push('<span'+(pjLate_(x)?' class="pjLate"':'')+'>'+esc(x.k==='task' ? gptWhen_(x.t) : pjDue_(x.due))+'</span>'); return a.join(' · '); }
function pjDue_(iso){ return gptWhen_({ due:iso }); }
function pjProg_(x){ return (x.taskN ? '<span class="pjSmall">'+esc(pj_('nOfM',{d:x.taskDone, n:x.taskN}))+'</span>' : x.k==='rock' ? '<span class="pjSmall">'+x.pct+'%</span>' : '')+(x.pct!=null ? '<span class="rtBar"><i style="width:'+x.pct+'%"></i></span>' : ''); }
function pjBoardHtml_(items){
  var T=pjT_(), n=function(c){ return items.filter(function(x){ return x.col===c; }).length; }, on=T.tab || (n('doing') ? 'doing' : n('todo') ? 'todo' : n('stuck') ? 'stuck' : 'todo');   // a phone shows one column at a time
  return '<p class="hint pjHint pjWide">'+esc(pj_('drag'))+'</p><div class="pjTabs" role="tablist">'+PJ_COLS.map(function(c){ return '<button role="tab" class="'+(on===c?'on':'')+'" aria-selected="'+(on===c)+'" data-pjtab="'+c+'"><i class="rtDot pj-'+c+'"></i>'+esc(pj_(c))+' <b>'+n(c)+'</b></button>'; }).join('')+'</div><p class="hint pjHint pjPhone">'+esc(pj_('dragP'))+'</p><div class="rtBoardWrap" id="pjBoardWrap" data-noptr="1"><div class="rtBoard pjBoard" id="pjBoard">'+PJ_COLS.map(function(c){
    var l=items.filter(function(x){ return x.col===c; });
    return '<div class="rtCol pjCol'+(on===c?' on':'')+'" data-pjcol="'+c+'"><div class="rtColHead"><i class="rtDot pj-'+c+'"></i><b>'+esc(pj_(c))+'</b><span>'+l.length+'</span></div>'+
      l.map(function(x){ return '<button class="rtCard pjCard pj-'+c+(x.k==='rock'?' rock':'')+'" data-pjcard="'+x.k+'|'+esc(x.id)+'"'+(x.can?' data-pjdrag="1"':'')+'>'+(x.k==='task' ? (pjKindTag_(x) ? '<span class="pjCardTop">'+pjKindTag_(x)+'</span>' : '') : '<span class="pjCardTop">'+pjKindTag_(x)+'</span>')+'<b class="rtCardT">'+esc(x.title)+'</b><span class="rtCardSub">'+pjMeta_(x)+'</span>'+pjProg_(x)+'</button>'; }).join('')+(l.length ? '' : '<p class="hint pjNone">'+esc(pj_('none'))+'</p>')+'</div>'; }).join('')+'</div></div>';
}
/* The list, easy to read (Dec 2026, Uriah: "it looked just a little messy … ease of use layout"): the quarter's rocks, then projects, what is
   stuck or late first; a tap on where it stands changes it, a tap on its progress folds out its tasks, a tap on its name opens it. */
var PJ_ORD={ stuck:0, doing:2, todo:3, done:4 };
function pjWay_(x){ return x.k+'|'+x.id; }
function pjStats_(x, attr, ro){ return PJ_COLS.map(function(c){ return '<button class="pjSt pj-'+c+(x.col===c?' on':'')+'" '+attr+'="'+c+'" aria-pressed="'+(x.col===c)+'"'+(ro||'')+'>'+esc(pj_(c))+'</button>'; }).join(''); }
function pjItemHtml_(x, multi){
  var T=pjT_(), key=pjWay_(x), st=T.stFor===key, op=T.exp===key && !T.sheet, tx=x.taskN ? pj_('nOfM',{d:x.taskDone, n:x.taskN}) : x.can || x.owner===S.me.id ? pj_('addTasks') : pj_('noTasks');
  return '<div class="pjItem pj-'+x.col+'" data-pjitem="'+esc(key)+'"><div class="pjTop"><button class="pjName" data-pjcard="'+esc(key)+'"><b>'+esc(x.title)+'</b><small>'+esc(pjWho_(x))+(multi ? ' · '+esc(pjTeamName_(x)) : '')+(x.due ? ' · <span'+(pjLate_(x) ? ' class="pjLate"' : '')+'>'+esc(pjDue_(x.due))+'</span>' : '')+'</small></button>'+
    '<button class="pjChip" data-pjstat="'+esc(key)+'" aria-expanded="'+st+'" aria-label="'+esc(pj_('where')+' '+pj_(x.col))+'"'+(x.can ? '' : ' disabled')+'><i class="rtDot pj-'+x.col+'"></i>'+esc(pj_(x.col))+(x.can ? ' <span aria-hidden="true">▾</span>' : '')+'</button></div>'+
    (st ? '<div class="pjStatus" role="group" aria-label="'+esc(pj_('where'))+'">'+pjStats_(x, 'data-pjmv')+'</div>' : '')+
    (x.lead ? '' : '<button class="pjFold" data-pjfold="'+esc(key)+'" aria-expanded="'+op+'">'+(x.taskN || x.pct ? '<span class="rtBar"><i style="width:'+x.pct+'%"></i></span>' : '')+'<span>'+(x.k==='rock' && !x.taskN && x.pct ? x.pct+'% · ' : '')+esc(tx)+'</span><span aria-hidden="true">'+(op ? '▴' : '▾')+'</span></button>')+
    (op ? pjTasksHtml_(x, true) : '')+'</div>';
}
function pjListHtml_(items, left){
  var T=pjT_(), C=rkQ_('now'), N=rkQ_('next'), keys={}; items.forEach(function(x){ keys[pjKey_(x)]=1; }); var multi=Object.keys(keys).length>1, wl=rkWeeksLeft_();
  var L=items.slice().sort(function(a, b){ var o=function(x){ return pjLate_(x) ? 1 : PJ_ORD[x.col]; }; return o(a)-o(b); }), row=function(x){ return pjItemHtml_(x, multi); };
  var of=function(k, f){ return L.filter(function(x){ return x.k===k && f(x); }); }, open=function(x){ return x.col!=='done'; }, done=function(x){ return x.col==='done'; }, A=of('rock', function(x){ return open(x) && !x.next; }), B=of('project', open), pane=pjPane_(A, B);
  var sec=function(g, head, l, none){ return '<section class="card pjSec" data-pjgroup="'+g+'">'+head+(l.length ? l.map(row).join('') : '<p class="hint" style="margin:0">'+esc(none)+'</p>')+'</section>'; };
  var fold=function(g, head, l){ return l.length ? '<details class="card pjSec pjMore" data-pjgroup="'+g+'"'+(T.open && T.open[g] ? ' open' : '')+'><summary><b>'+head+'</b> <span class="pjN">'+l.length+'</span></summary>'+l.map(row).join('')+'</details>' : ''; };
  var tab=function(k, ic, name, n){ var on=pane===k; return '<button class="gtTab'+(on ? ' on' : '')+'" role="tab" aria-selected="'+on+'" data-pjpane="'+k+'">'+ic+' '+esc(pj_(name))+(n ? ' <span class="pjN">'+n+'</span>' : '')+'</button>'; }, box=function(k, h){ return '<div class="pjPane" role="tabpanel" data-pjpanel="'+k+'"'+(pane===k ? '' : ' inert')+'>'+h+'</div>'; };
  return '<div class="pjTwo" role="tablist">'+tab('rock', '🪨', 'rocks', A.length)+tab('project', '📁', 'projects', B.length)+'<i id="pjLine"'+(pane==='project' ? ' style="transform:translateX(100%)"' : '')+'></i></div><div class="pjList" id="pjList">'+
    box('rock', left+sec('rock', '<div class="pjHead"><h3>Q'+C.q+'</h3><small>'+esc(wl===1 ? pj_('wk1') : pj_('wkN',{n:wl}))+'</small></div>', A, pj_('noRocks'))+fold('next', esc(pj_('qNext',{q:N.q})), of('rock', function(x){ return open(x) && x.next; }))+fold('doneR', '✓ '+esc(pj_('done')), of('rock', done)))+
    box('project', sec('project', '', B, pj_('noProjs'))+fold('doneP', '✓ '+esc(pj_('done')), of('project', done)))+'</div>';
}
/* Rocks | Projects, side by side (Uriah: "that Google Tasks slidey on the top … it slides between projects and rocks"): the list is one row of two
   panes the phone itself scrolls and snaps, so it follows the finger; the line under the tabs goes with it. Whichever it stops on is T.pane. */
function pjPane_(A, B){ var T=pjT_(); return T.pane || (T.sheet && T.sheet.k) || (!A.length && B.length ? 'project' : 'rock'); }
function pjSlide_(){
  var box=document.getElementById('pjList'), line=document.getElementById('pjLine'); if(!box) return;
  var P=[].slice.call(box.querySelectorAll('.pjPane')), tabs=document.querySelectorAll('[data-pjpane]'), stop=0, at=P[0].hasAttribute('inert') ? 1 : 0;
  var fit=function(all){ box.style.height=(all ? Math.max(P[0].offsetHeight, P[1].offsetHeight) : P[at].offsetHeight)+'px'; };
  var rest=function(){ at=box.scrollLeft>box.clientWidth/2 ? 1 : 0; var k=P[at].getAttribute('data-pjpanel'), moved=pjT_().pane!==k; pjT_().pane=k; if(moved) pjT_().add.kind=k;
    P.forEach(function(p, i){ p.inert=i!==at; }); tabs.forEach(function(b, i){ b.classList.toggle('on', i===at); b.setAttribute('aria-selected', i===at); }); fit(); };
  box.scrollLeft=at*box.clientWidth; fit();
  box.onscroll=function(){ if(!box.clientWidth) return; line.style.transform='translateX('+(100*box.scrollLeft/box.clientWidth)+'%)'; fit(true); clearTimeout(stop); stop=setTimeout(rest, 110); };
  if(window.ResizeObserver){ var w=box.clientWidth, ro=new ResizeObserver(function(){ requestAnimationFrame(function(){ if(!box.isConnected){ ro.disconnect(); return; } if(box.clientWidth!==w){ w=box.clientWidth; box.scrollLeft=at*w; } fit(); }); }); ro.observe(P[0]); ro.observe(P[1]); }
}

/* ---------- a card, opened ---------- */
function pjSheetHtml_(){
  var T=pjT_(), H=T.sheet; if(!H) return '';
  var x=pjFind_(H.k, H.id); if(!x){ T.sheet=null; T.f=null; return ''; }
  var F=T.f && T.f.id===x.id ? T.f : (T.f={ id:x.id, title:x.title, note:x.note, due:x.due }), ro=x.can ? '' : ' disabled', C=rkQ_('now'), N=rkQ_('next');
  var h='<div class="scrim" id="pjScrim"></div><div class="gtSheet pjSheet" id="pjSheet" role="dialog" aria-label="'+esc(x.title)+'"><div class="gtDetTop"><button class="gtTool" id="pjClose" aria-label="'+esc(pj_('close'))+'">←</button><span class="gtDetList">'+pjKindTag_(x)+' '+esc(pjTeamName_(x))+'</span>'+(x.can && x.k==='project' ? '<button class="gtTool" id="pjDel" aria-label="'+esc(pj_('del'))+'">🗑</button>' : '')+'</div>';
  if(x.lead) h+='<p class="hint" style="margin:0">'+esc(pj_('meeting'))+'. '+esc(pj_('readOnly'))+'</p>';
  h+='<textarea class="gtDetTitle" data-pjf="title" rows="1" maxlength="120" aria-label="'+esc(pj_('name'))+'"'+ro+'>'+esc(F.title)+'</textarea>'+
    '<div class="pjStatus" role="group" aria-label="'+esc(pj_('where'))+'">'+pjStats_(x, 'data-pjst', ro)+'</div>'+
    (x.k==='rock' && !x.taskN ? rkPctHtml_(rkFind_(x.id), 'pj', x.can) : x.taskN ? '<div>'+pjProg_(x)+'</div>' : '')+(x.lead ? '' : pjTasksHtml_(x));
  if(x.dept!==ME_ROCK) h+='<div><div class="pjLbl">'+esc(pj_('owner'))+'</div>'+(x.can ? ppickHtml_({ key:'pj', people:ppickPeopleFor_({ campus:x.campus===GP_ROCK.campus ? S.me.campus : x.campus, scope:x.ministry?'ministry':'dept', dept:x.dept, ministry:x.ministry }), chosen:x.owner ? [x.owner] : [],
      onPick:function(id){ pjSet_({ owner:id }); }, onRemove:function(){ pjSet_({ owner:'' }); } }) : esc(pjWho_(x)))+'</div>';
  if(x.k==='project') h+='<label class="pjLbl">'+esc(pj_('due'))+'<input type="date" data-pjf="due" value="'+esc(F.due||'')+'"'+ro+'></label>';
  h+='<label class="pjLbl">'+esc(pj_('notes'))+'<textarea data-pjf="note" rows="3" maxlength="1200"'+ro+'>'+esc(F.note)+'</textarea></label>';
  if(x.can){
    if(T.pick===x.id) h+='<div class="pjPick"><b>'+esc(pj_('which'))+'</b><span class="pjBtns"><button class="btn small" data-pjto="rock|now">'+esc(pj_('qNow',{q:C.q}))+'</button><button class="btn small" data-pjto="rock|next">'+esc(pj_('qNext',{q:N.q}))+'</button><button class="btn small ghost" id="pjPickNo">'+esc(pj_('cancel'))+'</button></span></div>';
    else h+='<button class="btn" id="pjSave">'+esc(pj_('save'))+'</button><button class="linkbtn inline pjTurn" id="'+(x.k==='rock' ? 'pjToProj' : 'pjToRock')+'">'+esc(pj_(x.k==='rock' ? 'toProj' : 'toRock'))+'</button>';
  }
  return h+'</div>';
}
function pjTasksHtml_(x, bare){
  var T=pjT_(); if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0);
  var key=x.k==='rock' ? 'rockId' : 'projId', l=((S.gpt && S.gpt.tasks)||[]).filter(function(y){ return y[key]===x.id && y.status!=='request' && y.status!=='declined'; })
    .sort(function(a, b){ return (a.done?1:0)-(b.done?1:0) || String(a.due||'9999').localeCompare(String(b.due||'9999')); });
  var h='<div class="pjTasks">'+(bare ? '' : '<div class="pjLbl">'+esc(pj_('tasks'))+'</div>')+(!S.gpt ? '<p class="hint" style="margin:4px 0">'+esc(pj_('loading'))+'</p>' : l.length ? l.map(function(y){ var due=y.due ? gptWhen_(y) : '', who=(y.assignees||[]).slice(0,2).map(function(id){ return firstName_(staffName_(id)); }).filter(Boolean).join(', ');
    return '<div class="rtTask'+(y.done?' done':'')+'"><button class="gtCheck small'+(y.done?' on':'')+'" data-pjtick="'+esc(y.id)+'" role="checkbox" aria-checked="'+!!y.done+'" aria-label="'+esc(y.title)+'">'+(y.done?'✓':'')+'</button><span class="rtTaskTx">'+esc(y.title)+'</span>'+(typeof learnBtnHtml_==='function' ? learnBtnHtml_(y) : '')+(who ? '<span class="rtChip">'+esc(who)+'</span>' : '')+(due ? '<span class="rtChip'+(!y.done && y.due<todayStr()?' late':'')+'">'+esc(due)+'</span>' : '')+'</div>'; }).join('') : '<p class="hint" style="margin:4px 0">'+esc(pj_('noTasks'))+'</p>');
  if(x.can || x.owner===S.me.id) h+='<div class="lmAddRow rtAdd"><input type="text" id="pjTaskNew" maxlength="200" value="'+esc(T.t[x.id]||'')+'" placeholder="'+esc(pj_('addTask'))+'" aria-label="'+esc(pj_('addTask'))+'"><button class="btn small" id="pjTaskAdd">'+esc(pj_('add'))+'</button></div>';
  return h+'</div>';
}

/* ---------- issues ---------- */
function pjUpBtns_(i, c){   // one step up at a time: the team's to the department's leader, theirs to the leadership meeting
  if(i.lead || i.campus===GP_ROCK.campus) return ''; var up='data-pjup="up|'+esc(i.id)+'"'; if(i.dept===ME_ROCK) return S.me.dept===BL_DEPT || !(S.me.dept || S.me.gpHome) ? '' : c(up, '👥', 'toTeam', '');
  if(i.level!=='dept' && i.ministry) return c(up, '↑', 'cUd', 'cUw');
  return pjLeads_() ? c(up, '↑', 'cUl', 'cUw')+(i.level==='dept' ? c('data-pjup="back|'+esc(i.id)+'"', '↩', 'giveBack', '') : '') : ''; }
function pjNotifItems_(){   // the bell: an issue pushed up to me
  if(!pjOn_()) return []; return ((S.projGlance||{}).up||[]).map(function(i){ return { when:i.at, text:pj_('bell',{name:firstName_(staffName_(i.by)||'')||t(i.ministry), title:i.title}), actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-pjgoissues="1">'+esc(pj_('open'))+'</button>' }; }); }
/* what can become of an issue, one under another (it was four or five buttons on every card) */
function pjChoicesHtml_(i){
  var c=function(attr, ic, k, w){ return '<button class="pjChoice" '+attr+'><span aria-hidden="true">'+ic+'</span><span><b>'+esc(pj_(k))+'</b>'+(w ? '<small>'+esc(pj_(w))+'</small>' : '')+'</span></button>'; }, own=!(i.level==='dept' && !i.lead && !pjLeads_());
  return '<div class="pjChoices">'+(own ? c('data-pjmake="project||'+esc(i.id)+'"', '📁', 'cP', 'cPw')+c('data-pjpick="'+esc(i.id)+'"', '🪨', 'cR', 'cRw') : '')+c('data-pjsolve="'+esc(i.id)+'"', '✓', 'cS', 'cSw')+pjUpBtns_(i, c)+'</div>'; }
function pjIssuesHtml_(){
  var T=pjT_(), all=(T.d.issues||[]).filter(function(i){ return pjIssueShown_(i); }), op=all.filter(function(i){ return i.status==='open' && (i.lead || i.level!=='lead'); }).sort(function(a,b){ return String(b.at||'').localeCompare(String(a.at||'')); }), up=all.filter(function(i){ return i.status==='open' && !i.lead && i.level==='lead'; }), cl=all.filter(function(i){ return i.status!=='open'; }), C=rkQ_('now'), N=rkQ_('next');
  var h='<div id="pjIssues">'+(op.length ? op.map(function(i){ var by=firstName_(staffName_(i.by)||'');
    return '<div class="card pjIssue" data-pjissue="'+esc(i.id)+'"'+(i.dept===ME_ROCK ? ' data-pjlearn' : '')+'>'+(i.lead ? '' : '<button class="gptX pjIsX" data-pjisdel="'+esc(i.id)+'" aria-label="'+esc(pj_('del'))+'">×</button>')+'<b>'+esc(i.title)+'</b>'+(i.note ? '<p>'+esc(i.note)+'</p>' : '')+(i.level==='dept' && !i.lead ? '<span class="pjTag up">'+esc(pjLeads_() ? pj_('fromMin',{name:t(i.ministry||i.dept)}) : pj_('withDept'))+'</span> ' : '')+'<small>'+esc(i.lead ? pj_('meeting') : pjTeamName_(i))+(by ? ' · '+esc(by) : '')+'</small>'+
      (T.solve===i.id ? '<div class="lmAddRow"><input type="text" id="pjDecide" maxlength="400" value="'+esc(T.solveTx)+'" placeholder="'+esc(pj_('decided'))+'" aria-label="'+esc(pj_('decided'))+'"><button class="btn small" id="pjDecideOk">'+esc(pj_('save'))+'</button></div><button class="linkbtn inline" id="pjDecideNo">'+esc(pj_('cancel'))+'</button>'
      : T.pick===i.id ? '<div class="pjPick"><b>'+esc(pj_('which'))+'</b><span class="pjBtns"><button class="btn small" data-pjmake="rock|now|'+esc(i.id)+'">'+esc(pj_('qNow',{q:C.q}))+'</button><button class="btn small" data-pjmake="rock|next|'+esc(i.id)+'">'+esc(pj_('qNext',{q:N.q}))+'</button><button class="btn small ghost" id="pjPickNo">'+esc(pj_('cancel'))+'</button></span></div>'
      : '<div class="pjBtns"><button class="btn small'+(T.dec===i.id ? ' ghost' : '')+'" data-pjdec="'+esc(i.id)+'" aria-expanded="'+(T.dec===i.id)+'">'+esc(pj_(T.dec===i.id ? 'cancel' : 'decide'))+'</button></div>'+(T.dec===i.id ? pjChoicesHtml_(i) : ''))+'</div>'; }).join('')
    : '<div class="card"><p class="sub" style="margin:0">'+esc(pj_('noIssues'))+'</p></div>');
  if(up.length) h+='<div class="card pjUp" id="pjUp"><b>'+esc(pj_('withLead',{n:up.length}))+'</b><p class="hint" style="margin:2px 0 0">'+esc(pj_('waitLead'))+'</p>'+up.map(function(i){ return '<div class="pjClosed"><span><b>'+esc(i.title)+'</b><small>'+esc(pjTeamName_(i))+'</small></span></div>'; }).join('')+'</div>';
  if(cl.length) h+='<details class="pjGroup"><summary class="rtColHead"><b>'+esc(pj_('closedIs',{n:cl.length}))+'</b></summary>'+cl.map(function(i){ var b=i.became, it=b && pjFind_(b.kind, b.id);
    return '<div class="pjClosed"><span><b>'+esc(i.title)+'</b><small>'+esc(b ? pj_(b.kind==='rock' ? 'becameR' : 'becameP') : (i.decision || pj_('solved')))+'</small></span>'+(it ? '<button class="linkbtn inline" data-pjcard="'+esc(b.kind+'|'+b.id)+'">'+esc(pj_('open'))+'</button>' : b ? '' : '<button class="linkbtn inline" data-pjreopen="'+esc(i.id)+'">'+esc(pj_('reopen'))+'</button>')+'</div>'; }).join('')+'</details>';
  return h+'</div>';
}

/* ---------- saving ---------- */
function pjErr_(d){ var e=d && d.err; return e==='learn_open' ? t('Finish every task under this rock first. Then it is done by itself.') : e==='dept_full' ? pj_('full',{n:d.max||4}) : e==='not_authorized' ? pj_('noWay') : (e==='gone' || e==='not_found') ? pj_('gone') : e==='too_many' ? pj_('many') : pj_('failed'); }
function pjCall_(fn, x, after, y){
  var T=pjT_(); if(T.busy) return; T.busy=true;
  run(fn,[S.auth.user,S.auth.pin,x].concat(y===undefined ? [] : [y]),function(d){ T.busy=false; if(d && d.ok){ pjTake_(d); if(after) after(d); } else { showMsg(pjErr_(d)); if(d && (d.err==='gone' || d.err==='not_found')) T.d=null; } render(); },
    function(){ T.busy=false; showMsg(t('No connection — try again when you are online.')); render(); });
}
/* what was typed in the open sheet and isn't saved yet */
function pjTyped_(){ var T=pjT_(), H=T.sheet, F=T.f, x=H && pjFind_(H.k, H.id), o={}; if(!x || !F || F.id!==x.id || !x.can) return null;
  if(String(F.title).trim() && F.title.trim()!==x.title) o.title=F.title.trim(); if(String(F.note||'').trim()!==x.note) o.note=F.note; if(x.k==='project' && (F.due||'')!==x.due) o.due=F.due||'';
  return Object.keys(o).length ? o : null; }
function pjMoved_(x, col){ pjSave_(x, { status:col }, function(){ if(col==='done' && typeof gpConfetti==='function') gpConfetti(); }); }
function pjAt_(){ var T=pjT_(), w=pjWk_(); return T.sheet || (w ? { k:w.k, id:w.id } : null) || (T.exp ? { k:ppickSplit_(T.exp)[0], id:ppickSplit_(T.exp)[1] } : null); }   // whose tasks are open: the sheet's, or the row's
function pjSave_(x, ch, after){   // a rock through the rocks' own save, a project through its own, a task through GP Tasks'
  if(x.k==='task'){ if(!ch.status || pjT_().busy) return; var y0=x.t, was={ done:y0.done, stage:y0.stage }, fin=ch.status==='done'; y0.done=fin; y0.stage=fin || ch.status==='todo' ? '' : ch.status;   // at once; the server's answer follows
    pjTask_(fin ? { id:x.id, done:true } : { id:x.id, stage:ch.status }, after, function(){ y0.done=was.done; y0.stage=was.stage; }); render(); return; }
  if(x.k==='project') return pjCall_('saveProject', Object.assign({ id:x.id }, ch), after);
  var r=rkFind_(x.id); if(!r) return;
  var y={ id:r.id, title:ch.title||r.title, note:ch.note!==undefined ? ch.note : r.note, owner:ch.owner!==undefined ? ch.owner : (r.owner||''), year:r.year, q:r.q, status:r.status };
  if(ch.status){ y.status=ch.status==='done' ? 'done' : ch.status==='stuck' ? 'off' : 'on'; if(ch.status==='todo' || ch.status==='doing') y.stage=ch.status;
    var v=r.taskN ? Math.round(100*(r.taskDone||0)/r.taskN) : rockPctOf_(r); if(ch.status==='done') y.pct=100; else if(ch.status==='todo') y.pct=0; else if(v>=100) y.pct=90; }
  if(ch.people) y.people=ch.people;
  if(ch.pct!==undefined){ y.pct=ch.pct; y.status=ch.pct>=100 ? 'done' : r.status==='done' ? 'on' : r.status; if(ch.pct>0) y.stage='doing'; }
  pjCall_('saveRock', y, after);
}
function pjSet_(ch){ var H=pjT_().sheet, x=H && pjFind_(H.k, H.id); if(x) pjSave_(x, Object.assign({}, pjTyped_()||{}, ch), function(){ if(ch.status==='done' && typeof gpConfetti==='function') gpConfetti(); }); }
function pjClose_(){ var T=pjT_(), H=T.sheet, x=H && pjFind_(H.k, H.id), ch=pjTyped_(); T.sheet=null; T.pick=''; if(x && ch) pjSave_(x, ch); T.f=null; render(); }
function pjMove_(key, col){ var p=ppickSplit_(key), x=pjFind_(p[0], p[1]); if(!x || !x.can || x.col===col) return; pjMoved_(x, col); }
function pjMake_(kind, id, to, when, typed){
  var Q=rkQ_(when==='next' ? 'next' : 'now'), T=pjT_();
  var go=function(){ pjCall_('projConvert', { kind:kind, id:id, to:to, year:Q.year, q:Q.q }, function(d){ T.pick=''; T.f=null; if(kind!=='issue') S.gpt=null; if(T.sheet) { if(S.wk===kind+'|'+id) S.wk=d.made.kind+'|'+d.made.id; T.sheet={ k:d.made.kind, id:d.made.id }; T.pane=d.made.kind; } showMsg(to==='rock' ? pj_('nowRock',{q:Q.q}) : pj_('nowProj')); }); };
  if(typed){ var H=T.sheet; pjSave_(pjFind_(H.k, H.id), typed, function(){ setTimeout(go, 0); }); } else go();
}
function pjRid_(){ return 'pj'+Date.now().toString(36)+Math.random().toString(36).slice(2, 8); }
function pjAdd_(){
  var T=pjT_(), iss=T.part==='issues', A=T.add, f=iss ? 'issue' : 'title', v=String(A[f]||'').trim(); if(!v){ showMsg(pj_('need')); return; }
  var k=pjAddTeam_(iss && pjIssLeadOnly_() ? pjLeadTeams_() : pjTeams_()), p=k==='me' ? [S.me.campus, ME_ROCK, ''] : k.split('|'), x={ campus:p[0], dept:p[1], ministry:p[2]||'', title:v };
  A.rid=A.rid||pjRid_(); x.rid=A.rid;
  var after=function(d){ A[f]=''; A.rid=''; if(!iss){ T.addOpen=false; T.tab=''; T.pane=A.kind; if(T.fromTab) A.team=''; showMsg(pj_('added')); if(d && d.saved && (T.fromTab || S.wk!=='all')){ var lk=pjLook_(); S.wk=A.kind+'|'+d.saved; pjPlace_(lk); } T.fromTab=false; } if(k!=='me' && T.team!=='mine' && T.team!=='me' && !(iss && pjIssLeadOnly_())) T.team=k; };
  if(iss) return pjCall_('saveIssue', x, after);
  if(A.kind==='rock'){ var Q=rkQ_('now'); x.owner=S.me.id; x.year=Q.year; x.q=Q.q; return pjCall_('saveRock', x, after); }
  pjCall_('saveProject', x, after);
}
function pjTask_(x, after, undo){ var T=pjT_(); if(T.busy) return; T.busy=true;
  run('saveGpTask',[S.auth.user,S.auth.pin,x],function(d){ T.busy=false; if(d && d.ok){ gptTake_(d); if(after) after(); } else { if(undo) undo(); showMsg(pj_('failed')); } render(); }, function(){ T.busy=false; if(undo) undo(); showMsg(t('No connection — try again when you are online.')); render(); }); }
function pjTaskAdd_(){ var T=pjT_(), H=pjAt_(); if(!H) return; var v=String(T.t[H.id]||'').trim(); if(!v){ showMsg(t('Write the task first.')); return; }
  var x={ title:v, rid:pjRid_() }; x[H.k==='rock' ? 'rockId' : 'projId']=H.id; pjTask_(x, function(){ T.t[H.id]=''; setTimeout(function(){ var i=document.getElementById('pjTaskNew'); if(i) i.focus(); }, 0); }); }

/* ---------- in GP Tasks: what a task is part of; on My Home and My Ministry: ways in ---------- */
function pjPickLineHtml_(L, D, canEdit){
  pjNeed_(); var T=pjT_(), C=rkQ_('now'), N=rkQ_('next'), cur=D.projId ? 'project|'+D.projId : D.rockId ? 'rock|'+D.rockId : '', opts=[];
  rocksAll_().forEach(function(r){ if(((r.year===C.year && r.q===C.q) || (r.year===N.year && r.q===N.q)) && r.status!=='done' && (r.campus===L.campus || (r.dept===ME_ROCK && r.owner===S.me.id))) opts.push(pjRockItem_(r)); });
  ((T.d||{}).projects||[]).forEach(function(p){ if(!p.lead && p.status!=='done' && p.campus===L.campus) opts.push(pjProjItem_(p)); });
  if(cur && !opts.some(function(x){ return x.k+'|'+x.id===cur; })){ var q=ppickSplit_(cur), c=pjFind_(q[0], q[1]); if(c) opts.unshift(c); }
  return '<label class="gtLine rtLine"><span class="rtLineIc" aria-hidden="true">📁</span><select id="pjPart" aria-label="'+esc(pj_('part'))+'"'+(canEdit?'':' disabled')+'><option value="">'+esc(pj_('noPart'))+'</option>'+
    opts.map(function(x){ var v=x.k+'|'+x.id; return '<option value="'+esc(v)+'"'+(v===cur?' selected':'')+'>'+(x.k==='rock'?'🪨 ':'📁 ')+esc(x.title)+' — '+esc(pjTeamName_(x))+'</option>'; }).join('')+'</select></label>';
}
function pjChipHtml_(x){ var it=x.projId ? pjFind_('project', x.projId) : x.rockId ? pjFind_('rock', x.rockId) : null; return it ? '<span class="gtChip rtRockChip">'+(it.k==='rock'?'🪨 ':'📁 ')+esc(it.title)+'</span>' : ''; }
function pjMine_(){ return pjOn_() ? ((S.projGlance||{}).mine||[]) : []; }
function pjHomeHtml_(){   // under my rocks on My Home's Rocks page
  if(!pjOn_()) return ''; var l=pjMine_();
  return '<div class="card hmCard" id="pjHome"><div class="hmSub" style="margin-top:0">📁 '+esc(pj_('myP'))+'</div>'+(l.length ? l.map(function(p){ return '<button class="pjRow" data-pjgo="'+esc(p.id)+'"><i class="rtDot pj-'+esc(p.status)+'"></i><span class="pjRowTx"><b>'+esc(p.title)+'</b><small>'+esc(pj_(p.status))+(p.taskN ? ' · '+esc(pj_('nOfM',{d:p.taskDone, n:p.taskN})) : '')+'</small></span><span aria-hidden="true">›</span></button>'; }).join('') : '<p class="sub" style="margin:0 0 8px">'+esc(pj_('none'))+'</p>')+
    '<button class="btn ghost small" data-pjgo="">'+esc(pj_('openAll'))+'</button></div>'; }
/* weekly goals picked from the master list: a goal keeps where it came from (`ref`) — a task's goal and the task finish together */
function pjGoalChoices_(){ var out=[], me=S.me; if(!pjOn_()) return out;
  var C=rkQ_('now'); rocksAll_().forEach(function(r){ if(r.year===C.year && r.q===C.q && r.status!=='done' && r.owner===me.id) out.push({ v:'rock|'+r.id, t:r.title, i:'🪨' }); });
  pjMine_().forEach(function(p){ out.push({ v:'project|'+p.id, t:p.title, i:'📁' }); });
  if(typeof hwMyTasks_==='function') hwMyTasks_().forEach(function(x){ out.push({ v:'task|'+x.id, t:x.title, i:'☑' }); }); return out; }
function pjGoalPickHtml_(written){ var used={}, l; written.forEach(function(g){ if(g.ref) used[g.ref]=1; }); l=pjGoalChoices_().filter(function(x){ return !used[x.v]; });
  return l.length ? '<select id="goalPick" class="goalPick" aria-label="'+esc(pj_('goalPick'))+'"><option value="">'+esc(pj_('goalPick'))+'</option>'+l.map(function(x){ return '<option value="'+esc(x.v)+'">'+x.i+' '+esc(x.t)+'</option>'; }).join('')+'</select>' : ''; }
function pjGoalRefHtml_(g){ if(!g.ref || !pjOn_()) return ''; var k=g.ref.split('|')[0]; return '<button class="linkbtn inline goalRef" data-goalref="'+esc(g.ref)+'">'+(k==='rock' ? '🪨 '+esc(pj_('aRock').slice(3)) : k==='project' ? '📁 '+esc(pj_('aProject').slice(3)) : '☑ '+esc(pj_('aTask')))+' ›</button>'; }
function pjGoalAdd_(ref){ if(S.busy) return; var c=pjGoalChoices_().filter(function(x){ return x.v===ref; })[0], wk=goalsViewWeek(), rec=goalsForWeek(wk), w=(rec && rec.items) ? rec.items.filter(function(i){ return i.text; }).slice() : [];
  if(!c || w.length>=3) return; w.push({ text:c.t, pct:0, metricKey:'', ref:ref }); S.busy=true; gpTap(); gpSaveGoals_(wk, w, function(){ S.busy=false; render(); }); }
/* My Home's boxes while this is on: Projects (rocks, projects and to-dos), Weekly goals, Issues, Scorecard */
function pjHomeBox_(R, T, more){
  var mine=pjMine_(), today=todayStr(), ln=function(x){ return '<div class="hwLine" data-hw'+x.k+'><span class="'+(x.k==='task' ? 'hwLChk' : 'hwLDot')+'"'+(x.c ? ' style="background:'+x.c+'"' : '')+'></span><span class="hwLTxt">'+esc(x.t)+'</span>'+(x.w || '')+'</div>'; };
  var big=R.list.map(function(r){ var p=rockPctOf_(r), c=r.status==='off' ? 'var(--bad)' : r.status==='done' ? 'var(--accent)' : 'var(--good)'; return { k:'rock', t:r.title, c:c, w:'<span class="hwLBar"><i style="width:'+p+'%;background:'+c+'"></i></span>' }; })
    .concat(mine.map(function(p){ return { k:'project', t:'📁 '+p.title+(p.sample ? ' ('+gd_('smp')+')' : ''), c:p.status==='stuck' ? 'var(--bad)' : p.status==='doing' ? 'var(--good)' : 'var(--faint)' }; }));
  var td=T.list.map(function(x){ return { k:'task', t:x.title, w:'<span class="hwLWhen">'+esc(!x.due ? '' : x.due<today ? hw_('lateOne') : x.due===today ? hw_('today') : gptDayLabel_(x.due))+'</span>' }; });
  var a=big.slice(0, Math.max(2, 4-Math.min(td.length, 2))), b=td.slice(0, 4-a.length), n=big.length+td.length;
  return '<button class="hwW hwText" data-hmw="rocks"><div class="hwTop"><span class="hwName">'+(typeof g4Ico_==='function' ? g4Ico_('tasks',18)+' ' : '')+'GP Tasks</span>'+(R.list.length ? '<span class="hwChip">🪨 '+R.on+'/'+R.list.length+'</span>' : '')+'</div>'+
    (n ? '<div class="hwLines">'+a.concat(b).map(ln).join('')+'</div>'+more(n-a.length-b.length) : '<div class="hwEmpty">'+esc(pj_('noProj'))+'<small>'+esc(hw_('addRock'))+'</small></div>')+
    '<div class="hwSub">'+esc(pj_('todoN',{n:T.open}))+(T.late ? ' · <span class="pjLate">'+esc(pj_('lateN',{n:T.late}))+'</span>' : '')+'</div></button>'; }
function pjIssueBox_(more){ var G=S.projGlance||{}, l=G.issues||[], n=G.issueN||0;
  return '<button class="hwW hwText" data-hmw="issues"><div class="hwTop"><span class="hwName">⚠️ '+esc(pj_('issues'))+'</span>'+(n ? '<span class="hwChip">'+n+'</span>' : '')+'</div>'+
    (l.length ? '<div class="hwLines">'+l.slice(0, 3).map(function(i){ return '<div class="hwLine" data-hwissue><span class="hwLDot" style="background:var(--amber)"></span><span class="hwLTxt">'+(i.own ? '🔒 ' : i.level==='dept' ? '↑ ' : '')+esc(i.title)+'</span></div>'; }).join('')+'</div>'+more(n-Math.min(3, l.length)) : '<div class="hwEmpty">'+esc(pj_('noIssues'))+'<small>'+esc(pj_('addIssue'))+'</small></div>')+
    '<div class="hwSub">'+esc(pj_('nIssues',{n:n}))+'</div></button>'; }
function pjToIssues_(){ var T=pjT_(); T.part='issues'; T.team='mine'; T.sheet=null; T.f=null; T.solve=''; T.pick=''; S.view='projects'; S.pjHw=true; }
function pjToProjects_(){ var T=pjT_(); T.part='projects'; T.team='mine'; T.sheet=null; T.f=null; T.addOpen=false; S.wk='all'; S.gptOpen=null; S.view='projects'; S.pjHw=true; }
function pjFromRocksHtml_(sel){ return pjOn_() ? '<button class="linkbtn" data-pjteam="'+esc(S.me.campus+'|'+sel.dept+'|'+(sel.dept===BL_DEPT ? '' : sel.min))+'" style="padding-left:0">▦ '+esc(pj_('seeBoard'))+' ›</button>' : ''; }

/* ---------- dragging a card: at once with a mouse, after a hold with a finger ---------- */
function bindProjects_(){
  rkBindSliders_('pj', function(id, v){ var x=pjFind_('rock', id); if(x) pjSave_(x, Object.assign({}, pjTyped_()||{}, { pct:v }), function(){ if(v>=100 && typeof gpConfetti==='function') gpConfetti(); }); });
  pjSlide_();
  var wrap=document.getElementById('pjBoardWrap'); if(!wrap) return;
  if(pjT_().bx) wrap.scrollLeft=pjT_().bx; wrap.onscroll=function(){ pjT_().bx=wrap.scrollLeft; };
  wrap.querySelectorAll('[data-pjdrag]').forEach(function(card){
    card.addEventListener('pointerdown', function(e){
      if(e.button || pjT_().busy) return;
      var sx=e.clientX, sy=e.clientY, g=null, over=null, touch=e.pointerType!=='mouse', hold=null, tick=null, px=sx;
      var start=function(){ var r=card.getBoundingClientRect(); g=card.cloneNode(true); g.className+=' pjGhost'; g.removeAttribute('data-pjcard'); g.style.width=r.width+'px'; g.style.left=r.left+'px'; g.style.top=r.top+'px'; document.body.appendChild(g); card.classList.add('pjLifted'); if(touch) gpTap();
        tick=setInterval(function(){ var w=wrap.getBoundingClientRect(); if(px<w.left+44) wrap.scrollLeft-=12; else if(px>w.right-44) wrap.scrollLeft+=12; }, 16); };
      var move=function(ev){ px=ev.clientX; var dx=ev.clientX-sx, dy=ev.clientY-sy;
        if(!g){ if(touch){ if(Math.abs(dx)+Math.abs(dy)>10) end(); return; } if(Math.abs(dx)+Math.abs(dy)<6) return; start(); }
        g.style.transform='translate('+dx+'px,'+dy+'px) rotate(1.5deg)'; var o=null; document.querySelectorAll('[data-pjcol], [data-pjtab]').forEach(function(c){ var r=c.getBoundingClientRect(), tab=c.hasAttribute('data-pjtab'); if(r.width && ev.clientX>=r.left && ev.clientX<=r.right && (!tab ? !o : ev.clientY>=r.top-14 && ev.clientY<=r.bottom+14)) o=c; });
        if(o!==over){ if(over) over.classList.remove('pjOver'); over=o; if(over) over.classList.add('pjOver'); } };
      var block=function(ev){ if(g) ev.preventDefault(); };
      var end=function(ev){ clearTimeout(hold); clearInterval(tick); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); card.removeEventListener('touchmove', block);
        if(!g) return; g.remove(); card.classList.remove('pjLifted'); if(over) over.classList.remove('pjOver'); pjT_().dragged=Date.now();
        if(over && ev && ev.type==='pointerup') pjMove_(card.getAttribute('data-pjcard'), over.getAttribute('data-pjcol') || over.getAttribute('data-pjtab')); };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); card.addEventListener('touchmove', block, { passive:false });
      if(touch) hold=setTimeout(start, 350);
    });
    card.addEventListener('contextmenu', function(e){ e.preventDefault(); });
  });
}

/* ---------- one listener for the taps ---------- */
(function(){
  if(typeof document==='undefined' || document._pjBound) return; document._pjBound=true;
  var hit=function(e, a){ return e.target && e.target.closest ? e.target.closest('['+a+']') : null; }, id=function(e){ var b=e.target && e.target.closest && e.target.closest('[id^="pj"]'); return b ? b.id : ''; };
  document.addEventListener('click', function(e){
    var b, T, i=id(e), v;
    if((b=hit(e, 'data-pjpart'))){ v=b.getAttribute('data-pjpart'); gpTap(); T=pjT_(); T.sheet=null; T.f=null; T.pick=''; T.solve=''; T.addOpen=false; T.stFor=''; T.dec=''; S.gtNew=null; S.gptOpen=null;
      if(v==='calendar'){ if(S.view===v) return; S.view='calendar'; if(!S.cal) S.calMonth=null; }
      else if(v==='issues'){ T.part=v; if(T.team==='me') T.team='mine'; S.view='projects'; }
      else { var there=S.view==='tasks' || (S.view==='projects' && T.part==='projects'), lk=there ? pjLook_() : T.look; if(there || S.wk===undefined || S.wk===null) S.wk='all'; pjPlace_(lk); }   // back to the tab that was open; tapped again there, All
      render(); window.scrollTo(0,0); return; }
    if((b=hit(e, 'data-pjgo'))){ v=b.getAttribute('data-pjgo'); gpTap(); S.hmOpen=null; pjOpen_('projects'); if(v) pjGoTab_('project|'+v); return; }
    if((b=hit(e, 'data-pjteam'))){ gpTap(); pjOpen_('projects', b.getAttribute('data-pjteam')); return; }
    if(hit(e, 'data-pjgoissues')){ gpTap(); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); pjOpen_('issues'); return; }
    if((b=hit(e, 'data-goalref'))){ var gr=ppickSplit_(b.getAttribute('data-goalref')); gpTap(); if(gr[0]==='task'){ S.view='tasks'; S.gptFrom='week'; S.gptPageScope=null; S.gptOpen=gr[1]; S.gptDraft=null; S.hmOpen=null; render(); window.scrollTo(0,0); } else { S.hmOpen=null; pjOpen_('projects'); pjGoTab_(gr[0]+'|'+gr[1]); } return; }
    if((b=hit(e, 'data-pjtstage'))){ v=ppickSplit_(b.getAttribute('data-pjtstage')); gpTap(); var ty=pjFind_('task', v[1]); if(ty && ty.col!==v[0]) pjMoved_(ty, v[0]); return; }
    if(!pjOn_() || !(S.view==='projects' || (S.view==='tasks' && !S.gptPageScope))) return; T=pjT_();
    if((b=hit(e, 'data-pjgotab'))){ if(Date.now()-(T.dragged||0)<350) return; gpTap(); pjGoTab_(b.getAttribute('data-pjgotab')); return; }
    if((b=hit(e, 'data-pjstep'))){ pjStep_(+b.getAttribute('data-pjstep'), S.view==='projects'); return; }
    if(i==='pjNewTab'){ gpTap(); T.part='projects'; T.addOpen=true; T.fromTab=true; T.add.kind='project'; T.add.team=''; render(); var nn=document.getElementById('pjNew'); if(nn) nn.focus(); return; }
    if((b=hit(e, 'data-pjdetail'))){ var dk=ppickSplit_(b.getAttribute('data-pjdetail')); gpTap(); T.sheet={ k:dk[0], id:dk[1] }; T.f=null; T.pick=''; T.stFor=''; if(S.ppick) delete S.ppick.pj; render(); return; }
    if(hit(e, 'data-pjmyrocks')){ gpTap(); S.pjHw=false; S.view='week'; S.hmOpen='rocks'; render(); window.scrollTo(0,0); return; }
    if(i==='pjBack'){ if(S.pjHw && typeof hwCloseApp_==='function' && hwOn_()){ hwCloseApp_(T.part==='issues' ? 'issues' : 'rocks', function(){ S.view='week'; S.pjHw=false; }); return; } gpTap(); S.pjHw=false; S.view='week'; render(); window.scrollTo(0,0); return; }
    if(i==='pjRetry'){ T.err=false; pjLoad_(); render(); return; }
    if((b=hit(e, 'data-pjlook'))){ v=b.getAttribute('data-pjlook'); lsSet('gp-pj-look2', v); gpTap(); T.sheet=null; T.f=null; S.gptOpen=null; S.gtNew=null; pjPlace_(v); render(); return; }
    if((b=hit(e, 'data-pjaddkind'))){ T.add.kind=b.getAttribute('data-pjaddkind'); gpTap(); render(); return; }
    if(i==='pjAddScrim' || i==='pjAddNo'){ T.addOpen=false; T.fromTab=false; render(); return; }
    if((b=hit(e, 'data-pjtab'))){ if(Date.now()-(T.dragged||0)<350) return; T.tab=b.getAttribute('data-pjtab'); gpTap(); render(); return; }
    if((b=hit(e, 'data-pjpane'))){ var bx=document.getElementById('pjList'); gpTap(); if(bx) bx.scrollTo({ left:b.getAttribute('data-pjpane')==='project' ? bx.clientWidth : 0, behavior:window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    if((b=hit(e, 'data-pjstat'))){ v=b.getAttribute('data-pjstat'); T.stFor=T.stFor===v ? '' : v; gpTap(); render(); return; }
    if((b=hit(e, 'data-pjmv'))){ v=T.stFor; T.stFor=''; gpTap(); var mx=pjFind_(ppickSplit_(v)[0], ppickSplit_(v)[1]), mc=b.getAttribute('data-pjmv'); if(mx && mx.col!==mc) pjMoved_(mx, mc); render(); return; }
    if((b=hit(e, 'data-pjfold'))){ v=b.getAttribute('data-pjfold'); T.exp=T.exp===v ? '' : v; gpTap(); render(); return; }
    if((b=e.target.closest && e.target.closest('.pjMore > summary'))){ T.open=T.open||{}; T.open[b.parentNode.getAttribute('data-pjgroup')]=!b.parentNode.open; return; }
    if((b=hit(e, 'data-pjdec'))){ v=b.getAttribute('data-pjdec'); T.dec=T.dec===v ? '' : v; gpTap(); render(); return; }
    if(i==='pjPlus'){ gpTap(); T.addOpen=true; if(T.look==='list') { var pn=document.querySelector('.pjPane:not([inert])'); T.add.kind=pn ? pn.getAttribute('data-pjpanel') : 'project'; } render(); var ni=document.getElementById('pjNew'); if(ni && T.addOpen) ni.focus(); return; }
    if(b=e.target.closest && e.target.closest('#pjLeft summary')){ T.leftOpen=!document.getElementById('pjLeft').open; return; }
    if(i==='pjAddBtn'){ gpTap(); pjAdd_(); return; }
    if((b=hit(e, 'data-pjcarry'))){ var c=ppickSplit_(b.getAttribute('data-pjcarry')); gpTap(); pjMake_('rock', c[1], c[0], 'now'); return; }
    if((b=hit(e, 'data-pjcard'))){ if(Date.now()-(T.dragged||0)<350) return; var k=ppickSplit_(b.getAttribute('data-pjcard')); gpTap(); if(k[0]==='task'){ S.gptOpen=k[1]; S.gptDraft=null; render(); return; } var kx=pjFind_(k[0], k[1]); if(kx && !kx.lead && (T.part==='issues' || (T.look==='board' && pjTabNow_(true)==='all'))){ if(T.part==='issues'){ T.part='projects'; } pjGoTab_(pjWay_(kx)); window.scrollTo(0,0); return; } T.sheet={ k:k[0], id:k[1] }; T.f=null; T.pick=''; if(S.ppick) delete S.ppick.pj; render(); return; }
    if(i==='pjScrim' || i==='pjClose' || i==='pjSave'){ gpTap(); pjClose_(); return; }
    if((b=hit(e, 'data-pjst'))){ gpTap(); pjSet_({ status:b.getAttribute('data-pjst') }); return; }
    if(i==='pjToRock'){ gpTap(); T.pick=T.sheet.id; render(); return; }
    if(i==='pjPickNo'){ T.pick=''; render(); return; }
    if(i==='pjToProj'){ gpTap(); pjMake_('rock', T.sheet.id, 'project', '', pjTyped_()); return; }
    if((b=hit(e, 'data-pjto'))){ gpTap(); pjMake_('project', T.sheet.id, 'rock', b.getAttribute('data-pjto').split('|')[1], pjTyped_()); return; }
    if(i==='pjDel'){ var x=pjFind_(T.sheet.k, T.sheet.id); if(!x || !gpAsk_(pj_('delAsk',{title:x.title}))) return; pjCall_('deleteProject', x.id, function(){ T.sheet=null; T.f=null; S.gpt=null; if(S.wk==='project|'+x.id){ var lk=pjLook_(); S.wk='all'; pjPlace_(lk); } }); return; }
    if((b=hit(e, 'data-pjtick'))){ var y=((S.gpt||{}).tasks||[]).filter(function(z){ return z.id===b.getAttribute('data-pjtick'); })[0]; if(y && !T.busy){ gpTap(); pjTask_({ id:y.id, done:!y.done }); } return; }
    if(i==='pjTaskAdd'){ gpTap(); pjTaskAdd_(); return; }
    if((b=hit(e, 'data-pjmake'))){ var m=b.getAttribute('data-pjmake').split('|'); gpTap(); pjMake_('issue', m.slice(2).join('|'), m[0], m[1]); return; }
    if((b=hit(e, 'data-pjup'))){ var u=ppickSplit_(b.getAttribute('data-pjup')), ui=(T.d.issues||[]).filter(function(z){ return z.id===u[1]; })[0], lead=ui && (ui.level==='dept' || !ui.ministry); gpTap(); pjCall_('issueMove', u[1], function(){ showMsg(pj_(u[0]==='back' ? 'didBack' : lead ? 'didLead' : 'didDept')); }, u[0]); return; }
    if((b=hit(e, 'data-pjpick'))){ T.pick=b.getAttribute('data-pjpick'); T.solve=''; gpTap(); render(); return; }
    if((b=hit(e, 'data-pjsolve'))){ T.solve=b.getAttribute('data-pjsolve'); T.solveTx=''; T.pick=''; gpTap(); render(); var di=document.getElementById('pjDecide'); if(di) di.focus(); return; }
    if(i==='pjDecideNo'){ T.solve=''; render(); return; }
    if(i==='pjDecideOk'){ gpTap(); pjCall_('saveIssue', { id:T.solve, status:'solved', decision:T.solveTx }, function(){ T.solve=''; T.solveTx=''; }); return; }
    if((b=hit(e, 'data-pjreopen'))){ gpTap(); pjCall_('saveIssue', { id:b.getAttribute('data-pjreopen'), status:'open' }); return; }
    if((b=hit(e, 'data-pjisdel'))){ if(!gpAsk_(pj_('delIs'))) return; pjCall_('deleteIssue', b.getAttribute('data-pjisdel')); return; }
  });
  document.addEventListener('input', function(e){ var x=e.target, T; if(!x || !x.id && !(x.getAttribute && x.getAttribute('data-pjf'))) return;
    if(x.id==='pjNew'){ T=pjT_(); T.add[T.part==='issues' ? 'issue' : 'title']=x.value; } else if(x.id==='pjTaskNew'){ T=pjT_(); var at=pjAt_(); if(at) T.t[at.id]=x.value; } else if(x.id==='pjDecide') pjT_().solveTx=x.value;
    else { var f=x.getAttribute('data-pjf'); if(f && pjT_().f) pjT_().f[f]=x.value; } });
  document.addEventListener('change', function(e){ var x=e.target; if(!x) return;
    if(x.id==='goalPick'){ if(x.value) pjGoalAdd_(x.value); return; }
    if(x.id==='pjTeam'){ pjT_().team=x.value; pjT_().add.team=''; render(); } else if(x.id==='pjAddTeam') pjT_().add.team=x.value;
    else if(x.id==='pjPart' && S.gptDraft){ var p=ppickSplit_(x.value||'|'); S.gptDraft.projId=p[0]==='project' ? p[1] : ''; S.gptDraft.rockId=p[0]==='rock' ? p[1] : ''; } });
  document.addEventListener('keydown', function(e){ if(e.key!=='Enter' || !e.target) return; var i=e.target.id; if(i==='pjNew'){ e.preventDefault(); pjAdd_(); } else if(i==='pjTaskNew'){ e.preventDefault(); pjTaskAdd_(); } else if(i==='pjDecide'){ e.preventDefault(); var b=document.getElementById('pjDecideOk'); if(b) b.click(); } });
})();
