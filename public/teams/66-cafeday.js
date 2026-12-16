/* ==================== The Cafe's day, one step at a time (Dec 2026, Andrew) ====================
   "When the person working in the cafe opens the app … a button that says start my day … it'll go through all the checklists of
   what needs to be done, and then counting the cash … the next animated slide … at the end of the day, count the money, how much is
   in your machine, how much is in the cash register, any expenses … at the end of the week, how many cups … hot, iced … the top
   favourites … easy, fun to use."
   - Today (cafeDayHtml_, from cafeTodayHtml_): not open → ☀️ Start my day (#cafeStartDay); open → the day's two counters, expenses
     and 🌙 Close for the day (#cafeCloseDay); closed → the day's summary.
   - The walk-through (S.cf = {kind, step, …}, cfSteps_): opening — each job on the opening list, one a slide (Done ✓ #cfNext), then
     the cash in the drawer (#cafeStartCash → #cafeOpenBtn). Closing — each closing job, the cash in the drawer (#cafeCash), what the
     POS machine says for today's sales (#cafePosSales → cafePos), any expenses (#cafeExpAmt / #cafeExpAdd), and Friday to Sunday,
     while the week isn't in: the cups sold by kind (#cfHot / #cfIced / #cfBlended), the favourites (#cfTop) and the week's income
     (#cfIncome, filled with the days' POS totals) → cafeWeekCups; then 🌙 Close for today (#cafeCloseBtn) → cafeClose.
   - The Dashboard's card (cafeDashHeroHtml_, #cafeHero): today, this week's numbers, the buttons used most (Start / Close the day,
     Plan an event, Quarter goals, Expense, Rota). */
