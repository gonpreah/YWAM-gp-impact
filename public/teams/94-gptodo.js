/* ==================== GP Tasks, the simple way — beta part 'gptodo' (Dec 2026, Uriah) ====================
   "Clone todoist format … as a beta option for the EOS GP Tasks tool … projects being able to prioritize up to rocks at top priority … issues
   being able to change into tasks and moved into projects or made as new projects … tasks or projects … into my weekly top 3 … change the
   projects view from list to board but it's not a kanban board … swipe left to right to see the project tasks … assign tasks to people as well."
   From the clickable example he tried. The way Todoist works, in our own look and words (nothing of theirs is copied).

   Four tabs: Today (my weekly top 3, late, today) · Upcoming (a week of days) · Projects (List | Board: one column a project, swiped; the Inbox
   first, then rocks, then High / Normal / Later, then what a team's list holds with no project) · Issues.
   - Nothing of its own is stored but how important something is (`pri` on a task 1–3, on a project 'high' | 'later'). Tasks are GP Tasks
     (S.gpt), projects and issues the Projects beta's (S.pj.d), rocks the one rocks store, the top 3 this week's weekly goals with their `ref`.
   - A project's priority is Rock · High · Normal · Later: Rock turns it into a rock of this quarter (projConvert), so it is at the L10 at once,
     and back. Four a team (`GD_ROCKS`); my own aren't counted.
   - Quick add reads "Call the printer tomorrow p1 #booklet @dara" (gdParse_).
    - Colour: red, amber, blue for a priority, else the project's own (gdHue_).
   - Assigning: anyone on the campus, from quick add or the task; they get it in their Inbox and on their phone (saveGpTask's own alert).
     "Given to others" lists what I gave out; a project's faces filter it to one person's tasks.
   - On the board a task is held (or dragged with a mouse) into another column (gdDrag_).
   While it is on (gdOn_) it stands in for GP Tasks, Projects, Rocks & Projects and Issues wherever the app opens them (gdTakes_ / gdEnter_);
   Andrew's four tabs stay one tap away and are the default for testers (`gp-gd` on the phone; opened to everyone, this one is the default).
   A ministry's own tasks page and the separate GP Tasks app are as they were. Words {en, km}, the Khmer a draft. */
