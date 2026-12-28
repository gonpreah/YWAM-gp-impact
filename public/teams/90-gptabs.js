/* ==================== GP Tasks' four tabs — beta part 'gptabs' (Dec 2026, Andrew) ====================
   "Having like the tasks its own thing, but still linked to the projects … on the task … underneath it shows like in small text like what rock or
   what project is linked with that task … when you mark a task, it automatically moves the progress bar … the GP tasks separate app … keep it
   … just tasks and the calendar … but still integrated and connected." From the preview he approved ("Try it: GP Tasks with four tabs").

   Main app — GP Tasks is four tabs (g4SegHtml_, drawn by ctSegHtml_ while g4On_()):
   - ✅ Tasks: GP Tasks' own page, with its lists as before (Inbox | This week, the ministry's list, private and shared lists) — the Projects
     beta's one row of list / project / rock tabs stands aside (12-tasks.js asks g4On_()).
   - 📁 Projects (S.view 'gp4', part 'projects'): every project of my teams, List | Board (To do · Doing · Done, a project moves along by
     itself as its tasks are done), a project's page with its rock, its bar, its tasks as a List | Board, and one box to add a task.
   - 🪨 Rocks (part 'rocks'): this quarter's rocks with their bars; a rock's page lists its projects and its own tasks.
   - ⚠️ Issues: the Projects beta's own Issues page (71-projects.js), under the same row.
   - ❓ What's what explains a task, a project, a rock, the scorecard and an issue.
   Both apps — under each task in GP Tasks, in small text, the rock and project it belongs to (g4LinkHtml_, from getGpTasks' `links`), a tap
   opening it (in the separate app a small sheet with its bar, g4MiniHtml_); ticking a task says how far the bars moved (g4Took_).
   Data: the one GP Tasks store, the projects store and the rocks store — nothing is copied. A project may be part of a rock (`rockId`,
   saveProject) and then its tasks count for the rock too (api.js rockTasksSync_). The words are {en, km} here (G4_TX), the Khmer a draft. */
var G4_TX={
  tasks:{en:'Tasks',km:'កិច្ចការ'}, projects:{en:'Projects',km:'គម្រោង'}, rocks:{en:'Rocks',km:'ថ្មធំ'}, issues:{en:'Issues',km:'បញ្ហា'},
  help:{en:'What’s what',km:'អ្វីជាអ្វី'}, back:{en:'My Home',km:'ទំព័រដើម'},
  pLead:{en:'Bigger jobs, made of tasks. Some help reach a rock.',km:'ការងារធំៗ ដែលមានកិច្ចការច្រើន។ ខ្លះជួយឲ្យដល់ថ្មធំ។'},
  rLead:{en:'The 3 or 4 big things we get done this quarter. Each fills up as its projects and tasks are done.',km:'រឿងធំ ៣ ឬ ៤ ដែលយើងធ្វើឲ្យរួចក្នុងត្រីមាសនេះ។ នីមួយៗពេញឡើងនៅពេលគម្រោង និងកិច្ចការរបស់វារួចរាល់។'},
  list:{en:'☰ List',km:'☰ បញ្ជី'}, board:{en:'▦ Board',km:'▦ ក្តារ'},
  todo:{en:'To do',km:'ត្រូវធ្វើ'}, doing:{en:'Doing',km:'កំពុងធ្វើ'}, done:{en:'Done',km:'រួចរាល់'},
  inRock:{en:'Part of 🪨 {name}',km:'ជាផ្នែកនៃ 🪨 {name}'}, noRock:{en:'No rock — a job on its own',km:'គ្មានថ្មធំ — ការងារដោយឡែក'},
  nOf:{en:'{d} of {n} tasks done',km:'រួច {d} ក្នុងចំណោម {n} កិច្ចការ'}, noTasks:{en:'No tasks yet',km:'មិនទាន់មានកិច្ចការ'},
  inside:{en:'{p} projects · {n} tasks',km:'{p} គម្រោង · {n} កិច្ចការ'}, inside1:{en:'1 project · {n} tasks',km:'1 គម្រោង · {n} កិច្ចការ'},
  project:{en:'📁 Project',km:'📁 គម្រោង'}, rock:{en:'🪨 Rock · Q{q}',km:'🪨 ថ្មធំ · ត្រីមាស {q}'},
  pPage:{en:'A job with a finish line. Its bar fills as its tasks are done.',km:'ការងារដែលមានទីបញ្ចប់។ របាររបស់វាពេញឡើងនៅពេលកិច្ចការរួច។'},
  rPage:{en:'One of this quarter’s big goals. Done when everything in it is done.',km:'គោលដៅធំមួយនៃត្រីមាសនេះ។ រួចនៅពេលអ្វីៗក្នុងវារួចរាល់។'},
  putRock:{en:'Part of a rock',km:'ជាផ្នែកនៃថ្មធំ'}, noneRock:{en:'Not part of a rock',km:'មិនមែនជាផ្នែកនៃថ្មធំ'},
  rp:{en:'Rocks & Projects',km:'ថ្មធំ និងគម្រោង'}, rpLead:{en:'Rocks are this quarter’s big priority projects. Projects are any other job with a finish line. Tasks go under either.',km:'ថ្មធំ គឺជាគម្រោងអាទិភាពធំៗនៃត្រីមាសនេះ។ គម្រោង គឺជាការងារផ្សេងទៀតដែលមានចំណុចបញ្ចប់។ កិច្ចការស្ថិតនៅក្រោមមួយណាក៏បាន។'},
  showAll:{en:'Both',km:'ទាំងពីរ'}, showR:{en:'Rocks',km:'ថ្មធំ'}, showP:{en:'Projects',km:'គម្រោង'}, timeline:{en:'Timeline',km:'តារាងពេលវេលា'},
  whose:{en:'Whose',km:'របស់អ្នកណា'}, mine:{en:'My teams',km:'ក្រុមរបស់ខ្ញុំ'}, me:{en:'Just mine',km:'តែរបស់ខ្ញុំ'},
  onOwn:{en:'Projects on their own',km:'គម្រោងដោយឡែក'}, inRockN:{en:'{n} projects',km:'គម្រោង {n}'}, openIt:{en:'Open',km:'បើក'},
  noRP:{en:'Nothing here yet. Tap ＋ to add a rock or a project.',km:'មិនទាន់មានអ្វីនៅទីនេះទេ។ ចុច ＋ ដើម្បីបន្ថែមថ្មធំ ឬគម្រោង។'}, kindQ:{en:'What is it?',km:'វាជាអ្វី?'},
  tlNow:{en:'Today',km:'ថ្ងៃនេះ'}, tlNote:{en:'Rocks run the whole quarter; a project from the day it was made to its due day. A dot is a task with a day.',km:'ថ្មធំដំណើរការពេញមួយត្រីមាស គម្រោងចាប់ពីថ្ងៃបង្កើតដល់ថ្ងៃកំណត់។ ចំណុចមួយគឺជាកិច្ចការដែលមានថ្ងៃ។'},
  pIn:{en:'Projects in this rock',km:'គម្រោងក្នុងថ្មធំនេះ'}, newInR:{en:'New project in this rock',km:'គម្រោងថ្មីក្នុងថ្មធំនេះ'}, own:{en:'Its own tasks',km:'កិច្ចការផ្ទាល់របស់វា'},
  addT:{en:'Add a task',km:'បន្ថែមកិច្ចការ'}, addTph:{en:'What needs doing?',km:'តើត្រូវធ្វើអ្វី?'},
  newP:{en:'New project',km:'គម្រោងថ្មី'}, newR:{en:'New rock',km:'ថ្មធំថ្មី'}, name:{en:'Name it',km:'ដាក់ឈ្មោះ'},
  pNote:{en:'A bigger job made of tasks. Put it in a rock if it helps reach one.',km:'ការងារធំដែលមានកិច្ចការច្រើន។ ដាក់វាក្នុងថ្មធំ បើវាជួយឲ្យដល់។'},
  rNote:{en:'One of this quarter’s 3 or 4 big goals. Shows in the leadership meeting.',km:'គោលដៅធំមួយក្នុងចំណោម ៣ ឬ ៤ នៃត្រីមាសនេះ។ បង្ហាញក្នុងកិច្ចប្រជុំដឹកនាំ។'},
  add:{en:'Add',km:'បន្ថែម'}, cancel:{en:'Cancel',km:'បោះបង់'},
  noP:{en:'No projects yet. Tap ＋ to start one.',km:'មិនទាន់មានគម្រោង។ ចុច ＋ ដើម្បីចាប់ផ្តើម។'},
  noR:{en:'No rocks this quarter yet. Tap ＋ to add one.',km:'មិនទាន់មានថ្មធំក្នុងត្រីមាសនេះ។ ចុច ＋ ដើម្បីបន្ថែម។'},
  next:{en:'Next quarter',km:'ត្រីមាសក្រោយ'}, doneN:{en:'Done ({n})',km:'រួចរាល់ ({n})'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'Could not save — check your connection and try again.',km:'មិនអាចរក្សាទុកបាន — ពិនិត្យការតភ្ជាប់ ហើយព្យាយាមម្តងទៀត។'},
  noRockErr:{en:'Pick a rock of your own campus, this quarter or next.',km:'ជ្រើសថ្មធំនៃមូលដ្ឋានរបស់អ្នក ត្រីមាសនេះ ឬក្រោយ។'},
  moved:{en:'✓ Done —',km:'✓ រួចរាល់ —'},
  start:{en:'▶ Start',km:'▶ ចាប់ផ្តើម'}, finish:{en:'✓ Done',km:'✓ រួច'}, undo:{en:'↺ Undo',km:'↺ មិនធ្វើវិញ'},
  bNoteP:{en:'A project moves along by itself as its tasks are done. Tap one to open it.',km:'គម្រោងផ្លាស់ទីដោយខ្លួនឯង នៅពេលកិច្ចការរបស់វារួច។ ចុចដើម្បីបើក។'},
  bNoteT:{en:'Move a task along with its button. When it reaches Done, the bar moves.',km:'ផ្លាស់ទីកិច្ចការដោយប៊ូតុងរបស់វា។ ពេលដល់ រួចរាល់ របារកើនឡើង។'},
  seeMain:{en:'See everything in the YWAM GP app ›',km:'មើលទាំងអស់ក្នុងកម្មវិធី YWAM GP ›'}, close:{en:'Close',km:'បិទ'},
  hTask:{en:'One thing to do. One person, maybe a day.',km:'រឿងមួយដែលត្រូវធ្វើ។ មនុស្សម្នាក់ ប្រហែលមួយថ្ងៃ។'},
  hProj:{en:'A bigger job with a finish line, made of tasks.',km:'ការងារធំដែលមានទីបញ្ចប់ ផ្សំឡើងពីកិច្ចការ។'},
  hRock:{en:'One of this quarter’s 3–4 big goals. Projects and tasks fill it up.',km:'គោលដៅធំមួយក្នុងចំណោម ៣–៤ នៃត្រីមាសនេះ។ គម្រោង និងកិច្ចការបំពេញវា។'},
  hScore:{en:'Numbers we watch every week. Not tasks — they stay on My Ministry and in the meeting. A rock often starts from a number that’s off track.',km:'លេខដែលយើងតាមដានរៀងរាល់សប្តាហ៍។ មិនមែនជាកិច្ចការ — វានៅលើការបម្រើរបស់ខ្ញុំ និងក្នុងកិច្ចប្រជុំ។ ថ្មធំច្រើនតែចាប់ផ្តើមពីលេខដែលមិនដើរតាមផែនការ។'},
  hIssue:{en:'Something in the way. Decide it: a task, a project, a rock, or solved.',km:'អ្វីមួយដែលរារាំង។ សម្រេចវា៖ កិច្ចការ គម្រោង ថ្មធំ ឬដោះស្រាយរួច។'},
  hTop:{en:'Smallest to biggest: tasks make up projects, and both fill up rocks.',km:'ពីតូចទៅធំ៖ កិច្ចការផ្សំជាគម្រោង ហើយទាំងពីរបំពេញថ្មធំ។'},
  scorecard:{en:'Scorecard',km:'តារាងពិន្ទុ'}, issue:{en:'Issue',km:'បញ្ហា'}, task:{en:'Task',km:'កិច្ចការ'}, projectW:{en:'Project',km:'គម្រោង'}, rockW:{en:'Rock',km:'ថ្មធំ'},
  gotIt:{en:'Got it',km:'យល់ហើយ'}, calendar:{en:'Calendar',km:'ប្រតិទិន'}
};
/* icons in the GP Tasks logo's own style (Dec 2026, Andrew: "the tasks emoji … like how you made the logo for the GP tasks"):
   Tasks is the logo itself — a white calendar with a cobalt tick and a gold star on a cobalt tile — and the other three share its
   rounded tile, each in its own colour, with a white line drawing */