var CF_TX={
  ready:{en:'Ready to open the cafe?',km:'ត្រៀមបើកហាងកាហ្វេហើយឬនៅ?'}, readySub:{en:'We’ll walk through opening together, one step at a time.',km:'យើងនឹងបើកជាមួយគ្នា ម្ដងមួយជំហាន។'},
  start:{en:'☀️ Start my day',km:'☀️ ចាប់ផ្ដើមថ្ងៃរបស់ខ្ញុំ'}, close:{en:'🌙 Close for the day',km:'🌙 បិទសម្រាប់ថ្ងៃនេះ'},
  step:{en:'Step {n} of {m}',km:'ជំហាន {n} ក្នុងចំណោម {m}'}, done:{en:'Done ✓',km:'រួចរាល់ ✓'}, next:{en:'Next →',km:'បន្ទាប់ →'}, back:{en:'← Back',km:'← ថយក្រោយ'}, skip:{en:'Skip',km:'រំលង'}, quit:{en:'Stop for now',km:'ឈប់សិន'},
  openJobs:{en:'Opening',km:'ការបើក'}, closeJobs:{en:'Closing',km:'ការបិទ'},
  cash:{en:'💵 Count the cash in the drawer',km:'💵 រាប់សាច់ប្រាក់ក្នុងថត'}, cashSub:{en:'How much is in the cash register right now?',km:'តើមានប៉ុន្មាននៅក្នុងថតប្រាក់ឥឡូវនេះ?'},
  openNow:{en:'☀️ Open for the day',km:'☀️ បើកសម្រាប់ថ្ងៃនេះ'},
  pos:{en:'🧾 What does the POS say for today?',km:'🧾 តើម៉ាស៊ីន POS បង្ហាញប៉ុន្មានសម្រាប់ថ្ងៃនេះ?'}, posSub:{en:'Today’s total sales from the machine ($).',km:'ការលក់សរុបថ្ងៃនេះពីម៉ាស៊ីន ($)។'},
  exp:{en:'💸 Any expenses today?',km:'💸 មានការចំណាយថ្ងៃនេះទេ?'}, expSub:{en:'Milk, ice, cups… add each one. None? Tap Next.',km:'ទឹកដោះគោ ទឹកកក កែវ… បន្ថែមម្ដងមួយ។ គ្មាន? ចុចបន្ទាប់។'},
  cups:{en:'☕ Cups sold this week',km:'☕ កែវដែលបានលក់សប្តាហ៍នេះ'}, cupsSub:{en:'From the POS’s weekly report.',km:'ពីរបាយការណ៍ប្រចាំសប្តាហ៍របស់ POS។'},
  hot:{en:'Hot',km:'ក្ដៅ'}, iced:{en:'Iced',km:'ទឹកកក'}, blended:{en:'Blended',km:'ក្រឡុក'}, top:{en:'Top favourites this week',km:'ពេញនិយមបំផុតសប្តាហ៍នេះ'}, topPh:{en:'e.g. Iced latte, Mango smoothie',km:'ឧ. ឡាតេទឹកកក ក្រឡុកស្វាយ'},
  income:{en:'💰 This week’s income',km:'💰 ចំណូលសប្តាហ៍នេះ'}, incomeSub:{en:'We added up the POS totals you typed each day. Change it if it’s different.',km:'យើងបានបូកសរុប POS ដែលអ្នកបានវាយបញ្ចូលរាល់ថ្ងៃ។ កែវាប្រសិនបើខុស។'},
  closeNow:{en:'🌙 Close for today',km:'🌙 បិទសម្រាប់ថ្ងៃនេះ'},
  openSince:{en:'Open since {time}',km:'បើកតាំងពី {time}'}, startedWith:{en:'started with {a}',km:'ចាប់ផ្ដើមដោយ {a}'},
  closedAt:{en:'Closed at {time}',km:'បានបិទនៅ {time}'}, wellDone:{en:'Well done today! 🎉',km:'ថ្ងៃនេះធ្វើបានល្អណាស់! 🎉'},
  sumCash:{en:'Cash: {a} → {b}',km:'សាច់ប្រាក់៖ {a} → {b}'}, sumPos:{en:'POS sales {a}',km:'ការលក់ POS {a}'}, sumExp:{en:'Expenses {a}',km:'ការចំណាយ {a}'},
  opened:{en:'We’re open! Have a great day ☀️',km:'យើងបើកហើយ! សូមមានថ្ងៃល្អ ☀️'}, closedMsg:{en:'Closed for today — thank you! 🌙',km:'បានបិទសម្រាប់ថ្ងៃនេះ — អរគុណ! 🌙'},
  needCash:{en:'Count the cash in the drawer first',km:'សូមរាប់សាច់ប្រាក់ក្នុងថតជាមុនសិន'},
  heroToday:{en:'Today',km:'ថ្ងៃនេះ'}, heroWeek:{en:'This week',km:'សប្តាហ៍នេះ'}, notOpen:{en:'Not open yet',km:'មិនទាន់បើក'}, isOpen:{en:'Open',km:'បើក'}, isClosed:{en:'Closed',km:'បានបិទ'},
  wCups:{en:'Cups',km:'កែវ'}, wIncome:{en:'Income',km:'ចំណូល'}, wGospel:{en:'Gospel',km:'ដំណឹងល្អ'}, wSalv:{en:'Salvations',km:'សេចក្ដីសង្គ្រោះ'},
  qaDay:{en:'My day',km:'ថ្ងៃរបស់ខ្ញុំ'}, qaEvent:{en:'Plan event',km:'រៀបចំកម្មវិធី'}, qaGoals:{en:'Goals',km:'គោលដៅ'}, qaExp:{en:'Expense',km:'ចំណាយ'}, qaRota:{en:'Rota',km:'កាលវិភាគ'}
};
function cf_(k, p){ var x=CF_TX[k]; var s=x ? (LANG==='km' && x.km ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(n){ s=s.split('{'+n+'}').join(p[n]); }); return s; }
/* the week's numbers are due Friday to Sunday, this week, until they're in */
function cfWeekDue_(C){ var dow=new Date(C.date+'T00:00:00').getDay(); return C.monday===cafeMonday_(todayStr()) && (dow===5 || dow===6 || dow===0) && !(C.weekCups && C.weekCups.cups!=null); }
function cfSteps_(C, kind){
  var list=(kind==='open' ? C.settings.open : C.settings.close)||[], out=list.map(function(x, i){ return { k:'job', i:i, text:x }; });
  if(kind==='open'){ out.push({ k:'cash' }); return out; }
  out.push({ k:'cash' }, { k:'pos' }, { k:'exp' });
  if(cfWeekDue_(C)) out.push({ k:'cups' }, { k:'income' });
  return out;
}
function cfWeekIncome_(C){ return Math.round((C.week||[]).reduce(function(a, d){ return a+(Number(d.takings)||0); }, 0)*100)/100; }
function cfSlideHtml_(C){
  var F=S.cf, steps=cfSteps_(C, F.kind), st=steps[Math.min(F.step, steps.length-1)], n=Math.min(F.step, steps.length-1)+1, last=n===steps.length, d=C.day;
  var h='<div class="cfWrap" id="cfWrap" data-cfkind="'+F.kind+'" data-cfstep="'+st.k+'"><div class="cfTop"><span>'+esc(F.kind==='open' ? cf_('openJobs') : cf_('closeJobs'))+'</span><span>'+esc(cf_('step',{n:n, m:steps.length}))+'</span></div>'+
    '<div class="cfBar"><i style="width:'+Math.round(n/steps.length*100)+'%"></i></div>'+
    '<div class="cfSlide'+(F.dir==='back' ? ' cfBack' : '')+'" id="cfSlide">';
  var num=function(id, val, ph){ return '<input class="cfNum" type="number" inputmode="decimal" step="0.01" min="0" id="'+id+'" value="'+esc(val==null ? '' : String(val))+'" placeholder="'+esc(ph||'0')+'">'; };
  if(st.k==='job') h+='<div class="cfIc" aria-hidden="true">'+(F.kind==='open' ? '☀️' : '🧽')+'</div><h3 class="cfTitle">'+esc(st.text)+'</h3>';
  else if(st.k==='cash') h+='<div class="cfIc" aria-hidden="true">💵</div><h3 class="cfTitle">'+esc(cf_('cash'))+'</h3><p class="cfSub">'+esc(cf_('cashSub'))+'</p>'+
    (F.kind==='open' ? num('cafeStartCash', F.cash, '$') : num('cafeCash', F.cash, '$'))+
    (F.kind==='close' && d.opened && d.opened.cash!=null ? '<p class="cfSub" id="cafeCashStart">'+esc(gpT('You started today with {amount}.',{amount:money_(d.opened.cash)}))+'</p>' : '');
  else if(st.k==='pos') h+='<div class="cfIc" aria-hidden="true">🧾</div><h3 class="cfTitle">'+esc(cf_('pos'))+'</h3><p class="cfSub">'+esc(cf_('posSub'))+'</p>'+num('cafePosSales', F.pos!=null ? F.pos : (d.pos && d.pos.sales!=null ? d.pos.sales : ''), '$');
  else if(st.k==='exp') h+='<div class="cfIc" aria-hidden="true">💸</div><h3 class="cfTitle">'+esc(cf_('exp'))+'</h3><p class="cfSub">'+esc(cf_('expSub'))+'</p>'+cafeExpensesHtml_(d);
  else if(st.k==='cups') h+='<div class="cfIc" aria-hidden="true">☕</div><h3 class="cfTitle">'+esc(cf_('cups'))+'</h3><p class="cfSub">'+esc(cf_('cupsSub'))+'</p>'+
    '<div class="cfKinds">'+[['hot','🔥','cfHot'],['iced','🧊','cfIced'],['blended','🥤','cfBlended']].map(function(x){ return '<label class="cfKind"><span>'+x[1]+' '+esc(cf_(x[0]))+'</span><input type="number" inputmode="numeric" min="0" id="'+x[2]+'" value="'+esc(F.kinds[x[0]]==null ? '' : String(F.kinds[x[0]]))+'" placeholder="0"></label>'; }).join('')+'</div>'+
    '<label class="f" for="cfTop">'+esc(cf_('top'))+'</label><input id="cfTop" maxlength="200" value="'+esc(F.top||'')+'" placeholder="'+esc(cf_('topPh'))+'">';
  else if(st.k==='income') h+='<div class="cfIc" aria-hidden="true">💰</div><h3 class="cfTitle">'+esc(cf_('income'))+'</h3><p class="cfSub">'+esc(cf_('incomeSub'))+'</p>'+num('cfIncome', F.income!=null ? F.income : cfWeekIncome_(C), '$');
  h+='</div><div class="cfBtns">'+(n>1 ? '<button class="btn ghost" id="cfBack">'+esc(cf_('back'))+'</button>' : '<button class="btn ghost" id="cfQuit">'+esc(cf_('quit'))+'</button>');
  if(last) h+=F.kind==='open' ? '<button class="btn cfGo" id="cafeOpenBtn">'+esc(cf_('openNow'))+'</button>' : '<button class="btn cfGo" id="cafeCloseBtn">'+esc(cf_('closeNow'))+'</button>';
  else h+='<button class="btn cfGo" id="cfNext">'+esc(st.k==='job' ? cf_('done') : cf_('next'))+'</button>';
  return h+'</div></div>';
}
function cafeDayHtml_(C){
  var d=C.day, today=C.date===todayStr();
  var h='<div class="weekNavRow"><button class="weekArrow" id="cafePrevDay" aria-label="'+esc(t('Previous day'))+'">‹</button><div class="weekPill">'+esc(teamDate_(C.date))+(today?' · '+esc(t('today')):'')+'</div>'+
    '<button class="weekArrow" id="cafeNextDay"'+(today?' disabled':'')+' aria-label="'+esc(t('Next day'))+'">›</button></div>';
  if(S.cf && S.cf.date!==C.date) S.cf=null;
  if(S.cf) return h+cfSlideHtml_(C);
  if(!d.opened) return h+'<div class="cfHello" id="cfHello"><div class="cfIc big" aria-hidden="true">☕</div><h3>'+esc(cf_('ready'))+'</h3><p class="cfSub">'+esc(cf_('readySub'))+'</p>'+
    '<button class="btn cfGo big" id="cafeStartDay">'+esc(cf_('start'))+'</button></div>';
  var c0=d.opened.cash, c1=d.closed ? d.closed.cash : null, st=cafeDayStats_(d);
  if(d.closed){
    h+='<div class="cfHello done" id="cfClosed"><div class="cfIc big" aria-hidden="true">🌙</div><h3>'+esc(cf_('wellDone'))+'</h3><p class="cfSub">'+esc(cf_('closedAt',{time:shortTime_(d.closed.at)}))+'</p>'+
      '<div class="cfSum">'+(c0!=null && c1!=null ? '<span>'+esc(cf_('sumCash',{a:money_(c0), b:money_(c1)}))+'</span>' : '')+(d.pos && d.pos.sales!=null ? '<span>'+esc(cf_('sumPos',{a:money_(d.pos.sales)}))+'</span>' : '')+(st.spent ? '<span>'+esc(cf_('sumExp',{a:money_(st.spent)}))+'</span>' : '')+'</div></div>';
    if(c0!=null && c1!=null) h+='<div class="cafeStatus open" id="cafeCashDay">💵 '+esc(gpT('Started with {a} · closed with {b} · {c} more cash in the drawer',{a:money_(c0), b:money_(c1), c:money_(Math.round((c1-c0)*100)/100)}))+'</div>';
    if(cfWeekDue_(C)) h+=cafeCupsCardHtml_(C, true);
    return h+'<button class="linkbtn" id="cafeReopen">'+esc(t('Open again'))+'</button>';
  }
  h+='<div class="cafeStatus open">🟢 '+esc(cf_('openSince',{time:shortTime_(d.opened.at)}))+' · '+esc(staffName_(d.opened.by))+(c0!=null ? ' · '+esc(cf_('startedWith',{a:money_(c0)})) : '')+'</div>';
  h+=cafeCountersHtml_(d)+cafeExpensesHtml_(d)+cafeEventsHtml_(C);
  return h+'<button class="btn cfGo big" id="cafeCloseDay">'+esc(cf_('close'))+'</button>';
}
/* the plan for the quarter in one place (Dec 2026, Andrew: "track using the EOS system but … in a way that works for that specific
   ministry"): the Scoreboard is the quarter's numbers to beat; the Rocks are the three or four big things to get done this quarter */
