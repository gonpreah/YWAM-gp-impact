/* ==================== Rocks and tasks, joined — beta part 'rocktasks' (Dec 2026, Uriah) ====================
   "If we have a bunch of rocks that are disconnected from our to-do list … our EOS meeting needs to update and push the rocks …
   changing the view from Kanban to timeline to list."
   - A GP task may belong to a rock (`rockId`); a rock with tasks is as far along as its tasks (the server works it out:
     `taskN`, `taskDone`, `pct`), so ticking a task anywhere moves the rock, and the leadership meeting — which reads the same
     rocks — shows it.
   - Every rock, wherever it is drawn (My Ministry → Rocks, the meeting's Rocks part), opens to its tasks: tick, add.
   - The Rocks tab has List | Board | Timeline. One set of rocks, three ways to look at it.
   Everything here is bound by one listener on the document, so it works wherever a rock is drawn. */
var RT_TX={
  list:{en:'List',km:'បញ្ជី'}, board:{en:'Board',km:'ក្តារ'}, timeline:{en:'Timeline',km:'បន្ទាត់ពេលវេលា'},
  view:{en:'How to look at the rocks',km:'របៀបមើលថ្មធំ'},
  tasks:{en:'Tasks',km:'កិច្ចការ'}, nOfM:{en:'{d} of {n} tasks done',km:'បានធ្វើ {d} នៃ {n} កិច្ចការ'}, noTasks:{en:'No tasks yet — add the first step',km:'មិនទាន់មានកិច្ចការ — បន្ថែមជំហានដំបូង'},
  add:{en:'Add',km:'បន្ថែម'}, addPh:{en:'A task for this rock',km:'កិច្ចការសម្រាប់ថ្មធំនេះ'},
  goesTo:{en:'New tasks go to {name}, and count toward this rock.',km:'កិច្ចការថ្មីទៅកាន់ {name} ហើយរាប់បញ្ចូលក្នុងថ្មធំនេះ។'},
  goesTeam:{en:'New tasks go in the team’s list, and count toward this rock.',km:'កិច្ចការថ្មីចូលក្នុងបញ្ជីរបស់ក្រុម ហើយរាប់បញ្ចូលក្នុងថ្មធំនេះ។'},
  hidden:{en:'{n} more in lists you can’t see',km:'{n} ទៀតក្នុងបញ្ជីដែលអ្នកមើលមិនឃើញ'},
  fromTasks:{en:'Progress comes from its tasks',km:'វឌ្ឍនភាពមកពីកិច្ចការរបស់វា'},
  loading:{en:'Loading the tasks…',km:'កំពុងផ្ទុកកិច្ចការ…'},
  none:{en:'Not started',km:'មិនទាន់ចាប់ផ្តើម'}, on:{en:'On track',km:'ដើរតាមផែនការ'}, off:{en:'Off track',km:'មិនដើរតាមផែនការ'}, done:{en:'Done',km:'រួចរាល់'},
  empty:{en:'No rocks here yet. Add them in the List view.',km:'មិនទាន់មានថ្មធំនៅទីនេះទេ។ បន្ថែមវាក្នុងទិដ្ឋភាពបញ្ជី។'},
  tapRock:{en:'Tap a rock to open its tasks.',km:'ចុចលើថ្មធំដើម្បីបើកកិច្ចការរបស់វា។'},
  tlHelp:{en:'The red line is today. A bar that stops short of it is behind. Dots are tasks on their due day.',km:'បន្ទាត់ក្រហមគឺថ្ងៃនេះ។ របារដែលខ្លីជាងវាគឺយឺត។ ចំណុចគឺកិច្ចការនៅថ្ងៃកំណត់របស់វា។'},
  team:{en:'The team',km:'ក្រុម'}, close:{en:'Close',km:'បិទ'},
  rock:{en:'Part of a rock',km:'ជាផ្នែកនៃថ្មធំ'}, noRock:{en:'Not part of a rock',km:'មិនមែនជាផ្នែកនៃថ្មធំ'},
  forRock:{en:'For which rock? (optional)',km:'សម្រាប់ថ្មធំមួយណា? (ស្រេចចិត្ត)'},
  failed:{en:'That didn’t save — try again.',km:'មិនបានរក្សាទុកទេ — សូមព្យាយាមម្តងទៀត។'},
  wk:{en:'Wk {n}',km:'សប្តាហ៍ {n}'}
};
function rt_(k, p){ var x=RT_TX[k], s=x ? (LANG==='km' ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(a){ s=s.split('{'+a+'}').join(p[a]); }); return s; }
function rtOn_(){ return typeof featureOn_==='function' && featureOn_('rocktasks') && !!S.me && !S.guest && !S.board && !(typeof brOn_==='function' && brOn_()); }
/* Leadership only (Dec 2026, Uriah: "stop working on the ministry page … just the leadership meeting"): a rock opens to its tasks, and the
   views show, only on Campus Leadership's own page (its Rocks tab and the meeting). A ministry's page is as it was. */