var GD_TX={
  mv:{en:'Move',km:'ប្ដូរ'}, mvQ:{en:'Move this project to…',km:'ប្ដូរគម្រោងនេះទៅ…'}, mvMe:{en:'Just me',km:'តែខ្ញុំ'}, mvMeS:{en:'Off the team’s list. Only you see it.',km:'ចេញពីបញ្ជីក្រុម។ មានតែអ្នកឃើញ។'}, mvOwn:{en:'Just {name}',km:'តែ {name}'}, mvOwnS:{en:'Off the team’s list. Only {name} sees it.',km:'ចេញពីបញ្ជីក្រុម។ មានតែ {name} ឃើញ។'},
  mvAsk:{en:'Give “{t}” to {name} alone? It leaves this team’s list, and you won’t see it any more.',km:'ប្រគល់ «{t}» ឲ្យ {name} តែម្នាក់? វានឹងចេញពីបញ្ជីក្រុមនេះ ហើយអ្នកនឹងមិនឃើញវាទៀតទេ។'}, mvTeams:{en:'Another team',km:'ក្រុមផ្សេង'}, mvPick:{en:'All teams…',km:'គ្រប់ក្រុម…'}, mvDone:{en:'Moved. Its tasks went with it.',km:'បានប្ដូរ។ កិច្ចការរបស់វាទៅជាមួយ។'},
  today:{en:'Today',km:'ថ្ងៃនេះ'}, tomorrow:{en:'Tomorrow',km:'ថ្ងៃស្អែក'}, nextWk:{en:'In a week',km:'មួយសប្ដាហ៍ទៀត'}, pickDay:{en:'Day and time',km:'ថ្ងៃ និងម៉ោង'}, upcoming:{en:'Upcoming',km:'ខាងមុខ'}, projects:{en:'Projects',km:'គម្រោង'}, issues:{en:'Issues',km:'បញ្ហា'}, home:{en:'My Home',km:'ទំព័រដើម'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, failed:{en:'Couldn’t load — pull down to try again.',km:'ផ្ទុកមិនបាន — ទាញចុះដើម្បីព្យាយាមម្តងទៀត។'},
  tryNew:{en:'✨ Try the simple view',km:'✨ សាកទិដ្ឋភាពងាយ'}, tryBack:{en:'← Back to the GP Tasks everyone has',km:'← ត្រឡប់ទៅ GP Tasks ដែលគ្រប់គ្នាប្រើ'},
  nTodo:{en:'{n} to do',km:'ត្រូវធ្វើ {n}'}, late:{en:'Late',km:'យឺត'}, toToday:{en:'Move to today',km:'ប្ដូរមកថ្ងៃនេះ'}, noneToday:{en:'Nothing left for today.',km:'ថ្ងៃនេះអស់ហើយ។'}, nonePlan:{en:'Nothing planned.',km:'មិនទាន់មានអ្វី។'}, doneToday:{en:'Done today · {n}',km:'រួចថ្ងៃនេះ · {n}'},
  asked:{en:'Asked of your team',km:'គេស្នើមកក្រុមអ្នក'}, accept:{en:'Accept',km:'ទទួល'}, decline:{en:'Not this time',km:'មិនមែនលើកនេះ'}, by:{en:'From {name}',km:'ពី {name}'},
  top:{en:'My top 3 this week',km:'អាទិភាព ៣ របស់ខ្ញុំសប្ដាហ៍នេះ'}, topN:{en:'{n} of 3',km:'{n} ក្នុង 3'}, choose:{en:'Choose a task or project',km:'ជ្រើសកិច្ចការ ឬគម្រោង'}, topAdd:{en:'Put in my top 3',km:'ដាក់ក្នុងអាទិភាព ៣'}, topRm:{en:'Take out of my top 3',km:'យកចេញពីអាទិភាព ៣'}, topIn:{en:'In your top 3 this week.',km:'ក្នុងអាទិភាព ៣ សប្ដាហ៍នេះ។'}, topOut:{en:'Taken out of your top 3.',km:'បានយកចេញពីអាទិភាព ៣។'},
  topQ:{en:'What would make this a good week?',km:'អ្វីនឹងធ្វើឲ្យសប្ដាហ៍នេះល្អ?'}, full:{en:'Your top 3 is full',km:'អាទិភាព ៣ ពេញហើយ'}, fullQ:{en:'Which one should make room?',km:'មួយណាគួរចេញ?'}, swapped:{en:'Swapped into your top 3.',km:'បានប្ដូរចូលអាទិភាព ៣។'}, own:{en:'My own goal',km:'គោលដៅផ្ទាល់ខ្លួន'}, partDone:{en:'My part this week is done',km:'ផ្នែករបស់ខ្ញុំសប្ដាហ៍នេះរួចហើយ'},
  task:{en:'Task',km:'កិច្ចការ'}, project:{en:'Project',km:'គម្រោង'}, rock:{en:'Rock',km:'ថ្មធំ'}, inbox:{en:'Inbox',km:'ប្រអប់សំបុត្រ'}, inboxSub:{en:'{n} not in a project yet',km:'{n} មិនទាន់ក្នុងគម្រោង'}, inboxLead:{en:'Quick things, and what others gave you. Leave them here or move them into a project.',km:'រឿងរហ័ស និងអ្វីដែលគេឲ្យអ្នក។ ទុកនៅទីនេះ ឬដាក់ក្នុងគម្រោង។'},
  given:{en:'Given to others',km:'បានឲ្យអ្នកដទៃ'}, givenSub:{en:'{n} you are waiting on',km:'កំពុងរង់ចាំ {n}'}, givenLead:{en:'Tasks you gave to someone else, until they are done.',km:'កិច្ចការដែលអ្នកបានឲ្យគេ រហូតដល់រួច។'}, noProj:{en:'{name}: not in a project',km:'{name}៖ មិនក្នុងគម្រោង'},
  list:{en:'List',km:'បញ្ជី'}, board:{en:'Board',km:'ក្ដារ'}, rocksQ:{en:'Rocks this quarter',km:'ថ្មធំត្រីមាសនេះ'}, rocksN:{en:'Rocks next quarter',km:'ថ្មធំត្រីមាសក្រោយ'}, highP:{en:'High priority',km:'អាទិភាពខ្ពស់'}, normalP:{en:'Normal priority',km:'អាទិភាពធម្មតា'}, laterP:{en:'Later',km:'ពេលក្រោយ'}, teams:{en:'Not in a project',km:'មិនក្នុងគម្រោង'},
  dOfN:{en:'{d} of {n} done',km:'រួច {d} ក្នុង {n}'}, on:{en:'on track',km:'ដើរតាមផែនការ'}, off:{en:'off track',km:'មិនតាមផែនការ'}, dn:{en:'done',km:'រួចរាល់'}, nobody:{en:'Nobody yet',km:'មិនទាន់មាននរណា'}, inRock:{en:'Part of {name}',km:'ជាផ្នែកនៃ {name}'}, inside:{en:'Projects in this rock',km:'គម្រោងក្នុងថ្មធំនេះ'},
  addT:{en:'Add a task',km:'បន្ថែមកិច្ចការ'}, addToday:{en:'Add a task for today',km:'បន្ថែមកិច្ចការថ្ងៃនេះ'}, newP:{en:'New project',km:'គម្រោងថ្មី'}, pName:{en:'What is the project?',km:'គម្រោងអ្វី?'}, team:{en:'Whose project?',km:'គម្រោងរបស់អ្នកណា?'}, me:{en:'Just mine',km:'របស់ខ្ញុំ'}, whose:{en:'Whose',km:'របស់អ្នកណា'}, theirs:{en:'From my team ({n})',km:'ពីក្រុមរបស់ខ្ញុំ ({n})'}, mine:{en:'My teams and mine',km:'ក្រុមខ្ញុំ និងខ្ញុំ'},
  doneN:{en:'Done ({n})',km:'រួចរាល់ ({n})'}, doneP:{en:'Finished projects ({n})',km:'គម្រោងដែលរួច ({n})'}, finish:{en:'Finish this project',km:'បញ្ចប់គម្រោងនេះ'}, reopen:{en:'Open it again',km:'បើកឡើងវិញ'}, finished:{en:'Project finished. Well done!',km:'គម្រោងរួចរាល់។ ល្អណាស់!'}, everyone:{en:'Everyone',km:'ទាំងអស់គ្នា'}, noT:{en:'Nothing to do here.',km:'គ្មានអ្វីត្រូវធ្វើនៅទីនេះទេ។'}, back:{en:'Projects',km:'គម្រោង'},
  addIn:{en:'Add a task…',km:'បន្ថែមកិច្ចការ…'}, addBtn:{en:'Add',km:'បន្ថែម'}, ticked:{en:'Done: {t}',km:'រួច៖ {t}'}, nLate:{en:'{n} late',km:'យឺត {n}'},
  pNm:{en:'Name',km:'ឈ្មោះ'}, krN:{en:'{n} key results from before',km:'លទ្ធផលសំខាន់ពីមុន {n}'}, krGo:{en:'Make them tasks',km:'ធ្វើវាជាកិច្ចការ'}, krMade:{en:'Now tasks under this rock.',km:'ឥឡូវជាកិច្ចការក្រោមថ្មធំនេះ។'},
  unRock:{en:'Make this rock an ordinary project? Its tasks stay.',km:'ធ្វើថ្មធំនេះជាគម្រោងធម្មតាទេ? កិច្ចការរបស់វានៅដដែល។'}, prQ:{en:'How important is this project?',km:'គម្រោងនេះសំខាន់ប៉ុណ្ណា?'}, prRock:{en:'Rock',km:'ថ្មធំ'}, prRockS:{en:'One of the quarter’s 3 or 4 biggest things. It shows at every L10.',km:'រឿងធំមួយក្នុង ៣ ឬ ៤ នៃត្រីមាស។ បង្ហាញរាល់កិច្ចប្រជុំ L10។'}, prHigh:{en:'High',km:'ខ្ពស់'}, prHighS:{en:'Important, but not a rock.',km:'សំខាន់ ប៉ុន្តែមិនមែនថ្មធំ។'}, prNormal:{en:'Normal',km:'ធម្មតា'}, prNormalS:{en:'Moving along.',km:'កំពុងដំណើរការ។'}, prLater:{en:'Later',km:'ពេលក្រោយ'}, prLaterS:{en:'A good idea for another time.',km:'គំនិតល្អសម្រាប់ពេលផ្សេង។'},
  nowRock:{en:'Now a rock. It will be at the next L10.',km:'ឥឡូវជាថ្មធំ។ វានឹងនៅកិច្ចប្រជុំ L10 បន្ទាប់។'}, notRock:{en:'Not a rock any more. It is a project now.',km:'មិនមែនថ្មធំទៀតទេ។ ឥឡូវជាគម្រោង។'}, max:{en:'This team already has {n} rocks this quarter. Lower one first.',km:'ក្រុមនេះមានថ្មធំ {n} ហើយក្នុងត្រីមាសនេះ។ បន្ថយមួយសិន។'}, learnR:{en:'This one stays a rock until its tasks are done.',km:'មួយនេះនៅជាថ្មធំរហូតដល់កិច្ចការរួច។'},
  qPh:{en:'What needs doing?',km:'ត្រូវធ្វើអ្វី?'}, qTry:{en:'Try: Call the printer tomorrow p1 #booklet @dara',km:'សាក៖ ទូរស័ព្ទទៅរោងពុម្ព ថ្ងៃស្អែក p1 #គម្រោង @dara'}, save:{en:'Add task',km:'បន្ថែមកិច្ចការ'}, saving:{en:'Saving…',km:'កំពុងរក្សាទុក…'}, where:{en:'Project',km:'គម្រោង'}, day:{en:'Day',km:'ថ្ងៃ'}, time:{en:'Time',km:'ម៉ោង'}, prio:{en:'Priority',km:'អាទិភាព'}, who:{en:'Who does it?',km:'អ្នកណាធ្វើ?'}, whoPh:{en:'Type a name…',km:'វាយឈ្មោះ…'}, whoNote:{en:'They get it in their Inbox, with an alert on their phone.',km:'គេទទួលបានក្នុងប្រអប់សំបុត្រ ជាមួយការជូនដំណឹងលើទូរស័ព្ទ។'},
  p1:{en:'Urgent',km:'បន្ទាន់'}, p2:{en:'Important',km:'សំខាន់'}, p3:{en:'Soon',km:'ឆាប់ៗ'}, p4:{en:'Normal',km:'ធម្មតា'}, added:{en:'Task added.',km:'បានបន្ថែមកិច្ចការ។'}, addedFor:{en:'Task given to {name}.',km:'បានឲ្យកិច្ចការទៅ {name}។'}, need:{en:'Write it first.',km:'សូមសរសេរសិន។'}, notSaved:{en:'Could not save. Try again.',km:'រក្សាទុកមិនបាន។ សូមព្យាយាមម្ដងទៀត។'},
  title:{en:'Task name',km:'ឈ្មោះកិច្ចការ'}, notes:{en:'Notes',km:'កំណត់ចំណាំ'}, steps:{en:'Steps',km:'ជំហាន'}, addStep:{en:'Add a step',km:'បន្ថែមជំហាន'}, stuck:{en:'Something is in the way',km:'មានអ្វីរារាំង'}, stuckS:{en:'Makes an issue from this task',km:'បង្កើតបញ្ហាពីកិច្ចការនេះ'}, del:{en:'Delete',km:'លុប'}, delQ:{en:'Delete this task?',km:'លុបកិច្ចការនេះ?'}, delPQ:{en:'Delete “{t}”? Its tasks are kept, on their own.',km:'លុប «{t}»? កិច្ចការរបស់វានៅរក្សាទុកដោយឡែក។'}, editP:{en:'Edit',km:'កែ'}, delGone:{en:'Deleted.',km:'បានលុប។'}, close:{en:'Done',km:'រួចរាល់'}, moved:{en:'Moved to {name}.',km:'បានប្ដូរទៅ {name}។'},
  iLead:{en:'Problems and things in the way. Each one ends as a task, a project, or solved.',km:'បញ្ហា និងអ្វីដែលរារាំង។ នីមួយៗក្លាយជាកិច្ចការ គម្រោង ឬដោះស្រាយរួច។'}, iNone:{en:'No issues. Well done.',km:'គ្មានបញ្ហា។ ល្អណាស់។'}, iAdd:{en:'Add an issue',km:'បន្ថែមបញ្ហា'}, iQ:{en:'What is the problem?',km:'មានបញ្ហាអ្វី?'}, iTask:{en:'Make a task',km:'ធ្វើជាកិច្ចការ'}, iProj:{en:'New project',km:'គម្រោងថ្មី'}, iUp:{en:'Send to our department leader',km:'ផ្ញើទៅអ្នកដឹកនាំផ្នែក'}, iL10:{en:'Take to the L10',km:'យកទៅ L10'}, iTeam:{en:'Give to my team',km:'ឲ្យទៅក្រុមខ្ញុំ'}, iBack:{en:'Give it back',km:'ឲ្យត្រឡប់វិញ'}, iSolved:{en:'Solved',km:'ដោះស្រាយរួច'},
  iDo:{en:'What will we do about it?',km:'យើងនឹងធ្វើអ្វី?'}, iIs:{en:'Issue: {t}',km:'បញ្ហា៖ {t}'}, iNow:{en:'The issue is now a task.',km:'បញ្ហានេះឥឡូវជាកិច្ចការ។'}, iNowP:{en:'Now a project. How important is it?',km:'ឥឡូវជាគម្រោង។ សំខាន់ប៉ុណ្ណា?'}, iAdded:{en:'Added to Issues.',km:'បានបន្ថែមទៅបញ្ហា។'}, iSent:{en:'Sent.',km:'បានផ្ញើ។'}, iDone:{en:'Solved. Well done.',km:'ដោះស្រាយរួច។ ល្អណាស់។'}, iWhat:{en:'What was decided? (you can leave this empty)',km:'សម្រេចអ្វី? (ទុកទទេក៏បាន)'}, onAgenda:{en:'on the L10 agenda',km:'ក្នុងរបៀបវារៈ L10'}, withLead:{en:'With the leadership team',km:'នៅជាមួយក្រុមដឹកនាំ'}, fromMin:{en:'sent up by {name}',km:'ផ្ញើមកដោយ {name}'}, meet:{en:'Open the L10 meeting',km:'បើកកិច្ចប្រជុំ L10'}, iTaskOf:{en:'Now a task: {t}',km:'ឥឡូវជាកិច្ចការ៖ {t}'}, stuckOn:{en:'Stuck: {t}',km:'ជាប់គាំង៖ {t}'},
  mkProj:{en:'📁 Make it a project',km:'📁 ធ្វើជាគម្រោង'}, mkRock:{en:'🪨 Make it a rock',km:'🪨 ធ្វើជាថ្មធំ'}, mkProjD:{en:'📁 Now a project',km:'📁 ឥឡូវជាគម្រោង'}, mkRockD:{en:'🪨 Now a rock',km:'🪨 ឥឡូវជាថ្មធំ'}
};
function gd_(k, p){ var x=GD_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
var GD_ROCKS=4, GD_VIEWS=['today','upcoming','projects','issues'];
function gdBeta_(){ return typeof featureOn_==='function' && typeof BETA_C!=='undefined' && !!BETA_C.gptodo && featureOn_('gptodo') && typeof pjOn_==='function' && pjOn_(); }
/* Opened to everyone this is GP Tasks, with no way back on the page (Dec 2026, Uriah: "don't give the option to go back just push the new one").
   Andrew's four tabs are the Beta page's own Open, for admins with the Beta view on ('4' on the phone; an older '0' no longer counts). */
function gdOpen_(){ return !!((S.beta||{}).open||{}).gptodo; }
function gdOn_(){ if(!gdBeta_()) return false; var w=lsGet('gp-gd'); return gdOpen_() ? !(w==='4' && typeof g4Beta_==='function' && g4Beta_()) : w==='1'; }
function gdSet_(on){ lsSet('gp-gd', on ? '1' : '4'); S.gptOpen=null; S.gptPageScope=null; S.view='tasks'; S.wk=''; gdT_().sheet=null; }
function gdT_(){ return S.gd || (S.gd={ v:'today', at:'', look:lsGet('gp-gd-look')==='board' ? 'board' : 'list', team:'mine', day:0, sheet:null, dn:'', face:'' }); }
/* the pages this stands in for; a ministry's own tasks page is left alone */
function gdTakes_(){ return gdOn_() && (S.view==='gp4' || S.view==='projects' || (S.view==='tasks' && !S.gptPageScope)); }
function gdEnter_(){   // whatever opened the page, in this one's terms
  var T=gdT_(), P=pjT_(), G=S.view==='gp4' && typeof g4T_==='function' ? g4T_() : null, k='';
  if(G){ T.v='projects'; if(G.open) k=G.open.k+'|'+G.open.id; G.open=null; }
  else if(S.view==='projects'){ T.v=P.part==='issues' ? 'issues' : 'projects'; if(P.sheet && P.sheet.k!=='task') k=P.sheet.k+'|'+P.sheet.id; else if(P.sheet) S.gptOpen=P.sheet.id; else if(S.wk && S.wk!=='all') k=S.wk; T.at=''; P.sheet=null; S.wk=''; }
  if(k){ T.v='projects'; T.at=k; }
  if(S.gptOpen && S.gpt){ if(gdTask_(S.gptOpen)) T.sheet={ k:'task', id:S.gptOpen }; S.gptOpen=null; }
  if(S.pjHw){ S.gptHw=false; } S.view='tasks'; S.gptScope=null;
}
function gdGo_(v, at){ var T=gdT_(); T.v=v; T.at=at||''; T.sheet=null; T.dn=''; T.face=''; S.view='tasks'; S.gptPageScope=null; S.wk=''; render(); window.scrollTo(0,0); }

/* ---------- what there is ---------- */
function gdTask_(id){ return ((S.gpt||{}).tasks||[]).filter(function(x){ return x.id===id; })[0] || null; }
function gdLive_(){ return ((S.gpt||{}).tasks||[]).filter(function(x){ return x.status!=='request' && x.status!=='declined'; }); }
function gdInbox_(x){ var a=x.assignees||[], m=gptMain_(); return a.indexOf(S.me.id)>-1 || (!a.length && !!m && x.listId===m.id); }
/* mine to do: given to me, in my Inbox, or with nobody on it in any list of my own (the steps for learning the app are one: they never came up under Today) */
function gdMine_(x){ var L; return gdInbox_(x) || (!(x.assignees||[]).length && !!(L=gptListById_(x.listId)) && L.scope==='personal' && L.ownerId===S.me.id); }
function gdProj_(id){ return ((pjT_().d||{}).projects||[]).filter(function(p){ return p.id===id && !p.lead; })[0] || null; }
/* where a task belongs, when I can open it: {k, id, title} */
function gdHome_(x){ var y; if(x.projId && (y=gdProj_(x.projId))) return { k:'project', id:y.id, title:y.title }; if(x.rockId && (y=rkFind_(x.rockId))) return { k:'rock', id:y.id, title:y.title }; return null; }
function gdHomeName_(x){ var h=gdHome_(x); if(h) return h; var L=(S.gpt||{}).links||{}, P=x.projId && (L.proj||{})[x.projId], R=x.rockId && (L.rock||{})[x.rockId]; return P ? { k:'project', title:P.title } : R ? { k:'rock', title:R.title } : null; }
function gdSort_(a){ return a.slice().sort(function(x, y){ return (x.pri||4)-(y.pri||4) || ((x.due||'9')+(x.time||'')).localeCompare((y.due||'9')+(y.time||'')) || (x.order||0)-(y.order||0); }); }
function gdIn_(key){   // the tasks of one column
  var p=ppickSplit_(key), all=gdLive_();
  if(p[0]==='project') return all.filter(function(x){ return x.projId===p[1]; });
  if(p[0]==='rock') return all.filter(function(x){ return x.rockId===p[1]; });
  if(p[0]==='given') return all.filter(function(x){ var a=x.assignees||[]; return !x.done && x.by===S.me.id && a.length && a.indexOf(S.me.id)===-1; });
  if(p[0]==='list') return all.filter(function(x){ return x.listId===p[1] && !gdInbox_(x) && !gdHome_(x); });
  return all.filter(function(x){ return gdInbox_(x) && !gdHome_(x); });
}
function gdRocks_(which){ var Q=rkQ_(which), T=gdT_(); return rocksAll_().filter(function(r){ return ((r.year===Q.year && r.q===Q.q) || (which!=='next' && rkPrevOpen_(r))) && pjShown_(pjRockItem_(r), T.team); }).sort(function(a, b){ return (a.status==='done')-(b.status==='done') || (a.owner===S.me.id?0:1)-(b.owner===S.me.id?0:1) || String(a.title).localeCompare(b.title); }); }
function gdProjs_(){ var T=gdT_(); return ((pjT_().d||{}).projects||[]).filter(function(p){ return !p.lead && pjShown_(pjProjItem_(p), T.team); }).sort(function(a, b){ return (a.owner===S.me.id?0:1)-(b.owner===S.me.id?0:1) || String(a.title).localeCompare(b.title); }); }
/* Mine come first; the rest of my team's fold under one line (Uriah, Dec 2026: "I don't love it when they come up on my page … just because
   it's on leadership team?"). Mine = I lead it, or an open task in it is given to me. Open by itself only when nothing is mine. */
function gdMineP_(k, y){ return y.owner===S.me.id || gdIn_(k+'|'+y.id).some(function(x){ return !x.done && (x.assignees||[]).indexOf(S.me.id)>-1; }); }
function gdTheirs_(){   // {on: the fold is there, open, n, has(k, y)} for the view "My teams and mine"
  var T=gdT_(), all=[]; if(T.team!=='mine') return { n:0, open:true, has:function(){ return false; } };
  gdRocks_('now').concat(gdRocks_('next')).forEach(function(r){ all.push(['rock', r]); }); gdProjs_().forEach(function(p){ if(p.status!=='done') all.push(['project', p]); });
  var rest=all.filter(function(a){ return !gdMineP_(a[0], a[1]); });
  return { n:rest.length, open:T.th===undefined ? rest.length===all.length : !!T.th, has:function(k, y){ return !gdMineP_(k, y); } };
}
function gdTheirsBtn_(H){ return H.n ? '<button class="gdSec gdFold" id="gdTheirs" data-gda="theirs" aria-expanded="'+H.open+'"><span>'+(H.open ? '▾ ' : '▸ ')+esc(gd_('theirs',{ n:H.n }))+'</span></button>' : ''; }
function gdPri_(p){ return p.pri==='high' || p.pri==='later' ? p.pri : 'normal'; }
function gdLists_(){ var m=gptMain_(); return gptLists_(null).filter(function(L){ return !(m && L.id===m.id) && gdIn_('list|'+L.id).some(function(x){ return !x.done; }); }); }
function gdProg_(k, id){ var g=typeof g4Prog_==='function' ? g4Prog_(k, id) : { n:0, done:0, pct:0 }; return g; }
/* the row of columns: [{key, title, sub, pct, k}] */
function gdCols_(){
  var C=[{ key:'in|', k:'in', title:gd_('inbox') }], act=function(p){ return p.status!=='done'; }, H=gdTheirs_(), show=function(k){ return function(y){ return H.open || !H.has(k, y); }; }, P=gdProjs_().filter(act).filter(show('project')), rk=function(r){ return { key:'rock|'+r.id, k:'rock', title:r.title }; };
  gdRocks_('now').filter(function(r){ return r.status!=='done'; }).filter(show('rock')).forEach(function(r){ C.push(rk(r)); }); gdRocks_('next').filter(show('rock')).forEach(function(r){ C.push(rk(r)); });
  ['high','normal','later'].forEach(function(l){ P.filter(function(p){ return gdPri_(p)===l; }).forEach(function(p){ C.push({ key:'project|'+p.id, k:'project', title:p.title }); }); });
  gdLists_().forEach(function(L){ C.push({ key:'list|'+L.id, k:'list', title:gd_('noProj',{ name:gptTitle_(L) }) }); });
  return C;
}
function gdListOf_(key){   // the GP Tasks list a column's tasks live in, when it is on the phone
  var p=ppickSplit_(key||''), y=p[0]==='project' ? gdProj_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : null, m=gptMain_(); if(p[0]==='list') return gptListById_(p[1]);
  if(!y || y.dept===ME_ROCK || y.campus===GP_ROCK.campus) return m;
  return ((S.gpt||{}).lists||[]).filter(function(L){ return L.campus===y.campus && L.dept===y.dept && (y.ministry && y.dept!==BL_DEPT ? L.scope==='ministry' && L.ministry===y.ministry : L.scope==='dept'); })[0] || null;
}
function gdTeamCol_(key){ var p=ppickSplit_(key||''), y=p[0]==='project' ? gdProj_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : null; return p[0]==='list' || !!(y && y.dept!==ME_ROCK); }

/* ---------- small pieces ---------- */
/* Colour (Dec 2026, Uriah: "more like the one you showed me with the cool colors on the task circles"): a priority is red, amber or blue; a
   task with none wears its project's own colour, the same on its circle, its # and its column. The Inbox is teal. */
var GD_HUES=['purple','green','pink','orange','indigo','lime','brown'];
/* in the order the projects were made, so a new one takes the next colour and two side by side don't share one; anything else by its id */
function gdHue_(id){ if(!id) return 'cal-teal';
  var d=pjT_().d, T=gdT_(), n=0, i;
  if(d){ if(T.hueD!==d){ T.hueD=d; T.hue={}; (d.projects||[]).slice().sort(function(a, b){ return String(a.at||'').localeCompare(String(b.at||'')) || String(a.id).localeCompare(String(b.id)); }).forEach(function(p, k){ T.hue[p.id]=k; }); } if(T.hue[id]!=null) return 'cal-'+GD_HUES[T.hue[id]%GD_HUES.length]; }
  for(i=0;i<id.length;i++) n=(n*31+id.charCodeAt(i))%9973; return 'cal-'+GD_HUES[n%GD_HUES.length]; }
function gdTaskHue_(x){ var L=gptListById_(x.listId); return gdHue_(x.projId || x.rockId || (gdMine_(x) ? '' : (L && L.id))); }
function gdPriDots_(v, attr){ return '<div class="gdF"><span>'+esc(gd_('prio'))+'</span><div class="gdDots" role="radiogroup" aria-label="'+esc(gd_('prio'))+'">'+[1,2,3,4].map(function(n){ var on=(v||4)===n; return '<button class="gdDot p'+n+(on?' on':'')+'" data-gda="'+attr+'" data-gdi="'+n+'" role="radio" aria-checked="'+on+'"><i aria-hidden="true"></i>'+esc(gd_('p'+n))+'</button>'; }).join('')+'</div></div>'; }
/* how important a project is — Rock, High, Normal, Later — is inside Edit, the same way a task has it (Dec 2026, Uriah: "edit the project and then
   change the rock priority inside, the same way tasks are"), never on the project's own page */
var GD_KR=/^\s*[•*-]\s+\S/;
function gdProjDots_(cur, key, can){ return '<div class="gdF"><span>'+esc(gd_('prio'))+'</span><div class="gdDots gdPD" role="radiogroup" aria-label="'+esc(gd_('prQ'))+'">'+[['rock','Rock',''],['high','High','p1'],['normal','Normal','p3'],['later','Later','p4']].map(function(v){ var on=cur===v[0]; return '<button class="gdDot '+(v[2]||'rk')+(on?' on':'')+'" data-gda="setpr" data-gdkey="'+esc(key)+'" data-gdv="'+v[0]+'" role="radio" aria-checked="'+on+'"'+(can?'':' disabled')+'><i aria-hidden="true">'+(v[2]?'':'🪨')+'</i>'+esc(gd_('pr'+v[1]))+'</button>'; }).join('')+'</div></div>'; }
function gdIco_(k, id){ return k==='rock' ? '<span aria-hidden="true">🪨</span> ' : k==='project' ? '<span class="gdHash '+gdHue_(id)+'" aria-hidden="true">#</span> ' : ''; }
var GD_STAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/></svg>';
function gdTop_(){ var r=goalsForWeek(thisWeek()); return ((r && r.items)||[]).filter(function(i){ return i && i.text; }); }
function gdTopHas_(ref){ return gdTop_().some(function(i){ return i.ref===ref; }); }
function gdStarHtml_(ref){ var on=gdTopHas_(ref); return '<button class="gdStar'+(on?' on':'')+'" data-gda="star" data-gdref="'+esc(ref)+'" aria-pressed="'+on+'" aria-label="'+esc(gd_(on ? 'topRm' : 'topAdd'))+'">'+GD_STAR+'</button>'; }
function gdFaces_(ids){ return ids.length ? '<span class="gdFaces">'+ids.slice(0, 3).map(function(id){ return avatarHtml(gptPerson_(id), 'gdFace'); }).join('')+(ids.length>3 ? '<small>+'+(ids.length-3)+'</small>' : '')+'</span>' : ''; }
function gdBar_(pct){ return '<span class="gdBar"><i style="width:'+Math.max(0, Math.min(100, pct||0))+'%"></i></span>'; }
function gdCheck_(x){ return '<button class="gdCk'+(x.done?' on':'')+'" data-gda="tick" data-gdid="'+esc(x.id)+'" data-gptdone="'+esc(x.id)+'" role="checkbox" aria-checked="'+!!x.done+'" aria-label="'+esc(x.title)+'"></button>'; }
function gdRow_(x, o){ o=o||{};
  var a=x.assignees||[], sub=x.subs||[], hm=o.np ? null : gdHomeName_(x), late=gptOverdue_(x), m=[], others=a.filter(function(id){ return id!==S.me.id; });
  if(x.due && !(o.nd && !x.time)) m.push('<span class="'+(late?'late':x.due===todayStr()?'tod':'')+'">'+esc(gptWhen_(x))+'</span>');
  if(x.stage==='stuck' && !x.done) m.push('<span class="late">'+esc(gd_('stuck'))+'</span>');
  if(sub.length) m.push('<span>'+sub.filter(function(s){ return s.done; }).length+'/'+sub.length+' '+esc(gd_('steps').toLowerCase())+'</span>');
  if(!o.np) m.push('<span class="'+(hm && hm.k==='rock' ? 'rk' : '')+'">'+(hm ? gdIco_(hm.k, hm.id || x.projId)+esc(hm.title) : esc(gd_('inbox')))+'</span>');
  if(others.length || (o.np && a.length)) m.push(esc(a.slice(0, 2).map(function(id){ return firstName_(gptPerson_(id).name); }).join(', '))+(a.length>2 ? ' +'+(a.length-2) : ''));
  return '<div class="gdTask '+gdTaskHue_(x)+' p'+(x.pri||4)+(x.done?' dn':'')+'" data-gdrow="'+esc(x.id)+'">'+gdCheck_(x)+'<button class="gdB" data-gda="open" data-gdid="'+esc(x.id)+'"><span class="gdT">'+esc(x.title)+'</span>'+(m.length ? '<span class="gdMeta">'+m.join('')+'</span>' : '')+'</button>'+(others.length ? gdFaces_(others) : '')+(o.np && x.learn && !x.done ? learnBtnHtml_(x) : gdMine_(x) || x.by===S.me.id ? gdStarHtml_('task|'+x.id) : '')+'</div>';
}
function gdAddRow_(key, label){ return '<button class="gdAdd" data-gda="quick" data-gdkey="'+esc(key||'')+'"><b aria-hidden="true">+</b>'+esc(label||gd_('addT'))+'</button>'; }
/* on a project's own page the next task is typed straight in: Enter adds it and the box waits for the one after */
function gdAddIn_(key){ return '<div class="gdAddIn"><b aria-hidden="true">+</b><input type="text" id="gdAddIn" maxlength="200" autocomplete="off" enterkeyhint="done" data-gdkey="'+esc(key)+'" placeholder="'+esc(gd_('addIn'))+'" aria-label="'+esc(gd_('addT'))+'" value="'+esc((gdT_().line||{})[key]||'')+'"><button class="gdPill" data-gda="linego">'+esc(gd_('addBtn'))+'</button></div>'; }
function gdHead_(t1, right, cls){ return '<div class="gdSec'+(cls?' '+cls:'')+'"><span>'+esc(t1)+'</span>'+(right||'')+'</div>'; }

/* ---------- the page ---------- */
function gdSegHtml_(on){
  var T=gdT_(), late=S.gpt ? gdLive_().filter(function(x){ return !x.done && !x.learn && x.due && x.due<=todayStr() && gdMine_(x); }).length : 0, cur=on==='calendar' ? '' : T.v;
  return '<div class="gdTabs" id="gdTabs" role="tablist">'+GD_VIEWS.map(function(v){ var n=v==='today' ? late : v==='issues' && pjT_().d ? gdIssues_().length : 0; return '<button role="tab" class="'+(cur===v?'on':'')+'" aria-selected="'+(cur===v)+'" data-gda="tab" data-gdv="'+v+'">'+esc(gd_(v))+(n ? '<i>'+n+'</i>' : '')+'</button>'; }).join('')+'</div>';
}
function gdTryHtml_(){ return gdBeta_() && !gdOn_() ? '<button class="gdTry" data-gda="try">'+esc(gd_(gdOpen_() ? 'tryBack' : 'tryNew'))+'</button>' : ''; }
/* the practice projects (api.js adminSampleProjects) carry a Khmer title: read in the reader's language, until somebody words it themselves */
function gdKm_(){ var km=LANG==='km', set=function(x, k, v){ var e='en_'+k; if(x[e]===undefined) x[e]=x[k]; x[k]=km && v ? v : x[e]; };
  ((S.gpt||{}).tasks||[]).forEach(function(x){ if(x.km) set(x, 'title', x.km); }); ((pjT_().d||{}).projects||[]).forEach(function(p){ if(p.km){ set(p, 'title', p.km.title); set(p, 'note', p.km.note); } }); }
function gdPageHtml_(){
  gdEnter_(); gdKm_(); var T=gdT_();
  var h='<div class="gdTopBar"><button class="linkbtn" data-gda="home" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(gd_('home'))+'</button></div>'+gdSegHtml_();
  pjNeed_(); if(!S.gpt && !S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0);
  if(!S.gpt || !pjT_().d) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.gptErr || pjT_().err ? gd_('failed') : gd_('loading'))+'</p></div>';
  if(S.gptOpen){ if(gdTask_(S.gptOpen)) T.sheet={ k:'task', id:S.gptOpen }; S.gptOpen=null; }
  h+='<div id="gdPage" data-gdv="'+T.v+'" data-gdat="'+esc(T.v==='projects' ? T.at : '')+'">'+(T.v==='projects' ? '' : '<h1 class="gdH1">'+esc(gd_(T.v))+'</h1>')+(T.v==='upcoming' ? gdUpHtml_() : T.v==='projects' ? (T.at ? gdOneHtml_(T.at) : gdProjHtml_()) : T.v==='issues' ? gdIssHtml_() : gdTodayHtml_())+'</div>';
  if(T.v!=='issues' && !T.sheet) h+='<button class="gtFab" id="gdPlus" data-gda="quick" data-gdkey="'+esc(T.v==='projects' ? T.at : '')+'" aria-label="'+esc(gd_('addT'))+'">＋</button>';
  return (_gdLast=h+gdSheetHtml_());
}
var _gdLast='';
/* A save's answer draws again only what is different (Dec 2026, Uriah: "in the details of the tasks, it wobbles"): nothing at all when the page
   already says it — it was painted at the tap — and never the box someone is typing in, whose keyboard would drop. */
function gdAgain_(){
  var was=_gdLast, el=document.activeElement, page=document.getElementById('gdPage'), n; if(S.view!=='tasks' || !gdOn_() || !page || !was) return render();
  n=gdPageHtml_(); if(n===was) return;
  var inP=el && el.id==='gdAddIn', inS=el && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.type!=='checkbox' && el.closest('#gdSheet'); if(!inP && !(inS && gdT_().sheet)) return render();
  var tmp=document.createElement('div'); tmp.innerHTML=n;
  (inP ? ['gdOneTop','gdTasks','gdOneEnd'] : ['gdPage']).forEach(function(id){ var a=document.getElementById(id), b=tmp.querySelector('#'+id); if(a && b && a.innerHTML!==b.innerHTML) a.innerHTML=b.innerHTML; }); bindGd_(); }

function gdTop3Html_(){
  var it=gdTop_(), h='<section class="gdTop3" id="gdTop3"><h3>'+esc(gd_('top'))+' <span>'+esc(gd_('topN',{ n:it.length }))+'</span></h3>';
  for(var i=0;i<3;i++){ var g=it[i];
    if(!g){ h+='<button class="gdT3 empty" data-gda="pick3"><span class="n">'+(i+1)+'</span><span class="b">'+esc(gd_('choose'))+'</span></button>'; continue; }
    var p=ppickSplit_(g.ref||''), x=p[0]==='task' ? gdTask_(p[1]) : null, y=p[0]==='project' ? gdProj_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : null, dn=x ? x.done : goalItemPct(g)>=100, G=y ? gdProg_(p[0], y.id) : null;
    var sub=x ? gd_('task')+(gdHomeName_(x) ? ' · '+gdHomeName_(x).title : '') : y ? gd_(p[0])+(G.n ? ' · '+gd_('dOfN',{ d:G.done, n:G.n }) : '') : gd_('own');
    h+='<div class="gdT3'+(dn?' dn':'')+'" data-gdt3="'+i+'"><span class="n">'+(i+1)+'</span><button class="b" data-gda="'+(x ? 'open' : y ? 'go' : 'none')+'" data-gdid="'+esc(x ? x.id : '')+'" data-gdkey="'+esc(y ? g.ref : '')+'"><b>'+(y && p[0]==='rock' ? '🪨 ' : '')+esc(x ? x.title : y ? y.title : g.text)+'</b><small>'+esc(sub)+'</small>'+(y ? gdBar_(G.pct) : '')+'</button>'+
      (g.ref ? gdStarHtml_(g.ref) : '')+(x ? '<span class="'+gdTaskHue_(x)+' p'+(x.pri||4)+'">'+gdCheck_(x)+'</span>' : '<button class="gdCk'+(dn?' on':'')+'" data-gda="t3tick" data-gdi="'+i+'" role="checkbox" aria-checked="'+dn+'" aria-label="'+esc(gd_('partDone'))+'"></button>')+'</div>'; }
  return h+'</section>';
}
function gdTodayHtml_(){
  var td=todayStr(), my=gdLive_().filter(gdMine_), lr=typeof learnTasks_==='function' ? learnTasks_().filter(function(x){ return !x.done && x.due<=td; }).slice(0, 3) : [],   // the next three steps of learning the app, never a pile of late ones
    late=gdSort_(my.filter(function(x){ return !x.done && !x.learn && x.due && x.due<td; })), now=gdSort_(my.filter(function(x){ return !x.done && !x.learn && x.due===td; })).concat(lr), dn=my.filter(function(x){ return x.done && String(x.doneAt||'') && gdDayOf_(x.doneAt)===td; });
  var req=((S.gpt||{}).tasks||[]).filter(function(x){ var L=gptListById_(x.listId); return x.status==='request' && x.by!==S.me.id && L && L.mine; });
  var h='<p class="gdLead">'+esc(new Date(td+'T12:00:00').toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { weekday:'long', day:'numeric', month:'long' }))+' · '+esc(gd_('nTodo',{ n:late.length+now.length }))+'</p>'+gdTop3Html_();
  if(req.length) h+=gdHead_(gd_('asked'))+req.map(function(x){ return '<div class="gdIss"><b>'+esc(x.title)+'</b><small>'+esc(gd_('by',{ name:(x.from && x.from.label) || firstName_(gptPerson_(x.by).name) }))+'</small><div class="gdActs"><button class="gdPill pri" data-gda="req" data-gdid="'+esc(x.id)+'" data-gdv="1">'+esc(gd_('accept'))+'</button><button class="gdPill" data-gda="req" data-gdid="'+esc(x.id)+'" data-gdv="">'+esc(gd_('decline'))+'</button></div></div>'; }).join('');
  if(late.length) h+=gdHead_(gd_('late'), '<button class="linkbtn inline" data-gda="resched">'+esc(gd_('toToday'))+'</button>', 'late')+late.map(function(x){ return gdRow_(x); }).join('');
  h+=gdHead_(gd_('today'))+(now.length ? now.map(function(x){ return gdRow_(x, { nd:true }); }).join('') : '<p class="gdNone">'+esc(gd_('noneToday'))+'</p>')+gdAddRow_('', gd_('addToday'));
  if(dn.length) h+=gdFold_('today', gd_('doneToday',{ n:dn.length }), dn, {});
  return h;
}
function gdDayOf_(iso){ var d=new Date(iso); return isNaN(d) ? '' : fmtD(d); }
function gdFold_(id, label, list, o){ var T=gdT_(), on=T.dn===id; return '<button class="gdSec gdFold" data-gda="fold" data-gdv="'+esc(id)+'" aria-expanded="'+on+'"><span>'+(on ? '▾ ' : '▸ ')+esc(label)+'</span></button>'+(on ? list.map(function(x){ return gdRow_(x, o); }).join('') : ''); }
function gdDay_(n){ var d=new Date(todayStr()+'T12:00:00'); d.setDate(d.getDate()+n); return fmtD(d); }
function gdUpHtml_(){
  var T=gdT_(), my=gdLive_().filter(function(x){ return !x.done && x.due && gdMine_(x); }), h='<div class="gdDays" role="group">', i;
  for(i=0;i<7;i++){ var iso=gdDay_(i), d=new Date(iso+'T12:00:00'); h+='<button class="'+(T.day===i?'on':'')+'" data-gda="day" data-gdi="'+i+'" aria-pressed="'+(T.day===i)+'">'+esc(d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { weekday:'short' }))+'<b>'+d.getDate()+'</b><u class="'+(my.some(function(x){ return x.due===iso; }) ? '' : 'no')+'"></u></button>'; }
  h+='</div>'; var seen={};
  my.map(function(x){ return x.due; }).concat([gdDay_(T.day)]).sort().forEach(function(k){ if(seen[k] || k<gdDay_(T.day) || k>gdDay_(T.day+60)) return; seen[k]=1; var l=gdSort_(my.filter(function(x){ return x.due===k; }));
    h+=gdHead_(gptWhen_({ due:k }))+(l.map(function(x){ return gdRow_(x, { nd:true }); }).join('') || '<p class="gdNone">'+esc(gd_('nonePlan'))+'</p>'); });
  return h+gdAddRow_('');
}
function gdLateN_(key){ var n=gdIn_(key).filter(function(x){ return !x.done && gptOverdue_(x); }).length; return n ? ' · <em class="gdLate">'+esc(gd_('nLate',{ n:n }))+'</em>' : ''; }
function gdProjRow_(p){ var g=gdProg_('project', p.id), r=p.rockId ? rkFind_(p.rockId) : null; return '<button class="gdP" data-gda="go" data-gdkey="project|'+esc(p.id)+'"><span class="ic gdHash '+gdHue_(p.id)+'">#</span><span class="b"><b>'+esc(p.title)+'</b><small>'+esc((p.owner ? firstName_(staffName_(p.owner))||'' : gd_('nobody'))+(g.n ? ' · '+gd_('dOfN',{ d:g.done, n:g.n }) : ''))+(p.due ? ' · '+esc(gptWhen_({ due:p.due })) : '')+(r ? ' · 🪨 '+esc(r.title) : '')+gdLateN_('project|'+p.id)+'</small>'+(g.n ? gdBar_(g.pct) : '')+'</span>'+(p.owner ? avatarHtml(gptPerson_(p.owner), 'gdFace') : '')+'</button>'; }
function gdRockRow_(r){ var g=gdProg_('rock', r.id); return '<button class="gdRock" data-gda="go" data-gdkey="rock|'+esc(r.id)+'"><span class="r"><b>🪨 '+esc(r.title)+'</b><small>'+(g.n ? g.done+'/'+g.n : g.pct+'%')+'</small></span><small>'+esc((r.owner ? firstName_(staffName_(r.owner))||'' : pjTeamName_(r))+' · '+gd_(r.status==='done' ? 'dn' : r.status==='off' ? 'off' : 'on'))+gdLateN_('rock|'+r.id)+'</small>'+gdBar_(g.pct)+'</button>'; }
function gdProjBar_(){
  var T=gdT_(), teams=pjTeams_();
  var sel='<label class="gdWhose"><span class="srOnly">'+esc(gd_('whose'))+'</span><select id="gdTeam" aria-label="'+esc(gd_('whose'))+'"><option value="mine">'+esc(gd_('mine'))+'</option><option value="me"'+(T.team==='me'?' selected':'')+'>'+esc(gd_('me'))+'</option>'+teams.map(function(o){ return '<option value="'+esc(o.key)+'"'+(T.team===o.key?' selected':'')+'>'+esc(o.name)+'</option>'; }).join('')+'</select></label>';
  return '<div class="gdPBar"><h1 class="gdH1">'+esc(gd_('projects'))+'</h1>'+'<span class="gdLook" role="group">'+['list','board'].map(function(v){ return '<button class="'+(T.look===v?'on':'')+'" data-gda="look" data-gdv="'+v+'" aria-pressed="'+(T.look===v)+'">'+esc(gd_(v))+'</button>'; }).join('')+'</span></div>'+(teams.length>1 ? sel : '');
}
function gdProjHtml_(){
  var T=gdT_(), h=gdProjBar_(); if(T.look==='board') return h+gdBoardHtml_();
  var ib=gdIn_('in|').filter(function(x){ return !x.done; }).length, gv=gdIn_('given|').length, R=gdRocks_('now'), N=gdRocks_('next'), P=gdProjs_(), act=P.filter(function(p){ return p.status!=='done'; }), fin=P.filter(function(p){ return p.status==='done'; });
  h+='<button class="gdP" data-gda="go" data-gdkey="in|"><span class="ic">📥</span><span class="b"><b>'+esc(gd_('inbox'))+'</b><small>'+esc(gd_('inboxSub',{ n:ib }))+'</small></span></button>';
  if(gv) h+='<button class="gdP" id="gdGiven" data-gda="go" data-gdkey="given|"><span class="ic">👥</span><span class="b"><b>'+esc(gd_('given'))+'</b><small>'+esc(gd_('givenSub',{ n:gv }))+'</small></span></button>';
  var H=gdTheirs_(), sec=function(th){   // rocks, then projects: mine, or (th) my team's
    var o='', r=function(y){ return H.has('rock', y)===th; }, a=R.filter(r), b=N.filter(r);
    if(a.length) o+=gdHead_(gd_('rocksQ'))+a.map(gdRockRow_).join(''); if(b.length) o+=gdHead_(gd_('rocksN'))+b.map(gdRockRow_).join('');
    ['high','normal','later'].forEach(function(k){ var l=act.filter(function(p){ return gdPri_(p)===k && H.has('project', p)===th; }); if(l.length) o+=gdHead_(gd_(k+'P'))+l.map(gdProjRow_).join(''); });
    return o; };
  h+=sec(false)+gdTheirsBtn_(H)+(H.n && H.open ? '<div id="gdTheirsIn">'+sec(true)+'</div>' : '');
  h+='<button class="gdAdd" data-gda="newp"><b aria-hidden="true">+</b>'+esc(gd_('newP'))+'</button>';
  var L=gdLists_(); if(L.length) h+=gdHead_(gd_('teams'))+L.map(function(l){ return '<button class="gdP" data-gda="go" data-gdkey="list|'+esc(l.id)+'"><span class="ic">☰</span><span class="b"><b>'+esc(gptTitle_(l))+'</b><small>'+esc(gd_('nTodo',{ n:gdIn_('list|'+l.id).filter(function(x){ return !x.done; }).length }))+'</small></span></button>'; }).join('');
  if(fin.length){ var on=T.dn==='fin'; h+='<button class="gdSec gdFold" data-gda="fold" data-gdv="fin" aria-expanded="'+on+'"><span>'+(on ? '▾ ' : '▸ ')+esc(gd_('doneP',{ n:fin.length }))+'</span></button>'+(on ? fin.map(gdProjRow_).join('') : ''); }
  return h;
}
/* one column a project, swiped left and right */
function gdBoardHtml_(){
  var C=gdCols_();
  return gdTheirsBtn_(gdTheirs_())+'<div class="gdJump" id="gdJump">'+C.map(function(c, i){ return '<button data-gda="jump" data-gdi="'+i+'">'+(c.k==='rock' ? '🪨 ' : '')+esc(c.title)+'</button>'; }).join('')+'</div><div class="gdCols" id="gdCols" data-noptr>'+C.map(function(c){
    var p=ppickSplit_(c.key), l=gdSort_(gdIn_(c.key).filter(function(x){ return !x.done; })), g=c.k==='rock' || c.k==='project' ? gdProg_(c.k, p[1]) : null, kids=c.k==='rock' ? gdProjs_().filter(function(y){ return y.rockId===p[1] && y.status!=='done'; }) : [];
    return '<section class="gdCol '+gdHue_(p[1])+(c.k==='rock'?' rk':'')+'" data-gdcol="'+esc(c.key)+'"><button class="gdColH" data-gda="go" data-gdkey="'+esc(c.key)+'"><b>'+(c.k==='rock' ? '🪨 ' : c.k==='in' ? '📥 ' : '<span class="gdHash">#</span> ')+esc(c.title)+'</b><small>'+esc((c.k==='rock' ? gd_('rock')+' · ' : '')+(g && g.n ? gd_('dOfN',{ d:g.done, n:g.n }) : gd_('nTodo',{ n:l.length })))+'</small>'+(g ? gdBar_(g.pct) : '')+'</button><div class="gdColB">'+
      (l.map(function(x){ return gdRow_(x, { np:true }); }).join('') || (kids.length ? '' : '<p class="gdNone">'+esc(gd_('noT'))+'</p>'))+kids.map(gdProjRow_).join('')+gdAddRow_(c.key)+'</div></section>'; }).join('')+
    '<section class="gdCol nw"><button class="gdAdd" data-gda="newp"><b aria-hidden="true">+</b>'+esc(gd_('newP'))+'</button></section></div>';
}
function gdOneHtml_(key){
  var T=gdT_(), p=ppickSplit_(key), k=p[0], r=k==='rock' ? rkFind_(p[1]) : null, y=k==='project' ? gdProj_(p[1]) : null, L=k==='list' ? gptListById_(p[1]) : null;
  if((k==='rock' && !r) || (k==='project' && !y) || (k==='list' && !L)){ T.at=''; return gdProjHtml_(); }
  var z=r||y, all=gdIn_(key), g=z ? gdProg_(k, z.id) : null, it=r ? pjRockItem_(r) : y ? pjProjItem_(y) : null, pr=r ? 'rock' : y ? gdPri_(y) : '';
  var h='<button class="linkbtn gdBack" data-gda="back">‹ '+esc(gd_('back'))+'</button><div class="gdHd"><h1 class="gdH1">'+(r ? '🪨 ' : y ? '<span class="gdHash '+gdHue_(y.id)+'">#</span> ' : '')+esc(z ? z.title : k==='given' ? gd_('given') : L ? gptTitle_(L) : gd_('inbox'))+'</h1>'+(z ? gdStarHtml_(k+'|'+z.id) : '')+'</div>';
  if(z){ var up=y && y.rockId ? rkFind_(y.rockId) : null;
    h+='<p class="gdLead">'+esc(pjTeamName_(z)+' · '+(z.owner ? firstName_(staffName_(z.owner))||'' : gd_('nobody'))+(g.n ? ' · '+gd_('dOfN',{ d:g.done, n:g.n }) : ''))+(up ? ' · 🪨 '+esc(gd_('inRock',{ name:up.title })) : '')+'</p>'+gdBar_(g.pct)+
'<div class="gdActs gdPr">'+
      (it.can && !(r && r.learn) ? '<button class="gdPill" data-gda="edit" data-gdkey="'+esc(key)+'">✏️ '+esc(gd_('editP'))+'</button>' : '')+(y && it.can ? '<button class="gdPill" data-gda="mv" data-gdkey="'+esc(key)+'">↪ '+esc(gd_('mv'))+'</button>' : '')+(y && it.can && g.n && g.done===g.n && y.status!=='done' ? '<button class="gdPill pri" data-gda="finish">✓ '+esc(gd_('finish'))+'</button>' : '')+(y && y.status==='done' ? '<button class="gdPill" data-gda="reopen">'+esc(gd_('reopen'))+'</button>' : '')+(it.can && !(r && r.learn) ? '<button class="gdPill del" data-gda="delp" data-gdkey="'+esc(key)+'">🗑 '+esc(gd_('del'))+'</button>' : '')+'</div>'; }
  else h+='<p class="gdLead">'+esc(k==='given' ? gd_('givenLead') : k==='in' ? gd_('inboxLead') : '')+'</p>';
  /* a rock's or project's notes, and the key results an old objective left in them — tasks at a tap (rockNoteTasks) */
  if(z && z.note){ var kr=[], pl=[]; String(z.note).split('\n').forEach(function(l){ (r && GD_KR.test(l) ? kr : pl).push(l); }); pl=pl.join('\n').trim();
    if(pl) h+='<p class="gdNote">'+esc(pl)+'</p>';
    if(kr.length) h+='<div class="gdKr"><b>'+esc(gd_('krN',{ n:kr.length }))+'</b><ul>'+kr.map(function(l){ return '<li>'+esc(l.replace(/^\s*[•*-]\s+/,''))+'</li>'; }).join('')+'</ul>'+(it.can ? '<button class="gdPill pri" data-gda="krs" data-gdid="'+esc(r.id)+'">'+esc(gd_('krGo'))+'</button>' : '')+'</div>'; }
  /* whose tasks: tap a face to see one person's */
  var who=[]; all.forEach(function(x){ if(!x.done) (x.assignees||[]).forEach(function(id){ if(who.indexOf(id)===-1) who.push(id); }); });
  if(T.face && who.indexOf(T.face)===-1) T.face='';
  if(who.length>1) h+='<div class="gdWho" id="gdWho"><button class="'+(T.face?'':'on')+'" data-gda="face" data-gdid="">'+esc(gd_('everyone'))+'</button>'+who.map(function(id){ return '<button class="'+(T.face===id?'on':'')+'" data-gda="face" data-gdid="'+esc(id)+'" aria-pressed="'+(T.face===id)+'">'+avatarHtml(gptPerson_(id), 'gdFace')+esc(firstName_(gptPerson_(id).name))+'</button>'; }).join('')+'</div>';
  var see=T.face ? all.filter(function(x){ return (x.assignees||[]).indexOf(T.face)>-1; }) : all, open=gdSort_(see.filter(function(x){ return !x.done; })), dn=see.filter(function(x){ return x.done; }).sort(function(a, b){ return String(b.doneAt||'').localeCompare(String(a.doneAt||'')); }), kids=r ? ((pjT_().d||{}).projects||[]).filter(function(q){ return q.rockId===r.id && !q.lead; }) : [];
  var o={ np:k!=='given' && k!=='in' };
  h='<div id="gdOneTop">'+h+'</div><div id="gdTasks">'+(open.map(function(x){ return gdRow_(x, o); }).join('') || '<p class="gdNone">'+esc(gd_('noT'))+'</p>')+'</div>'+(k!=='given' ? gdAddIn_(key) : '')+'<div id="gdOneEnd">';
  if(kids.length) h+=gdHead_(gd_('inside'))+kids.map(gdProjRow_).join('');
  if(dn.length) h+=gdFold_('one', gd_('doneN',{ n:dn.length }), dn.slice(0, 60), o);
  return h+'</div>';
}
var GD_PR_IC={ rock:'🪨', high:'🔴', normal:'🔵', later:'⚪' };