CF_TX.rocksT={en:'🪨 This quarter’s rocks',km:'🪨 ថ្មធំក្នុងត្រីមាសនេះ'};
CF_TX.rocksWhat={en:'The scoreboard is the numbers we aim for. Rocks are the 3–4 big things we want done this quarter — like “start a Friday open mic”.',km:'តារាងពិន្ទុគឺជាលេខដែលយើងតម្រង់ទៅ។ ថ្មធំគឺជារឿងធំៗ ៣–៤ ដែលយើងចង់ធ្វើឲ្យរួចក្នុងត្រីមាសនេះ — ដូចជា «ចាប់ផ្ដើមកម្មវិធីតន្ត្រីថ្ងៃសុក្រ»។'};
CF_TX.rocksNone={en:'No rocks yet for this quarter.',km:'មិនទាន់មានថ្មធំសម្រាប់ត្រីមាសនេះទេ។'};
CF_TX.rocksGo={en:'Open our rocks ›',km:'បើកថ្មធំរបស់យើង ›'}; CF_TX.rocksAdd={en:'＋ Add a rock',km:'＋ បន្ថែមថ្មធំ'};
function cafeRocksHtml_(){
  var list=typeof rocksFor_==='function' ? rocksFor_(S.me.campus, CAFE_D, CAFE_M) : [], can=typeof mmLeads_==='function' && mmLeads_({ dept:CAFE_D, min:CAFE_M });
  var on=list.filter(function(r){ return r.status!=='off'; }).length;
  return '<div class="card cafeRocks" id="cafeRocks"><div class="lmRowHead"><div class="goalCardTitle">'+esc(cf_('rocksT'))+(list.length ? ' <small>· '+esc(gpT('{d} of {n} on track',{d:on, n:list.length}))+'</small>' : '')+'</div>'+
    (can ? '<button class="linkbtn inline" id="cafeRocksGo">'+esc(list.length ? cf_('rocksGo') : cf_('rocksAdd'))+'</button>' : '')+'</div>'+
    '<p class="hint" style="margin:0 0 8px">'+esc(cf_('rocksWhat'))+'</p>'+
    (list.length ? list.map(function(r){ var p=rockPctOf_(r), tone=r.status==='done' ? 'good' : r.status==='off' ? 'warm' : 'accent';
      return '<div class="cafeRock" data-cafrock="'+esc(r.id)+'"><span>'+(r.status==='done' ? '★' : r.status==='off' ? '✗' : '✓')+' '+esc(r.title)+(r.owner ? ' <small>· '+esc(firstName_(staffName_(r.owner)||''))+'</small>' : '')+'</span><b>'+p+'%</b>'+
        '<i class="cafeRockBar"><i style="width:'+p+'%;background:var(--'+tone+')"></i></i></div>'; }).join('') : '<p class="sub" style="margin:0">'+esc(cf_('rocksNone'))+'</p>')+'</div>';
}
/* the Dashboard's card, like My Home's */
function cafeDashHeroHtml_(C){
  var d=C.day, wk=C.week||[], sum=function(k){ return wk.reduce(function(a, x){ return a+(Number(x[k])||0); }, 0); };
  var W=C.weekCups||{}, cups=W.cups!=null ? W.cups : sum('cups'), income=W.income!=null ? W.income : cfWeekIncome_(C);
  var state=!d.opened ? cf_('notOpen') : d.closed ? cf_('isClosed') : cf_('isOpen');
  var w=function(id, fig, label){ return '<div class="heroW cfW" data-cfw="'+id+'"><span class="heroWRing heroWIcon cfWNum">'+esc(String(fig))+'</span><span class="heroWLabel">'+esc(label)+'</span></div>'; };
  var qa=function(id, ic, label, attrs){ return '<div class="qaItem"><button class="qaBtn" data-cfgo="'+id+'" '+(attrs||'')+' aria-label="'+esc(label)+'"><span class="qaIc">'+ic+'</span><span class="qaLabel">'+esc(label)+'</span></button></div>'; };
  return '<div class="hero cafeHero" id="cafeHero"><div class="cfHeroHead"><b>☕ '+esc(t('Cafe'))+'</b><span>'+esc(cf_('heroToday'))+': '+esc(state)+'</span></div>'+
    '<div class="cfHeroNote">'+esc(cf_('heroWeek'))+'</div>'+
    '<div class="heroWidgets" id="cafeHeroW">'+w('cups', cups||0, cf_('wCups'))+w('income', income ? '$'+Math.round(income) : '$0', cf_('wIncome'))+w('gospel', sum('gospel'), cf_('wGospel'))+w('salv', sum('salvations'), cf_('wSalv'))+'</div>'+
    '<div class="qaBar opsQa" id="cafeHeroQa">'+qa('day', d.opened && !d.closed ? '🌙' : '☀️', cf_('qaDay'))+qa('event', '🎉', cf_('qaEvent'))+qa('goals', '🎯', cf_('qaGoals'))+qa('exp', '💸', cf_('qaExp'))+qa('rota', '👥', cf_('qaRota'))+'</div></div>';
}
function bindCafeDay_(){
  var C=S.cafe; if(!C) return;
  var call=function(fn, args, then){ if(S.cafeBusy) return; S.cafeBusy=true; run(fn,[S.auth.user,S.auth.pin].concat(args),function(r){ S.cafeBusy=false; if(r && r.ok){ S.cafe=r; if(then) then(r); } else showMsg(t('Could not save — try again.')); render(); },function(){ S.cafeBusy=false; showMsg(t('No connection — try again when you are online.')); render(); }); };
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('cafeStartDay', function(){ gpTap(); S.cf={ kind:'open', step:0, date:C.date, done:{}, kinds:{} }; render(); });
  on('cafeCloseDay', function(){ gpTap(); S.cf={ kind:'close', step:0, date:C.date, done:{}, kinds:{} }; render(); });
  /* the Dashboard's buttons */
  document.querySelectorAll('[data-cfgo]').forEach(function(b){ b.onclick=function(){ gpTap(); var g=b.getAttribute('data-cfgo'), d=S.cafe.day;
    if(g==='day'){ S.cafeTab='today'; S.mmTab='ministry'; if(!d.closed) S.cf={ kind:d.opened ? 'close' : 'open', step:0, date:S.cafe.date, done:{}, kinds:{} }; render(); window.scrollTo(0,0); }
    else if(g==='exp'){ S.cafeTab='today'; S.mmTab='ministry'; render(); setTimeout(function(){ var a=document.getElementById('cafeExpAmt'); if(a){ a.scrollIntoView({ block:'center' }); a.focus(); } }, 60); }
    else if(g==='rota'){ S.cafeTab='rota'; S.mmTab='ministry'; render(); window.scrollTo(0,0); }
    else if(g==='event'){ S.cevForm={ id:'', kind:'game', date:todayStr(), from:'18:30', to:'20:30', name:'', note:'', lead:S.me.id, helpers:[], partner:'' }; render(); setTimeout(function(){ var f=document.getElementById('cevForm'); if(f){ f.scrollIntoView({ block:'start' }); var n=document.getElementById('cevName'); if(n) n.focus(); } }, 60); }
    else if(g==='goals'){ if(!canEditMetricsClient_(S.me.campus, CAFE_D, CAFE_M)){ showMsg(t('The cafe’s leader sets them.')); return; }
      var G=cafeQGoals_(cafeYr_()), E={}; CAFE_QG.forEach(function(x){ if(G[x[0]]>0) E[x[0]]=G[x[0]]; }); S.cafePer='quarter'; S.cafeQgEdit=E; render();
      setTimeout(function(){ var g2=document.getElementById('cafeGoals'); if(g2) g2.scrollIntoView({ block:'start' }); }, 60); }
  }; });
  on('cafeRocksGo', function(){ gpTap(); S.mmTab='okr'; S.mmTabTouched=true; render(); window.scrollTo(0,0); });
  var F=S.cf; if(!F || !document.getElementById('cfWrap')) return;
  var steps=cfSteps_(C, F.kind), st=steps[Math.min(F.step, steps.length-1)];
  var keep=function(){ var v=function(id){ var el=document.getElementById(id); return el ? el.value : null; };
    if(st.k==='cash'){ var c=v(F.kind==='open' ? 'cafeStartCash' : 'cafeCash'); if(c!=null) F.cash=c; }
    if(st.k==='pos'){ var p=v('cafePosSales'); if(p!=null) F.pos=p; }
    if(st.k==='cups'){ [['hot','cfHot'],['iced','cfIced'],['blended','cfBlended']].forEach(function(x){ var y=v(x[1]); if(y!=null) F.kinds[x[0]]=y===''? null : y; }); var tp=v('cfTop'); if(tp!=null) F.top=tp; }
    if(st.k==='income'){ var inc=v('cfIncome'); if(inc!=null) F.income=inc; } };
  ['cafeStartCash','cafeCash','cafePosSales','cfHot','cfIced','cfBlended','cfTop','cfIncome'].forEach(function(id){ var el=document.getElementById(id); if(el) el.oninput=keep; });
  var cashOk=function(){ keep(); if(F.cash===undefined || F.cash===null || F.cash===''){ showMsg(cf_('needCash')); var el=document.getElementById(F.kind==='open' ? 'cafeStartCash' : 'cafeCash'); if(el) el.focus(); return false; } return true; };
  on('cfQuit', function(){ S.cf=null; render(); });
  on('cfBack', function(){ keep(); F.step=Math.max(0, F.step-1); F.dir='back'; render(); });
  on('cfNext', function(){ if(st.k==='cash' && !cashOk()) return; keep(); if(st.k==='job') F.done[st.i]=true; F.step++; F.dir=''; gpTap(); render(); });
  var ticks=function(){ return Object.keys(F.done).map(Number); };
  on('cafeOpenBtn', function(){ if(!cashOk()) return; gpTap();
    call('cafeOpen',[C.date, ticks(), Number(F.cash)], function(){ S.cf=null; showMsg(cf_('opened')); if(typeof gpConfetti==='function') gpConfetti(); }); });
  on('cafeCloseBtn', function(){ keep(); if(F.cash===undefined || F.cash===null || F.cash===''){ F.step=steps.findIndex(function(x){ return x.k==='cash'; }); showMsg(cf_('needCash')); render(); return; }
    gpTap(); var date=C.date, jobs=[];
    if(F.pos!=null && F.pos!=='') jobs.push(['cafePos',[date, { sales:Number(F.pos), receipts:C.day.pos && C.day.pos.receipts!=null ? C.day.pos.receipts : null }]]);
    if(cfWeekDue_(C) && (Object.keys(F.kinds).some(function(k){ return F.kinds[k]!=null; }) || F.top || F.income!=null)){
      var inc=F.income!=null && F.income!=='' ? Number(F.income) : cfWeekIncome_(C);
      jobs.push(['cafeWeekCups',[date, { kinds:F.kinds, top:F.top||'', income:inc }]]);
    }
    jobs.push(['cafeClose',[date, ticks(), Number(F.cash)]]);
    var next=function(){ var j=jobs.shift(); if(!j){ S.cafeBusy=false; S.cf=null; showMsg(cf_('closedMsg')); if(typeof gpConfetti==='function') gpConfetti(); render(); return; }
      run(j[0],[S.auth.user,S.auth.pin].concat(j[1]),function(r){ if(r && r.ok){ S.cafe=r; next(); } else { S.cafeBusy=false; showMsg(t('Could not save — try again.')); render(); } },function(){ S.cafeBusy=false; showMsg(t('No connection — try again when you are online.')); render(); }); };
    if(S.cafeBusy) return; S.cafeBusy=true; next(); });
}
