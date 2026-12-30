/* ==================== The L10 meeting (beta part `l10`; Dec 2026, Andrew) ====================
   "Let's push the L10 meeting structure onto the beta" — from the preview he approved. The same leadership meeting (27-meeting.js:
   the same store, handlers, clocks, ratings and record), run in another order and on one page, with the Kanban beside it:

     check-in 5 · scorecard 5 · LAST WEEK'S TASKS 5 · ROCKS & PROJECTS 30 · headlines 5 · anything else 30 · wrap up 10

   - It is a property of the RUN (run.l10, run.order, run.minutes — set by leadMeetStart when someone with the part starts it), so
     every phone in that meeting follows the same part, whoever has the part.
   - Before it starts: "your tasks from last week" to tick on your own phone (l10LobbyHtml_).
   - One page: every part is a row with where it stands; the part going on is open (l10RunHtml_). The board is beside it on a wide
     screen and behind 🧩 Board on a phone — all its columns on the screen, nothing slides sideways.
   - Rocks & projects (l10RocksHtml_): only the ones that need us are open — a rock off track, or a rock or project with nothing
     planned; the rest fold to one line. One opens to its tasks and "Give out a task" (who, the day) → leadMeetTodo, which puts the
     rock on the task. A rock marked off track asks why in one line (the rock's `why`) and is put on the agenda by itself.
   - Wrap up: ⭐ puts a task into its owner's big 3 (leadMeetBig3). The end is a recap to copy for the group chat (l10DoneHtml_),
     from the record the server wrote (its `off` and each new task's `big3`).
   Nothing here is drawn in the Advisory Board's room. Words inline {en, km}; the Khmer is a draft. */
