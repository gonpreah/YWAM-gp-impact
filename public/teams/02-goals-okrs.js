/* My YWAM GP — teams.html, part 2 of 11: My week, Goals & Tasks, weekly goals and habits.
   Plain script, loaded in order by teams.html; the parts share one global
   scope, exactly as when this was one inline script. A function may call any
   function in any part. Code that RUNS while a part loads (not inside a
   function) can only use what this or an earlier part has defined. */
/* The OKR pages that lived here (objectives, key results, sliders, Paste OKRs) are gone: the quarter's
   priorities are Rocks now — teams/28-rocks.js. Stored objectives are kept and shown there, read only. */
/* ---------- my week: the personal page ---------- */

/* The app knows what day it is. Monday you're setting goals, midweek you're
   keeping habits, Friday you're closing the week out — so the card that matters
   today sits at the top instead of the same fixed wall every day. */
function weekPhase(){
  var dow=new Date().getDay();               // 0 Sun … 6 Sat
  if(dow===1||dow===2) return 'plan';
  if(dow===5||dow===6||dow===0) return 'review';
  return 'work';
}
function phaseBanner(phase, wk){
  var rec=goalsForWeek(wk);
  var hasGoals=!!(rec && rec.items.some(function(i){return i.text;}));
  if(phase==='plan' && !hasGoals)
    return '<div class="banner big">🎯 <strong>'+esc(t('Start of the week.'))+'</strong> Pick the three things that matter for week '+wk+'.'+
      ' <button class="linkbtn inline" id="jumpGoals">'+esc(t('Set them now'))+'</button></div>';
  /* No end-of-week "Log today" banner: there is no daily check-in any more —
     the weekly health check-in is the one thing to fill in. Goals-incomplete
     lives in the bell. */
  return '';
}

/* from the middle of December the page opens on the year ahead: that is what people are planning */
function smartYear_(){ if(S.smartYear!=null) return S.smartYear; var d=new Date(); return d.getFullYear()+(d.getMonth()===11 && d.getDate()>=15 ? 1 : 0); }
/* ---------- Annual Goals, made easier (30 Dec 2026, Uriah: "improve the annual goals") ----------
   The year on one page: how far along it is, every goal of every part of life as one line — its ring, its name and the NEXT step, ticked
   right there — and a tap opens the rest. A new goal is one short card (AG): which part of life, the goal (with ideas to tap), the finish line, why,
   and a step a quarter. Last year's unfinished goals come along with one tap. Same data as before: the finish line is SMART's m, why its r, the
   four steps are quarterly steps. Words inline {en, km}; the Khmer is a draft. */
var AG_IC={ Faith:'🙏', Health:'💪', Finance:'💰', Language:'🗣️', Skills:'🛠️', Fun:'🎉' };
var AG_TX={
  sum:{en:'{n} goals · {d} finished',km:'គោលដៅ {n} · សម្រេច {d}'}, sum1:{en:'1 goal · {d} finished',km:'គោលដៅ ១ · សម្រេច {d}'}, none:{en:'What do you hope is true a year from now? Start with one goal. One or two you finish are better than ten you forget.',km:'តើអ្នកសង្ឃឹមថានឹងមានអ្វីប្រែប្រួលក្នុងមួយឆ្នាំទៀត? ចាប់ផ្តើមពីគោលដៅមួយ។ គោលដៅមួយឬពីរដែលសម្រេចបាន ល្អជាងដប់ដែលភ្លេច។'},
  next:{en:'Next: {t}',km:'បន្ទាប់៖ {t}'}, late:{en:'late',km:'យឺត'}, doneG:{en:'Finished! 🎉',km:'សម្រេចហើយ! 🎉'}, plan:{en:'No steps yet. Tap to plan it.',km:'មិនទាន់មានជំហាន។ ចុចដើម្បីរៀបផែនការ។'}, allDone:{en:'Every step done',km:'រួចគ្រប់ជំហាន'},
  add:{en:'New goal',km:'គោលដៅថ្មី'}, more:{en:'Parts of life with no goal yet',km:'ផ្នែកនៃជីវិតដែលមិនទាន់មានគោលដៅ'},
  q1:{en:'Which part of life?',km:'ផ្នែកណានៃជីវិត?'}, q2:{en:'My goal',km:'គោលដៅរបស់ខ្ញុំ'}, q2p:{en:'One thing you want to do this year',km:'រឿងមួយដែលអ្នកចង់ធ្វើឆ្នាំនេះ'}, ideas:{en:'Ideas',km:'គំនិត'},
  q3:{en:'How will I know it’s done?',km:'តើខ្ញុំដឹងថាសម្រេចដោយរបៀបណា?'}, q3p:{en:'A number or a finish line',km:'ចំនួន ឬចំណុចបញ្ចប់'}, q4:{en:'Why does it matter to me?',km:'ហេតុអ្វីវាសំខាន់សម្រាប់ខ្ញុំ?'}, q5:{en:'One step each quarter',km:'មួយជំហានក្នុងមួយត្រីមាស'},
  q5h:{en:'Only fill in what you know now. You can add the rest later.',km:'បំពេញតែអ្វីដែលអ្នកដឹងឥឡូវនេះ។ អ្នកអាចបន្ថែមនៅពេលក្រោយ។'}, by1:{en:'By the end of March',km:'ត្រឹមចុងខែមីនា'}, by2:{en:'By the end of June',km:'ត្រឹមចុងខែមិថុនា'}, by3:{en:'By the end of September',km:'ត្រឹមចុងខែកញ្ញា'}, by4:{en:'By the end of December',km:'ត្រឹមចុងខែធ្នូ'},
  opt:{en:'optional',km:'មិនបង្ខំ'}, save:{en:'Save my goal',km:'រក្សាទុកគោលដៅ'}, cancel:{en:'Cancel',km:'បោះបង់'}, need:{en:'Write your goal first.',km:'សូមសរសេរគោលដៅជាមុន។'},
  carry:{en:'Not finished in {y}',km:'មិនទាន់សម្រេចក្នុងឆ្នាំ {y}'}, carryS:{en:'Bring one along if it still matters.',km:'យកមកជាមួយ បើវានៅតែសំខាន់។'}, bring:{en:'＋ Bring to {y}',km:'＋ យកទៅ {y}'}, finish:{en:'Finish line',km:'ចំណុចបញ្ចប់'}, why:{en:'Why',km:'ហេតុផល'}, close:{en:'Close',km:'បិទ'},
  priv:{en:'Only you see these, and your mentor.',km:'មានតែអ្នក និងអ្នកណែនាំរបស់អ្នកប៉ុណ្ណោះដែលឃើញ។'} };
var AG_IDEAS={
  Faith:[{en:'Read the whole Bible',km:'អានព្រះគម្ពីរទាំងមូល'},{en:'Pray with someone every week',km:'អធិស្ឋានជាមួយនរណាម្នាក់រៀងរាល់សប្តាហ៍'},{en:'Lead one friend to Jesus',km:'នាំមិត្តម្នាក់មករកព្រះយេស៊ូវ'}],
  Health:[{en:'Exercise three times a week',km:'ហាត់ប្រាណបីដងក្នុងមួយសប្តាហ៍'},{en:'Sleep before 10:30 pm',km:'ចូលគេងមុនម៉ោង ១០:៣០ យប់'},{en:'Run 5 km without stopping',km:'រត់ ៥ គ.ម. ដោយមិនឈប់'}],
  Finance:[{en:'Clear my staff debt',km:'សងបំណុលបុគ្គលិករបស់ខ្ញុំឲ្យអស់'},{en:'Find three new monthly supporters',km:'រកអ្នកគាំទ្រប្រចាំខែថ្មីបីនាក់'},{en:'Save a little every month',km:'សន្សំបន្តិចរៀងរាល់ខែ'}],
  Language:[{en:'Hold a 10-minute talk in Khmer',km:'សន្ទនាជាភាសាខ្មែរ ១០ នាទី'},{en:'Study English three hours a week',km:'រៀនភាសាអង់គ្លេសបីម៉ោងក្នុងមួយសប្តាហ៍'},{en:'Learn 500 new words',km:'រៀនពាក្យថ្មី ៥០០'}],
  Skills:[{en:'Finish one UofN school',km:'បញ្ចប់សាលា UofN មួយ'},{en:'Read one book a month',km:'អានសៀវភៅមួយក្បាលក្នុងមួយខែ'},{en:'Train someone to do my job',km:'បង្រៀនម្នាក់ឲ្យធ្វើការងាររបស់ខ្ញុំ'}],
  Fun:[{en:'A family day out every month',km:'ដើរលេងជាមួយគ្រួសាររៀងរាល់ខែ'},{en:'Visit a province I have never seen',km:'ទៅលេងខេត្តដែលមិនធ្លាប់ទៅ'},{en:'Learn a song on the guitar',km:'រៀនលេងហ្គីតាមួយបទ'}] };
function ag_(k, v){ var x=AG_TX[k], s=LANG==='km' ? x.km : x.en; Object.keys(v||{}).forEach(function(i){ s=s.split('{'+i+'}').join(v[i]); }); return s; }
function agIn_(y){ return (S.smartGoals||[]).filter(function(g){ return Number(g.year)===Number(y); }); }
/* the step to do next: the earliest in the year not ticked (a quarter counts by its last month) */
function agNext_(g){ var m=function(st){ return st.kind==='quarter' ? st.period*3 : st.period; }; return (g.steps||[]).filter(function(st){ return !st.done; }).sort(function(a, b){ return m(a)-m(b) || (a.kind==='month' ? -1 : 1); })[0]||null; }
function agLate_(g, st){ var d=new Date(), y=Number(g.year), last=st.kind==='quarter' ? st.period*3 : st.period; return d.getFullYear()>y || (d.getFullYear()===y && d.getMonth()+1>last); }
function agRowHtml_(g){
  var st=agNext_(g), full=g.pct>=100, left=(S.tasks||[]).filter(function(x){ return x.goalId===g.id && !x.done; }).length;
  return '<div class="agRow'+(full ? ' full' : '')+'" data-goalrow="'+esc(g.id)+'"><button class="agMain" data-agopen="'+esc(g.id)+'" aria-expanded="false">'+gpRingHtml(g.pct, 'sm', g.title)+'<span class="agTx"><b>'+esc(g.title)+'</b><small>'+(AG_IC[g.category]||'')+' '+esc(t(g.category))+
    (full ? ' · '+esc(ag_('doneG')) : !st && !(g.steps||[]).length && !g.tasksTotal ? ' · '+esc(ag_('plan')) : !st && !left ? ' · '+esc(ag_('allDone')) : '')+'</small></span></button>'+
    (st && !full ? '<div class="agNext"><button class="tkCheck" data-stepdone="'+esc(g.id)+'|'+esc(st.id)+'" aria-label="'+esc(t('Done'))+': '+esc(st.title)+'"></button><span>'+esc(ag_('next', { t:stepLabel_(st)+' · '+st.title }))+(agLate_(g, st) ? ' <b class="agLate">'+esc(ag_('late'))+'</b>' : '')+'</span></div>' : '')+'</div>'; }
function agFormHtml_(D){
  var ideas=AG_IDEAS[D.cat]||[], lab=function(n, k, id, o){ return '<label class="f agQ"'+(id ? ' for="'+id+'"' : '')+'><i>'+n+'</i> '+esc(ag_(k))+(o ? ' <small>'+esc(ag_('opt'))+'</small>' : '')+'</label>'; };
  return '<section class="card agForm" id="agForm"><h3>🎯 '+esc(ag_('add'))+' · '+smartYear_()+'</h3>'+lab(1, 'q1')+'<div class="catChips" role="group">'+SMART_CATEGORIES.map(function(c){ return '<button class="catChip'+(D.cat===c ? ' on' : '')+'" data-agcat="'+c+'" aria-pressed="'+(D.cat===c)+'">'+AG_IC[c]+' '+esc(t(c))+'</button>'; }).join('')+'</div>'+
    lab(2, 'q2', 'ag_title')+'<input type="text" id="ag_title" data-agf="title" maxlength="200" value="'+esc(D.title)+'" placeholder="'+esc(ag_('q2p'))+'">'+
    '<div class="agIdeas"><small>'+esc(ag_('ideas'))+'</small>'+ideas.map(function(x, i){ return '<button data-agidea="'+i+'">'+esc(LANG==='km' ? x.km : x.en)+'</button>'; }).join('')+'</div>'+
    lab(3, 'q3', 'ag_m', 1)+'<input type="text" id="ag_m" data-agf="m" maxlength="300" value="'+esc(D.m)+'" placeholder="'+esc(ag_('q3p'))+'">'+lab(4, 'q4', 'ag_r', 1)+'<input type="text" id="ag_r" data-agf="r" maxlength="300" value="'+esc(D.r)+'">'+
    lab(5, 'q5', '', 1)+'<p class="hint" style="margin:0 0 6px">'+esc(ag_('q5h'))+'</p>'+[1,2,3,4].map(function(q){ return '<label class="agStep"><span>'+esc(ag_('by'+q))+'</span><input type="text" data-agf="q'+q+'" maxlength="200" value="'+esc(D['q'+q]||'')+'"></label>'; }).join('')+
    '<button class="btn" id="agSave">'+esc(ag_('save'))+'</button><button class="btn ghost" id="agCancel">'+esc(ag_('cancel'))+'</button></section>';
}
/* --- the Goals & Tasks page (Oct 2026, Uriah) ---
   Annual goals open into a page of their own, with two tabs. 🎯 Goals: the
   year and category, each goal written out as a SMART goal with a plain
   explanation of what that means, and the quarterly and monthly steps that
   lead up to it, ticked off as they're done. ✅ Tasks: a Google-Tasks-like
   list — add a line and press Enter, tick it off, give it a date, link it
   to a goal — so the goal's progress follows what actually gets done. */
