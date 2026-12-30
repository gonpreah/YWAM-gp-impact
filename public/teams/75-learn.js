/* ==================== Learning the app: the first rock, walked through — part of beta 'somd' ====================
   Dec 2026, Uriah: "make the project that everyone starts out with be getting onboarded into the app … tasks that actually walk
   them through the process"; "they can tick them manually to mimic what it's like when they're running a project"; "make it a rock,
   one of their weekly goals, and include some issues for them to think through … related to the ministry they're involved in."
   The server makes it all once (api.js somdLearn): the rock, 32 tasks over four weeks, this week's goal, three issues of their own.
   This file asks for it (learnMake_, the first time the app is open with a plan and no rock) and shows the way: **Show me** beside a
   task goes where it is done, puts a ring on the thing to press and says what to do in a small box (`#learnGuide`). Nothing is
   covered, so everything under it still works. When it is done they press the box's button, which takes them back to the rock with
   the ring on that task's tick — they tick it, never the app.
   A step: {go, view, say, at: [[selector, what to do], …]} — the first selector on screen wins, so the deepest comes first.
   tests/test-somd-ui.mjs walks every step and fails when a ring finds nothing to sit on. Words {en, km}; the Khmer is a draft. */
var LG2_TX={
  show:{en:'Show me',km:'បង្ហាញខ្ញុំ'}, done:{en:'I did it: tick it off',km:'រួចហើយ៖ ទៅគូសវា'}, stop:{en:'Close the guide',km:'បិទការណែនាំ'}, take:{en:'Take me there',km:'នាំខ្ញុំទៅ'}, away:{en:'This one is done on another page.',km:'មួយនេះធ្វើនៅទំព័រផ្សេង។'},
  tick:{en:'Now tick it yourself, right here.',km:'ឥឡូវគូសវាដោយខ្លួនឯង នៅទីនេះ។'}, ticked:{en:'{n} of {m} done. Next: {t}',km:'រួច {n} ក្នុង {m}។ បន្ទាប់៖ {t}'}, later:{en:'Later',km:'ពេលក្រោយ'}, all:{en:'All done! Your first rock is finished. 🎉',km:'រួចរាល់ទាំងអស់! ថ្មធំដំបូងរបស់អ្នកបានបញ្ចប់។ 🎉'},
  open:{en:'Open my rock',km:'បើកថ្មធំរបស់ខ្ញុំ'}, issues:{en:'My three issues',km:'បញ្ហាទាំងបីរបស់ខ្ញុំ'}, readyPre:{en:'Your first rock is ready: “Learn the YWAM GP app”. {n} steps you have already done are ticked.',km:'ថ្មធំដំបូងរបស់អ្នករួចរាល់៖ «រៀនប្រើកម្មវិធី YWAM GP»។ ជំហាន {n} ដែលអ្នកបានធ្វើរួចហើយ ត្រូវបានគូស។'}, making:{en:'Getting your first rock ready…',km:'កំពុងរៀបចំថ្មធំដំបូងរបស់អ្នក…'}, ready:{en:'🪨 Your first rock is ready: Learn the YWAM GP app',km:'🪨 ថ្មធំដំបូងរបស់អ្នករួចរាល់៖ រៀនប្រើកម្មវិធី YWAM GP'},
  gCard:{en:'Tap your rock to open it',km:'ចុចថ្មធំរបស់អ្នកដើម្បីបើក'}, gBar:{en:'This is your rock. The bar fills as you tick its tasks, below.',km:'នេះជាថ្មធំរបស់អ្នក។ របារពេញឡើងពេលអ្នកគូសកិច្ចការខាងក្រោម។'}, gTop:{en:'Tap an empty place in your top 3',km:'ចុចកន្លែងទំនេរក្នុងអាទិភាព ៣'}, gPick:{en:'Pick what would make this a good week',km:'ជ្រើសអ្វីដែលធ្វើឲ្យសប្តាហ៍នេះល្អ'}, gFull:{en:'Your top 3 is full. Well done.',km:'អាទិភាព ៣ ពេញហើយ។ ល្អណាស់។'},
  gTask:{en:'Write it with its day, like “Call the bank tomorrow”, then Add task',km:'សរសេរវាជាមួយថ្ងៃ ដូចជា «ទូរស័ព្ទទៅធនាគារ ថ្ងៃស្អែក» រួចបន្ថែមកិច្ចការ'}, gThink:{en:'Read it and think. Then tap what it becomes: a task, a project, for your team, or solved.',km:'អាន ហើយគិត។ បន្ទាប់មកចុចអ្វីដែលវាក្លាយជា៖ កិច្ចការ គម្រោង សម្រាប់ក្រុម ឬដោះស្រាយរួច។'}, gThinkNo:{en:'Your three issues are settled. Well done.',km:'បញ្ហាទាំងបីរបស់អ្នកដោះស្រាយរួចហើយ។ ល្អណាស់។'}, gIss:{en:'Tap Add an issue',km:'ចុច បន្ថែមបញ្ហា'}, gNewP:{en:'Tap New project',km:'ចុច គម្រោងថ្មី'}, gName:{en:'Name it, say whose it is, then New project',km:'ដាក់ឈ្មោះ ប្រាប់ថារបស់អ្នកណា រួចចុច គម្រោងថ្មី'}, gPri:{en:'Say how important it is',km:'ប្រាប់ថាវាសំខាន់ប៉ុណ្ណា'}, gThree:{en:'Type its tasks here, one after another: at least three. Tap one to choose who does it.',km:'វាយកិច្ចការនៅទីនេះ មួយៗបន្តគ្នា៖ យ៉ាងតិចបី។ ចុចមួយដើម្បីជ្រើសអ្នកធ្វើ។'}, gRock:{en:'Choose Rock',km:'ជ្រើស ថ្មធំ'}, gMine:{en:'Name it, choose Just mine, then New project',km:'ដាក់ឈ្មោះ ជ្រើស របស់ខ្ញុំ រួចចុច គម្រោងថ្មី'},
  card:{en:'Tap your rock to open it',km:'ចុចថ្មធំរបស់អ្នកដើម្បីបើក'}, doing:{en:'Tap Doing',km:'ចុច កំពុងធ្វើ'}, goalW:{en:'Write a goal here and add it. You can also pick one from your projects and tasks.',km:'សរសេរគោលដៅនៅទីនេះ ហើយបន្ថែម។ អ្នកក៏អាចជ្រើសពីគម្រោង និងកិច្ចការ។'}, goalB:{en:'Open Weekly goals',km:'បើកគោលដៅប្រចាំសប្តាហ៍'},
  plus:{en:'Tap ＋',km:'ចុច ＋'}, taskW:{en:'Write the task, give it a day, then Save',km:'សរសេរកិច្ចការ ដាក់ថ្ងៃ រួចរក្សាទុក'}, pencil:{en:'Tap the small ✎',km:'ចុច ✎ តូច'}, arrange:{en:'Drag things to where you want them. ＋ adds one. Then tap Done.',km:'អូសរបស់ទៅកន្លែងដែលអ្នកចង់បាន។ ＋ បន្ថែមមួយ។ បន្ទាប់មកចុច រួចរាល់។'}, pick:{en:'Pick something you will use',km:'ជ្រើសអ្វីដែលអ្នកនឹងប្រើ'},
  verse:{en:'Tap the verse',km:'ចុចខគម្ពីរ'}, word:{en:'Write a word of encouragement here',km:'សរសេរពាក្យលើកទឹកចិត្តនៅទីនេះ'}, habit:{en:'Tap a habit you did today',km:'ចុចទម្លាប់ដែលអ្នកបានធ្វើថ្ងៃនេះ'},
  check:{en:'Answer each question, then save. If this week is already in, you are done.',km:'ឆ្លើយសំណួរនីមួយៗ រួចរក្សាទុក។ បើសប្តាហ៍នេះបានឆ្លើយហើយ អ្នករួចរាល់។'}, org:{en:'Open Structure, then look for your ministry',km:'បើករចនាសម្ព័ន្ធ ហើយរកផ្នែករបស់អ្នក'}, sched:{en:'Look for your name. Switch between cooking and morning chores.',km:'រកឈ្មោះអ្នក។ ប្តូររវាងការចម្អិន និងការងារពេលព្រឹក។'},
  tabs:{en:'Open each of these once',km:'បើកនីមួយៗម្តង'}, score:{en:'These are your ministry’s numbers. Green reached its goal, red did not.',km:'នេះជាលេខរបស់ផ្នែកអ្នក។ បៃតងដល់គោលដៅ ក្រហមមិនដល់។'}, dash:{en:'Open the Dashboard or the Scorecard: your ministry’s numbers are there',km:'បើកផ្ទាំងគ្រប់គ្រង ឬតារាងពិន្ទុ៖ លេខរបស់ផ្នែកអ្នកនៅទីនោះ'}, think:{en:'Read it and think. Then tap Decide: solved, a project, a rock, or give it to your team.',km:'អាន ហើយគិត។ បន្ទាប់មកចុច សម្រេច៖ ដោះស្រាយរួច គម្រោង ថ្មធំ ឬប្រគល់ឲ្យក្រុមអ្នក។'}, decide:{en:'Write what you decided, then Save',km:'សរសេរអ្វីដែលអ្នកសម្រេច រួចរក្សាទុក'},
  issue:{en:'Write the issue in a few words, then Add',km:'សរសេរបញ្ហាខ្លីៗ រួចបន្ថែម'}, proj:{en:'Name your project, choose your team, then Add. Open it to add three tasks.',km:'ដាក់ឈ្មោះគម្រោង ជ្រើសក្រុម រួចបន្ថែម។ បើកវាដើម្បីបន្ថែមកិច្ចការបី។'}, three:{en:'Add its tasks here, at least three',km:'បន្ថែមកិច្ចការនៅទីនេះ យ៉ាងតិចបី'}, kind:{en:'Choose A rock',km:'ជ្រើស ថ្មធំ'}, rock:{en:'Name your rock, then Add',km:'ដាក់ឈ្មោះថ្មធំ រួចបន្ថែម'},
  meet:{en:'Ask for a 1-on-1 here. No mentor yet? Choose one on your profile first.',km:'សុំជួប ១ ទល់ ១ នៅទីនេះ។ មិនទាន់មានអ្នកណែនាំ? ជ្រើសម្នាក់នៅប្រវត្តិរូបសិន។'}, send:{en:'Answer the check-in, then send it',km:'ឆ្លើយសំណួរ រួចផ្ញើ'}, cal:{en:'Tap a day to see what is on',km:'ចុចថ្ងៃមួយដើម្បីមើលកម្មវិធី'},
  book:{en:'Pick a book',km:'ជ្រើសសៀវភៅមួយ'}, read:{en:'Start reading',km:'ចាប់ផ្តើមអាន'}, line:{en:'Swipe to turn the page. Tap a sentence you like.',km:'អូសដើម្បីបើកទំព័រ។ ចុចប្រយោគដែលអ្នកចូលចិត្ត។'}, colour:{en:'Pick a colour, or write a note',km:'ជ្រើសពណ៌ ឬសរសេរកំណត់ចំណាំ'}, plan:{en:'Pick a plan',km:'ជ្រើសផែនការមួយ'}, start:{en:'Choose when to start',km:'ជ្រើសពេលចាប់ផ្តើម'},
  level:{en:'Pick a level',km:'ជ្រើសកម្រិត'}, words:{en:'Open a list and play the flashcards',km:'បើកបញ្ជីមួយ ហើយលេងកាតពាក្យ'}, find:{en:'Tap 🔍',km:'ចុច 🔍'}, type:{en:'Type a name, a book or a page',km:'វាយឈ្មោះ សៀវភៅ ឬទំព័រ'}, leave:{en:'See your days here, and the form to ask. Don’t send one just to try.',km:'មើលថ្ងៃរបស់អ្នកនៅទីនេះ និងទម្រង់សុំ។ កុំផ្ញើគ្រាន់តែសាកល្បង។'},
  money:{en:'Start with Support, then Budget. Pay the base shows what you owe.',km:'ចាប់ផ្តើមពី ការគាំទ្រ រួច ថវិកា។ បង់មូលដ្ឋាន បង្ហាញអ្វីដែលអ្នកជំពាក់។'}, papers:{en:'Each paper is here. Read it to the end, then sign.',km:'ឯកសារនីមួយៗនៅទីនេះ។ អានឲ្យចប់ រួចចុះហត្ថលេខា។'}, tests:{en:'Start with Personality, then Strengths and Energy at work',km:'ចាប់ផ្តើមពី បុគ្គលិកលក្ខណៈ រួច ចំណុចខ្លាំង និងថាមពលពេលធ្វើការ'}, listen:{en:'Tap Listen. When the book is finished, the quiz is here.',km:'ចុច ស្តាប់។ ពេលសៀវភៅចប់ សំណួរនៅទីនេះ។'}, quiz:{en:'Answer the three questions',km:'ឆ្លើយសំណួរទាំងបី'}, ear:{en:'Pick a book with 🎧',km:'ជ្រើសសៀវភៅដែលមាន 🎧'}, year:{en:'Add your goal for the year here, then its first steps',km:'បន្ថែមគោលដៅប្រចាំឆ្នាំនៅទីនេះ រួចជំហានដំបូង'}, jobs:{en:'Tap Q1 to begin. Each quarter asks for a first and a second choice.',km:'ចុច Q1 ដើម្បីចាប់ផ្តើម។ ត្រីមាសនីមួយៗសួរជម្រើសទីមួយ និងទីពីរ។'}, guest:{en:'Tap here, then write who you invited',km:'ចុចទីនេះ រួចសរសេរថាអ្នកបានអញ្ជើញអ្នកណា'}, qr:{en:'Let a friend scan this',km:'ឲ្យមិត្តម្នាក់ស្កេនវា'}, prof:{en:'Add what is missing, then save. Reminders are further down.',km:'បន្ថែមអ្វីដែលខ្វះ រួចរក្សាទុក។ ការរំលឹកនៅខាងក្រោម។'}
};
function lg2_(k, v){ var x=LG2_TX[k]||{en:k}, s=LANG==='km' && x.km ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function lgView_(v, f){ return function(){ if(f) f(); S.view=v; render(); window.scrollTo(0,0); }; }
function lgRockId_(){ var p=S.so && S.so.plan, r; if(p && p.self && p.learn && p.learn.id) return p.learn.id; r=(typeof rocksAll_==='function' ? rocksAll_() : []).filter(function(x){ return x.learn && x.owner===S.me.id; }).pop(); return r ? r.id : ''; }
function lgBoard_(add, kind){ return function(){ var T=pjT_(); T.add.kind=kind||'project'; pjOpen_('projects','me'); T.kind='all'; T.look='list'; T.pane='rock'; T.open={ doneR:true, next:true }; T.addOpen=!!add; render(); }; }
var LEARN_AT={
  move:{ go:lgBoard_(), view:'projects', at:[['#pjSheet [data-pjst="doing"]','doing'],[function(){ return '[data-pjcard="rock|'+lgRockId_()+'"]'; },'card']] },
  goals:{ go:lgView_('week'), view:'week', at:[['#sec-goals','goalW'],['[data-hmw="goals"]','goalB']] },
  task:{ go:function(){ gptOpenPage_(); }, view:'tasks', at:[['#gptAddInput','taskW'],['#gtAdd','plus']] },
  home:{ go:lgView_('week'), view:'week', at:[['#qaAddSheet','pick'],['#qaDone','arrange'],['#qaEditBtn','pencil']] },
  verse:{ go:lgView_('week'), view:'week', at:[['#votdIn','word'],['#votdStrip','verse']] },
  habit:{ go:lgView_('week'), view:'week', at:[['#sec-habits','habit'],['[data-habit]','habit']] },
  check:{ go:lgView_('health', function(){ S.healthWeek=thisWeek(); S.weekForm=thisWeek(); }), view:'health', say:'check', at:[['#weekForm','check']] },
  team:{ go:lgView_('team', function(){ S.profile=null; }), view:'team', at:[['[data-teammode="org"]','org']] },
  sched:{ go:lgView_('sched'), view:'sched', say:'sched', at:[] },
  min:{ go:lgView_('ministry', function(){ S.mmTab=''; }), view:'ministry', say:'tabs', at:[['.mmTabs','tabs']] },
  score:{ go:lgView_('ministry', function(){ S.mmTab='numbers'; }), view:'ministry', say:'score', at:[['#scoreBoard','score'],['#cafeScb','score'],['#mmPlan','score'],['.mmTabs','dash']] },
  think:{ go:function(){ pjOpen_('issues','mine'); }, view:'projects', at:[['#pjDecide','decide'],['[data-pjlearn]','think']] },
  issue:{ go:function(){ pjOpen_('issues','mine'); }, view:'projects', at:[['#pjNew','issue']] },
  project:{ go:lgBoard_(true), view:'projects', at:[['#pjTaskNew','three'],['#pjNew','proj'],['#pjPlus','plus']] },
  rock:{ go:lgBoard_(true, 'rock'), view:'projects', at:[['[data-pjaddkind="rock"]:not(.on)','kind'],['#pjNew','rock'],['#pjPlus','plus']] },
  meet:{ go:lgView_('mentor', function(){ S.mentee=null; }), view:'mentor', views:['oneonone'], say:'meet', at:[['#ooSend','send'],['#ooAsk','send'],['#myMentorCard [data-request121]','meet'],['#myMentorCard','meet']] },
  cal:{ go:lgView_('calendar'), view:'calendar', say:'cal', at:[] },
  book:{ go:lgView_('library', function(){ S.libBook=null; S.libStep=null; }), view:'library', say:'book', at:[['#lnBar','colour'],['.libReaderBody','line'],['#libStart','read'],['.libTile','book']] },
  bible:{ go:function(){ bibOpen_('plans'); }, view:'bible', say:'plan', at:[['#bibStart','start'],['[data-bibplan]','plan']] },
  lang:{ go:function(){ khOpen_(); }, view:'khmer', say:'words', at:[['[data-khcat]','words'],['[data-khlevel]','level']] },
  find:{ go:lgView_('week'), view:'', at:[['#findBox','type'],['#findBtn','find']] },
  leave:{ go:lgView_('leave'), view:'leave', say:'leave', at:[] },
  money:{ go:function(){ mfOpen_(); }, view:'finance', say:'money', at:[['.mfTabs','money']] },
  qr:{ go:function(){ evOpenMine_(); }, view:'', at:[['#evQr','qr']] },
  prof:{ go:lgView_('profile'), view:'profile', say:'prof', at:[] },
  papers:{ go:function(){ openMyContract_(); }, view:'mycontract', say:'papers', at:[] },
  tests:{ go:lgView_('tests', function(){ if(S.tests) S.tests.sub=''; }), view:'tests', views:['ptest','ptype','gtest','gstr'], say:'tests', at:[] },
  quiz:{ go:lgView_('library', function(){ S.libBook=null; S.libStep=null; }), view:'library', say:'ear', at:[['#libQuiz','quiz'],['#libQuizGo','quiz'],['#libListenStart','listen'],['.libTile','ear']] },
  year:{ go:lgView_('goals', function(){ S.goalsTab='goals'; }), view:'goals', say:'year', at:[] },
  plan:{ go:function(){ jpOpen_('plan'); }, view:'jobs', say:'jobs', at:[['[data-jpstep="1"]','jobs'],['#jpDone','jobs']] },
  invite:{ go:function(){ cniOpen_('mine'); }, view:'cninv', say:'guest', at:[['#cniNew','guest']] },
  teach:null };   // done with a person, not a page
/* the same steps where GP Tasks is Inbox · Projects · Issues (teams/94-gptodo.js), which is what everyone has */
function lgGd_(v, own){ return function(){ var T=gdT_(); T.look='board'; T.show='in'; T.pf=''; T.kt=own ? 'own' : 'team'; gdGo_(v); }; }
var LEARN_GD={
  move:{ go:lgGd_('projects', true), view:'tasks', at:[[function(){ return '#gdPage[data-gdat="rock|'+lgRockId_()+'"] .gdBar'; },'gBar'],[function(){ return '[data-gdkey="rock|'+lgRockId_()+'"]'; },'gCard']] },
  goals:{ go:lgGd_('today'), view:'tasks', at:[['#gdSheet [data-gda="star"]','gPick'],['[data-gda="pick3"]','gTop'],['#gdTop3','gFull']] },
  task:{ go:lgGd_('today'), view:'tasks', at:[['#gdQ','gTask'],['#gdPlus','plus']] },
  think:{ go:lgGd_('issues'), view:'tasks', say:'gThinkNo', at:[['#gdIIn','decide'],['[data-gdlearn] .gdActs','gThink']] },
  issue:{ go:lgGd_('issues'), view:'tasks', at:[['#gdIIn','issue'],['[data-gda="newi"]','gIss']] },
  project:{ go:lgGd_('projects'), view:'tasks', at:[['#gdPName','gName'],['#gdPage[data-gdat^="project|"] .gdAddIn','gThree'],['[data-gda="newp"]','gNewP']] },
  rock:{ go:lgGd_('projects'), view:'tasks', at:[['#gdSheet [data-gda="nk"][data-gdv="rock"]:not(.on)','gRock'],['#gdPName','gMine'],['[data-gda="newp"]','gNewP']] } };
function lgGdOn_(){ return typeof gdOn_==='function' && gdOn_(); }
function lgAt_(k){ return lgGdOn_() && LEARN_GD[k] ? LEARN_GD[k] : LEARN_AT[k]; }
S.learn=null;   // the guide: {key, mode 'do' | 'tick'}

/* ---------- making it, the first time ---------- */
var _lgAsked={};
/* Everyone on staff gets it (Dec 2026, Uriah): the boot's `learn` = {made, n, of} → S.learnG. Someone on a first-90-days plan gets theirs through
   the plan (somdLearn); everyone else through learnStart, which makes it with what they have already done ticked. */
function learnOn_(){ return !!(S.me && S.auth && S.auth.user && !S.guest && !S.student && !S.board && !S.teamApp && !S.demo && !S.awaiting && !S.stuPreview && !S.tappPreview && !gpTasksApp_()); }
function learnPj_(){ return typeof pjOn_==='function' && pjOn_(); }
/* The short guide (95-guide.js) takes the place of the 32-task starter rock for whoever has the guide. While the guide is in beta everyone
   else still gets the rock, or a new person would have neither; a first-90-days plan makes its own either way. */
function learnAuto_(){ return !(typeof featureOn_==='function' && featureOn_('guide')); }
function learnMake_(){
  var g=soOn_() && S.somd && S.somd.mine, u=S.auth && S.auth.user, all=!g && learnOn_() && S.learnG && !S.learnG.made && (learnAuto_() || !!lsGet('gp-learn-test'));
  if(g ? (!g.learn || g.learn.made) : !all) return; if(S.bootStale || S.offlineSince || !u || _lgAsked[u]) return;
  if(navigator.webdriver && !g && !lsGet('gp-learn-test')) return;   // a test browser: only the tests written for it
  _lgAsked[u]=1;
  run(g ? 'somdLearn' : 'learnStart',[u, S.auth.pin, { lang:LANG, min:S.me.gpHome ? 'YWAM GP' : S.me.ministry ? t(S.me.ministry) : '' }],function(d){
    if(!d || !d.ok || !S.auth || S.auth.user!==u) return;
    if(d.learn) S.learnG=d.learn;
    learnTake_(d); showMsg(d.pre ? lg2_('readyPre',{n:d.pre}) : lg2_('ready'), 6000); render();
  }, function(){ delete _lgAsked[u]; });
}
function learnTake_(d){
  if(d.gpt) gptTake_(d.gpt); if(d.proj) pjTake_(d.proj); if(d.rocks) rocksTake_(d.rocks); if(d.goals) S.goals=d.goals;
  if(S.gpTaskInfo && d.gpt){ var had={}; (S.gpTaskInfo.todo||[]).forEach(function(x){ had[x.id]=1; }); d.gpt.tasks.forEach(function(x){ if(x.learn && !x.done && x.due<=todayStr() && !had[x.id]) (S.gpTaskInfo.todo=S.gpTaskInfo.todo||[]).push({ id:x.id, title:x.title, due:x.due, time:'', done:false }); }); }
  if(d.plan){ if(S.view!=='somd' || !S.so.who) soTake_(d); else if(S.somd.mine) S.somd.mine.learn={ made:true, n:d.plan.learn.n, of:d.plan.learn.of }; }
}
function learnTasks_(){ return ((S.gpt && S.gpt.tasks)||[]).filter(function(x){ return x.learn && x.by===S.me.id; }).sort(function(a,b){ return a.due<b.due ? -1 : a.due>b.due ? 1 : (a.order||0)-(b.order||0); }); }
function learnTask_(key){ return learnTasks_().filter(function(x){ return x.learn===key; })[0]||null; }
function learnBtnHtml_(x){ return (soOn_() || learnOn_()) && x && x.learn && !x.done && LEARN_AT[x.learn]!==undefined && x.by===S.me.id ? '<button class="btn small ghost learnShow" data-learn="show|'+esc(x.learn)+'">'+esc(lg2_('show'))+'</button>' : ''; }
/* on the 90-day plan: what comes next, each with its Show me */
function learnPlanHtml_(p){
  if(!p.self) return '';
  if(p.learn.guide) return typeof guOn_==='function' && guOn_() ? '<div class="sdActs"><button class="btn small" data-gu="open">🧭 '+esc(gu_('title'))+' · '+p.learn.n+'/'+p.learn.of+'</button></div>' : '';   // the guide of ten took the rock's place
  if(!p.learn.id && !p.learn.made) return '<p class="hint">'+esc(lg2_('making'))+'</p>';
  if(!S.gpt){ if(!S.gptLoading && !S.gptErr) setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0); return '<p class="hint">'+esc(so_('loading'))+'</p>'; }
  var next=learnTasks_().filter(function(x){ return !x.done; }).slice(0, 3);
  return '<div class="learnNext">'+next.map(function(x){ return '<div class="learnRow" data-learnrow="'+esc(x.learn)+'"><span><b>'+esc(x.title)+'</b><small>'+esc(gptWhen_(x))+'</small></span>'+learnBtnHtml_(x)+'</div>'; }).join('')+'</div>'+
    '<div class="sdActs"><button class="btn small" data-learn="rock">🪨 '+esc(lg2_('open'))+'</button><button class="btn small ghost" data-learn="issues">'+esc(lg2_('issues'))+'</button></div>';
}

