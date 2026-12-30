/* ==================== The guide: "Learn the YWAM GP app" (Dec 2026, Andrew) ====================
   "The 32 step thing is quite a lot … make it more interactive … it actively shows you where to go in the app to find it … have it start
   from My Home, and then go from there … when you complete the thing, confetti."
   Ten steps in four chapters (your people, your week, your base, your tasks). **Show me** starts on My Home and puts a ring on the ONE
   thing to tap; as they tap, the ring moves on (the first of a step's `path` that is on screen, deepest first), until they are where the
   thing is done — then "You found it" and **Done**. A chapter finished, and the whole guide, pop confetti. Only which steps are done is
   kept (api.js guideSave, the boot's own card `guide`), with a copy on the phone so a tick is never lost with no signal.
   It replaces the 32-task starter rock for anyone who doesn't have one yet (75-learn.js learnAuto_); those rocks already made stay.
   One listener on the document; Words {en, km}; the Khmer is a draft. */
var GU_TX={
  title:{en:'Learn the YWAM GP app',km:'រៀនប្រើកម្មវិធី YWAM GP'}, start:{en:'Start here',km:'ចាប់ផ្តើមនៅទីនេះ'},
  sub:{en:'{n} of {m} steps done. Go in order, or jump to what you need. Each step shows you where to tap.',km:'រួច {n} ក្នុង {m} ជំហាន។ ធ្វើតាមលំដាប់ ឬលោតទៅអ្វីដែលអ្នកត្រូវការ។ ជំហាននីមួយៗបង្ហាញកន្លែងដែលត្រូវចុច។'},
  next:{en:'Next: {t}',km:'បន្ទាប់៖ {t}'}, show:{en:'Show me',km:'បង្ហាញខ្ញុំ'}, of:{en:'{n} of {m}',km:'{n} ក្នុង {m}'}, back:{en:'Projects',km:'គម្រោង'}, backIn:{en:'Inbox',km:'ប្រអប់ចូល'}, hid:{en:'Hidden here. It is still under Projects, the first rock.',km:'បានលាក់នៅទីនេះ។ វានៅក្នុង គម្រោង ជាថ្មធំដំបូង។'},
  found:{en:'🎉 You found it!',km:'🎉 អ្នករកឃើញហើយ!'}, done:{en:'Done ✓',km:'រួចរាល់ ✓'}, know:{en:'I know this one ✓',km:'ខ្ញុំចេះហើយ ✓'}, stop:{en:'Close the guide',km:'បិទការណែនាំ'},
  lost:{en:'Let’s start again from My Home.',km:'តោះចាប់ផ្តើមម្តងទៀតពីទំព័រដើម។'}, home:{en:'Take me to My Home',km:'នាំខ្ញុំទៅទំព័រដើម'},
  ticked:{en:'✓ {n} of {m} done. Next: {t}',km:'✓ រួច {n} ក្នុង {m}។ បន្ទាប់៖ {t}'}, later:{en:'Later',km:'ពេលក្រោយ'}, open:{en:'Open the guide',km:'បើកការណែនាំ'},
  chDone:{en:'Chapter done: {t} 🎉',km:'ចប់ជំពូក៖ {t} 🎉'}, chSub:{en:'Good job! Keep going.',km:'ល្អណាស់! បន្តទៀត។'}, allDone:{en:'You finished the guide! 🎉',km:'អ្នកបានបញ្ចប់ការណែនាំ! 🎉'},
  allSub:{en:'You know your way around the YWAM GP app.',km:'អ្នកស្គាល់ផ្លូវក្នុងកម្មវិធី YWAM GP ហើយ។'}, go:{en:'Keep going',km:'បន្ត'}, hide:{en:'Hide',km:'លាក់'}, finished:{en:'All done 🎉',km:'រួចរាល់ទាំងអស់ 🎉'},
  c_people:{en:'Your people',km:'មនុស្សរបស់អ្នក'}, c_week:{en:'Your week',km:'សប្តាហ៍របស់អ្នក'}, c_base:{en:'Your base',km:'មូលដ្ឋានរបស់អ្នក'}, c_tasks:{en:'Your tasks',km:'កិច្ចការរបស់អ្នក'},
  s_mentor:{en:'Find your mentor',km:'រកអ្នកណែនាំរបស់អ្នក'}, w_mentor:{en:'My Home → Mentorship',km:'ទំព័រដើម → ការណែនាំ'},
  s_askmentor:{en:'Choose your mentor',km:'ជ្រើសអ្នកណែនាំរបស់អ្នក'}, w_askmentor:{en:'Profile → My mentor',km:'ប្រវត្តិរូប → អ្នកណែនាំរបស់ខ្ញុំ'},
  s_oneonone:{en:'Ask your mentor for a 1-on-1',km:'សុំជួប ១ ទល់ ១ ជាមួយអ្នកណែនាំ'}, w_oneonone:{en:'My Home → Mentorship → Ask for a 1-on-1',km:'ទំព័រដើម → ការណែនាំ → សុំជួប ១ ទល់ ១'},
  s_goals:{en:'Set your weekly goals',km:'ដាក់គោលដៅប្រចាំសប្តាហ៍'}, w_goals:{en:'My Home → Weekly Goals',km:'ទំព័រដើម → គោលដៅប្រចាំសប្តាហ៍'},
  s_sched:{en:'Find the morning chores and kitchen schedule',km:'រកកាលវិភាគកិច្ចការពេលព្រឹក និងផ្ទះបាយ'}, w_sched:{en:'☰ → Weekly schedules',km:'☰ → កាលវិភាគប្រចាំសប្តាហ៍'},
  s_team:{en:'See the team and the base structure',km:'មើលក្រុម និងរចនាសម្ព័ន្ធមូលដ្ឋាន'}, w_team:{en:'Team → Structure',km:'ក្រុម → រចនាសម្ព័ន្ធ'},
  s_leave:{en:'Fill out a leave form',km:'បំពេញទម្រង់សុំច្បាប់'}, w_leave:{en:'My Home → Leave',km:'ទំព័រដើម → ច្បាប់'},
  s_task:{en:'Add a task and tick it off',km:'បន្ថែមកិច្ចការ ហើយគូសវា'}, w_task:{en:'GP Tasks → ＋',km:'GP Tasks → ＋'},
  s_project:{en:'Put a task in a project',km:'ដាក់កិច្ចការក្នុងគម្រោង'}, w_project:{en:'GP Tasks → Projects',km:'GP Tasks → គម្រោង'},
  s_top3:{en:'Pick your top 3 for the week',km:'ជ្រើស ៣ សំខាន់បំផុតសម្រាប់សប្តាហ៍'}, w_top3:{en:'GP Tasks → ☆ on a task',km:'GP Tasks → ☆ លើកិច្ចការ'},
  menu:{en:'Tap ☰ at the top.',km:'ចុច ☰ នៅខាងលើ។'}, mMentor:{en:'Tap Mentorship.',km:'ចុច ការណែនាំ។'}, mSched:{en:'Tap Weekly schedules.',km:'ចុច កាលវិភាគប្រចាំសប្តាហ៍។'},
  eMentor:{en:'This is Mentorship. Your mentor is here. No mentor yet? The next step shows how to choose one.',km:'នេះជាទំព័រការណែនាំ។ អ្នកណែនាំរបស់អ្នកនៅទីនេះ។ មិនទាន់មាន? ជំហានបន្ទាប់បង្ហាញរបៀបជ្រើស។'},
  tProfile:{en:'Tap Profile at the bottom.',km:'ចុច ប្រវត្តិរូប នៅខាងក្រោម។'}, ePick:{en:'Pick your mentor here, then save. They get your request and say yes.',km:'ជ្រើសអ្នកណែនាំនៅទីនេះ រួចរក្សាទុក។ គាត់នឹងទទួលសំណើ ហើយឆ្លើយយល់ព្រម។'},
  tAsk:{en:'Tap ☕ to ask your mentor.',km:'ចុច ☕ ដើម្បីសុំអ្នកណែនាំរបស់អ្នក។'}, eAsk:{en:'Answer the check-in, suggest a day and time, then send. When your mentor says yes, the meeting shows in GP Tasks.',km:'ឆ្លើយសំណួរ ស្នើថ្ងៃនិងម៉ោង រួចផ្ញើ។ ពេលអ្នកណែនាំយល់ព្រម ការជួបនឹងបង្ហាញក្នុង GP Tasks។'},
  eAskNo:{en:'You need a mentor first. Tap here to choose one. When they say yes, the ☕ button shows here.',km:'អ្នកត្រូវមានអ្នកណែនាំសិន។ ចុចទីនេះដើម្បីជ្រើស។ ពេលគាត់យល់ព្រម ប៊ូតុង ☕ នឹងបង្ហាញនៅទីនេះ។'},
  eAskWait:{en:'Your mentor hasn’t said yes yet. When they do, a ☕ button to ask for a 1-on-1 shows right here.',km:'អ្នកណែនាំរបស់អ្នកមិនទាន់យល់ព្រម។ ពេលគាត់យល់ព្រម ប៊ូតុង ☕ សម្រាប់សុំជួប ១ ទល់ ១ នឹងបង្ហាញនៅទីនេះ។'},
  eAskHas:{en:'You already have a 1-on-1 with your mentor. It is here, with what to do next.',km:'អ្នកមានការជួប ១ ទល់ ១ ជាមួយអ្នកណែនាំរួចហើយ។ វានៅទីនេះ ជាមួយអ្វីដែលត្រូវធ្វើបន្ទាប់។'},
  tGoals:{en:'Tap Weekly goals.',km:'ចុច គោលដៅប្រចាំសប្តាហ៍។'}, tBox:{en:'Tap GP Tasks.',km:'ចុច GP Tasks។'}, tInbox:{en:'Tap Inbox.',km:'ចុច ប្រអប់ចូល។'},
  eProjNone:{en:'Your projects show here. None yet? Tap ＋ to make one. Then add tasks inside it.',km:'គម្រោងរបស់អ្នកបង្ហាញនៅទីនេះ។ មិនទាន់មាន? ចុច ＋ ដើម្បីបង្កើត រួចបន្ថែមកិច្ចការក្នុងវា។'},
  eGoals:{en:'These are your weekly goals. Write up to three, and slide each one as it moves.',km:'នេះជាគោលដៅប្រចាំសប្តាហ៍។ សរសេររហូតដល់បី ហើយរំកិលនីមួយៗពេលវារីកចម្រើន។'},
  eSched:{en:'Switch between cooking and morning chores here. Your own name is marked.',km:'ប្តូររវាងការធ្វើម្ហូប និងកិច្ចការពេលព្រឹកនៅទីនេះ។ ឈ្មោះអ្នកត្រូវបានគូស។'},
  tTeam:{en:'Tap Team at the bottom.',km:'ចុច ក្រុម នៅខាងក្រោម។'}, tOrg:{en:'Tap Structure.',km:'ចុច រចនាសម្ព័ន្ធ។'}, eOrg:{en:'This is the base structure: who is in which ministry. Tap a person to open their page.',km:'នេះជារចនាសម្ព័ន្ធមូលដ្ឋាន៖ អ្នកណានៅផ្នែកណា។ ចុចលើមនុស្សម្នាក់ដើម្បីបើកទំព័រគាត់។'},
  tLeave:{en:'Tap Leave.',km:'ចុច ច្បាប់។'}, eLeave:{en:'Pick the days and the kind of leave, write the reason, then send. Your mentor approves it.',km:'ជ្រើសថ្ងៃ និងប្រភេទច្បាប់ សរសេរមូលហេតុ រួចផ្ញើ។ អ្នកណែនាំរបស់អ្នកអនុម័ត។'},
  tAll:{en:'Tap All tasks to open GP Tasks.',km:'ចុច កិច្ចការទាំងអស់ ដើម្បីបើក GP Tasks។'}, tPlus:{en:'Tap the blue ＋.',km:'ចុច ＋ ពណ៌ខៀវ។'}, eTask:{en:'Write the task, pick a day, then add it. When it is done, tap its circle.',km:'សរសេរកិច្ចការ ជ្រើសថ្ងៃ រួចបន្ថែម។ ពេលរួច ចុចរង្វង់របស់វា។'},
  tProj:{en:'Tap Projects.',km:'ចុច គម្រោង។'}, eProj:{en:'These are the projects. Open one and add a task inside it: its bar moves as its tasks are ticked.',km:'នេះជាគម្រោង។ បើកមួយ ហើយបន្ថែមកិច្ចការក្នុងវា៖ របាររបស់វារំកិលពេលកិច្ចការត្រូវបានគូស។'},
  eStar:{en:'Tap the ☆ beside a task. It joins “My top 3 this week”. Three at most.',km:'ចុច ☆ ក្បែរកិច្ចការ។ វាចូល «៣ សំខាន់បំផុតសប្តាហ៍នេះ»។ ច្រើនបំផុតបី។'},
  eStarNone:{en:'Add a task first, then tap the ☆ beside it. It joins “My top 3 this week”.',km:'បន្ថែមកិច្ចការសិន រួចចុច ☆ ក្បែរវា។ វាចូល «៣ សំខាន់បំផុតសប្តាហ៍នេះ»។'}
};
function gu_(k, v){ var x=GU_TX[k]||{en:k}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
/* The later in a path, the nearer the place; ☰ comes first, so there is always a way there whatever My Home looks like (the Beta view's four
   boxes have no "All tasks": GP Tasks is the box 'tasks', or 'rocks' once Projects is on). */
var GU_MENU=[['#menuBtn','menu']], GU_MENTOR=GU_MENU.concat([['[data-qago="mentor"]','mMentor'],['[data-menu-item="mentor"]','mMentor']]),
  GU_TASKS=GU_MENU.concat([['[data-hmw="rocks"], [data-qago="caltasks"], [data-menu-item="caltasks"]','tBox'],['[data-hmw="tasks"]','tBox'],['#hmAllTasks','tAll']]);
var GU_GOALS='#sec-goals, #hmFull[data-hmfull="goals"] .card';
function guAskEnd_(){ return S.view==='oneonone' || (S.view==='mentor' && !S.mentee && !guSeen_('#myMentorCard [data-request121]')); }
function guAskSay_(){ return S.view==='oneonone' ? 'eAsk' : !S.me.mentorId ? 'eAskNo' : S.me.mentorStatus && S.me.mentorStatus!=='approved' ? 'eAskWait' : 'eAskHas'; }
function guTasksOpen_(){ return S.view==='tasks' || S.view==='projects' || S.view==='gp4'; }
/* a step: path = [[selector, what to say], …] from My Home on; end() = they are where it is done (ring on endAt when it is there) */
var GUIDE=[
  { id:'people', ic:'🤝', steps:[
    { id:'mentor', path:GU_MENTOR, end:function(){ return S.view==='mentor'; }, endAt:'#myMentorCard, #mentorPickProfile', say:'eMentor' },
    { id:'askmentor', path:[['nav.bottom [data-tab="profile"]','tProfile']], end:function(){ return S.view==='profile'; }, endAt:'#p_mentor', say:'ePick' },
    { id:'oneonone', path:GU_MENTOR.concat([['#myMentorCard [data-request121]','tAsk']]), end:guAskEnd_, endAt:'#ooSteps, #myMentorCard, #mentorPickProfile', say:guAskSay_ } ] },
  { id:'week', ic:'📅', steps:[
    { id:'goals', path:[['[data-hmw="goals"]','tGoals']], end:function(){ return S.view==='week' && !!guSeen_(GU_GOALS); }, endAt:GU_GOALS, say:'eGoals' },
    { id:'sched', path:GU_MENU.concat([['[data-menu-item="sched"]','mSched']]), end:function(){ return S.view==='sched'; }, endAt:'.campusSeg:has([data-schedkind])', say:'eSched' } ] },
  { id:'base', ic:'🏠', steps:[
    { id:'team', path:[['nav.bottom [data-tab="team"]','tTeam'],['[data-teammode="org"]','tOrg']], end:function(){ return S.view==='team' && S.teamMode==='org'; }, endAt:'', say:'eOrg' },
    { id:'leave', path:[['[data-qago="leave"], [data-menu-item="leave"]:not([hidden])','tLeave']], end:function(){ return S.view==='leave'; }, endAt:'#lv_from', say:'eLeave' } ] },
  { id:'tasks', ic:'✅', steps:[
    { id:'task', path:GU_TASKS.concat([['#gdTabs [data-gdv="inbox"]:not(.on)','tInbox'],['#gdPlus[data-gda="quick"], #gtAdd, #g4Plus','tPlus']]), end:function(){ return guTasksOpen_() && !!guSeen_('#gdQ, #gptAddInput'); }, endAt:'#gdQ, #gptAddInput', say:'eTask' },
    { id:'project', path:GU_TASKS.concat([['#gdTabs [data-gdv="projects"], [data-pjpart="projects"], [data-g4part="rp"]','tProj']]), end:function(){ return (S.view==='tasks' && S.gd && S.gd.v==='projects' && typeof gdOn_==='function' && gdOn_()) || S.view==='projects' || (S.view==='gp4'); }, endAt:'.gdCol:not(.gdGuCol), .gdAc:not(.gdGuAc), .gdKc:not(.gdGuKc)', say:'eProj', sayNone:'eProjNone' },
    { id:'top3', path:GU_TASKS.concat([['#gdTabs [data-gdv="inbox"]:not(.on)','tInbox']]), end:function(){ return guTasksOpen_() && !guSeen_('#gdTabs [data-gdv="inbox"]:not(.on)'); }, endAt:'[data-gda="star"], [data-g4goal]', say:'eStar', sayNone:'eStarNone' } ] }
];
S.guide=null;   // {id} while a step is being shown
/* In beta (Uriah, Dec 2026: "beta the app guide … it doesn't really work very well yet"): only while the part 'guide' is on. */
function guOn_(){ return !!(typeof featureOn_==='function' && featureOn_('guide') && S.me && S.me.id && S.auth && S.auth.user && !S.guest && !S.student && !S.board && !S.teamApp && !S.demo && !S.awaiting && !S.stuPreview && !S.tappPreview && !S.setupNow && !(typeof gpTasksApp_==='function' && gpTasksApp_()) &&
  !(typeof setupWanted_==='function' && setupWanted_()) && (!navigator.webdriver || lsGet('gp-guide-test'))); }
function guSteps_(){ var a=[]; GUIDE.forEach(function(c){ c.steps.forEach(function(s){ a.push(s); }); }); return a; }
function guStep_(id){ return guSteps_().filter(function(s){ return s.id===id; })[0]||null; }
function guLocal_(){ try{ var d=JSON.parse(lsGet('gp-guide')||'null'); return d && S.auth && d.u===S.auth.user ? d : null; }catch(e){ return null; } }
function guDoneMap_(){ var m={}, a=(S.me && S.me.guide && S.me.guide.done)||{}, l=guLocal_(); Object.keys(a).forEach(function(k){ m[k]=1; }); if(l) (l.done||[]).forEach(function(k){ m[k]=1; }); return m; }
function guCount_(){ var m=guDoneMap_(); return guSteps_().filter(function(s){ return m[s.id]; }).length; }
function guNext_(){ var m=guDoneMap_(); return guSteps_().filter(function(s){ return !m[s.id]; })[0]||null; }
function guSave_(){ var m=guDoneMap_(), ids=Object.keys(m), u=S.auth.user; lsSet('gp-guide', JSON.stringify({ u:u, done:ids, hide:(guLocal_()||{}).hide||'' }));
  run('guideSave',[u, S.auth.pin, ids],function(d){ if(d && d.ok && d.guide && S.me && S.auth && S.auth.user===u) S.me.guide=d.guide; }, function(){}); }
function guSeen_(sel){ if(!sel) return null; var l=document.querySelectorAll(sel), i, b; for(i=0; i<l.length; i++){ b=l[i].getBoundingClientRect(); if(b.width>4 && b.height>4 && !l[i].closest('[hidden]')) return l[i]; } return null; }

/* ---------- the page and the card ---------- */
/* The guide lives in GP Tasks, not on My Home (Andrew, 30 Dec 2026: "move it into GP Tasks, in the projects, like a rock … and in the Inbox as
   well, right underneath my top 3 … make it kind of flow together"). In Projects it is drawn as the first rock, its steps still to do as its
   tasks (Board guProjCol_, List guProjLine_, Kanban guKanCard_); in the Inbox one line with the next step (guInboxHtml_). Only drawn: it is no
   rock in the store, so nothing counts it. Its ring fills a little with each step, from where it was last drawn. */
var _guWas=null, _guWasT=null;
function guRing_(size){
  var n=guCount_(), m=guSteps_().length, C=113.1, from=C*(1-(_guWas===null ? n : _guWas)/m), to=C*(1-n/m);
  if(_guWas===null) _guWas=n; else if(_guWas!==n && !_guWasT) _guWasT=setTimeout(function(){ _guWasT=null; _guWas=guCount_(); }, 1500);
  return '<span class="guRing'+(n ? '' : ' none')+'" style="width:'+size+'px;height:'+size+'px;--ga:'+from.toFixed(1)+';--gb:'+to.toFixed(1)+'" role="img" aria-label="'+esc(gu_('of',{ n:n, m:m }))+'"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="f" cx="22" cy="22" r="18" transform="rotate(-90 22 22)"/></svg><b>'+n+'<i>/'+m+'</i></b></span>';
}
/* the steps still to do, as a rock's open tasks: a tap on the words is Show me, the circle ticks it off */
function guStepsHtml_(){ var done=guDoneMap_(), nx=guNext_(); return guSteps_().filter(function(s){ return !done[s.id]; }).map(function(s){ var n=esc(gu_('s_'+s.id));
  return '<div class="gdTask p4 guLn'+(nx===s ? ' nx' : '')+'" data-guln="'+s.id+'"><button class="gdCk" data-gu="tick|'+s.id+'" role="checkbox" aria-checked="false" aria-label="'+n+'"></button><button class="gdB" data-gu="show|'+s.id+'"><span class="gdT">'+n+'</span></button>'+(nx===s ? '<button class="gdPill pri sm" data-gu="show|'+s.id+'">▶ '+esc(gu_('show'))+'</button>' : '')+'</div>'; }).join(''); }
function guTitle_(){ return '🪨 '+esc(gu_('title')); }
function guRkSub_(){ return '<em>'+esc(gd_('onlyYou'))+'</em> · '+esc(gd_('dOfN',{ d:guCount_(), n:guSteps_().length })); }
function guProjCol_(){ return '<section class="gdCol rk gdD-me gdGuCol" id="gdGuide"><button class="gdColH guColH" data-gu="open"><span><b>'+guTitle_()+'</b><small>'+guRkSub_()+'</small></span>'+guRing_(44)+'</button><div class="gdColB">'+guStepsHtml_()+'</div></section>'; }
function guProjLine_(){ var o=!!S.guList; return '<section class="gdAc gdD-me gdGuAc'+(o ? ' open' : '')+'" id="gdGuide"><button class="gdAcH" data-gu="list" aria-expanded="'+o+'"><span class="b"><b>'+guTitle_()+'</b><small>'+guRkSub_()+'</small></span>'+guRing_(40)+'<span class="cv" aria-hidden="true">▾</span></button>'+
  (o ? '<div class="gdAcB">'+guStepsHtml_()+'<div class="gdAcF"><span></span><button class="linkbtn inline" data-gu="open">'+esc(gd_('details'))+' ›</button></div></div>' : '')+'</section>'; }
function guKanCard_(){ return '<div class="leadCard gdKc gdD-me gdGuKc" id="gdGuide" data-gu="open" role="button" tabindex="0"><div class="leadTitle">'+esc(gu_('title'))+'</div><small>'+guCount_()+'/'+guSteps_().length+'</small></div>'; }
function guInboxHtml_(){ var nx=guNext_(); if(!nx || lsGet('gp-gd-noguide')===S.auth.user) return '';
  return '<div class="guIn" id="guIn"><button class="guInB" data-gu="show|'+nx.id+'">'+guRing_(40)+'<span class="b"><b>'+guTitle_()+'</b><small>'+esc(gu_('next',{ t:gu_('s_'+nx.id) }))+'</small></span><span class="guGo" role="img" aria-label="'+esc(gu_('show'))+'">▶</span></button><button class="guInX" data-gu="hide" aria-label="'+esc(gu_('hide'))+'">✕</button></div>'; }
function guideHtml_(){
  var n=guCount_(), m=guSteps_().length, done=guDoneMap_(), op=(S.guOpen=S.guOpen||{}), nx=guNext_();
  var h='<div id="guPage"><button class="linkbtn" data-gu="back" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(gu_(S.guFrom==='inbox' ? 'backIn' : 'back'))+'</button><div class="guTop">'+guRing_(64)+'<h2 class="guH">🪨 '+esc(gu_('title'))+'</h2></div><p class="sub">'+esc(gu_('sub',{n:n, m:m}))+'</p>';
  GUIDE.forEach(function(c, ci){
    var d=c.steps.filter(function(s){ return done[s.id]; }).length, open=op[c.id]!==undefined ? op[c.id] : (nx ? c.steps.indexOf(nx)>-1 : ci===0);
    h+='<section class="guCh'+(d===c.steps.length ? ' full' : '')+'" data-guch="'+c.id+'"><button class="guChH" data-gu="ch|'+c.id+'" aria-expanded="'+(open?'true':'false')+'"><span>'+c.ic+' '+(ci+1)+'. '+esc(gu_('c_'+c.id))+'</span><span class="guChN">'+esc(gu_('of',{n:d, m:c.steps.length}))+' '+(open?'▾':'▸')+'</span></button>';
    if(open) c.steps.forEach(function(s){ h+='<div class="guStep'+(done[s.id] ? ' done' : '')+'" data-gustep="'+s.id+'"><button class="guTick" data-gu="tick|'+s.id+'" role="checkbox" aria-checked="'+(done[s.id]?'true':'false')+'" aria-label="'+esc(gu_('s_'+s.id))+'">'+(done[s.id] ? '✓' : '')+'</button>'+
      '<button class="guStepT" data-gu="show|'+s.id+'"><b>'+esc(gu_('s_'+s.id))+'</b><small>'+esc(gu_('w_'+s.id))+'</small></button><button class="btn small'+(done[s.id] ? ' ghost' : '')+' guShow" data-gu="show|'+s.id+'">▶ '+esc(gu_('show'))+'</button></div>'; });
    h+='</section>'; });
  return h+'</div>';
}
/* ---------- the ring ---------- */
var _guT=null;
function guShow_(id){ var s=guStep_(id); if(!s) return; S.guide={ id:id }; S.gptOpen=null; S.menuOpen=false; S.bellOpen=false; if(typeof renderMenu==='function') renderMenu();
  if(S.gd){ S.gd.v='inbox'; S.gd.at=''; S.gd.iv='today'; S.gd.sheet=null; } if(typeof evSheetClose_==='function') evSheetClose_(); guHome_(); guWatch_(); }
function guHome_(){ S.profile=null; S.mentee=null; S.hmOpen=null; S.gptHw=false; S.pjHw=false; S.wk=''; S.view='week'; render(); window.scrollTo(0,0); }
function guStop_(){ S.guide=null; clearInterval(_guT); _guT=null; var r=document.getElementById('guideRing'); if(r) r.remove(); }
function guWatch_(){ if(!_guT) _guT=setInterval(guDraw_, 350); guDraw_(); }
function guFind_(){   // {el, say, end}
  var G=S.guide, s=G && guStep_(G.id), i, el; if(!s) return null;
  if(s.end()){ el=guSeen_(s.endAt); return { el:el, say:(!el && s.sayNone) ? s.sayNone : typeof s.say==='function' ? s.say() : s.say, end:true }; }
  for(i=s.path.length-1; i>=0; i--){ el=guSeen_(s.path[i][0]); if(el) return { el:el, say:s.path[i][1], i:i }; }
  return null;
}
function guDraw_(){
  var G=S.guide, root=document.getElementById('guideRing'); if(!G || !S.auth || !S.auth.user || !S.me){ if(G || root) guStop_(); return; }
  var s=guStep_(G.id), f=guFind_(), all=guSteps_(), b, key;
  if(G.after){ key='after|'+G.after+'|'+guCount_(); var nx=guNext_();
    b='<p>'+esc(nx ? gu_('ticked',{n:guCount_(), m:all.length, t:gu_('s_'+nx.id)}) : gu_('allDone'))+'</p><div class="learnBtns">'+(nx ? '<button class="btn small" data-gu="show|'+nx.id+'">▶ '+esc(gu_('show'))+'</button>' : '')+'<button class="btn small ghost" data-gu="open">'+esc(gu_('open'))+'</button></div>'; f=null; }
  else { key=G.id+'|'+(f ? (f.end ? 'end' : f.i)+'|'+f.say : 'lost');
    b='<b>'+esc(gu_('s_'+s.id))+'</b><p>'+(f && f.end && !/^eAsk(No|Wait)$/.test(f.say) ? '<strong>'+esc(gu_('found'))+'</strong> ' : '')+esc(gu_(f ? f.say : 'lost'))+'</p><div class="learnBtns">'+
      (f && f.end ? '<button class="btn small" data-gu="done|'+s.id+'">'+esc(gu_('done'))+'</button>' : (f ? '' : '<button class="btn small" data-gu="show|'+s.id+'">'+esc(gu_('home'))+'</button>')+'<button class="btn small ghost" data-gu="done|'+s.id+'">'+esc(gu_('know'))+'</button>')+'</div>'; }
  if(!root){ root=document.createElement('div'); root.id='guideRing'; root.className='guRingRoot'; root.innerHTML='<div class="learnRing" hidden></div><div class="learnBox" role="status"></div>'; document.body.appendChild(root); }
  var ring=root.firstChild, box=root.lastChild;
  key+='|'+LANG; if(root.getAttribute('data-k')!==key){
    root.setAttribute('data-k', key); root.setAttribute('data-gukey', G.id); root.setAttribute('data-gusay', f ? f.say : ''); root.setAttribute('data-guend', f && f.end ? '1' : '');
    G.at=Date.now(); G.hands=false; G.mini=false;
    box.innerHTML='<button class="learnX" data-gu="stop" aria-label="'+esc(gu_('stop'))+'">✕</button>'+b;
    if(f && f.el){ var r0=f.el.getBoundingClientRect(); if(r0.top<60 || r0.top>window.innerHeight*0.7) guTo_(f.el); }
  }
  /* the page can still be filling in: what the ring is on is brought back into sight, until they have touched the page themselves */
  if(f && f.el && !G.hands && Date.now()-G.at<5000){ var r1=f.el.getBoundingClientRect(); if(r1.bottom<70 || r1.top>window.innerHeight-90) guTo_(f.el); }
  box.classList.toggle('mini', !!(G.mini && f && f.end));
  if(f && f.el){ var r=f.el.getBoundingClientRect(), h=window.innerHeight, top=Math.max(4, r.top-6), bot=Math.min(h-4, r.bottom+6);
    ring.hidden=bot-top<8; ring.style.cssText='top:'+top+'px;left:'+Math.max(4, r.left-6)+'px;width:'+Math.min(window.innerWidth-8, r.width+12)+'px;height:'+(bot-top)+'px';
    box.classList.toggle('up', (Math.max(0, r.top)+Math.min(h, r.bottom))/2>h*0.5 || document.body.classList.contains('kbOpen')); }
  else { ring.hidden=true; box.classList.remove('up'); }
}
function guTo_(el){ el.scrollIntoView({ block:el.getBoundingClientRect().height>window.innerHeight*0.5 ? 'start' : 'center' }); }
/* the ring stays on what it marks as the page moves; and once they start doing the thing, the box shrinks to one line so it covers no field */
var _guRaf=0;
document.addEventListener('scroll', function(){ if(S.guide && !_guRaf) _guRaf=requestAnimationFrame(function(){ _guRaf=0; guDraw_(); }); }, { capture:true, passive:true });
document.addEventListener('pointerdown', function(e){ var G=S.guide; if(!G || (e.target.closest && e.target.closest('#guideRing'))) return; G.hands=true; if(!G.after && !G.mini){ var r=document.getElementById('guideRing'); if(r && r.getAttribute('data-guend')==='1'){ G.mini=true; guDraw_(); } } }, { capture:true, passive:true });
function guMark_(id, on){
  var l=guLocal_()||{ u:S.auth.user, done:[] }, m=guDoneMap_(); if(on) m[id]=1; else delete m[id];
  if(S.me.guide && S.me.guide.done && !on) delete S.me.guide.done[id];
  lsSet('gp-guide', JSON.stringify({ u:S.auth.user, done:Object.keys(m), hide:l.hide||'' })); guSave_();
}
function guDone_(id){
  var was=guDoneMap_()[id]; guMark_(id, true); if(was) return;
  var ch=GUIDE.filter(function(c){ return c.steps.some(function(s){ return s.id===id; }); })[0], m=guDoneMap_(), full=ch.steps.every(function(s){ return m[s.id]; }), all=!guNext_();
  if(full || all){ if(typeof gpConfetti==='function') gpConfetti(); S.guCheer={ t:all ? gu_('allDone') : gu_('chDone',{t:gu_('c_'+ch.id)}), s:all ? gu_('allSub') : gu_('chSub') }; guCheerDraw_(); }
}
function guCheerDraw_(){ var r=document.getElementById('guCheer'); if(r) r.remove(); if(!S.guCheer) return;
  r=document.createElement('div'); r.id='guCheer'; r.innerHTML='<div class="guCheerScrim" data-gu="cheer"></div><div class="guCheerBox" role="dialog" aria-modal="true"><div class="guCheerIc">🎉</div><b>'+esc(S.guCheer.t)+'</b><p>'+esc(S.guCheer.s)+'</p><button class="btn" data-gu="cheer">'+esc(gu_('go'))+'</button></div>'; document.body.appendChild(r); }
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-gu]') : null; if(!b || !S.me || !S.auth) return;
  e.preventDefault(); e.stopPropagation(); if(typeof gpTap==='function') gpTap(); var a=b.getAttribute('data-gu').split('|');
  if(a[0]==='show') guShow_(a[1]);
  else if(a[0]==='stop') guStop_();
  else if(a[0]==='open'){ S.guFrom=S.view==='tasks' && S.gd && S.gd.v==='inbox' ? 'inbox' : 'projects'; guStop_(); S.view='guide'; render(); window.scrollTo(0,0); }
  else if(a[0]==='back') gdGo_(S.guFrom==='inbox' ? 'today' : 'projects');
  else if(a[0]==='ch'){ var o=(S.guOpen=S.guOpen||{}), was=b.getAttribute('aria-expanded')==='true'; o[a[1]]=!was; render(); }
  else if(a[0]==='tick'){ if(guDoneMap_()[a[1]]) guMark_(a[1], false); else guDone_(a[1]); render(); }
  else if(a[0]==='done'){ guDone_(a[1]); if(S.guide){ S.guide.after=a[1]; var rr=document.getElementById('guideRing'); if(rr) rr.removeAttribute('data-k'); guDraw_(); } if(S.view==='week' || S.view==='guide' || S.view==='tasks' || S.view==='projects') render(); }
  else if(a[0]==='hide'){ lsSet('gp-gd-noguide', S.auth.user); showMsg(gu_('hid')); render(); }   // out of the Inbox; it stays in Projects
  else if(a[0]==='list'){ S.guList=!S.guList; render(); }
  else if(a[0]==='cheer'){ S.guCheer=null; guCheerDraw_(); }
}, true);