var SMART_HELP = [
  ['s','Specific','Say exactly what you will do — who, what, where. “Read the whole New Testament” rather than “read more”.'],
  ['m','Measurable','How will you know it’s done? A number or a clear finish line: “27 books, one every two weeks”.'],
  ['a','Achievable','Stretching but possible with the time and resources you have. What makes this doable for you?'],
  ['r','Relevant','Why this, why now? How does it serve your walk with God, your ministry, your family?'],
  ['t','Time-bound','By when? Give it a deadline, then break the year into quarterly and monthly steps.']
];
var SMART_PLACEHOLDER = {
  s:'What exactly will you do?', m:'How will you know it’s done? A number, a finish line.',
  a:'What makes it doable for you this year?', r:'Why this, why now?', t:'By when? e.g. by 30 November'
};
function tkToday_(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function tkAddDays_(iso, n){ var d=new Date(iso+'T00:00:00'); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function tkDateLabel_(iso){
  if(!iso) return '';
  var today=tkToday_();
  if(iso===today) return t('Today');
  if(iso===tkAddDays_(today,1)) return t('Tomorrow');
  if(iso===tkAddDays_(today,-1)) return t('Yesterday');
  var d=new Date(iso+'T00:00:00');
  return d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB',{weekday:'short', day:'numeric', month:'short'});
}
function tkMonthShort_(n){ return new Date(2026, n-1, 1).toLocaleDateString(LANG==='km'?'km-KH':'en-GB',{month:'short'}); }
function stepLabel_(st){ return st.kind==='quarter' ? 'Q'+st.period : tkMonthShort_(st.period); }
/* Quarters first, each in order, then the months — the way a year reads. */
function stepsSorted_(steps){
  return (steps||[]).slice().sort(function(a,b){
    if(a.kind!==b.kind) return a.kind==='quarter' ? -1 : 1;
    return a.period-b.period;
  });
}
function goalById_(id){ return S.smartGoals.filter(function(x){ return x.id===id; })[0]; }

/* The My Home card: the year at a glance, and a tap opens the page. */

/* Just the year's goals now (Dec 2026, Andrew: "the goals and tasks throw it off with the projects, tasks and the
   rocks … just annual goals and get rid of the tasks part" — "and in the annual goals part, you can set tasks to get
   to completing your annual goals"). No Tasks tab: each goal carries its own tasks, under its steps
   (goalTasksHtml_). The old tab's code is left unused. */
function goalsPageHtml(){
  var h='<button class="linkbtn" id="goalsBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button>';
  h+='<h2>'+esc(t('Annual Goals'))+'</h2>';
  return h+goalsTabHtml_();
}
/* A goal's own tasks: the open ones, a box to add one (Enter adds), the done ones folded. */
function goalTasksHtml_(g){
  var all=(S.tasks||[]).filter(function(x){ return x.goalId===g.id; });
  var open=all.filter(function(x){ return !x.done; }), done=all.filter(function(x){ return x.done; });
  var row=function(x){ return S.taskEdit===x.id && S.taskEditDraft ? taskFormHtml_(S.taskEditDraft) : taskRowHtml_(x, true); };
  var dr=(S.goalTaskDraft||{})[g.id]||{title:'', due:''};
  var h='<div class="stepsHead">'+esc(t('Tasks for this goal'))+'</div><div class="tkList goalTasks" data-goaltasklist="'+esc(g.id)+'">'+open.map(row).join('');
  h+='<div class="stepAdd"><input type="text" maxlength="200" data-goaltasknew="'+esc(g.id)+'" value="'+esc(dr.title)+'" placeholder="'+esc(t('Add a task for this goal'))+'" autocomplete="off">'+
    '<button class="btn small" data-goaltaskadd="'+esc(g.id)+'">'+esc(t('Add'))+'</button></div>'+
    '<div class="stepAdd"><input type="date" data-goaltaskdue="'+esc(g.id)+'" value="'+esc(dr.due)+'" aria-label="'+esc(t('Due date'))+'"></div>';
  if(done.length){
    var on=(S.goalDoneOpen||{})[g.id];
    h+='<button class="linkbtn inline" data-goaldoneopen="'+esc(g.id)+'">'+(on?'▾ ':'▸ ')+esc(gpT('{n} done',{n:done.length}))+'</button>';
    if(on) h+=done.map(row).join('');
  }
  return h+'</div>';
}

function smartHelpHtml_(){
  var h='<button class="card homeFold slim" id="smartHelpToggle"><span style="flex:1"><b>'+esc(t('What is a SMART goal?'))+'</b>'+
    (S.smartHelpOpen?'':'<span class="pmeta" style="display:block">'+esc(t('Specific · Measurable · Achievable · Relevant · Time-bound'))+'</span>')+'</span>'+
    '<span class="chev">'+(S.smartHelpOpen?'▴':'▾')+'</span></button>';
  if(!S.smartHelpOpen) return h;
  h+='<div class="card smartHelp">';
  h+='<p class="sub" style="margin:0 0 10px">'+esc(t('A SMART goal is written so clearly that you can tell, any month of the year, whether you are on track. Five short answers do it:'))+'</p>';
  SMART_HELP.forEach(function(r){
    h+='<div class="smartRow"><b class="smartLetter">'+r[0].toUpperCase()+'</b><span><b>'+esc(t(r[1]))+'</b> — '+esc(t(r[2]))+'</span></div>';
  });
  h+='<p class="sub" style="margin:10px 0 0">'+esc(t('Then break the year down: what has to be true by the end of each quarter, and what gets done each month? Tick the steps off as you go and the goal’s progress follows.'))+'</p>';
  return h+'</div>';
}

function goalsTabHtml_(){
  var year=smartYear_(), mine=agIn_(year), full=mine.filter(function(g){ return g.pct>=100; }).length, avg=mine.length ? Math.round(mine.reduce(function(a, g){ return a+Math.min(100, g.pct); }, 0)/mine.length) : 0;
  var h='<div class="hero agHero"><div class="yearPick"><button class="yearBtn" id="smartPrevYear" aria-label="'+esc(t('Previous year'))+'">‹</button><span class="yearNum">'+year+'</span><button class="yearBtn" id="smartNextYear" aria-label="'+esc(t('Next year'))+'">›</button></div>'+
    '<div class="agHeroIn">'+(mine.length ? gpRingHtml(avg, 'lg', t('Annual Goals')) : '')+'<p>'+(mine.length ? '<b>'+esc(ag_(mine.length===1 ? 'sum1' : 'sum', { n:mine.length, d:full }))+'</b>' : esc(ag_('none')))+'</p></div></div>';
  if(S.agNew) return h+agFormHtml_(S.agNew);
  /* finished ones last, each part of life together */
  mine.slice().sort(function(a, b){ return (a.pct>=100)-(b.pct>=100) || SMART_CATEGORIES.indexOf(a.category)-SMART_CATEGORIES.indexOf(b.category); }).forEach(function(g){
    if(S.smartDraft && S.smartDraft.id===g.id) h+='<div class="card">'+smartGoalFormHtml(S.smartDraft)+'</div>'; else h+=S.agOpen===g.id ? smartGoalCardHtml_(g) : agRowHtml_(g); });
  h+='<button class="btn" id="smartNewBtn" style="margin-top:8px">＋ '+esc(ag_('add'))+'</button>';
  var empty=SMART_CATEGORIES.filter(function(c){ return !mine.some(function(g){ return g.category===c; }); });
  if(mine.length && empty.length) h+='<p class="hint agMoreH">'+esc(ag_('more'))+'</p><div class="catChips">'+empty.map(function(c){ return '<button class="catChip" data-agnew="'+c+'">'+AG_IC[c]+' '+esc(t(c))+'</button>'; }).join('')+'</div>';
  var old=agIn_(year-1).filter(function(g){ return g.pct<100 && !mine.some(function(x){ return x.title===g.title; }); });
  if(old.length) h+='<section class="card" id="agCarry"><b>'+esc(ag_('carry', { y:year-1 }))+'</b><p class="sub" style="margin:2px 0 6px">'+esc(ag_('carryS'))+'</p>'+old.map(function(g){ return '<div class="agOld"><span>'+(AG_IC[g.category]||'')+' '+esc(g.title)+' <small>'+g.pct+'%</small></span><button class="btn small ghost" data-agbring="'+esc(g.id)+'">'+esc(ag_('bring', { y:year }))+'</button></div>'; }).join('')+'</section>';
  return h+smartHelpHtml_()+'<p class="hint">🔒 '+esc(ag_('priv'))+'</p>';
}

function smartProgressLine_(g){
  var steps=g.steps||[], doneSteps=steps.filter(function(x){ return x.done; }).length;
  var bits=[g.pct+'%'];
  if(steps.length) bits.push(gpT('{done} of {n} steps',{done:doneSteps, n:steps.length}));
  if(g.tasksTotal) bits.push(gpT('{done} of {n} tasks',{done:g.tasksDone||0, n:g.tasksTotal}));
  return bits.join(' · ');
}

function smartGoalCardHtml_(g){
  var h='<div class="card smartCard" data-goalcard="'+esc(g.id)+'">';
  h+='<button class="agMain" data-agopen="'+esc(g.id)+'" aria-expanded="true" aria-label="'+esc(ag_('close')+': '+g.title)+'"><span class="agTx"><b class="smartTitle">'+esc(g.title)+'</b><small>'+(AG_IC[g.category]||'')+' '+esc(t(g.category))+'</small></span><span class="chev">▴</span></button>'+(g.meta?'<div class="smartMeta">'+esc(g.meta)+'</div>':'');
  h+='<div class="bar"><div class="barFill'+(g.pct>=100?' done':'')+'" style="width:'+g.pct+'%"></div></div>';
  h+='<div class="smartActions"><span class="smartPct">'+esc(smartProgressLine_(g))+'</span>'+
    '<button class="linkbtn inline" data-smartedit="'+esc(g.id)+'">'+esc(t('Edit'))+'</button>'+
    '<button class="danger" data-smartdel="'+esc(g.id)+'">'+esc(t('Delete'))+'</button></div>';
  var sm=g.smart||{}, filled=SMART_HELP.filter(function(r){ return sm[r[0]]; });
  if(filled.length){
    h+='<div class="smartGrid">'+filled.map(function(r){
      return '<div class="smartRow"><b class="smartLetter" title="'+esc(t(r[1]))+'">'+r[0].toUpperCase()+'</b><span>'+esc(sm[r[0]])+'</span></div>';
    }).join('')+'</div>';
  }
  /* the steps that lead up to it */
  var steps=stepsSorted_(g.steps);
  h+='<div class="stepsHead">'+esc(t('Steps to get there'))+'</div>';
  if(!steps.length) h+='<p class="hint" style="margin:0 0 6px">'+esc(t('Break it down: what must be true by the end of each quarter, and what gets done each month?'))+'</p>';
  steps.forEach(function(st){
    h+='<div class="stepRow'+(st.done?' done':'')+'">'+
      '<button class="tkCheck'+(st.done?' on':'')+'" data-stepdone="'+esc(g.id)+'|'+esc(st.id)+'" aria-label="'+esc(t(st.done?'Not done yet':'Done'))+'">'+(st.done?'✓':'')+'</button>'+
      '<span class="stepPeriod'+(st.kind==='quarter'?' q':'')+'">'+esc(stepLabel_(st))+'</span>'+
      '<span class="stepTitle">'+esc(st.title)+'</span>'+
      '<button class="stepDel" data-stepdel="'+esc(g.id)+'|'+esc(st.id)+'" aria-label="'+esc(t('Remove step'))+'">×</button></div>';
  });
  if(S.stepAdd===g.id){
    var sd=S.stepDraft||{kind:'quarter', period:1, title:''};
    var periods=sd.kind==='quarter' ? [1,2,3,4] : [1,2,3,4,5,6,7,8,9,10,11,12];
    h+='<div class="stepAdd">'+
      '<select id="stepKind" aria-label="'+esc(t('Quarterly or monthly'))+'"><option value="quarter"'+(sd.kind==='quarter'?' selected':'')+'>'+esc(t('Quarter'))+'</option><option value="month"'+(sd.kind==='month'?' selected':'')+'>'+esc(t('Month'))+'</option></select>'+
      '<select id="stepPeriod" aria-label="'+esc(t('Which one'))+'">'+periods.map(function(p){ return '<option value="'+p+'"'+(Number(sd.period)===p?' selected':'')+'>'+esc(sd.kind==='quarter'?'Q'+p:tkMonthShort_(p))+'</option>'; }).join('')+'</select>'+
      '</div><div class="stepAdd">'+
      '<input type="text" id="stepTitle" maxlength="200" value="'+esc(sd.title||'')+'" placeholder="'+esc(sd.kind==='quarter'?t('By the end of this quarter…'):t('This month…'))+'">'+
      '<button class="btn small" id="stepSaveBtn">'+esc(t('Add'))+'</button>'+
      '<button class="linkbtn inline" id="stepCancelBtn">'+esc(t('Cancel'))+'</button></div>';
  } else if(steps.length<24){
    h+='<button class="linkbtn inline stepNew" data-stepnew="'+esc(g.id)+'">+ '+esc(t('Add a quarterly or monthly step'))+'</button>';
  }
  /* its own tasks, right here */
  h+=goalTasksHtml_(g);
  return h+'</div>';
}

function smartGoalFormHtml(draft){
  var g=draft.id ? goalById_(draft.id) : null;
  var auto=g && ((g.steps||[]).length || g.tasksTotal);
  var sm=draft.smart||{};
  var h='<div class="smartGoal">'+
    '<label class="f">'+esc(t('Goal'))+'</label>'+
    '<input type="text" id="sg_title" maxlength="200" value="'+esc(draft.title||'')+'" placeholder="'+esc(t('What are you aiming for this year?'))+'">'+
    '<label class="f">'+esc(t('Detail (optional)'))+'</label>'+
    '<input type="text" id="sg_meta" maxlength="200" value="'+esc(draft.meta||'')+'" placeholder="'+esc(t('e.g. Measurable · by Dec 2026'))+'">';
  h+='<div class="stepsHead" style="margin-top:14px">'+esc(t('Write it as a SMART goal'))+'</div>';
  SMART_HELP.forEach(function(r){
    h+='<label class="f smartF" for="sg_'+r[0]+'"><b class="smartLetter">'+r[0].toUpperCase()+'</b> '+esc(t(r[1]))+'</label>'+
      '<textarea id="sg_'+r[0]+'" maxlength="300" rows="2" placeholder="'+esc(t(SMART_PLACEHOLDER[r[0]]))+'">'+esc(sm[r[0]]||'')+'</textarea>';
  });
  if(auto){
    h+='<p class="hint" style="margin-top:12px">'+esc(gpT('Progress follows your steps and tasks: {pct}%',{pct:g.pct}))+'</p>';
  } else {
    h+='<label class="f">'+esc(t('Progress'))+'</label>'+
      '<input type="number" id="sg_pct" min="0" max="100" placeholder="0" value="'+(draft.pct ? draft.pct : '')+'"> %'+
      '<p class="hint">'+esc(t('Once the goal has steps or tasks, progress follows what you tick off.'))+'</p>';
  }
  h+='<button class="btn" id="smartSaveBtn">'+esc(t(draft.id?'Save changes':'Add goal'))+'</button>'+
    '<button class="btn ghost" id="smartCancelBtn">'+esc(t('Cancel'))+'</button>'+
  '</div>';
  return h;
}

/* ✅ Tasks — the Google-Tasks-like list. */
function taskGoalOptions_(sel){
  var year=new Date().getFullYear();
  var goals=S.smartGoals.filter(function(g){ return Number(g.year)===year; });
  var h='<option value=""'+(!sel?' selected':'')+'>'+esc(t('No goal'))+'</option>';
  goals.forEach(function(g){ h+='<option value="'+esc(g.id)+'"'+(sel===g.id?' selected':'')+'>'+esc(g.title)+'</option>'; });
  return h;
}
function taskRowHtml_(x, inGoal){
  var g=x.goalId ? goalById_(x.goalId) : null;
  var today=tkToday_();
  var meta=[];
  if(x.due) meta.push('<span class="tkDue'+(!x.done && x.due<today?' late':'')+'">'+esc(tkDateLabel_(x.due))+'</span>');
  if(g && !inGoal) meta.push('<span class="tkGoal">🎯 '+esc(g.title)+'</span>');
  if(x.notes) meta.push('<span class="tkNote">'+esc(x.notes)+'</span>');
  return '<div class="tkRow'+(x.done?' done':'')+'" data-taskrow="'+esc(x.id)+'">'+
    '<button class="tkCheck'+(x.done?' on':'')+'" data-taskdone="'+esc(x.id)+'" aria-label="'+esc(t(x.done?'Not done yet':'Done'))+'">'+(x.done?'✓':'')+'</button>'+
    '<button class="tkBody" data-taskedit="'+esc(x.id)+'"><span class="tkTitle">'+esc(x.title)+'</span>'+
    (meta.length?'<span class="tkMeta">'+meta.join(' · ')+'</span>':'')+'</button></div>';
}
function taskFormHtml_(d){
  return '<div class="tkEdit">'+
    '<input type="text" id="tk_title" maxlength="200" value="'+esc(d.title||'')+'" placeholder="'+esc(t('Task'))+'">'+
    '<textarea id="tk_notes" maxlength="500" rows="2" placeholder="'+esc(t('Details (optional)'))+'">'+esc(d.notes||'')+'</textarea>'+
    '<div class="tkEditRow"><input type="date" id="tk_due" value="'+esc(d.due||'')+'" aria-label="'+esc(t('Due date'))+'">'+
    '<select id="tk_goal" aria-label="'+esc(t('Goal'))+'">'+taskGoalOptions_(d.goalId||'')+'</select></div>'+
    '<div class="tkEditRow"><button class="btn small" id="tkSaveBtn">'+esc(t('Save'))+'</button>'+
    '<button class="linkbtn inline" id="tkCancelBtn">'+esc(t('Cancel'))+'</button>'+
    '<span style="flex:1"></span><button class="danger" id="tkDeleteBtn">'+esc(t('Delete'))+'</button></div></div>';
}
function tasksTabHtml_(){
  var year=new Date().getFullYear();
  var filter=S.taskFilter||'all';
  var goals=S.smartGoals.filter(function(g){ return Number(g.year)===year; });
  if(filter!=='all' && filter!=='other' && !goalById_(filter)) filter='all';
  var all=S.tasks||[];
  var h='<div class="catChips tkChips">'+
    '<button class="catChip'+(filter==='all'?' on':'')+'" data-taskfilter="all">'+esc(t('All'))+'</button>'+
    goals.map(function(g){ return '<button class="catChip'+(filter===g.id?' on':'')+'" data-taskfilter="'+esc(g.id)+'">🎯 '+esc(g.title.length>22?g.title.slice(0,21)+'…':g.title)+'</button>'; }).join('')+
    (all.some(function(x){ return !x.goalId; }) ? '<button class="catChip'+(filter==='other'?' on':'')+'" data-taskfilter="other">'+esc(t('Other tasks'))+'</button>' : '')+
    '</div>';
  var list=all.filter(function(x){
    if(filter==='all') return true;
    if(filter==='other') return !x.goalId;
    return x.goalId===filter;
  });
  var fg=goalById_(filter);
  if(fg) h+='<div class="card slim tkGoalHead"><div class="smartTitle" style="margin:0">🎯 '+esc(fg.title)+'</div><div class="bar" style="margin-top:6px"><div class="barFill'+(fg.pct>=100?' done':'')+'" style="width:'+fg.pct+'%"></div></div><div class="pmeta">'+esc(smartProgressLine_(fg))+'</div></div>';

  /* add a task: type and press Enter — the date and goal are there if you want them */
  var nd=S.taskNew||{title:'', due:'', goalId:(fg?fg.id:'')};
  h+='<div class="card tkAddCard"><div class="tkAdd"><span class="tkPlus">＋</span>'+
    '<input type="text" id="taskNewTitle" maxlength="200" value="'+esc(nd.title||'')+'" placeholder="'+esc(t('Add a task'))+'" autocomplete="off">'+
    '<button class="btn small" id="taskAddBtn">'+esc(t('Add'))+'</button></div>'+
    '<div class="tkEditRow"><input type="date" id="taskNewDue" value="'+esc(nd.due||'')+'" aria-label="'+esc(t('Due date'))+'">'+
    (fg ? '' : '<select id="taskNewGoal" aria-label="'+esc(t('Goal'))+'">'+taskGoalOptions_(nd.goalId||'')+'</select>')+'</div></div>';

  var today=tkToday_();
  var open=list.filter(function(x){ return !x.done; });
  var done=list.filter(function(x){ return x.done; }).sort(function(a,b){ return (b.doneAt||'')<(a.doneAt||'') ? -1 : 1; });
  var byDue=function(a,b){ if((a.due||'')!==(b.due||'')) return (a.due||'')<(b.due||'') ? -1 : 1; return (a.order||0)-(b.order||0); };
  var secs=[
    [t('Overdue'), open.filter(function(x){ return x.due && x.due<today; }).sort(byDue), 'late'],
    [t('Today'), open.filter(function(x){ return x.due===today; }).sort(byDue), ''],
    [t('Upcoming'), open.filter(function(x){ return x.due && x.due>today; }).sort(byDue), ''],
    [t('No date'), open.filter(function(x){ return !x.due; }).sort(byDue), '']
  ];
  var any=false;
  h+='<div class="card tkList">';
  secs.forEach(function(sec){
    if(!sec[1].length) return;
    any=true;
    h+='<div class="tkSecHead'+(sec[2]?' '+sec[2]:'')+'">'+esc(sec[0])+' <span class="tkCount">'+sec[1].length+'</span></div>';
    sec[1].forEach(function(x){ h+= S.taskEdit===x.id ? taskFormHtml_(S.taskEditDraft||x) : taskRowHtml_(x); });
  });
  if(!any) h+='<p class="sub" style="margin:4px 0">'+esc(all.length ? t('All done here. Add the next thing above.') : t('Nothing here yet. Add a task above — link it to a goal and the goal moves as you tick it off.'))+'</p>';
  if(done.length){
    h+='<button class="tkDoneToggle" id="tasksDoneToggle">'+esc(gpT('Completed ({n})',{n:done.length}))+' <span class="chev">'+(S.tasksDoneOpen?'▴':'▾')+'</span></button>';
    if(S.tasksDoneOpen){
      done.forEach(function(x){ h+= S.taskEdit===x.id ? taskFormHtml_(S.taskEditDraft||x) : taskRowHtml_(x); });
      h+='<button class="linkbtn inline" id="tasksClearDone" style="margin-top:8px">'+esc(t('Clear completed'))+'</button>';
    }
  }
  h+='</div>';
  return h;
}

/* Who you mentor, and who mentors you — from the redesign mockup. The data
   already exists (S.mentees from getMyMentees, S.me.mentorId from the
   profile); this just gives it a home on My Home instead of only living
   on Team. Tapping a mentee opens their page the same way Team's directory
   does — it just also has to switch tabs to get there. */
/* A 1-on-1 icon button next to a mentor/mentee row — either side of the
   relationship can ask the other for a 1-on-1, so this shows up in both
   "You're Mentoring" and "Your Mentor". Suppressed once a request between
   these two is already pending, so the row can't be double-tapped. */

/* My Home's Mentorship card: a short summary — who mentors you, how many you
   mentor, what is waiting — that opens the Mentorship page, where everything
   about mentoring and 1-on-1s lives (Oct 2026, Uriah: "one area for easy access"). */
function mentorWaitingN_(){
  var oo=(S.oneOnOnes||[]).filter(function(o){ return !o.mine && o.status==='pending'; }).length;
  return oo+(S.mentorRequests||[]).length+(S.tripRequests||[]).length+((S.stuMentor && S.stuMentor.requests)||[]).length;
}

/* ---------- 1-on-1s (Oct 2026) ----------
   Uriah: every mentee should have at least two 1-on-1s a month, and each one
   should have a little structure. The mentee fills in a short check-in when
   they ask for one (or right after accepting one): six areas of life and YWAM GP's
   five values — FIGHT: Faithful, Innovative, Generous, Humble, Tenacious —
   each 1-5, plus what they'd like help with and what they're working toward.
   The mentor sees it beside their goals and last time's follow-ups, then marks
   the 1-on-1 done with notes and things to follow up next time. A month counts
   by the day it was held (heldOn). Only the pair ever sees the words (api.js). */
var OO_AREAS=[ {id:'money',emoji:'💰',label:'Fundraising & finances'}, {id:'language',emoji:'🗣️',label:'Language study'},
  {id:'physical',emoji:'💪',label:'Physical health'}, {id:'emotional',emoji:'💛',label:'Emotional health'},
  {id:'relational',emoji:'🤝',label:'Relationships'}, {id:'spiritual',emoji:'🙏',label:'Spiritual life'} ];
/* YWAM GP's values, FIGHT — v2 (Oct 2026, with Uriah): each with its statement, three
   "I…" behaviours to rate yourself against, a verse and a guardrail (what it is
   not). English and YWAM GP's Khmer side by side rather than through t(): the Khmer
   names are YWAM GP's own and stay as they are (ការចុះចូល — submitting to and
   honouring one another). They build on each other: OO_FLOW. */
var OO_FLOW={ en:"They build on each other: start with yourself (Faithful), keep improving (Innovative), from a heart to serve (Generous), open to correction (Humble), and never give up (Tenacious).", km:"ចាប់ផ្តើមពីខ្លួនឯង (ស្មោះត្រង់) → បន្តរីកចម្រើន (គំនិតច្នៃប្រឌិត) → ឱ្យសេចក្តីស្រឡាញ់ជំរុញចិត្ត (សប្បុរស) → ទទួលយកការកែតម្រូវ (ការចុះចូល) → ស្តាប់ ស្តាប់បង្គាប់ ហើយកុំបោះបង់ (ការខិតខំប្រឹងប្រែង)។" };
var OO_VALUES=[
  { id:'faithful', letter:'F', label:"Faithful", km:"ស្មោះត្រង់",
    say:"We’re committed to living disciplined lives, responsible for how we steward our time, talents and treasures, to stay healthy for the long term. Change starts with us: we look honestly at ourselves before we judge anyone else.",
    sayKm:"យើងប្តេជ្ញាចិត្តក្នុងការរស់នៅប្រកបដោយវិន័យ និងទទួលខុសត្រូវចំពោះ ពេលវេលា សមត្ថភាព និងទ្រព្យសម្បត្តិរបស់យើង ដើម្បីរក្សាសុខភាពល្អបានយូរអង្វែង។ ការផ្លាស់ប្តូរចាប់ផ្តើមពីយើង៖ យើងពិនិត្យមើលខ្លួនឯងដោយស្មោះត្រង់ មុននឹងវិនិច្ឆ័យអ្នកដទៃ។",
    does:["I change what I can in myself before I critique others.", "I’m on time, and I finish what I said I’d do.", "I lead myself well (rest, health, self-control), even when no one is watching."],
    doesKm:["ខ្ញុំផ្លាស់ប្តូរអ្វីដែលខ្ញុំអាចផ្លាស់ប្តូរបាននៅក្នុងខ្លួនខ្ញុំ មុននឹងរិះគន់អ្នកដទៃ។", "ខ្ញុំមកទាន់ពេល ហើយខ្ញុំធ្វើឱ្យចប់ នូវអ្វីដែលខ្ញុំបាននិយាយថានឹងធ្វើ។", "ខ្ញុំដឹកនាំខ្លួនឯងបានល្អ (ការសម្រាក សុខភាព និងការគ្រប់គ្រងខ្លួនឯង) ទោះបីជាគ្មាននរណាម្នាក់មើលឃើញក៏ដោយ។"],
    verse:"Luke 16:10 — Whoever is faithful in small things will be faithful in big things.", verseKm:"លូកា ១៦:១០ — អ្នកណាដែលស្មោះត្រង់ក្នុងរឿងតូច ក៏នឹងស្មោះត្រង់ក្នុងរឿងធំដែរ។",
    not:"Not perfectionism or burnout. Faithful is steady, not frantic, and rest is part of it. Honest self-evaluation, never self-condemnation.", notKm:"មិនមែនជាការចង់បានភាពល្អឥតខ្ចោះ ឬការធ្វើការរហូតដល់អស់កម្លាំងទេ។ ស្មោះត្រង់ មានភាពនឹងនរ មិនប្រញាប់ប្រញាល់ ហើយការសម្រាកក៏ជាផ្នែកមួយរបស់វា។ ពិនិត្យខ្លួនឯងដោយស្មោះត្រង់ តែមិនដាក់ទោសខ្លួនឯងទេ។" },
  { id:'innovative', letter:'I', label:"Innovative", km:"គំនិតច្នៃប្រឌិត",
    say:"We use systems and technology, from social media to AI, to maximize organizational clarity, unity and impact, so more people are reached and discipled. We never settle for comfortable; we keep improving.",
    sayKm:"យើងប្រើប្រាស់ប្រព័ន្ធទំនើប និងបច្ចេកវិទ្យា ចាប់ពីបណ្តាញសង្គម រហូតដល់បញ្ញាសិប្បនិម្មិត ដើម្បីបង្កើនភាពច្បាស់លាស់ ការរួបរួម និងឥទ្ធិពលរបស់យើង ដើម្បីឱ្យមនុស្សកាន់តែច្រើន បានឮដំណឹងល្អ និងក្លាយជាសិស្សរបស់ព្រះយេស៊ូវ។ យើងមិនដែលស្កប់ចិត្តនឹងភាពស្រួលស្រាលទេ យើងបន្តកែលម្អជានិច្ច។",
    does:["I learn and use the tools we have (the app, social media, AI) to serve the mission.", "I don’t settle for comfortable. I look for one thing to do better.", "I try a new idea before I say no."],
    doesKm:["ខ្ញុំរៀន និងប្រើឧបករណ៍ដែលយើងមាន (កម្មវិធី បណ្តាញសង្គម និង AI) ដើម្បីបម្រើបេសកកម្ម។", "ខ្ញុំមិនស្កប់ចិត្តនឹងភាពស្រួលទេ។ ខ្ញុំរកមើលរឿងមួយ ដែលខ្ញុំអាចធ្វើបានល្អជាងមុន។", "ខ្ញុំសាកល្បងគំនិតថ្មី មុននឹងនិយាយថា ទេ។"],
    verse:"Isaiah 43:19 — See, I am doing a new thing.", verseKm:"អេសាយ ៤៣:១៩ — ព្រះមានបន្ទូលថា ទ្រង់កំពុងធ្វើការថ្មីមួយ។",
    not:"Not tech for its own sake, or change for change’s sake. Tools serve people and the mission.", notKm:"មិនមែនជាការប្រើបច្ចេកវិទ្យា ដើម្បីតែបច្ចេកវិទ្យា ឬការផ្លាស់ប្តូរ ដើម្បីតែការផ្លាស់ប្តូរទេ។ ឧបករណ៍ត្រូវបម្រើមនុស្ស និងបេសកកម្ម។" },
  { id:'generous', letter:'G', label:"Generous", km:"សប្បុរស",
    say:"We give sacrificially of our time, talents and treasures, and love others as ourselves. Nation over location: we protect unity across YWAM GP and the wider Church over growing our own ministry.",
    sayKm:"យើងលះបង់ពេលវេលា សមត្ថភាព និងទ្រព្យសម្បត្ដិរបស់យើង ហើយស្រឡាញ់អ្នកដទៃដូចស្រឡាញ់ខ្លួនយើង។ ផ្តល់អាទិភាពដល់ប្រទេសលើតំបន់៖ យើងការពារការរួបរួមនៅ YWAM GP និងនៅក្នុងពួកជំនុំរបស់ព្រះគ្រីស្ទទាំងមូល ជាជាងពង្រីកកិច្ចការបម្រើផ្ទាល់ខ្លួនរបស់យើង។",
    does:["I welcome people (guests, teams, new staff) like family.", "I put YWAM GP’s unity and the bigger mission over growing my own ministry.", "I share what I have (time, skills and money), even when it costs me."],
    doesKm:["ខ្ញុំស្វាគមន៍មនុស្ស (ភ្ញៀវ ក្រុមនានា និងបុគ្គលិកថ្មី) ដូចជាក្រុមគ្រួសារ។", "ខ្ញុំផ្តល់អាទិភាពដល់ការរួបរួមរបស់ YWAM GP និងបេសកកម្មដ៏ធំ លើការពង្រីកកិច្ចការបម្រើផ្ទាល់ខ្លួនរបស់ខ្ញុំ។", "ខ្ញុំចែករំលែកអ្វីដែលខ្ញុំមាន (ពេលវេលា ជំនាញ និងលុយ) ទោះបីជាវាធ្វើឱ្យខ្ញុំខាតក៏ដោយ។"],
    verse:"Acts 4:32 — All the believers were one in heart and mind, and shared everything they had.", verseKm:"កិច្ចការ ៤:៣២ — អ្នកជឿទាំងអស់មានចិត្ត និងគំនិតតែមួយ ហើយពួកគេចែករំលែកអ្វីៗទាំងអស់ដែលពួកគេមាន។",
    not:"Not giving to be seen, or saying yes to everything. Generous people still keep healthy limits.", notKm:"មិនមែនជាការឱ្យ ដើម្បីឱ្យគេមើលឃើញ ឬការឆ្លើយព្រមគ្រប់រឿងទេ។ មនុស្សសប្បុរស នៅតែរក្សាព្រំដែនដែលល្អ។" },
  { id:'humble', letter:'H', label:"Humble", km:"ការចុះចូល",
    say:"We submit to one another and practice radical honesty: living transparently and vulnerably, even about our sexuality and our finances, and asking for feedback regularly. We walk in the light: not hiding, but being known.",
    sayKm:"យើងចុះចូលនឹងគ្នាទៅវិញទៅមក ហើយក្លាហានក្នុងការនិយាយ និងទទួលយកការពិតនៅក្នុងជីវិត៖ យើងរស់នៅដោយបើកចំហ និងមិនលាក់បាំង សូម្បីតែអំពីផ្លូវភេទ និងហិរញ្ញវត្ថុរបស់យើង ហើយសុំមតិកែលម្អជាប្រចាំ។ ដូចនៅក្នុង ១យ៉ូហាន ជំពូក ១ យើងដើរក្នុងពន្លឺ៖ មិនលាក់ខ្លួនទេ តែឱ្យគេស្គាល់យើង។",
    does:["I’m open about my life, including my sexuality and finances, with my mentor and my community.", "I ask for feedback and receive correction without defending myself.", "I ask questions more than I give opinions, and I’d rather be real than right."],
    doesKm:["ខ្ញុំបើកចំហអំពីជីវិតរបស់ខ្ញុំ រួមទាំងផ្លូវភេទ និងហិរញ្ញវត្ថុ ជាមួយអ្នកណែនាំ និងសហគមន៍របស់ខ្ញុំ។", "ខ្ញុំសុំមតិកែលម្អ ហើយទទួលយកការកែតម្រូវ ដោយមិនការពារខ្លួន។", "ខ្ញុំសួរសំណួរច្រើនជាងឱ្យយោបល់ ហើយខ្ញុំចង់ជាខ្លួនឯងពិតៗ ជាជាងចង់ជាអ្នកត្រូវ។"],
    verse:"1 John 1:7 — If we walk in the light, we have fellowship with one another.", verseKm:"១យ៉ូហាន ១:៧ — បើយើងដើរក្នុងពន្លឺ យើងមានសេចក្តីប្រកបជាមួយគ្នាទៅវិញទៅមក។",
    not:"Not shaming, or calling people out in public, and not putting yourself down. Openness is safe, private and full of grace.", notKm:"មិនមែនជាការធ្វើឱ្យគេអាម៉ាស់ ការចង្អុលកំហុសគេនៅមុខមនុស្ស ឬការមើលងាយខ្លួនឯងទេ។ ការបើកចំហ មានសុវត្ថិភាព ជារឿងឯកជន និងពោរពេញដោយព្រះគុណ។" },
  { id:'tenacious', letter:'T', label:"Tenacious", km:"ការខិតខំប្រឹងប្រែង",
    say:"We’re driven by love to become all God has created us to be and accomplish all he’s called us to do. We hear and obey, and we don’t give up: grit, passion and perseverance for the long haul.",
    sayKm:"យើងត្រូវបានជំរុញដោយសេចក្តីស្រឡាញ់ ដើម្បីអភិវឌ្ឍខ្លួនឯង ឱ្យក្លាយជាមនុស្សដែលព្រះបានបង្កើតយើងមក និងសម្រេចបាននូវអ្វីដែលទ្រង់បានត្រាស់ហៅយើងឱ្យធ្វើ។ យើងស្តាប់ ហើយស្តាប់បង្គាប់ ហើយយើងមិនបោះបង់ទេ៖ ចិត្តតស៊ូ ចិត្តស្រឡាញ់យ៉ាងខ្លាំង និងការព្យាយាមជាប់លាប់ សម្រាប់ផ្លូវវែង។",
    does:["I listen to God and do what he says, even when it’s hard.", "I keep going through hard seasons and finish what God gave me.", "I keep growing, reading and learning, so my life bears fruit."],
    doesKm:["ខ្ញុំស្តាប់ព្រះ ហើយធ្វើតាមអ្វីដែលទ្រង់មានបន្ទូល ទោះបីជាវាពិបាកក៏ដោយ។", "ខ្ញុំបន្តទៅមុខ ឆ្លងកាត់រដូវដ៏ពិបាក ហើយបញ្ចប់អ្វីដែលព្រះបានប្រគល់ឱ្យខ្ញុំ។", "ខ្ញុំបន្តរីកលូតលាស់ អាន និងរៀន ដើម្បីឱ្យជីវិតរបស់ខ្ញុំបង្កើតផល។"],
    verse:"Galatians 6:9 — Don’t grow weary of doing good; at the right time we will reap, if we don’t give up.", verseKm:"កាឡាទី ៦:៩ — កុំណាយចិត្តក្នុងការធ្វើល្អឡើយ ព្រោះដល់ពេលកំណត់ យើងនឹងច្រូតកាត់ផល បើយើងមិនបោះបង់។",
    not:"Not stubbornness or workaholism. Grit listens to God, rests, and changes course when he says so.", notKm:"មិនមែនជាភាពរឹងរូស ឬការញៀនការងារទេ។ ចិត្តតស៊ូ ស្តាប់ព្រះ សម្រាក ហើយប្តូរទិសដៅ ពេលទ្រង់មានបន្ទូលប្រាប់។" }
];
function ooValName_(v){ return LANG==='km' ? v.km : v.label; }
var OO_PER_MONTH=2;
function ooById_(id){ return (S.oneOnOnes||[]).filter(function(o){ return o.id===id; })[0]||null; }
function ooHeldThisMonth_(menteeId){
  var m=todayStr().slice(0,7);
  return (S.oneOnOnes||[]).filter(function(o){ return o.status==='held' && o.menteeId===menteeId && String(o.heldOn||'').slice(0,7)===m; }).length;
}
/* ●○ 1 of 2 1-on-1s this month */
function ooMonthHtml_(menteeId){
  var n=ooHeldThisMonth_(menteeId), dots='', ok=n>=OO_PER_MONTH;
  for(var i=0;i<Math.max(OO_PER_MONTH,n);i++) dots+='<i class="ooDot'+(i<n?' on':'')+'"></i>';
  return '<div class="ooMonth'+(ok?' ok':'')+'">'+dots+'<span class="ooTxt">'+
    esc(ok ? gpT('{n} 1-on-1s this month ✓',{n:n}) : gpT('{n} of {target} 1-on-1s this month',{n:n,target:OO_PER_MONTH}))+'</span></div>';
}
/* How a mentee is doing with THEIR 1-on-1s (Nov 2026, Uriah): for a mentee who mentors other people, getMyMentees (and
   the boot's mentees) carries `oo` = { held, met, people:[{id, name (first name), held}] } for this month — counts and
   first names only. One quiet line on Mentorship's row; the short list on the mentee's own page. Nothing for a mentee who
   mentors nobody. */
function ooTheirsOf_(menteeId){
  var m=(S.mentees||[]).filter(function(p){ return p.id===menteeId; })[0];
  return m && m.oo && m.oo.people && m.oo.people.length ? m.oo : null;
}
function ooTheirsLineHtml_(menteeId){
  var o=ooTheirsOf_(menteeId); if(!o) return '';
  var n=o.people.length;
  return '<span class="ooTheirs" data-ootheirs="'+esc(menteeId)+'">'+esc(n===1
    ? gpT('Their 1-on-1s this month: {held} held with their 1 person',{held:o.held})
    : gpT('Their 1-on-1s this month: {held} held with {met} of {n} people',{held:o.held, met:o.met, n:n}))+'</span>';
}
function ooTheirsListHtml_(m){
  var o=ooTheirsOf_(m.id); if(!o) return '';
  var first=String(m.name||'').split(' ')[0];
  return '<h3 id="ooTheirs">🤝 '+esc(gpT('{name}’s own 1-on-1s this month',{name:first}))+' <small>· '+o.held+'</small></h3><div class="card">'+
    '<p class="sub" style="margin:0 0 6px">'+esc(gpT('The people {name} mentors, and the 1-on-1s {name} has held with each this month. Only the count — what they talked about stays between the two of them.',{name:first}))+'</p>'+
    o.people.map(function(x){
      var dots='', ok=x.held>=OO_PER_MONTH;
      for(var i=0;i<Math.max(OO_PER_MONTH, x.held);i++) dots+='<i class="ooDot'+(i<x.held?' on':'')+'"></i>';
      return '<div class="ooTheirsRow" data-ootheirsrow="'+esc(x.id)+'"><span class="ooTheirsName">'+esc(x.name)+'</span><span class="ooMonth'+(ok?' ok':'')+'" style="margin:0">'+dots+
        '<span class="ooTxt">'+esc(ok ? gpT('{n} of {target} ✓',{n:x.held, target:OO_PER_MONTH}) : gpT('{n} of {target}',{n:x.held, target:OO_PER_MONTH}))+'</span></span></div>'; }).join('')+'</div>';
}
/* A 1-on-1's day on Cambodia's calendar: the day it was held, else the day it was
   asked. heldOn is a Phnom Penh date already; `created` is a UTC timestamp, whose
   first ten characters are the UTC date — between midnight and 7am that was
   yesterday, so a request made just now sorted (and showed) before one held today. */
function ooDay_(o){
  if(o.heldOn) return o.heldOn;
  var c=String(o.created||''); if(!c) return '';
  var d=new Date(new Date(c).getTime()+7*3600000);
  return isNaN(d) ? c.slice(0,10) : d.toISOString().slice(0,10);
}
/* every 1-on-1 of one mentee, newest first (by the day held, else asked) */
function ooPairRows_(menteeId){
  var key=function(o){ return ooDay_(o)+'|'+(o.created||''); };
  return (S.oneOnOnes||[]).filter(function(o){ return o.menteeId===menteeId && o.status!=='declined'; })
    .sort(function(a,b){ return key(a)<key(b) ? 1 : -1; });
}
function ooOpen_(o){ return o.status==='pending' || o.status==='accepted'; }
function ooLastPrep_(menteeId, cur){
  var rows=ooPairRows_(menteeId), k=cur ? rows.indexOf(cur)+1 : 0;
  for(; k<rows.length; k++) if(rows[k].prep) return rows[k].prep;
  return null;
}
function ooLastFollow_(menteeId, cur){
  var rows=ooPairRows_(menteeId), k=cur ? rows.indexOf(cur)+1 : 0;
  for(; k<rows.length; k++) if(rows[k].status==='held' && (rows[k].followUps||[]).length) return rows[k];
  return null;
}
function ooGo_(id, withId, live, as){
  S.ooAs=(!id && (as==='mentor' || as==='mentee')) ? as : null;   // two who mentor each other: which of the two this 1-on-1 is
  if(S.view!=='oneonone') S.ooBack=S.view;
  S.view='oneonone'; S.ooId=id||null; S.ooWith=withId||null; S.ooEditPrep=null; S.bellOpen=false;
  S.ooLive=live && id ? id : null; S.ooLogOpen=false; S.ooTimeEdit=null;
  render(); window.scrollTo(0,0);
}
/* The mentee's check-in being written — kept on S so a tap on a 1-5 button
   (which re-renders) never loses what they have typed. */
/* A check-in being answered is also kept on the phone (`gp-oo-drafts`, this person's, a week), so the app reloading for a new
   version — or being closed — half way through loses none of it; a save that lands drops it. */
function ooDraftStore_(){ var v=null; try { v=JSON.parse(lsGet('gp-oo-drafts')||'null'); } catch(e){} var u=(S.auth&&S.auth.user)||'';
  if(!(v && v.u===u && v.k && typeof v.k==='object')) v={ u:u, k:{} };
  Object.keys(v.k).forEach(function(k){ if(!(v.k[k] && v.k[k].t>Date.now()-7*86400000)) delete v.k[k]; }); return v; }
function ooDraftKeep_(key){ var st=ooDraftStore_(), d=S.ooDrafts && S.ooDrafts[key]; if(d) st.k[key]={ t:Date.now(), d:d }; lsSet('gp-oo-drafts', JSON.stringify(st)); }
function ooDraftDrop_(key){ if(S.ooDrafts) delete S.ooDrafts[key]; var st=ooDraftStore_(); delete st.k[key]; lsSet('gp-oo-drafts', JSON.stringify(st)); }
function ooDraft_(key, from){
  if(!S.ooDrafts) S.ooDrafts={};
  if(!S.ooDrafts[key]){ var kept=ooDraftStore_().k[key];
    if(kept && kept.d && typeof kept.d==='object'){ var kd=kept.d; S.ooDrafts[key]={ areas:kd.areas||{}, values:kd.values||{}, helpWith:kd.helpWith||'', workingOn:kd.workingOn||'', other:kd.other||'', note:kd.note||'', whenDate:kd.whenDate||'', whenTime:kd.whenTime||'' }; return S.ooDrafts[key]; } }
  if(!S.ooDrafts[key]){
    var p=from||{};
    S.ooDrafts[key]={ areas:JSON.parse(JSON.stringify(p.areas||{})), values:JSON.parse(JSON.stringify(p.values||{})),
      helpWith:p.helpWith||'', workingOn:p.workingOn||'', other:p.other||'', note:'' };
  }
  return S.ooDrafts[key];
}
/* The notes being written in a 1-on-1 are kept on the phone as they are typed (`gp-oo-notes`, by 1-on-1),
   so closing the app mid-meeting loses nothing; a save that lands drops them. */
function ooNotesStore_(){ var v=null; try { v=JSON.parse(lsGet('gp-oo-notes')||'null'); } catch(e){} return (v && v.u===(S.auth&&S.auth.user) && v.k) ? v : { u:(S.auth&&S.auth.user)||'', k:{} }; }
function ooNotesKeep_(key){ var st=ooNotesStore_(); if(S.ooNotes && S.ooNotes[key]) st.k[key]=S.ooNotes[key]; lsSet('gp-oo-notes', JSON.stringify(st)); }
function ooNotesDrop_(key){ if(S.ooNotes) delete S.ooNotes[key]; var st=ooNotesStore_(); delete st.k[key]; lsSet('gp-oo-notes', JSON.stringify(st)); }
function ooNotesDraft_(key, o){
  if(!S.ooNotes) S.ooNotes={};
  if(!S.ooNotes[key]){ var kept=ooNotesStore_().k[key]; if(kept && Array.isArray(kept.followUps)) S.ooNotes[key]=kept; }
  if(!S.ooNotes[key]){
    S.ooNotes[key]={ heldOn:(o&&o.heldOn)||todayStr(), notes:(o&&o.notes)||'',
      followUps:((o&&o.followUps)||[]).map(function(f){ return f.text; }) };
    if(!S.ooNotes[key].followUps.length) S.ooNotes[key].followUps=[''];
  }
  return S.ooNotes[key];
}
function ooScaleRowHtml_(kind, id, labelHtml, val){
  var b=''; for(var n=1;n<=5;n++) b+='<button type="button" data-'+kind+'="'+id+'|'+n+'" class="'+(val===n?'on':'')+'" aria-label="'+n+'">'+n+'</button>';
  return '<div class="ooQ"><div class="ooQLabel">'+labelHtml+'</div><div class="scale ooScale">'+b+'</div></div>';
}
function ooPrepFormHtml_(key, d){
  var h='<p class="sub" style="margin:2px 0 6px">'+esc(t('A quick, honest check-in, so your 1-on-1 can focus on what matters. 1 = struggling · 5 = thriving.'))+'</p>';
  h+='<div class="mentorLabel" style="margin-top:8px">'+esc(t('How I’m doing'))+'</div>';
  OO_AREAS.forEach(function(a){ h+=ooScaleRowHtml_('ooarea', a.id, a.emoji+' '+esc(t(a.label)), d.areas[a.id]); });
  h+='<div class="mentorLabel" style="margin-top:14px">'+esc(t('Living our values — FIGHT'))+'</div>'+
    '<p class="sub ooFlow">'+esc(LANG==='km' ? OO_FLOW.km : OO_FLOW.en)+'</p>';
  OO_VALUES.forEach(function(v){
    var km=LANG==='km', b=''; for(var n=1;n<=5;n++) b+='<button type="button" data-ooval="'+v.id+'|'+n+'" class="'+(d.values[v.id]===n?'on':'')+'" aria-label="'+n+'">'+n+'</button>';
    h+='<div class="ooQ ooQv"><div class="ooQLabel"><b class="ooLetter">'+v.letter+'</b>'+esc(ooValName_(v))+'</div>'+
      '<div class="ooVSay">'+esc(km ? v.sayKm : v.say)+'</div>'+
      '<ul class="ooBeh">'+(km ? v.doesKm : v.does).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'+
      '<details class="ooMore"><summary>📖 '+esc(t('Verse · what it isn’t'))+'</summary>'+
        '<div class="ooVerse">'+esc(km ? v.verseKm : v.verse)+'</div><div class="ooNot">🚧 '+esc(km ? v.notKm : v.not)+'</div></details>'+
      '<div class="scale ooScale">'+b+'</div></div>';
  });
  h+='<label class="f" style="margin-top:14px">'+esc(t('Is there anything specific you’d like help with?'))+'</label>'+
    '<textarea data-oodraft="helpWith" maxlength="600" rows="2">'+esc(d.helpWith)+'</textarea>'+
    '<label class="f">'+esc(t('What are you working toward right now? (your personal goals)'))+'</label>'+
    '<textarea data-oodraft="workingOn" maxlength="600" rows="2">'+esc(d.workingOn)+'</textarea>'+
    '<label class="f">'+esc(t('Anything else your mentor should know? (optional)'))+'</label>'+
    '<textarea data-oodraft="other" maxlength="600" rows="2">'+esc(d.other)+'</textarea>';
  return h;
}
function ooTrendHtml_(n, was){
  if(!was || !n || n===was) return '';
  return '<span class="ooTrend '+(n>was?'up':'down')+'">'+(n>was?'▲':'▼')+Math.abs(n-was)+'</span>';
}
function ooPrepSummaryHtml_(p, prev){
  prev=prev||{areas:{},values:{}};
  var h='<div class="mentorLabel">'+esc(t('How I’m doing'))+'</div>';
  OO_AREAS.forEach(function(a){
    var n=p.areas&&p.areas[a.id], segs='';
    for(var i=1;i<=5;i++) segs+='<i class="'+(n&&i<=n?'on s'+(n<=2?'lo':n===3?'mid':'hi'):'')+'"></i>';
    h+='<div class="ooSum"><span class="ooSumLabel">'+a.emoji+' '+esc(t(a.label))+'</span><span class="ooSegs">'+segs+'</span>'+
      '<span class="ooSumN">'+(n?n+'/5':'—')+ooTrendHtml_(n, prev.areas&&prev.areas[a.id])+'</span></div>';
  });
  h+='<div class="mentorLabel" style="margin-top:12px">'+esc(t('Living our values — FIGHT'))+'</div><div class="ooVals">';
  OO_VALUES.forEach(function(v){
    var n=p.values&&p.values[v.id];
    h+='<div class="ooVal'+(n&&n<=2?' lo':'')+'"><b>'+v.letter+'</b><span>'+(n||'—')+ooTrendHtml_(n, prev.values&&prev.values[v.id])+'</span><small>'+esc(ooValName_(v))+'</small></div>';
  });
  h+='</div>';
  [['helpWith','Would like help with'],['workingOn','Working toward'],['other','Also']].forEach(function(q){
    if(p[q[0]]) h+='<div class="ooQuoteLabel">'+esc(t(q[1]))+'</div><div class="ooQuote">'+esc(p[q[0]])+'</div>';
  });
  return h;
}
function ooNotesFormHtml_(key){
  var d=ooNotesDraft_(key, key.indexOf('new:')===0 ? null : ooById_(key));
  var h='<label class="f">'+esc(t('Date you met'))+'</label><input type="date" id="ooHeldOn" max="'+todayStr()+'" value="'+esc(d.heldOn)+'">'+
    '<label class="f">'+esc(t('Notes'))+'</label>'+
    '<textarea data-oonote="notes" maxlength="2000" rows="4" placeholder="'+esc(t('What did you talk about? What stood out?'))+'">'+esc(d.notes)+'</textarea>'+
    '<label class="f">'+esc(t('To follow up next time'))+'</label>';
  d.followUps.forEach(function(f,i){
    h+='<input type="text" class="ooFuIn" maxlength="200" data-oofu="'+i+'" value="'+esc(f)+'" placeholder="'+esc(t('Something they are growing in, or will try'))+'">';
  });
  if(d.followUps.length<10) h+='<button class="linkbtn inline" id="ooFuAdd" style="display:block;margin:4px 0 8px">＋ '+esc(t('Add another'))+'</button>';
  return h+'<p class="hint" style="margin-top:6px">🔒 '+esc(t('Only the two of you see the check-in and these notes.'))+'</p>';
}
function ooFollowUpsHtml_(o, canTick){
  return (o.followUps||[]).map(function(f,i){
    return '<button class="ooFu'+(f.done?' done':'')+'"'+(canTick?' data-ootick="'+esc(o.id)+'|'+i+'"':' disabled')+'><span class="ooTick">'+(f.done?'✓':'')+'</span>'+esc(f.text)+'</button>';
  }).join('');
}
function ooStatusHtml_(o){
  if(o.status==='held') return '<span class="pill approved">'+esc(gpT('Done · {date}',{date:fmtDateShort_(o.heldOn)}))+'</span>';
  if(o.status==='accepted') return '<span class="pill approved">'+esc(o.when ? '📅 '+ooWhenNice_(o.when) : t('Accepted'))+'</span>';
  if(o.status==='declined') return '<span class="pill denied">'+esc(t('Declined'))+'</span>';
  return '<span class="pill pending">'+esc(o.mine ? gpT('Sent · waiting for {name}',{name:String(o.otherName||'').split(' ')[0]}) : t('Waiting for you to set a time'))+'</span>';
}
function ooGoalsHtml_(goals){
  var yr=new Date().getFullYear();
  goals=(goals||[]).filter(function(g){ return Number(g.year)===yr; });
  if(!goals.length) return '<p class="sub" style="margin:4px 0">'+esc(t('No goals for this year yet.'))+'</p>';
  return goals.map(function(g){
    return '<div class="smartGoal"><div class="smartTitle">'+esc(g.title)+'</div>'+
      '<div class="bar"><div class="barFill'+(g.pct>=100?' done':'')+'" style="width:'+(g.pct||0)+'%"></div></div>'+
      '<div class="smartActions"><span class="smartPct">'+esc(smartProgressLine_(g))+'</span></div></div>';
  }).join('');
}
/* ---------- a 1-on-1, step by step (Nov 2026, Andrew: "a bit confusing … how asking for a 1 on 1 works …
   fill out the questions before coming into a 1 on 1 … press begin 1 on 1 and add in notes and follow up") ----------
   Five steps, said once on the strip at the top: Ask · Day & time · Check-in · Meet · Done. Under it one card
   says what happens next and holds its one button; the check-in comes before the meeting; and the mentor runs the
   meeting itself — Begin 1-on-1 opens notes and follow-ups (kept on the phone as they are typed), Finish counts it. */
var OO_STEPS=[['ask','Ask'],['time','Day & time'],['prep','Check-in'],['meet','Meet'],['done','Done']];
function ooStepsHtml_(o){
  var held=!!o && o.status==='held';
  var done={ ask:!!o, time:held || !!(o && o.when && o.status!=='pending'), prep:held || !!(o && o.prep), meet:held, done:held };
  var now=-1; OO_STEPS.forEach(function(s,i){ if(now<0 && !done[s[0]]) now=i; });
  return '<ol class="ooSteps" id="ooSteps">'+OO_STEPS.map(function(s,i){
    return '<li class="'+(done[s[0]]?'done':'')+(i===now?' now':'')+'" data-oostep="'+s[0]+'"><span class="ooStepN">'+(done[s[0]]?'✓':(i+1))+'</span><span class="ooStepL">'+esc(t(s[1]))+'</span></li>';
  }).join('')+'</ol>';
}
/* the few lines that say how it works — on the Mentorship page, folded */
function ooHowHtml_(){
  return '<details class="ooHow" id="ooHow"><summary>💡 '+esc(t('How a 1-on-1 works'))+'</summary><ol>'+
    '<li>☕ '+esc(t('Either of you asks, from this page.'))+'</li>'+
    '<li>📅 '+esc(t('The one asked picks a day and time — that is the yes, and the other gets a notification.'))+'</li>'+
    '<li>📝 '+esc(t('Before you meet, the one being mentored answers a short check-in.'))+'</li>'+
    '<li>▶ '+esc(t('When you sit down together, the mentor taps Begin 1-on-1, writes notes and what to follow up, then Finish.'))+'</li>'+
    '</ol><p class="hint" style="margin:6px 0 0">'+esc(t('Two a month is the aim — each one finished counts.'))+'</p></details>';
}
/* The one asking may suggest a day and time (Nov 2026, Andrew); the one asked accepts it with one tap or picks
   another. A suggestion whose day has gone by is treated as none. */
function ooSuggested_(o){ return o && o.status==='pending' && o.when && String(o.when).slice(0,10)>=todayStr() ? o.when : ''; }
function ooSuggestFieldsHtml_(d, first){
  return '<label class="f">'+esc(t('Suggest a day and time (optional)'))+'</label>'+
    '<div class="ooTime"><input type="date" data-oodraft="whenDate" id="ooSugDate" min="'+esc(todayStr())+'" value="'+esc(d.whenDate||'')+'" aria-label="'+esc(t('Day'))+'">'+
    '<input type="time" data-oodraft="whenTime" id="ooSugTime" step="900" value="'+esc(d.whenTime||'')+'" aria-label="'+esc(t('Time'))+'"></div>'+
    '<p class="hint" style="margin:0 0 6px">'+esc(gpT('{name} can accept it, or pick another time. Leave it empty and {name} picks.',{name:first}))+'</p>';
}
/* "accept this time" or "pick another" for a 1-on-1 someone suggested a time for */
function ooSuggestTakeHtml_(o, first){
  var w=ooSuggested_(o);
  var h='<div class="ooLine ooSuggest" data-oosuggest="'+esc(o.id)+'">📅 <b>'+esc(ooWhenNice_(w))+'</b> <span class="pmeta">· '+esc(gpT('{name} suggests this time',{name:first}))+'</span></div>';
  if(S.ooTimeEdit===o.id) return h+'<div class="ooLine">'+esc(t('Pick another day and time:'))+'</div>'+ooTimePickHtml_(o.id, true, w);
  return h+'<div class="ooActsRow"><button class="btn small" data-ooacceptwhen="'+esc(o.id)+'">✓ '+esc(t('Accept this time'))+'</button>'+
    '<button class="linkbtn inline" data-oochange="'+esc(o.id)+'">'+esc(t('Pick another time'))+'</button></div>';
}
/* a new 1-on-1 with someone: am I their mentor in it? With two who mentor each other, the button tapped says (S.ooAs) */
function ooNewAsMentor_(withId){ var theyMine=(S.mentees||[]).some(function(p){ return p.id===withId; }), iTheirs=!!(S.me && S.me.mentorId===withId && S.me.mentorStatus==='approved');
  if(theyMine && iTheirs) return S.ooAs!=='mentee'; return theyMine; }
function oneOnOneHtml(){
  var o=S.ooId ? ooById_(S.ooId) : null;
  var withId=o ? o.otherId : S.ooWith;
  var who=personOf(withId), name=who ? who.name : (o ? o.otherName : nameOf(withId)), first=String(name||'').split(' ')[0];
  var iMentor=o ? o.iMentor : ooNewAsMentor_(withId);
  var menteeId=o ? o.menteeId : (iMentor ? withId : S.me.id);
  var held=!!o && o.status==='held';
  var live=!!o && iMentor && S.ooLive===o.id && o.status!=='declined' && (o.status!=='pending');
  var h='<button class="linkbtn" id="ooBack" style="text-align:left;text-decoration:none">← '+esc(t('Back'))+'</button>';
  h+='<div class="card ooHead"><div class="mentorBlock" style="padding:0">'+avatarHtml(who||{name:name},'sm')+
    '<div style="flex:1"><div class="mentorName">☕ '+esc(gpT('1-on-1 with {name}',{name:name}))+'</div>'+
    '<div class="mentorMeta">'+esc(iMentor ? gpT('You mentor {name}',{name:first}) : gpT('{name} is your mentor',{name:first}))+'</div>'+
    (o && o.note ? '<div class="mentorMeta">“'+esc(o.note)+'”</div>' : '')+'</div></div>'+
    ooMonthHtml_(menteeId)+'</div>';
  if(!o || o.status!=='declined') h+=ooStepsHtml_(o);

  var last=ooLastFollow_(menteeId, o);
  var lastHtml = last ? '<h3>🔁 '+esc(t('From last time'))+' <small>· '+esc(fmtDateShort_(last.heldOn))+'</small></h3><div class="card">'+
    '<p class="sub" style="margin:0 0 6px">'+esc(t('Things you said you’d follow up — tick what’s done.'))+'</p>'+ooFollowUpsHtml_(last, true)+'</div>' : '';
  var goalsHtml=function(){
    var g='<details class="ooFold" id="ooGoalsFold"><summary>🎯 '+esc(iMentor ? gpT('{name}’s goals this year',{name:first}) : t('Your goals this year'))+'</summary><div class="card">';
    if(iMentor) g+=(S.ooGoalsFor===menteeId && S.ooGoals) ? ooGoalsHtml_(S.ooGoals) : '<p class="sub" style="margin:4px 0">'+esc(t('Loading…'))+'</p>';
    else g+=ooGoalsHtml_(S.smartGoals);
    return g+'</div></details>';
  };

  /* ---- a new one ---- */
  if(!o){
    if(!iMentor){
      var d=ooDraft_('new:'+withId, ooLastPrep_(S.me.id));
      h+='<div class="card ooNext" id="ooNext"><div class="ooNextTitle">☕ '+esc(gpT('Asking {name} for a 1-on-1',{name:first}))+'</div>'+
        '<p class="sub" style="margin:4px 0 0">'+esc(gpT('First answer a few questions. {name} sees them with your request, so your time together can focus on what matters.',{name:first}))+'</p></div>';
      h+='<h3>📝 '+esc(t('Step 1 · Your check-in'))+'</h3><div class="card">'+ooPrepFormHtml_('new:'+withId, d)+'</div>';
      h+='<h3>☕ '+esc(t('Step 2 · Send your request'))+'</h3><div class="card">'+ooSuggestFieldsHtml_(d, first)+
        '<label class="f">'+esc(gpT('A note for {name} (optional)',{name:first}))+'</label>'+
        '<input type="text" data-oodraft="note" maxlength="300" value="'+esc(d.note)+'" placeholder="'+esc(t('e.g. Can we meet this week?'))+'">'+
        '<button class="btn" id="ooSend">☕ '+esc(gpT('Send my request to {name}',{name:first}))+'</button>'+
        '<p class="hint" style="margin:6px 0 0">'+esc(gpT('{name} says yes to the time, or picks one, and you get a notification.',{name:first}))+'</p></div>';
      return h+lastHtml;
    }
    h+='<div class="card ooNext" id="ooNext"><div class="ooNextTitle">☕ '+esc(gpT('Asking {name} for a 1-on-1',{name:first}))+'</div>'+
      '<p class="sub" style="margin:4px 0 8px">'+esc(gpT('{name} gets your request, says yes to a time, and answers a short check-in — you see it before you meet.',{name:first}))+'</p>'+
      ooSuggestFieldsHtml_(ooDraft_('new:'+withId), first)+
      '<button class="btn" id="ooAsk" style="margin:4px 0 0">☕ '+esc(gpT('Send {name} a 1-on-1 request',{name:first}))+'</button></div>';
    h+=lastHtml;
    h+='<details class="ooFold" id="ooLogFold"'+(S.ooLogOpen?' open':'')+'><summary id="ooLogHead">✍️ '+esc(t('Already met without asking here? Log it'))+'</summary><div class="card">'+
      ooNotesFormHtml_('new:'+withId)+'<button class="btn" id="ooLog">'+esc(t('Save this 1-on-1'))+'</button></div></details>';
    return h;
  }

  if(o.status==='declined') return h+'<div class="card ooNext" id="ooNext"><span class="pill denied">'+esc(t('Declined'))+'</span></div>';

  /* ---- the meeting itself (the mentor) ---- */
  if(live){
    h+='<div class="card ooNext ooLiveHead" id="ooLive"><div class="ooNextTitle">🟢 '+esc(held ? gpT('Notes from your 1-on-1 with {name}',{name:first}) : gpT('In your 1-on-1 with {name}',{name:first}))+'</div>'+
      '<p class="sub" style="margin:4px 0 0">'+esc(t('Write as you talk — it is kept on this phone until you save.'))+'</p></div>';
    /* the notes first — that is what the meeting is for — with last time's follow-ups above them and the
       check-in and goals below, to look at while you talk */
    h+=(held ? '' : lastHtml);
    h+='<h3>✍️ '+esc(t('Notes and follow-ups'))+'</h3><div class="card">'+ooNotesFormHtml_(o.id)+
      '<button class="btn" id="ooFinish">'+esc(held ? t('Save changes') : t('✓ Finish 1-on-1'))+'</button>'+
      (held ? '' : '<button class="btn ghost" id="ooSaveLater" style="margin-top:8px">'+esc(t('Save and carry on later'))+'</button>')+
      '<button class="linkbtn inline" id="ooLiveClose" style="display:block;margin:10px auto 0">'+esc(t('Close'))+'</button></div>';
    if(o.prep) h+='<details class="ooFold" id="ooPrepFold" open><summary>📝 '+esc(gpT('{name}’s check-in',{name:first}))+'</summary><div class="card">'+ooPrepSummaryHtml_(o.prep, ooLastPrep_(menteeId, o))+'</div></details>';
    return h+goalsHtml();
  }

  /* ---- what happens next, said once ---- */
  var next='';
  if(o.status==='pending' && !o.mine){
    next='<div class="ooNextTitle">🔔 '+esc(ooAskedYouText_(o))+'</div>'+
      (ooSuggested_(o) ? ooSuggestTakeHtml_(o, first) :
      '<p class="sub" style="margin:4px 0 8px">'+esc(t('Pick a day and time — that says yes, and they get a notification.'))+'</p>'+
      ooTimePickHtml_(o.id, true, ''))+
      '<button class="linkbtn inline" style="color:var(--faint)" data-121decline="'+esc(o.id)+'">'+esc(t('Can’t right now — decline'))+'</button>';
  } else if(o.status==='pending'){
    next=ooSuggested_(o) ?
      '<div class="ooNextTitle">⏳ '+esc(gpT('Waiting for {name} to say yes to your time',{name:first}))+'</div>'+
        '<div class="ooLine">📅 <b>'+esc(ooWhenNice_(o.when))+'</b> <span class="pmeta">· '+esc(t('you suggested it'))+'</span></div>'+
        '<p class="sub" style="margin:4px 0 0">'+esc(t('They can accept it or pick another time. You will get a notification.'))+'</p>' :
      '<div class="ooNextTitle">⏳ '+esc(gpT('Waiting for {name} to pick a day and time',{name:first}))+'</div>'+
      '<p class="sub" style="margin:4px 0 0">'+esc(t('You will get a notification when they do.'))+'</p>';
  } else if(held){
    next='<div class="ooNextTitle">✓ '+esc(gpT('Done · {date}',{date:fmtDateShort_(o.heldOn)}))+'</div>';
  } else {
    if(!o.when || S.ooTimeEdit===o.id){
      next='<div class="ooNextTitle">📅 '+esc(o.when ? t('Pick a new day and time') : t('Pick a day and time'))+'</div>'+ooTimePickHtml_(o.id, false, o.when);
    } else {
      next='<div class="ooNextTitle">📅 '+esc(ooWhenNice_(o.when))+'</div>'+
        '<div class="ooActsRow" style="margin:2px 0 6px"><span class="pmeta">'+esc(o.whenByMe ? t('you set it') : gpT('{name} set it',{name:first}))+'</span>'+
        '<button class="linkbtn inline" data-oochange="'+esc(o.id)+'">'+esc(t('Change the time'))+'</button></div>';
    }
    if(iMentor){
      next+='<div class="ooState">'+(o.prep ? '✓ '+esc(gpT('{name} answered the check-in — it’s below.',{name:first})) : '⏳ '+esc(gpT('{name} hasn’t answered the check-in yet.',{name:first})))+'</div>'+
        '<button class="btn ooBegin" id="ooBegin">▶ '+esc(o.notes || (o.followUps||[]).length ? t('Carry on the 1-on-1') : t('Begin 1-on-1'))+'</button>'+
        '<p class="hint" style="margin:6px 0 0">'+esc(t('When you sit down together: you’ll write notes and what to follow up as you talk.'))+'</p>';
    } else {
      next+='<div class="ooState">'+(o.prep ? '✓ '+esc(t('Your check-in is in.'))+' '+esc(gpT('When you meet, {name} takes the notes — you’ll see them here after.',{name:first})) : '📝 '+esc(t('Before you meet, answer your check-in below.')))+'</div>';
    }
  }
  h+='<div class="card ooNext" id="ooNext">'+next+'</div>';

  /* ---- the check-in ---- */
  if(!iMentor && !held && (!o.prep || S.ooEditPrep===o.id)){
    h+='<h3>📝 '+esc(t('Your check-in — before you meet'))+'</h3><div class="card">'+ooPrepFormHtml_(o.id, ooDraft_(o.id, o.prep || ooLastPrep_(S.me.id, o)))+
      '<button class="btn" id="ooSavePrep" data-id="'+esc(o.id)+'">'+esc(t('Save my check-in'))+'</button></div>';
  } else if(o.prep){
    h+='<h3>📝 '+esc(iMentor ? gpT('{name}’s check-in',{name:first}) : t('Your check-in'))+'</h3><div class="card">'+ooPrepSummaryHtml_(o.prep, ooLastPrep_(menteeId, o))+
      (!iMentor && !held ? '<button class="linkbtn inline" id="ooEditPrep" style="margin-top:10px">✏️ '+esc(t('Change my check-in'))+'</button>' : '')+'</div>';
  }

  /* ---- after: the notes and follow-ups ---- */
  if(held){
    if(o.notes || (o.followUps||[]).length){
      h+='<h3>✍️ '+esc(t('Notes and follow-ups'))+'</h3><div class="card">'+
        (o.notes ? '<div class="ooQuote">'+esc(o.notes)+'</div>' : '')+
        ((o.followUps||[]).length ? '<div class="ooQuoteLabel">'+esc(t('To follow up next time'))+'</div>'+ooFollowUpsHtml_(o, true) : '')+
        (iMentor ? '<button class="linkbtn inline" id="ooEditNotes" style="margin-top:10px">✏️ '+esc(t('Change the notes'))+'</button>' : '')+'</div>';
    } else if(iMentor) h+='<button class="btn ghost" id="ooEditNotes">✏️ '+esc(t('Add notes'))+'</button>';
    return h;
  }
  return h+lastHtml+goalsHtml();
}
/* Who asked whom, in words — "Sokha (who you mentor) is asking you for a
   1-on-1" or "Andrew, your mentor, is asking to meet you". */
function ooAskedYouText_(o){
  return o.iMentor ? gpT('{name}, who you mentor, is asking you for a 1-on-1',{name:o.otherName}) : gpT('{name}, your mentor, is asking to meet you for a 1-on-1',{name:o.otherName});
}
/* One line of a 1-on-1 history: the day, where it stands, a bit of the notes
   and how the follow-ups went. Opens its sheet. */
function ooHistRowHtml_(o){
  var when=ooDay_(o), fu=o.followUps||[], done=fu.filter(function(f){ return f.done; }).length;
  return '<button class="ooRow" data-ooopen="'+esc(o.id)+'"><span class="rowName"><b>'+esc(fmtDateShort_(when))+'</b> '+(o.status==='held' ? '<span class="pill approved">✓ '+esc(t('Done'))+'</span>' : ooStatusHtml_(o))+
    (o.notes ? '<div class="ooTodo" style="color:var(--muted)">'+esc(String(o.notes).slice(0,90))+(o.notes.length>90?'…':'')+'</div>' : '')+
    (fu.length ? '<div class="ooTodo" style="color:var(--faint)">'+esc(gpT('{done} of {n} follow-ups done',{done:done, n:fu.length}))+'</div>' : '')+
    '</span><span class="ooChev">›</span></button>';
}
/* fmtDateShort_ lives in 04-ministry-strengths.js (a second copy here was always overridden by it) */
/* On a mentee's page: this month's count, then their whole 1-on-1 history —
   what's still to happen first, then every one held, newest first. */
function ooMenteeSectionHtml_(m){ return ooMenteeSectionHtml0_(m)+ooTheirsListHtml_(m); }
function ooMenteeSectionHtml0_(m){
  var rows=ooPairRows_(m.id), first=String(m.name||'').split(' ')[0];
  var open=rows.filter(ooOpen_), held=rows.filter(function(o){ return o.status==='held'; });
  var h='<h3 id="ooHistory">☕ '+esc(t('1-on-1 history'))+' <small>· '+held.length+'</small></h3><div class="card">'+ooMonthHtml_(m.id);
  if(open.length) h+='<div class="mentorLabel" style="margin-top:10px">'+esc(t('Coming up'))+'</div>'+open.map(ooHistRowHtml_).join('');
  if(held.length){
    var all=S.ooHistAll===m.id, shown=all ? held : held.slice(0,10);
    h+='<div class="mentorLabel" style="margin-top:10px">'+esc(t('Held'))+'</div>'+shown.map(ooHistRowHtml_).join('')+
      (held.length>shown.length ? '<button class="linkbtn inline" data-oohistall="'+esc(m.id)+'" style="display:block;margin:6px 0 0">'+esc(gpT('Show all {n}',{n:held.length}))+'</button>' : '');
  } else if(!open.length) h+='<p class="sub" style="margin:10px 0 0">'+esc(gpT('No 1-on-1s with {name} yet.',{name:first}))+'</p>';
  return h+'<div class="ooActs"><button class="btn" style="margin:10px 0 0" data-request121="'+esc(m.id)+'" data-ooas="mentor">☕ '+esc(gpT('Ask {name} for a 1-on-1',{name:first}))+'</button>'+
    '<button class="btn ghost" style="margin:8px 0 0" data-oolog="'+esc(m.id)+'">✍️ '+esc(t('Log one you already had'))+'</button></div></div>';
}
/* yes to the time they suggested: the server keeps it as theirs, and both get it in GP Tasks */
function ooAcceptSuggested_(b){
  var id=b.getAttribute('data-ooacceptwhen'), o=ooById_(id); b.disabled=true; gpTap();
  run('respondToOneOnOne',[S.auth.user,S.auth.pin,id,true],function(r){
    if(r && r.ok){ S.oneOnOnes=r.oneOnOnes; S.ooTimeEdit=null; S.bellOpen=false;
      showMsg(gpT('Accepted — {name} will get a notification',{name:String((o&&o.otherName)||'').split(' ')[0]})); ooAfterAccept_(id); }
    else { b.disabled=false; showMsg(t('Could not save')); }
  });
}
function ooAfterAccept_(id){
  var o=ooById_(id);
  if(o && !o.iMentor && !o.prep){ ooGo_(id); showMsg(t('Accepted — now a quick check-in')); }
  else render();
}
function ooSaved_(d, msg){
  if(d && d.ok){ S.oneOnOnes=d.oneOnOnes; if(msg) showMsg(msg); return true; }
  showMsg(t('Could not save')); return false;
}
function bindOneOnOne_(){
  var back=document.getElementById('ooBack');
  if(back) back.onclick=function(){ S.view=S.ooBack||'week'; S.ooId=null; S.ooWith=null; S.ooLive=null; render(); window.scrollTo(0,0); };
  var o=S.ooId ? ooById_(S.ooId) : null;
  var key=o ? o.id : 'new:'+S.ooWith;
  document.querySelectorAll('[data-ooarea],[data-ooval]').forEach(function(b){
    b.onclick=function(){
      var area=b.hasAttribute('data-ooarea'), v=(b.getAttribute(area?'data-ooarea':'data-ooval')||'').split('|');
      var d=ooDraft_(key); (area?d.areas:d.values)[v[0]]=Number(v[1]); ooDraftKeep_(key);
      var q=b.closest ? b.closest('.ooQ') : null; if(q) q.classList.remove('ooMissing');
      b.parentNode.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x===b); });
    };
  });
  document.querySelectorAll('[data-oodraft]').forEach(function(el){
    el.oninput=function(){ ooDraft_(key)[el.getAttribute('data-oodraft')]=el.value; ooDraftKeep_(key); };
  });
  document.querySelectorAll('[data-oonote]').forEach(function(el){
    el.oninput=function(){ ooNotesDraft_(key, o).notes=el.value; ooNotesKeep_(key); };
  });
  document.querySelectorAll('[data-oofu]').forEach(function(el){
    el.oninput=function(){ ooNotesDraft_(key, o).followUps[Number(el.getAttribute('data-oofu'))]=el.value; ooNotesKeep_(key); };
  });
  var ho=document.getElementById('ooHeldOn');
  if(ho) ho.onchange=function(){ ooNotesDraft_(key, o).heldOn=ho.value; ooNotesKeep_(key); };
  var add=document.getElementById('ooFuAdd');
  if(add) add.onclick=function(){ ooNotesDraft_(key, o).followUps.push(''); ooNotesKeep_(key); render();
    var ins=document.querySelectorAll('[data-oofu]'); if(ins.length) ins[ins.length-1].focus(); };
  var lf=document.getElementById('ooLogFold');
  if(lf) lf.ontoggle=function(){ S.ooLogOpen=lf.open; };
  var begin=document.getElementById('ooBegin');
  if(begin) begin.onclick=function(){ gpTap(); S.ooLive=o.id; render(); window.scrollTo(0,0); };
  var en=document.getElementById('ooEditNotes');
  if(en) en.onclick=function(){ S.ooLive=o.id; render(); window.scrollTo(0,0); };
  var lc=document.getElementById('ooLiveClose');
  if(lc) lc.onclick=function(){ S.ooLive=null; render(); window.scrollTo(0,0); };
  /* only today's questions are counted and sent: an older check-in the form started from may hold answers to questions that are
     gone, and counting those said "rate each one first" for ever with every one rated */
  var pick=function(src, list){ var out={}; list.forEach(function(x){ var n=Number(src && src[x.id]); if(n>=1 && n<=5) out[x.id]=n; }); return out; };
  var prepOf=function(d){ return { areas:pick(d.areas, OO_AREAS), values:pick(d.values, OO_VALUES), helpWith:d.helpWith, workingOn:d.workingOn, other:d.other }; };
  var missing=function(d){ var a=pick(d.areas, OO_AREAS), v=pick(d.values, OO_VALUES);
    return OO_AREAS.filter(function(x){ return !a[x.id]; }).map(function(x){ return { attr:'data-ooarea', id:x.id, name:t(x.label) }; })
      .concat(OO_VALUES.filter(function(x){ return !v[x.id]; }).map(function(x){ return { attr:'data-ooval', id:x.id, name:ooValName_(x) }; })); };
  /* says WHICH one is still to rate, marks them and brings the first into view */
  var filled=function(d){ var m=missing(d); if(!m.length) return true;
    m.forEach(function(x, i){ var b=document.querySelector('['+x.attr+'^="'+x.id+'|"]'), q=b && b.closest ? b.closest('.ooQ') : null; if(!q) return; q.classList.add('ooMissing'); if(i===0){ try { q.scrollIntoView({ block:'center', behavior:'smooth' }); } catch(e){} } });
    showMsg(m.length===1 ? gpT('One left to rate: {name}',{name:m[0].name}) : gpT('{n} left to rate — the first is {name}',{n:m.length, name:m[0].name}));
    return false; };
  var ooWhy=function(r){ return !r ? '' : r.err==='closed' ? t('This 1-on-1 is already marked as done, so its check-in can’t change.') : r.err==='not_found' ? t('This check-in is for the person being mentored in this 1-on-1.') : r.err==='not_mentor_pair' ? t('You two aren’t mentor and mentee in the app right now — check Mentorship.') : r.err==='empty' ? t('Nothing to save yet — rate each one first.') : ''; };
  /* the suggested day and time: both or neither ('' = none, null = only one of the two) */
  var suggestOf=function(d){
    var dd=d.whenDate||'', tt=d.whenTime||'';
    if(!dd && !tt) return '';
    if(!dd || !tt){ showMsg(t('Pick both a day and a time — or leave both empty')); return null; }
    return dd+'T'+tt;
  };
  var send=document.getElementById('ooSend');
  if(send) send.onclick=function(){
    var d=ooDraft_(key);
    if(!filled(d)) return;
    var sw=suggestOf(d); if(sw===null) return;
    send.disabled=true;
    run('requestOneOnOne',[S.auth.user,S.auth.pin,S.ooWith,d.note,prepOf(d),sw,'mentee'],function(r){
      send.disabled=false;
      if(r && r.err==='bad_when'){ showMsg(t('Pick a day from today on')); return; }
      if(r && !r.ok && ooWhy(r)){ showMsg(ooWhy(r)); return; }
      if(ooSaved_(r, t('Request sent'))){ ooDraftDrop_(key); S.view=S.ooBack||'week'; S.ooWith=null; render(); window.scrollTo(0,0); }
    });
  };
  var ask=document.getElementById('ooAsk');
  if(ask) ask.onclick=function(){
    var sw=suggestOf(ooDraft_(key)); if(sw===null) return;
    ask.disabled=true;
    run('requestOneOnOne',[S.auth.user,S.auth.pin,S.ooWith,'',null,sw,'mentor'],function(r){
      ask.disabled=false;
      if(r && r.err==='bad_when'){ showMsg(t('Pick a day from today on')); return; }
      if(ooSaved_(r, t('Request sent'))){ if(S.ooDrafts) delete S.ooDrafts[key]; var mine=(r.oneOnOnes||[]).filter(function(x){ return x.otherId===S.ooWith && x.status==='pending' && x.mine; })[0]; if(mine){ S.ooId=mine.id; } render(); }
    });
  };
  var notesArgs=function(){
    var d=ooNotesDraft_(key, o);
    return [d.notes, d.followUps.filter(function(f){ return String(f).trim(); }), d.heldOn];
  };
  var logB=document.getElementById('ooLog');
  if(logB) logB.onclick=function(){
    var a=notesArgs();
    if(!a[2]){ showMsg(t('Pick the date you met')); return; }
    logB.disabled=true;
    run('logOneOnOne',[S.auth.user,S.auth.pin,S.ooWith,a[0],a[1],a[2]],function(r){
      logB.disabled=false;
      if(ooSaved_(r, t('Saved'))){ ooNotesDrop_(key); var row=(r.oneOnOnes||[]).filter(function(x){ return x.otherId===S.ooWith && x.status==='held'; })[0]; S.ooId=row?row.id:null; render(); window.scrollTo(0,0); }
    });
  };
  var sp=document.getElementById('ooSavePrep');
  if(sp) sp.onclick=function(){
    var d=ooDraft_(key);
    if(!filled(d)) return;
    sp.disabled=true; sp.textContent=t('Saving…');
    var back=function(){ sp.disabled=false; sp.textContent=t('Save my check-in'); };
    run('saveOneOnOnePrep',[S.auth.user,S.auth.pin,o.id,prepOf(d)],function(r){
      back();
      if(r && !r.ok && ooWhy(r)){ showMsg(ooWhy(r)); return; }
      if(ooSaved_(r, t('Saved — your mentor can see it now'))){ ooDraftDrop_(key); S.ooEditPrep=null; render(); window.scrollTo(0,0); }
    }, function(){ back(); showMsg(t('No connection — your answers are kept on this phone. Tap Save again when you’re online.')); });
  };
  var ep=document.getElementById('ooEditPrep');
  if(ep) ep.onclick=function(){ S.ooEditPrep=o.id; if(S.ooDrafts) delete S.ooDrafts[key]; render(); };
  /* Finish: held on the day picked (today unless changed) — it counts toward the month */
  var fin=document.getElementById('ooFinish');
  if(fin) fin.onclick=function(){
    var a=notesArgs();
    if(!a[2]){ showMsg(t('Pick the date you met')); return; }
    var wasHeld=o.status==='held'; fin.disabled=true;
    run('saveOneOnOneNotes',[S.auth.user,S.auth.pin,o.id,a[0],a[1],a[2]],function(r){
      fin.disabled=false;
      if(ooSaved_(r, wasHeld ? t('Saved') : t('Done — counted for this month'))){ ooNotesDrop_(key); S.ooLive=null; render(); window.scrollTo(0,0);
        if(!wasHeld && typeof gpConfetti==='function') gpConfetti(); }
    });
  };
  /* Save and carry on later: the notes are kept, the 1-on-1 stays open */
  var sl=document.getElementById('ooSaveLater');
  if(sl) sl.onclick=function(){
    var a=notesArgs(); sl.disabled=true;
    run('saveOneOnOneNotes',[S.auth.user,S.auth.pin,o.id,a[0],a[1],''],function(r){
      sl.disabled=false;
      if(ooSaved_(r, t('Saved — carry on when you’re ready'))){ ooNotesDrop_(key); S.ooLive=null; render(); window.scrollTo(0,0); }
    });
  };
  document.querySelectorAll('[data-ootick]').forEach(function(b){
    b.onclick=function(){
      var v=b.getAttribute('data-ootick').split('|'), row=ooById_(v[0]);
      var done=!(row && row.followUps && row.followUps[Number(v[1])] && row.followUps[Number(v[1])].done);
      b.classList.toggle('done', done);
      run('tickOneOnOneFollowUp',[S.auth.user,S.auth.pin,v[0],Number(v[1]),done],function(r){ if(ooSaved_(r)) render(); });
    };
  });
  ooWatch_();
  /* the mentee's goals, for their mentor — fetched once per mentee */
  if(S.view==='oneonone'){
    var iMentor=o ? o.iMentor : ooNewAsMentor_(S.ooWith);
    var mid=o ? o.menteeId : S.ooWith;
    if(iMentor && o && S.ooGoalsFor!==mid){
      S.ooGoalsFor=mid; S.ooGoals=null;
      run('getMenteeLogs',[S.auth.user,S.auth.pin,mid],function(r){
        if(r && r.ok && S.ooGoalsFor===mid){ S.ooGoals=r.smartGoals||[]; if(S.view==='oneonone') render(); }
      });
    }
  }
}