var L10_TX={
  n_checkin:{en:'Check-in', km:'សួរសុខទុក្ខ'}, n_score:{en:'Scorecard', km:'តារាងពិន្ទុ'}, n_todos:{en:'Last week’s tasks', km:'កិច្ចការសប្តាហ៍មុន'},
  n_rocks:{en:'Rocks & projects', km:'ថ្មធំ និងគម្រោង'}, n_headlines:{en:'Headlines', km:'ព័ត៌មានសំខាន់'}, n_issues:{en:'Anything else', km:'រឿងផ្សេងទៀត'}, n_wrap:{en:'Wrap up', km:'បញ្ចប់'},
  t_checkin:{en:'Good news first: one from home, one from the work.', km:'ដំណឹងល្អជាមុន៖ មួយពីផ្ទះ មួយពីការងារ។'},
  t_score:{en:'On track or off track. No explaining here: off track goes to “Anything else”.', km:'ដើរតាមផែនការ ឬមិនដើរតាមផែនការ។ មិនពន្យល់ទីនេះទេ៖ អ្វីដែលមិនដើរតាមផែនការ ទៅ «រឿងផ្សេងទៀត»។'},
  t_todos:{en:'Done or not done. Clear what was promised before giving out new work. We aim for 9 in 10.', km:'រួច ឬមិនទាន់រួច។ សម្អាតអ្វីដែលបានសន្យា មុនចែកការងារថ្មី។ យើងចង់បាន ៩ ក្នុង ១០។'},
  t_rocks:{en:'Only the ones that need us are open: off track, or nothing planned. Say what’s next and give the task out right here.', km:'បើកតែអ្វីដែលត្រូវការយើង៖ មិនដើរតាមផែនការ ឬគ្មានអ្វីគ្រោងទុក។ និយាយថាអ្វីបន្ទាប់ ហើយចែកកិច្ចការនៅទីនេះ។'},
  t_headlines:{en:'One line each. Anything that needs talking goes to “Anything else”.', km:'ម្នាក់មួយបន្ទាត់។ អ្វីដែលត្រូវពិភាក្សា ទៅ «រឿងផ្សេងទៀត»។'},
  t_issues:{en:'What else needs talking through? Pick the top three, decide, make the task, next.', km:'មានអ្វីទៀតត្រូវពិភាក្សា? រើសបីសំខាន់បំផុត សម្រេច បង្កើតកិច្ចការ រួចបន្ត។'},
  t_wrap:{en:'Read the new tasks back, agree what to tell our teams, rate the meeting.', km:'អានកិច្ចការថ្មីឡើងវិញ ព្រមព្រៀងអ្វីដែលត្រូវប្រាប់ក្រុម ហើយដាក់ពិន្ទុកិច្ចប្រជុំ។'},
  hubLine:{en:'90 minutes · seven parts on one page · the board beside it', km:'៩០ នាទី · ប្រាំពីរផ្នែកលើទំព័រតែមួយ · ក្តារនៅក្បែរ'},
  before:{en:'Before we start · your tasks from last week', km:'មុនចាប់ផ្តើម · កិច្ចការរបស់អ្នកពីសប្តាហ៍មុន'},
  beforeHint:{en:'Tick your own now, so that part of the meeting takes a minute.', km:'គូសរបស់អ្នកឥឡូវនេះ ដើម្បីឲ្យផ្នែកនោះចំណាយតែមួយនាទី។'},
  going:{en:'What we’ll go through', km:'អ្វីដែលយើងនឹងឆ្លងកាត់'}, min:{en:'{n} min', km:'{n} នាទី'}, nOf:{en:'{n} of 7', km:'{n} នៃ ៧'},
  board:{en:'Board', km:'ក្តារ'}, boardLive:{en:'Live beside the meeting', km:'ផ្ទាល់ នៅក្បែរកិច្ចប្រជុំ'}, close:{en:'Close', km:'បិទ'},
  needs:{en:'Needs us · {n}', km:'ត្រូវការយើង · {n}'}, allGood:{en:'Every rock and project is on track with work planned.', km:'ថ្មធំ និងគម្រោងទាំងអស់ដើរតាមផែនការ ហើយមានការងារគ្រោងទុក។'},
  fine:{en:'{n} on track, with work planned', km:'{n} ដើរតាមផែនការ មានការងារគ្រោងទុក'}, nothing:{en:'nothing planned', km:'គ្មានអ្វីគ្រោងទុក'}, tasksN:{en:'{d}/{n} tasks', km:'កិច្ចការ {d}/{n}'},
  team:{en:'The team', km:'ក្រុម'}, on:{en:'On', km:'ដើរ'}, off:{en:'Off', km:'មិនដើរ'}, done:{en:'Done', km:'រួច'}, markDone:{en:'★ Mark it done', km:'★ សម្គាល់ថារួច'},
  noTasks:{en:'No open tasks.', km:'គ្មានកិច្ចការបើក។'}, give:{en:'Give out a task', km:'ចែកកិច្ចការ'}, givePh:{en:'What needs doing next?', km:'អ្វីត្រូវធ្វើបន្ទាប់?'},
  giveWho:{en:'Who', km:'នរណា'}, giveDay:{en:'By when', km:'ត្រឹមពេលណា'}, giveBtn:{en:'＋ Give it out', km:'＋ ចែក'}, given:{en:'Given to {name}.', km:'បានចែកឲ្យ {name}។'},
  why:{en:'＋ Say why in one line', km:'＋ ប្រាប់មូលហេតុមួយបន្ទាត់'}, whyPh:{en:'Why is it off track? One line.', km:'ហេតុអ្វីមិនដើរតាមផែនការ? មួយបន្ទាត់។'}, whyIs:{en:'Why: “{why}”', km:'មូលហេតុ៖ «{why}»'},
  change:{en:'Change', km:'ប្តូរ'}, save:{en:'Save', km:'រក្សាទុក'}, onAgenda:{en:'Off track: it is on “Anything else” now.', km:'មិនដើរតាមផែនការ៖ ឥឡូវវានៅក្នុង «រឿងផ្សេងទៀត»។'},
  openHint:{en:'Tap one to open it. Off track goes to “Anything else” by itself.', km:'ចុចមួយដើម្បីបើក។ អ្វីដែលមិនដើរតាមផែនការ ទៅ «រឿងផ្សេងទៀត» ដោយខ្លួនឯង។'},
  depts:{en:'Each department’s rocks', km:'ថ្មធំរបស់ផ្នែកនីមួយៗ'},
  s_here:{en:'{n} here', km:'{n} នាក់នៅទីនេះ'}, s_score:{en:'{d} of {n} on track', km:'{d} នៃ {n} ដើរតាមផែនការ'}, s_todos:{en:'{d} of {n} done', km:'រួច {d} នៃ {n}'},
  s_rocks:{en:'{d} of {n} rocks on track · {g} given out', km:'ថ្មធំ {d} នៃ {n} ដើរតាមផែនការ · ចែក {g}'}, s_heads:{en:'{n} headlines', km:'ព័ត៌មាន {n}'}, s_issues:{en:'{n} to go', km:'នៅសល់ {n}'}, s_wrap:{en:'{n} new tasks', km:'កិច្ចការថ្មី {n}'},
  todoBar:{en:'{d} of {n} done ({p}%) — we aim for 90%', km:'រួច {d} នៃ {n} ({p}%) — យើងចង់បាន ៩០%'},
  wrapTitle:{en:'That’s a wrap!', km:'ចប់ហើយ!'}, wrapSub:{en:'Everything decided is already on the board.', km:'អ្វីដែលបានសម្រេច មាននៅលើក្តាររួចហើយ។'},
  st_new:{en:'new tasks', km:'កិច្ចការថ្មី'}, st_b3:{en:'in big 3', km:'ក្នុងគោលដៅធំ ៣'}, st_dec:{en:'decided', km:'បានសម្រេច'}, st_rate:{en:'rating', km:'ពិន្ទុ'},
  recapH:{en:'For the group chat', km:'សម្រាប់ក្រុមជជែក'}, copy:{en:'Copy for the group chat', km:'ចម្លងសម្រាប់ក្រុមជជែក'}, ok:{en:'Done', km:'រួចរាល់'},
  r_title:{en:'Leadership meeting · {date}', km:'កិច្ចប្រជុំក្រុមដឹកនាំ · {date}'}, r_last:{en:'Last week’s tasks: {d} of {n} done', km:'កិច្ចការសប្តាហ៍មុន៖ រួច {d} នៃ {n}'},
  r_off:{en:'Off track:', km:'មិនដើរតាមផែនការ៖'}, r_dec:{en:'Decided:', km:'បានសម្រេច៖'}, r_who:{en:'Who took what:', km:'នរណាទទួលអ្វី៖'}, r_b3:{en:'⭐ Big 3 this week:', km:'⭐ គោលដៅធំ ៣ សប្តាហ៍នេះ៖'},
  r_tell:{en:'To tell our teams:', km:'ត្រូវប្រាប់ក្រុមរបស់យើង៖'}, r_rate:{en:'We rated it {n}/10', km:'យើងដាក់ពិន្ទុ {n}/១០'}, r_nobody:{en:'The team', km:'ក្រុម'}
};
function l10_(k, v){ var x=L10_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(a){ s=s.split('{'+a+'}').join(v[a]); }); return s; }
var L10_INFO={}; ['checkin','score','todos','rocks','headlines','issues','wrap'].forEach(function(k){ L10_INFO[k]={ l10:true, name:'n_'+k, tip:'t_'+k, icon:LM_INFO[k].icon, yes:LM_INFO[k].yes, no:LM_INFO[k].no }; });
var L10_MIN={ checkin:5, score:5, todos:5, rocks:30, headlines:5, issues:30, wrap:10 }, L10_ORDER=['checkin','score','todos','rocks','headlines','issues','wrap'];
function l10On_(){ return !brOn_() && typeof featureOn_==='function' && featureOn_('l10'); }
function l10Run_(){ var r=S.meet && S.meet.run; return !!(r && r.l10) && !brOn_(); }
function l10Rock_(id){ return ((S.meet && S.meet.rocks)||[]).filter(function(x){ return x.id===id; })[0]; }
function l10AddDays_(n){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return calIso_(d); }