function g4Ico_(k, sz){
  sz=sz||22; var T={ tasks:'#1F44FF', projects:'#17150F', rocks:'#8A5A2B', issues:'#E09A00', score:'#0E7C66' }[k]||'#1F44FF';
  var art={
    tasks:'<rect x="5.5" y="7" width="13" height="11.5" rx="2.2" fill="#FAF6F0"/><rect x="5.5" y="7" width="13" height="3.2" rx="1.6" fill="#17150F"/><path d="M9 5.6v2.6M15 5.6v2.6" stroke="#FAF6F0" stroke-width="1.3" stroke-linecap="round"/><path d="M9 14.2l2 2 4-4" stroke="#1F44FF" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.2 3.2l.75 1.75 1.75.75-1.75.75-.75 1.75-.75-1.75-1.75-.75 1.75-.75z" fill="#FFB323"/>',
    projects:'<path d="M5.5 8.2a1.6 1.6 0 0 1 1.6-1.6h3l1.6 1.8h5.2a1.6 1.6 0 0 1 1.6 1.6v6.4a1.6 1.6 0 0 1-1.6 1.6H7.1a1.6 1.6 0 0 1-1.6-1.6z" fill="none" stroke="#FAF6F0" stroke-width="1.7" stroke-linejoin="round"/>',
    rocks:'<path d="M4.6 16.9l2.6-6.6 4.2-3.3 4.6 1.1 3.5 5.4-1.5 3.4z" fill="#FAF6F0"/><path d="M11.4 7l.9 4.6-5.1-1.3M12.3 11.6l4.3-.8M12.3 11.6l1.4 5.3" stroke="#8A5A2B" stroke-width="1.1" fill="none" stroke-linejoin="round"/>',
    issues:'<path d="M12 6.2l6.6 11.3H5.4z" fill="none" stroke="#17150F" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 10.6v3M12 15.7v.1" stroke="#17150F" stroke-width="1.8" stroke-linecap="round"/>',
    score:'<path d="M7 17V12M12 17V8M17 17v-6.5" stroke="#FAF6F0" stroke-width="2" stroke-linecap="round"/>'
  }[k]||'';
  return '<svg class="g4Svg" width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="'+T+'"/>'+art+'</svg>';
}
function g4_(k, p){ var x=G4_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
function g4Beta_(){ return typeof featureOn_==='function' && typeof BETA_C!=='undefined' && !!BETA_C.gptabs && featureOn_('gptabs'); }
/* the four tabs: the main app only, for staff, with the Projects data behind them */
function g4On_(){ return !gpTasksApp_() && g4Beta_() && typeof pjOn_==='function' && pjOn_(); }
/* the line under a task: both apps */
function g4LinkOn_(){ return g4Beta_() && !!S.me && !S.guest && !S.student && !S.board && !S.teamApp; }
function g4T_(){ return S.g4 || (S.g4={ part:'rp', show:lsGet('gp-g4-show')||'all', team:'mine', exp:'', look:['board','time'].indexOf(lsGet('gp-g4-look'))>-1 ? lsGet('gp-g4-look') : 'list', inLook:'list', open:null, help:false, box:null, t:{}, doneOpen:false, mini:null }); }

/* ---------- the row of tabs ---------- */
function g4IssueN_(){ return ((pjT_().d||{}).issues||[]).filter(function(i){ return i.status==='open' && (i.lead || i.level!=='lead') && pjIssueShown_(i, 'mine'); }).length; }
function g4SegHtml_(on){
  if(on==='projects' || on==='rocks') on='rp'; else if(on!=='calendar' && on!=='rp' && on!=='issues') on='tasks';
  var olo=typeof olOn_==='function' && olOn_();   // beta 'onelist': the second tab is just Projects (92-onelist.js)
  var tabs=[['tasks',g4Ico_('tasks',26),g4_('tasks'), S.gpt ? gptInboxCount_() : S.gpTaskInfo ? S.gpTaskInfo.inbox : 0],['rp',olo ? g4Ico_('projects',26) : g4RpIco_(),olo ? g4_('projects') : g4_('rp'),0],['issues',g4Ico_('issues',26),g4_('issues'), g4IssueN_()]];
  return '<div class="ctRow g4Row"><div class="g4Seg" id="g4Seg" role="tablist">'+tabs.map(function(x){
      return '<button class="g4Tab'+(on===x[0]?' on':'')+'" role="tab" aria-selected="'+(on===x[0])+'" data-g4part="'+x[0]+'"><span class="g4Ic" aria-hidden="true">'+x[1]+(x[3] ? '<span class="g4N">'+x[3]+'</span>' : '')+'</span><span class="g4L">'+esc(x[2])+'</span></button>'; }).join('')+'</div>'+
    '<div class="g4Tools">'+(calHomeOn_() ? '' : '<button class="g4Tool'+(on==='calendar'?' on':'')+'" data-g4part="calendar" aria-label="'+esc(g4_('calendar'))+'">📅</button>')+
    '<button class="g4Tool" data-g4help="1" aria-label="'+esc(g4_('help'))+'">❓</button>'+gptThemeBtnHtml_()+'</div></div>';
}
function g4Go_(part){
  var T=g4T_(); gpTap(); T.open=null; T.box=null; T.doneOpen=false;
  if(S.ol){ S.ol.list=false; S.ol.at=''; S.ol.ed=null; } S.g4From='';
  if(part==='tasks'){ S.gptPageScope=null; S.gptFrom='week'; S.wk=''; S.view='tasks'; }
  else if(part==='issues'){ var P=pjT_(); P.part='issues'; P.sheet=null; P.f=null; S.view='projects'; }
  else if(part==='calendar'){ S.view='calendar'; }
  else { T.part='rp'; if(part==='rocks' || part==='projects') T.show=part; S.view='gp4'; }
  S.pjHw=false; render(); window.scrollTo(0,0);
}
/* Projects' own page, opened from somewhere else (My Home's GP Tasks box, a Rocks tab): the Tasks tab for the box, Projects for the rest */
function g4Redirect_(){
  if(!g4On_() || pjT_().part==='issues') return '';
  if(S.pjHw){ S.pjHw=false; S.view='tasks'; S.gptPageScope=null; S.wk=''; return gptPageHtml_(); }
  var T=g4T_(); T.part='rp'; S.view='gp4'; return g4PageHtml_();
}

/* ---------- how far along ---------- */
function g4Tasks_(){ return ((S.gpt||{}).tasks||[]).filter(function(t){ return t.status!=='request' && t.status!=='declined'; }); }
function g4Proj_(id){ return (((pjT_().d||{}).projects)||[]).filter(function(p){ return p.id===id; })[0] || null; }
function g4ProjsIn_(rid){ return (((pjT_().d||{}).projects)||[]).filter(function(p){ return p.rockId===rid && !p.lead; }); }
function g4TasksOf_(k, id){
  if(k==='project') return g4Tasks_().filter(function(t){ return t.projId===id; });
  var inR={}; g4ProjsIn_(id).forEach(function(p){ inR[p.id]=1; });
  return g4Tasks_().filter(function(t){ return t.rockId===id || (t.projId && inR[t.projId]); });
}
function g4Prog_(k, id){
  var l=g4TasksOf_(k, id), n=l.length, d=l.filter(function(t){ return t.done; }).length;
  if(!S.gpt || !n){ var x=k==='project' ? g4Proj_(id) : rkFind_(id), L=(S.gpt && S.gpt.links && S.gpt.links[k==='project'?'proj':'rock']||{})[id];
    if(L && L.n) return { n:L.n, done:L.done, pct:L.pct };
    if(x && k==='project') return { n:x.taskN||0, done:x.taskDone||0, pct:x.taskN ? Math.round(100*x.taskDone/x.taskN) : (x.status==='done' ? 100 : 0) };
    if(x) return { n:0, done:0, pct:rockPctOf_(x) }; return { n:0, done:0, pct:0 }; }
  return { n:n, done:d, pct:Math.round(100*d/n) };
}
function g4Col_(p){ var g=g4Prog_('project', p.id), any=g4TasksOf_('project', p.id).some(function(t){ return !t.done && t.stage==='doing'; });
  if((g.n && g.done===g.n) || p.status==='done') return 'done'; if(g.done || any || p.status==='doing' || p.status==='stuck') return 'doing'; return 'todo'; }
function g4Bar_(pct, cls){ return '<span class="g4Bar'+(cls?' '+cls:'')+'"><i style="width:'+Math.max(0, Math.min(100, pct))+'%"></i></span>'; }

/* ---------- the page ---------- */
function g4Projects_(){ return (((pjT_().d||{}).projects)||[]).filter(function(p){ return !p.lead && pjShown_(pjProjItem_(p), 'mine'); }); }
function g4Rocks_(when){ var Q=rkQ_(when); return rocksAll_().filter(function(r){ return ((r.year===Q.year && r.q===Q.q) || (when!=='next' && rkPrevOpen_(r))) && pjShown_(pjRockItem_(r), 'mine'); }); }
function g4PageHtml_(){
  if(typeof olOn_==='function' && olOn_()) return olProjPageHtml_();
  var T=g4T_(); S.gptScope=null;
  var h='<button class="linkbtn" id="g4Back" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(g4_('back'))+'</button>'+ctSegHtml_(T.part);
  pjNeed_();
  if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0);
  if(!pjT_().d) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(pjT_().err ? t('Couldn’t load — pull down to try again.') : g4_('loading'))+'</p></div>';
  if(T.open){ var ok=T.open.k==='project' ? g4Proj_(T.open.id) : rkFind_(T.open.id); if(!ok) T.open=null; }
  h+='<div class="g4Page" id="g4Page" data-g4part="'+T.part+'">';
  if(T.open) h+=T.open.k==='project' ? g4ProjPageHtml_(g4Proj_(T.open.id)) : g4RockPageHtml_(rkFind_(T.open.id));
  else h+=g4RpHtml_();
  h+='</div>';
  if(!T.open && !T.box) h+='<button class="gtFab" id="g4Plus" aria-label="'+esc(T.show==='rocks' ? g4_('newR') : g4_('newP'))+'">＋</button>';
  return h+g4BoxHtml_();
}
function g4SegLook_(cur, attr){ return '<div class="ctSeg g4Look" role="group">'+['list','board'].map(function(v){ return '<button class="ctTab'+(cur===v?' on':'')+'" '+attr+'="'+v+'" aria-pressed="'+(cur===v)+'">'+esc(g4_(v))+'</button>'; }).join('')+'</div>'; }
function g4ProjCardHtml_(p){
  var g=g4Prog_('project', p.id), r=p.rockId ? rkFind_(p.rockId) : null;
  return '<button class="g4Card g4P" data-g4open="project|'+esc(p.id)+'"><span class="g4CardTop"><b>'+g4Ico_('projects',20)+'<span>'+esc(p.title)+'</span></b><span class="g4Cnt">'+(g.n ? g.done+'/'+g.n : '')+'</span></span>'+g4Bar_(g.pct)+
    '<span class="g4CardSub'+(r?' rock':'')+'">'+esc(r ? g4_('inRock',{name:r.title}) : g4_('noRock'))+'</span></button>';
}
function g4ProjectsHtml_(){
  var T=g4T_(), all=g4Projects_(), open=all.filter(function(p){ return g4Col_(p)!=='done'; }), done=all.filter(function(p){ return g4Col_(p)==='done'; });
  var h='<h1 class="g4H">'+esc(g4_('projects'))+'</h1><p class="sub g4Lead">'+esc(g4_('pLead'))+'</p>'+g4SegLook_(T.look, 'data-g4look');
  if(!all.length) return h+'<p class="sub g4Empty" id="g4NoP">'+esc(g4_('noP'))+'</p>';
  if(T.look==='board') return h+g4BoardHtml_(all.map(function(p){ var g=g4Prog_('project', p.id), r=p.rockId ? rkFind_(p.rockId) : null;
      return { col:g4Col_(p), title:'📁 '+p.title, open:'project|'+p.id, pct:g.pct, meta:r ? '🪨 '+r.title : '' }; }), false)+'<p class="sub g4Note">'+esc(g4_('bNoteP'))+'</p>';
  h+='<div class="g4List" id="g4PList">'+open.map(g4ProjCardHtml_).join('')+'</div>';
  if(done.length) h+='<button class="linkbtn g4DoneT" data-g4doneopen="1">'+(T.doneOpen ? '▾ ' : '▸ ')+esc(g4_('doneN',{n:done.length}))+'</button>'+(T.doneOpen ? '<div class="g4List done">'+done.map(g4ProjCardHtml_).join('')+'</div>' : '');
  return h;
}
function g4RockCardHtml_(r){
  var g=g4Prog_('rock', r.id), np=g4ProjsIn_(r.id).length;
  return '<button class="g4Card g4R" data-g4open="rock|'+esc(r.id)+'"><span class="g4CardTop"><b>'+g4Ico_('rocks',20)+'<span>'+esc(r.title)+'</span></b><span class="g4Pct">'+g.pct+'%</span></span>'+g4Bar_(g.pct, 'rock')+
    '<span class="g4CardSub">'+esc(g4_(np===1 ? 'inside1' : 'inside',{p:np, n:g.n}))+' · '+esc(pjTeamName_(r))+'</span></button>';
}
function g4RocksHtml_(){
  var now=g4Rocks_('now'), nx=g4Rocks_('next'), Q=rkQ_('now');
  var h='<h1 class="g4H">'+esc(g4_('rocks'))+' · Q'+Q.q+'</h1><p class="sub g4Lead">'+esc(g4_('rLead'))+'</p>';
  h+=now.length ? '<div class="g4List" id="g4RList">'+now.map(g4RockCardHtml_).join('')+'</div>' : '<p class="sub g4Empty" id="g4NoR">'+esc(g4_('noR'))+'</p>';
  if(nx.length) h+='<div class="g4Sec">'+esc(g4_('next'))+'</div><div class="g4List">'+nx.map(g4RockCardHtml_).join('')+'</div>';
  return h;
}
function g4BoardHtml_(items, tasks){
  return '<div class="g4BoardWrap" id="g4Board"><div class="g4Board">'+['todo','doing','done'].map(function(c){ var l=items.filter(function(x){ return x.col===c; });
    return '<div class="g4Col" data-g4col="'+c+'"><div class="g4ColH"><span>'+esc(g4_(c))+'</span><span>'+l.length+'</span></div>'+l.map(function(x){
      return '<div class="g4K">'+(x.open ? '<button class="g4KT" data-g4open="'+esc(x.open)+'">'+esc(x.title)+'</button>' : '<span class="g4KT">'+esc(x.title)+'</span>')+
        (x.pct!=null && !tasks ? g4Bar_(x.pct) : '')+(x.meta ? '<span class="g4KM">'+esc(x.meta)+'</span>' : '')+
        (tasks && x.id ? '<button class="g4Mv" data-g4mv="'+esc(x.id)+'|'+(c==='todo' ? 'doing' : c==='doing' ? 'done' : 'todo')+'">'+esc(g4_(c==='todo' ? 'start' : c==='doing' ? 'finish' : 'undo'))+'</button>' : '')+'</div>'; }).join('')+'</div>'; }).join('')+'</div></div>';
}
function g4TaskRowHtml_(x){
  var who=(x.assignees||[]).filter(function(id){ return id!==S.me.id; }).map(function(id){ return firstName_(gptPerson_(id).name); }).join(', ');
  var meta=[x.due ? '📅 '+gptWhen_(x) : '', who ? '👤 '+who : '', !x.done && x.stage==='doing' ? '▶ '+g4_('doing') : ''].filter(Boolean).join(' · ');
  return '<div class="g4TRow'+(x.done?' done':'')+'" data-g4task="'+esc(x.id)+'"><button class="gtCheck'+(x.done?' on':'')+'" data-g4tick="'+esc(x.id)+'" aria-label="'+esc(x.done ? t('Mark not done') : t('Mark done'))+'">'+(x.done?'✓':'')+'</button>'+
    '<span class="g4RowT"><span>'+esc(x.title)+'</span>'+(meta ? '<small>'+esc(meta)+'</small>' : '')+'</span></div>';
}
function g4TaskListHtml_(l, key){
  var T=g4T_(), open=l.filter(function(x){ return !x.done; }), done=l.filter(function(x){ return x.done; });
  var h='<div class="g4Tasks">'+(open.length ? open.map(g4TaskRowHtml_).join('') : '<p class="sub g4Empty">'+esc(l.length ? '🎉' : g4_('noTasks'))+'</p>')+'</div>';
  if(done.length) h+='<button class="linkbtn g4DoneT" data-g4doneopen="1">'+(T.doneOpen ? '▾ ' : '▸ ')+esc(g4_('doneN',{n:done.length}))+'</button>'+(T.doneOpen ? '<div class="g4Tasks">'+done.map(g4TaskRowHtml_).join('')+'</div>' : '');
  return h+g4AddTaskHtml_(key);
}
function g4AddTaskHtml_(key){ return '<div class="g4Add"><input id="g4TaskIn" maxlength="200" placeholder="'+esc(g4_('addTph'))+'" aria-label="'+esc(g4_('addT'))+'" value="'+esc(g4T_().t[key]||'')+'"><button class="btn small" id="g4TaskAdd" aria-label="'+esc(g4_('addT'))+'">＋</button></div>'; }
function g4Head_(title, tag, tagCls, lead, g, extra){
  return '<button class="linkbtn g4BackIn" id="g4BackIn">← '+esc(g4_('rp'))+'</button><h1 class="g4H">'+esc(title)+'</h1><p class="sub g4Lead">'+esc(lead)+'</p>'+
    '<div class="g4Tags"><span class="g4Tag '+tagCls+'">'+esc(tag)+'</span>'+(extra||'')+'</div>'+g4Bar_(g.pct, tagCls==='rock' ? 'rock big' : 'big')+
    '<div class="g4Cnt2" id="g4Cnt">'+esc(g.n ? g4_('nOf',{d:g.done, n:g.n}) : g4_('noTasks'))+' · '+g.pct+'%</div>';
}
function g4ProjPageHtml_(p){
  var T=g4T_(), g=g4Prog_('project', p.id), r=p.rockId ? rkFind_(p.rockId) : null, l=g4TasksOf_('project', p.id);
  var Q=rkQ_('now'), N=rkQ_('next'), choices=rocksAll_().filter(function(x){ return x.campus===p.campus && ((x.year===Q.year && x.q===Q.q) || (x.year===N.year && x.q===N.q)) && pjShown_(pjRockItem_(x), 'mine'); });
  var rk=r ? '<button class="g4Tag rockL" data-g4open="rock|'+esc(r.id)+'">'+esc(g4_('inRock',{name:r.title}))+' ›</button>' : '';
  var sel=choices.length || r ? '<label class="g4RockPick"><span class="g4PickL">'+esc(g4_('putRock'))+'</span><select id="g4RockSel" aria-label="'+esc(g4_('putRock'))+'"><option value="">'+esc(g4_('noneRock'))+'</option>'+choices.map(function(x){ return '<option value="'+esc(x.id)+'"'+(p.rockId===x.id?' selected':'')+'>'+esc(x.title)+'</option>'; }).join('')+'</select></label>' : '';
  var h=g4Head_(p.title, g4_('project'), 'proj', g4_('pPage'), g, rk)+sel+g4SegLook_(T.inLook, 'data-g4inlook');
  if(T.inLook==='board') return h+g4BoardHtml_(l.map(function(x){ return { col:x.done ? 'done' : (x.stage==='doing' ? 'doing' : 'todo'), title:x.title, id:x.id, meta:x.due ? '📅 '+gptWhen_(x) : '' }; }), true)+'<p class="sub g4Note">'+esc(g4_('bNoteT'))+'</p>'+g4AddTaskHtml_('project|'+p.id);
  return h+g4TaskListHtml_(l, 'project|'+p.id);
}
function g4RockPageHtml_(r){
  var g=g4Prog_('rock', r.id), ps=g4ProjsIn_(r.id), own=g4Tasks_().filter(function(t){ return t.rockId===r.id; });
  var h=g4Head_(r.title, g4_('rock',{q:r.q}), 'rock', g4_('rPage'), g, '<span class="g4Tag">'+esc(pjTeamName_(r))+'</span>');
  h+='<div class="g4Sec">'+esc(g4_('pIn'))+'</div>'+(ps.length ? '<div class="g4List">'+ps.map(g4ProjCardHtml_).join('')+'</div>' : '')+
    '<button class="btn ghost small g4NewIn" id="g4NewInRock" data-g4rock="'+esc(r.id)+'">＋ '+esc(g4_('newInR'))+'</button>';
  return h+'<div class="g4Sec">'+esc(g4_('own'))+'</div>'+g4TaskListHtml_(own, 'rock|'+r.id);
}