function rtHere_(){
  if(!rtOn_() || S.view!=='ministry' || typeof mmOptions_!=='function' || typeof mmSelected_!=='function') return false;
  try { var sel=mmSelected_(mmOptions_()); return !!sel && sel.dept===BL_DEPT; } catch(e){ return false; }
}
function rtT_(){ return S.rt || (S.rt={ open:{}, d:{}, sel:'', view:(lsGet('gp-rt-view')==='board' || lsGet('gp-rt-view')==='timeline') ? lsGet('gp-rt-view') : 'list' }); }
function rtView_(){ return rtT_().view; }
function rtNeedTasks_(){ if(!S.gpt && !S.gptLoading && !S.gptErr && typeof gptLoad_==='function') setTimeout(function(){ if(!S.gpt && !S.gptLoading) gptLoad_(); }, 0); }
function rtTasksOf_(id){
  return ((S.gpt && S.gpt.tasks) || []).filter(function(x){ return x.rockId===id && x.status!=='request' && x.status!=='declined'; })
    .sort(function(a, b){ return (a.done?1:0)-(b.done?1:0) || String(a.due||'9999').localeCompare(String(b.due||'9999')) || String(a.created||'').localeCompare(String(b.created||'')); });
}
function rtPerson_(id){ return firstName_(typeof staffName_==='function' ? staffName_(id) : ''); }
function rtDue_(x){ return x.due ? (typeof gptWhen_==='function' ? gptWhen_(x) : x.due) : ''; }
function rtLate_(x){ return !x.done && !!x.due && x.due<todayStr(); }

/* ---------- under every rock: its tasks ---------- */
function rtRockHtml_(r, o){
  if(!rtHere_()) return '';
  o=o||{}; var T=rtT_(), n=r.taskN||0, dn=r.taskDone||0, open=!!T.open[r.id];
  var h='<div class="rtBox" data-rtbox="'+esc(r.id)+'"><button class="rtHead" data-rtopen="'+esc(r.id)+'" aria-expanded="'+open+'"><span class="rtHeadIc">☑</span><span class="rtHeadTx">'+
    esc(n ? rt_('nOfM',{d:dn, n:n}) : rt_('tasks'))+'</span><span class="rtCaret">'+(open?'▴':'▾')+'</span></button>';
  if(!open) return h+'</div>';
  rtNeedTasks_();
  if(!S.gpt) return h+'<p class="hint rtHint">'+esc(rt_('loading'))+'</p></div>';
  var list=rtTasksOf_(r.id), canAdd=!!o.edit || r.owner===S.me.id;
  if(!list.length && !n) h+='<p class="hint rtHint">'+esc(rt_('noTasks'))+'</p>';
  list.forEach(function(x){
    var chips=[]; (x.assignees||[]).slice(0, 2).forEach(function(id){ var nm=rtPerson_(id); if(nm) chips.push(esc(nm)); });
    var due=rtDue_(x);
    h+='<div class="rtTask'+(x.done?' done':'')+'"><button class="gtCheck small'+(x.done?' on':'')+'" data-rttick="'+esc(x.id)+'" role="checkbox" aria-checked="'+(!!x.done)+'" aria-label="'+esc(x.title)+'">'+(x.done?'✓':'')+'</button>'+
      '<span class="rtTaskTx">'+esc(x.title)+'</span>'+
      (chips.length ? '<span class="rtChip">'+chips.join(', ')+'</span>' : '')+(due ? '<span class="rtChip'+(rtLate_(x)?' late':'')+'">'+esc(due)+'</span>' : '')+'</div>';
  });
  if(n>list.length) h+='<p class="hint rtHint">'+esc(rt_('hidden',{n:n-list.length}))+'</p>';
  if(canAdd){
    h+='<div class="lmAddRow rtAdd"><input type="text" data-rtadd="'+esc(r.id)+'" maxlength="200" value="'+esc(T.d[r.id]||'')+'" placeholder="'+esc(rt_('addPh'))+'" aria-label="'+esc(rt_('addPh'))+'">'+
      '<button class="btn small" data-rtaddbtn="'+esc(r.id)+'">'+esc(rt_('add'))+'</button></div>'+
      '<p class="hint rtHint">'+esc(r.owner && rtPerson_(r.owner) ? rt_('goesTo',{name:rtPerson_(r.owner)}) : rt_('goesTeam'))+'</p>';
  }
  return h+'</div>';
}
function rtTake_(d){ if(typeof gptTake_==='function') gptTake_(d); }
function rtSaveTask_(x, after){
  if(S.rtBusy) return; S.rtBusy=true;
  run('saveGpTask',[S.auth.user,S.auth.pin,x],function(d){ S.rtBusy=false;
    if(d && d.ok){ rtTake_(d); if(after) after(d); } else showMsg(rt_('failed'));
    render(); }, function(){ S.rtBusy=false; showMsg(t('No connection — try again when you are online.')); render(); });
}
function rtAdd_(rockId){
  var T=rtT_(), v=String(T.d[rockId]||'').trim(); if(!v){ showMsg(t('Write the task first.')); return; }
  rtSaveTask_({ rockId:rockId, title:v, rid:'rt'+Date.now().toString(36)+Math.random().toString(36).slice(2, 8) }, function(){ T.d[rockId]=''; T.open[rockId]=true; });
}
/* the rocks as the server has them now: after a task was ticked somewhere that doesn't answer with them (the meeting) */
function rtRefresh_(){
  if(!rtOn_()) return;
  run('getRocksNow',[S.auth.user,S.auth.pin],function(d){ if(d && d.ok && typeof rocksTake_==='function'){ rocksTake_(d.rocks); render(); } }, function(){});
}