/* ---------- issues ---------- */
function gdIssues_(){ return ((pjT_().d||{}).issues||[]).filter(function(i){ return i.status==='open' && (i.lead || i.level!=='lead') && pjIssueShown_(i, 'mine'); }).sort(function(a, b){ return String(b.at||'').localeCompare(String(a.at||'')); }); }
function gdIssue_(id){ return ((pjT_().d||{}).issues||[]).filter(function(i){ return i.id===id; })[0] || null; }
function gdUp_(i){   // where it can go next: [dir, words]
  if(i.lead || i.campus===GP_ROCK.campus) return []; if(i.dept===ME_ROCK) return S.me.dept && S.me.dept!==BL_DEPT ? [['up','iTeam']] : [];
  if(i.level!=='dept' && i.ministry) return [['up','iUp']]; return pjLeads_() ? [['up','iL10']].concat(i.level==='dept' ? [['back','iBack']] : []) : []; }
function gdMeets_(){ return S.me.dept===BL_DEPT && typeof msOpenMeet_==='function' ? 'lead' : typeof dmOn_==='function' && dmOn_() && (S.me.leads||[]).length ? 'dept' : ''; }
function gdIssHtml_(){
  var l=gdIssues_(), wait=((pjT_().d||{}).issues||[]).filter(function(i){ return i.status==='open' && !i.lead && i.level==='lead' && pjIssueShown_(i, 'mine'); });
  return '<p class="gdLead">'+esc(gd_('iLead'))+'</p>'+(gdMeets_() ? '<button class="gdPill" id="gdMeet" data-gda="meet">🤝 '+esc(gd_('meet'))+' ›</button>' : '')+(l.map(function(i){
    var own=!(i.level==='dept' && !i.lead && !pjLeads_()), by=firstName_(staffName_(i.by)||'');
    return '<div class="gdIss" data-gdissue="'+esc(i.id)+'"'+(i.learn ? ' data-gdlearn' : '')+'><b>'+esc(i.title)+'</b>'+(i.note ? '<p>'+esc(i.note)+'</p>' : '')+'<small>'+esc([i.lead ? gd_('onAgenda') : pjTeamName_(i), by, i.level==='dept' && !i.lead && pjLeads_() ? gd_('fromMin',{ name:t(i.ministry||i.dept) }) : ''].filter(Boolean).join(' · '))+'</small><div class="gdActs">'+
      (own ? '<button class="gdPill pri" data-gda="itask" data-gdid="'+esc(i.id)+'">'+esc(gd_('iTask'))+'</button><button class="gdPill" data-gda="iproj" data-gdid="'+esc(i.id)+'">'+esc(gd_('iProj'))+'</button>' : '')+gdUp_(i).map(function(u){ return '<button class="gdPill" data-gda="iup" data-gdv="'+u[0]+'" data-gdid="'+esc(i.id)+'">'+esc(gd_(u[1]))+'</button>'; }).join('')+(own ? '<button class="gdPill" data-gda="isolve" data-gdid="'+esc(i.id)+'">'+esc(gd_('iSolved'))+'</button>' : '')+'</div></div>'; }).join('') || '<p class="gdNone">'+esc(gd_('iNone'))+'</p>')+
    '<button class="gdAdd" data-gda="newi"><b aria-hidden="true">+</b>'+esc(gd_('iAdd'))+'</button>'+(wait.length ? gdHead_(gd_('withLead'))+wait.map(function(i){ return '<div class="gdIss"><b>'+esc(i.title)+'</b><small>'+esc(pjTeamName_(i))+'</small></div>'; }).join('') : '');
}