/* ---------- Rocks & Projects, one tab (Dec 2026, Andrew, after talking with Uriah: "rocks are projects, they're just bigger
   projects … the big priority projects for that quarter … rocks/projects into one thing … a selector of your ministry … a Kanban view …
   when you click on the projects, you can see the different tasks … list view, the Kanban view, and a timeline view"). Whose (my
   teams, just mine, or any team I may open — pjTeams_), Both | Rocks | Projects, List | Board | Timeline. ---------- */
function g4RpIco_(){ return '<span class="g4RpIc">'+g4Ico_('rocks',20)+g4Ico_('projects',20)+'</span>'; }
function g4RpRocks_(){ var T=g4T_(), Q=rkQ_('now'), N=rkQ_('next');
  return rocksAll_().filter(function(r){ return ((r.year===Q.year && r.q===Q.q) || (r.year===N.year && r.q===N.q) || rkPrevOpen_(r)) && pjShown_(pjRockItem_(r), T.team); })
    .sort(function(a, b){ return (a.year*10+a.q)-(b.year*10+b.q); }); }
function g4RpProjs_(){ var T=g4T_(); return (((pjT_().d||{}).projects)||[]).filter(function(p){ return !p.lead && pjShown_(pjProjItem_(p), T.team); }); }
function g4RockCol_(r){ var g=g4Prog_('rock', r.id); if(r.status==='done' || g.pct>=100) return 'done'; if(g.pct>0 || g.done || r.stage==='doing') return 'doing'; return 'todo'; }
function g4RpBarHtml_(){
  var T=g4T_(), teams=typeof pjTeams_==='function' ? pjTeams_() : [];
  var sel='<label class="g4TeamPick"><span class="g4PickL">'+esc(g4_('whose'))+'</span><select id="g4Team"><option value="mine"'+(T.team==='mine'?' selected':'')+'>'+esc(g4_('mine'))+'</option><option value="me"'+(T.team==='me'?' selected':'')+'>'+esc(g4_('me'))+'</option>'+
    teams.map(function(o){ return '<option value="'+esc(o.key)+'"'+(T.team===o.key?' selected':'')+'>'+esc(o.name)+'</option>'; }).join('')+'</select></label>';
  var show='<div class="g4Show" role="group">'+[['all',g4_('showAll')],['rocks',g4_('showR')],['projects',g4_('showP')]].map(function(x){ return '<button class="g4ShowB'+(T.show===x[0]?' on':'')+'" data-g4show="'+x[0]+'" aria-pressed="'+(T.show===x[0])+'">'+esc(x[1])+'</button>'; }).join('')+'</div>';
  var look='<div class="ctSeg g4Look" role="group">'+[['list',g4_('list')],['board',g4_('board')],['time',g4_('timeline')]].map(function(v){ return '<button class="ctTab'+(T.look===v[0]?' on':'')+'" data-g4look="'+v[0]+'" aria-pressed="'+(T.look===v[0])+'">'+esc(v[1])+'</button>'; }).join('')+'</div>';
  return '<div class="g4RpBar" id="g4RpBar">'+sel+show+'</div>'+look;
}
function g4RpHtml_(){
  var T=g4T_(), rocks=T.show==='projects' ? [] : g4RpRocks_(), projs=T.show==='rocks' ? [] : g4RpProjs_();
  var h='<h1 class="g4H">'+esc(g4_('rp'))+'</h1><p class="sub g4Lead">'+esc(g4_('rpLead'))+'</p>'+g4RpBarHtml_();
  if(!rocks.length && !projs.length) return h+'<p class="sub g4Empty" id="g4NoRP">'+esc(g4_('noRP'))+'</p>';
  if(T.look==='board') return h+g4RpBoardHtml_(rocks, projs);
  if(T.look==='time') return h+g4RpTimeHtml_(rocks, projs);
  return h+g4RpListHtml_(rocks, projs);
}
function g4RpListHtml_(rocks, projs){
  var T=g4T_(), Q=rkQ_('now'), shownR={}, h='<div class="g4List" id="g4RpList">';
  rocks.forEach(function(r){ shownR[r.id]=1; });
  var openP=function(p){ return g4Col_(p)!=='done'; };
  rocks.forEach(function(r){
    var inside=projs.filter(function(p){ return p.rockId===r.id; });
    h+='<div class="g4RpGroup" data-g4rpgroup="'+esc(r.id)+'">'+g4RockCardHtml_(r)+(r.q!==Q.q ? '<span class="g4NextTag">Q'+r.q+'</span>' : '')+
      (inside.length ? '<div class="g4RpKids">'+inside.filter(openP).map(g4ProjCardHtml_).join('')+'</div>' : '')+'</div>'; });
  var own=projs.filter(function(p){ return !p.rockId || !shownR[p.rockId] || T.show==='projects'; });
  if(own.length){ if(rocks.length) h+='<div class="g4Sec">'+esc(g4_('onOwn'))+'</div>'; h+=own.filter(openP).map(g4ProjCardHtml_).join(''); }
  h+='</div>';
  var done=projs.filter(function(p){ return !openP(p); });
  if(done.length) h+='<button class="linkbtn g4DoneT" data-g4doneopen="1">'+(T.doneOpen ? '▾ ' : '▸ ')+esc(g4_('doneN',{n:done.length}))+'</button>'+(T.doneOpen ? '<div class="g4List done">'+done.map(g4ProjCardHtml_).join('')+'</div>' : '');
  return h;
}
/* the board: rocks and projects in To do · Doing · Done; a tap on a card opens its tasks right there, to tick, with Open › for the rest */
function g4RpBoardHtml_(rocks, projs){
  var T=g4T_(), items=rocks.map(function(r){ return { k:'rock', x:r, col:g4RockCol_(r) }; }).concat(projs.map(function(p){ return { k:'project', x:p, col:g4Col_(p) }; }));
  return '<div class="g4BoardWrap g4RpBoard" id="g4Board"><div class="g4Board">'+['todo','doing','done'].map(function(c){ var l=items.filter(function(i){ return i.col===c; });
    return '<div class="g4Col" data-g4col="'+c+'"><div class="g4ColH"><span>'+esc(g4_(c))+'</span><span>'+l.length+'</span></div>'+l.map(function(i){
      var key=i.k+'|'+i.x.id, g=g4Prog_(i.k, i.x.id), r=i.k==='project' && i.x.rockId ? rkFind_(i.x.rockId) : null, open=T.exp===key;
      var meta=i.k==='rock' ? 'Q'+i.x.q+' · '+pjTeamName_(i.x) : (r ? '🪨 '+r.title : pjTeamName_(i.x));
      var h='<div class="g4K g4RpK '+(i.k==='rock'?'rock':'proj')+(open?' open':'')+'" data-g4card="'+esc(key)+'"><button class="g4KT g4KHead" data-g4exp="'+esc(key)+'" aria-expanded="'+open+'">'+g4Ico_(i.k==='rock'?'rocks':'projects',18)+'<span>'+esc(i.x.title)+'</span><span class="g4KN">'+(g.n ? g.done+'/'+g.n : g.pct+'%')+'</span></button>'+
        g4Bar_(g.pct, i.k==='rock' ? 'rock' : '')+'<span class="g4KM">'+esc(meta)+'</span>';
      if(open){ var ts=g4TasksOf_(i.k, i.x.id).filter(function(t){ return !t.done; });
        h+='<div class="g4KTasks">'+(ts.length ? ts.slice(0, 8).map(g4TaskRowHtml_).join('') : '<p class="sub g4Empty">'+esc(g4_('noTasks'))+'</p>')+(ts.length>8 ? '<p class="sub">+'+(ts.length-8)+'</p>' : '')+
          '<button class="btn small g4KOpen" data-g4open="'+esc(key)+'">'+esc(g4_('openIt'))+' ›</button></div>'; }
      return h+'</div>'; }).join('')+'</div>'; }).join('')+'</div></div>';
}
/* the timeline: this quarter's 13 weeks across; a rock runs the whole quarter, a project from the day it was made to its due day (or the
   quarter's end); a dot for each task with a day; today a red line */