/* ---------- before it starts ---------- */
function l10LobbyHtml_(){
  var mine=lmTodoWeek_().list.filter(function(x){ return x.tk.owner===S.me.id; }), h='';
  if(mine.length) h+='<div class="l10Before" id="l10Before"><b>✅ '+esc(l10_('before'))+'</b>'+mine.map(function(x){ var key=esc(x.c.id)+'|'+esc(x.tk.id);
    return '<div class="lmTodo'+(x.tk.done?' done':'')+'"><label class="leadTaskTick"><input type="checkbox" data-lmtick="'+key+'"'+(x.tk.done?' checked':'')+'> <span>'+esc(x.tk.text)+'</span></label>'+(x.tk.due ? '<div class="leadTaskSub">📅 '+esc(hospDate_(x.tk.due))+'</div>' : '')+'</div>'; }).join('')+
    '<p class="hint" style="margin:6px 0 0">'+esc(l10_('beforeHint'))+'</p></div>';
  h+='<details class="l10Going" id="l10Going"><summary>'+esc(l10_('going'))+'</summary>'+L10_ORDER.map(function(k, i){ return '<div class="l10GoRow"><span class="l10Num">'+(i+1)+'</span><span>'+esc(l10_('n_'+k))+'</span><span class="hint">'+esc(l10_('min',{n:L10_MIN[k]}))+'</span></div>'; }).join('')+'</details>';
  return h;
}

/* ---------- where each part stands, in a few words ---------- */
function l10Sum_(k){
  var M=lmM_(), r=M.run;
  if(k==='checkin') return l10_('s_here',{n:(r.present||[]).length});
  if(k==='score'){ var w=M.weeks[1]||M.weeks[0], d=0, n=0; lmScoreShown_().forEach(function(m){ var o=lmOn_(m, m.vals && w ? m.vals[w.key] : null); if(o!=null){ n++; if(o) d++; } }); return n ? l10_('s_score',{d:d, n:n}) : ''; }
  if(k==='todos'){ var W=lmTodoWeek_(); return W.total ? l10_('s_todos',{d:W.done, n:W.total}) : ''; }
  if(k==='rocks'){ var rs=lmRocks_('now'); return l10_('s_rocks',{d:rs.filter(function(x){ return x.status!=='off'; }).length, n:rs.length, g:(r.todos||[]).length}); }
  if(k==='headlines') return l10_('s_heads',{n:(M.headlines||[]).length});
  if(k==='issues') return l10_('s_issues',{n:lmIssues_().length})+pcUpSay_();
  return l10_('s_wrap',{n:(r.todos||[]).length});
}