/* ---------- the sheets ---------- */
function gdToSel_(cur, id){   // where a task goes
  var C=gdCols_(), opt=function(c){ return '<option value="'+esc(c.key)+'"'+(c.key===cur?' selected':'')+'>'+(c.k==='rock' ? '🪨 ' : '')+esc(c.title)+'</option>'; };
  if(cur && !C.some(function(c){ return c.key===cur; })){ var p=ppickSplit_(cur), y=p[0]==='rock' ? rkFind_(p[1]) : p[0]==='project' ? gdProj_(p[1]) : gptListById_(p[1]); if(y) C.splice(1, 0, { key:cur, k:p[0], title:y.title }); }
  return '<label class="gdF"><span>'+esc(gd_('where'))+'</span><select '+id+'>'+C.map(opt).join('')+'</select></label>'; }
function gdPick_(key, L, chosen, pick, rm){ return '<div class="gdF"><span>'+esc(gd_('who'))+'</span>'+ppickHtml_({ key:key, people:ppickPeopleFor_(L), chosen:chosen, multi:true, placeholder:gd_('whoPh'), onPick:pick, onRemove:rm })+(chosen.some(function(id){ return id!==S.me.id; }) ? '<p class="hint" style="margin:4px 0 0">'+esc(gd_('whoNote'))+'</p>' : '')+'</div>'; }
function gdOpt_(a, ic, b, s, attr, on){ return '<button class="gdOpt" data-gda="'+a+'" '+(attr||'')+'><span class="e" aria-hidden="true">'+ic+'</span><span><b>'+esc(b)+'</b>'+(s ? '<small>'+esc(s)+'</small>' : '')+'</span>'+(on ? '<span class="tick" aria-hidden="true">✓</span>' : '')+'</button>'; }
function gdQ_(){ var H=gdT_().sheet, r=gdParse_(H.text||''), key=H.to || r.to || 'in|', due=H.due!=null ? H.due : (r.due||H.due0||''); return { title:r.title, to:key, due:due, time:H.time!=null ? H.time : r.time, pri:H.pri||r.pri||4, who:(H.who!=null ? H.who : gdTeamCol_(key) && !r.who.length ? [S.me.id] : []).concat(r.who).filter(function(x, i, a){ return a.indexOf(x)===i; }) }; }
function gdGotHtml_(){ var r=gdParse_(gdT_().sheet.text||''), c=[]; if(r.due) c.push(gptWhen_({ due:r.due, time:r.time })); if(r.pri) c.push(gd_('p'+r.pri)); if(r.to){ var x=gdCols_().filter(function(y){ return y.key===r.to; })[0]; if(x) c.push('# '+x.title); } r.who.forEach(function(id){ c.push('@ '+firstName_(gptPerson_(id).name)); }); return c.length ? c.map(function(x){ return '<span>'+esc(x)+'</span>'; }).join('') : '<em>'+esc(gd_('qTry'))+'</em>'; }
function gdSheetHtml_(){
  var T=gdT_(), H=T.sheet, b='', lab=''; if(!H) return '';
  if(H.k==='quick'){ var q=gdQ_(), I=H.iss ? gdIssue_(H.iss) : null; lab=gd_('addT');
    b=(I ? '<h3>'+esc(gd_('iDo'))+'</h3><p class="gdLead">'+esc(gd_('iIs',{ t:I.title }))+'</p>' : '')+'<input type="text" id="gdQ" class="gdBig" maxlength="200" autocomplete="off" placeholder="'+esc(gd_('qPh'))+'" aria-label="'+esc(gd_('qPh'))+'" value="'+esc(H.text||'')+'"><div class="gdGot" id="gdGot">'+gdGotHtml_()+'</div>'+
      gdPick_('gdq', gdListOf_(q.to), q.who, function(id){ H.who=gdQ_().who.concat([id]); render(); }, function(id){ H.who=gdQ_().who.filter(function(x){ return x!==id; }); render(); })+
      gdPriDots_(q.pri, 'qpri')+'<div class="gdActs gdQd">'+[[gdDay_(0),'today'],[gdDay_(1),'tomorrow'],[gdDay_(7),'nextWk']].map(function(d){ return '<button class="gdPill'+(q.due===d[0]?' on':'')+'" data-gda="qday" data-gdv="'+d[0]+'" aria-pressed="'+(q.due===d[0])+'">'+esc(gd_(d[1]))+'</button>'; }).join('')+'<button class="gdPill'+(H.more?' on':'')+'" data-gda="qmore" aria-expanded="'+!!H.more+'">📅 '+esc(gd_('pickDay'))+'</button></div>'+
      '<div class="gdFs one">'+gdToSel_(q.to, 'id="gdQTo"')+'</div><div class="gdFs"'+(H.more?'':' hidden')+'><label class="gdF"><span>'+esc(gd_('day'))+'</span><input type="date" id="gdQDue" value="'+esc(q.due)+'"></label><label class="gdF"><span>'+esc(gd_('time'))+'</span><input type="time" id="gdQTime" value="'+esc(q.time||'')+'"></label></div>'+
      '<label class="gdStarL"><input type="checkbox" id="gdQStar"'+(H.star?' checked':'')+'> ⭐ '+esc(gd_('topAdd'))+'</label><button class="btn" id="gdQGo" data-gda="qgo"'+(H.busy?' disabled':'')+'>'+esc(gd_(H.busy ? 'saving' : 'save'))+'</button>'; }
  if(H.k==='task'){ var x=gdTask_(H.id); if(!x){ T.sheet=null; return ''; } var L=gptListById_(x.listId), it=pjTaskItem_(x), can=it.can, give=(L && L.canEdit) || x.by===S.me.id, hm=gdHome_(x), ref='task|'+x.id, dis=can ? '' : ' disabled'; lab=x.title;
    b='<div class="gdHd '+gdTaskHue_(x)+' p'+(x.pri||4)+'">'+gdCheck_(x)+'<input type="text" class="gdBig" data-gdf="title" maxlength="200" aria-label="'+esc(gd_('title'))+'" value="'+esc(x.title)+'"'+dis+'>'+gdStarHtml_(ref)+'</div>'+
      '<textarea data-gdf="notes" rows="2" maxlength="2000" placeholder="'+esc(gd_('notes'))+'" aria-label="'+esc(gd_('notes'))+'"'+dis+'>'+esc(x.notes||'')+'</textarea>'+(x.photo ? '<p>'+taskPhotoBtn_(x.id)+'</p>' : '')+learnBtnHtml_(x)+
      ((x.subs||[]).length ? '<div class="gdSubs">'+x.subs.map(function(s, i){ return '<div class="gdSub'+(s.done?' dn':'')+'"><button class="gdCk'+(s.done?' on':'')+'" data-gda="sub" data-gdi="'+i+'" role="checkbox" aria-checked="'+!!s.done+'" aria-label="'+esc(s.text)+'"'+dis+'></button><span>'+esc(s.text)+'</span>'+(can ? '<button class="gptX" data-gda="subrm" data-gdi="'+i+'" aria-label="'+esc(gd_('del'))+'">×</button>' : '')+'</div>'; }).join('')+'</div>' : '')+
      (can ? '<div class="gdSubAdd"><input type="text" id="gdSubIn" maxlength="200" placeholder="'+esc(gd_('addStep'))+'" aria-label="'+esc(gd_('addStep'))+'" value="'+esc(H.sub||'')+'"><button class="gdPill" data-gda="subadd">+</button></div>' : '')+
      (give ? gdPick_('gdt', L, x.assignees||[], function(id){ gdSave_({ id:x.id, assignees:(x.assignees||[]).concat([id]) }, function(){ showMsg(id===S.me.id ? gd_('added') : gd_('addedFor',{ name:firstName_(gptPerson_(id).name) })); }); }, function(id){ gdSave_({ id:x.id, assignees:(x.assignees||[]).filter(function(y){ return y!==id; }) }); }) : (x.assignees||[]).length ? '<div class="gdF"><span>'+esc(gd_('who'))+'</span><div class="gdLead">'+esc(x.assignees.map(function(id){ return gptPerson_(id).name; }).join(', '))+'</div></div>' : '')+
      (can ? gdPriDots_(x.pri, 'tpri')+'<div class="gdFs one">'+gdToSel_(hm ? hm.k+'|'+hm.id : gdInbox_(x) ? 'in|' : 'list|'+x.listId, 'data-gdf="to"')+'</div><div class="gdFs"><label class="gdF"><span>'+esc(gd_('day'))+'</span><input type="date" data-gdf="due" value="'+esc(x.due||'')+'"></label><label class="gdF"><span>'+esc(gd_('time'))+'</span><input type="time" data-gdf="time" value="'+esc(x.time||'')+'"'+(x.due?'':' disabled')+'></label></div>' : '')+
      gdOpt_('stuck', '⚠️', gd_('stuck'), gd_('stuckS'))+(give ? gdOpt_('del', '🗑', gd_('del'), '') : '')+'<button class="btn" data-gda="close">'+esc(gd_('close'))+'</button>'; }
  if(H.k==='prio'){ var pk=ppickSplit_(H.key), r=pk[0]==='rock' ? rkFind_(pk[1]) : null, y=pk[0]==='project' ? gdProj_(pk[1]) : null, cur=r ? 'rock' : y ? gdPri_(y) : ''; if(!r && !y){ T.sheet=null; return ''; } lab=gd_('prQ');
    b='<h3>'+esc(gd_('prQ'))+'</h3><p class="gdLead">'+esc((r||y).title)+'</p>'+[['rock','Rock'],['high','High'],['normal','Normal'],['later','Later']].map(function(v){ return gdOpt_('setpr', GD_PR_IC[v[0]], gd_('pr'+v[1]), gd_('pr'+v[1]+'S'), 'data-gdv="'+v[0]+'"', cur===v[0]); }).join(''); }
  if(H.k==='mv'){ var mp=gdProj_(ppickSplit_(H.key)[1]); if(!mp){ T.sheet=null; return ''; } lab=gd_('mvQ');
    var mk=pjKey_(mp), mine=!mp.owner || mp.owner===S.me.id, who=mine ? '' : firstName_(staffName_(mp.owner)), ts=pjTeams_().filter(function(o){ return o.key!==mk; }), own=pjOwn_(),
      near=ts.filter(function(o){ var q=o.key.split('|'); return ts.length<=6 || (q[0]===S.me.campus && own.indexOf(q[1]+'|'+q[2])>-1); }), rest=ts.filter(function(o){ return near.indexOf(o)<0; });
    b='<h3>'+esc(gd_('mvQ'))+'</h3><p class="gdLead">'+esc(mp.title)+'</p>'+(mp.dept===ME_ROCK || (!mine && !who) ? '' : gdOpt_('mvto', '👤', mine ? gd_('mvMe') : gd_('mvOwn',{ name:who }), mine ? gd_('mvMeS') : gd_('mvOwnS',{ name:who }), 'data-gdv="me"'))+
      near.map(function(o){ return gdOpt_('mvto', '👥', o.name, '', 'data-gdv="'+esc(o.key)+'"'); }).join('')+
      (rest.length ? '<label class="gdF"><span>'+esc(gd_('mvTeams'))+'</span><select id="gdMvSel"><option value="">'+esc(gd_('mvPick'))+'</option>'+rest.map(function(o){ return '<option value="'+esc(o.key)+'">'+esc(o.name)+'</option>'; }).join('')+'</select></label>' : ''); }
  if(H.k==='edit'){ var z=pjFind_.apply(null, ppickSplit_(H.key)); if(!z){ T.sheet=null; return ''; } lab=z.title; var EL=gdListOf_(H.key);
    b='<h3>'+esc(z.title)+'</h3>'+gdPick1_('gde', EL, z.owner, function(id){ H.owner=id; pjSave_(z, { owner:id }, function(){ T.sheet=null; }); })+'<label class="gdF"><span>'+esc(gd_('pNm'))+'</span><input type="text" id="gdEName" maxlength="120" value="'+esc(H.text!=null ? H.text : z.title)+'"></label>'+gdProjDots_(z.k==='rock' ? 'rock' : gdPri_(gdProj_(z.id)||{}), H.key, z.can)+'<button class="btn" data-gda="ego">'+esc(gd_('close'))+'</button>'; }
  if(H.k==='newp'){ var tm=[{ key:'me', name:gd_('me') }].concat(pjTeams_()), ct=H.team || gdDefTeam_(); lab=gd_('newP');
    b='<h3>'+esc(gd_('newP'))+'</h3><input type="text" id="gdPName" class="gdBig" maxlength="120" placeholder="'+esc(gd_('pName'))+'" aria-label="'+esc(gd_('pName'))+'" value="'+esc(H.text||'')+'"><label class="gdF"><span>'+esc(gd_('team'))+'</span><select id="gdPTeam">'+tm.map(function(o){ return '<option value="'+esc(o.key)+'"'+(o.key===ct?' selected':'')+'>'+esc(o.name)+'</option>'; }).join('')+'</select></label><button class="btn" data-gda="pgo">'+esc(gd_('newP'))+'</button>'; }
  if(H.k==='newi' || H.k==='solve'){ lab=gd_(H.k==='newi' ? 'iQ' : 'iWhat'); var si=H.k==='solve' && gdIssue_(H.id);
    b='<h3>'+esc(gd_(H.k==='newi' ? 'iQ' : 'iSolved'))+'</h3>'+(si ? '<p class="gdLead">'+esc(si.title)+'</p>' : '')+'<input type="text" id="gdIIn" class="gdBig" maxlength="200" placeholder="'+esc(gd_(H.k==='newi' ? 'iQ' : 'iWhat'))+'" aria-label="'+esc(lab)+'" value="'+esc(H.text||'')+'"><button class="btn" data-gda="'+(H.k==='newi' ? 'igo' : 'sgo')+'">'+esc(gd_(H.k==='newi' ? 'iAdd' : 'iSolved'))+'</button>'; }
  if(H.k==='swap'){ lab=gd_('full'); b='<h3>'+esc(gd_('full'))+'</h3><p class="gdLead">'+esc(gd_('fullQ'))+'</p>'+gdTop_().map(function(g, i){ return gdOpt_('swap', String(i+1), g.text, '', 'data-gdi="'+i+'"'); }).join(''); }
  if(H.k==='pick3'){ lab=gd_('top'); var used={}; gdTop_().forEach(function(g){ used[g.ref]=1; });
    var ro=gdRocks_('now').filter(function(q){ return q.status!=='done'; }).map(function(q){ return ['rock|'+q.id, '🪨', q.title, gd_('rock')]; }), po=gdProjs_().filter(function(q){ return q.status!=='done' && (q.owner===S.me.id || q.pri==='high'); }).map(function(q){ return ['project|'+q.id, '#', q.title, gd_('project')]; }),
      to=gdLive_().filter(function(q){ return !q.done && gdMine_(q); }).sort(function(a, c){ return (a.learn?1:0)-(c.learn?1:0) || (a.due||'9').localeCompare(c.due||'9') || (a.pri||4)-(c.pri||4); }).slice(0, 25).map(function(q){ return ['task|'+q.id, '○', q.title, [gptWhen_(q), (gdHomeName_(q)||{ title:gd_('inbox') }).title].filter(Boolean).join(' · ')]; });
    b='<h3>'+esc(gd_('top'))+'</h3><p class="gdLead">'+esc(gd_('topQ'))+'</p>'+ro.concat(po, to).filter(function(q){ return !used[q[0]]; }).map(function(q){ return gdOpt_('star', q[1], q[2], q[3], 'data-gdref="'+esc(q[0])+'"'); }).join(''); }
  return '<div class="scrim gdScrim" data-gda="close"></div><div class="gtSheet gdSheet" id="gdSheet" role="dialog" aria-label="'+esc(lab)+'">'+b+'</div>';
}
function gdPick1_(key, L, cur, pick){ return '<div class="gdF"><span>'+esc(gd_('who'))+'</span>'+ppickHtml_({ key:key, people:ppickPeopleFor_(L), chosen:cur ? [cur] : [], placeholder:gd_('whoPh'), onPick:pick, onRemove:function(){ pick(''); } })+'</div>'; }
function gdDefTeam_(){ var T=gdT_(), l=pjTeams_(); if(l.some(function(o){ return o.key===T.team; })) return T.team; var own=pjOwn_()[0]; return own ? S.me.campus+'|'+own : 'me'; }