function g4RpTimeHtml_(rocks, projs){
  var Q=rkQ_('now'), w0=(Q.q-1)*13+1, w1=Q.q===4 ? 52 : Q.q*13, a=mondayOfWeek_(w0, Q.year), b=mondayOfWeek_(w1, Q.year); b.setDate(b.getDate()+7);
  var A=a.getTime(), span=b.getTime()-A, pos=function(iso){ var d=new Date(iso+'T00:00:00').getTime(); return Math.max(0, Math.min(100, (d-A)/span*100)); };
  var today=todayStr(), now=pos(today), weeks=[]; for(var w=w0; w<=w1; w++) weeks.push(w);
  var head='<div class="g4TlHead">'+weeks.map(function(w){ var m=mondayOfWeek_(w, Q.year); return '<span>'+(m.getDate()<=7 || w===w0 ? t(MONTH_ABBR[m.getMonth()]) : '')+'<b>'+m.getDate()+'</b></span>'; }).join('')+'</div>';
  var row=function(k, x, from, to){ var g=g4Prog_(k, x.id), l=pos(from), r=pos(to), dots=g4TasksOf_(k, x.id).filter(function(t){ return t.due; });
    return '<div class="g4TlRow" data-g4tl="'+esc(k+'|'+x.id)+'"><button class="g4TlName" data-g4open="'+esc(k+'|'+x.id)+'">'+g4Ico_(k==='rock'?'rocks':'projects',16)+'<span>'+esc(x.title)+'</span></button>'+
      '<div class="g4TlTrack"><span class="g4TlBar '+(k==='rock'?'rock':'proj')+'" style="left:'+l+'%;width:'+Math.max(2, r-l)+'%"><i style="width:'+g.pct+'%"></i></span>'+
      dots.map(function(t){ return '<span class="g4TlDot'+(t.done?' done':t.due<today?' late':'')+'" style="left:'+pos(t.due)+'%" title="'+esc(t.title+' · '+t.due)+'"></span>'; }).join('')+'</div></div>'; };
  var qEnd=new Date(b.getTime()-864e5), qe=qEnd.getFullYear()+'-'+String(qEnd.getMonth()+1).padStart(2,'0')+'-'+String(qEnd.getDate()).padStart(2,'0'), qs=a.getFullYear()+'-'+String(a.getMonth()+1).padStart(2,'0')+'-'+String(a.getDate()).padStart(2,'0');
  var body=rocks.filter(function(r){ return r.year===Q.year && r.q===Q.q; }).map(function(r){ return row('rock', r, qs, qe); }).join('')+
    projs.filter(function(p){ return g4Col_(p)!=='done' || (p.doneAt||'').slice(0,10)>=qs; }).map(function(p){ var f=String(p.at||qs).slice(0,10); if(f<qs) f=qs; return row('project', p, f, p.due && p.due>f ? p.due : qe); }).join('');
  setTimeout(function(){ var sc=document.querySelector('#g4Tl .g4TlScroll'), T=g4T_(); if(!sc || T.tlAt===Q.year+'-'+Q.q) return; T.tlAt=Q.year+'-'+Q.q;
    var nm=sc.querySelector('.g4TlName'), track=sc.scrollWidth-(nm ? nm.offsetWidth : 0); sc.scrollLeft=Math.max(0, (nm ? nm.offsetWidth : 0)+track*now/100-sc.clientWidth*0.55); }, 0);
  return '<div class="g4Tl" id="g4Tl"><div class="g4TlScroll"><div class="g4TlIn">'+head+'<div class="g4TlBody">'+body+'<span class="g4TlNow" style="left:calc(var(--tlName) + (100% - var(--tlName)) * '+(now/100)+')"></span></div></div></div>'+
    '<p class="sub g4Note">'+esc(g4_('tlNote'))+'</p></div>';
}