/* The top of My Home — Base's own hero card, styled identically and
   populated with personal figures (streak, this week's goals, today's
   habits, PTO left) instead of the base's. A gear icon above it reveals a
   hidden customize panel — a free color wheel and a background photo — for
   the one card that's actually yours; .hero's text is already the fixed
   --onDark pair regardless, so .hero.custom only has to add a gradient
   under whatever color or photo gets picked, the same trick .allowCard and
   photo-backed cards already use for contrast rather than text color. */
function miniDashboardHtml(){
  var wk=thisWeek();
  var rec=goalsForWeek(wk);
  var written=(rec && rec.items ? rec.items : []).filter(function(i){return i && i.text;});
  var goalsDone=written.filter(function(i){return goalItemPct(i)>=100;}).length;
  var goalsPct=written.length ? Math.round(goalsDone/written.length*100) : 0;
  var list=myHabitsToday();
  var log=logForDate(todayStr());
  var habitsDone=list.filter(function(hb){return habitDoneToday(hb, log);}).length;
  var habitsPct=list.length ? Math.round(habitsDone/list.length*100) : 0;
  var HH=homeHealth_();   // the weekly check-in only: this week's, or last week's until it is answered
  var score=HH.score;
  var healthPct=score!==null?Math.round(score*10):0;

  var p=S.profile||{};
  var color=p.dashboardColor||'';
  var bg=p.dashboardBg||'';
  var custom=!!(color||bg);
  var open=!!S.dbCustomize;

  /* The name-and-face greeting moved here from Base — Base is ministry
     stats, not a personal page, and this is the one card that's actually
     yours. Same .baseMe markup Base used to show it with. */
  var h='<div class="miniDashHead">'+
      '<div class="baseMe">'+(typeof hpOn_==='function' && hpOn_() ? '<span class="hpAv">'+xmasHat_(avatarHtml(S.me,''))+hpAvatarBar_()+'</span>' : xmasHat_(avatarHtml(S.me,'')))+
        /* shorter (Dec 2026, Uriah: "condense it, it takes up a lot of screen space"): no greeting line unless it is Christmas's; role on one line */
        '<div>'+(function(){ var g=t(greeting()), x=typeof xmasGreeting_==='function' ? xmasGreeting_(greeting()) : g; return x!==g && x!==greeting() ? '<div class="pmeta">'+esc(x)+'</div>' : ''; })()+
        '<div class="pname">'+esc(S.me.name)+'</div>'+
        '<div class="pmeta">'+(gpHomeIs_(S.me) ? esc(gpHomeLine_(S.me)) : esc(t(S.me.role||S.me.dept))+
          (S.me.ministry && !soOn_() ?' · '+esc(t(S.me.ministry)):''))+'</div>'+skTagHtml_(S.me, true)+gameHomeHtml_()+   // my streak, points and place this week, one line — tap for the board (20-game.js)
        '</div></div>'+
      (typeof hmOn_==='function' && hmOn_() && !(typeof hpOn_==='function' && hpOn_()) ? hmHealthChipHtml_(score) : '')+
      '<button class="dashSettingBtn'+(open?' on':'')+'" id="dashCustomizeBtn" aria-pressed="'+(open?'true':'false')+'" aria-label="'+esc(t('Customize dashboard'))+'">'+
        '<span class="ic">⚙️</span></button>'+
    '</div>';
  h+=(typeof votdStripHtml_==='function' ? votdStripHtml_() : '');   // the verse of the day under your photo, above the streak line (Dec 2026, Andrew; 37-bible.js)

  /* ⚙️ opens the colour / photo options right here, under the greeting —
     below the card (where they were) they opened off the bottom of a phone's
     screen, so the gear seemed to do nothing. */
  if(open){
    h+='<div class="card dashCustom" id="dashCustom">'+
      '<div class="goalCardTitle" style="margin-bottom:4px">⚙️ '+esc(t('Customize dashboard'))+'</div>'+
      '<label class="f">'+esc(t('Accent color'))+'</label>'+
      '<div style="display:flex;align-items:center;gap:12px">'+
        '<input type="color" id="dashColorInput" value="'+esc(color||'#1F44FF')+'" aria-label="'+esc(t('Choose color'))+'">'+
        (color?'<button class="linkbtn" id="dashColorReset" style="width:auto;margin:0;padding:0">'+esc(t('Match app theme'))+'</button>':'')+
      '</div>'+
      '<label class="f">'+esc(t('Background image'))+'</label>'+
      '<div style="display:flex;gap:8px">'+
        '<button class="btn ghost" id="dashBgBtn" style="width:auto;margin:0;padding:9px 14px">'+(bg?esc(t('Change image')):esc(t('Add image')))+'</button>'+
        (bg?'<button class="btn ghost" id="dashBgClearBtn" style="width:auto;margin:0;padding:9px 14px">'+esc(t('Remove'))+'</button>':'')+
      '</div>'+
      '<input type="file" accept="image/*" id="dashBgInput" style="display:none">'+
      /* light or dark, here too (Dec 2026, Uriah) — the same choice as Profile & settings → Appearance */
      '<label class="f">'+esc(t('Appearance'))+'</label>'+
      '<div class="seg" id="dashTheme">'+
        '<button data-theme-set="" class="'+(savedTheme()===''?'on':'')+'">'+esc(t('Auto'))+'</button>'+
        '<button data-theme-set="light" class="'+(savedTheme()==='light'?'on':'')+'">'+esc(t('Light'))+'</button>'+
        '<button data-theme-set="dark" class="'+(savedTheme()==='dark'?'on':'')+'">'+esc(t('Dark'))+'</button>'+
      '</div>'+
      xmasSwitchHtml_()+
      '<button class="btn" id="dashCustomDone" style="margin-top:12px">'+esc(t('Done'))+'</button>'+
    '</div>';
  }

  /* Base's own hero, reused whole — same classes, same look, populated with
     personal figures instead of the base's. The streak leads because it's
     the one number here that's purely for the person holding the phone, the
     same reason Base leads with the campus's total staff. Each ring/sub row
     is a button now: tapping one jumps straight to the section it's about,
     the same [data-jump] the quick-jump strip already uses. */
  /* Two halves, split by a faded rule: what you're aiming at this week (the
     three goals, and the two things you most often come here to do — the
     health check-in and your ministry's numbers), then how the week is going
     (streak, habits, health score, mentor). Goals lead because sitting under
     the big streak number read as an afterthought in the middle of the card. */
  h+='<div class="hero myHero'+(custom?' custom':'')+'"'+
    (custom?' style="'+(color?'background-color:'+esc(color)+';':'')+(bg?'background-image:url(\''+esc(bg)+'\');':'')+'"':'')+'>'+
    /* the quick apps, the widgets and the rows, each in the person's own order (19-ux.js, dashBodyHtml_) */
    dashBodyHtml_({ goalsPct:goalsPct, goalsDone:goalsDone, goalsN:written.length, habitsPct:habitsPct, habitsDone:habitsDone, habitsN:list.length, healthPct:healthPct, score:score })+
  '</div>';
  h+=contractNoticeHtml_();

  return h;
}