/* "Call the printer tomorrow 3pm p1 #booklet @dara" → what it says. Weekday names in full, or mon–fri; Khmer today and tomorrow. */
function gdParse_(s){
  var r={ title:String(s||''), due:'', time:'', pri:0, to:'', who:[] }, m, cut=function(x){ r.title=r.title.replace(x, ' '); }, D=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  if((m=/(^|\s)(today|tomorrow|tmr)(?=\s|$)/i.exec(r.title))){ r.due=gdDay_(/today/i.test(m[2]) ? 0 : 1); cut(m[0]); }
  else if((m=/ថ្ងៃស្អែក|ស្អែក/.exec(r.title))){ r.due=gdDay_(1); cut(m[0]); } else if((m=/ថ្ងៃនេះ/.exec(r.title))){ r.due=gdDay_(0); cut(m[0]); }
  else if((m=/(^|\s)(?:(?:on|next)\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|mon|tue|wed|thu|fri)(?=\s|$)/i.exec(r.title))){ var w=D.map(function(d){ return d.slice(0, 3); }).indexOf(m[2].slice(0, 3).toLowerCase()), now=new Date(todayStr()+'T12:00:00').getDay(); r.due=gdDay_(((w-now+7)%7)||7); cut(m[0]); }
  if((m=/(^|\s)(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)(?=\s|$)/i.exec(r.title)) && +m[2]>=1 && +m[2]<=12 && +(m[3]||0)<60){ var hh=(+m[2]%12)+(/pm/i.test(m[4]) ? 12 : 0); r.time=('0'+hh).slice(-2)+':'+(m[3]||'00'); if(!r.due) r.due=gdDay_(0); cut(m[0]); }
  if((m=/(^|\s)[pP!]([1-4])(?=\s|$)/.exec(r.title))){ r.pri=+m[2]; cut(m[0]); }
  if((m=/(^|\s)#(\S+)/.exec(r.title))){ var k=m[2].toLowerCase(), c=S.gpt && pjT_().d ? gdCols_().filter(function(x){ return x.key!=='in|' && x.title.toLowerCase().indexOf(k)>-1; })[0] : null; if(c){ r.to=c.key; cut(m[0]); } }
  var re=/(^|\s)@(\S+)/g, hits=[]; while((m=re.exec(r.title))){ hits.push(m); if(re.lastIndex===m.index) re.lastIndex++; }
  hits.forEach(function(h){ var n=h[2].toLowerCase(), all=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus; }), p=all.filter(function(q){ return firstName_(q.name).toLowerCase()===n; }), g=p.length===1 ? p : p.length ? [] : all.filter(function(q){ return String(q.name).toLowerCase().replace(/\s+/g,'').indexOf(n)===0; }); if(g.length===1){ r.who.push(g[0].id); cut(h[0]); } });
  r.title=r.title.replace(/\s+/g, ' ').trim(); return r;
}