/* ---------- the guide ---------- */
var _lgT=null;
function learnShow_(key){ if(LEARN_AT[key]===undefined) return; S.learn={ key:key, mode:'do' }; if(learnPj_()) pjT_().sheet=null; if(lgGdOn_()) gdT_().sheet=null; S.gptOpen=null; if(!lgAt_(key)) return learnTick_(); lgAt_(key).go(); learnWatch_(); }
function learnTick_(){   // back to the rock, with the ring on this task's tick
  if(!S.learn) return; S.learn.mode='tick';
  if(lgGdOn_()){ var rid=lgRockId_(); if(typeof evSheetClose_==='function') evSheetClose_(); if(!S.gpt && !S.gptLoading) gptLoad_(); gdT_().team='mine'; gdGo_(rid ? 'projects' : 'today', rid ? 'rock|'+rid : ''); learnWatch_(); return; }
  if(!learnPj_()){   // no Projects page for them: its own list in GP Tasks
    var y=learnTask_(S.learn.key); if(typeof evSheetClose_==='function') evSheetClose_(); S.gptPageScope=null; S.gptFrom='week'; S.view='tasks'; S.gptOpen=null; if(y) S.gptList=y.listId; if(!S.gpt && !S.gptLoading) gptLoad_(); render(); window.scrollTo(0,0); learnWatch_(); return; }
  var id=lgRockId_(), T=pjT_(); if(S.view!=='projects' || T.part!=='projects') pjOpen_('projects','me'); T.sheet=id ? { k:'rock', id:id } : null; T.f=null;
  if(typeof evSheetClose_==='function') evSheetClose_(); if(!S.gpt && !S.gptLoading) gptLoad_(); render(); learnWatch_(); }