/* ---------- the meeting on one page, with the board beside it ---------- */
function l10RunHtml_(){
  var M=lmM_(), r=M.run, T=lmT_(), PARTS=lmParts_(), cur=Math.max(0, Math.min(PARTS.length-1, Number(r.part)||0)), k=PARTS[cur], last=cur===PARTS.length-1;
  if(!T.l10Filter){ T.l10Filter=true; S.leadFilter='all'; }   // the whole board beside the meeting, once
  var h='<div id="lmRun" class="l10Run lfRun'+(T.l10Board?' boardOpen':'')+'" data-lmpartnow="'+k+'"><div class="l10Grid"><div class="l10Main">';
  var nextNm=cur<PARTS.length-1 ? l10_(['n',PARTS[cur+1]].join('_')) : '';
  h+='<div class="lmBar l10Bar"><div class="lmBarTop"><b class="l10Now">'+esc(l10_('nOf',{n:cur+1}))+' · '+esc(l10_('n_'+k))+'</b>'+
    '<span class="lmClocks"><span class="lmClock" id="lmPartClock" title="'+esc(t('This part'))+'">0:00</span><span class="lmClock total" id="lmTotalClock" title="'+esc(t('The whole meeting'))+'">0:00</span>'+
    '<button class="l10BoardBtn" id="l10BoardBtn">🧩 '+esc(l10_('board'))+'</button></span></div>'+
    '<div class="l10Stops">'+PARTS.map(function(x, i){ return '<button class="l10Stop'+(i<cur?' past':i===cur?' on':'')+'" data-lmpart="'+i+'" aria-label="'+esc(l10_('n_'+x))+'" title="'+esc(l10_('n_'+x))+'"></button>'; }).join('')+'</div>'+
    '<div class="lfBar" id="lfBar" aria-hidden="true"><i id="lfBarFill"></i></div></div>'+
    '<div class="lmLedBy run">🎤 '+esc(gpT('Led by {name}',{name:lmWho_(r.leader) || '—'}))+' · <button class="linkbtn inline" id="lmRefresh">↻ '+esc(t('Check again'))+'</button> · <button class="linkbtn inline" id="lfLeave">← '+esc(lf_('leave'))+'</button></div>';
  PARTS.forEach(function(x, i){
    var st=i<cur ? 'past' : i===cur ? 'now' : 'later', sum=l10Sum_(x);
    h+='<section class="l10Part '+st+'" data-l10part="'+x+'"><button class="l10PartHead" data-lmpart="'+i+'" aria-expanded="'+(i===cur)+'"><span class="l10Num">'+(i<cur?'✓':i+1)+'</span><b>'+esc(l10_('n_'+x))+'</b><span class="l10Sum">'+esc(sum)+'</span><span class="hint l10Min">'+esc(l10_('min',{n:lmMin_(x)}))+'</span></button>';
    if(i===cur) h+='<div class="l10PartBody"><p class="l10Tip">💡 '+esc(x==='issues' && typeof lkOn_==='function' && lkOn_() ? lk_('agWhat') : l10_('t_'+x))+'</p>'+
      (x==='checkin' ? lmCheckinHtml_() : x==='score' ? lmScoreHtml_(true) : x==='todos' ? l10TodosHtml_() : x==='rocks' ? l10RocksHtml_() : x==='headlines' ? lmHeadsHtml_(true) : x==='issues' ? lmIssuesHtml_() : lmWrapHtml_())+'</div>';
    h+='</section>';
  });
  h+='<div class="btnRow lmNav">'+(cur>0 ? '<button class="btn ghost" id="lmBack">‹ '+esc(t('Back'))+'</button>' : '')+
    (last ? '<button class="btn" id="lmEnd">🏁 '+esc(t('End the meeting'))+'</button>' : '<button class="btn" id="lmNext">'+esc(gpT('Next: {part}',{part:nextNm}))+' ›</button>')+'</div>'+
    '<div class="lmFoot"><button class="linkbtn inline teamDelete" id="lmCancel">'+esc(t('Started by mistake? Cancel this meeting'))+'</button></div></div>';
  h+='<aside class="l10Side" id="l10Side"><div class="l10SideHead"><b>🧩 '+esc(l10_('board'))+'</b><span class="hint">🔴 '+esc(l10_('boardLive'))+'</span><button class="btn small ghost l10SideClose" id="l10BoardClose">'+esc(l10_('close'))+'</button></div>'+leadBoardHtml_()+'</aside>';
  return h+'</div></div>';
}