/* ---------- saving ---------- */
/* one after another, and only the last answer is taken: an earlier one doesn't know the taps after it, and would put them back for a moment */
var _gdQ=[], _gdQOn=false;
function gdSave_(x, after, undo){ _gdQ.push([x, after, undo]); if(!_gdQOn) gdSaveNext_(); }
function gdSaveNext_(){
  var q=_gdQ.shift(); if(!q){ _gdQOn=false; return; } _gdQOn=true;
  var end=function(d, msg){ if(d && d.ok){ if(!_gdQ.length) gptTake_(d); if(q[1]) q[1](d); } else { if(q[2]) q[2](); showMsg(msg); } if(!_gdQ.length) gdAgain_(); gdSaveNext_(); };
  if(!S.auth || !S.auth.user){ _gdQ=[]; _gdQOn=false; return; }
  run('saveGpTask',[S.auth.user, S.auth.pin, q[0]],function(d){ end(d, gd_('notSaved')); }, function(){ end(null, t('No connection — try again when you are online.')); });
}
function gdTick_(id){ var x=gdTask_(id); if(!x) return; var was=x.done, st=x.stage; gpTap(); x.done=!was; x.doneAt=x.done ? new Date().toISOString() : ''; if(x.done) x.stage='';
  if(x.done && gdTopHas_('task|'+id) && typeof gpConfetti==='function') gpConfetti();
  render(); gdSave_({ id:id, done:x.done }, null, function(){ x.done=was; x.stage=st; });
  if(x.done && !gdT_().sheet && !gpAskNative_()) gpUndo_(gd_('ticked',{ t:x.title.length>32 ? x.title.slice(0, 31)+'…' : x.title }), function(){}, function(){ var y=gdTask_(id); if(y && y.done) gdTick_(id); }); }