function learnStop_(){ S.learn=null; clearInterval(_lgT); _lgT=null; var r=document.getElementById('learnGuide'); if(r) r.remove(); }
function learnWatch_(){ if(!_lgT) _lgT=setInterval(learnDraw_, 350); learnDraw_(); }
function lgSeen_(sel){ var l=document.querySelectorAll(typeof sel==='function' ? sel() : sel), i, b; for(i=0; i<l.length; i++){ b=l[i].getBoundingClientRect(); if(b.width>4 && b.height>4) return l[i]; } return null; }
function learnFind_(){   // {el, say} for where they are now, or null when it is done elsewhere
  var G=S.learn, x, i, el; if(!G) return null;
  if(G.mode==='tick'){ x=learnTask_(G.key); el=x && (lgSeen_('[data-pjtick="'+x.id+'"]') || lgSeen_('[data-gptdone="'+x.id+'"]')); return el ? { el:el, say:'tick' } : null; }
  x=lgAt_(G.key); if(!x) return null; if(x.view && S.view!==x.view && (x.views||[]).indexOf(S.view)===-1) return null;
  for(i=0; i<x.at.length; i++){ el=lgSeen_(x.at[i][0]); if(el) return { el:el, say:x.at[i][1] }; }
  return x.say ? { el:null, say:x.say } : null;
}
function learnDraw_(){
  var G=S.learn, root=document.getElementById('learnGuide'); if(!G || !S.auth || !S.auth.user || !S.me){ if(G || root) learnStop_(); return; }
  var x=learnTask_(G.key), f=learnFind_(), b='', key, next;
  if(x && x.done){   // they ticked it
    var L=learnTasks_(), n=L.filter(function(y){ return y.done; }).length; next=L.filter(function(y){ return !y.done; })[0];
    key='done|'+n; f=null;
    b='<p>'+esc(next ? '✓ '+lg2_('ticked',{n:n, m:L.length, t:next.title}) : lg2_('all'))+'</p><div class="learnBtns">'+(next ? '<button class="btn small" data-learn="show|'+esc(next.learn)+'">'+esc(lg2_('show'))+'</button>' : '')+'<button class="btn small ghost" data-learn="stop">'+esc(lg2_('later'))+'</button></div>';
    if(!next && !G.party){ G.party=1; if(typeof gpConfetti==='function') gpConfetti(); }
  } else {
    key=G.mode+'|'+G.key+'|'+(f ? f.say : 'away');
    b='<b>'+esc(x ? x.title : '')+'</b><p>'+esc(lg2_(f ? f.say : 'away'))+'</p><div class="learnBtns">'+(f ? '' : '<button class="btn small" data-learn="show|'+esc(G.key)+'">'+esc(lg2_('take'))+'</button>')+(G.mode==='do' ? '<button class="btn small'+(f ? '' : ' ghost')+'" data-learn="tick">✓ '+esc(lg2_('done'))+'</button>' : '')+'</div>';
  }
  if(!root){ root=document.createElement('div'); root.id='learnGuide'; root.innerHTML='<div class="learnRing" hidden></div><div class="learnBox" role="status"></div>'; document.body.appendChild(root); }
  var ring=root.firstChild, box=root.lastChild;
  key+='|'+LANG; if(root.getAttribute('data-k')!==key){
    root.setAttribute('data-k', key); root.setAttribute('data-learnkey', G.key); root.setAttribute('data-learnsay', f ? f.say : '');
    box.innerHTML='<button class="learnX" data-learn="stop" aria-label="'+esc(lg2_('stop'))+'">✕</button>'+b;
    if(f && f.el){ var r0=f.el.getBoundingClientRect(); if(r0.top<60 || r0.top>window.innerHeight*0.7) f.el.scrollIntoView({ block:'center' }); }   // once a step, so it never pulls the page back
  }
  if(f && f.el){ var r=f.el.getBoundingClientRect(), h=window.innerHeight, top=Math.max(4, r.top-6), bot=Math.min(h-4, r.bottom+6);
    ring.hidden=bot-top<8; ring.style.cssText='top:'+top+'px;left:'+Math.max(4, r.left-6)+'px;width:'+Math.min(window.innerWidth-8, r.width+12)+'px;height:'+(bot-top)+'px';
    box.classList.toggle('up', (Math.max(0, r.top)+Math.min(h, r.bottom))/2>h*0.5 || document.body.classList.contains('kbOpen')); }
  else { ring.hidden=true; box.classList.remove('up'); }
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-learn]') : null; if(!b) return;
  e.preventDefault(); e.stopPropagation(); gpTap(); var a=b.getAttribute('data-learn').split('|');
  if(a[0]==='show') learnShow_(a[1]); else if(a[0]==='tick') learnTick_(); else if(a[0]==='stop') learnStop_();
  else if(a[0]==='issues') pjOpen_('issues','mine'); else if(a[0]==='rock'){ var id=lgRockId_(), T=pjT_(); pjOpen_('projects','me'); T.sheet=id ? { k:'rock', id:id } : null; render(); }
}, true);