/* The base at a glance, at the foot of My Home's card (Base itself is in the
   menu now): the staff, the base's health score and salvations this year —
   the same figures, from the same rollup, as Base's own hero. Tap → Base. */
/* The summary card, made simpler (Nov 2026, Andrew: "I don't want it to be too much to see … like the widgets on
   an iPhone"): each thing is on My Home once. Its quick apps, widgets and rows are drawn and arranged in 19-ux.js
   (dashBodyHtml_); the goals' list, habits, mentor and annual goals have their sections below. */
function homeBaseHtml_(){
  if(!S.me || !S.me.campus) return '';
  /* Drawn before the base's figures arrive too, with a dash for each — so the card is
     its full size from the first moment and doesn't grow when they land. */
  var R=S.base ? baseR() : null, ids=[S.me.campus];
  var staff=R ? R.totalStaff(ids) : null, hs=R ? R.healthScore(ids) : null, salv=R ? R.headlineFor(ids,'Salvations') : null;
  /* who is on campus right now is the fourth figure (Who's here), not a row of its own */
  var W=(S.guest || S.board || S.student) ? false : (S.whosHere && S.whosFor===(S.me.campus||'') ? S.whosHere : null);
  var cell=function(v, label){ return '<button class="homeBaseCell" data-tobase="1"><b>'+v+'</b>'+esc(label)+'</button>'; };
  return '<div class="heroDivider"></div>'+
    '<div class="homeBase">'+
      '<button class="homeBaseHead" id="dashToBase"><span>🏠 '+esc(t(campusName(S.me.campus)))+'</span><span class="homeBaseGo">'+esc(t('Base'))+' →</span></button>'+
      '<span class="homeBaseRow'+(W===false?'':' four')+'">'+
        cell(staff===null?'—':staff, t('Staff'))+
        cell(hs===null?'—':hs.toFixed(1), t('Base health'))+
        cell(salv===null?'—':fmt(salv), t('Salvations'))+
        (W===false ? '' : '<button class="homeBaseCell homeWhos" id="goWhosHereHome"><b class="homeWhosN">'+(W && W.count!=null ? W.count : '—')+'</b>'+esc(t('On campus'))+'</button>')+
      '</span>'+
    '</div>';
}
/* Recent updates for the personal dashboard — leave decisions on my own
   requests, a mentee's leave request waiting on me, and 1-on-1 activity.
   Purely computed from state already on the page (trips, tripRequests,
   oneOnOnes), the same way streaks and badges are derived rather than
   stored — there's no separate "seen/unseen" tracking, just what's recent. */