/* ---------- List | Board | Timeline ---------- */
function rtViewSegHtml_(){
  if(!rtHere_()) return '';
  var v=rtView_();
  return '<div class="leadFilters rtSeg" id="rtSeg" role="group" aria-label="'+esc(rt_('view'))+'">'+[['list','☰'],['board','▦'],['timeline','▬']].map(function(x){
    return '<button class="leadSeg'+(v===x[0]?' on':'')+'" data-rtview="'+x[0]+'" aria-pressed="'+(v===x[0])+'">'+x[1]+' '+esc(rt_(x[0]))+'</button>'; }).join('')+
    (typeof betaTag_==='function' ? betaTag_('rocktasks') : '')+'</div>';
}
function rtRocksFor_(sel, which){
  var Q=rkQ_(which), campus=S.me.campus, isBL=sel.dept===BL_DEPT;
  return rocksAll_().filter(function(r){
    if(r.campus!==campus || r.year!==Q.year || r.q!==Q.q || r.dept===ME_ROCK) return false;
    return isBL ? (r.dept===BL_DEPT || !r.ministry) : (r.dept===sel.dept && (!r.ministry || r.ministry===sel.min)); });
}
function rtCol_(r){ return r.status==='done' ? 'done' : r.status==='off' ? 'off' : (rockPctOf_(r)>0 || (r.taskDone||0)>0) ? 'on' : 'none'; }
function rtWhere_(r){ return r.dept===BL_DEPT ? t('Leadership') : t(r.ministry || r.dept); }
function rtWho_(r){ return r.owner ? (rtPerson_(r.owner) || t('Someone who has left')) : rt_('team'); }
function rtCardHtml_(r){
  var c=rtCol_(r), v=rockPctOf_(r), T=rtT_();
  return '<button class="rtCard '+c+(T.sel===r.id?' sel':'')+'" data-rtcard="'+esc(r.id)+'" aria-pressed="'+(T.sel===r.id)+'"><b class="rtCardT">'+esc(r.title)+'</b>'+
    '<span class="rtCardSub">'+esc(rtWho_(r))+' · '+esc(rtWhere_(r))+'</span>'+
    '<span class="rtCardSub">'+(r.taskN ? esc(rt_('nOfM',{d:r.taskDone||0, n:r.taskN})) : v+'%')+'</span>'+
    '<span class="rtBar"><i style="width:'+v+'%"></i></span></button>';
}
function rtSelHtml_(rocks){
  var T=rtT_(), r=rocks.filter(function(x){ return x.id===T.sel; })[0]; if(!r) return '<p class="hint rtHint" style="margin-top:10px">'+esc(rt_('tapRock'))+'</p>';
  T.open[r.id]=true;
  var can=rkCanWrite_(r.campus, r.dept, r.ministry||''), F=rkT_().form;
  return '<div class="card rtSel" id="rtSel"><div class="lmRowHead"><span class="hint">'+esc(rtWhere_(r))+'</span><button class="linkbtn inline" data-rtclose="1">'+esc(rt_('close'))+' ✕</button></div>'+
    (F && F.id===r.id && can ? rkFormHtml_() : rockHtml_(r, { edit:can, who:true }))+'</div>';
}
function rtBoardHtml_(rocks){
  var h='<div class="rtBoardWrap" data-noptr="1"><div class="rtBoard" id="rtBoard">';
  ['none','on','off','done'].forEach(function(c){
    var l=rocks.filter(function(r){ return rtCol_(r)===c; });
    h+='<div class="rtCol" data-rtcol="'+c+'"><div class="rtColHead"><i class="rtDot '+c+'"></i><b>'+esc(rt_(c))+'</b><span>'+l.length+'</span></div>'+l.map(rtCardHtml_).join('')+'</div>'; });
  return h+'</div></div>';
}
function rtIso_(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function rtTimelineHtml_(rocks, which){
  rtNeedTasks_();
  var Q=rkQ_(which), w1=(Q.q-1)*13+1, start=mondayOfWeek_(w1, Q.year), days=13*7, startMs=start.getTime();
  var pos=function(iso){ var d=new Date(iso+'T12:00:00'); return Math.max(0, Math.min(100, (d.getTime()-startMs)/(days*864e5)*100)); };
  var now=pos(todayStr()), inQ=which!=='next' && now>0 && now<100;
  var h='<p class="hint rtHint">'+esc(rt_('tlHelp'))+'</p><div class="rtTl" id="rtTl"><div class="rtTlHead"><span></span><div class="rtTlWeeks">';
  for(var i=0;i<13;i++){ var m=new Date(start); m.setDate(m.getDate()+i*7); h+='<span>'+(i%2===0 ? esc(t(MONTH_ABBR[m.getMonth()])+' '+m.getDate()) : '')+'</span>'; }
  h+='</div></div>';
  rocks.slice().sort(function(a, b){ return String(rtWhere_(a)).localeCompare(String(rtWhere_(b))) || String(a.title).localeCompare(String(b.title)); }).forEach(function(r){
    var c=rtCol_(r), v=rockPctOf_(r), T=rtT_(), dots=S.gpt ? rtTasksOf_(r.id).filter(function(x){ return x.due; }) : [];
    h+='<button class="rtTlRow '+c+(T.sel===r.id?' sel':'')+'" data-rtcard="'+esc(r.id)+'" aria-pressed="'+(T.sel===r.id)+'"><span class="rtTlName"><b>'+esc(r.title)+'</b><small>'+esc(rtWho_(r))+' · '+esc(rtWhere_(r))+' · '+(r.taskN ? (r.taskDone||0)+'/'+r.taskN : v+'%')+'</small></span>'+
      '<span class="rtTlTrack"><i class="rtTlFill" style="width:'+v+'%"></i>'+(inQ ? '<i class="rtTlNow" style="left:'+now.toFixed(1)+'%"></i>' : '')+
      dots.map(function(x){ return '<i class="rtTlDot'+(x.done?' done':rtLate_(x)?' late':'')+'" style="left:'+pos(x.due).toFixed(1)+'%" title="'+esc(x.title)+'"></i>'; }).join('')+'</span></button>'; });
  return h+'</div>';
}
function rtViewHtml_(sel, which){
  var rocks=rtRocksFor_(sel, which), v=rtView_();
  if(!rocks.length) return '<div class="card"><p class="sub" style="margin:0">'+esc(rt_('empty'))+'</p></div>';
  return (v==='board' ? rtBoardHtml_(rocks) : rtTimelineHtml_(rocks, which))+rtSelHtml_(rocks);
}

/* ---------- the task sheet in GP Tasks, and the meeting's "new task" ---------- */
function rtPickable_(campus){
  var C=rkQ_('now'), N=rkQ_('next');
  return rocksAll_().filter(function(r){ return ((r.year===C.year && r.q===C.q) || (r.year===N.year && r.q===N.q)) && r.status!=='done' && (r.campus===campus || (r.dept===ME_ROCK && r.owner===S.me.id)); })
    .sort(function(a, b){ return String(rtWhere_(a)).localeCompare(String(rtWhere_(b))) || String(a.title).localeCompare(String(b.title)); });
}
function rtOptions_(campus, cur){
  var list=rtPickable_(campus), has=!cur || list.some(function(r){ return r.id===cur; }), curR=!has && rkFind_(cur);
  return '<option value="">'+esc(rt_('noRock'))+'</option>'+(curR ? '<option value="'+esc(curR.id)+'" selected>🪨 '+esc(curR.title)+'</option>' : '')+
    list.map(function(r){ return '<option value="'+esc(r.id)+'"'+(r.id===cur?' selected':'')+'>🪨 '+esc(r.title)+' — '+esc(r.dept===ME_ROCK ? t('Mine') : rtWhere_(r))+'</option>'; }).join('');
}
function rtDetailLineHtml_(L, D, canEdit){
  if(!rtOn_() || !L) return '';
  return '<label class="gtLine rtLine"><span class="rtLineIc" aria-hidden="true">🪨</span><select data-gptd="rockId" aria-label="'+esc(rt_('rock'))+'"'+(canEdit?'':' disabled')+'>'+rtOptions_(L.campus, D.rockId||'')+'</select></label>';
}
function rtChipHtml_(x){ if(!rtOn_() || !x.rockId) return ''; var r=rkFind_(x.rockId); return r ? '<span class="gtChip rtRockChip">🪨 '+esc(r.title)+'</span>' : ''; }
function rtMeetPickHtml_(key){
  if(!rtOn_()) return '';
  var k='rock:'+key, T=lmT_();
  return '<select class="rtMeetPick" data-lmd="'+esc(k)+'" aria-label="'+esc(rt_('forRock'))+'"><option value="">'+esc(rt_('forRock'))+'</option>'+
    rtPickable_(S.me.campus).map(function(r){ return '<option value="'+esc(r.id)+'"'+(T.d[k]===r.id?' selected':'')+'>🪨 '+esc(r.title)+' — '+esc(r.dept===ME_ROCK ? t('Mine') : rtWhere_(r))+'</option>'; }).join('')+'</select>';
}

/* ---------- one listener for all of it ---------- */
(function(){
  if(typeof document==='undefined' || document._rtBound) return; document._rtBound=true;
  var hit=function(e, a){ return e.target && e.target.closest ? e.target.closest('['+a+']') : null; };
  document.addEventListener('click', function(e){
    var b;
    if((b=hit(e, 'data-rtopen'))){ var id=b.getAttribute('data-rtopen'), T=rtT_(); T.open[id]=!T.open[id]; gpTap(); render(); return; }
    if((b=hit(e, 'data-rttick'))){ var x=((S.gpt && S.gpt.tasks)||[]).filter(function(y){ return y.id===b.getAttribute('data-rttick'); })[0]; if(!x) return;
      gpTap(); x.done=!x.done; b.classList.toggle('on', x.done); b.textContent=x.done ? '✓' : '';
      rtSaveTask_({ id:x.id, done:x.done }, function(){ if(x.done && typeof gpConfetti==='function'){ var r=rkFind_(x.rockId); if(r && r.status==='done') gpConfetti(); } }); return; }
    if((b=hit(e, 'data-rtaddbtn'))){ gpTap(); rtAdd_(b.getAttribute('data-rtaddbtn')); return; }
    if((b=hit(e, 'data-rtview'))){ var v=b.getAttribute('data-rtview'); rtT_().view=v; lsSet('gp-rt-view', v); gpTap(); render(); return; }
    if((b=hit(e, 'data-rtcard'))){ var T2=rtT_(), cid=b.getAttribute('data-rtcard'); T2.sel=T2.sel===cid ? '' : cid; rkT_().form=null; gpTap(); render();
      var s=document.getElementById('rtSel'); if(s && s.scrollIntoView) s.scrollIntoView({ block:'nearest', behavior:'smooth' }); return; }
    if(hit(e, 'data-rtclose')){ rtT_().sel=''; render(); return; }
  });
  document.addEventListener('input', function(e){ var b=hit(e, 'data-rtadd'); if(b) rtT_().d[b.getAttribute('data-rtadd')]=b.value; });
  document.addEventListener('keydown', function(e){ if(e.key!=='Enter') return; var b=hit(e, 'data-rtadd'); if(!b) return; e.preventDefault(); rtT_().d[b.getAttribute('data-rtadd')]=b.value; rtAdd_(b.getAttribute('data-rtadd')); });
})();