/* ---------- last week's tasks: a bar, then the list as the meeting has it ---------- */
function l10TodosHtml_(){
  var W=lmTodoWeek_(), p=W.pct==null ? 0 : W.pct;
  return (W.total ? '<div class="l10Prog'+(p>=90?' ok':'')+'"><i style="width:'+p+'%"></i></div><p class="hint" style="margin:4px 0 8px">'+esc(l10_('todoBar',{d:W.done, n:W.total, p:p}))+'</p>' : '')+lmTodosHtml_(true);
}

/* ---------- rocks & projects ---------- */
/* a rock's tasks: the GP tasks that carry it (the meeting's answer), and the little tasks on its projects' cards */
function l10RockTasks_(r){
  var M=lmM_(), out=[], seen={}, cards=(S.lead && S.lead.cards) || [], byTask={};
  cards.forEach(function(c){ leadTasks_(c).forEach(function(tk){ byTask[tk.id]={ c:c, tk:tk }; }); });
  ((M.rockTasks||{})[r.id]||[]).forEach(function(g){ var b=g.leadId && byTask[g.leadId];
    if(b){ seen[g.leadId]=1; out.push({ text:b.tk.text, done:!!b.tk.done, owner:b.tk.owner||'', due:b.tk.due||'', key:b.c.id+'|'+b.tk.id }); }
    else out.push({ text:g.title, done:!!g.done, owner:g.owner||'', due:g.due||'', gid:g.id }); });
  lmProjects_().concat([]).forEach(function(c){ if(c.rockId!==r.id) return; leadTasks_(c).forEach(function(tk){ if(seen[tk.id]) return; out.push({ text:tk.text, done:!!tk.done, owner:tk.owner||'', due:tk.due||'', key:c.id+'|'+tk.id, proj:c.title }); }); });
  return out;
}
function l10CardTasks_(c){ return leadTasks_(c).map(function(tk){ return { text:tk.text, done:!!tk.done, owner:tk.owner||'', due:tk.due||'', key:c.id+'|'+tk.id }; }); }
function l10Items_(){
  var tc=S.meet && S.meet.todoCard;
  return lmRocks_('now').filter(function(r){ return r.status!=='done'; }).map(function(r){ return { k:'rock', id:r.id, x:r, title:r.title, owner:r.owner||'', tasks:l10RockTasks_(r), off:r.status==='off' }; })
    .concat(lmProjects_().filter(function(c){ return c.id!==tc; }).map(function(c){ return { k:'card', id:c.id, x:c, title:c.title, owner:c.owner||'', tasks:l10CardTasks_(c), off:false }; })).concat(typeof lkRunItems_==='function' ? lkRunItems_() : []);
}
function l10TaskRowHtml_(x){
  return '<div class="lmTodo'+(x.done?' done':'')+'"><label class="leadTaskTick"><input type="checkbox" '+(x.key ? 'data-lmtick="'+esc(x.key)+'"' : 'data-l10gtick="'+esc(x.gid)+'"')+(x.done?' checked':'')+'> <span>'+esc(x.text)+'</span></label>'+
    '<div class="leadTaskSub">'+[(x.owner ? '👤 '+esc(lmFirst_(x.owner)) : ''), (x.due ? '📅 '+esc(hospDate_(x.due)) : ''), (x.proj ? '📁 '+esc(x.proj) : '')].filter(Boolean).join(' · ')+'</div></div>';
}
function l10ItemHtml_(it){
  var T=lmT_(), key=it.k+'|'+it.id, open=T.l10Open===key, d=it.tasks.filter(function(x){ return x.done; }).length, none=!it.tasks.some(function(x){ return !x.done; });
  var rk=it.k==='card' && it.x.rockId && typeof rkFind_==='function' ? rkFind_(it.x.rockId) : null;
  var h='<div class="l10Item '+(it.k==='rock'?'rock':'proj')+(open?' open':'')+(it.off?' off':'')+'" data-l10item="'+esc(key)+'"><div class="l10ItemRow"><button class="l10ItemHead" data-l10open="'+esc(key)+'" aria-expanded="'+open+'"><span aria-hidden="true">'+(it.k==='rock'?'🪨':'📁')+'</span><span class="l10ItemT"><b>'+esc(it.title)+'</b>'+
    '<span class="hint">'+esc(it.owner ? lmFirst_(it.owner) : l10_('team'))+' · '+esc(l10_('tasksN',{d:d, n:it.tasks.length}))+(rk ? ' · 🪨 '+esc(rk.title) : '')+(none ? ' · <b class="l10None">'+esc(l10_('nothing'))+'</b>' : '')+'</span></span><span class="l10Chev" aria-hidden="true">'+(open?'▾':'›')+'</span></button>'+
    (it.k==='rock' ? '<span class="l10Tog" role="group" aria-label="'+esc(t('Status'))+'"><button class="'+(it.off?'':'sel on')+'" data-l10st="'+esc(it.id)+'|on" aria-pressed="'+!it.off+'">'+esc(l10_('on'))+'</button><button class="'+(it.off?'sel off':'')+'" data-l10st="'+esc(it.id)+'|off" aria-pressed="'+!!it.off+'">'+esc(l10_('off'))+'</button></span>' : '')+'</div>';
  if(it.off){ var wk='l10why:'+it.id; if(T.l10Why===it.id){ if(T.d[wk]==null) T.d[wk]=it.x.why||'';
      h+='<div class="lmAddRow l10WhyRow"><input type="text" id="l10WhyIn" data-lmd="'+esc(wk)+'" maxlength="200" value="'+esc(T.d[wk]||'')+'" placeholder="'+esc(l10_('whyPh'))+'" aria-label="'+esc(l10_('whyPh'))+'"><button class="btn small" data-l10whysave="'+esc(it.id)+'">'+esc(l10_('save'))+'</button></div>'; }
    else h+='<p class="l10Why">'+(it.x.why ? esc(l10_('whyIs',{why:it.x.why}))+' ' : '')+'<button class="linkbtn inline" data-l10why="'+esc(it.id)+'">'+esc(it.x.why ? l10_('change') : l10_('why'))+'</button></p>'; }
  if(open){ var ak='l10as:'+key, wk2='l10who:'+key, dk='l10due:'+key, who=T.d[wk2]!=null ? T.d[wk2] : (it.owner || S.me.id); if(T.d[dk]==null) T.d[dk]=l10AddDays_(7);
    h+='<div class="l10ItemBody">'+(it.tasks.length ? it.tasks.map(l10TaskRowHtml_).join('') : '<p class="hint" style="margin:4px 0">'+esc(l10_('noTasks'))+'</p>')+
      '<div class="l10Give"><b>'+esc(l10_('give'))+'</b><input type="text" data-lmd="'+esc(ak)+'" data-l10givein="'+esc(key)+'" maxlength="200" value="'+esc(T.d[ak]||'')+'" placeholder="'+esc(l10_('givePh'))+'" aria-label="'+esc(l10_('givePh'))+'">'+
      '<span class="hint">'+esc(l10_('giveWho'))+'</span><div class="chips">'+leadOwnerOptions_().map(function(p){ var on=p.id===who; return '<button class="hospChip'+(on?' on':'')+'" data-l10who="'+esc(key)+'|'+esc(p.id)+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+esc(firstName_(p.name))+'</button>'; }).join('')+'</div>'+
      '<label class="hint" for="l10Due_'+esc(it.id)+'">'+esc(l10_('giveDay'))+'</label><input type="date" id="l10Due_'+esc(it.id)+'" data-lmd="'+esc(dk)+'" value="'+esc(T.d[dk]||'')+'">'+
      '<button class="btn small" data-l10give="'+esc(key)+'">'+esc(l10_('giveBtn'))+'</button></div>'+
      (it.k==='rock' ? '<button class="linkbtn inline" data-l10st="'+esc(it.id)+'|done">'+esc(l10_('markDone'))+'</button>' : '')+'</div>'; }
  return h+'</div>';
}
function l10RocksHtml_(){
  var T=lmT_(), items=l10Items_(), needs=function(it){ return it.off || !it.tasks.some(function(x){ return !x.done; }); };
  var need=items.filter(needs), fine=items.filter(function(it){ return !needs(it); }), h='<div id="l10Rocks">';
  h+=need.length ? '<div class="l10Lab bad">'+esc(l10_('needs',{n:need.length}))+'</div>'+need.map(l10ItemHtml_).join('') : '<p class="l10Empty">🎉 '+esc(l10_('allGood'))+'</p>';
  if(fine.length) h+='<button class="l10FineHead" id="l10Fine" aria-expanded="'+!!T.l10Fine+'"><span aria-hidden="true">✓</span><b>'+esc(l10_('fine',{n:fine.length}))+'</b><span class="l10Chev" aria-hidden="true">'+(T.l10Fine?'▾':'›')+'</span></button>'+
    (T.l10Fine ? fine.map(l10ItemHtml_).join('') : '<p class="hint l10FineList">'+fine.map(function(it){ return esc(it.title); }).join(' · ')+'</p>');
  h+='<p class="hint" style="margin:8px 0 0">'+esc(l10_('openHint'))+'</p>';
  if(typeof lkOn_==='function' && lkOn_()) h+=lkAddHtml_();   // a new project, a new rock, or a task for someone
  if(typeof rkDeptGroupsHtml_==='function') h+='<details class="lfFold" id="l10Depts"'+(T.l10Depts?' open':'')+'><summary>🏢 '+esc(l10_('depts'))+'</summary>'+rkDeptGroupsHtml_(S.me.campus, 'now', { meeting:true })+'</details>';
  return h+'</div>';
}
/* a rock that goes off track is on the agenda by itself (the board's first column), once; its why is the card's notes */
function l10Agenda_(r, why){
  if(!S.lead || !r) return;
  var title=gpT('Rock off track: {title}',{title:r.title}).slice(0,160), notes=((r.owner ? staffName_(r.owner)+'. ' : '')+(why||'')).trim();
  var c=lmIssues_().filter(function(x){ return x.title.toLowerCase()===title.toLowerCase(); })[0];
  if(c && String(c.notes||'')===notes) return;
  var card=c ? Object.assign({}, c, { notes:notes }) : { title:title, type:'agenda', topic:'issue', col:lmFirstCol_(), notes:notes, meeting:(S.meet && S.meet.run && S.meet.run.date)||'' };
  run('saveLeadCard',[S.auth.user,S.auth.pin,card],function(d){ if(d && d.ok){ S.lead=d; render(); } }, function(){});
}