function notifActionBtnsHtml_(okAttr, okId, noAttr, noId, okLabel, noLabel){
  return '<span class="chips" style="margin:0">'+
    '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-'+okAttr+'="'+esc(okId)+'">'+esc(okLabel)+'</button>'+
    '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px;color:var(--faint)" data-'+noAttr+'="'+esc(noId)+'">'+esc(noLabel)+'</button>'+
  '</span>';
}
/* The full list, unfiltered — shared by the My Home card below and the
   header bell, so the two can never show a different set of events. Nothing
   is stored for this: it's read straight off state the page already has
   (trips, tripRequests, oneOnOnes), the same way streaks and badges are
   derived rather than stored. */
function notifItems_(){
  var items=[];
  (S.tripRequests||[]).forEach(function(r){
    var range=r.from+(r.to!==r.from?' → '+r.to:'');
    /* When this was ASKED, not when the leave itself falls — a request
       submitted today for next month must still be clearable today, the
       same way a 1-on-1 request already sorts and clears by S.created. */
    items.push({ when:r.created||r.from, text: gpT('{name} requested leave {range}', {name:r.name, range:range}),
      actions: notifActionBtnsHtml_('trok', r.id, 'trno', r.id, t('Approve'), t('Deny')) });
  });
  (S.oneOnOnes||[]).forEach(function(o){
    if(!o.mine && o.status==='pending' && ooSuggested_(o)){
      items.push({ when:o.created, text: o.iMentor ? gpT('{name} (you mentor them) asked you for a 1-on-1 on {when}', {name:o.otherName, when:ooWhenNice_(o.when)}) : gpT('{name}, your mentor, asked you for a 1-on-1 on {when}', {name:o.otherName, when:ooWhenNice_(o.when)}),
        actions: '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-ooacceptwhen="'+esc(o.id)+'">'+esc(t('Accept'))+'</button>'+
          '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-ooopen="'+esc(o.id)+'">'+esc(t('Pick another time'))+'</button>' });
    } else if(!o.mine && o.status==='pending'){
      items.push({ when:o.created, text: o.iMentor ? gpT('{name} (you mentor them) asked you for a 1-on-1', {name:o.otherName}) : gpT('{name}, your mentor, asked you for a 1-on-1', {name:o.otherName}),
        actions: '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gomentorship="1">'+esc(t('Set a time'))+'</button>'+
          '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px;color:var(--faint)" data-121decline="'+esc(o.id)+'">'+esc(t('Decline'))+'</button>' });
    } else if((o.status==='accepted' && o.when && String(o.when).slice(0,10)<todayStr()) || ((o.status==='declined' || (o.status==='accepted' && !o.when)) && !notifFresh_(o.decidedAt||o.created))){
      /* over: the 1-on-1's day has passed, or an answer with no day is a month old (Dec 2026) — nothing to say */
    } else if(o.status==='accepted' && o.when && !o.whenByMe){
      items.push({ when:o.whenAt||o.decidedAt||o.created, text: gpT('{name} set your 1-on-1 for {when}', {name:o.otherName, when:ooWhenNice_(o.when)}),
        actions: '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-ooopen="'+esc(o.id)+'">'+esc(t('Open'))+'</button>' });
    } else if(o.mine && o.status==='accepted' && o.when){
      items.push({ when:o.decidedAt||o.created, text: gpT('{name} said yes to your 1-on-1 on {when}', {name:o.otherName, when:ooWhenNice_(o.when)}),
        actions: '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-ooopen="'+esc(o.id)+'">'+esc(t('Open'))+'</button>' });
    } else if(o.mine && o.status==='accepted'){
      items.push({ when:o.decidedAt||o.created, text: gpT('{name} accepted your 1-on-1 request', {name:o.otherName}) });
    } else if(o.mine && o.status==='declined'){
      items.push({ when:o.decidedAt||o.created, text: gpT('{name} declined your 1-on-1 request', {name:o.otherName}) });
    }
    /* a mentee whose 1-on-1 is on but whose check-in isn't filled in yet */
    if(!o.iMentor && ooOpen_(o) && !o.prep && !(o.status==='pending' && !o.mine)){
      items.push({ when:o.decidedAt||o.created, text: gpT('Fill in your check-in before your 1-on-1 with {name}', {name:o.otherName}),
        actions: '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-ooopen="'+esc(o.id)+'">'+esc(t('Open'))+'</button>' });
    }
  });
  items=items.concat(gptNotifItems_()); if(typeof pjNotifItems_==='function') items=items.concat(pjNotifItems_());
  if(typeof wsNotifItems_==='function') items=items.concat(wsNotifItems_());   // the day before a worship service I'm on   // GP Tasks: given a task, asked for help, turned down
  (S.trips && S.trips.trips || []).forEach(function(r){
    var range=r.from+(r.to!==r.from?' → '+r.to:'');
    if(!notifFresh_(r.decidedAt) || String(r.to||r.from||'')<todayStr()) return;   // news once decided, gone once the leave is over (Dec 2026)
    if(r.status==='approved'){
      items.push({ when: r.decidedAt||r.from, text: gpT('Your {range} leave request was approved', {range:range}) });
    } else if(r.status==='declined'){
      items.push({ when: r.decidedAt||r.from, text: gpT('Your {range} leave request was declined', {range:range}) });
    }
  });
  /* An admin's own words, sent to everyone — free text, so it never runs
     through t()/gpT like the rest of this list; only the "Announcement"
     label is translated. */
  (S.broadcasts||[]).forEach(function(b){
    items.push({ when:b.created, text:'📣 '+t('Announcement')+': '+b.text });
  });
  /* A nudge, not a server-tracked item — from the check-in's day, Tuesday (the staff meeting, Nov 2026,
     Andrew; it was Friday), through the end of the week, if this week's check-in is still unanswered.
     "when" is that Tuesday's own date, so clearing it only holds through the rest of THIS week: next week's
     Tuesday is a later date, past the clear cutoff, so the same nudge reappears fresh. */
  if(S.me){
    var nwk=thisWeek(), ntue=checkinDayOf_(nwk);
    if(new Date(todayStr())>=ntue && !myWeekRow(nwk)){
      items.push({ when:isoDateOf_(ntue), text:checkinIsToday_() ? t('It’s Tuesday — answer your weekly health check-in at the staff meeting.') : t('Your weekly health check-in is due'),
        actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gohealth="open">'+esc(t('Answer it'))+'</button>' });
    }
  }
  /* This week's goals not set yet (Nov 2026, Andrew: "don't forget your goals") — dated this week's Monday, so a
     Clear holds for the week and it comes back next Monday while they are still not set.
     Off since Dec 2026 with the reading nudges (GP_BELL_NUDGES, below): the bell keeps work that is waiting. */
  if(S.me && !S.student && GP_BELL_NUDGES){
    var sgwk=thisWeek(), sgrec=goalsForWeek(sgwk);
    if(!(sgrec && (sgrec.items||[]).some(function(i){ return i && i.text; }))){
      items.push({ when:isoDateOf_(new Date(weekBounds_(sgwk).from)), text:t('Don’t forget to set your three goals for this week'),
        actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-jumpgoals="1">'+esc(t('Set them'))+'</button>' });
    }
  }
  /* this month's book now and then (off with GP_BELL_NUDGES), and a teammate's recommendation (18-library-plus.js) */
  if(S.me && !S.student && typeof libNudgeItems_==='function') libNudgeItems_().forEach(function(it){ items.push(it); });
  if(S.me && typeof p3NotifItems_==='function') p3NotifItems_().forEach(function(it){ items.push(it); });
  /* the campus's fast: the day's focus for those who joined, an invitation for the rest (25-intercession.js) */
  if(typeof somdNotifItems_==='function') somdNotifItems_().forEach(function(it){ items.push(it); });   // SOMD: day 90, or my own steps behind (74-somd.js)
  if(typeof jpNotifItems_==='function') jpNotifItems_().forEach(function(it){ items.push(it); });   // hand in the year's plan (39-jobs.js)
  if(S.me && !S.student && typeof pipNotifItems_==='function') pipNotifItems_().forEach(function(it){ items.push(it); });   // my improvement plan: read it, rate myself (33-pip.js)
  if(S.me && !S.student && typeof fastNotifItems_==='function') fastNotifItems_().forEach(function(it){ items.push(it); });
  if(S.me && !S.student && typeof mdNotifItems_==='function') mdNotifItems_().forEach(function(it){ items.push(it); });   // GP Media: mine to post or film, gear to bring back (76-media.js)
  if(S.me && !S.student && typeof dlNotifItems_==='function') dlNotifItems_().forEach(function(it){ items.push(it); });   // my department's meeting today (87-deptlook.js)
  if(S.me && !S.student && typeof loNotifItems_==='function') loNotifItems_().forEach(function(it){ items.push(it); });   // a local outreach I'm going to (44-localout.js)
  if(S.me && !S.student && typeof cniNotifItems_==='function') cniNotifItems_().forEach(function(it){ items.push(it); });   // did the people I invited come? (46-cninvite.js)
  if(S.me && !S.student && typeof rotaNotifItems_==='function') rotaNotifItems_().forEach(function(it){ items.push(it); });   // a rota date I'm on (40-rota.js)
  if(S.me && !S.student && typeof sbNotifItems_==='function') sbNotifItems_().forEach(function(it){ items.push(it); });
  if(S.me && !S.student && typeof qrNotifItems_==='function') qrNotifItems_().forEach(function(it){ items.push(it); });   // write the quarter's story (29-report.js)
  /* End of the week, goals not all the way there — used to be a big banner
     inline on My Home; it's a bell item instead now so the page isn't
     stacking two "end of the week" banners at once. Same Friday-dated
     "when" as the health nudge above, so it clears with the rest of the
     week and comes back fresh next week. */
  if(S.me && weekPhase()==='review'){
    var ggwk=thisWeek(), ggrec=goalsForWeek(ggwk);
    var ggHasGoals=!!(ggrec && ggrec.items.some(function(i){ return i.text; }));
    if(ggHasGoals && ggrec.pct!==null && ggrec.pct<100){
      var ggfri=new Date(weekBounds_(ggwk).from); ggfri.setDate(ggfri.getDate()+4);
      items.push({ when:isoDateOf_(ggfri), text:gpT('Your three goals are {pct}% of the way there.',{pct:ggrec.pct}),
        actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-jumpgoals="1">'+
          esc(gpT('Close out week {wk}',{wk:ggwk}))+'</button>' });
    }
  }
  /* Every account made before email became part of sign-up has none yet — this one stays until the email is
     actually added: `sticky`, so Clear all can't hide it (Dec 2026; it used to be dated "now" for the same effect).
     bellOnly: true for nearly every existing account at once, so an inline card on My Home would be permanent,
     above-the-fold clutter for almost everybody — the bell (and its dot) is visible enough. */
  /* HR reminders — for an admin or anyone with HR. Dated today (not now),
     so Clear hides them until tomorrow and they come back while the work
     is still waiting: a contract to renew, a candidate to follow up. */
  if(S.me && (S.me.isAdmin || S.me.hr)){
    var hrBtn='<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gohr="1">'+esc(t('Open HR'))+'</button>';
    if(S.hrDue) items.push({ when:todayStr()+'T23:59:59.000Z', text: S.hrDue===1 ? t('1 staff contract is due for renewal') : gpT('{n} staff contracts are due for renewal',{n:S.hrDue}), actions:hrBtn });
    if(S.hrFollowUps) items.push({ when:todayStr()+'T23:59:58.000Z', text: S.hrFollowUps===1 ? t('1 candidate follow-up is due') : gpT('{n} candidate follow-ups are due',{n:S.hrFollowUps}), actions:hrBtn });
  }
  /* SR Hospitality (the Hospitality ministry and admins): a team's dates changed and its booking moved,
     or someone left and their bed came free — each until someone taps Got it there (Nov 2026). */
  (S.hospNews||[]).forEach(function(c){
    items.push({ when:c.at, text: c.kind==='left' ? gpT('SR Hospitality: {name} has left — their bed is free',{name:c.name}) : gpT('SR Hospitality: {name} has new dates, {range}',{name:c.name, range:hospRangeOf_(c.now)}),
      actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gohosp="1">'+esc(t('Open'))+'</button>' });
  });
  /* The nightly backup (admins): only when a night was missed or the last run
     failed — dated today, so Clear holds until tomorrow and it comes back while
     it is still not running. */
  if(S.me && S.me.isAdmin && backupLate_()){
    items.push({ when:todayStr()+'T23:59:57.000Z', text: backupLateText_(),
      actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-goadmin="1">'+esc(t('Open Admin'))+'</button>' });
  }
  /* Ministry numbers, due Friday. Whoever is responsible (main, backup, or the
     leaders with nobody set) gets "due today" on Friday and "overdue" from
     Saturday — Friday- and Saturday-dated, so a Clear holds for that day —
     until the week has numbers in. Last week's, still missing, comes back
     each day (dated today) until it is in. A department's overseer gets the
     done / not done list on the same days. */
  if(S.me && S.numbers){
    var nw=thisWeek(), ntoday=todayStr(), nfriD=weekFriday_(nw), nfri2=isoDateOf_(nfriD);
    var nsatD=new Date(nfriD); nsatD.setDate(nsatD.getDate()+1); var nsat=isoDateOf_(nsatD);
    var goBtn=function(x){ return '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gonumbers="'+esc(x.dept+'|'+x.ministry)+'">'+esc(t('Enter them'))+'</button>'; };
    (S.numbers.duty||[]).forEach(function(x){
      if(ntoday>=nfri2 && !numLogged_(x, nw)){
        items.push({ when: ntoday>nfri2 ? nsat : nfri2,
          text: ntoday>nfri2 ? gpT('{ministry} numbers for week {wk} are overdue',{ministry:t(x.ministry), wk:nw})
                             : gpT('{ministry} numbers for week {wk} are due today',{ministry:t(x.ministry), wk:nw}),
          actions: goBtn(x) });
      }
      if(nw>1 && !numLogged_(x, nw-1)){
        items.push({ when: ntoday, text: gpT('{ministry} numbers for week {wk} are overdue',{ministry:t(x.ministry), wk:nw-1}), actions: goBtn(x) });
      }
    });
    var ND=S.numbers.dept;
    if(ND){
      var nmins=numbersDeptMinistries_(ND.dept);
      var deptBtn='<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gonumdept="'+esc(ND.dept)+'">'+esc(t('See them'))+'</button>';
      var missing=function(w){ var lg=ND.logged && ND.logged[w]; return lg ? nmins.filter(function(m){ return lg.indexOf(m)===-1; }) : null; };
      var listOf=function(ms){ return ms.map(function(m){ return t(m)+' ('+numbersWhoFor_(ND, m)+')'; }).join(', '); };
      var mNow=missing(nw);
      if(nmins.length && mNow && ntoday>=nfri2){
        items.push({ when: ntoday>nfri2 ? nsat : nfri2,
          text: gpT('{dept} week {wk}: {n} of {total} ministries have their numbers in.',{dept:t(ND.dept), wk:nw, n:nmins.length-mNow.length, total:nmins.length})+
            (mNow.length ? ' '+gpT('Not yet: {list}',{list:listOf(mNow)}) : ''),
          actions: deptBtn });
      }
      var mLast = nw>1 ? missing(nw-1) : null;
      if(nmins.length && mLast && mLast.length && ntoday<nfri2){
        items.push({ when: ntoday, text: gpT('{dept} week {wk}: still missing {list}',{dept:t(ND.dept), wk:nw-1, list:listOf(mLast)}), actions: deptBtn });
      }
    }
  }
  if(S.me && !(S.profile && S.profile.email)){
    items.push({ when:new Date().toISOString(), text:t('Add your email to your profile'),
      actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-goprofile="1">'+esc(t('Add it'))+'</button>',
      bellOnly:true, key:'email', sticky:true });
  }
  items.sort(function(a,b){ return (b.when||'')<(a.when||'')?-1:1; });
  return items;
}

/* What's actually shown (Dec 2026, Andrew: "If you clear all, it will stop sending you notifications … when you get a
   leave request accepted … once it passes, some people continue to get that"). Clear all used to keep ONE time on the
   phone and hide everything dated before it — so anything that arrived dated earlier than that moment (a decision whose
   leave began before it, a phone whose clock ran ahead) never showed at all. Now Clear all remembers the items it
   cleared, each by its own key (gp-notif-hidden = {key: date cleared}, kept NOTIF_KEEP_DAYS): only those stay away, and
   anything new shows whatever its date. An item's key is its date and its English words (worked out in English, so a
   switch of language brings nothing back) — so the ones dated today or this week (numbers due, the check-in, HR) come
   back the next day or week while the work still waits, as before. `sticky` items (add your email) can't be cleared.
   And news that is over leaves by itself: a leave decision once the leave has ended (or 30 days on), a 1-on-1's
   answer once its day has passed. Clearing an actionable row only tidies this feed — the request itself still waits
   in Leave Request / Mentorship / Team. */
var NOTIF_KEEP_DAYS=120, NOTIF_FRESH_DAYS=30;
function notifFresh_(at){
  if(!at) return false;
  var d=new Date(at); if(isNaN(d)) return false;
  return (Date.now()-d.getTime()) < NOTIF_FRESH_DAYS*864e5;
}
function notifHidden_(){
  var m={}; try { m=JSON.parse(lsGet('gp-notif-hidden')||'{}')||{}; } catch(e){ m={}; }
  if(!m || typeof m!=='object' || Array.isArray(m)) m={};
  var cut=new Date(Date.now()-NOTIF_KEEP_DAYS*864e5).toISOString().slice(0,10);
  Object.keys(m).forEach(function(k){ if(!(String(m[k])>=cut)) delete m[k]; });
  return m;
}
/* the whole list, each with its key */
function notifKeyed_(){
  var cur=notifItems_(), en=cur;
  if(LANG!=='en'){ var was=LANG; LANG='en'; try { en=notifItems_(); } catch(e){ en=cur; } finally { LANG=was; } }
  if(en.length!==cur.length) en=cur;
  cur.forEach(function(it, i){ var e=en[i]||it; it.key=it.key || (String(it.when||'').slice(0,19)+'|'+String(e.text||'').slice(0,160)); });
  return cur;
}
function visibleNotifItems_(){
  var all=notifKeyed_(), hid=notifHidden_();
  /* a phone that cleared the old way: what that time hid becomes hidden items once, then the time goes */
  if(S.notifClearedAt && S.me && !S.bootStale){
    var cut=S.notifClearedAt, today=todayStr();
    all.forEach(function(it){ if(!it.sticky && (it.when||'')<=cut) hid[it.key]=today; });
    lsSet('gp-notif-hidden', JSON.stringify(hid)); S.notifClearedAt=''; lsDel('gp-notif-cleared');
  }
  return all.filter(function(it){ return it.sticky || !hid[it.key]; });
}

function clearNotifications(){
  var hid=notifHidden_(), today=todayStr();
  visibleNotifItems_().forEach(function(it){ if(!it.sticky) hid[it.key]=today; });
  lsSet('gp-notif-hidden', JSON.stringify(hid));
  S.bellOpen=false;
  render();
}



/* ---- The weekly health check-in is on Tuesdays, at the staff meeting (Nov 2026, Andrew: "we want to move to
   every Tuesday during our staff meeting") ----
   CHECKIN_DOW (0 Sunday … 6 Saturday; api.js has its own for the phone reminder): the bell's nudge starts that
   day — on the day itself as the slide-down reminder (19-ux.js) — while this week's isn't in, and the Health tab says when it is done (#checkinTueHint). Any day still works. */
/* Reminders that are only nudges — set this week's goals, this month's book, pick up the book you were in — stay out
   of the bell (Dec 2026, Andrew: "Can you stop the notifications. It's becoming too much"). The bell keeps what is
   waiting on someone: check-ins, numbers, requests, leave, 1-on-1s, a book a teammate recommended. True brings them back. */
var GP_BELL_NUDGES=false;
var CHECKIN_DOW=2;
function checkinDayOf_(wk){ var d=new Date(weekBounds_(wk).from); d.setDate(d.getDate()+((CHECKIN_DOW+6)%7)); return d; }
function checkinIsToday_(){ return new Date().getDay()===CHECKIN_DOW; }

/* A 1-on-1 that is still open, on screen: the other person's side (the check-in coming in, the time set, the notes) arrives by
   itself — asked every OO_WATCH_MS while this sheet is in front, and when the app comes back to it. Without this a mentor saw
   the check-in only after closing and opening the app. Never while typing, and not under a test browser unless gp-oo-watch-test. */
var OO_WATCH_MS=20000, _ooWatch=null;
function ooWatchOk_(){ if(S.view!=='oneonone' || !S.ooId || S.demo || S.offlineSince || S.bootStale) return false; var o=ooById_(S.ooId); return !!(o && ooOpen_(o)); }
function ooWatchAsk_(){ if(!ooWatchOk_() || document.visibilityState!=='visible') return;
  var a=document.activeElement; if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  var was=JSON.stringify(S.oneOnOnes||[]);
  run('getMyOneOnOnes',[S.auth.user,S.auth.pin],function(r){ if(!r || !r.ok || !Array.isArray(r.oneOnOnes)) return; if(JSON.stringify(r.oneOnOnes)===was) return;
    S.oneOnOnes=r.oneOnOnes; var b=document.activeElement; if(S.view==='oneonone' && !(b && /^(INPUT|TEXTAREA|SELECT)$/.test(b.tagName))) render(); }, function(){}); }
function ooWatch_(){ var on=ooWatchOk_() && !(navigator.webdriver && !lsGet('gp-oo-watch-test'));
  if(on && !_ooWatch) _ooWatch=setInterval(function(){ if(!ooWatchOk_()){ clearInterval(_ooWatch); _ooWatch=null; return; } ooWatchAsk_(); }, S.ooWatchMs||OO_WATCH_MS);
  if(!on && _ooWatch){ clearInterval(_ooWatch); _ooWatch=null; } }
document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='visible' && !(navigator.webdriver && !lsGet('gp-oo-watch-test'))) setTimeout(ooWatchAsk_, 400); });