function gdLineGo_(){   // the box on a project's page
  var i=document.getElementById('gdAddIn'), T=gdT_(), key=i && i.getAttribute('data-gdkey'), v=i && i.value.trim(); if(!v) { if(i) i.focus(); return; }
  var r=gdParse_(v), to=r.to || key, p=ppickSplit_(to), L=gdListOf_(to), who=(gdTeamCol_(to) && !r.who.length ? [S.me.id] : []).concat(r.who); if(!r.title){ showMsg(gd_('need')); return; }
  var x={ title:r.title, due:r.due, time:r.due ? r.time||'' : '', pri:r.pri||4, assignees:who, rid:pjRid_() }; if(p[0]==='project') x.projId=p[1]; else if(p[0]==='rock') x.rockId=p[1]; else x.listId=(L || gptMain_() || {}).id;
  i.value=''; (T.line=T.line||{})[key]=''; i.focus(); gpTap();
  gdSave_(x, function(){ var o=who.filter(function(id){ return id!==S.me.id; })[0]; if(o || to!==key) showMsg(o ? gd_('addedFor',{ name:firstName_(gptPerson_(o).name) }) : gd_('added')); }, function(){ T.line[key]=v; var j=document.getElementById('gdAddIn'); if(j && !j.value) j.value=v; }); }
function gdPut_(id, key){   // a task into another column
  var x=gdTask_(id), p=ppickSplit_(key); if(!x) return; var y={ id:id, projId:'', rockId:'' }, L=gdListOf_(key), was={ projId:x.projId, rockId:x.rockId, listId:x.listId };
  if(p[0]==='project') y={ id:id, projId:p[1] }; else if(p[0]==='rock') y={ id:id, projId:'', rockId:p[1] };
  if(p[0]!=='in' && L && L.canEdit && L.id!==x.listId) y.listId=L.id;
  if(p[0]==='in' && !gdInbox_(x) && !(x.assignees||[]).length) y.assignees=[S.me.id];
  if(p[0]!=='in' && gdTeamCol_(key) && !(x.assignees||[]).length && gdMine_(x)) y.assignees=[S.me.id];   // mine stays mine when it moves into a team's project
  x.projId=y.projId||''; x.rockId=y.rockId||''; render();
  var c=gdCols_().filter(function(q){ return q.key===key; })[0];
  gdSave_(y, function(){ if(c) showMsg(gd_('moved',{ name:c.title })); }, function(){ x.projId=was.projId; x.rockId=was.rockId; });
}
function gdGoals_(items, msg){ if(S.busy) return; S.busy=true; var T=gdT_(); if(T.sheet && ['swap','pick3'].indexOf(T.sheet.k)>-1) T.sheet=null;
  gpSaveGoals_(thisWeek(), items.map(function(i){ return { text:i.text, pct:goalItemPct(i), metricKey:i.metricKey||'', ref:i.ref||'' }; }), function(ok){ S.busy=false; if(ok && msg) showMsg(msg); render(); }); }
function gdRefName_(ref){ var p=ppickSplit_(ref), y=p[0]==='task' ? gdTask_(p[1]) : p[0]==='rock' ? rkFind_(p[1]) : gdProj_(p[1]); return y ? y.title : ''; }
function gdStar_(ref){ var l=gdTop_(), n=gdRefName_(ref); gpTap();
  if(gdTopHas_(ref)) return gdGoals_(l.filter(function(i){ return i.ref!==ref; }), gd_('topOut'));
  if(!n) return; if(l.length>=3){ gdT_().sheet={ k:'swap', ref:ref }; render(); return; }
  gdGoals_(l.concat([{ text:n, pct:0, metricKey:'', ref:ref }]), gd_('topIn')); }
function gdQuickGo_(){
  var T=gdT_(), H=T.sheet; if(!H || H.busy) return; var q=gdQ_(), p=ppickSplit_(q.to); if(!q.title){ showMsg(gd_('need')); return; }
  var L=gdListOf_(q.to), x={ title:q.title, due:q.due, time:q.due ? q.time||'' : '', pri:q.pri, assignees:q.who, rid:H.rid||(H.rid=pjRid_()) };
  if(p[0]==='project') x.projId=p[1]; else if(p[0]==='rock') x.rockId=p[1]; else { if(!L) L=gptMain_(); if(!L){ showMsg(gd_('notSaved')); return; } x.listId=L.id; }
  if(H.iss && p[0]==='in'){ var I0=gdIssue_(H.iss), IL=I0 && gdListOf_iss_(I0); if(IL){ x.listId=IL.id; if(!x.assignees.length) x.assignees=[S.me.id]; } }
  H.busy=true; render(); var other=q.who.filter(function(id){ return id!==S.me.id; })[0];
  gdSave_(x, function(d){ var iss=H.iss; T.sheet=null; showMsg(iss ? gd_('iNow') : other ? gd_('addedFor',{ name:firstName_(gptPerson_(other).name) }) : gd_('added'));
      if(H.star && d.saved) setTimeout(function(){ if(!gdTopHas_('task|'+d.saved)) gdStar_('task|'+d.saved); }, 0);
      if(iss) pjCall_('saveIssue', { id:iss, status:'solved', decision:gd_('iTaskOf',{ t:q.title }) }); },   // the task is made first: a failure half way leaves the issue open, never lost
    function(){ H.busy=false; });
}
function gdListOf_iss_(i){ if(i.dept===ME_ROCK) return gptMain_(); return ((S.gpt||{}).lists||[]).filter(function(L){ return L.canEdit && L.campus===i.campus && L.dept===i.dept && (i.ministry && i.level!=='dept' ? L.scope==='ministry' && L.ministry===i.ministry : L.scope==='dept'); })[0] || gptMain_(); }
function gdMoveP_(to){   // a project to another team, or to its owner alone
  var T=gdT_(), y=T.sheet && gdProj_(ppickSplit_(T.sheet.key)[1]), k=String(to||'').split('|'); if(!y || !to) return;
  var other=to==='me' && y.owner && y.owner!==S.me.id;
  if(other && !gpAsk_(gd_('mvAsk',{ t:y.title, name:firstName_(staffName_(y.owner)) }))) return;
  pjCall_('saveProject', Object.assign({ id:y.id }, to==='me' ? { dept:ME_ROCK } : { campus:k[0], dept:k[1], ministry:k[2]||'' }), function(){ T.sheet=null; if(!gdProj_(y.id)) T.at=''; showMsg(gd_('mvDone')); if(typeof gptLoad_==='function') gptLoad_(); });
}
function gdSetPri_(v, key){   // from the sheet, or straight from the project's page (key)
  var T=gdT_(), H=T.sheet && T.sheet.k==='prio' ? T.sheet : { key:key||'' }, E=T.sheet && T.sheet.k==='edit' ? T.sheet : null, stay=function(k){ T.sheet=E ? { k:'edit', key:k, text:E.text } : null; }, p=ppickSplit_(H.key), Q=rkQ_('now');
  if(p[0]==='project'){ var y=gdProj_(p[1]); if(!y) return;
    if(v!=='rock') return pjCall_('saveProject', { id:y.id, pri:v }, function(){ stay(H.key); });
    var n=y.dept===ME_ROCK ? 0 : rocksAll_().filter(function(r){ return r.year===Q.year && r.q===Q.q && r.status!=='done' && rkKey_(r.campus, r.dept, r.ministry)===rkKey_(y.campus, y.dept, y.ministry); }).length;
    if(n>=GD_ROCKS){ showMsg(gd_('max',{ n:n })); return; }
    return pjCall_('projConvert', { kind:'project', id:y.id, to:'rock', year:Q.year, q:Q.q }, function(d){ gdBecame_(H.key, d); if(d.made) stay('rock|'+d.made.id); showMsg(gd_('nowRock')); }); }
  var r=rkFind_(p[1]); if(!r || v==='rock'){ if(!E) T.sheet=null; render(); return; } if(r.learn){ showMsg(gd_('learnR')); return; }
  if((!T.sheet || E) && !gpAsk_(gd_('unRock'))) return;
  pjCall_('projConvert', { kind:'rock', id:r.id, to:'project' }, function(d){ gdBecame_(H.key, d); if(d.made) stay('project|'+d.made.id); showMsg(gd_('notRock')); if(v!=='normal' && d.made) setTimeout(function(){ pjCall_('saveProject', { id:d.made.id, pri:v }); }, 0); });
}
function gdBecame_(key, d){   // a project is a rock now, or the other way: its page, its tasks and my top 3 follow
  var T=gdT_(), k=d.made ? d.made.kind+'|'+d.made.id : ''; T.sheet=null; if(T.at===key) T.at=k;
  ((S.gpt||{}).tasks||[]).forEach(function(x){ var p=ppickSplit_(key), q=ppickSplit_(k); if((p[0]==='project' ? x.projId : x.rockId)===p[1]){ x.projId=q[0]==='project' ? q[1] : ''; x.rockId=q[0]==='rock' ? q[1] : ''; } });
  if(k && gdTopHas_(key)) setTimeout(function(){ gdGoals_(gdTop_().map(function(i){ return i.ref===key ? Object.assign({}, i, { ref:k }) : i; })); }, 0);
}
function gdNewProj_(){ var T=gdT_(), H=T.sheet, n=String(H.text||'').trim(), k=H.team||gdDefTeam_(), p=k==='me' ? [S.me.campus, ME_ROCK, ''] : k.split('|'); if(!n){ showMsg(gd_('need')); return; }
  pjCall_('saveProject', { title:n, campus:p[0], dept:p[1], ministry:p[2]||'', owner:S.me.id, rid:H.rid||(H.rid=pjRid_()) }, function(d){ var id=d.saved && (d.saved.id||d.saved); T.v='projects'; T.at='project|'+id; T.team=T.team==='mine' || T.team===k ? T.team : 'mine'; T.sheet={ k:'prio', key:T.at }; }); }

/* ---------- the leadership meeting: an issue on the table becomes a project or a rock ---------- */
function gdMeetBtnsHtml_(c){ return gdBeta_() && c ? '<div class="btnRow" style="margin-top:8px" id="gdMeetMk"><button class="btn ghost small" data-gda="mk" data-gdv="project" data-gdid="'+esc(c.id)+'">'+esc(gd_('mkProj'))+'</button><button class="btn ghost small" data-gda="mk" data-gdv="rock" data-gdid="'+esc(c.id)+'">'+esc(gd_('mkRock'))+'</button></div>' : ''; }
function gdMeetMake_(to, cid){ var c=((S.lead||{}).cards||[]).filter(function(x){ return x.id===cid; })[0], T=lmT_(), Q=rkQ_('now'); if(!c) return;
  var x={ title:c.title, note:c.notes||'', campus:S.me.campus, dept:BL_DEPT, ministry:'', owner:c.owner||'', rid:'mk'+cid.replace(/[^a-z0-9]/gi,'').slice(0, 30) }; if(to==='rock'){ x.year=Q.year; x.q=Q.q; }
  pjCall_(to==='rock' ? 'saveRock' : 'saveProject', x, function(){ var dec=(T.d['decision:'+cid]||'').trim(); setTimeout(function(){ lmCall_('leadMeetSolve',[{ cardId:cid, issue:T.d['identify:'+cid]||'', decision:gd_(to==='rock' ? 'mkRockD' : 'mkProjD')+(dec ? '. '+dec : '') }], function(){ delete T.d['decision:'+cid]; showMsg(gd_(to==='rock' ? 'mkRockD' : 'mkProjD')); window.scrollTo(0,0); }); }, 0); }); }

/* ---------- binding: once, on the document ---------- */
function gdJumpMark_(){ var c=document.getElementById('gdCols'), j=document.getElementById('gdJump'); if(!c || !j) return; gdT_().x=c.scrollLeft; var i=0, best=1e9;
  [].forEach.call(c.children, function(e, n){ var d=Math.abs(e.offsetLeft-c.offsetLeft-c.scrollLeft-4); if(d<best && n<j.children.length){ best=d; i=n; } });
  if([].some.call(j.children, function(e, n){ return e.classList.contains('on') && n===i; })) return; [].forEach.call(j.children, function(e, n){ e.classList.toggle('on', n===i); }); var b=j.children[i]; if(b) j.scrollLeft=b.offsetLeft-j.offsetLeft-60; }