/* ---------- the end: a recap to copy ---------- */
function l10RecapText_(p){
  var out=[l10_('r_title',{date:hospDate_(p.date)})], first=function(n){ return n ? firstName_(n) : l10_('r_nobody'); };
  if(p.todo && p.todo.total) out.push(l10_('r_last',{d:p.todo.done, n:p.todo.total}));
  if((p.off||[]).length){ out.push('', l10_('r_off')); p.off.forEach(function(x){ out.push('• '+x.title+(x.why ? ' — '+x.why : '')); }); }
  if((p.solved||[]).length){ out.push('', l10_('r_dec')); p.solved.forEach(function(x){ out.push('• '+x.title+' — '+x.decision); }); }
  var by=function(list){ var names=[], m={}; list.forEach(function(x){ var n=first(x.owner); if(!m[n]){ m[n]=[]; names.push(n); } m[n].push(x.text+(x.due ? ' ('+hospDate_(x.due)+')' : '')); }); return names.map(function(n){ return '• '+n+': '+m[n].join('; '); }); };
  if((p.newTodos||[]).length){ out.push('', l10_('r_who')); out=out.concat(by(p.newTodos)); }
  var b3=(p.newTodos||[]).filter(function(x){ return x.big3; }); if(b3.length){ out.push('', l10_('r_b3')); out=out.concat(by(b3.map(function(x){ return { owner:x.owner, text:x.text }; }))); }
  if((p.messages||[]).length){ out.push('', l10_('r_tell')); p.messages.forEach(function(x){ out.push('• '+x); }); }
  if(p.avg!=null) out.push('', l10_('r_rate',{n:p.avg}));
  return out.join('\n');
}
function l10DoneHtml_(){
  var T=lmT_(), p=(lmM_().past||[]).filter(function(x){ return x.id===T.l10Done; })[0]; if(!p) return '';
  var stat=function(n, w){ return '<div><b>'+esc(n)+'</b>'+esc(w)+'</div>'; };
  return '<div class="card l10Done" id="l10Done"><div class="l10DoneTop"><span class="l10DoneBig" aria-hidden="true">🎉</span><h3>'+esc(l10_('wrapTitle'))+'</h3><p class="sub" style="margin:0">'+esc(l10_('wrapSub'))+'</p></div>'+
    '<div class="l10Stats">'+stat((p.newTodos||[]).length, l10_('st_new'))+stat((p.newTodos||[]).filter(function(x){ return x.big3; }).length, l10_('st_b3'))+stat((p.solved||[]).length, l10_('st_dec'))+stat(p.avg!=null ? p.avg : '—', l10_('st_rate'))+'</div>'+
    '<div class="lbListH">📋 '+esc(l10_('recapH'))+'</div><pre class="l10Recap" id="l10Recap">'+esc(l10RecapText_(p))+'</pre>'+
    '<div class="btnRow"><button class="btn" id="l10Copy">📋 '+esc(l10_('copy'))+'</button><button class="btn ghost" id="l10DoneOk">'+esc(l10_('ok'))+'</button></div></div>';
}
function l10Ended_(d){ var T=lmT_(); T.sec=null; T.l10Board=false; T.l10Open=null; T.l10Done=d.ended || ((S.meet.past||[]).slice(-1)[0]||{}).id || null; T.l10Pop=true; window.scrollTo(0,0); }

