/* ==================== The department meeting — beta part 'deptmeet' (Dec 2026, Uriah) ====================
   "Make department meetings in the department directors tabs for their ministries to run a mini eos." The leadership meeting's
   seven parts (27-meeting.js), in 30, 45 or 60 minutes, for a department's director and the leaders of its ministries.
   **Nothing here is a copy** (Uriah: "make sure they're linked"): the rocks are the Rocks tab's (S.rocks, saveRock), the issues are
   the Issues page's (71-projects.js) — ↑ puts one on Campus Leadership's agenda, and what they decide is read back here — the
   numbers are the director's own scorecard (a ⭐ one is on leadership's too), the tasks are GP Tasks. api.js "The department meeting".
   - Where: a department director's My Ministry → Department (the `dmeet` tab / icon), or that director's board through Switch ▾;
     Campus Leadership's Meeting → Department meetings; a ministry leader's own ministry page (dmWayInHtml_). `S.view='deptmeet'` on its own.
   - The director runs it; ministry leaders follow on their phones, add headlines, issues and tasks, and rate it.
   One listener on the document for the taps; typing is kept in S.dm.t and never redraws. Words inline {en, km} (drafts). */
var DM_TX={
  tab:{en:'Department',km:'ផ្នែក'}, title:{en:'{d} meeting',km:'ប្រជុំ{d}'}, all:{en:'Department meetings',km:'ប្រជុំតាមផ្នែក'}, pick:{en:'Each department’s weekly meeting. Tap one to open it.',km:'ប្រជុំប្រចាំសប្តាហ៍របស់ផ្នែកនីមួយៗ។ ចុចមួយដើម្បីបើក។'},
  wayIn:{en:'{d} meeting',km:'ប្រជុំ{d}'}, going:{en:'Going on now',km:'កំពុងដំណើរការ'}, every:{en:'Every {day} · {n} minutes',km:'រៀងរាល់{day} · {n} នាទី'}, last:{en:'Last time: {d}',km:'លើកមុន៖ {d}'}, never:{en:'No meeting yet',km:'មិនទាន់មានប្រជុំ'},
  start:{en:'Start the meeting',km:'ចាប់ផ្តើមប្រជុំ'}, dirStarts:{en:'Your director starts the meeting. You can add issues and headlines any day.',km:'នាយកផ្នែកជាអ្នកចាប់ផ្តើមប្រជុំ។ អ្នកអាចបន្ថែមបញ្ហា និងដំណឹងបានគ្រប់ថ្ងៃ។'},
  linked:{en:'These are the same rocks, issues, numbers and tasks you already use. Change one here and it changes everywhere.',km:'ទាំងនេះជាថ្មធំ បញ្ហា លេខ និងកិច្ចការដដែលដែលអ្នកប្រើរួចហើយ។ កែនៅទីនេះ វាកែនៅគ្រប់កន្លែង។'},
  set:{en:'Day and length',km:'ថ្ងៃ និងរយៈពេល'}, day:{en:'We meet every',km:'យើងប្រជុំរៀងរាល់'}, len:{en:'How long',km:'រយៈពេលប៉ុន្មាន'}, minN:{en:'{n} min',km:'{n} នាទី'},
  who:{en:'Who is in it',km:'អ្នកចូលរួម'}, dir:{en:'Director',km:'នាយក'}, noLead:{en:'No leader yet: {m}',km:'មិនទាន់មានអ្នកដឹកនាំ៖ {m}'},
  checkin:{en:'Check-in',km:'សួរសុខទុក្ខ'}, score:{en:'Scorecard',km:'តារាងពិន្ទុ'}, rocks:{en:'Rocks',km:'ថ្មធំ'}, headlines:{en:'Headlines',km:'ដំណឹង'}, todos:{en:'Tasks',km:'កិច្ចការ'}, issues:{en:'Issues',km:'បញ្ហា'}, wrap:{en:'Wrap up',km:'បញ្ចប់'}, past:{en:'Past meetings',km:'ប្រជុំមុនៗ'},
  h_checkin:{en:'One piece of good news each.',km:'ដំណឹងល្អមួយម្នាក់។'}, h_score:{en:'Say only “on track” or “off track”. Off track goes to Issues.',km:'និយាយតែ «ដើរតាមផែនការ» ឬ «មិនដើរតាមផែនការ»។ មិនដើរតាមផែនការ ដាក់ទៅបញ្ហា។'},
  h_rocks:{en:'Each rock: on track or off track. No stories yet.',km:'ថ្មធំនីមួយៗ៖ ដើរតាមផែនការ ឬមិនដើរតាមផែនការ។ កុំទាន់រៀបរាប់។'}, h_headlines:{en:'One line each: good news or hard news from your ministries.',km:'មួយបន្ទាត់ម្នាក់៖ ដំណឹងល្អ ឬដំណឹងពិបាកពីការបម្រើ។'},
  h_todos:{en:'Done or not done. We aim for nine in ten.',km:'រួច ឬមិនទាន់រួច។ យើងតម្រង់ ៩ ក្នុង ១០។'}, h_issues:{en:'Pick the three that matter most. Solve one, then the next.',km:'ជ្រើសបញ្ហាសំខាន់បំផុតបី។ ដោះស្រាយមួយ រួចទៅមួយទៀត។'},
  h_wrap:{en:'Read back the new tasks, then rate the meeting.',km:'អានកិច្ចការថ្មីៗឡើងវិញ រួចដាក់ពិន្ទុប្រជុំ។'},
  partN:{en:'Part {n} of 7',km:'ផ្នែកទី {n} នៃ 7'}, thisPart:{en:'This part',km:'ផ្នែកនេះ'}, whole:{en:'The whole meeting',km:'ប្រជុំទាំងមូល'}, next:{en:'Next: {p}',km:'បន្ទាប់៖ {p}'}, back:{en:'Back',km:'ថយក្រោយ'}, again:{en:'Check again',km:'ពិនិត្យម្តងទៀត'}, ledBy:{en:'Led by {n}',km:'ដឹកនាំដោយ {n}'},
  end:{en:'End the meeting',km:'បញ្ចប់ប្រជុំ'}, cancel:{en:'Started by mistake? Cancel it',km:'ចាប់ផ្តើមច្រឡំ? បោះបង់'}, cancelAsk:{en:'Cancel this meeting? No record is kept. Tasks and issues already changed stay as they are.',km:'បោះបង់ប្រជុំនេះ? គ្មានកំណត់ត្រាទេ។ កិច្ចការ និងបញ្ហាដែលបានកែរួច នៅដដែល។'},
  here:{en:'Who is here?',km:'តើអ្នកណានៅទីនេះ?'}, noScore:{en:'No numbers yet. They come from what your ministries count.',km:'មិនទាន់មានលេខ។ លេខមកពីអ្វីដែលការបម្រើរបស់អ្នករាប់។'}, scoreNote:{en:'Last week against the goal. ⭐ is also on the leadership team’s scorecard.',km:'សប្តាហ៍មុនធៀបនឹងគោលដៅ។ ⭐ ក៏នៅលើតារាងពិន្ទុរបស់ក្រុមដឹកនាំដែរ។'},
  people:{en:'Our people',km:'បុគ្គលិករបស់យើង'}, goal:{en:'goal',km:'គោលដៅ'}, noGoal:{en:'no goal yet',km:'មិនទាន់មានគោលដៅ'}, on:{en:'On track',km:'ដើរតាមផែនការ'}, off:{en:'Off track',km:'មិនដើរតាមផែនការ'}, onN:{en:'{d} of {n} on track',km:'{d} នៃ {n} ដើរតាមផែនការ'},
  toIssue:{en:'Add to issues',km:'បន្ថែមទៅបញ្ហា'}, didIssue:{en:'On the issues list',km:'នៅក្នុងបញ្ជីបញ្ហា'}, already:{en:'Already on the issues list',km:'មានក្នុងបញ្ជីបញ្ហារួចហើយ'}, offScore:{en:'Off track: {t}',km:'មិនដើរតាមផែនការ៖ {t}'}, notDone:{en:'Not done: {t}',km:'មិនទាន់រួច៖ {t}'},
  deptRocks:{en:'{d} — the whole department',km:'{d} — ផ្នែកទាំងមូល'}, noRocks:{en:'No rocks this quarter yet.',km:'មិនទាន់មានថ្មធំក្នុងត្រីមាសនេះ។'}, addRock:{en:'A rock for {d}',km:'ថ្មធំសម្រាប់{d}'},
  noHead:{en:'No headlines yet.',km:'មិនទាន់មានដំណឹង។'}, headPh:{en:'A headline, in one line',km:'ដំណឹងមួយបន្ទាត់'}, good:{en:'Good news',km:'ដំណឹងល្អ'}, hard:{en:'Hard news',km:'ដំណឹងពិបាក'}, add:{en:'Add',km:'បន្ថែម'}, remove:{en:'Remove',km:'យកចេញ'},
  lastTodos:{en:'Last week’s tasks',km:'កិច្ចការសប្តាហ៍មុន'}, noTodos:{en:'Nothing was due.',km:'គ្មានកិច្ចការដល់កំណត់។'}, doneN:{en:'{d} of {n} done',km:'រួច {d} នៃ {n}'}, laterN:{en:'{n} more not due yet',km:'{n} ទៀតមិនទាន់ដល់កំណត់'}, carry:{en:'One more week',km:'មួយសប្តាហ៍ទៀត'}, newTodo:{en:'A new task',km:'កិច្ចការថ្មី'}, todoPh:{en:'One action, one person, seven days',km:'សកម្មភាពមួយ មនុស្សម្នាក់ ប្រាំពីរថ្ងៃ'}, todoWho:{en:'Who does it?',km:'អ្នកណាធ្វើ?'}, todoIn:{en:'Added to GP Tasks',km:'បានបន្ថែមក្នុង GP Tasks'}, newN:{en:'New tasks · {n}',km:'កិច្ចការថ្មី · {n}'}, noNew:{en:'None yet.',km:'មិនទាន់មាន។'},
  ourIssues:{en:'Our issues',km:'បញ្ហារបស់យើង'}, noIssues:{en:'No open issues.',km:'គ្មានបញ្ហានៅបើកទេ។'}, issuePh:{en:'What is in the way?',km:'តើអ្វីកំពុងរារាំង?'}, rankHint:{en:'Tap the three that matter most, in order.',km:'ចុចបញ្ហាសំខាន់បំផុតបី តាមលំដាប់។'}, three:{en:'Three at a time. Tap one to take it off first.',km:'ម្តងបីប៉ុណ្ណោះ។ ចុចមួយដើម្បីដកចេញជាមុន។'}, workOn:{en:'Work on number 1',km:'ចាប់ផ្តើមលេខ 1'}, notToday:{en:'Not today',km:'មិនមែនថ្ងៃនេះ'},
  decidePh:{en:'We decided…',km:'យើងបានសម្រេច…'}, decided:{en:'Decided',km:'បានសម្រេច'}, toProject:{en:'Make it a project',km:'ធ្វើជាគម្រោង'}, toRock:{en:'Make it a rock',km:'ធ្វើជាថ្មធំ'}, toLead:{en:'↑ Leadership team',km:'↑ ក្រុមដឹកនាំ'}, or:{en:'or',km:'ឬ'},
  did_solved:{en:'Decided. On to the next.',km:'បានសម្រេច។ ទៅបញ្ហាបន្ទាប់។'}, did_project:{en:'It’s a project now',km:'ឥឡូវវាជាគម្រោង'}, did_rock:{en:'It’s a rock now',km:'ឥឡូវវាជាថ្មធំ'}, did_up:{en:'It’s on the leadership meeting’s agenda now',km:'ឥឡូវវានៅក្នុងរបៀបវារៈប្រជុំថ្នាក់ដឹកនាំ'},
  waitT:{en:'Pushed up to you ({n})',km:'បានបញ្ជូនមកអ្នក ({n})'}, waitS:{en:'Only you and the leadership team see these until you bring them in.',km:'មានតែអ្នក និងក្រុមដឹកនាំទេដែលឃើញ រហូតដល់អ្នកនាំវាចូលប្រជុំ។'}, bring:{en:'Bring it in',km:'នាំចូលប្រជុំ'}, unbring:{en:'Take it back out',km:'ដកចេញវិញ'}, from:{en:'from {m}',km:'ពី {m}'},
  upT:{en:'Sent to the leadership team',km:'បានបញ្ជូនទៅក្រុមដឹកនាំ'}, upOpen:{en:'On their agenda',km:'នៅក្នុងរបៀបវារៈរបស់ពួកគេ'}, upDone:{en:'They decided',km:'ពួកគេបានសម្រេច'}, upProject:{en:'They made it a project',km:'ពួកគេធ្វើវាជាគម្រោង'}, upRock:{en:'They made it a rock',km:'ពួកគេធ្វើវាជាថ្មធំ'}, settled:{en:'Settled today · {n}',km:'បានដោះស្រាយថ្ងៃនេះ · {n}'},
  rate:{en:'Rate the meeting, 1 to 10',km:'ដាក់ពិន្ទុប្រជុំ ១ ដល់ ១០'}, mine:{en:'My rating',km:'ពិន្ទុរបស់ខ្ញុំ'}, avg:{en:'Average {n}',km:'មធ្យម {n}'}, rateOf:{en:'{n}’s rating',km:'ពិន្ទុរបស់ {n}'},
  wrapT:{en:'That’s a wrap!',km:'ចប់ហើយ!'}, wrapS:{en:'{a} issues settled · {b} new tasks · {c} minutes',km:'ដោះស្រាយបញ្ហា {a} · កិច្ចការថ្មី {b} · {c} នាទី'}, ok:{en:'Done',km:'រួចរាល់'}, noPast:{en:'No meetings on record yet.',km:'មិនទាន់មានកំណត់ត្រាប្រជុំ។'}, minOf:{en:'{n} of {m} minutes',km:'{n} នៃ {m} នាទី'}, there:{en:'There: {n}',km:'អ្នកចូលរួម៖ {n}'},
  big3:{en:'Big 3',km:'ធំទាំង ៣'}, big3Now:{en:'⭐ Big 3 puts a task in that person’s three goals for this week.',km:'⭐ ធំទាំង ៣ ដាក់កិច្ចការទៅក្នុងគោលដៅបីរបស់អ្នកនោះសម្រាប់សប្តាហ៍នេះ។'}, big3Next:{en:'⭐ Big 3 puts a task in that person’s three goals for next week.',km:'⭐ ធំទាំង ៣ ដាក់កិច្ចការទៅក្នុងគោលដៅបីរបស់អ្នកនោះសម្រាប់សប្តាហ៍ក្រោយ។'},
  big3Full:{en:'They already have three goals that week. It stays in their tasks.',km:'គាត់មានគោលដៅបីរួចហើយសម្រាប់សប្តាហ៍នោះ។ វានៅតែមានក្នុងកិច្ចការរបស់គាត់។'}, big3Own:{en:'Give it to someone first.',km:'សូមប្រគល់ឱ្យនរណាម្នាក់ជាមុន។'},
  leave:{en:'Leave the page (the meeting keeps going)',km:'ចាកចេញពីទំព័រ (ប្រជុំនៅបន្ត)'},
  openN:{en:'{n} open',km:'{n} នៅបើក'}, thisWeek:{en:'{n} this week',km:'{n} សប្តាហ៍នេះ'}, back1:{en:'Department meetings',km:'ប្រជុំតាមផ្នែក'}, backMin:{en:'My Ministry',km:'ការបម្រើរបស់ខ្ញុំ'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}, noLoad:{en:'Couldn’t load the meeting.',km:'មិនអាចផ្ទុកប្រជុំបានទេ។'}, retry:{en:'Try again',km:'ព្យាយាមម្តងទៀត'}, no:{en:'This meeting is for the department’s director and ministry leaders.',km:'ប្រជុំនេះសម្រាប់នាយកផ្នែក និងអ្នកដឹកនាំការបម្រើ។'},
  failed:{en:'That didn’t save — try again.',km:'មិនបានរក្សាទុកទេ — សូមព្យាយាមម្តងទៀត។'}, need:{en:'Write it first.',km:'សូមសរសេរជាមុន។'}, needDec:{en:'Write what you decided first.',km:'សូមសរសេរអ្វីដែលបានសម្រេចជាមុន។'}, ended:{en:'The meeting has already ended.',km:'ប្រជុំបានបញ្ចប់រួចហើយ។'},
  fullRock:{en:'The department has all four rocks this quarter. Finish one, or make it a project.',km:'ផ្នែកមានថ្មធំគ្រប់បួនហើយក្នុងត្រីមាសនេះ។ បញ្ចប់មួយ ឬធ្វើវាជាគម្រោង។'}, gone:{en:'Someone already settled that one.',km:'មានគេដោះស្រាយវារួចហើយ។'}
};
var DM_PARTS=['checkin','score','rocks','headlines','todos','issues','wrap'], DM_IC={ checkin:'👋', score:'📊', rocks:'🪨', headlines:'📣', todos:'☑️', issues:'🗒️', wrap:'🏁', past:'🗂️' };
var DM_PEOPLE={ staff:'Staff', oo:'1-on-1s held', app:'Staff who used the app', goals:'Staff who set weekly goals' };
function dm_(k, p){ var x=DM_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
function dmOn_(){ return typeof featureOn_==='function' && featureOn_('deptmeet') && !!S.me && !S.guest && !S.student && !S.board && !S.teamApp && !gpTasksApp_() && !(typeof brOn_==='function' && brOn_()); }
function dmT_(){ return S.dm || (S.dm={ dept:null, d:null, err:'', t:{}, sec:'', kind:'good', work:'', who:{} }); }
function dmAllCan_(){ return !!(S.me && (S.me.isAdmin || (S.me.dept===BL_DEPT && S.me.ministry==='Campus Director'))); }
/* the departments whose ministries I lead */
function dmMine_(){ return ((S.me && S.me.leads)||[]).map(function(k){ return k.split('|')[0]; }).filter(function(d, i, a){ return d && d!==BL_DEPT && a.indexOf(d)===i; }); }
function dmFresh_(dept){ var T=dmT_(); T.demo=false; T.allLook=false; T.dept=dept; T.d=null; T.err=''; T.sec=''; T.work=''; T.done=null; T.set=false; }
function dmOpen_(dept){ dmFresh_(dept||''); S.view='deptmeet'; render(); window.scrollTo(0,0); }
function dmLoad_(){
  var T=dmT_(), want=T.dept; if(T.loading || T.demo) return; T.loading=true; T.err='';
  run('deptMeetGet',[S.auth.user,S.auth.pin,want],function(d){ T.loading=false; if(T.dept!==want){ render(); return; }
    if(d && d.ok) dmTake_(d); else T.err=dm_(d && d.err==='not_authorized' ? 'no' : 'noLoad'); render(); },
    function(){ T.loading=false; T.err=dm_('noLoad'); render(); });
}
function dmTake_(d){
  var T=dmT_(), was=T.d||{}; if(Array.isArray(d.rocks)) rocksTake_(d.rocks);
  if(!d.score && was.score && was.dept===d.dept) d.score=was.score;   // the numbers come with a full load only
  if(!d.look && was.look && was.dept===d.dept) d.look=was.look;
  if(d.dept && Array.isArray(S.deptMeet)) S.deptMeet.forEach(function(m){ if(m.dept===d.dept){ m.day=d.day; m.running=!!d.run; var l=(d.past||[])[(d.past||[]).length-1]; m.last=l ? l.date : m.last; } });   // My Home's card follows
  if(Array.isArray(d.goals)){ S.goals=d.goals; delete d.goals; }
  T.d=d; if(d.now) T.skew=Date.now()-Date.parse(d.now);
  if(T.work && !(d.issues||[]).some(function(i){ return i.id===T.work; })) T.work='';
}
function dmDo_(op, x, after){
  var T=dmT_(); if(T.demo){ dlDemoDo_(op, x, after); return; } if(T.busy) return; T.busy=true; var dept=T.dept;
  run('deptMeetDo',[S.auth.user,S.auth.pin,T.d.dept,op,x||{}],function(d){ T.busy=false; if(T.dept!==dept) return;
    if(d && d.ok){ dmTake_(d); if(op==='todo' || op==='tick' || op==='carry') S.gpt=null; if((op==='issue' || op==='bring') && S.pj) S.pj.d=null; if(op==='issue') S.lead=S.meet=null; if(after) after(d); }   // the pages these belong to ask again
    else { showMsg(dm_(d && d.err==='no_meeting' ? 'ended' : d && d.err==='dept_full' ? 'fullRock' : d && d.err==='goals_full' ? 'big3Full' : d && (d.err==='gone' || d.err==='not_found') ? 'gone' : d && d.err==='bad_decision' ? 'needDec' : 'failed')); if(d && (d.err==='no_meeting' || d.err==='gone' || d.err==='not_found')){ T.d=null; } }
    render(); },
    function(){ T.busy=false; showMsg(t('No connection — try again when you are online.')); render(); });
}
/* a problem from any part of the meeting, onto the department's one issues list */
function dmIssue_(title, note, after){
  var T=dmT_(), D=T.d; title=String(title||'').trim().slice(0,120); if(!title){ showMsg(dm_('need')); return; }
  if((D.issues||[]).some(function(i){ return i.title.toLowerCase()===title.toLowerCase(); })){ showMsg(dm_('already')); return; }
  if(T.demo){ dlDemoIssue_(title, note); showMsg(dm_('didIssue')); if(after) after(); render(); return; }
  if(T.busy) return; T.busy=true; if(!T.rid) T.rid=dmRid_();
  run('saveIssue',[S.auth.user,S.auth.pin,{ campus:D.campus, dept:D.dept, ministry:'', title:title, note:note||'', rid:T.rid }],function(d){ T.busy=false;
    if(d && d.ok){ T.rid=''; if(typeof pjTake_==='function') pjTake_(d); showMsg(dm_('didIssue')); if(after) after(); dmDoQuiet_(); } else showMsg(dm_('failed')); render(); },
    function(){ T.busy=false; showMsg(t('No connection — try again when you are online.')); render(); });
}
function dmDoQuiet_(){ var T=dmT_(); T.loading=false; dmLoad_(); }
function dmRid_(){ return Math.random().toString(36).slice(2, 10)+Date.now().toString(36); }

/* ---------- the pieces, the same in the meeting and between meetings ---------- */
function dmNum_(v){ return v==null ? '—' : typeof lmNum_==='function' ? lmNum_(v) : String(v); }
function dmHit_(r, v){ return (v==null || r.goal==null) ? null : (r.dir==='lte' ? v<=r.goal : v>=r.goal); }
function dmName_(r){ return r.kind==='metric' ? t(r.metric) : t(DM_PEOPLE[r.what]||r.what); }
function dmScoreSum_(){ var D=dmT_().d, sc=D.score||{ rows:[], weeks:[] }, w=(sc.weeks[1]||{}).key, n=0, on=0; sc.rows.forEach(function(r){ var h=dmHit_(r, r.vals[w]); if(h!=null){ n++; if(h) on++; } }); return { n:n, on:on }; }
function dmScoreHtml_(){
  var D=dmT_().d, sc=D.score||{ rows:[], weeks:[] }, w1=(sc.weeks[1]||{}).key, wk=sc.weeks.slice().reverse();
  if(!sc.rows.length) return '<div class="card" id="dmScore"><p class="sub" style="margin:0">'+esc(dm_('noScore'))+'</p></div>';
  return '<div class="card" id="dmScore"><p class="hint" style="margin:0 0 6px">'+esc(dm_('scoreNote'))+'</p>'+sc.rows.map(function(r, i){
    var v=r.vals[w1], h=dmHit_(r, v), nm=dmName_(r);
    return '<div class="lwoRow" data-dmscore="'+esc(r.key)+'"><div class="lwoRowTop"><span class="lwoRowName">'+(r.star?'⭐ ':'')+esc(nm)+'<small>'+esc((r.kind==='metric' ? t(r.ministry) : dm_('people'))+' · '+(r.goal==null ? dm_('noGoal') : dm_('goal')+' '+(r.dir==='lte'?'≤ ':'≥ ')+dmNum_(r.goal)))+'</small></span><b class="lwoRowVal">'+esc(dmNum_(v))+'</b>'+
      '<span class="lwoMark '+(h===true?'on':h===false?'off':'')+'" aria-label="'+esc(h==null ? '' : dm_(h?'on':'off'))+'">'+(h===true?'✓':h===false?'✗':'·')+'</span></div>'+
      '<span class="msStrip" aria-hidden="true">'+wk.map(function(w){ var x=r.vals[w.key], o=dmHit_(r, x); return '<i class="'+(o===true?'on':o===false?'off':x!=null?'had':'')+'"></i>'; }).join('')+'</span>'+
      (h===false ? '<button class="hospChip" data-dmoff="score|'+i+'">🗒️ '+esc(dm_('toIssue'))+'</button>' : '')+'</div>'; }).join('')+'</div>';
}
function dmRocks_(){ var D=dmT_().d, Q=rkQ_('now'); if(dmT_().demo) return dlDemoRocks_(); return rocksAll_().filter(function(r){ return r.campus===D.campus && r.dept===D.dept && r.year===Q.year && r.q===Q.q; }); }
function dmRocksHtml_(){
  var T=dmT_(), D=T.d, all=dmRocks_(), groups=[''], h='<div id="dmRocks">';
  all.forEach(function(r){ var m=r.ministry||''; if(groups.indexOf(m)<0) groups.push(m); });
  groups.sort(function(a, b){ return a==='' ? -1 : b==='' ? 1 : a.localeCompare(b); });
  groups.forEach(function(m){ var l=all.filter(function(r){ return (r.ministry||'')===m; }), can=!T.demo && rkCanWrite_(D.campus, D.dept, m);
    h+='<div class="card lmRockGroup" data-dmrocks="'+esc(m)+'"><div class="lmRowHead"><div class="goalCardTitle">'+esc(m ? t(m) : dm_('deptRocks',{d:t(D.dept)}))+'</div>'+(l.length ? '<span class="hint">'+esc(dm_('onN',{d:rkOnTrack_(l), n:l.length}))+'</span>' : '')+'</div>'+
      (l.length ? l.map(function(r){ return rockHtml_(r, { p:'rock', edit:can, meeting:true, who:true })+(r.status==='off' ? '<button class="hospChip" data-dmoff="rock|'+esc(r.id)+'">🗒️ '+esc(dm_('toIssue'))+'</button>' : ''); }).join('') : '<p class="sub" style="margin:0">'+esc(dm_('noRocks'))+'</p>')+
      (!m && can && l.length<4 ? '<div class="lmAddRow" style="margin-top:8px">'+dmIn_('rock', dm_('addRock',{d:t(D.dept)}), 120)+'<button class="btn small" data-dmgo="rockAdd">'+esc(dm_('add'))+'</button></div>' : '')+'</div>'; });
  return h+'</div>';
}
function dmIn_(k, ph, max){ return '<input type="text" data-dmt="'+k+'" maxlength="'+max+'" value="'+esc(dmT_().t[k]||'')+'" placeholder="'+esc(ph)+'" aria-label="'+esc(ph)+'">'; }
function dmHeadsHtml_(){
  var T=dmT_(), D=T.d, l=D.headlines||[];
  return (D.run ? dlLookHtml_() : '')+'<div class="card" id="dmHeads">'+(l.length ? l.map(function(x){ return '<div class="lmLine '+esc(x.kind)+'"><span aria-hidden="true">'+(x.kind==='hard'?'💔':'🎉')+'</span><span class="lmLineText">'+esc(x.text)+'<span class="lmLineBy"> — '+esc(firstName_(staffName_(x.by)||''))+'</span></span>'+
      '<button class="hospChip" data-dmoff="head|'+esc(x.id)+'" title="'+esc(dm_('toIssue'))+'" aria-label="'+esc(dm_('toIssue'))+'">🗒️</button>'+(D.canRun || x.by===S.me.id ? '<button class="lwDel" data-dmheaddel="'+esc(x.id)+'" aria-label="'+esc(dm_('remove'))+'">×</button>' : '')+'</div>'; }).join('') : '<p class="sub" style="margin:0 0 8px">'+esc(dm_('noHead'))+'</p>')+
    '<div class="leadFilters lmKind">'+['good','hard'].map(function(k){ return '<button class="leadSeg'+(T.kind===k?' on':'')+'" data-dmkind="'+k+'" aria-pressed="'+(T.kind===k)+'">'+(k==='good'?'🎉 ':'💔 ')+esc(dm_(k))+'</button>'; }).join('')+'</div>'+
    '<div class="lmAddRow">'+dmIn_('head', dm_('headPh'), 200)+'<button class="btn small" data-dmgo="headAdd">'+esc(dm_('add'))+'</button></div></div>';
}
function dmTeamPeople_(){ var D=dmT_().d, first=(D.team||[]).map(function(p){ return p.id; });
  return (S.roster||[]).filter(function(p){ return p.campus===D.campus; }).map(function(p){ var f=first.indexOf(p.id)>-1; return { id:p.id, name:p.name, sub:t(p.ministry||''), first:f, group:'' }; }).sort(function(a, b){ return (b.first-a.first) || String(a.name).localeCompare(String(b.name)); }); }
function dmTodoAddHtml_(k){
  var T=dmT_(); return '<div class="lmTodoAdd"><div class="lmAddRow">'+dmIn_(k, dm_('todoPh'), 200)+'<button class="btn small" data-dmtodo="'+k+'">'+esc(dm_('add'))+'</button></div>'+
    ppickHtml_({ key:'dm_'+k, people:dmTeamPeople_(), chosen:T.who[k] ? [T.who[k]] : [], multi:false, placeholder:dm_('todoWho'), onPick:function(id){ T.who[k]=id; render(); }, onRemove:function(){ T.who[k]=''; render(); } })+'</div>';
}
function dmTodosHtml_(){
  var D=dmT_().d, l=(D.todos||[]).filter(function(x){ return x.read; }), later=(D.todos||[]).filter(function(x){ return !x.read && !x.fresh; }).length, d=l.filter(function(x){ return x.done; }).length, pc=l.length ? Math.round(100*d/l.length) : null;
  return '<div class="card" id="dmTodos"><div class="lmRowHead"><div class="goalCardTitle">'+esc(dm_('lastTodos'))+'</div><b class="lmPct'+(pc==null ? '' : pc>=90 ? ' on' : ' off')+'">'+(pc==null ? '—' : esc(dm_('doneN',{d:d, n:l.length}))+' · '+pc+'%')+'</b></div>'+
    (l.length ? l.map(function(x){ return '<div class="lmTodo'+(x.done?' done':'')+'"><label class="leadTaskTick"><input type="checkbox" data-dmtick="'+esc(x.id)+'"'+(x.done?' checked':'')+'> <span>'+esc(x.title)+'</span></label><div class="leadTaskSub">'+(x.owner ? '👤 '+esc(firstName_(staffName_(x.owner)||'')) : '')+(x.due ? ' · 📅 '+esc(hospDate_(x.due)) : '')+'</div>'+
      (x.done ? '' : '<div class="lmTodoBtns"><button class="hospChip" data-dmcarry="'+esc(x.id)+'">↻ '+esc(dm_('carry'))+'</button><button class="hospChip" data-dmoff="todo|'+esc(x.id)+'">🗒️ '+esc(dm_('toIssue'))+'</button></div>')+'</div>'; }).join('') : '<p class="sub" style="margin:0">'+esc(dm_('noTodos'))+'</p>')+
    (later ? '<div class="hint" style="margin:8px 0 0">'+esc(dm_('laterN',{n:later}))+'</div>' : '')+'</div><div class="card"><div class="goalCardTitle" style="margin-bottom:6px">＋ '+esc(dm_('newTodo'))+'</div>'+dmTodoAddHtml_('todo')+'</div>';
}
function dmFrom_(i){ return i.ministry ? ' <span class="lmLineBy">'+esc(dm_('from',{m:t(i.ministry)}))+'</span>' : ''; }
function dmIssuesHtml_(){
  var T=dmT_(), D=T.d, r=D.run, l=D.issues||[], top=((r && r.top)||[]).filter(function(id){ return l.some(function(i){ return i.id===id; }); }), can=!!D.canRun, h='<div id="dmIssues">';
  var cur=can && T.work ? l.filter(function(i){ return i.id===T.work; })[0] : null;
  if(cur){
    h+='<div class="card dmWork" data-dmwork="'+esc(cur.id)+'"><h3 style="margin:0 0 4px">'+esc(cur.title)+'</h3>'+(cur.note ? '<p class="sub lmIssueNotes">'+esc(cur.note)+'</p>' : '')+dmFrom_(cur)+
      '<textarea data-dmt="dec" rows="3" maxlength="600" placeholder="'+esc(dm_('decidePh'))+'" aria-label="'+esc(dm_('decidePh'))+'">'+esc(T.t.dec||'')+'</textarea>'+dmTodoAddHtml_('itodo')+
      '<button class="btn" data-dmhow="solved">✓ '+esc(dm_('decided'))+'</button><div class="hint dmOr">'+esc(dm_('or'))+'</div><div class="dmHow"><button class="hospChip" data-dmhow="project">📁 '+esc(dm_('toProject'))+'</button><button class="hospChip" data-dmhow="rock">🪨 '+esc(dm_('toRock'))+'</button><button class="hospChip" data-dmhow="up">'+esc(dm_('toLead'))+'</button></div>'+
      '<button class="linkbtn inline" data-dmgo="workBack">← '+esc(dm_('notToday'))+'</button></div>';
  } else {
    h+='<div class="card"><div class="lmRowHead"><div class="goalCardTitle">'+esc(dm_('ourIssues'))+'</div><span class="hint">'+l.length+'</span></div>'+(r && can && l.length ? '<p class="hint" style="margin:0 0 6px">'+esc(dm_('rankHint'))+'</p>' : '')+
      (l.length ? l.map(function(i){ var n=top.indexOf(i.id), inner='<span class="lmRank">'+(n>-1 ? n+1 : '')+'</span><span class="lmIssueTitle">'+esc(i.title)+dmFrom_(i)+'</span>';
        return can ? '<button class="lmIssue'+(n>-1?' picked':'')+'" data-dmissue="'+esc(i.id)+'"'+(r ? ' aria-pressed="'+(n>-1)+'"' : '')+'>'+inner+'</button>' : '<div class="lmIssue">'+inner+'</div>'; }).join('') : '<p class="sub" style="margin:0 0 8px">'+esc(dm_('noIssues'))+'</p>')+
      (r && can && top.length ? '<button class="btn" data-dmgo="work">'+esc(dm_('workOn'))+'</button>' : '')+
      '<div class="lmAddRow" style="margin-top:10px">'+dmIn_('issue', dm_('issuePh'), 120)+'<button class="btn small" data-dmgo="issueAdd">'+esc(dm_('add'))+'</button></div></div>';
  }
  var W=D.waiting||[];
  if(W.length && !cur) h+='<div class="card" id="dmWaiting"><div class="goalCardTitle">'+esc(dm_('waitT',{n:W.length}))+'</div><p class="hint" style="margin:2px 0 6px">'+esc(dm_('waitS'))+'</p>'+W.map(function(i){ return '<div class="lmLine"><span class="lmLineText">'+esc(i.title)+dmFrom_(i)+'</span><button class="hospChip" data-dmbring="'+esc(i.id)+'">'+esc(dm_('bring'))+'</button></div>'; }).join('')+'</div>';
  if(r && r.solved.length) h+='<div class="card" id="dmSolved"><div class="goalCardTitle" style="margin-bottom:6px">✓ '+esc(dm_('settled',{n:r.solved.length}))+'</div>'+r.solved.map(dmSolvedLine_).join('')+'</div>';
  if((D.up||[]).length && !cur) h+='<div class="card" id="dmUp"><div class="goalCardTitle" style="margin-bottom:6px">↑ '+esc(dm_('upT'))+'</div>'+D.up.map(function(i){
    return '<div class="lmLine"><span class="lmLineText">'+esc(i.title)+'<br><small class="hint">'+(i.status==='open' ? esc(dm_('upOpen')) : '✅ '+esc(i.became==='rock' ? dm_('upRock') : i.became==='project' ? dm_('upProject') : dm_('upDone')+(i.decision ? ': '+i.decision : '')))+'</small></span></div>'; }).join('')+'</div>';
  return h+'</div>';
}
function dmSolvedLine_(x){ return '<div class="lmLine"><span class="lmLineText"><b>'+esc(x.title)+'</b> — '+(x.how==='project' ? '📁 '+esc(dm_('did_project')) : x.how==='rock' ? '🪨 '+esc(dm_('did_rock')) : x.how==='up' ? esc(dm_('toLead')) : esc(x.decision||''))+'</span></div>'; }
function dmCheckinHtml_(){
  var D=dmT_().d, here=D.run.present||[], l=(D.team||[]).slice(); here.forEach(function(id){ if(!l.some(function(p){ return p.id===id; })) l.push({ id:id, name:staffName_(id)||'—' }); });
  return '<div class="card" id="dmCheckin"><div class="goalCardTitle" style="margin-bottom:6px">'+esc(dm_('here'))+'</div><div class="chips">'+l.map(function(p){ var on=here.indexOf(p.id)>-1; return '<button class="hospChip'+(on?' on':'')+'" data-dmhere="'+esc(p.id)+'" aria-pressed="'+on+'"'+(D.canRun?'':' disabled')+'>'+(on?'✓ ':'')+esc(firstName_(p.name))+'</button>'; }).join('')+'</div></div>';
}
function dmWrapHtml_(){
  var D=dmT_().d, r=D.run, made=(D.todos||[]).filter(function(x){ return x.fresh; }), ids=Object.keys(r.ratings||{}), sum=ids.reduce(function(n, id){ return n+Number(r.ratings[id]); }, 0), my=Number((r.ratings||{})[S.me.id])||0;
  return '<div class="card" id="dmNew"><div class="goalCardTitle" style="margin-bottom:6px">☑️ '+esc(dm_('newN',{n:made.length}))+'</div>'+(made.length ? made.map(function(x){ return '<div class="lmLine"><span class="lmLineText">'+esc(x.title)+'<span class="lmLineBy"> — '+esc(firstName_(staffName_(x.owner)||'') || t('nobody yet'))+(x.due ? ' · '+esc(hospDate_(x.due)) : '')+'</span></span>'+(x.owner && (D.canRun || x.owner===S.me.id) ? big3Btn_('data-dmbig3', x.id, (D.big3||{})[x.id]) : '')+'</div>'; }).join('') : '<p class="sub" style="margin:0 0 6px">'+esc(dm_('noNew'))+'</p>')+(made.length ? '<p class="hint" style="margin:4px 0 8px">'+esc(dm_(D.big3Next ? 'big3Next' : 'big3Now'))+'</p>' : '')+dmTodoAddHtml_('wtodo')+'</div>'+
    '<div class="card" id="dmRate"><div class="lmRowHead"><div class="goalCardTitle">⭐ '+esc(dm_('rate'))+'</div><b>'+(ids.length ? esc(dm_('avg',{n:Math.round(sum/ids.length*10)/10})) : '—')+'</b></div><div class="lfRateRow" role="group" aria-label="'+esc(dm_('mine'))+'">'+[1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<button data-dmrate="'+n+'" class="lfRate'+(my===n?' on':'')+'" aria-pressed="'+(my===n)+'">'+n+'</button>'; }).join('')+'</div>'+
    (D.canRun ? (r.present||[]).filter(function(id){ return id!==S.me.id; }).map(function(id){ var nm=firstName_(staffName_(id)||'—'), v=(r.ratings||{})[id]; return '<div class="lmSetRow"><span>'+esc(nm)+'</span><select data-dmrateof="'+esc(id)+'" aria-label="'+esc(dm_('rateOf',{n:nm}))+'"><option value="">—</option>'+[1,2,3,4,5,6,7,8,9,10].map(function(n){ return '<option'+(Number(v)===n?' selected':'')+'>'+n+'</option>'; }).join('')+'</select></div>'; }).join('') : '')+'</div>';
}
function dmPastHtml_(){
  var l=(dmT_().d.past||[]).slice().reverse(); if(!l.length) return '<div class="card" id="dmPast"><p class="sub" style="margin:0">'+esc(dm_('noPast'))+'</p></div>';
  return '<div id="dmPast">'+l.map(function(p){ return '<details class="card lmPastItem"><summary><b>'+esc(hospDate_(p.date))+'</b> <span class="hint">· '+esc(dm_('minOf',{n:p.total, m:p.planned}))+(p.avg!=null ? ' · ⭐ '+p.avg : '')+(p.todo && p.todo.pct!=null ? ' · ☑️ '+p.todo.pct+'%' : '')+'</span></summary>'+
    '<p class="hint" style="margin:8px 0">'+esc(dm_('there',{n:(p.present||[]).map(firstName_).join(', ')||'—'}))+'</p>'+(p.solved||[]).map(dmSolvedLine_).join('')+(p.newTodos||[]).map(function(x){ return '<div class="lmLine"><span class="lmLineText">☑️ '+esc(x.text)+(x.owner ? ' — '+esc(firstName_(x.owner)) : '')+'</span></div>'; }).join('')+(p.headlines||[]).map(function(x){ return '<div class="lmLine"><span class="lmLineText">'+(x.kind==='hard'?'💔 ':'🎉 ')+esc(x.text)+'</span></div>'; }).join('')+'</details>'; }).join('')+'</div>';
}
function dmPartHtml_(k){ return k==='score' ? dmScoreHtml_()+(!dmT_().demo && typeof wscHtml_==='function' ? wscHtml_({ where:'dept', campus:dmT_().d.campus, only:dmT_().d.dept }) : '') : k==='rocks' ? dmRocksHtml_() : k==='headlines' ? dmHeadsHtml_() : k==='todos' ? dmTodosHtml_() : k==='issues' ? dmIssuesHtml_() : k==='past' ? dmPastHtml_() : k==='checkin' ? dmCheckinHtml_() : dmWrapHtml_(); }

/* ---------- the page ---------- */
function dmHtml_(dept, embed){
  var T=dmT_(); if(T.dept!==dept) dmFresh_(dept);
  if(T.d && !T.loading && !T.busy && !document.getElementById('deptMeet')) setTimeout(dmDoQuiet_, 0);   // coming back to it: the kept copy first, then as it is now
  var D=T.d, h='<div id="deptMeet" data-dmdept="'+esc(dept)+'">', multi=!dept;
  if(!embed && !(D && D.run)) h+='<button class="linkbtn" data-dmgo="'+(dept && T.from ? 'list' : 'min')+'" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(dm_(dept && T.from ? 'back1' : 'backMin'))+'</button>';
  if(!D){ if(!T.err && !T.loading && !S.bootStale) setTimeout(function(){ if(!dmT_().d && !dmT_().err) dmLoad_(); }, 0);
    return h+'<div class="card"><p class="sub" style="margin:0">'+esc(T.err || dm_('loading'))+'</p>'+(T.err ? '<button class="btn small" data-dmgo="retry" style="margin-top:10px">'+esc(dm_('retry'))+'</button>' : '')+'</div></div>'; }
  if(multi && !D.dept) return h+dmListHtml_(D)+'</div>';
  if(D.run){ setTimeout(dmTick_, 0); return h+dmRunHtml_(D)+'</div>'; }
  var past=(D.past||[]), last=past[past.length-1], tot=DM_PARTS.reduce(function(n, k){ return n+(D.minutes[k]||0); }, 0);
  if(T.sec) return h+'<div class="lmBackRow"><button class="linkbtn lmBack" data-dmsec="">← '+esc(dm_('title',{d:t(D.dept)}))+'</button><b>'+esc(dm_(T.sec))+'</b></div>'+dmPartHtml_(T.sec)+'</div>';
  if(T.done){ var p=past.filter(function(x){ return x.id===T.done; })[0]; if(p) h+='<div class="card dmDone" id="dmDone"><h3 style="margin:0 0 4px">🎉 '+esc(dm_('wrapT'))+'</h3><p style="margin:0 0 8px">'+esc(dm_('wrapS',{a:(p.solved||[]).length, b:(p.newTodos||[]).length, c:p.total}))+(p.avg!=null ? ' · ⭐ '+p.avg : '')+'</p><button class="btn small" data-dmgo="doneOk">'+esc(dm_('ok'))+'</button></div>'; }
  h+='<div class="card lmHead" id="dmHead"><b>🤝 '+esc(dm_('title',{d:t(D.dept)}))+(typeof betaTag_==='function' ? betaTag_('deptmeet') : '')+'</b><div class="hint" style="margin:2px 0 10px">'+esc(dm_('every',{day:t(LM_DAYS[D.day]), n:tot}))+(last ? ' · '+esc(dm_('last',{d:hospDate_(last.date)}))+(last.avg!=null ? ' ⭐ '+last.avg : '') : '')+'</div>'+
    (D.canRun ? '<button class="btn" data-dmgo="start">▶ '+esc(dm_('start'))+'</button><button class="linkbtn inline" data-dmgo="set">⚙️ '+esc(dm_('set'))+'</button>' : '<p class="sub" style="margin:0">'+esc(dm_('dirStarts'))+'</p>')+
    (T.set && D.canRun ? '<div class="dmSet" id="dmSet"><label class="f">'+esc(dm_('day'))+'</label><select data-dmset="day">'+LM_DAYS.map(function(d, i){ return '<option value="'+i+'"'+(D.day===i?' selected':'')+'>'+esc(t(d))+'</option>'; }).join('')+'</select><label class="f">'+esc(dm_('len'))+'</label><div class="leadFilters">'+[30,45,60].map(function(n){ return '<button class="leadSeg'+(D.len===n?' on':'')+'" data-dmlen="'+n+'" aria-pressed="'+(D.len===n)+'">'+esc(dm_('minN',{n:n}))+'</button>'; }).join('')+'</div></div>' : '')+(D.canRun && !past.length ? '<div class="dlTry" id="dlTry"><p class="hint">'+esc(dl_('practiceS'))+'</p><button class="btn small ghost" data-dlgo="practice">🎭 '+esc(dl_('practice'))+'</button></div>' : D.canRun && T.set ? '<button class="linkbtn inline" data-dlgo="practice">🎭 '+esc(dl_('practice'))+'</button>' : '')+'</div>'+dlLookHtml_();
  var ss=dmScoreSum_(), rs=dmRocks_(), td=(D.todos||[]).filter(function(x){ return x.read; }), say={ score:ss.n ? dm_('onN',{d:ss.on, n:ss.n}) : '—', rocks:rs.length ? dm_('onN',{d:rkOnTrack_(rs), n:rs.length}) : '—',
    issues:dm_('openN',{n:(D.issues||[]).length+(D.waiting||[]).length}), todos:td.length ? dm_('doneN',{d:td.filter(function(x){ return x.done; }).length, n:td.length}) : '—', headlines:dm_('thisWeek',{n:(D.headlines||[]).length}), past:String(past.length) };
  h+='<div class="card lmHub" id="dmHub">'+['score','rocks','issues','todos','headlines','past'].map(function(k){ return '<button class="lmHubRow" data-dmsec="'+k+'"><span class="lmHubIcon" aria-hidden="true">'+DM_IC[k]+'</span><span class="lmHubName">'+esc(dm_(k))+'</span><span class="lmHubSay">'+esc(say[k])+'</span><span class="lmHubGo" aria-hidden="true">›</span></button>'; }).join('')+'</div>';
  var led={}; (D.team||[]).forEach(function(p){ (p.mins||[]).forEach(function(m){ led[m]=1; }); });
  var none=Object.keys(getDepartments(D.campus)[D.dept]||{}).filter(function(m){ return !led[m]; });
  h+='<div class="card" id="dmTeam"><div class="goalCardTitle" style="margin-bottom:6px">'+esc(dm_('who'))+'</div>'+(D.team||[]).map(function(p){ return '<div class="lbWho"><span>'+esc(p.director ? dm_('dir') : (p.mins||[]).map(function(m){ return t(m); }).join(', '))+'</span><b>'+esc(p.name)+'</b></div>'; }).join('')+(none.length ? '<p class="hint" style="margin:6px 0 0">'+esc(dm_('noLead',{m:none.map(function(m){ return t(m); }).join(', ')}))+'</p>' : '')+'</div>';
  return h+'<p class="hint">🔗 '+esc(dm_('linked'))+'</p></div>';
}
function dmListHtml_(D){
  var order=Object.keys(getDepartments(D.campus)).filter(function(d){ return D.can[d]; }); Object.keys(D.can).forEach(function(d){ if(order.indexOf(d)<0) order.push(d); });
  return '<h2 style="margin:6px 0 4px">🤝 '+esc(dm_('all'))+(typeof betaTag_==='function' ? betaTag_('deptmeet') : '')+'</h2><p class="sub">'+esc(dm_('pick'))+'</p><div class="card lmHub" id="dmList">'+order.map(function(d){ var g=D.glance[d]||{}, l=g.last;
    return '<button class="lmHubRow" data-dmpick="'+esc(d)+'"><span class="lmHubName">'+esc(t(d))+'</span><span class="lmHubSay">'+esc(g.running ? '▶ '+dm_('going') : l ? hospDate_(l.date)+(l.avg!=null ? ' · ⭐ '+l.avg : '')+(l.todo!=null ? ' · ☑️ '+l.todo+'%' : '') : dm_('never'))+'</span><span class="lmHubGo" aria-hidden="true">›</span></button>'; }).join('')+'</div>';
}
function dmRunHtml_(D){
  var r=D.run, k=DM_PARTS[r.part]||'checkin', last=r.part===DM_PARTS.length-1;
  return '<div id="dmRun" class="lfRun" data-dmpartnow="'+k+'">'+(dmT_().demo ? '<div class="dlDemo" id="dlDemo"><span>🎭 '+esc(dl_('on'))+'</span><button class="hospChip" data-dlgo="stop">'+esc(dl_('stop'))+'</button></div>' : '<button class="linkbtn inline lfLeave" data-dmgo="leave">← '+esc(dm_('leave'))+'</button>')+'<div class="lmBar"><div class="lmBarTop"><span class="lmStep">'+esc(dm_('partN',{n:r.part+1}))+'</span><span class="lmClocks"><span class="lmClock" id="dmPartClock" title="'+esc(dm_('thisPart'))+'">0:00</span><span class="lmClock total" id="dmTotalClock" title="'+esc(dm_('whole'))+'">0:00</span></span></div>'+
    '<h3 class="lmRunTitle">'+DM_IC[k]+' '+esc(dm_(k))+'</h3><div class="lmDots">'+DM_PARTS.map(function(x, i){ return '<button class="lmDot'+(i===r.part?' on':i<r.part?' past':'')+'" data-dmpart="'+i+'" aria-label="'+esc(dm_(x))+'" title="'+esc(dm_(x))+'"'+(D.canRun?'':' disabled')+'>'+DM_IC[x]+'</button>'; }).join('')+'</div></div>'+
    '<div class="lmLedBy run">🎤 '+esc(dm_('ledBy',{n:staffName_(r.by)||'—'}))+' · <button class="linkbtn inline" data-dmgo="retry">↻ '+esc(dm_('again'))+'</button></div><p class="lfTag">'+esc(dm_('h_'+k))+'</p>'+dlSayHtml_(k)+dmPartHtml_(k)+
    (D.canRun ? '<div class="btnRow lmNav">'+(r.part>0 ? '<button class="btn ghost" data-dmpart="'+(r.part-1)+'">‹ '+esc(dm_('back'))+'</button>' : '')+(last ? '<button class="btn" data-dmgo="end">🏁 '+esc(dm_('end'))+'</button>' : '<button class="btn" data-dmpart="'+(r.part+1)+'">'+esc(dm_('next',{p:dm_(DM_PARTS[r.part+1])}))+' ›</button>')+'</div><div class="lmFoot"><button class="linkbtn inline teamDelete" data-dmgo="cancel">'+esc(dm_('cancel'))+'</button></div>' : '')+'</div>';
}
/* a meeting's task into its owner's big 3 — the same button in this meeting's wrap-up and the leadership one's (27-meeting.js) */
function big3Btn_(attr, id, on){ return '<button class="hospChip big3'+(on?' on':'')+'" '+attr+'="'+esc(id)+'" aria-pressed="'+!!on+'">⭐ '+esc(dm_('big3'))+(on?' ✓':'')+'</button>'; }
/* a way in for the ones who lead a ministry of the department, on that ministry's own page */
function dmWayInHtml_(sel){
  if(!dmOn_() || !sel || sel.dept===BL_DEPT || dmMine_().indexOf(sel.dept)<0) return '';
  return '<button class="linkbtn dmWayIn" id="dmWayIn" data-dmopen="'+esc(sel.dept)+'">🤝 '+esc(dm_('wayIn',{d:t(sel.dept)}))+' ›</button>';
}
/* the row in Campus Leadership's own meeting page, for whoever oversees them all */
function dmHubRowHtml_(){ return dmOn_() && dmAllCan_() ? '<button class="lmHubRow" data-dmopen=""><span class="lmHubIcon" aria-hidden="true">🤝</span><span class="lmHubName">'+esc(dm_('all'))+'</span><span class="lmHubSay"></span><span class="lmHubGo" aria-hidden="true">›</span></button>' : ''; }
function dmTick_(){
  var a=document.getElementById('dmPartClock'), b=document.getElementById('dmTotalClock'), T=S.dm; if(!a || !b || !T || !T.d || !T.d.run) return;
  var D=T.d, r=D.run, k=DM_PARTS[r.part], live=Math.max(0, (Date.now()-(T.skew||0)-Date.parse(r.partAt))/1000), sp=r.spent||{}, tot=live, plan=0;
  DM_PARTS.forEach(function(x){ tot+=Number(sp[x])||0; plan+=(D.minutes[x]||0)*60; }); var part=(Number(sp[k])||0)+live, pm=(D.minutes[k]||0)*60;
  a.textContent=lmClock_(part)+' / '+lmClock_(pm); a.classList.toggle('over', part>pm); b.textContent=lmClock_(tot)+' / '+lmClock_(plan); b.classList.toggle('over', tot>plan);
}
(function(){
  setInterval(dmTick_, 1000);
  /* another phone may have moved it on */
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='visible' && document.getElementById('dmRun') && !dmT_().busy) dmDoQuiet_(); });
  var at=function(e, a){ return e.target && e.target.closest ? e.target.closest('['+a+']') : null; };
  var party=function(){ try { gpConfetti(document.getElementById('deptMeet')); } catch(x){} };
  var todo=function(k){ var T=dmT_(), v=(T.t[k]||'').trim(); if(!v){ showMsg(dm_('need')); return; } if(!T.rid) T.rid=dmRid_();
    dmDo_('todo', { text:v, owner:T.who[k]||'', rid:T.rid }, function(){ T.rid=''; T.t[k]=''; T.who[k]=''; showMsg(dm_('todoIn')); }); };
  var go={
    leave:function(){ if(S.view==='deptmeet') S.view='ministry'; else { S.lwTab='base'; lwTabKeep_('base'); } render(); window.scrollTo(0,0); },
    retry:function(T){ if(T.d) dmDoQuiet_(); else { T.err=''; render(); } },
    min:function(){ S.view='ministry'; render(); window.scrollTo(0,0); }, list:function(T){ T.from=false; dmOpen_(''); },
    start:function(){ dmDo_('start', {}, function(){ window.scrollTo(0,0); }); },
    set:function(T){ T.set=!T.set; render(); }, doneOk:function(T){ T.done=null; render(); },
    headAdd:function(T){ var v=(T.t.head||'').trim(); if(!v){ showMsg(dm_('need')); return; } dmDo_('headline', { text:v, kind:T.kind }, function(){ T.t.head=''; }); },
    issueAdd:function(T){ dmIssue_(T.t.issue, '', function(){ T.t.issue=''; }); },
    rockAdd:function(T){ var v=(T.t.rock||'').trim(), Q=rkQ_('now'); if(!v){ showMsg(dm_('need')); return; } rkCall_('saveRock', { campus:T.d.campus, dept:T.d.dept, ministry:'', title:v, owner:'', year:Q.year, q:Q.q, status:'on', note:'' }, function(){ T.t.rock=''; }); },
    work:function(T){ var r=T.d.run, id=(r.top||[]).filter(function(x){ return T.d.issues.some(function(i){ return i.id===x; }); })[0]; if(id){ T.work=id; T.t.dec=''; render(); window.scrollTo(0,0); } },
    workBack:function(T){ T.work=''; render(); },
    end:function(T){ dmDo_('end', {}, function(d){ T.sec=''; T.done=d.ended; window.scrollTo(0,0); setTimeout(party, 60); }); },
    cancel:function(){ if(!gpAsk_(dm_('cancelAsk'))) return; dmDo_('end', { cancel:true }, function(){ window.scrollTo(0,0); }); }
  };
  document.addEventListener('click', function(e){
    var b, T, v;
    if((b=at(e, 'data-dmopen'))){ gpTap(); v=b.getAttribute('data-dmopen'); dmT_().from=false; dmOpen_(v); return; }
    if(!e.target.closest || !e.target.closest('#deptMeet')) return; T=dmT_();
    if((b=at(e, 'data-dmpick'))){ gpTap(); dmOpen_(b.getAttribute('data-dmpick')); T.from=true; render(); return; }
    if((b=at(e, 'data-dmgo'))){ if(b.getAttribute('data-dmgo')!=='cancel') gpTap(); go[b.getAttribute('data-dmgo')](T); return; }
    if(!T.d) return; var D=T.d, r=D.run;
    if((b=at(e, 'data-dmsec'))){ gpTap(); T.sec=b.getAttribute('data-dmsec'); T.work=''; render(); window.scrollTo(0,0); return; }
    if((b=at(e, 'data-dmpart'))){ v=Number(b.getAttribute('data-dmpart')); if(b.disabled || v===r.part) return; gpTap(); T.work=''; dmDo_('update', { part:v }, function(){ window.scrollTo(0,0); }); return; }
    if((b=at(e, 'data-dmhere'))){ v=b.getAttribute('data-dmhere'); var l=(r.present||[]).slice(), i=l.indexOf(v); if(i>-1) l.splice(i,1); else l.push(v); gpTap(); dmDo_('update', { present:l }); return; }
    if((b=at(e, 'data-dmkind'))){ T.kind=b.getAttribute('data-dmkind'); render(); return; }
    if((b=at(e, 'data-dmheaddel'))){ dmDo_('headlineDel', { id:b.getAttribute('data-dmheaddel') }); return; }
    if((b=at(e, 'data-dmtodo'))){ gpTap(); todo(b.getAttribute('data-dmtodo')); return; }
    if((b=at(e, 'data-dmcarry'))){ gpTap(); dmDo_('carry', { id:b.getAttribute('data-dmcarry') }); return; }
    if((b=at(e, 'data-dmbig3'))){ gpTap(); v=b.getAttribute('data-dmbig3'); dmDo_('big3', { id:v, on:!(D.big3||{})[v] }); return; }
    if((b=at(e, 'data-dmbring'))){ gpTap(); dmDo_('bring', { id:b.getAttribute('data-dmbring') }); return; }
    if((b=at(e, 'data-dmissue'))){ v=b.getAttribute('data-dmissue'); gpTap(); if(!r){ T.work=v; T.t.dec=''; render(); return; }
      var tp=(r.top||[]).filter(function(x){ return D.issues.some(function(y){ return y.id===x; }); }), n=tp.indexOf(v); if(n>-1) tp.splice(n,1); else if(tp.length>=3){ showMsg(dm_('three')); return; } else tp.push(v); dmDo_('update', { top:tp }); return; }
    if((b=at(e, 'data-dmhow'))){ v=b.getAttribute('data-dmhow'); if(v==='solved' && !(T.t.dec||'').trim()){ showMsg(dm_('needDec')); return; } gpTap(); dmDo_('issue', { id:T.work, how:v, decision:T.t.dec||'' }, function(){ T.work=''; T.t.dec=''; showMsg(dm_('did_'+v)); if(v==='solved') setTimeout(party, 60); }); return; }
    if((b=at(e, 'data-dmrate'))){ gpTap(); dmDo_('update', { rating:b.getAttribute('data-dmrate') }); return; }
    if((b=at(e, 'data-dmlen'))){ gpTap(); dmDo_('set', { len:Number(b.getAttribute('data-dmlen')) }); return; }
    if((b=at(e, 'data-dmoff'))){ gpTap(); v=ppickSplit_(b.getAttribute('data-dmoff')); var x;
      if(v[0]==='score'){ x=D.score.rows[Number(v[1])]; if(x) dmIssue_(dm_('offScore',{t:dmName_(x)}), (x.kind==='metric' ? t(x.ministry)+' · ' : '')+dmNum_(x.vals[(D.score.weeks[1]||{}).key])+' / '+dmNum_(x.goal)); }
      else if(v[0]==='rock'){ x=T.demo ? dlDemoRocks_().filter(function(y){ return y.id===v[1]; })[0] : rkFind_(v[1]); if(x) dmIssue_(dm_('offScore',{t:x.title}), (x.ministry ? t(x.ministry)+' · ' : '')+'🪨 '+rockPctOf_(x)+'%'); }
      else if(v[0]==='head'){ x=D.headlines.filter(function(y){ return y.id===v[1]; })[0]; if(x) dmIssue_(x.text, ''); }
      else { x=D.todos.filter(function(y){ return y.id===v[1]; })[0]; if(x) dmIssue_(dm_('notDone',{t:x.title}), staffName_(x.owner)||''); } }
  });
  document.addEventListener('input', function(e){ var k=e.target && e.target.getAttribute && e.target.getAttribute('data-dmt'); if(k) dmT_().t[k]=e.target.value; });
  document.addEventListener('change', function(e){ var x=e.target, g=function(a){ return x && x.getAttribute && x.getAttribute(a); }, o;
    if(g('data-dmtick')) dmDo_('tick', { id:g('data-dmtick'), done:x.checked }); else if(g('data-dmset')==='day') dmDo_('set', { day:Number(x.value) }); else if(g('data-dmrateof')){ o={}; o[g('data-dmrateof')]=x.value; dmDo_('update', { ratings:o }); } });
  document.addEventListener('keydown', function(e){ if(e.key!=='Enter' || !e.target || e.target.tagName!=='INPUT' || !e.target.getAttribute('data-dmt')) return; e.preventDefault(); var b=e.target.parentNode.querySelector('button'); if(b) b.click(); });
})();