function bindGd_(){ var c=document.getElementById('gdCols'); if(c){ c.onscroll=gdJumpMark_; if(gdT_().x && !c.scrollLeft){ c.style.scrollSnapType='none'; c.scrollLeft=gdT_().x; c.style.scrollSnapType=''; } gdJumpMark_(); } }
function gdFocus_(id){ setTimeout(function(){ var i=document.getElementById(id); if(i){ i.focus(); try { i.setSelectionRange(999, 999); } catch(e){} } }, 40); }
function gdOpenSheet_(H, id){ gdT_().sheet=H; render(); if(id) gdFocus_(id); }
var _gdBound=false, _gdDragEnd=0;
function gdBind_(){ if(_gdBound) return; _gdBound=true;
  document.addEventListener('click', function(e){
    var el=e.target.closest && e.target.closest('[data-gda]'); if(!el || el.disabled) return; e.preventDefault(); e.stopPropagation(); if(Date.now()-_gdDragEnd<350) return;
    var a=el.getAttribute('data-gda'), id=el.getAttribute('data-gdid')||'', key=el.getAttribute('data-gdkey')||'', v=el.getAttribute('data-gdv')||'', i=Number(el.getAttribute('data-gdi')), T=gdT_(), H=T.sheet, x;
    if(a==='none') return;
    if(a==='tick') return gdTick_(id); if(a==='star') return gdStar_(el.getAttribute('data-gdref'));
    gpTap();
    if(a==='try'){ gdSet_(true); T.v='today'; T.at=''; render(); window.scrollTo(0,0); return; }
    if(a==='home'){ T.sheet=null; if(S.gptHw && typeof hwCloseApp_==='function' && typeof hwOn_==='function' && hwOn_()){ S.gptHw=false; hwCloseApp_('tasks', function(){ S.view='week'; }); return; } S.view='week'; render(); window.scrollTo(0,0); return; }
    if(a==='tab') return gdGo_(v); if(a==='go') return gdGo_('projects', key); if(a==='back') return gdGo_('projects');
    if(a==='open') return gdOpenSheet_({ k:'task', id:id }); if(a==='close'){ T.sheet=null; render(); return; }
    if(a==='look'){ T.look=v; lsSet('gp-gd-look', v); render(); return; } if(a==='theirs'){ T.th=!gdTheirs_().open; render(); return; } if(a==='fold'){ T.dn=T.dn===v ? '' : v; render(); return; }
    if(a==='day'){ T.day=i; render(); return; } if(a==='face'){ T.face=id; render(); return; }
    if(a==='jump'){ var c=document.getElementById('gdCols'), k=c && c.children[i]; if(k) c.scrollTo({ left:k.offsetLeft-c.offsetLeft-4, behavior:'smooth' }); return; }
    if(a==='quick') return gdOpenSheet_({ k:'quick', text:'', to:key && key.indexOf('given')!==0 ? key : '', due0:T.v==='today' ? todayStr() : T.v==='upcoming' ? gdDay_(T.day) : '' }, 'gdQ');
    if(a==='qpri'){ H.pri=i; render(); return; } if(a==='qday'){ H.due=gdQ_().due===v ? '' : v; render(); return; } if(a==='qmore'){ H.more=!H.more; render(); return; }
    if(a==='tpri'){ x=gdTask_(H.id); if(!x || (x.pri||4)===i) return; x.pri=i; render(); gdSave_({ id:x.id, pri:i }); return; }
    if(a==='linego') return gdLineGo_();
    if(a==='qgo') return gdQuickGo_(); if(a==='pick3') return gdOpenSheet_({ k:'pick3' });
    if(a==='swap'){ var l=gdTop_(), n=gdRefName_(H.ref); l[i]={ text:n, pct:0, metricKey:'', ref:H.ref }; return gdGoals_(l, gd_('swapped')); }
    if(a==='t3tick'){ var g=gdTop_(); if(!g[i]) return; var was=goalItemPct(g[i]); g[i]=Object.assign({}, g[i], { pct:was>=100 ? 0 : 100, done:was<100 }); if(was<100 && typeof gpConfetti==='function') gpConfetti(); return gdGoals_(g); }
    if(a==='resched'){ var late=gdLive_().filter(function(y){ return !y.done && !y.learn && y.due && y.due<todayStr() && gdMine_(y); }), next=function(){ var y=late.shift(); if(y) gdSave_({ id:y.id, due:todayStr() }, next); }; next(); return; }
    if(a==='req'){ run('respondGpTask',[S.auth.user, S.auth.pin, id, !!v],function(d){ if(d && d.ok) gptTake_(d); else showMsg(gd_('notSaved')); render(); }); return; }
    if(a==='sub' || a==='subrm' || a==='subadd'){ x=gdTask_(H.id); var s=(x.subs||[]).slice(); if(a==='sub') s[i]=Object.assign({}, s[i], { done:!s[i].done }); else if(a==='subrm') s.splice(i, 1); else { var tx=String(H.sub||'').trim(); if(!tx) return; s.push({ text:tx, done:false }); H.sub=''; } x.subs=s; render(); if(a==='subadd') gdFocus_('gdSubIn'); gdSave_({ id:x.id, subs:s }); return; }
    if(a==='stuck'){ x=gdTask_(H.id); var hm=gdHome_(x), o=hm && (hm.k==='rock' ? rkFind_(hm.id) : gdProj_(hm.id)), pl=o && o.dept!==ME_ROCK ? { campus:o.campus, dept:o.dept, ministry:o.ministry||'' } : {}; T.sheet=null;
      pjCall_('saveIssue', Object.assign({ title:gd_('stuckOn',{ t:x.title }), rid:pjRid_() }, pl), function(){ showMsg(gd_('iAdded')); x.stage='stuck'; gdSave_({ id:x.id, stage:'stuck' }); }); return; }
    if(a==='del'){ if(!gpAsk_(gd_('delQ'))) return; x=H && gdTask_(H.id); if(!x) return; T.sheet=null; run('deleteGpTask',[S.auth.user, S.auth.pin, x.id],function(d){ if(d && d.ok) gptTake_(d); else showMsg(gd_('notSaved')); render(); }); render(); return; }
    if(a==='delp'){ var dk=ppickSplit_(key), dy=pjFind_(dk[0], dk[1]); if(!dy || !gpAsk_(gd_('delPQ',{ t:dy.title }))) return;   // its tasks stay in their lists, on their own
      return pjCall_(dk[0]==='rock' ? 'deleteRock' : 'deleteProject', dk[1], function(){ T.at=''; T.sheet=null; ((S.gpt||{}).tasks||[]).forEach(function(y){ if(dk[0]==='rock' ? y.rockId===dk[1] : y.projId===dk[1]){ y.projId=''; y.rockId=''; } });
        showMsg(gd_('delGone')); if(gdTopHas_(key)) setTimeout(function(){ gdGoals_(gdTop_().filter(function(g){ return g.ref!==key; })); }, 0); }); }
    if(a==='krs'){ if(T.krB) return; T.krB=true; run('rockNoteTasks',[S.auth.user, S.auth.pin, id],function(d){ T.krB=false; if(d && d.ok){ gptTake_(d); showMsg(gd_('krMade')); } else showMsg(gd_('notSaved')); render(); }, function(){ T.krB=false; showMsg(gd_('notSaved')); }); return; }
    if(a==='mv') return gdOpenSheet_({ k:'mv', key:key }); if(a==='mvto') return gdMoveP_(v);
    if(a==='prio') return gdOpenSheet_({ k:'prio', key:key }); if(a==='setpr') return gdSetPri_(v, key); if(a==='edit') return gdOpenSheet_({ k:'edit', key:key });
    if(a==='ego'){ var z=pjFind_.apply(null, ppickSplit_(H.key)), nt=String(H.text==null ? '' : H.text).trim(); if(z && nt && nt!==z.title) return pjSave_(z, { title:nt }, function(){ T.sheet=null; }); T.sheet=null; render(); return; }
    if(a==='finish' || a==='reopen'){ var pid=ppickSplit_(T.at)[1]; return pjCall_('saveProject', { id:pid, status:a==='finish' ? 'done' : 'todo' }, function(){ if(a==='finish'){ if(typeof gpConfetti==='function') gpConfetti(); showMsg(gd_('finished')); T.at=''; } }); }
    if(a==='newp') return gdOpenSheet_({ k:'newp', text:'' }, 'gdPName'); if(a==='pgo') return gdNewProj_();
    if(a==='newi') return gdOpenSheet_({ k:'newi', text:'' }, 'gdIIn');
    if(a==='igo'){ var it=String(H.text||'').trim(); if(!it){ showMsg(gd_('need')); return; } return pjCall_('saveIssue', { title:it, rid:H.rid||(H.rid=pjRid_()) }, function(){ T.sheet=null; showMsg(gd_('iAdded')); }); }
    if(a==='isolve') return gdOpenSheet_({ k:'solve', id:id, text:'' }, 'gdIIn'); if(a==='sgo') return pjCall_('saveIssue', { id:H.id, status:'solved', decision:String(H.text||'').trim() }, function(){ T.sheet=null; showMsg(gd_('iDone')); });
    if(a==='itask') return gdOpenSheet_({ k:'quick', iss:id, text:'', to:'', who:[S.me.id], due:gdDay_(7) }, 'gdQ');
    if(a==='iproj') return pjCall_('projConvert', { kind:'issue', id:id, to:'project' }, function(d){ T.v='projects'; T.at='project|'+d.made.id; T.sheet={ k:'prio', key:T.at }; showMsg(gd_('iNowP')); });
    if(a==='iup') return pjCall_('issueMove', id, function(){ showMsg(gd_('iSent')); }, v);
    if(a==='meet'){ if(gdMeets_()==='lead') msOpenMeet_(); else dmOpen_(''); return; }
    if(a==='mk') return gdMeetMake_(v, id);
  }, true);
  document.addEventListener('input', function(e){ var H=gdT_().sheet; if(e.target.id==='gdAddIn'){ var LT=gdT_(); (LT.line=LT.line||{})[e.target.getAttribute('data-gdkey')]=e.target.value; return; } if(!H) return; var i=e.target.id;
    if(i==='gdQ'){ H.text=e.target.value; var g=document.getElementById('gdGot'); if(g) g.innerHTML=gdGotHtml_(); var q=gdQ_(), s=document.getElementById('gdQTo'); if(s) s.value=q.to; document.querySelectorAll('.gdDot[data-gda="qpri"]').forEach(function(b){ var on=Number(b.getAttribute('data-gdi'))===q.pri; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); document.querySelectorAll('[data-gda="qday"]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-gdv')===q.due); }); s=document.getElementById('gdQDue'); if(s) s.value=q.due; s=document.getElementById('gdQTime'); if(s) s.value=q.time||''; }
    if(i==='gdPName' || i==='gdIIn' || i==='gdEName') H.text=e.target.value; if(i==='gdSubIn') H.sub=e.target.value; });
  document.addEventListener('keydown', function(e){ var H=gdT_().sheet; if(e.target.id==='gdAddIn' && e.key==='Enter' && !e.isComposing){ e.preventDefault(); gdLineGo_(); return; } if(!H || !gdBeta_()) return;
    if(e.key==='Escape' && !e.target.closest('.ppick')){ gdT_().sheet=null; render(); return; } if(e.key!=='Enter') return;
    var w={ gdQ:'qgo', gdPName:'pgo', gdSubIn:'subadd', gdEName:'ego', gdIIn:H.k==='newi' ? 'igo' : 'sgo' }[e.target.id]; if(w){ e.preventDefault(); var b=document.querySelector('#gdSheet [data-gda="'+w+'"]'); if(b) b.click(); } });
  document.addEventListener('change', function(e){ var T=gdT_(), H=T.sheet, i=e.target.id, v=e.target.value, f=e.target.getAttribute && e.target.getAttribute('data-gdf');
    if(i==='gdTeam'){ T.team=v; T.x=0; render(); return; } if(i==='gdMvSel') return gdMoveP_(v); if(!H) return;
    if(i==='gdQTo'){ H.to=v; render(); } if(i==='gdQDue') H.due=v; if(i==='gdQTime'){ H.time=v; if(v && !gdQ_().due) H.due=todayStr(); } if(i==='gdQStar') H.star=e.target.checked; if(i==='gdPTeam') H.team=v;
    if(f && H.k==='task'){ var x=gdTask_(H.id), y={ id:H.id }; if(!x) return; if(f==='to') return gdPut_(H.id, v); y[f]=v; if(f==='title' && !v.trim()) return; x[f]=y[f]; if(f==='title') x.km=''; if(f==='due' && !v) x.time=''; if(f!=='title' && f!=='notes') render(); gdSave_(y); } });
  gdDrag_();
}
/* hold a task (or drag it with a mouse) into another column of the board */
function gdDrag_(){
  var st=null, tm=null, ed=null, end=function(drop){ clearTimeout(tm); clearInterval(ed); ed=null; if(!st) return; var s=st; st=null; if(!s.on) return; _gdDragEnd=Date.now(); s.g.remove(); s.row.classList.remove('gdHeld'); document.body.classList.remove('gtDragOn'); var c=document.getElementById('gdCols'); if(c) c.style.scrollSnapType='';
    document.querySelectorAll('.gdCol.drop').forEach(function(x){ x.classList.remove('drop'); }); if(drop && s.to && s.to!==s.from) gdPut_(s.id, s.to); };
  var begin=function(){ if(!st) return; st.on=true; var r=st.row.getBoundingClientRect(), g=st.row.cloneNode(true); g.className+=' gdGhost'; g.style.width=r.width+'px'; g.style.left=r.left+'px'; g.style.top=r.top+'px'; document.body.appendChild(g); st.g=g; st.dx=st.x-r.left; st.dy=st.y-r.top; st.row.classList.add('gdHeld'); document.body.classList.add('gtDragOn'); gpTap(); var c=document.getElementById('gdCols'); if(c) c.style.scrollSnapType='none';
    ed=setInterval(function(){ if(!st || !c) return; var b=c.getBoundingClientRect(); if(st.x>b.right-48) c.scrollLeft+=9; else if(st.x<b.left+48) c.scrollLeft-=9; }, 16); };
  document.addEventListener('pointerdown', function(e){ var row=e.target.closest && e.target.closest('.gdCol [data-gdrow]'); if(!row || e.button || e.target.closest('.gdCk,.gdStar')) return; var x=gdTask_(row.getAttribute('data-gdrow')); if(!x || !pjTaskItem_(x).can) return;
    st={ on:false, row:row, id:x.id, x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, from:row.closest('.gdCol').getAttribute('data-gdcol'), to:'', touch:e.pointerType!=='mouse' }; if(st.touch) tm=setTimeout(begin, 380); });
  document.addEventListener('pointermove', function(e){ if(!st) return; st.x=e.clientX; st.y=e.clientY; if(!st.on){ if(Math.abs(st.x-st.x0)+Math.abs(st.y-st.y0)<8) return; if(st.touch){ end(false); return; } begin(); }
    st.g.style.left=(st.x-st.dx)+'px'; st.g.style.top=(st.y-st.dy)+'px'; var u=document.elementFromPoint(st.x, st.y), c=u && u.closest('.gdCol[data-gdcol]'); document.querySelectorAll('.gdCol.drop').forEach(function(x){ if(x!==c) x.classList.remove('drop'); }); st.to=c ? c.getAttribute('data-gdcol') : ''; if(c && st.to!==st.from) c.classList.add('drop'); });
  document.addEventListener('pointerup', function(){ end(true); }); document.addEventListener('pointercancel', function(){ end(false); });
  document.addEventListener('touchmove', function(e){ if(st && st.on && e.cancelable) e.preventDefault(); }, { passive:false });
  document.addEventListener('contextmenu', function(e){ if(st && st.touch) e.preventDefault(); });
}
gdBind_();