/* ---------- ＋: a project or a rock, in the middle of the screen ---------- */
function g4BoxHtml_(){
  var B=g4T_().box; if(!B) return '';
  var rock=B.kind==='rock', Q=rkQ_('now'), choices=rock ? [] : g4Rocks_('now').concat(g4Rocks_('next'));
  if(!rock && B.rockId && !choices.some(function(x){ return x.id===B.rockId; })){ var br=rkFind_(B.rockId); if(br) choices.unshift(br); }
  return '<div class="scrim g4Scrim" id="g4BoxScrim"></div><div class="g4Box" id="g4Box" role="dialog" aria-label="'+esc(rock ? g4_('newR') : g4_('newP'))+'">'+
    '<b class="g4BoxH">'+esc(rock ? g4_('newR') : g4_('newP'))+'</b>'+(B.fixed ? '' : '<div class="g4Show" role="group" aria-label="'+esc(g4_('kindQ'))+'">'+[['project',g4_('projectW')],['rock',g4_('rockW')]].map(function(x){ return '<button class="g4ShowB'+(B.kind===x[0]?' on':'')+'" data-g4boxkind="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>')+'<input id="g4BoxIn" maxlength="120" placeholder="'+esc(g4_('name'))+'" value="'+esc(B.text||'')+'">'+
    (rock ? '' : '<label class="g4RockPick"><span class="g4PickL">'+esc(g4_('putRock'))+'</span><select id="g4BoxRock"><option value="">'+esc(g4_('noneRock'))+'</option>'+choices.map(function(x){ return '<option value="'+esc(x.id)+'"'+(B.rockId===x.id?' selected':'')+'>'+esc(x.title)+(x.q!==Q.q ? ' · Q'+x.q : '')+'</option>'; }).join('')+'</select></label>')+
    '<p class="sub" style="margin:0">'+esc(rock ? g4_('rNote') : g4_('pNote'))+'</p>'+
    '<div class="g4BoxBtns"><button class="btn ghost" id="g4BoxNo">'+esc(g4_('cancel'))+'</button><button class="btn" id="g4BoxGo"'+(B.busy?' disabled':'')+'>'+esc(g4_('add'))+'</button></div></div>';
}
/* ---------- ❓ What's what ---------- */
function g4HelpHtml_(){
  if(!g4T_().help) return '';
  var rows=[[g4Ico_('tasks',26),g4_('task'),g4_('hTask'),''],[g4Ico_('projects',26),g4_('projectW'),g4_('hProj'),'proj'],[g4Ico_('rocks',26),g4_('rockW'),g4_('hRock'),'rock'],[g4Ico_('score',26),g4_('scorecard'),g4_('hScore'),'score'],[g4Ico_('issues',26),g4_('issue'),g4_('hIssue'),'issue']];
  return '<div class="scrim g4Scrim" id="g4HelpScrim"></div><div class="g4Box g4Help" id="g4Help" role="dialog" aria-label="'+esc(g4_('help'))+'"><b class="g4BoxH">'+esc(g4_('help'))+'</b><p class="sub" style="margin:0">'+esc(g4_('hTop'))+'</p>'+
    rows.map(function(x){ return '<div class="g4HRow '+x[3]+'"><span class="g4HIc">'+x[0]+'</span><span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></span></div>'; }).join('')+
    '<button class="btn" id="g4HelpOk">'+esc(g4_('gotIt'))+'</button></div>';
}

/* ---------- the line under a task, in both apps ---------- */
function g4LinkHtml_(x){
  if(!g4LinkOn_() || !x || (!x.projId && !x.rockId)) return '';
  var L=(S.gpt && S.gpt.links) || {}, P=x.projId ? (L.proj||{})[x.projId] : null, rid=x.rockId || (P && P.rockId) || '', R=rid ? (L.rock||{})[rid] : null;
  if(!P && !R) return '';
  return '<div class="g4Links">'+(R ? '<button class="g4Link rock" data-g4go="rock|'+esc(rid)+'">🪨 '+esc(R.title)+'</button>' : '')+(P ? '<button class="g4Link proj" data-g4go="project|'+esc(x.projId)+'">📁 '+esc(P.title)+'</button>' : '')+'</div>';
}
/* the separate app: a small sheet with its bar */
function g4MiniHtml_(){
  var M=g4T_().mini; if(!M) return '';
  var L=(S.gpt && S.gpt.links) || {}, x=(L[M.k==='rock' ? 'rock' : 'proj']||{})[M.id]; if(!x) return '';
  var rk=M.k==='project' && x.rockId ? (L.rock||{})[x.rockId] : null;
  return '<div class="scrim g4Scrim" id="g4MiniScrim"></div><div class="g4Box g4Mini" id="g4Mini" role="dialog"><span class="g4Tag '+(M.k==='rock'?'rock':'proj')+'">'+esc(M.k==='rock' ? g4_('rock',{q:x.q}) : g4_('project'))+'</span>'+
    '<b class="g4BoxH">'+esc(x.title)+'</b>'+(rk ? '<span class="g4CardSub rock">'+esc(g4_('inRock',{name:rk.title}))+'</span>' : '')+g4Bar_(x.pct, M.k==='rock' ? 'rock big' : 'big')+
    '<div class="g4Cnt2">'+esc(x.n ? g4_('nOf',{d:x.done, n:x.n}) : g4_('noTasks'))+' · '+x.pct+'%</div>'+
    '<a class="btn ghost" id="g4MiniMain" href="teams.html?view=gp4&open='+encodeURIComponent(M.k+'|'+M.id)+'">'+esc(g4_('seeMain'))+'</a><button class="btn" id="g4MiniOk">'+esc(g4_('close'))+'</button></div>';
}
function g4Open_(k, id){
  var T=g4T_(); gpTap();
  if(!g4On_()){ T.mini={ k:k, id:id }; g4MiniDraw_(); return; }
  S.g4From=S.view==='tasks' ? 'tasks' : S.view==='gp4' ? S.g4From||'' : ''; if(S.ol){ S.ol.at=''; S.ol.ed=null; S.ol.doneOpen=false; }
  T.part='rp'; T.open={ k:k, id:id }; T.inLook='list'; T.doneOpen=false; T.box=null; S.view='gp4'; S.gptOpen=null; render(); window.scrollTo(0,0);
}
/* ❓ and the separate app's sheet are drawn outside the page, so they open over any tab with no redraw */
function g4HelpDraw_(){ var root=document.getElementById('g4HelpRoot'); if(!root){ root=document.createElement('div'); root.id='g4HelpRoot'; document.body.appendChild(root); } root.innerHTML=g4HelpHtml_(); }
function g4MiniDraw_(){ var root=document.getElementById('g4MiniRoot'); if(!root){ root=document.createElement('div'); root.id='g4MiniRoot'; document.body.appendChild(root); } root.innerHTML=g4MiniHtml_(); }

/* ---------- ticking a task says how far the bars moved ---------- */
function g4Ticked_(id){ if(g4LinkOn_()) S.g4Tick=id; }
function g4Took_(d){
  var id=S.g4Tick; if(!id || !d || !d.links) return; S.g4Tick='';
  var x=(d.tasks||[]).filter(function(y){ return y.id===id; })[0]; if(!x || !x.done) return;
  var P=x.projId ? (d.links.proj||{})[x.projId] : null, rid=x.rockId || (P && P.rockId) || '', R=rid ? (d.links.rock||{})[rid] : null;
  if(!P && !R) return;
  var bits=[]; if(P) bits.push('📁 '+P.done+'/'+P.n); if(R) bits.push('🪨 '+R.pct+'%');
  setTimeout(function(){ showMsg(g4_('moved')+' '+bits.join(' · '), 2800); }, 60);
}

/* ---------- saving ---------- */
function g4Err_(d){ showMsg(d && d.err==='no_rock' ? g4_('noRockErr') : g4_('failed')); }
function g4SaveTask_(ch, after){
  run('saveGpTask',[S.auth.user,S.auth.pin,ch],function(d){ if(d && d.ok){ gptTake_(d); if(after) after(d); } else g4Err_(d); render(); }, function(){ g4Err_(null); render(); });
}
function g4AddTask_(){
  var T=g4T_(), O=T.open; if(!O || T.busy) return; var key=O.k+'|'+O.id, inp=document.getElementById('g4TaskIn'), title=String((inp && inp.value)||'').trim(); if(!title) return;
  T.busy=true; var ch={ title:title, rid:'g4'+Date.now().toString(36)+Math.random().toString(36).slice(2,6) }; if(O.k==='project') ch.projId=O.id; else ch.rockId=O.id;
  run('saveGpTask',[S.auth.user,S.auth.pin,ch],function(d){ T.busy=false; if(d && d.ok){ gptTake_(d); T.t[key]=''; gpTap(); render(); setTimeout(function(){ var n=document.getElementById('g4TaskIn'); if(n) n.focus(); }, 30); } else { g4Err_(d); render(); } },
    function(){ T.busy=false; g4Err_(null); render(); });
}
function g4BoxGo_(){
  var T=g4T_(), B=T.box; if(!B || B.busy) return; var inp=document.getElementById('g4BoxIn'), title=String((inp && inp.value)||'').trim(); if(!title){ if(inp) inp.focus(); return; }
  B.busy=true; var me=S.me, done=function(){ T.box=null; if(typeof gpConfetti==='function') gpConfetti(); render(); }, fail=function(d){ B.busy=false; g4Err_(d); render(); };
  if(B.kind==='rock'){
    var tk=(T.team && T.team!=='mine' && T.team!=='me') ? T.team.split('|') : null, rk={ title:title, status:'on', dept:me.dept, ministry:me.dept===BL_DEPT ? '' : (me.ministry||'') };
    if(T.team==='me') rk={ title:title, status:'on', dept:ME_ROCK, ministry:'' }; else if(tk && tk[0]===me.campus) rk={ title:title, status:'on', dept:tk[1], ministry:tk[2]||'' };
    run('saveRock',[S.auth.user,S.auth.pin,rk],function(d){ if(d && d.ok){ rocksTake_(d.rocks); done(); } else fail(d); }, function(){ fail(null); });
    return; }
  var sel=document.getElementById('g4BoxRock'), rockId=sel ? sel.value : '';
  var rid='g4'+Date.now().toString(36);
  run('saveProject',[S.auth.user,S.auth.pin,{ title:title, rockId:rockId || undefined, rid:rid }],function(d){
    if(!(d && d.ok)){ fail(d); return; }
    pjTake_(d);
    var sid=d.saved && (d.saved.id || d.saved), np=(sid && (d.projects||[]).filter(function(p){ return p.id===sid; })[0]) || ((d.projects||[]).filter(function(p){ return p.rid===rid; })[0] || (d.projects||[]).filter(function(p){ return p.title===title && p.by===S.me.id; }).pop());
    if(np){ T.part='projects'; T.open={ k:'project', id:np.id }; T.inLook='list'; T.doneOpen=false; }   // straight to its page, ready for its first task
    done(); if(np) setTimeout(function(){ window.scrollTo(0,0); var n=document.getElementById('g4TaskIn'); if(n) n.focus(); }, 60);
  }, function(){ fail(null); });
}

/* ---------- binding: once, on the document ---------- */
var _g4Bound=false;
function g4Bind_(){ if(_g4Bound) return; _g4Bound=true;
  document.addEventListener('click', function(e){
    var el=e.target.closest ? e.target.closest('[data-g4show],[data-g4exp],[data-g4boxkind],[data-g4part],[data-g4help],[data-g4open],[data-g4go],[data-g4look],[data-g4inlook],[data-g4doneopen],[data-g4tick],[data-g4mv],#g4Plus,#g4Back,#g4BackIn,#g4BoxNo,#g4BoxScrim,#g4BoxGo,#g4HelpOk,#g4HelpScrim,#g4MiniOk,#g4MiniScrim,#g4TaskAdd,#g4NewInRock') : null;
    if(!el) return; var T=g4T_(), a;
    if((a=el.getAttribute('data-g4part'))){ g4Go_(a); return; }
    if(el.hasAttribute('data-g4help')){ gpTap(); T.help=true; g4HelpDraw_(); return; }
    if(el.id==='g4HelpOk' || el.id==='g4HelpScrim'){ T.help=false; g4HelpDraw_(); return; }
    if((a=el.getAttribute('data-g4open') || el.getAttribute('data-g4go'))){ e.preventDefault(); e.stopPropagation(); var p=a.split('|'); g4Open_(p[0], p.slice(1).join('|')); return; }
    if((a=el.getAttribute('data-g4look'))){ T.look=a; lsSet('gp-g4-look', a); render(); return; }
    if((a=el.getAttribute('data-g4show'))){ gpTap(); T.show=a; T.exp=''; lsSet('gp-g4-show', a); render(); return; }
    if((a=el.getAttribute('data-g4exp'))){ gpTap(); T.exp=T.exp===a ? '' : a; render(); return; }
    if((a=el.getAttribute('data-g4boxkind'))){ if(T.box){ T.box.kind=a; var bi=document.getElementById('g4BoxIn'); if(bi) T.box.text=bi.value; render(); setTimeout(function(){ var n=document.getElementById('g4BoxIn'); if(n) n.focus(); }, 40); } return; }
    if((a=el.getAttribute('data-g4inlook'))){ T.inLook=a; render(); return; }
    if(el.hasAttribute('data-g4doneopen')){ T.doneOpen=!T.doneOpen; render(); return; }
    if((a=el.getAttribute('data-g4tick'))){ var x=(S.gpt.tasks||[]).filter(function(y){ return y.id===a; })[0]; if(!x) return; gpTap(); x.done=!x.done; if(x.done){ g4Ticked_(a); if(typeof gpConfetti==='function') gpConfetti(); } render(); g4SaveTask_({ id:a, done:x.done }); return; }
    if((a=el.getAttribute('data-g4mv'))){ var q=a.split('|'), y=(S.gpt.tasks||[]).filter(function(z){ return z.id===q[0]; })[0]; if(!y) return; gpTap();
      if(q[1]==='done'){ y.done=true; g4Ticked_(y.id); render(); g4SaveTask_({ id:y.id, done:true }); }
      else { var was=y.done; y.done=false; y.stage=q[1]==='doing' ? 'doing' : ''; render(); g4SaveTask_(was ? { id:y.id, done:false, stage:y.stage } : { id:y.id, stage:y.stage }); }
      return; }
    if(el.id==='g4NewInRock'){ gpTap(); T.box={ kind:'project', fixed:true, text:'', rockId:el.getAttribute('data-g4rock') }; render(); setTimeout(function(){ var n=document.getElementById('g4BoxIn'); if(n) n.focus(); }, 60); return; }
    if(el.id==='g4Plus'){ gpTap(); T.box={ kind:T.show==='rocks' ? 'rock' : 'project', text:'', rockId:'' }; render(); setTimeout(function(){ var n=document.getElementById('g4BoxIn'); if(n) n.focus(); }, 60); return; }
    if(el.id==='g4BoxNo' || el.id==='g4BoxScrim'){ T.box=null; render(); return; }
    if(el.id==='g4BoxGo'){ g4BoxGo_(); return; }
    if(el.id==='g4Back'){ gpTap(); T.open=null; S.view='week'; render(); window.scrollTo(0,0); return; }
    if(el.id==='g4BackIn'){ gpTap(); T.open=null; T.doneOpen=false; if(S.ol){ S.ol.at=''; S.ol.ed=null; } if(S.g4From==='tasks' && typeof olOn_==='function' && olOn_()){ S.g4From=''; S.view='tasks'; } render(); window.scrollTo(0,0); return; }
    if(el.id==='g4TaskAdd'){ g4AddTask_(); return; }
    if(el.id==='g4MiniOk' || el.id==='g4MiniScrim'){ T.mini=null; g4MiniDraw_(); return; }
  }, true);
  document.addEventListener('input', function(e){ var T=g4T_();
    if(e.target.id==='g4TaskIn' && T.open) T.t[T.open.k+'|'+T.open.id]=e.target.value;
    if(e.target.id==='g4BoxIn' && T.box) T.box.text=e.target.value; });
  document.addEventListener('keydown', function(e){
    if(e.key==='Enter' && e.target.id==='g4TaskIn'){ e.preventDefault(); g4AddTask_(); }
    if(e.key==='Enter' && e.target.id==='g4BoxIn'){ e.preventDefault(); g4BoxGo_(); }
    if(e.key==='Escape'){ var T=g4T_(); if(T.box || T.help || T.mini){ var rb=!!T.box; T.box=null; T.help=false; T.mini=null; g4MiniDraw_(); g4HelpDraw_(); if(rb) render(); } } });
  document.addEventListener('change', function(e){ var T=g4T_();
    if(e.target.id==='g4BoxRock' && T.box){ T.box.rockId=e.target.value; return; }
    if(e.target.id==='g4Team'){ T.team=e.target.value; T.exp=''; render(); return; }
    if(e.target.id==='g4RockSel' && T.open && T.open.k==='project'){ var id=T.open.id, v=e.target.value;
      run('saveProject',[S.auth.user,S.auth.pin,{ id:id, rockId:v }],function(d){ if(d && d.ok){ pjTake_(d); gptLoad_(); } else g4Err_(d); render(); }, function(){ g4Err_(null); render(); }); } });
}
g4Bind_();