/* ---------- the taps ---------- */
function bindL10_(root, T, M){
  var id=function(x, fn){ var el=document.getElementById(x); if(el) el.onclick=function(e){ gpTap(); fn(el, e); }; };
  var on=function(sel, fn){ root.querySelectorAll(sel).forEach(function(el){ el.onclick=function(e){ gpTap(); fn(el, e); }; }); };
  var gd=document.getElementById('l10Going'); if(gd) gd.ontoggle=function(){ T.l10Going=gd.open; };
  id('l10Copy', function(){ var p=(M.past||[]).filter(function(x){ return x.id===T.l10Done; })[0]; if(p) gpCopyText_(l10RecapText_(p)); });
  id('l10DoneOk', function(){ T.l10Done=null; render(); });
  if(T.l10Pop && document.getElementById('l10Done')){ T.l10Pop=false; try { gpConfetti(document.getElementById('l10Done')); } catch(e){} }
  var r=M.run; if(!r || !r.l10 || brOn_()) return;
  id('l10BoardBtn', function(){ T.l10Board=true; render(); });
  id('l10BoardClose', function(){ T.l10Board=false; S.leadForm=null; render(); });
  id('lfLeave', function(){ S.leadTab='meet'; if(typeof lwTabKeep_==='function'){ S.lwTab=(typeof LW_ROLES!=='undefined' ? S.lwTab : S.lwTab); } S.lwTab='over'; if(typeof lwTabKeep_==='function') lwTabKeep_('over'); render(); window.scrollTo(0,0); });
  var dp=document.getElementById('l10Depts'); if(dp) dp.ontoggle=function(){ T.l10Depts=dp.open; };
  on('[data-l10open]', function(b){ var k=b.getAttribute('data-l10open'); T.l10Open = T.l10Open===k ? null : k; render(); });
  id('l10Fine', function(){ T.l10Fine=!T.l10Fine; render(); });
  on('[data-l10st]', function(b){ var p=b.getAttribute('data-l10st').split('|'), rk=l10Rock_(p[0]); if(!rk || rk.status===p[1]) return;
    var x=Object.assign({}, rk, { status:p[1] }); if(p[1]==='done') x.pct=100; else if(rockPctOf_(rk)>=100) x.pct=90;
    lmCall_('saveLeadRock',[x], function(){ if(p[1]==='off'){ T.l10Why=rk.id; delete T.d['l10why:'+rk.id]; l10Agenda_(rk, rk.why||''); showMsg(l10_('onAgenda')); } else if(T.l10Why===rk.id) T.l10Why=null; }); });
  on('[data-l10why]', function(b){ T.l10Why=b.getAttribute('data-l10why'); delete T.d['l10why:'+T.l10Why]; render(); var i=document.getElementById('l10WhyIn'); if(i) i.focus(); });
  var saveWhy=function(rid){ var rk=l10Rock_(rid); if(!rk) return; var v=String(T.d['l10why:'+rid]||'').trim().slice(0,200);
    lmCall_('saveLeadRock',[Object.assign({}, rk, { why:v })], function(){ T.l10Why=null; delete T.d['l10why:'+rid]; l10Agenda_(rk, v); }); };
  on('[data-l10whysave]', function(b){ saveWhy(b.getAttribute('data-l10whysave')); });
  var wi=document.getElementById('l10WhyIn'); if(wi) wi.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); saveWhy(T.l10Why); } };
  on('[data-l10who]', function(b){ var p=b.getAttribute('data-l10who'), i=p.lastIndexOf('|'); T.d['l10who:'+p.slice(0,i)]=p.slice(i+1); render(); });
  var give=function(key){ var k=key.split('|')[0], iid=key.slice(k.length+1), v=String(T.d['l10as:'+key]||'').trim(); if(!v){ showMsg(t('Write the task first.')); return; }
    var it=l10Items_().filter(function(x){ return x.k===k && x.id===iid; })[0]; if(!it) return;
    var who=T.d['l10who:'+key]!=null ? T.d['l10who:'+key] : (it.owner || S.me.id), x={ text:v, owner:who, due:T.d['l10due:'+key]||'', cardTitle:t('Meeting tasks') };
    if(k==='rock') x.rockId=iid; else if(k==='project') x.projId=iid; else x.cardId=iid;
    lmCall_('leadMeetTodo',[x], function(){ T.d['l10as:'+key]=''; S.gpt=null; showMsg(l10_('given',{name:lmFirst_(who) || l10_('team')})); }); };
  on('[data-l10give]', function(b){ give(b.getAttribute('data-l10give')); });
  root.querySelectorAll('[data-l10givein]').forEach(function(el){ el.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); give(el.getAttribute('data-l10givein')); } }; });
  /* a rock's own GP task, ticked here: saved as in GP Tasks, then the meeting is read again */
  root.querySelectorAll('[data-l10gtick]').forEach(function(el){ el.onchange=function(){ if(S.meetBusy){ el.checked=!el.checked; return; } S.meetBusy=true;
    run('saveGpTask',[S.auth.user,S.auth.pin,{ id:el.getAttribute('data-l10gtick'), done:el.checked }],function(d){ S.meetBusy=false; if(!(d && d.ok)) showMsg(t('Could not save')); S.gpt=null; lmLoad_(true); },
      function(){ S.meetBusy=false; showMsg(t('No connection — try again when you are online.')); render(); }); }; });
}
