/* My YWAM GP — teams.html, part 11 of 11: bind() — every screen's handlers — and starting the app.
   Plain script, loaded in order by teams.html; the parts share one global
   scope, exactly as when this was one inline script. A function may call any
   function in any part. Code that RUNS while a part loads (not inside a
   function) can only use what this or an earlier part has defined. */
/* ---------- bind ---------- */
/* Ministry dropdowns depend on the chosen department, so repopulate them in
   place rather than re-rendering the whole form and losing typed input. */
/* Campus Leadership picks a title, not a ministry (Uriah, Oct 2026): International or
   National Campus Director, or Director of one of the departments. The option's value
   is "<ministry>#<cdKind>" for a Campus Director (minSelValue_ splits it); a Campus
   Director with no kind yet keeps a plain "Campus Director" until they choose. */
function fillMinistrySelect(selId, campusSelId, deptSelId, current, curKind){
  var sel=document.getElementById(selId);
  if(!sel) return;
  var campus=(document.getElementById(campusSelId)||{}).value||(S.me?S.me.campus:'poipet');
  var dept=(document.getElementById(deptSelId)||{}).value||'';
  var list=ministriesFor(campus, dept);
  var keep=sel.value||current||'';
  if(dept===BL_DEPT){
    if(keep==='Campus Director' && curKind) keep='Campus Director#'+curKind;
    var opts=[['Campus Director#international', t('International Campus Director')], ['Campus Director#national', t('National Campus Director')]];
    if(keep==='Campus Director') opts.push(['Campus Director', t('Campus Director')]);
    list.forEach(function(m){ if(m!=='Campus Director') opts.push([m, orgTitleText_('Director of '+m)]); });
    sel.innerHTML='<option value="">'+esc(t('— choose your role —'))+'</option>'+opts.map(function(o){
      return '<option value="'+esc(o[0])+'"'+(keep===o[0]?' selected':'')+'>'+esc(o[1])+'</option>';
    }).join('');
    return;
  }
  keep=keep.split('#')[0];
  sel.innerHTML='<option value="">'+esc(t('— none yet —'))+'</option>'+list.map(function(m){
    return '<option value="'+esc(m)+'"'+(keep===m?' selected':'')+'>'+esc(t(m))+'</option>';
  }).join('');
}
/* A move into Campus Leadership waits for an admin (updateProfile keeps it as cltRequest). */
var CD_TITLE_={ international:'International Campus Director', national:'National Campus Director' };
function cltRequestTitle_(q){
  if(q && q.dept) return t(q.ministry);   // Finances or a school
  if(!q || !q.ministry) return t('Campus Leadership');
  if(q.ministry==='Campus Director') return t(CD_TITLE_[q.cdKind] || 'Campus Director');
  return orgTitleText_('Director of '+q.ministry);
}
function cltRequestBannerHtml_(){
  var q=S.profile && S.profile.cltRequest; if(!q) return '';
  return '<div class="banner" id="cltWaiting">⏳ '+esc(q.dept ? gpT('Your move to {title} is waiting for an admin to approve it.',{title:cltRequestTitle_(q)}) : gpT('Your move to Campus Leadership, as {title}, is waiting for an admin to approve it.',{title:cltRequestTitle_(q)}))+
    ' <button class="linkbtn inline" id="cltCancel" style="width:auto;padding:0">'+esc(t('Cancel the request'))+'</button></div>';
}
function minSelValue_(id, deptId){
  var v=(document.getElementById(id)||{}).value||'', i=v.indexOf('#');
  var out={ ministry: i>-1 ? v.slice(0,i) : v };
  if(((document.getElementById(deptId)||{}).value||'')===BL_DEPT) out.cdKind = i>-1 ? v.slice(i+1) : '';
  return out;
}
/* this person's Campus Director kind, read off the title YWAM GP's org data gives them */
function myCdKind_(){
  var tl=S.me ? orgTitleOf_(S.me) : '';
  return tl==='International Campus Director' ? 'international' : tl==='National Campus Director' ? 'national' : '';
}
function bindMinistrySelects(){
  if(document.getElementById('r_ministry')){
    fillMinistrySelect('r_ministry','r_campus','r_dept',(S.regPrefill && S.regPrefill.ministry) || '');
    ['r_campus','r_dept'].forEach(function(id){
      var el=document.getElementById(id);
      if(el) el.onchange=function(){ fillMinistrySelect('r_ministry','r_campus','r_dept',''); };
    });
  }
  if(document.getElementById('p_ministry')){
    fillMinistrySelect('p_ministry','p_campus','p_dept', S.me?S.me.ministry:'', myCdKind_());
    ['p_campus','p_dept'].forEach(function(id){
      var el=document.getElementById(id);
      if(el) el.onchange=function(){
        var s=document.getElementById('p_ministry'); if(s) s.value='';
        fillMinistrySelect('p_ministry','p_campus','p_dept','');
      };
    });
  }
}

/* Persist the habit set (and Bible-plan position) without blocking the UI. */
/* The habit config the server has actually acknowledged.

   The grid is drawn from S.habits, and the picker used to write straight into
   it and render — so a save that never landed left the page showing a habit the
   server has never heard of. From there every daily save cleans the tap against
   the config the SERVER holds (cleanHabitMap_ in api.js) and answers with that
   same config, which the page then adopted over its own: the tile vanished from
   under the finger and the next press landed on whatever slid into its place.
   That is the "sometimes when I press a habit it selects another one" report. */
var _habitCfg = { inFlight:false, confirmed:null };

/* Every save answers with the person's habit config, and adopting it is right —
   the server is the truth. Except while a change of our own is still in flight,
   when its answer is simply older than what we asked for. */
function adoptHabits(list){
  if(!list || _habitCfg.inFlight) return;
  S.habits = list;
  _habitCfg.confirmed = list;
}

function revertHabitCfg(){
  if(_habitCfg.confirmed) S.habits = _habitCfg.confirmed;
  showMsg(t('Your habits didn’t save — check your connection and pick them again.'));
}

function pushHabits(){
  _habitCfg.inFlight = true;
  run('saveMyHabits',[S.auth.user,S.auth.pin,myHabits()],function(d){
    _habitCfg.inFlight = false;
    if(d && d.ok) adoptHabits(d.habits); else revertHabitCfg();
    render();
  }, function(){
    _habitCfg.inFlight = false;
    revertHabitCfg();
    render();
  });
}
/* Write today's habit ticks through the existing daily-log endpoint, merged
   with whatever else today already holds so the full check-in isn't clobbered.

   The tap has to read as instant — waiting on a round trip before the button
   fills in is exactly what "not smooth" looks like — so the local copy of
   today's log is updated and rendered right away, and the save happens
   underneath that. The server's own answer still wins once it lands, the
   same way the goal slider and KPI running totals already work. */
/*  ---------- habit tiles ----------
    A tile is a local toggle that happens to get saved. It must never wait for
    the network to show what you just did.

    It used to take S.busy — the page-wide lock — and hold it for the whole
    round trip, which produced both of the things the base reported: on a slow
    connection every tap after the first was dropped in complete silence (no
    toggle, no message, the button simply looked broken), and a request that
    never came back left the lock set, so every save button on the page was dead
    until somebody reloaded.

    So now: apply it locally, paint it, send in the background. Taps that arrive
    mid-send are not dropped — they accumulate and go out in one follow-up
    request, which also stops a burst of taps becoming a burst of Netlify
    invocations. If a send fails, the toggles the server never accepted are put
    back, because a tile that looks saved and is not is worse than one that
    never lit.  */
var _habitQ = { inFlight:false, pending:false, confirmed:null };

/* Write a habit map into today's log — creating the log if this is the first
   thing logged today — including the legacy columns, so streaks and the mentor
   view stay consistent with pre-habits history. */
function applyHabitsLocally(map, date){
  var today=date||todayStr();
  var log=logForDate(today);
  if(!log){
    log={date:today, week:date ? isoWeekOf(new Date(date+'T00:00:00')) : thisWeek(), langHours:0, minHours:0,
      workout:false, bible:false, quietTime:false, oneOnOne:false, sharedFaith:false, sabbath:false,
      clarity:null, growth:null, lonely:null, porn:false, habits:{}};
    S.logs=[log].concat(S.logs);
  }
  log.habits=map;
  ['workout','bible','quietTime','oneOnOne','sharedFaith','sabbath'].forEach(function(k){
    if(map[k]!==undefined) log[k]=map[k];
  });
  return log;
}

function habitPayload(map, date){
  var log=logForDate(date||todayStr())||{};
  var payload={
    langHours:log.langHours||0, minHours:log.minHours||0,
    workout:log.workout, bible:log.bible, quietTime:log.quietTime,
    oneOnOne:log.oneOnOne, sharedFaith:log.sharedFaith, sabbath:log.sabbath,
    clarity:log.clarity, growth:log.growth, lonely:log.lonely, porn:log.porn,
    habits:map
  };
  ['workout','bible','quietTime','oneOnOne','sharedFaith','sabbath'].forEach(function(k){
    if(map[k]!==undefined) payload[k]=map[k];
  });
  return payload;
}

function toggleHabit(id){
  var map=todayHabitMap();
  /* Remember the last state the server agreed with, so a failure can be undone
     without having to work out which taps of a burst got through. Only taken
     when idle: mid-burst, the fallback point is whatever was last acknowledged. */
  if(!_habitQ.inFlight && !_habitQ.pending) _habitQ.confirmed=map;
  var next={};
  Object.keys(map).forEach(function(k){ next[k]=map[k]; });
  next[id]=!next[id];
  applyHabitsLocally(next);
  render();
  flushHabits();
}

function flushHabits(){
  if(_habitQ.inFlight){ _habitQ.pending=true; return; }
  _habitQ.inFlight=true;
  var sending=todayHabitMap();
  /* The day-details form writes the same daily row, and its payload carries this
     same habit map, so the two cannot disagree about habits even if they overlap.
     That is why this no longer needs the page-wide lock to stay correct. */
  run('saveDaily',[S.auth.user,S.auth.pin,todayStr(),habitPayload(sending)],function(d){
    _habitQ.inFlight=false;
    if(d && d.ok){
      /* An answer is a snapshot of the day at the moment the request was dealt
         with. The screen is the person's intent, right now. When the two
         disagree, intent wins — a tile must never untick itself because a reply
         arrived describing an older version of the day.

         So: take the answer's logs for everything else (hours, mood, the
         derived week), then put this device's habit map straight back on top —
         the map we sent, or a newer one if more taps have landed since. Both are
         read BEFORE S.logs is replaced, because both are read out of it.

         Without this, any disagreement at all reads as "the app undid my tap":
         a store that served a read older than its own write, another device, or
         the day-details form saving the same row from the other card. */
      var localNow = todayHabitMap();
      var keep = _habitQ.pending ? localNow : sending;
      S.logs=d.logs;
      adoptHabits(d.habits);
      if(d.week) upsertCheckin(d.week);
      applyHabitsLocally(keep);
      habitPastReapply_();
      _habitQ.confirmed = _habitQ.pending ? sending : null;
    } else if(!_habitQ.pending){   // turned away: say so and put the tile back, never leave it looking saved
      if(_habitQ.confirmed){ applyHabitsLocally(_habitQ.confirmed); _habitQ.confirmed=null; }
      showMsg(t('That didn’t save — try again.'));
    }
    if(_habitQ.pending){ _habitQ.pending=false; render(); flushHabits(); return; }
    render();
  }, function(){
    _habitQ.inFlight=false; _habitQ.pending=false;
    if(_habitQ.confirmed){ applyHabitsLocally(_habitQ.confirmed); _habitQ.confirmed=null; }
    showMsg(t('Not saved — check your connection and tap again.'));
    render();
  });
}
/* Keep the locally-held derived week row in step with what the server just
   recomputed, so the summary updates without another round trip. */
function upsertCheckin(week){
  if(!week) return;
  S.checkins=(S.checkins||[]).filter(function(c){ return Number(c.week)!==Number(week.week); });
  S.checkins.unshift(week);
}
/* An earlier day (Andrew, Oct 2026: "for those who forgot to click the button"): the card's
   "Mark an earlier day" saves that day's row the same way, one day at a time. What has been tapped
   but not yet answered for is kept in _habitPast.local and laid back over any answer, today's
   included, so a tile never unticks itself while its save is on the way. */
var _habitPast = { inFlight:false, queue:{}, local:{}, before:{} };
function habitMapFor_(date){
  var log=logForDate(date), map={};
  myHabits().forEach(function(hb){ map[hb.id]= !!(log && didHabit(log,hb.id)); });
  return map;
}
function habitPastReapply_(){ Object.keys(_habitPast.local).forEach(function(d){ applyHabitsLocally(_habitPast.local[d], d); }); }
function togglePastHabit(date, id){
  var map=habitMapFor_(date);
  if(!(date in _habitPast.before)) _habitPast.before[date]=habitMapFor_(date);
  map[id]=!map[id];
  _habitPast.local[date]=map; _habitPast.queue[date]=map;
  applyHabitsLocally(map, date);
  render();
  flushPastHabits_();
}
function flushPastHabits_(){
  if(_habitPast.inFlight) return;
  var dates=Object.keys(_habitPast.queue); if(!dates.length) return;
  var date=dates[0], sending=_habitPast.queue[date];
  delete _habitPast.queue[date];
  _habitPast.inFlight=true;
  var done=function(){ _habitPast.inFlight=false; flushPastHabits_(); };
  run('saveDaily',[S.auth.user,S.auth.pin,date,habitPayload(sending, date)],function(d){
    if(d && d.ok){
      var hadToday=!!logForDate(todayStr()), todayKeep=todayHabitMap();
      S.logs=d.logs;
      adoptHabits(d.habits);
      if(hadToday) applyHabitsLocally(todayKeep);
      if(!(date in _habitPast.queue)){ delete _habitPast.local[date]; delete _habitPast.before[date]; }
      habitPastReapply_();
      if(d.game && d.game.ok && S.me && d.game.campus===S.me.campus) S.game=d.game;   // the day streak it carries on, at once
    } else {
      if(!(date in _habitPast.queue)){ applyHabitsLocally(_habitPast.before[date]||{}, date); delete _habitPast.local[date]; delete _habitPast.before[date]; }
      showMsg(t('Not saved — check your connection and tap again.'));
    }
    render(); done();
  }, function(){
    if(!(date in _habitPast.queue)){ applyHabitsLocally(_habitPast.before[date]||{}, date); delete _habitPast.local[date]; delete _habitPast.before[date]; }
    showMsg(t('Not saved — check your connection and tap again.'));
    render(); done();
  });
}

function todayHabitMap(){
  var log=logForDate(todayStr());
  var map={};
  myHabits().forEach(function(hb){ map[hb.id]= !!(log && didHabit(log,hb.id)); });
  return map;
}

function bindAway(){
  var lb=document.getElementById('leaveBack');
  if(lb) lb.onclick=function(){ S.view='week'; render(); };
  var gl=document.getElementById('goLeaveFromMe');
  if(gl) gl.onclick=function(){ S.view='leave'; render(); };
  var mb=document.getElementById('ministryBack');
  if(mb) mb.onclick=function(){ S.view='week'; render(); };
  var db=document.getElementById('dashToBase'); if(db) db.onclick=function(){ gpTap(); S.view='base'; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-tobase]').forEach(function(b){ b.onclick=function(){ gpTap(); S.view='base'; render(); window.scrollTo(0,0); }; });
  var gm=document.getElementById('goMinistryFromMe');
  if(gm) gm.onclick=function(){ gpTap(); S.view='ministry'; S.mmTab='ministry'; render(); };
  document.querySelectorAll('[data-gohealth]').forEach(function(b){ b.onclick=function(){ gpTap(); S.view='health'; if(b.getAttribute('data-gohealth')==='open'){ S.healthWeek=thisWeek(); S.weekForm=thisWeek(); } render(); window.scrollTo(0,0); }; });
  var dth=document.getElementById('dashToHealth');
  if(dth) dth.onclick=function(){ gpTap(); S.view='health'; render(); };

  document.querySelectorAll('[data-mmtab]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.mmTab=b.getAttribute('data-mmtab'); S.mmTabTouched=true; S.schPage=null; S.schForm=null; if(b.closest('.mmTabs,.mmTools,.mmToolBack') && typeof mmTabKeep_==='function') mmTabKeep_(S.mmTab); render(); };
  });
  /* Our plan's three sections: a tap opens or folds one, in place */
  document.querySelectorAll('[data-mmplan]').forEach(function(b){
    b.onclick=function(){ gpTap(); var k=b.getAttribute('data-mmplan'), open=b.getAttribute('aria-expanded')==='true', y=window.scrollY;
      mmPlanSet_(k, !open);
      if(open){ if(S.mmTab===k || S.mmTab==='ministry') S.mmTab='mmplan'; } else S.mmTab=k;
      S.mmTabTouched=true; mmTabKeep_(S.mmTab); S.mmPlanDone=mmTabKey_()+'|'+(open ? '' : k);
      render(); window.scrollTo(0, y); };
  });
  /* The metric form is folded away until asked for — the page opens on the
     dashboard and the week's status, and this one button is how you get to
     the boxes. Unfolding opens every section at once: two taps to reach a
     number was the "confusing" part. */
  var kib=document.getElementById('kpiInputBtn');
  if(kib && !kib.hasAttribute('data-ovinput')) kib.onclick=function(){
    gpTap();
    S.kpiInputOpen=!S.kpiInputOpen;
    if(S.kpiInputOpen){ S.dbAcc.kpiDay=true; S.dbAcc.kpiWeek=true; S.dbAcc.kpiMonth=true; S.dbAcc.kpiQuarter=true; }
    render();
  };
  document.querySelectorAll('[data-kpigoto]').forEach(function(b){
    b.onclick=function(){
      var w=Number(b.getAttribute('data-kpigoto'));
      gpTap(); S.kpiWeek = (w===thisWeek()) ? null : w;
      S.kpiDraft={}; S.kpiWeekDraft={}; S.personalDraft={}; render();
    };
  });
  var mda=document.getElementById('mmDashAll');
  if(mda) mda.onclick=function(){ S.mmDashAll=!S.mmDashAll; render(); };
  document.querySelectorAll('[data-mmperiod]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.mmPeriod=b.getAttribute('data-mmperiod'); render(); };
  });

  // --- Outreach Teams: one record per team, not a weekly form ---
  var tp=document.getElementById('teamsPage');
  if(tp){
    var tCampus=tp.getAttribute('data-campus');
    if(!S.teamTrips[tCampus] && !S.teamLoading[tCampus] && !S.teamError[tCampus]){
      S.teamLoading[tCampus]=true;
      run('getTeamTrips',[S.auth.user,S.auth.pin,tCampus],function(d){
        S.teamLoading[tCampus]=false;
        if(d && d.ok) S.teamTrips[tCampus] = { trips:d.trips||[], canEdit:!!d.canEdit, outreach:d.outreach||{} };
        else S.teamError[tCampus] = (d && d.err) || t('The server answered without the teams.');
        render();
      }, function(e){ S.teamLoading[tCampus]=false; S.teamError[tCampus]=(e && e.message) || t('Connection problem — try again.'); render(); });
    }
    var tre=document.getElementById('teamRetry');
    if(tre) tre.onclick=function(){ S.teamError[tCampus]=''; render(); };
    var putTrips=function(d){ S.teamTrips[d.campus]={ trips:d.trips||[], canEdit:!!d.canEdit, outreach:d.outreach||{} }; };
    var toForm=function(){ var el=document.getElementById('teamFormCard'); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); };
    document.querySelectorAll('[data-teamperiod]').forEach(function(b){
      b.onclick=function(){ gpTap(); S.teamPeriod=b.getAttribute('data-teamperiod'); render(); };
    });
    document.querySelectorAll('[data-teamview]').forEach(function(b){
      b.onclick=function(){ gpTap(); S.teamView=b.getAttribute('data-teamview'); render(); };
    });
    var calShift=function(n){ var ym=S.teamCalYm||todayStr().slice(0,7), d=new Date(Number(ym.slice(0,4)), Number(ym.slice(5,7))-1+n, 1); S.teamCalYm=calIso_(d).slice(0,7); S.teamCalSel=null; render(); };
    var cpv=document.getElementById('calPrev'); if(cpv) cpv.onclick=function(){ gpTap(); calShift(-1); };
    var cnx=document.getElementById('calNext'); if(cnx) cnx.onclick=function(){ gpTap(); calShift(1); };
    var ctd=document.getElementById('calToday'); if(ctd) ctd.onclick=function(){ gpTap(); S.teamCalYm=null; S.teamCalSel=null; render(); };
    document.querySelectorAll('[data-calteam]').forEach(function(b){
      b.onclick=function(){ gpTap(); var id=b.getAttribute('data-calteam'); S.teamCalSel = S.teamCalSel===id ? null : id; render();
        var el=document.querySelector('[data-teamcard="'+id+'"]'); if(el) el.scrollIntoView({behavior:'smooth', block:'nearest'}); };
    });
    var tys=document.getElementById('teamYearSel');
    if(tys) tys.onchange=function(){ S.teamYear=Number(tys.value); render(); };
    var tms=document.getElementById('teamMonthSel');
    if(tms) tms.onchange=function(){ S.teamMonth=Number(tms.value); render(); };
    document.querySelectorAll('[data-teamq]').forEach(function(b){
      b.onclick=function(){ gpTap(); S.teamQ=Number(b.getAttribute('data-teamq')); render(); };
    });
    document.querySelectorAll('[data-teamym]').forEach(function(b){
      b.onclick=function(){ gpTap(); S.teamPeriod='month'; S.teamMonth=Number(b.getAttribute('data-teamym')); render(); };
    });
    document.querySelectorAll('[data-teamyq]').forEach(function(b){
      b.onclick=function(){ gpTap(); S.teamPeriod='quarter'; S.teamQ=Number(b.getAttribute('data-teamyq')); render(); };
    });
    var tab_=document.getElementById('teamAddBtn');
    if(tab_) tab_.onclick=function(){ gpTap(); S.teamForm=teamBlank_(tCampus); render(); toForm(); };
    document.querySelectorAll('[data-teamedit]').forEach(function(b){
      b.onclick=function(){
        var id=b.getAttribute('data-teamedit'), c=S.teamTrips[tCampus];
        var tr=c && c.trips.filter(function(x){ return x.id===id; })[0];
        if(!tr) return;
        S.teamForm=JSON.parse(JSON.stringify(tr));
        S.teamForm.metrics=S.teamForm.metrics||{}; S.teamForm.reached=S.teamForm.reached||{ male:'', female:'' };
        render(); toForm();
      };
    });
    document.querySelectorAll('[data-tf]').forEach(function(inp){
      var f=function(){ if(S.teamForm) S.teamForm[inp.getAttribute('data-tf')]=inp.value; };
      inp.oninput=f; inp.onchange=f;
    });
    document.querySelectorAll('[data-tfm]').forEach(function(inp){
      inp.oninput=function(){ if(S.teamForm) S.teamForm.metrics[inp.getAttribute('data-tfm')]=inp.value; };
    });
    document.querySelectorAll('[data-tfr]').forEach(function(inp){
      inp.oninput=function(){ if(S.teamForm) S.teamForm.reached[inp.getAttribute('data-tfr')]=inp.value; };
    });
    if(typeof bindKidsGroups_==='function') bindKidsGroups_();
    var tcb=document.getElementById('teamCancelBtn');
    if(tcb) tcb.onclick=function(){ S.teamForm=null; render(); };
    var tsb=document.getElementById('teamSaveBtn');
    if(tsb) tsb.onclick=function(){
      if(S.busy || !S.teamForm) return;
      var f=S.teamForm;
      if(!(f.name||'').trim()){ showMsg(t('Give the team a name first.')); return; }
      if(!f.from || !f.to){ showMsg(t('Enter the dates they arrived and left.')); return; }
      if(f.to<f.from){ showMsg(t('The leaving date is before the arrival date.')); return; }
      var num=function(v){ return (v==='' || v==null) ? null : Number(v); };
      var doc={ id:f.id||'', campus:tCampus, name:f.name.trim(), org:f.org, country:f.country, from:f.from, to:f.to,
        size:num(f.size), males:num(f.males), females:num(f.females), couples:num(f.couples), families:num(f.families),
        staff:f.staff, focus:f.focus, status:f.status, notes:f.notes, metrics:{}, reached:{ male:num(f.reached.male), female:num(f.reached.female) } };
      Object.keys(f.metrics).forEach(function(m){ var v=num(f.metrics[m]); if(v!==null) doc.metrics[m]=v; });
      S.busy=true; tsb.disabled=true; tsb.textContent=t('Saving…');
      run('saveTeamTrip',[S.auth.user,S.auth.pin,doc],function(d){
        S.busy=false;
        if(d && d.ok){ putTrips(d); S.teamForm=null; showMsg(t('Team saved')); }
        else showMsg(d && d.err==='not_authorized' ? t('Only Outreach Teams staff or leadership can do that.') : t('Could not save'));
        render();
      });
    };
    var tdb=document.getElementById('teamDeleteBtn');
    if(tdb) tdb.onclick=function(){
      if(S.busy || !S.teamForm || !S.teamForm.id) return;
      if(!gpAsk_(gpT('Delete “{team}”? Its numbers come out of the dashboards too.',{team:S.teamForm.name}))) return;
      S.busy=true;
      run('deleteTeamTrip',[S.auth.user,S.auth.pin,S.teamForm.id],function(d){
        S.busy=false;
        if(d && d.ok){ putTrips(d); S.teamForm=null; showMsg(t('Team deleted')); }
        else showMsg(t('Could not save'));
        render();
      });
    };
  }

  // --- my own four numbers: drafted in state like every other box here ---
  document.querySelectorAll('[data-personal]').forEach(function(inp){
    inp.oninput=function(){ S.personalDraft[inp.getAttribute('data-personal')]=inp.value; };
  });
  var spb=document.getElementById('savePersonalBtn');
  if(spb) spb.onclick=function(){
    if(S.busy) return;
    var wk=kpiViewWeek(), updates=[];
    document.querySelectorAll('[data-personal]').forEach(function(inp){
      updates.push({ metric:inp.getAttribute('data-personal'), value: inp.value==='' ? null : Number(inp.value) });
    });
    S.busy=true; spb.disabled=true; spb.textContent=t('Saving…');
    run('saveMyPersonalWeek',[S.auth.user,S.auth.pin,wk,updates],function(d){
      S.busy=false;
      if(d && d.ok){ S.personal=d; S.personalDraft={}; showMsg(gpT('Saved — week {wk} updated',{wk:wk})); }
      else showMsg(t('Could not save'));
      render();
    });
  };

  // --- renaming a metric this ministry added itself ---
  document.querySelectorAll('[data-metricrename]').forEach(function(b){
    b.onclick=function(){ S.metricRename=b.getAttribute('data-metricrename'); S.metricRenameText=S.metricRename; render(); };
  });
  document.querySelectorAll('[data-metricrenamecancel]').forEach(function(b){
    b.onclick=function(){ S.metricRename=null; S.metricRenameText=''; render(); };
  });
  var mri=document.getElementById('metricRenameInput');
  if(mri) mri.oninput=function(){ S.metricRenameText=mri.value; };
  document.querySelectorAll('[data-metricrenamesave]').forEach(function(b){
    b.onclick=function(){ metricRenameSave_(S.metricEditTarget, b.getAttribute('data-metricrenamesave')); };
  });

  document.querySelectorAll('[data-metricoff]').forEach(function(b){
    b.onclick=function(){ metricEditToggle_(S.metricEditTarget, b.getAttribute('data-metricoff'), true); };
  });
  document.querySelectorAll('[data-metricon]').forEach(function(b){
    b.onclick=function(){ metricEditToggle_(S.metricEditTarget, b.getAttribute('data-metricon'), false); };
  });
  document.querySelectorAll('[data-metriccadence]').forEach(function(sel){
    sel.onchange=function(){ metricCadenceSet_(S.metricEditTarget, sel.getAttribute('data-metriccadence'), sel.value); };
  });
  var mnn=document.getElementById('metricNewName');
  if(mnn) mnn.oninput=function(){ S.metricNewName=mnn.value; };
  var mnt=document.getElementById('metricNewType');
  if(mnt) mnt.onchange=function(){ S.metricNewType=mnt.value; };
  var man=document.getElementById('metricAddBtn');
  if(man) man.onclick=function(){ metricEditAdd_(S.metricEditTarget); };

  // Ministries an overseer logs for load lazily, one request each, the first
  // time this page is open — cached in S.oversee after that until logout.
  if(S.view==='ministry'){
    // The picked ministry, if it isn't your own, loads lazily the first time
    // it's picked — cached in S.oversee by ministry name until logout.
    var bDept=S.mmBrowseDept, bMin=S.mmBrowseMinistry;
    if(bDept && bMin && bDept!==BL_DEPT && !(bDept===S.me.dept && bMin===S.me.ministry) && !isTeamsMinistry_(bDept,bMin) && !isDtsMinistry_(bDept,bMin) && !(isSchoolMinistry_(bDept,bMin) && !schOptIn_(bDept,bMin)) &&
       !S.oversee[bMin] && !S.ovLoading[bMin] && !S.ovError[bMin]){
      S.ovLoading[bMin]=true; S.ovError[bMin]='';
      run('getMinistryFor',[S.auth.user,S.auth.pin,bDept,bMin],function(d){
        S.ovLoading[bMin]=false;
        if(d && d.ok) S.oversee[bMin]=d;
        else S.ovError[bMin] = d && d.err==='not_authorized' ? t('You can’t log for this ministry.') : (d && d.err) || t('The server answered without the numbers.');
        render();
      }, function(e){
        // a crash or a timeout is not "Loading…" for ever: say so, offer Retry
        S.ovLoading[bMin]=false; S.ovError[bMin]=(e && e.message) || t('Connection problem — try again.'); render();
      });
    }
    var ovr=document.getElementById('ovRetry');
    if(ovr) ovr.onclick=function(){ var m=ovr.getAttribute('data-ministry'); S.ovError[m]=''; S.ovLoading[m]=false; render(); };
    var mnb=document.getElementById('mmNameBtn'); if(mnb) mnb.onclick=function(){ gpTap(); S.mmAboutOpen=!S.mmAboutOpen; var ab=document.getElementById('mmAbout'); if(ab) ab.hidden=!S.mmAboutOpen; mnb.setAttribute('aria-expanded', S.mmAboutOpen ? 'true' : 'false'); };
    var msw=document.getElementById('mmSwitch'); if(msw) msw.onclick=function(){ gpTap(); S.mmPickOpen=true; S.mmPickQ=''; render(); var f=document.getElementById('mmPickFind'); if(f) f.focus(); };
    var mps=document.getElementById('mmPickScrim'); if(mps) mps.onclick=function(){ S.mmPickOpen=false; render(); };
    var mpf=document.getElementById('mmPickFind'); if(mpf) mpf.oninput=function(){ S.mmPickQ=mpf.value; var box=document.querySelector('.mmPickList'); if(!box) return;
      var tmp=document.createElement('div'); tmp.innerHTML=mmPickerHtml_(mmOptions_(), mmSelected_(mmOptions_())); var nb=tmp.querySelector('.mmPickList'); if(nb){ box.innerHTML=nb.innerHTML; bindMmPick(); } };
    var bindMmPick=function(){ document.querySelectorAll('[data-mmpick]').forEach(function(b){
      b.onclick=function(){ var v=b.getAttribute('data-mmpick'), i=v.lastIndexOf('|'); gpTap(); S.mmBrowseDept=v.slice(0,i); S.mmBrowseMinistry=v.slice(i+1); S.mmPickOpen=false; S.mmPickQ=''; S.mmTab='ministry'; S.mmTabTouched=false; render(); window.scrollTo(0,0); }; }); };
    bindMmPick();
    /* the slim row of your own ministries under the header (2–4 of them): one tap, no sheet */
    document.querySelectorAll('[data-mmgo]').forEach(function(b){
      b.onclick=function(){ var v=b.getAttribute('data-mmgo'), i=v.lastIndexOf('|'); gpTap(); S.mmBrowseDept=v.slice(0,i); S.mmBrowseMinistry=v.slice(i+1); S.mmPickOpen=false; S.mmPickQ=''; S.mmTab='ministry'; S.mmTabTouched=false; render(); window.scrollTo(0,0); }; });
    document.querySelectorAll('[data-mmpick-none]').forEach(function(b){
    });
    var mbd=document.getElementById('mmBrowseDeptSel');
    if(mbd) mbd.onchange=function(){ S.mmBrowseDept=mbd.value; S.mmBrowseMinistry=''; render(); };
    var mbm=document.getElementById('mmBrowseMinSel');
    if(mbm) mbm.onchange=function(){ S.mmBrowseMinistry=mbm.value; render(); };
    // another ministry's week strip and input button (your own use ids above)
    document.querySelectorAll('[data-ovgoto]').forEach(function(b){
      b.onclick=function(){
        var v=b.getAttribute('data-ovgoto'), i=v.lastIndexOf('|'), min=v.slice(0,i), w=Number(v.slice(i+1));
        gpTap(); S.ovWeek[min] = (w===thisWeek()) ? null : w; S.ovWeekDraft[min]={}; render();
      };
    });
    var ovi=document.querySelector('[data-ovinput]');
    if(ovi) ovi.onclick=function(){ var min=ovi.getAttribute('data-ovinput'); gpTap(); S.ovInputOpen[min]=!S.ovInputOpen[min]; render(); };
    var gtd=document.getElementById('goTeamsDb');
    if(gtd) gtd.onclick=function(){ gpTap(); if(document.querySelector('[data-mmtab="teamsdb"]')){ S.mmTab='teamsdb'; S.mmTabTouched=true; mmTabKeep_('teamsdb'); window.scrollTo(0,0); } else S.view='teamsdb'; render(); };
    var gse=document.getElementById('goSchedEdit');
    if(gse) gse.onclick=function(){ gpTap(); schedOpen_(gse.getAttribute('data-schedkind-edit'), true, 'ministry'); };
    var gho=document.getElementById('goHosp');
    if(gho) gho.onclick=function(){ gpTap(); S.view='hosp'; render(); };
    if(typeof bindHospNews_==='function') bindHospNews_();   // SR Hospitality's changes on My Ministry: Got it / Open
  }
  var tdbk=document.getElementById('teamsDbBack');
  if(tdbk) tdbk.onclick=function(){ S.view='ministry'; render(); };
  document.querySelectorAll('#main [data-gohr]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.view='hr'; S.hrSub='home'; render(); };
  });
  bindHr();
  if(S.view==='library') bindLibrary_();
  document.querySelectorAll('[data-prlib]').forEach(function(b){ b.onclick=function(){ gpTap(); var v=b.getAttribute('data-prlib').split('|');
    S.view='library'; S.libBook=v[0]; S.libStep=null; S.libDone=null; if(S.ln){ S.ln.open=v[1]||''; delete S.ln.cache[v[0]]; } libLoad_(); render(); window.scrollTo(0,0); }; });
  if(S.view==='ministry'){ bindLw_(); bindCafe_(); bindLeadTools_(); bindFinance_(); bindDts_(); bindSchool_(); }
  else _dtsHere=false;   // left GPDTS's page: coming back asks for the board again (16-dts.js)
  /* Kitchen, Hospitality and YDC Finance keep their answer for the visit; an advance the Finances office added or settled
     in the finance tool (another page) only showed after the app was opened again (Dec 2026). Leaving the ministry drops
     the kept answer, so coming back asks again (the week or month picked stays). */
  var finKey=S.view==='ministry' ? (S.mmBrowseDept||'')+'|'+(S.mmBrowseMinistry||'') : '';
  if(finKey!==_finSeenKey){
    var dropped=false;
    [S.kf, S.hf, S.yf].forEach(function(o){ if(o && o.data && !o.loading && !o.busy){ o.data=null; o.err=''; dropped=true; } });
    if(dropped && _finSeenKey) setTimeout(render,0);
    _finSeenKey=finKey;
  }
  if(typeof bindPrh_==='function') bindPrh_();   // Intercession's Dashboard: the clock while praying (84-prayhub.js)
  bindIcp_();   // Intercession: its My Ministry tabs, the page for everyone, the fast (25-intercession.js)
  bindWorship_();   // the Worship rota: My Ministry's tabs, ☰ → Worship rota, My Home's line (26-worship.js)
  bindWorshipHub_();   // places Worship Hub over its slot on My Ministry → GP Music, or hides it elsewhere (teams/35-worshiphub.js)
  if(S.view==='required') bindReqSign_();
  if(S.guest) bindGuest_();
  if(S.view==='mycontract') bindMyContract_();
  bindReqRows_();
  ['libHomeTile','personBooks','profBooks'].forEach(function(id){ var b=document.getElementById(id); if(b) b.onclick=function(){ gpTap(); libOpen_(); if(id!=='personBooks'){ S.libTab='mine'; render(); } }; });   // my own count opens My reading
  var pmc=document.getElementById('profMyContract'); if(pmc) pmc.onclick=function(){ gpTap(); openMyContract_(); };
  bindInstallCard_();
  if(typeof bindClaudeCard_==='function') bindClaudeCard_();   // Connect Claude (08-team-profile.js)
  if(S.view==='admin' && (S.adminSub==='groups' || S.adminSub==='leaving')) bindAdminGroups_();
  if(S.view==='admin' && (!S.adminSub || S.adminSub==='home')) bindAdminCampusMe_();   // 📍 Your campus (05-admin-hr.js)
  if(S.view==='admin' && S.adminSub==='add') bindAdminAdd_();   // ➕ Add people (05-admin-hr.js)
  if(S.view==='admin' && S.adminSub==='board') bindAdminBoard_();
  if(S.view==='admin' && S.adminSub==='reminders') bindAdminReminders_();
  if(S.view==='profile') bindReminders_();
  bindOrg_();
  bindKmReview_();
  bindBoardReport_();
  bindReport_();   // the quarterly report, ministry by ministry (29-report.js)
  if(typeof bindSoc_==='function') bindSoc_();   // GP Media's Our socials (31-today.js)
  var mct=document.getElementById('mmCoreToggle'); if(mct) mct.onclick=function(){ var k=mct.getAttribute('data-mmcore'); S.mmAllNums=S.mmAllNums||{}; S.mmAllNums[k]=!S.mmAllNums[k]; S.kpiAutoKey=''; render(); };   // phase one: the core numbers, or all of them for this visit (leaders)
  if(typeof mmPlanAfter_==='function') mmPlanAfter_();   // Our plan: a section asked for from elsewhere is scrolled to, once
  bindKf_();   // Culinary's Kitchen Finance (32-kitchen.js)
  if(typeof bindHf_==='function') bindHf_();
  if(typeof bindAo_==='function') bindAo_();   // the Admin office (67-govreport.js)
  if(typeof bindYf_==='function') bindYf_();   // YDC's finances (53-ydcfin.js)   // Hospitality's finances (52-hospfin.js)
  bindSrq_();   // SR Ministries' quarter book (38-srmin.js)
  bindMbook_(); if(typeof bindProjects_==='function') bindProjects_();
  if(typeof bindOps_==='function') bindOps_();   // Kitchen, Hospitality, Technical (65-ops.js)   // Train's and the Cafe's numbers month by month (41-mbook.js)
  bindCafeEv_();   // the Cafe's events: I'll join / not this time, and the cafe's planner (50-cafeev.js)
  bindOutreach_(); bindOrTeamCards_();
  if(typeof bindTh_==='function') bindTh_();   // Outreach Teams' Dashboard (82-teamhub.js)
  if(typeof bindEvHub_==='function') bindEvHub_();   // Evangelism's week (49-evhub.js)   // Outreach Teams' schedules and the ministries directory (36-outreach.js)
  bindToday_();   // My Ministry → Today: tap counters, streak, win of the day, the Friday wrap (31-today.js)
  bindF30_();
  bindSupport_();
  bindMyFinance_();
  if(typeof bindLocalOut_==='function') bindLocalOut_();
  if(typeof bindStuMin_==='function') bindStuMin_();   // My Ministry → Our students (62-students.js)   // local outreach (44-localout.js)
  if(typeof bindCnInvite_==='function') bindCnInvite_();   // Community Night invites (46-cninvite.js)
  if(typeof bindCnh_==='function') bindCnh_();   // Community Night's own page (79-cnight.js)
  bindRota_();   // Community Night and Friday staff development (40-rota.js)   // My finances (34-myfinance.js)
  bindPrayer_();
  bindBible_(); document.querySelectorAll('[data-gobible]').forEach(function(b){ b.onclick=function(){ bibOpen_(); }; });   // reading plans (37-bible.js)
  bindVotd_();   // the verse of the day: My Home's strip and the Bible widget (37-bible.js)
  bindP360_();
  if(typeof bindShunt_==='function') bindShunt_();   // the staff scavenger hunt (43-teamapp.js)
  bindPip_();
  if(typeof bindCall_==='function') bindCall_();   // call the coach (48-call.js)
  if(typeof bindCoach_==='function') bindCoach_();   // the coach (45-coach.js)
  bindJobs_(); if(typeof bindLifeGame_==='function') bindLifeGame_(); if(typeof bindUofn_==='function') bindUofn_(); if(typeof bindHome_==='function') bindHome_(); if(S.view!=='week' && document.querySelector('#leadBase #msCard') && typeof bindMyScore_==='function') bindMyScore_(); if(typeof bindTaskWins_==='function') bindTaskWins_(); if(typeof bindVision_==='function') bindVision_(); if(typeof bindBeta_==='function') bindBeta_(); if(typeof gpViewBar_==='function') gpViewBar_(); if(typeof bindLeadMentors_==='function') bindLeadMentors_(); if(typeof bindHomeWidgets_==='function') bindHomeWidgets_(); if(typeof bindAdminFeat_==='function') bindAdminFeat_();   // the life game (54-lifegame.js)   // jobs and the year's plan (39-jobs.js)   // performance improvement plans: Mentorship's cards and a plan's page (33-pip.js)
  bindTests_();
  bindLibPlus_();
  bindHosp();
  if(S.view==='ministry' || S.view==='bdroom'){ bindLead_(); bindMeeting_(); }   // the board, and the weekly leadership meeting on it (27-meeting.js) — and the same tools in the Advisory Board's room
  bindBoardroom_();   // the Advisory Board: its invite page, the big picture, the campuses, finances, its room (30-boardroom.js)
  if(typeof dutyHtml==='function') bindSched_();

  if(!S.leaveDraft) S.leaveDraft={from:'',to:'',type:'',reason:'',coverage:'',ack:false};
  ['lv_from','lv_to'].forEach(function(id){
    var el=document.getElementById(id);
    if(el) el.onchange=function(){ S.leaveDraft[id==='lv_from'?'from':'to']=el.value; render(); };
  });
  var lr=document.getElementById('lv_reason');
  if(lr) lr.oninput=function(){ S.leaveDraft.reason=lr.value; };
  var lc=document.getElementById('lv_coverage');
  if(lc) lc.oninput=function(){ S.leaveDraft.coverage=lc.value; };
  document.querySelectorAll('[data-leavetype]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.leaveDraft.type=b.getAttribute('data-leavetype'); render(); };
  });
  var la=document.getElementById('lv_ack');
  if(la) la.onclick=function(){ S.leaveDraft.ack=!S.leaveDraft.ack; render(); };

  var sl=document.getElementById('saveLeave');
  if(sl) sl.onclick=function(){
    if(S.busy) return;
    var f=S.leaveDraft||{};
    if(!f.from || !f.to){ showMsg(t('Pick both dates')); return; }
    if(f.to<f.from){ showMsg(t('The last day can’t be before the first')); return; }
    if(!f.type){ showMsg(t('Pick a leave type')); return; }
    if(!f.ack){ showMsg(t('Please confirm you understand the allowance.')); return; }
    S.busy=true; sl.disabled=true; sl.textContent='…';
    run('saveTrip',[S.auth.user,S.auth.pin,{from:f.from,to:f.to,type:f.type,reason:f.reason,coverage:f.coverage}],function(d){
      S.busy=false;
      if(d && d.ok){
        S.trips=d; S.leaveDraft={from:'',to:'',type:'',reason:'',coverage:'',ack:false};
        showMsg(d.hasMentor ? t('Sent to your mentor') : t('Saved'));
      } else showMsg(t('Could not save'));
      render();
    });
  };

  // mentor decisions on someone's leave request
  [['trok',true],['trno',false]].forEach(function(pair){
    document.querySelectorAll('[data-'+pair[0]+']').forEach(function(b){
      b.onclick=function(){
        if(S.busy) return;
        S.busy=true; b.disabled=true;
        run('respondToTrip',[S.auth.user,S.auth.pin,b.getAttribute('data-'+pair[0]),pair[1]],function(d){
          S.busy=false;
          if(d && d.ok) S.tripRequests=d.requests||[];
          render();
        });
      };
    });
  });
}

function bindHome(){
  var gp=document.getElementById('goProfile');
  if(gp) gp.onclick=function(){ S.view='profile'; render(); };
  var jg=document.getElementById('jumpGoals');
  if(jg) jg.onclick=function(){ S.view='week'; render(); };

  /* Quick-jump bar: scroll to a section already on this tab, or navigate
     straight to the screen for the one that lives elsewhere (Account). */
  document.querySelectorAll('[data-jump]').forEach(function(b){
    b.onclick=function(){
      var el=document.getElementById(b.getAttribute('data-jump'));
      if(el) el.scrollIntoView({ behavior:'smooth', block:'start' });
    };
  });

  /* Personal dashboard customize panel, hidden behind the gear icon. The
     color wheel saves on change (one control, no separate Save button);
     the background photo goes through the same resize-then-upload path
     as the profile photo. */
  var dcb=document.getElementById('dashCustomizeBtn');
  if(dcb) dcb.onclick=function(){ gpTap(); S.dbCustomize=!S.dbCustomize; render();
    var pn=document.getElementById('dashCustom'); if(pn && pn.scrollIntoView) pn.scrollIntoView({ block:'nearest', behavior:'smooth' }); };
  var dcd=document.getElementById('dashCustomDone'); if(dcd) dcd.onclick=function(){ gpTap(); S.dbCustomize=false; render(); };
  var dci=document.getElementById('dashColorInput');
  if(dci) dci.onchange=function(){
    var c=dci.value;
    S.profile=S.profile||{}; S.profile.dashboardColor=c; render();
    run('updateProfile',[S.auth.user,S.auth.pin,{dashboardColor:c}],function(d){
      if(d.ok){ S.me=d.staff; S.profile=d.profile; render(); }
    });
  };
  var dcr=document.getElementById('dashColorReset');
  if(dcr) dcr.onclick=function(){
    S.profile=S.profile||{}; S.profile.dashboardColor=''; render();
    run('updateProfile',[S.auth.user,S.auth.pin,{dashboardColor:''}],function(d){
      if(d.ok){ S.me=d.staff; S.profile=d.profile; render(); }
    });
  };
  var dbb=document.getElementById('dashBgBtn'), dbi=document.getElementById('dashBgInput');
  if(dbb&&dbi){ dbb.onclick=function(){ dbi.click(); }; dbi.onchange=function(){ if(dbi.files&&dbi.files[0]) handleDashboardBg(dbi.files[0]); }; }
  var dbc=document.getElementById('dashBgClearBtn');
  if(dbc) dbc.onclick=function(){
    run('clearDashboardBg',[S.auth.user,S.auth.pin],function(d){
      if(d.ok){ S.profile=S.profile||{}; S.profile.dashboardBg=''; render(); }
    });
  };

  /* Mentorship card's "open" arrow — same fetch the mentor screen's own
     mentee list uses, but from My Home this also has to switch to that
     screen to land on the detail view. */
  document.querySelectorAll('[data-openmentee]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-openmentee');
      run('getMenteeLogs',[S.auth.user,S.auth.pin,id],function(d){
        if(d.ok){
          S.view='mentor'; S.mentee=d.mentee; S.menteeWeek=null; S.menteeLogs=d.logs; S.menteeGoals=d.goals||[];
          S.menteeProfile=d.profile; S.menteeCheckins=d.checkins||[]; S.menteeSupport=d.support||null; S.menteeLib=d.library||null;
          S.menteeHabits=d.habits||[]; S.menteeMinistry=d.ministry||null; S.menteeTrips=d.trips||null; S.menteeSmart=d.smartGoals||[];
          render();
        }
        else showMsg('Not available');
      });
    };
  });

  // --- daily habits ---
  /* No S.busy gate here on purpose: toggleHabit() updates the local log and
     re-renders before its network call goes out, so tapping a second habit
     while the first save is still in flight feels just as instant instead of
     being silently swallowed until the first request returns. S.busy is for
     one-shot "Save" buttons elsewhere that must not double-submit — this
     tap-to-toggle grid isn't that, and flushHabits() handles the overlap. */
  document.querySelectorAll('[data-habit]').forEach(function(b){
    b.onclick=function(){
      gpTap();   // one definition, and it respects prefers-reduced-motion
      var id=b.getAttribute('data-habit');
      if(!b.classList.contains('on')) gpConfetti(b);   // ticking it, not unticking
      toggleHabit(id);
    };
  });
  document.querySelectorAll('[data-habitpast]').forEach(function(b){
    b.onclick=function(){
      gpTap();
      if(!b.classList.contains('on')) gpConfetti(b);
      togglePastHabit(S.habitPast, b.getAttribute('data-habitpast'));
    };
  });
  var hpo=document.getElementById('habitPastOpen');
  if(hpo) hpo.onclick=function(){ gpTap(); var d=new Date(); d.setDate(d.getDate()-1); S.habitPast=fmtD(d); render(); };
  ['habSheetX', 'habSheetScrim', 'habSheetDone'].forEach(function(id){ var el=document.getElementById(id); if(el) el.onclick=function(){ gpTap(); habitSheetClose_(); }; });
  var hpc=document.getElementById('habitPastClose');
  if(hpc) hpc.onclick=function(){ S.habitPast=null; render(); };
  document.querySelectorAll('[data-habitday]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.habitPast=b.getAttribute('data-habitday'); render(); };
  });
  var eh=document.getElementById('editHabits');
  if(eh) eh.onclick=function(){ S.habitEdit=true; S.habitNew=null; render(); };
  var hsr=document.getElementById('habitShowRest');
  if(hsr) hsr.onclick=function(){ S.habitShowRest=!S.habitShowRest; render(); };
  var hlm=document.getElementById('habitLoadMore');
  if(hlm) hlm.onclick=function(){ S.habitMore=!S.habitMore; render(); };
  var sh=document.getElementById('saveHabits');
  if(sh) sh.onclick=function(){ S.habitEdit=false; S.habitNew=null; S.habitSnap=null; pushHabits(); };
  document.querySelectorAll('[data-hpick]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-hpick');
      var list=myHabits().slice();
      var at=-1;
      list.forEach(function(hb,i){ if(hb.id===id) at=i; });
      if(at>-1){ if(list.length<=1){ showMsg(t('Keep at least one habit')); return; } list.splice(at,1); }
      else {
        if(list.length>=MAX_HABITS){ showMsg(t('That’s the max — drop one first')); return; }
        list.push({id:id, mentorVisible:true});
      }
      S.habits=list; render();
    };
  });
  /* when a habit is due: a preset, or the days picked one by one */
  document.querySelectorAll('[data-hpdays]').forEach(function(b){
    b.onclick=function(){
      var parts=b.getAttribute('data-hpdays').split('|');
      var list=myHabits().map(function(hb){
        if(hb.id!==parts[0]) return hb;
        var o=Object.assign({}, hb);
        if(parts[1]==='perweek'){ delete o.days; o.perWeek=o.perWeek||3; return o; }
        delete o.perWeek;
        if(parts[1]==='daily') delete o.days;
        else if(parts[1]==='weekdays') o.days=[1,2,3,4,5];
        else o.days=(o.days && o.days.length && o.days.join()!=='1,2,3,4,5') ? o.days : [1,3,5];
        return o;
      });
      S.habits=list; render();
    };
  });
  document.querySelectorAll('[data-hpweek]').forEach(function(b){
    b.onclick=function(){
      var parts=b.getAttribute('data-hpweek').split('|'), step=Number(parts[1]);
      var list=myHabits().map(function(hb){
        if(hb.id!==parts[0]) return hb;
        var o=Object.assign({}, hb); o.perWeek=Math.max(1, Math.min(6, (o.perWeek||3)+step)); return o;
      });
      S.habits=list; render();
    };
  });
  document.querySelectorAll('[data-hpday]').forEach(function(b){
    b.onclick=function(){
      var parts=b.getAttribute('data-hpday').split('|'), d=Number(parts[1]);
      var list=myHabits().map(function(hb){
        if(hb.id!==parts[0]) return hb;
        var o=Object.assign({}, hb), days=(o.days||[]).slice();
        if(days.indexOf(d)>-1){ if(days.length<=1){ showMsg(t('Keep at least one day')); return hb; } days.splice(days.indexOf(d),1); }
        else days.push(d);
        days.sort(function(a,b){ return a-b; });
        o.days=days;
        return o;
      });
      S.habits=list; render();
    };
  });
  var hni=document.getElementById('habitNewIcon'), hnl=document.getElementById('habitNewLabel');
  if(hni) hni.oninput=function(){ S.habitNew=S.habitNew||{icon:'',label:''}; S.habitNew.icon=hni.value; };
  if(hnl){
    hnl.oninput=function(){ S.habitNew=S.habitNew||{icon:'',label:''}; S.habitNew.label=hnl.value; };
    hnl.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var a=document.getElementById('habitNewAdd'); if(a) a.click(); } };
  }
  var hna=document.getElementById('habitNewAdd');
  if(hna) hna.onclick=function(){
    var label=(hnl?hnl.value:'').trim(), icon=(hni?hni.value:'').trim();
    if(!label){ showMsg(t('Give the habit a name first.')); if(hnl) hnl.focus(); return; }
    var list=myHabits().slice();
    if(list.length>=MAX_HABITS){ showMsg(t('That’s the max — drop one first')); return; }
    var id='c_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    list.push({ id:id, mentorVisible:true, label:label.slice(0,40), icon:(icon||'⭐').slice(0,8) });
    S.habits=list; S.habitNew=null; render();
  };
  // --- goals ---
  document.querySelectorAll('[data-goalswk]').forEach(function(b){
    b.onclick=function(){ gpTap(); var w=b.getAttribute('data-goalswk'); S.goalsWeek = w==='last' ? thisWeek()-1 : w==='next' ? thisWeek()+1 : null; S.goalEditIdx=null; render(); };
  });
  var gjc=document.getElementById('goalsJumpCurrent');
  if(gjc) gjc.onclick=function(){ gpTap(); S.goalsWeek=null; S.goalEditIdx=null; render(); };
  document.querySelectorAll('[data-theme-set]').forEach(function(b){
    b.onclick=function(){ gpTap(); applyTheme(b.getAttribute('data-theme-set')); render(); };
  });
  var pau=document.getElementById('p_adminunlock');
  if(pau) pau.onclick=function(){
    var code=(document.getElementById('p_admincode')||{}).value||'';
    if(!code){ showMsg('Enter the admin code'); return; }
    pau.disabled=true; pau.textContent='…';
    run('grantAdmin',[code, S.me.username, true],function(d){
      pau.disabled=false; pau.textContent=t('Unlock');
      if(d && d.ok){ S.me.isAdmin=true; showMsg('Admin access unlocked'); render(); }
      else showMsg('Wrong admin code');
    });
  };

  var agb=document.getElementById('addGoalBtn');
  if(agb) agb.onclick=function(){
    if(S.busy) return;
    var inp=document.getElementById('newGoalText');
    var text=(inp&&inp.value||'').trim();
    if(!text) return;
    var wk=goalsViewWeek();
    var rec=goalsForWeek(wk);
    var written=(rec&&rec.items)?rec.items.filter(function(i){return i.text;}).slice():[];
    if(written.length>=3) return;
    written.push({text:text, pct:0, metricKey:''});
    S.busy=true; agb.disabled=true;
    gpSaveGoals_(wk, written, function(){ S.busy=false; render(); });
  };
  document.querySelectorAll('[data-goalcomplete]').forEach(function(b){
    b.onclick=function(){
      if(S.busy) return;
      gpTap();
      var wk=goalsViewWeek();
      var rec=goalsForWeek(wk);
      if(!rec) return;
      var i=Number(b.getAttribute('data-goalcomplete'));
      var written=rec.items.filter(function(x){ return x.text; });
      if(!written[i]) return;
      written[i].pct=100;
      S.busy=true;
      gpSaveGoals_(wk, written, function(){ S.busy=false; render(); });
    };
  });
  document.querySelectorAll('[data-goalremove]').forEach(function(b){
    b.onclick=function(){
      if(S.busy) return;
      gpTap();
      var wk=goalsViewWeek();
      var rec=goalsForWeek(wk);
      if(!rec) return;
      var i=Number(b.getAttribute('data-goalremove'));
      var written=rec.items.filter(function(x){ return x.text; });
      if(!written[i]) return;
      written.splice(i,1);
      S.busy=true;
      gpSaveGoals_(wk, written, function(){ S.busy=false; render(); });
    };
  });
  /* Wording used to be fixed the moment it was typed — the only way to
     change it was delete-and-retype, which lost the progress and KPI link
     along with it. This edits the text in place, everything else on the
     goal untouched. */
  document.querySelectorAll('[data-goaledit]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.goalEditIdx=Number(b.getAttribute('data-goaledit')); render(); };
  });
  document.querySelectorAll('[data-goaleditcancel]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.goalEditIdx=null; render(); };
  });
  document.querySelectorAll('[data-goaleditsave]').forEach(function(b){
    b.onclick=function(){
      if(S.busy) return;
      var i=Number(b.getAttribute('data-goaleditsave'));
      var inp=document.getElementById('editGoalText');
      var text=(inp&&inp.value||'').trim();
      if(!text) return;
      var wk=goalsViewWeek();
      var rec=goalsForWeek(wk);
      if(!rec) return;
      var written=rec.items.filter(function(x){ return x.text; });
      if(!written[i]) return;
      written[i].text=text;
      S.busy=true;
      gpSaveGoals_(wk, written, function(){ S.busy=false; S.goalEditIdx=null; render(); });
    };
  });
  /* Dragging repaints the track and the label straight away — waiting on a
     round trip to see your own thumb move feels broken. The save fires once
     on release, and only render() after it lands, so a re-render never yanks
     the slider out from under a thumb that is still down. */
  document.querySelectorAll('[data-goalpct]').forEach(function(sl){
    var row=sl.closest('.wgRow');
    var ring=row&&row.querySelector('.gRing');
    var pctLabel=row&&row.querySelector('.wgPct');
    function paint(){
      var v=Number(sl.value)||0;
      sl.setAttribute('style', ringVars(v));
      if(ring){ ring.setAttribute('style', ringVars(v)); var sp=ring.querySelector('span'); if(sp) sp.textContent=v; }
      if(pctLabel){ pctLabel.style.color=pctColor(v); pctLabel.textContent=v+'% · '+pctWord(v); }
      if(row) row.classList.toggle('done', v>=100);
    }
    /* Same as the health sliders, and here it reached the server: scrolling the
       page with a finger that landed on this slider moved the percentage and
       saved it on release. */
    var guard = gpSlideGuard(sl, null, function(){ paint(); });
    sl.oninput=function(){ if(guard.scrolling()) return; paint(); gpTap(4); };
    sl.onchange=function(){
      if(guard.scrolling()) return;
      paint();
      var wk=goalsViewWeek();
      var rec=goalsForWeek(wk);
      if(!rec) return;
      var i=Number(sl.getAttribute('data-goalpct'));
      var written=rec.items.filter(function(x){ return x.text; });
      if(!written[i]) return;
      written[i].pct=Number(sl.value)||0;
      gpSaveGoals_(wk, written, function(){ render(); });
    };
  });
  document.querySelectorAll('[data-goallink]').forEach(function(sel){
    sel.onchange=function(){
      var wk=goalsViewWeek();
      var rec=goalsForWeek(wk);
      if(!rec) return;
      var i=Number(sel.getAttribute('data-goallink'));
      var written=rec.items.filter(function(x){ return x.text; });
      if(!written[i]) return;
      written[i].metricKey=sel.value;
      gpSaveGoals_(wk, written, function(){ render(); });
    };
  });

  // --- ministry KPIs ---
  document.querySelectorAll('[data-kpi]').forEach(function(inp){
    inp.oninput=function(){ S.kpiDraft[inp.getAttribute('data-kpi')]=inp.value; };
  });
  /* Held in state for the same reason as the daily boxes: a render triggered by
     anything else would otherwise throw away a number someone had just typed. */
  document.querySelectorAll('[data-kpiweek]').forEach(function(inp){
    inp.oninput=function(){ S.kpiWeekDraft[inp.getAttribute('data-kpiweek')]=inp.value; };
  });
  // "+5" on top of 286 reads as 291 before it is saved (shared with the dashboard).
  // Whole document, not just kpiDayCard — an oversight card's day inputs use
  // the same data-mode="sum" data-run pattern and need the same "+5 on top of
  // 286 reads as 291" running total before it saves.
  gpBindRunningTotals();
  // --- which KPIs show on the daily card ---
  var ksa=document.getElementById('kpiShowAll');
  if(ksa) ksa.onclick=function(){ S.kpiAll=true; render(); };
  var ksl=document.getElementById('kpiShowLess');
  if(ksl) ksl.onclick=function(){ S.kpiAll=false; render(); };
  var pk=document.getElementById('pickKpis');
  if(pk) pk.onclick=function(){ S.kpiPick=true; render(); };
  document.querySelectorAll('[data-kpipin]').forEach(function(b){
    b.onclick=function(){
      var m=b.getAttribute('data-kpipin');
      var pins=((S.ministry&&S.ministry.pins)||[]).slice();
      var at=pins.indexOf(m);
      if(at>-1) pins.splice(at,1);
      else {
        if(pins.length>=8){ showMsg('Eight is the max — unstar one first'); return; }
        pins.push(m);
      }
      S.ministry=Object.assign({}, S.ministry, {pins:pins});
      render();
    };
  });
  // --- ministry KPI week nav --- switching weeks drops any unsaved draft, so
  // a number typed for one week can't be mistakenly submitted under another.
  var kpw=document.getElementById('kpiPrevWeek');
  if(kpw) kpw.onclick=function(){ if(kpiViewWeek()<=1) return; gpTap(); S.kpiWeek=kpiViewWeek()-1; S.kpiDraft={}; S.kpiWeekDraft={}; S.personalDraft={}; render(); };
  var knw=document.getElementById('kpiNextWeek');
  if(knw) knw.onclick=function(){ if(kpiViewWeek()>=52) return; gpTap(); S.kpiWeek=kpiViewWeek()+1; S.kpiDraft={}; S.kpiWeekDraft={}; S.personalDraft={}; render(); };
  var kjc=document.getElementById('kpiJumpCurrent');
  if(kjc) kjc.onclick=function(){ gpTap(); S.kpiWeek=null; S.kpiDraft={}; S.kpiWeekDraft={}; S.personalDraft={}; render(); };
  var skp=document.getElementById('saveKpiPins');
  if(skp) skp.onclick=function(){
    if(S.busy) return;
    S.busy=true; skp.disabled=true; skp.textContent='…';
    run('saveMyKpiPins',[S.auth.user,S.auth.pin,(S.ministry&&S.ministry.pins)||[]],function(d){
      S.busy=false;
      if(d.ok){ S.ministry=d; S.kpiPick=false; S.kpiAll=false; showMsg('Saved'); }
      else showMsg('Could not save');
      render();
    });
  };

  var skb=document.getElementById('saveKpiBtn');
  if(skb) skb.onclick=function(){
    if(S.busy) return;
    var updates=[];
    document.querySelectorAll('[data-kpi]').forEach(function(inp){
      updates.push({
        metric:inp.getAttribute('data-kpi'),
        mode:inp.getAttribute('data-kpimode')||'sum',
        value: inp.value==='' ? null : Number(inp.value)
      });
    });
    var bad=kpiProblem_(updates, S.me.ministry); if(bad){ showMsg(bad); return; }
    S.busy=true; skb.disabled=true; skb.textContent='…';
    // Saves the DAY; the server rolls the week up from the days it holds.
    // Not the current week → the entry lands on that week's own last day.
    run('saveMyKpiDay',[S.auth.user,S.auth.pin,kpiEntryDate_(kpiViewWeek()),updates],function(d){
      S.busy=false;
      if(d.ok){ S.ministry=d; S.kpiDraft={}; numbersMarkLogged_(S.me.dept, S.me.ministry, kpiViewWeek()); showMsg('Saved — week total updated'); }
      else showMsg('Could not save');
      render();
    });
  };

  /* Levels and scores are the week's own figure, so they are written straight to
     the week — including the ones sitting there carried forward, which is how a
     headcount that did not change still ends up recorded for this week. */
  var skw=document.getElementById('saveKpiWeekBtn');
  if(skw) skw.onclick=function(){
    if(S.busy) return;
    var wk=kpiViewWeek(), updates=[];
    document.querySelectorAll('[data-kpiweek]').forEach(function(inp){
      updates.push({ metric:inp.getAttribute('data-kpiweek'),
        value: inp.value==='' ? null : Number(inp.value) });
    });
    var bad=kpiProblem_(updates, S.me.ministry); if(bad){ showMsg(bad); return; }
    S.busy=true; skw.disabled=true; skw.textContent=t('Saving…');
    gpSaveMinistry_({ fn:'saveMyMinistry', args:[S.auth.user,S.auth.pin,wk,updates], dept:S.me.dept, min:S.me.ministry, wk:wk, updates:updates,
      done:function(d, queued){
      S.busy=false;
      if(queued){ S.kpiWeekDraft={}; render(); return; }
      if(d && d.ok){ S.ministry=d; S.kpiWeekDraft={}; numbersMarkLogged_(S.me.dept, S.me.ministry, wk); showMsg(d.rejected&&d.rejected.length ? kpiProblem_(d.rejected.map(function(m){ return {metric:m, value:-1e9}; }), S.me.ministry) : 'Saved — week '+wk+' updated'); }
      else showMsg('Could not save');
      render();
    }});
  };

  /* Monthly/quarterly-cadence figures — one number for the period, written
     to that period's own anchor week (monthAnchorWeek_/quarterAnchorWeek_)
     rather than kpiViewWeek(), which the week-nav arrows above can move —
     these sections have no week-nav of their own on purpose (current period
     only, for now). */
  document.querySelectorAll('[data-kpimonth]').forEach(function(inp){
    inp.oninput=function(){ S.kpiMonthDraft[inp.getAttribute('data-kpimonth')]=inp.value; };
  });
  var skm=document.getElementById('saveKpiMonthBtn');
  if(skm) skm.onclick=function(){
    if(S.busy) return;
    var wk=monthAnchorWeek_(), updates=[];
    document.querySelectorAll('[data-kpimonth]').forEach(function(inp){
      updates.push({ metric:inp.getAttribute('data-kpimonth'),
        value: inp.value==='' ? null : Number(inp.value) });
    });
    var bad=kpiProblem_(updates, S.me.ministry); if(bad){ showMsg(bad); return; }
    S.busy=true; skm.disabled=true; skm.textContent=t('Saving…');
    gpSaveMinistry_({ fn:'saveMyMinistry', args:[S.auth.user,S.auth.pin,wk,updates], dept:S.me.dept, min:S.me.ministry, wk:wk, updates:updates,
      done:function(d, queued){
      S.busy=false;
      if(queued){ S.kpiMonthDraft={}; render(); return; }
      if(d && d.ok){ S.ministry=d; S.kpiMonthDraft={}; showMsg(t('Saved')); }
      else showMsg(t('Could not save'));
      render();
    }});
  };
  document.querySelectorAll('[data-kpiquarter]').forEach(function(inp){
    inp.oninput=function(){ S.kpiQuarterDraft[inp.getAttribute('data-kpiquarter')]=inp.value; };
  });
  var skq=document.getElementById('saveKpiQuarterBtn');
  if(skq) skq.onclick=function(){
    if(S.busy) return;
    var wk=quarterAnchorWeek_(), updates=[];
    document.querySelectorAll('[data-kpiquarter]').forEach(function(inp){
      updates.push({ metric:inp.getAttribute('data-kpiquarter'),
        value: inp.value==='' ? null : Number(inp.value) });
    });
    var bad=kpiProblem_(updates, S.me.ministry); if(bad){ showMsg(bad); return; }
    S.busy=true; skq.disabled=true; skq.textContent=t('Saving…');
    gpSaveMinistry_({ fn:'saveMyMinistry', args:[S.auth.user,S.auth.pin,wk,updates], dept:S.me.dept, min:S.me.ministry, wk:wk, updates:updates,
      done:function(d, queued){
      S.busy=false;
      if(queued){ S.kpiQuarterDraft={}; render(); return; }
      if(d && d.ok){ S.ministry=d; S.kpiQuarterDraft={}; showMsg(t('Saved')); }
      else showMsg(t('Could not save'));
      render();
    }});
  };

  // --- ministries you oversee: weekly only, keyed by ministry name so
  // several of these cards can sit on the page at once.
  document.querySelectorAll('[data-ovweek]').forEach(function(inp){
    var min=inp.getAttribute('data-ovweek'), metric=inp.getAttribute('data-ovmetric');
    inp.oninput=function(){ (S.ovWeekDraft[min]||(S.ovWeekDraft[min]={}))[metric]=inp.value; };
  });
  document.querySelectorAll('[data-ovprev]').forEach(function(btn){
    btn.onclick=function(){
      var min=btn.getAttribute('data-ovprev');
      if(ovWeekFor_(min)<=1) return;
      gpTap(); S.ovWeek[min]=ovWeekFor_(min)-1; S.ovWeekDraft[min]={}; render();
    };
  });
  document.querySelectorAll('[data-ovnext]').forEach(function(btn){
    btn.onclick=function(){
      var min=btn.getAttribute('data-ovnext');
      if(ovWeekFor_(min)>=52) return;
      gpTap(); S.ovWeek[min]=ovWeekFor_(min)+1; S.ovWeekDraft[min]={}; render();
    };
  });
  document.querySelectorAll('[data-ovjump]').forEach(function(btn){
    btn.onclick=function(){
      var min=btn.getAttribute('data-ovjump');
      gpTap(); S.ovWeek[min]=null; S.ovWeekDraft[min]={}; render();
    };
  });
  document.querySelectorAll('[data-ovsaveweek]').forEach(function(btn){
    btn.onclick=function(){
      if(S.busy) return;
      var min=btn.getAttribute('data-ovsaveweek'), dept=S.ovDeptOf[min]||myOversightDept_();
      if(!dept) return;
      var wk=ovWeekFor_(min), updates=[];
      document.querySelectorAll('[data-ovweek]').forEach(function(inp){
        if(inp.getAttribute('data-ovweek')!==min) return;
        updates.push({ metric:inp.getAttribute('data-ovmetric'),
          value: inp.value==='' ? null : Number(inp.value) });
      });
    var bad=kpiProblem_(updates, min); if(bad){ showMsg(bad); return; }
      S.busy=true; btn.disabled=true; btn.textContent=t('Saving…');
      gpSaveMinistry_({ fn:'saveMinistryFor', args:[S.auth.user,S.auth.pin,dept,min,wk,updates], dept:dept, min:min, wk:wk, updates:updates,
        done:function(d, queued){
        S.busy=false;
        if(queued){ S.ovWeekDraft[min]={}; render(); return; }
        if(d && d.ok){ S.oversee[min]=d; S.ovWeekDraft[min]={}; numbersMarkLogged_(dept, min, wk); showMsg(gpT('Saved — week {wk} updated',{wk:wk})); }
        else showMsg(t('Could not save'));
        render();
      }});
    };
  });
}

/* A field's label is tied to its field (Nov 2026): most forms write a label and then the box, with nothing
   joining the two — so tapping the label did nothing and a screen reader read a box with no name. */
function gpLabelFix_(){
  var ls=document.querySelectorAll('#main label.f, #main label.fieldLabel');
  for(var i=0;i<ls.length;i++){
    var l=ls[i]; if(l.htmlFor || l.querySelector('input,select,textarea')) continue;
    var n=l.nextElementSibling; while(n && n.classList && n.classList.contains('hint')) n=n.nextElementSibling;
    if(n && !/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) n=n.querySelector ? n.querySelector('input:not([type=hidden]),select,textarea') : null;
    if(!n) continue;
    if(!n.id) n.id='gpf'+i;
    l.htmlFor=n.id;
  }
}
var _finSeenKey=null;   // the ministry the finance pages last drew for (bind)
function bind(){
  try{ gpLabelFix_(); }catch(e){}
  try{ if(typeof bindGd_==='function') bindGd_(); }catch(e){}   // the swiped board of projects (94-gptodo.js)
  try{ if(typeof g4BoardDrag_==='function') g4BoardDrag_(); }catch(e){}   // the beta GP Tasks boards move like the leadership Kanban (90-gptabs.js)
  /* a team's link and a team's own view (43-teamapp.js): their few buttons, and nothing of the staff app's loaders */
  if(S.teamApp || (S.tjoin && !S.me)){
    bindTeamJoin_(); bindTeamApp_();
    var lb0=document.getElementById('langBtn'); if(lb0) lb0.onclick=toggleLang;
    document.querySelectorAll('#bottomNav [data-tab]').forEach(function(b){ b.onclick=function(){ gpTap(); S.view=b.getAttribute('data-tab'); S.tGuide=false; render(); window.scrollTo(0,0); }; });
    if(S.teamApp && S.view==='sched' && typeof dutyHtml==='function') bindSched_();
    if(S.teamApp && S.view==='khmer') bindKhmer_();   // Learn Khmer (15-khmer.js), progress on the phone
    if(S.teamApp){ bindVotd_(); if(S.view==='bible') bindBible_(); }   // the verse of the day and the reading plans (37-bible.js)
    if(S.teamApp && ['tests','ptest','ptype','gtest','gstr'].indexOf(S.view)>-1){ bindPersonality(); bindGStrengths(); bindTests_(); }   // Our strengths (43-teamapp.js)
    return;
  }
  bindUx_();
  bindSetup_();   // a new account's first steps (22-setup.js)
  if(typeof guideAfterRender_==='function') guideAfterRender_();   // the guide's card on My Home (95-guide.js)
  bindOnboard_(); bindTourAgain_(); tourAfterRender_();   // Getting set up and the tour (42-tour.js)
  bindAwaiting_();
  bindTeamAppLink_();   // a team's app link on the Teams Database card (43-teamapp.js)
  bindUview_();   // Admin → User view
  bindEv_();   // the invite QR page's editor (47-invite.js)
  bindDemo_();
  bindGame_();
  /* Who's here: Base's "On campus now" loads the count; the page loads team photos */
  if((S.view==='base' || S.view==='week') && !S.guest && !S.board && !S.student && S.me) whosHereLoad_();   // Base and My Home show the count
  [['goWhosHere','base'],['goWhosHereHome','week']].forEach(function(x){ var b=document.getElementById(x[0]); if(b) b.onclick=function(){ gpTap(); S.whosFrom=x[1]; S.view='whoshere'; render(); window.scrollTo(0,0); whosHereLoad_(true); }; });
  if(S.view==='teamshere') bindTeamsHere_();
  if(S.view==='base'){ var bfg=document.getElementById('baseFullGo'); if(bfg) bfg.onclick=function(){ gpTap(); S.baseFull=!S.baseFull; render(); };
    var btg=document.getElementById('baseTeamsGo'); if(btg) btg.onclick=function(){ gpTap(); teamsHereOpen_(); }; }
  if(S.view==='whoshere'){ whosTeamPhotosLoad_(); var wb=document.getElementById('whosBack'); if(wb) wb.onclick=function(){ gpTap(); S.view=S.whosFrom==='week' ? 'week' : 'base'; render(); window.scrollTo(0,0); }; }
  /* a Leadership Development mentor answers a student */
  document.querySelectorAll('[data-stuaccept],[data-studecline]').forEach(function(b){ b.onclick=function(){
    var acc=b.hasAttribute('data-stuaccept'), id=b.getAttribute(acc?'data-stuaccept':'data-studecline'); b.disabled=true;
    run('respondStudentMentor',[S.auth.user,S.auth.pin,id,acc],function(d){ if(d && d.ok){ S.stuMentor={ requests:d.requests, students:d.students }; showMsg(acc?t('Accepted'):t('Declined')); } else showMsg(t('Could not save')); render(); });
  }; });
  /* 🎓 Students (staff): the students staying with us, their profiles and invite links */
  if(S.view==='students' || (S.view==='admin' && (S.adminSub==='students' || (S.adminSub==='add' && S.addCat==='stu'))) || (S.view==='hr' && S.hrTab==='stu')){
    if(S.view==='students' && !S.stuList && !S.stuListLoading){ S.stuListLoading=true; run('studentsList',[S.auth.user,S.auth.pin],function(d){ S.stuListLoading=false; S.stuList=d||{ ok:false }; render(); }); }
    document.querySelectorAll('[data-stumake]').forEach(function(b){ b.onclick=function(){
      b.disabled=true;
      run('studentMakeProfile',[S.auth.user,S.auth.pin,b.getAttribute('data-stumake'),(document.getElementById('stuSchool')||{}).value||'dts'],function(d){
        if(d && d.ok){ S.stuList=d; S.adminStu=null; showMsg(t('Profile made — send them the invite link')); } else showMsg(d && d.err==='exists' ? t('They have a profile already') : t('Could not save'));
        render();
      });
    }; });
    document.querySelectorAll('[data-stucopy]').forEach(function(b){ b.onclick=function(){
      var link=location.origin+'/portal.html?join='+b.getAttribute('data-stucopy'), nm=b.getAttribute('data-stuname')||'';
      var msg=gpT('Hi {name}! Here is your link to the YWAM GP portal and the GP app — open it and sign in with Google: {link}',{name:nm.split(' ')[0], link:link});
      if(navigator.share && b.getAttribute('data-stushare')){ navigator.share({ text:msg }).catch(function(){}); return; }
      try { navigator.clipboard.writeText(msg).then(function(){ showMsg(t('Invite copied — paste it in a message')); }, function(){ window.prompt(t('Copy this invite'), msg); }); } catch(e){ window.prompt(t('Copy this invite'), msg); }
    }; });
    var sbk=document.getElementById('stuBack'); if(sbk) sbk.onclick=function(){ S.view='week'; render(); window.scrollTo(0,0); };
  }
  bindCalendar_();
  if(S.view==='admin' && S.adminSub==='gcal') bindAdminGcal_();
  /* GP Tasks: the page and its buttons */
  bindGpTasks_(); bindVoice_();
  bindPeoplePick_();   // every people picker with a search box on the page (12-tasks.js)
  if(typeof bindGoStruct_==='function') bindGoStruct_('#main [data-gostruct]');   // "Q1's structure is ready — make it live" (23-structure.js)
  if(S.view==='ministry' && typeof bindSbLead_==='function' && document.querySelector('#sbWrap, [data-sbq]')) bindSbLead_();   // Campus Leadership → Structure, the whiteboard (23-structure.js)
  if(!document.getElementById('sbWrap')) document.body.classList.remove('sbFullOn');
  bindKhmer_();   // Learn Khmer (15-khmer.js)
  if(typeof bindStuApp_==='function') bindStuApp_();   // the student app's Share and Team tabs (64-stuapp.js)
  [['goGpTasks','week']].forEach(function(x){ var b=document.getElementById(x[0]); if(b) b.onclick=function(){ gpTap(); gptOpenPage_(x[1]); }; });
  document.querySelectorAll('[data-gogptasks]').forEach(function(b){ b.onclick=function(){ gpTap(); S.bellOpen=false; gptOpenPage_('week'); }; });
  /* an admin looking at a student's app: back to Admin, as yourself */
  var spx=document.getElementById('stuPreviewExit'); if(spx) spx.onclick=function(){ gpTap(); stuPreviewExit_(); };
  if(S.stuPreview && typeof bindStuPreviewBar_==='function') bindStuPreviewBar_();   // ↻ Refresh, and See it as (a school's live view)
  /* student mode: choosing a mentor */
  var smc=document.getElementById('stuMentorChange'); if(smc) smc.onclick=function(){ S.stuMentorPick=true; render(); };
  var smx=document.getElementById('stuMentorCancel'); if(smx) smx.onclick=function(){ S.stuMentorPick=false; render(); };
  var sma=document.getElementById('stuMentorAsk'); if(sma) sma.onclick=function(){
    var id=(document.getElementById('stuMentorSel')||{}).value||''; if(!id){ showMsg(t('Choose a mentor first')); return; }
    sma.disabled=true;
    run('studentSetMentor',[S.auth.user,S.auth.pin,id],function(d){
      if(d && d.ok){ S.me=d.staff; S.stuMentorPick=false; showMsg(t('Asked — they’ll see it in their Mentorship page')); }
      else showMsg(t('Could not save'));
      render();
    });
  };
  var lb=document.getElementById('langBtn');
  if(lb) lb.onclick=toggleLang;
  var menuBtn=document.getElementById('menuBtn');
  if(menuBtn) menuBtn.onclick=function(){ S.menuOpen=true; renderMenu(); };
  renderMenu();
  var bellBtn=document.getElementById('bellBtn');
  if(bellBtn) bellBtn.onclick=function(){ gpTap(); S.bellOpen=!S.bellOpen; renderNotifPanel(); };
  renderNotifPanel();

  document.querySelectorAll('[data-tab]').forEach(function(b){
    b.onclick=function(){ gpTap(); var v=b.getAttribute('data-tab');
      if(v==='ministry') S.mmTab='ministry';
      if(v==='calendar'){ S.cal=null; S.calFrom=null; }
      if(v==='library'){ if(S.view==='library'){ S.libBook=null; S.libStep=null; } libLoad_(); }
      if(v==='khmer'){ S.mentee=null; S.person=null; khOpen_(); return; }
      if(v==='stushare' && S.view==='stushare' && typeof SA!=='undefined') SA.tool=null;
      S.view=v; S.mentee=null; S.person=null; render(); };
  });

  /* Every figure on Base opens its own breakdown, from the same sheet the
     dashboard uses. Only bound when the base's numbers are actually on screen. */
  if(S.base) gpBindDrill(baseR());
  if(S.base && S.me) gpBindStaffMix(baseR().staffBreakdown([S.me.campus]));
  gpAnimateCounts();
  celebrateStreak();
  var bds=document.getElementById('baseDeptSel');
  if(bds) bds.onchange=function(){ S.baseDept=bds.value; render(); };
  document.querySelectorAll('[data-acc]').forEach(function(btn){
    btn.onclick=function(){
      var id=btn.getAttribute('data-acc'), bucketName=btn.getAttribute('data-accbucket'), bucket=S[bucketName];
      var opening = !bucket[id];
      // Admin's account list only, not every accordion in the app — this is
      // what makes "which profile am I looking at" unambiguous there: at
      // most one row open at a time, instead of a tap here and a tap there
      // leaving three people's edit forms stacked on screen at once.
      if(bucketName==='adminAcc' && opening){
        Object.keys(bucket).forEach(function(k){ bucket[k]=false; });
      }
      bucket[id]=!bucket[id]; render();
    };
  });
  document.querySelectorAll('[data-baseHealthPeriod]').forEach(function(btn){
    btn.onclick=function(){ S.baseHealthPeriod=btn.getAttribute('data-baseHealthPeriod'); render(); };
  });
  // A different week means a different set of answers, same as switching a
  // Goals or Ministry week drops whatever was drafted for the last one.
  var hpw=document.getElementById('healthPrevWeek');
  if(hpw) hpw.onclick=function(){
    var wk=Number(S.healthWeek||thisWeek());
    if(wk<=1) return;
    gpTap(); S.healthWeek=wk-1; S.weekDraft=null; S.weekDraftFor=null; S.weekForm=null; render();
  };
  var hnw=document.getElementById('healthNextWeek');
  if(hnw) hnw.onclick=function(){
    var wk=Number(S.healthWeek||thisWeek());
    if(wk>=52) return;
    gpTap(); S.healthWeek=wk+1; S.weekDraft=null; S.weekDraftFor=null; S.weekForm=null; render();
  };
  var hjc=document.getElementById('healthJumpCurrent');
  if(hjc) hjc.onclick=function(){
    gpTap(); S.healthWeek=null; S.weekDraft=null; S.weekDraftFor=null; S.weekForm=null; render();
  };
  var glw=document.getElementById('goLastWeekHealth');
  if(glw) glw.onclick=function(){
    gpTap(); S.healthWeek=thisWeek()-1; S.weekDraft=null; S.weekDraftFor=null; S.weekForm=thisWeek()-1; render();
  };
  var hSc=document.getElementById('healthScopeSel');
  if(hSc) hSc.onchange=function(){ S.healthScope=hSc.value; render(); };
  var hMs=document.getElementById('healthMSel');
  if(hMs) hMs.onchange=function(){ S.healthMonth=Number(hMs.value); render(); };
  var hQs=document.getElementById('healthQSel');
  if(hQs) hQs.onchange=function(){ S.healthQuarter=Number(hQs.value); render(); };
  var hYs=document.getElementById('healthYSel');
  if(hYs) hYs.onchange=function(){
    var y=Number(hYs.value);
    ensureBaseYear(y, function(){ S.healthYear=y; render(); });
  };
  var srSc=document.getElementById('srScopeSel');
  if(srSc) srSc.onchange=function(){ S.srScope=srSc.value; S.srOpenQ=null; render(); };
  var srMs=document.getElementById('srMSel');
  if(srMs) srMs.onchange=function(){ S.srMonth=Number(srMs.value); S.srOpenQ=null; render(); };
  var srQs=document.getElementById('srQSel');
  if(srQs) srQs.onchange=function(){ S.srQuarter=Number(srQs.value); S.srOpenQ=null; render(); };
  document.querySelectorAll('[data-sropen]').forEach(function(btn){
    btn.onclick=function(){
      var id=btn.getAttribute('data-sropen');
      S.srOpenQ = (S.srOpenQ===id) ? null : id;
      gpTap();
      render();
    };
  });
  gpAnimateBars();
  gpAnimateLine();
  hxBind_();

  /* --- the weekly check-in form --- */
  document.querySelectorAll('[data-wslide]').forEach(function(sl){
    var block=sl.closest('.qBlock');
    var readout=block&&block.querySelector('.qReadout');
    var id=sl.getAttribute('data-wslide');
    var higherBetter=sl.getAttribute('data-higherbetter')==='1';
    function paint(){
      var v=Number(sl.value)||1;
      var pct=Math.round(((v-1)/9)*100);
      sl.style.setProperty('--fillpct', pct+'%');
      // Same colour walk as the goal slider — direction-aware, so a high
      // "how lonely" score still reads as a warning colour, not green.
      var goodPct = higherBetter ? pct : (100-pct);
      sl.style.setProperty('--gc', gpRingColor(goodPct));
      if(readout){ readout.textContent=v+'/10'; readout.style.color=gpPctColor(goodPct); }
      return v;
    }
    /* A swipe that starts on one of these is usually somebody scrolling past the
       question rather than answering it. If it turns out to be a scroll, the
       answer goes back exactly as it was — including back to unanswered, which
       is the whole point: an untouched slider reads 5 and must not count as a 5
       in the base average. */
    var guard = gpSlideGuard(sl, function(){
      var dr = weekDraftFor(S.healthWeek||thisWeek());
      return { had: dr[id]!==undefined, v: dr[id] };
    }, function(snap){
      var dr = weekDraftFor(S.healthWeek||thisWeek());
      if(snap.had) dr[id] = snap.v; else delete dr[id];
      paint();
    });
    sl.oninput=function(){
      if(guard.scrolling()) return;
      weekDraftFor(S.healthWeek||thisWeek())[id]=paint();
      gpTap(4);   // same per-tick buzz as the goal slider — a drag with no feedback at all reads as unresponsive
    };
  });
  document.querySelectorAll('[data-wyn]').forEach(function(b){
    b.onclick=function(){
      var p=b.getAttribute('data-wyn').split('|');
      weekDraftFor(S.healthWeek||thisWeek())[p[0]]=Number(p[1]);
      render();
    };
  });
  document.querySelectorAll('[data-wnum]').forEach(function(inp){
    inp.onchange=function(){
      var d=weekDraftFor(S.healthWeek||thisWeek());
      d[inp.getAttribute('data-wnum')] = inp.value===''?undefined:Number(inp.value);
    };
  });
  var wsb=document.getElementById('weekSubmit');
  if(wsb) wsb.onclick=function(){ weekSubmit(wsb); };
  var wed=document.getElementById('weekEdit');
  if(wed) wed.onclick=function(){
    var wk=Number(S.healthWeek||thisWeek());
    S.weekForm = (S.weekForm===wk) ? null : wk;
    render();
  };
  var wst=document.getElementById('weekStart');
  if(wst) wst.onclick=function(){ S.weekForm=Number(S.healthWeek||thisWeek()); render(); };
  var wcl=document.getElementById('weekClear');
  if(wcl) wcl.onclick=function(){
    if(!gpAsk_(t('Clear this week’s check-in?'))) return;
    weekClear();
  };

  /* --- Rocks and the Scorecard (teams/28-rocks.js) --- */
  bindRocks_();

  /* --- Goals & Tasks page --- */
  var ggm=document.getElementById('goGoalsFromMe');
  if(ggm) ggm.onclick=function(){ gpTap(); S.view='goals'; S.goalsTab='goals'; render(); };
  var gb=document.getElementById('goalsBack');
  if(gb) gb.onclick=function(){ S.view='week'; S.smartDraft=null; S.agNew=null; S.taskEdit=null; render(); };
  document.querySelectorAll('[data-gtab]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.goalsTab=b.getAttribute('data-gtab'); S.smartDraft=null; S.taskEdit=null; S.stepAdd=null; render(); };
  });
  var sht=document.getElementById('smartHelpToggle');
  if(sht) sht.onclick=function(){ gpTap(); S.smartHelpOpen=!S.smartHelpOpen; render(); };
  var spy=document.getElementById('smartPrevYear');
  if(spy) spy.onclick=function(){ S.smartYear=smartYear_()-1; S.agNew=null; S.agOpen=''; S.smartDraft=null; S.stepAdd=null; render(); };
  var sny=document.getElementById('smartNextYear');
  if(sny) sny.onclick=function(){ S.smartYear=smartYear_()+1; S.agNew=null; S.agOpen=''; S.smartDraft=null; S.stepAdd=null; render(); };
  var agStart=function(cat){ S.agNew={ cat:cat, title:'', m:'', r:'' }; S.agOpen=''; S.smartDraft=null; S.stepAdd=null; render(); var f=document.getElementById('agForm'); if(f) f.scrollIntoView({ block:'start' }); };
  document.querySelectorAll('[data-agnew]').forEach(function(b){ b.onclick=function(){ gpTap(); agStart(b.getAttribute('data-agnew')); }; });
  document.querySelectorAll('[data-agopen]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-agopen'); S.agOpen=S.agOpen===id ? '' : id; S.stepAdd=null; S.taskEdit=null; render(); }; });
  document.querySelectorAll('[data-agcat]').forEach(function(b){ b.onclick=function(){ gpTap(); S.agNew.cat=b.getAttribute('data-agcat'); render(); }; });
  document.querySelectorAll('[data-agf]').forEach(function(el){ el.oninput=function(){ if(S.agNew) S.agNew[el.getAttribute('data-agf')]=el.value; }; });
  document.querySelectorAll('[data-agidea]').forEach(function(b){ b.onclick=function(){ gpTap(); var x=(AG_IDEAS[S.agNew.cat]||[])[Number(b.getAttribute('data-agidea'))]; if(x) S.agNew.title=LANG==='km' ? x.km : x.en; render(); }; });
  var agc=document.getElementById('agCancel'); if(agc) agc.onclick=function(){ S.agNew=null; render(); };
  var snb=document.getElementById('smartNewBtn');
  if(snb) snb.onclick=function(){ agStart(SMART_CATEGORIES.filter(function(c){ return !agIn_(smartYear_()).some(function(g){ return g.category===c; }); })[0]||'Faith'); };
  document.querySelectorAll('[data-smartedit]').forEach(function(b){
    b.onclick=function(){
      var g=goalById_(b.getAttribute('data-smartedit'));
      if(g) S.smartDraft={ id:g.id, title:g.title, meta:g.meta, pct:g.pctManual!=null?g.pctManual:g.pct, smart:Object.assign({}, g.smart||{}) };
      S.stepAdd=null; render();
    };
  });
  var scb=document.getElementById('smartCancelBtn');
  if(scb) scb.onclick=function(){ S.smartDraft=null; render(); };
  var sgt=document.getElementById('sg_title');
  if(sgt) sgt.oninput=function(){ if(S.smartDraft) S.smartDraft.title=sgt.value; };
  var sgm=document.getElementById('sg_meta');
  if(sgm) sgm.oninput=function(){ if(S.smartDraft) S.smartDraft.meta=sgm.value; };
  var sgp=document.getElementById('sg_pct');
  if(sgp) sgp.oninput=function(){ if(S.smartDraft) S.smartDraft.pct=sgp.value; };
  ['s','m','a','r','t'].forEach(function(k){
    var el=document.getElementById('sg_'+k);
    if(el) el.oninput=function(){ if(S.smartDraft){ S.smartDraft.smart=S.smartDraft.smart||{}; S.smartDraft.smart[k]=el.value; } };
  });
  /* Every save sends the goal whole (steps included), so a tick and an edit
     can never half-overwrite each other. */
  function smartSend_(payload, after){
    if(S.busy) return;
    S.busy=true;
    run('saveSmartGoal',[S.auth.user,S.auth.pin,payload],function(r){
      S.busy=false;
      if(r && r.ok){ var was=payload.id && goalById_(payload.id), now2; S.smartGoals=r.smartGoals||[]; now2=payload.id && goalById_(payload.id); if(was && now2 && was.pct<100 && now2.pct>=100 && typeof gpConfetti==='function') gpConfetti(); if(after) after(true); }
      else { showMsg(t('That didn’t save — try again.')); if(after) after(false); }
      render();
    });
  }
  function goalPayload_(g){
    return { id:g.id, year:g.year, category:g.category, title:g.title, meta:g.meta||'', pct:g.pctManual!=null?g.pctManual:g.pct, smart:g.smart||{}, steps:(g.steps||[]).slice() };
  }
  var ags=document.getElementById('agSave');
  if(ags) ags.onclick=function(){
    var D=S.agNew, title=String(D.title||'').trim(); if(S.busy) return; if(!title){ showMsg(ag_('need')); var ti=document.getElementById('ag_title'); if(ti) ti.focus(); return; }
    ags.disabled=true;
    smartSend_({ year:smartYear_(), category:D.cat, title:title, meta:'', pct:0, smart:{ m:String(D.m||'').trim(), r:String(D.r||'').trim() }, steps:[1,2,3,4].filter(function(q){ return String(D['q'+q]||'').trim(); }).map(function(q){ return { kind:'quarter', period:q, title:String(D['q'+q]).trim(), done:false }; }) },
      function(okk){ if(okk){ S.agNew=null; showMsg(t('Saved')); window.scrollTo(0,0); } });
  };
  document.querySelectorAll('[data-agbring]').forEach(function(b){ b.onclick=function(){ var g=goalById_(b.getAttribute('data-agbring')); if(!g || S.busy) return; gpTap(); b.disabled=true;
    smartSend_({ year:smartYear_(), category:g.category, title:g.title, meta:'', pct:0, smart:g.smart||{}, steps:(g.steps||[]).filter(function(x){ return !x.done; }).map(function(x){ return { kind:x.kind, period:x.period, title:x.title, done:false }; }) }, function(okk){ if(okk) showMsg(t('Saved')); }); }; });
  var ssb=document.getElementById('smartSaveBtn');
  if(ssb) ssb.onclick=function(){
    if(S.busy) return;
    var d=S.smartDraft, g=d.id ? goalById_(d.id) : null;
    var title=(document.getElementById('sg_title').value||'').trim();
    if(!title){ showMsg(t('Give the goal a title first.')); return; }
    var smart={};
    ['s','m','a','r','t'].forEach(function(k){ var el=document.getElementById('sg_'+k); smart[k]=el ? el.value.trim() : ''; });
    var pctEl=document.getElementById('sg_pct');
    var payload={ id:d.id, year:g?g.year:smartYear_(), category:g?g.category:S.smartCategory, title:title,
      meta:(document.getElementById('sg_meta').value||'').trim(),
      pct: pctEl ? (Number(pctEl.value)||0) : (g ? (g.pctManual!=null?g.pctManual:g.pct) : 0),
      smart:smart, steps:g?(g.steps||[]).slice():[] };
    ssb.disabled=true;
    smartSend_(payload, function(okk){ if(okk){ S.smartDraft=null; showMsg(t('Saved')); } });
  };
  document.querySelectorAll('[data-smartdel]').forEach(function(b){
    b.onclick=function(){
      if(S.busy) return;
      if(!gpAsk_(t('Delete this goal? Its tasks stay under Other tasks.'))) return;
      S.busy=true;
      run('deleteSmartGoal',[S.auth.user,S.auth.pin,b.getAttribute('data-smartdel')],function(r){
        S.busy=false;
        if(r && r.ok){ S.smartGoals=r.smartGoals||[]; (S.tasks||[]).forEach(function(x){ if(x.goalId===b.getAttribute('data-smartdel')) x.goalId=''; }); }
        render();
      });
    };
  });
  /* steps */
  document.querySelectorAll('[data-stepnew]').forEach(function(b){
    b.onclick=function(){ S.stepAdd=b.getAttribute('data-stepnew'); S.stepDraft={kind:'quarter', period:1, title:''}; render(); var el=document.getElementById('stepTitle'); if(el) el.focus(); };
  });
  var stk=document.getElementById('stepKind');
  if(stk) stk.onchange=function(){ S.stepDraft.kind=stk.value; S.stepDraft.period=1; render(); var el=document.getElementById('stepPeriod'); if(el) el.focus(); };
  var stp=document.getElementById('stepPeriod');
  if(stp) stp.onchange=function(){ S.stepDraft.period=Number(stp.value); };
  var stt=document.getElementById('stepTitle');
  if(stt){
    stt.oninput=function(){ S.stepDraft.title=stt.value; };
    stt.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var sb=document.getElementById('stepSaveBtn'); if(sb) sb.click(); } };
  }
  var stc=document.getElementById('stepCancelBtn');
  if(stc) stc.onclick=function(){ S.stepAdd=null; S.stepDraft=null; render(); };
  var sts=document.getElementById('stepSaveBtn');
  if(sts) sts.onclick=function(){
    var g=goalById_(S.stepAdd); if(!g) return;
    var title=(document.getElementById('stepTitle').value||'').trim();
    if(!title){ showMsg(t('Write the step first.')); return; }
    var p=goalPayload_(g);
    p.steps.push({ kind:S.stepDraft.kind, period:Number(S.stepDraft.period)||1, title:title, done:false });
    smartSend_(p, function(okk){ if(okk){ S.stepDraft={kind:S.stepDraft.kind, period:S.stepDraft.period, title:''}; } });
  };
  document.querySelectorAll('[data-stepdone]').forEach(function(b){
    b.onclick=function(){
      var parts=b.getAttribute('data-stepdone').split('|'), g=goalById_(parts[0]); if(!g) return;
      var p=goalPayload_(g);
      p.steps=p.steps.map(function(st){ return st.id===parts[1] ? Object.assign({}, st, {done:!st.done}) : st; });
      b.classList.toggle('on');
      smartSend_(p);
    };
  });
  document.querySelectorAll('[data-stepdel]').forEach(function(b){
    b.onclick=function(){
      var parts=b.getAttribute('data-stepdel').split('|'), g=goalById_(parts[0]); if(!g) return;
      if(!gpAsk_(t('Remove this step?'))) return;
      var p=goalPayload_(g);
      p.steps=p.steps.filter(function(st){ return st.id!==parts[1]; });
      smartSend_(p);
    };
  });
  document.querySelectorAll('[data-goaltasks]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.goalsTab='tasks'; S.taskFilter=b.getAttribute('data-goaltasks'); S.taskNew=null; S.smartDraft=null; S.stepAdd=null; render(); };
  });

  /* tasks */
  function taskSend_(fn, args, after){
    if(S.busy) return;
    S.busy=true;
    run(fn, [S.auth.user,S.auth.pin].concat(args), function(r){
      S.busy=false;
      if(r && r.ok){ S.tasks=r.tasks||[]; S.smartGoals=r.smartGoals||S.smartGoals; if(after) after(true); }
      else { showMsg(t('That didn’t save — try again.')); if(after) after(false); }
      render();
    });
  }
  document.querySelectorAll('[data-taskfilter]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.taskFilter=b.getAttribute('data-taskfilter'); S.taskNew=null; S.taskEdit=null; render(); };
  });
  var tnt=document.getElementById('taskNewTitle');
  var tnd=document.getElementById('taskNewDue');
  var tng=document.getElementById('taskNewGoal');
  function taskNewDraft_(){
    S.taskNew=S.taskNew||{title:'', due:'', goalId:''};
    S.taskNew.title=tnt?tnt.value:''; S.taskNew.due=tnd?tnd.value:'';
    S.taskNew.goalId=tng ? tng.value : (goalById_(S.taskFilter) ? S.taskFilter : '');
    return S.taskNew;
  }
  if(tnt){
    tnt.oninput=taskNewDraft_;
    tnt.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var ab=document.getElementById('taskAddBtn'); if(ab) ab.click(); } };
  }
  if(tnd) tnd.onchange=taskNewDraft_;
  if(tng) tng.onchange=taskNewDraft_;
  var tab=document.getElementById('taskAddBtn');
  if(tab) tab.onclick=function(){
    var d=taskNewDraft_();
    var title=(d.title||'').trim();
    if(!title){ if(tnt) tnt.focus(); return; }
    taskSend_('saveTask', [{ title:title, due:d.due||'', goalId:d.goalId||'', done:false }], function(okk){
      if(okk){ S.taskNew={title:'', due:'', goalId:d.goalId||''}; }
    });
    /* Back to the box straight away — the next task is usually right behind */
    setTimeout(function(){ var el=document.getElementById('taskNewTitle'); if(el) el.focus(); }, 50);
  };
  document.querySelectorAll('[data-taskdone]').forEach(function(b){
    b.onclick=function(){
      var x=(S.tasks||[]).filter(function(y){ return y.id===b.getAttribute('data-taskdone'); })[0]; if(!x) return;
      b.classList.toggle('on');
      taskSend_('saveTask', [Object.assign({}, x, {done:!x.done})]);
    };
  });
  document.querySelectorAll('[data-taskedit]').forEach(function(b){
    b.onclick=function(){
      var x=(S.tasks||[]).filter(function(y){ return y.id===b.getAttribute('data-taskedit'); })[0]; if(!x) return;
      S.taskEdit=x.id; S.taskEditDraft=Object.assign({}, x); render();
      var el=document.getElementById('tk_title'); if(el) el.focus();
    };
  });
  ['tk_title','tk_notes','tk_due','tk_goal'].forEach(function(id){
    var el=document.getElementById(id);
    if(el) el.oninput=el.onchange=function(){ if(S.taskEditDraft) S.taskEditDraft[{tk_title:'title', tk_notes:'notes', tk_due:'due', tk_goal:'goalId'}[id]]=el.value; };
  });
  var tkc=document.getElementById('tkCancelBtn');
  if(tkc) tkc.onclick=function(){ S.taskEdit=null; S.taskEditDraft=null; render(); };
  var tks=document.getElementById('tkSaveBtn');
  if(tks) tks.onclick=function(){
    var d=S.taskEditDraft; if(!d) return;
    var title=(document.getElementById('tk_title').value||'').trim();
    if(!title){ showMsg(t('Give the task a name first.')); return; }
    d.title=title; d.notes=document.getElementById('tk_notes').value; d.due=document.getElementById('tk_due').value; d.goalId=document.getElementById('tk_goal').value;
    taskSend_('saveTask', [d], function(okk){ if(okk){ S.taskEdit=null; S.taskEditDraft=null; } });
  };
  var tkd=document.getElementById('tkDeleteBtn');
  if(tkd) tkd.onclick=function(){
    if(!S.taskEdit) return;
    if(!gpAsk_(t('Delete this task?'))) return;
    taskSend_('deleteTask', [S.taskEdit], function(){ S.taskEdit=null; S.taskEditDraft=null; });
  };
  /* a goal's own tasks (the Annual Goals page) */
  function goalTaskDraft_(gid){
    S.goalTaskDraft=S.goalTaskDraft||{};
    var ti=document.querySelector('[data-goaltasknew="'+gid+'"]'), du=document.querySelector('[data-goaltaskdue="'+gid+'"]');
    return (S.goalTaskDraft[gid]={ title: ti ? ti.value : '', due: du ? du.value : '' });
  }
  document.querySelectorAll('[data-goaltasknew]').forEach(function(el){
    var gid=el.getAttribute('data-goaltasknew');
    el.oninput=function(){ goalTaskDraft_(gid); };
    el.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var b=document.querySelector('[data-goaltaskadd="'+gid+'"]'); if(b) b.click(); } };
  });
  document.querySelectorAll('[data-goaltaskdue]').forEach(function(el){ el.onchange=function(){ goalTaskDraft_(el.getAttribute('data-goaltaskdue')); }; });
  document.querySelectorAll('[data-goaltaskadd]').forEach(function(b){
    b.onclick=function(){
      var gid=b.getAttribute('data-goaltaskadd'), d=goalTaskDraft_(gid), title=(d.title||'').trim();
      if(!title){ var el=document.querySelector('[data-goaltasknew="'+gid+'"]'); if(el) el.focus(); return; }
      taskSend_('saveTask', [{ title:title, due:d.due||'', goalId:gid, done:false }], function(okk){ if(okk) S.goalTaskDraft[gid]={title:'', due:''}; });
      setTimeout(function(){ var el=document.querySelector('[data-goaltasknew="'+gid+'"]'); if(el) el.focus(); }, 50);
    };
  });
  document.querySelectorAll('[data-goaldoneopen]').forEach(function(b){
    b.onclick=function(){ gpTap(); var gid=b.getAttribute('data-goaldoneopen'); S.goalDoneOpen=S.goalDoneOpen||{}; S.goalDoneOpen[gid]=!S.goalDoneOpen[gid]; render(); };
  });
  var tdt=document.getElementById('tasksDoneToggle');
  if(tdt) tdt.onclick=function(){ gpTap(); S.tasksDoneOpen=!S.tasksDoneOpen; render(); };
  var tcd=document.getElementById('tasksClearDone');
  if(tcd) tcd.onclick=function(){
    if(!gpAsk_(t('Clear all completed tasks?'))) return;
    taskSend_('clearDoneTasks', [], function(){ S.tasksDoneOpen=false; });
  };

  bindHome();
  bindMinistrySelects();
  bindCountryOther();

  bindAway();
  bindAdmin();
  bindPersonality();
  bindGStrengths();

  var gpm=document.getElementById('goProfileFromMe');
  if(gpm) gpm.onclick=function(){ S.view='profile'; render(); };
  var gmx=document.getElementById('goProfileMix');
  if(gmx) gmx.onclick=function(){ S.view='profile'; render(); };
  var gmn=document.getElementById('goMentor');
  if(gmn) gmn.onclick=function(){ S.view='mentor'; S.mentee=null; render(); };

  // login
  var lb=document.getElementById('loginBtn');
  var ggl=document.getElementById('googleLogin'); if(ggl) ggl.onclick=function(){ gglGo_('login'); };
  var ggs=document.getElementById('googleSignup'); if(ggs) ggs.onclick=function(){ gglGo_('signup'); };
  var ggk=document.getElementById('linkGoogle'); if(ggk) ggk.onclick=function(){ gglGo_('link'); };
  var ggsg=document.getElementById('gglStepGo'); if(ggsg) ggsg.onclick=function(){ gglGo_('link'); };
  var ggso=document.getElementById('gglStepOut'); if(ggso) ggso.onclick=function(){ logout(); };
  var ggsl=document.getElementById('gglStepLater'); if(ggsl) ggsl.onclick=function(){ S.linkSignIn=false; render(); };
  var spl=document.getElementById('showPinLogin'); if(spl) spl.onclick=function(){ S.pinLogin=true; render(); };
  var stpl=document.getElementById('stuPinLogin'); if(stpl) stpl.onclick=function(){ S.pinLogin=true; render(); var u=document.getElementById('li_user'); if(u) u.focus(); };
  var hpl=document.getElementById('hidePinLogin'); if(hpl) hpl.onclick=function(){ S.pinLogin=false; render(); };
  // when Google doesn't work (07-health-leave.js): the help box, and the "no profile for that Google account" choice
  var gcl=document.getElementById('gglCopyLink'); if(gcl) gcl.onclick=gglCopy_;
  var grd=document.getElementById('gglRedirect'); if(grd) grd.onclick=function(){ gglRedirectGo_(S.me ? 'link' : 'login'); };
  var gup=document.getElementById('gglUsePin'); if(gup) gup.onclick=function(){ S.pinLogin=true; S.gglHelp=null; render(); };
  var gsk=document.getElementById('gglSkip'); if(gsk) gsk.onclick=function(){ lsSet('gp-ggl-skip', String(new Date().toDateString())); S.gglHelp=null; render(); };
  var ghp=document.getElementById('gglHaveProfile'); if(ghp) ghp.onclick=function(){ S.pinLogin=true; render(); var u=document.getElementById('li_user'); if(u) u.focus(); };
  var goa=document.getElementById('gglOtherAccount'); if(goa) goa.onclick=function(){ S.gglNew=null; gglGo_('login'); };
  var gin=document.getElementById('gglImNew'); if(gin) gin.onclick=function(){ var g=S.gglNew||{}; S.regMode=true; S.regGoogle={ token:g.token, email:g.email||'', name:g.name||'' }; S.gglNew=null; render(); };
  if(lb) lb.onclick=function(){
    var u=document.getElementById('li_user').value.trim();
    var pin=document.getElementById('li_pin').value;
    // an email signs in with its password (a profile made from the portal); a username with its 4-digit PIN
    if(!u || (u.indexOf('@')===-1 ? !/^\d{4}$/.test(pin.trim()) : !pin)){ showMsg(t('Enter your username and 4-digit PIN, or your email and password')); return; }
    if(u.indexOf('@')===-1) pin=pin.trim();
    lb.disabled=true; lb.textContent='…';
    run('staffLogin',[u,pin],function(d){
      if(d.ok){
        S.auth={user:d.user||u,pin:pin}; S.me=d.staff; S.profile=d.profile;
        /* they came from "No profile uses that Google account": join it to this profile now, with the Google
           sign-in they already made — no connect step, no second trip to Google */
        var gn=S.gglNew; S.gglNew=null;
        if(gn && gn.token && !(S.me && S.me.google)){
          run('staffLinkGoogle',[S.auth.user,S.auth.pin,gn.token],function(r){
            if(r && r.ok){ S.auth.pin=r.token; if(S.me){ S.me.google=true; S.me.signIn='google'; } if(S.profile && !S.profile.email) S.profile.email=r.email; showMsg(gpT('{email} is connected — next time just tap Continue with Google.',{email:r.email||gn.email})); }
            else showMsg(r && r.err==='email_taken' ? t('That Google account is already linked to another profile.') : t('Signed in — now connect your Google account.'));
            afterLogin();
          }, function(){ afterLogin(); });
          return;
        }
        afterLogin();
      }
      else if(!d.err){
        /* not staff — perhaps a member of the advisory board, with their own sign-in */
        run('boardLogin',[u,pin],function(b){
          if(b && b.ok){ boardEnter_(b.member, {user:u,pin:pin}); return; }
          lb.disabled=false; lb.textContent=t('Log in'); showMsg('Wrong username or PIN');
        });
      }
      else {
        lb.disabled=false; lb.textContent=t('Log in');
        if(d.err==='student' && !gpTasksApp_()){ gpStudentEnter_({ user:d.user||u, pin:pin }); return; }   // a student: their student app, with the PIN they typed
        if(d.err==='applicant'){ showMsg(t('That is a portal account — opening the YWAM GP Portal.')); setTimeout(function(){ location.href='portal.html'; }, 900); return; }
        showMsg(d.err==='pending' ? 'Your account is waiting on approval from a base leader.' : 'Wrong username or PIN');
      }
    });
  };
  var toReg=document.getElementById('toReg'); if(toReg) toReg.onclick=function(){ if(gpTasksApp_()){ location.href='teams.html?reg=1'; return; } S.regMode=true; render(); };
  var toLogin=document.getElementById('toLogin'); if(toLogin) toLogin.onclick=function(){ S.regMode=false; S.regGoogle=null; S.regPin=false; S.gglNew=null; render(); };

  // register — only a name with Google; with a PIN, the name, email, username and PIN (registerHtml)
  var rpw=document.getElementById('regPinWay'); if(rpw) rpw.onclick=function(){ S.regPin=true; render(); };
  var rgw=document.getElementById('regGoogleWay'); if(rgw) rgw.onclick=function(){ S.regPin=false; render(); };
  var rog=document.getElementById('regOtherGoogle'); if(rog) rog.onclick=function(){ S.regGoogle=null; gglGo_('signup'); };
  var rb=document.getElementById('regBtn');
  if(rb) rb.onclick=function(){
    var gg=S.regGoogle, inv=S.regPrefill||{}, val=function(id){ var el=document.getElementById(id); return el ? el.value.trim() : ''; };
    var payload={
      name:val('r_name'),
      email:gg ? gg.email : val('r_email'),
      username:gg ? '' : val('r_user'),
      pin:gg ? '' : val('r_pin'),
      googleToken:gg ? gg.token : undefined,
      campus:inv.campus||'', dept:inv.dept||'', ministry:inv.ministry||'',   // an invite link's, if any: the setup steps start from them
      invite:(S.regInvite && S.regInvite.info) ? S.regInvite.token : undefined   // an admin's invite: in at once
    };
    if(!payload.name){ showMsg(t('Add your name')); return; }
    if(!gg){
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)){ showMsg(t('Add a real email address')); return; }
      if(!/^[a-z0-9._-]{2,20}$/.test(payload.username.toLowerCase())){ showMsg(t('Username: lowercase letters/numbers, 2–20')); return; }
      if(!/^\d{4}$/.test(payload.pin)){ showMsg(t('PIN must be 4 digits')); return; }
    }
    rb.disabled=true; rb.textContent='…';
    run('staffRegister',[payload],function(d){
      /* signed in straight away: the setup questions now, the rest of the app once an admin says yes (22-setup.js) */
      if(d.ok){ gpInviteDrop_(); S.auth={user:d.user||payload.username.toLowerCase(),pin:d.token||payload.pin}; S.me=d.staff; S.profile=d.profile; S.regMode=false; S.regGoogle=null; S.regPin=false; S.setup=null; afterLogin(); }
      else if(/^invite_/.test(d.err||'')){ rb.disabled=false; rb.textContent=t('Create my profile'); if(S.regInvite){ S.regInvite.info=null; S.regInvite.err=d.err.slice(7); } try { sessionStorage.removeItem('gp-invite'); } catch(e){} render(); }
      else {
        rb.disabled=false; rb.textContent=t('Create my profile');
        showMsg(d.err==='taken' ? t('That username is taken')
          : d.err==='email_taken' ? t('There’s already a profile with that email — sign in instead.')
          : d.err==='bad_email' || d.err==='email_required' ? t('Add a real email address')
          : d.err==='google' ? t('Google sign-in didn’t work — try again.')
          : t('Check your details'));
      }
    });
  };

  // team + mentor cards
  var tps=document.getElementById('teamPScope');
  if(tps) tps.onchange=function(){ S.teamPScope=tps.value; render(); };
  document.querySelectorAll('[data-teamcampus]').forEach(function(b){
    b.onclick=function(){ S.teamCampus=b.getAttribute('data-teamcampus'); S.teamPScope=''; render(); };
  });
  // tapping a teammate in the directory opens their public profile
  document.querySelectorAll('[data-person]').forEach(function(c){
    c.onclick=function(){
      var id=c.getAttribute('data-person');
      run('staffProfile',[S.auth.user,S.auth.pin,id],function(d){
        if(d && d.ok){ S.person=d; render(); }
        else showMsg('Not available');
      });
    };
  });
  var pb=document.getElementById('personBack');
  if(pb) pb.onclick=function(){ S.person=null; render(); };

  // --- the org chart: the Directory / Structure toggle (people open via data-person above) ---
  document.querySelectorAll('[data-teammode]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.teamMode=b.getAttribute('data-teammode'); render(); };
  });
  if(S.view==='team' && S.teamMode==='org' && !S.person && S.me && !teamOrgScope_(S.teamCampus)){
    var sCampus=S.teamCampus || S.me.campus || CAMPUSES[0].id, sYear=structYear_(), sQ=structQ_(), sKey=structKey_(sCampus,sYear,sQ);
    // a quarter other than the current one is read from its snapshot, once
    if(!structIsLive_() && !S.structCache[sKey] && !S.structLoading[sKey] && !S.structError[sKey]){
      S.structLoading[sKey]=true;
      run('getStructure',[S.auth.user,S.auth.pin,sCampus,sYear,sQ],function(d){
        S.structLoading[sKey]=false;
        if(d && d.ok) S.structCache[sKey]={ doc:d.doc, source:d.source, plan:d.plan, diff:d.diff||null }; else S.structError[sKey]=(d && d.err) || t('The server answered without the saved structure.');
        render();
      }, function(e){ S.structLoading[sKey]=false; S.structError[sKey]=(e && e.message) || t('Connection problem — try again.'); render(); });
    }
    // the current (or next) quarter's own snapshot, for the "saved on" note, once
    if(structIsLive_() && !S.structCache[sKey] && !S.structLoading[sKey] && !S.structError[sKey]){
      S.structLoading[sKey]=true;
      run('getStructure',[S.auth.user,S.auth.pin,sCampus,sYear,sQ],function(d){
        S.structLoading[sKey]=false;
        S.structCache[sKey] = (d && d.ok) ? { doc:d.doc, source:d.source, plan:d.plan, diff:d.diff||null } : { doc:null, source:'none' };
        render();
      }, function(e){ S.structLoading[sKey]=false; S.structCache[sKey]={ doc:null, source:'none' }; render(); });
    }
    var sys=document.getElementById('structYearSel');
    if(sys) sys.onchange=function(){ S.structYear=Number(sys.value); render(); };
    document.querySelectorAll('[data-structq]').forEach(function(b){
      b.onclick=function(){ gpTap(); S.structQ=Number(b.getAttribute('data-structq')); render(); };
    });
    var srt=document.getElementById('structRetry');
    if(srt) srt.onclick=function(){ S.structError[sKey]=''; render(); };
    bindStructArrange_();
    if(typeof bindSbTeam_==='function') bindSbTeam_();   // Team → Structure: the tree, read only (23-structure.js)
    var stb=document.getElementById('structStudentsBtn');
    if(stb) stb.onclick=function(){ gpTap(); if(S.structStudentsEdit===sKey){ S.structStudentsEdit=null; } else { var c0=S.structCache[sKey]; S.structStudentsDraft=Object.assign({}, (c0 && c0.plan && c0.plan.students) || {}); S.structStudentsEdit=sKey; } render(); };
    document.querySelectorAll('[data-stu]').forEach(function(sel){ sel.onchange=function(){ var id=sel.getAttribute('data-stu'); S.structStudentsDraft=S.structStudentsDraft||{}; if(sel.value) S.structStudentsDraft[id]=sel.value; else delete S.structStudentsDraft[id]; }; });
    var sts=document.getElementById('structStudentsCancel');
    if(sts) sts.onclick=function(){ S.structStudentsEdit=null; render(); };
    var stv=document.getElementById('structStudentsSave');
    if(stv) stv.onclick=function(){
      if(S.busy) return; S.busy=true; stv.disabled=true; stv.textContent=t('Saving…');
      run('saveStructurePlan',[S.auth.user,S.auth.pin,sCampus,sYear,sQ,S.structStudentsDraft||{}],function(d){
        S.busy=false;
        if(d && d.ok){ var c1=S.structCache[sKey]||{ doc:null, source:'none' }; c1.plan=d.plan; if(d.doc){ c1.doc=d.doc; c1.source='saved'; } S.structCache[sKey]=c1; S.structStudentsEdit=null; showMsg(gpT('Saved — students in Q{q} {year}',{q:sQ, year:sYear})); }
        else showMsg(t('Could not save'));
        render();
      }, function(){ S.busy=false; showMsg(t('Connection problem — try again.')); render(); });
    };
    var ssb=document.getElementById('structSaveBtn');
    if(ssb) ssb.onclick=function(){
      if(S.busy) return; S.busy=true; ssb.disabled=true; ssb.textContent=t('Saving…');
      run('saveStructure',[S.auth.user,S.auth.pin,sCampus,sYear,sQ],function(d){
        S.busy=false;
        if(d && d.ok){ S.structCache[sKey]={ doc:d.doc, source:'saved', plan:(S.structCache[sKey]||{}).plan }; showMsg(gpT('Saved — Q{q} {year} structure',{q:sQ, year:sYear})); }
        else showMsg(t('Could not save'));
        render();
      });
    };
  }

  document.querySelectorAll('[data-mentee]').forEach(function(c){
    c.onclick=function(){
      var id=c.getAttribute('data-mentee');
      run('getMenteeLogs',[S.auth.user,S.auth.pin,id],function(d){
        if(d.ok){
          S.mentee=d.mentee; S.menteeWeek=null; S.menteeLogs=d.logs; S.menteeGoals=d.goals||[];
          S.menteeProfile=d.profile; S.menteeCheckins=d.checkins||[]; S.menteeSupport=d.support||null; S.menteeLib=d.library||null;
          S.menteeHabits=d.habits||[]; S.menteeMinistry=d.ministry||null; S.menteeTrips=d.trips||null; S.menteeSmart=d.smartGoals||[];
          render();
        }
        else showMsg('Not available');
      });
    };
  });
  var mBack=document.getElementById('menteeBack'); if(mBack) mBack.onclick=function(){ S.mentee=null; S.menteeWeek=null; render(); };
  var mwp=document.getElementById('mWeekPrev'); if(mwp) mwp.onclick=function(){ gpTap(); S.menteeWeek=(S.menteeWeek||thisWeek())-1; render(); };
  var mwn=document.getElementById('mWeekNext'); if(mwn) mwn.onclick=function(){ gpTap(); S.menteeWeek=(S.menteeWeek||thisWeek())+1; render(); };
  var mwl=document.getElementById('mWeekLatest'); if(mwl) mwl.onclick=function(){ S.menteeWeek=null; render(); };
  document.querySelectorAll('[data-mweek]').forEach(function(b){ b.onclick=function(){ gpTap(); S.menteeWeek=Number(b.getAttribute('data-mweek')); render(); var nav=document.getElementById('mWeekNav'); if(nav) nav.scrollIntoView({ behavior:'smooth', block:'start' }); }; });
  document.querySelectorAll('[data-accept]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-accept');
      run('respondToMentorRequest',[S.auth.user,S.auth.pin,id,true],function(d){
        if(d.ok) S.mentorRequests=d.requests;
        run('getMyMentees',[S.auth.user,S.auth.pin],function(r){ if(r.ok) S.mentees=r.mentees; render(); });
      });
    };
  });
  document.querySelectorAll('[data-decline]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-decline');
      run('respondToMentorRequest',[S.auth.user,S.auth.pin,id,false],function(d){
        if(d.ok) S.mentorRequests=d.requests;
        render();
      });
    };
  });

  /* 1-on-1 requests, either direction of a mentor/mentee pair. */
  document.querySelectorAll('[data-gohealth]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='health'; if(b.getAttribute('data-gohealth')==='open'){ S.healthWeek=thisWeek(); S.weekForm=thisWeek(); } render(); };
  });
  document.querySelectorAll('[data-jumpgoals]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='week'; render(); };
  });
  document.querySelectorAll('[data-goprofile]').forEach(function(b){
    b.onclick=function(){ gpTap(); S.bellOpen=false; S.view='profile'; render(); };
  });
  /* ☕ opens the 1-on-1 sheet: a mentee fills in their check-in there before
     the request goes; a mentor can ask, or log one that already happened. */
  /* Mentorship: the dashboard's Mentor, My Home's card and Team all open the one page */
  document.querySelectorAll('[data-gomentorship]').forEach(function(b){ b.onclick=function(){ gpTap(); S.view='mentor'; S.mentee=null; render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-oohistall]').forEach(function(b){ b.onclick=function(){ S.ooHistAll=b.getAttribute('data-oohistall'); render(); }; });
  document.querySelectorAll('[data-oolog]').forEach(function(b){ b.onclick=function(){ gpTap(); ooGo_(null, b.getAttribute('data-oolog')); S.ooLogOpen=true; render(); var el=document.getElementById('ooLogHead'); if(el) el.scrollIntoView({ block:'start' }); }; });
  document.querySelectorAll('[data-oobegin]').forEach(function(b){ b.onclick=function(){ gpTap(); ooGo_(b.getAttribute('data-oobegin'), null, true); }; });
  var mpp=document.getElementById('mentorPickProfile'); if(mpp) mpp.onclick=function(){ S.view='profile'; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-request121]').forEach(function(b){
    b.onclick=function(){ gpTap(); ooGo_(null, b.getAttribute('data-request121'), false, b.getAttribute('data-ooas')); };
  });
  document.querySelectorAll('[data-ooopen]').forEach(function(b){
    b.onclick=function(){ gpTap(); ooGo_(b.getAttribute('data-ooopen')); };
  });
  bindOneOnOne_();
  document.querySelectorAll('[data-121accept]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-121accept');
      run('respondToOneOnOne',[S.auth.user,S.auth.pin,id,true],function(d){
        if(d.ok){ S.oneOnOnes=d.oneOnOnes; ooAfterAccept_(id); }
      });
    };
  });
  /* the one asked sets the day and time (that is the yes); either of the pair can move it later */
  document.querySelectorAll('[data-ooset]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-ooset'), d=(document.querySelector('[data-oodate="'+id+'"]')||{}).value||'', tm=(document.querySelector('[data-ootime="'+id+'"]')||{}).value||'';
      if(!d || !tm){ showMsg(t('Pick a day and a time')); return; }
      var accept=b.hasAttribute('data-ooaccept'); b.disabled=true;
      run(accept ? 'respondToOneOnOne' : 'setOneOnOneTime', accept ? [S.auth.user,S.auth.pin,id,true,d+'T'+tm] : [S.auth.user,S.auth.pin,id,d+'T'+tm],function(r){
        if(r && r.ok){ S.oneOnOnes=r.oneOnOnes; S.ooTimeEdit=null; var o=ooById_(id); showMsg(gpT('Set — {name} will get a notification',{name:String((o&&o.otherName)||'').split(' ')[0]})); if(accept) ooAfterAccept_(id); else render(); }
        else { b.disabled=false; showMsg(r && r.err==='bad_when' ? t('Pick a day from today on') : t('Could not save')); }
      });
    };
  });
  document.querySelectorAll('[data-oochange]').forEach(function(b){ b.onclick=function(){ S.ooTimeEdit=b.getAttribute('data-oochange'); render(); }; });
  document.querySelectorAll('[data-ooacceptwhen]').forEach(function(b){ b.onclick=function(){ ooAcceptSuggested_(b); }; });
  document.querySelectorAll('[data-121decline]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-121decline');
      run('respondToOneOnOne',[S.auth.user,S.auth.pin,id,false],function(d){
        if(d.ok){ S.oneOnOnes=d.oneOnOnes; render(); }
      });
    };
  });

  // profile
  var pb=document.getElementById('photoBtn'), pi=document.getElementById('photoInput');
  if(pb&&pi){ pb.onclick=function(){ pi.click(); }; pi.onchange=function(){ if(pi.files&&pi.files[0]) handlePhoto(pi.files[0]); }; }
  var dY=document.getElementById('debtY'), dN=document.getElementById('debtN');
  if(dY&&dN){ dY.onclick=function(){ S.profile=S.profile||{}; S.profile.debt=true; render(); }; dN.onclick=function(){ S.profile=S.profile||{}; S.profile.debt=false; render(); }; }
  var cc=document.getElementById('cltCancel');
  if(cc) cc.onclick=function(){
    cc.disabled=true;
    run('updateProfile',[S.auth.user,S.auth.pin,{cancelCltRequest:true}],function(d){
      if(d && d.ok){ S.profile=d.profile; render(); } else { cc.disabled=false; showMsg(t('Could not save')); }
    });
  };
  var sp=document.getElementById('saveProfBtn');
  if(sp) sp.onclick=function(){
    var payload={
      name:document.getElementById('p_name').value.trim(),
      email:document.getElementById('p_email').value.trim(),
      role:document.getElementById('p_role').value.trim(),
      staffType:document.getElementById('p_type').value,
      sex:(document.getElementById('p_sex')||{}).value||'',
      country:countryValue('p_country'),
      mentorId:document.getElementById('p_mentor').value,
      phone:document.getElementById('p_phone').value.trim(),
      joined:document.getElementById('p_joined').value.trim(),
      debt:S.profile&&S.profile.debt?true:false
    };
    if(document.getElementById('profPlace')){   // only what changed: saving a phone number moves nobody
      if(document.getElementById('p_dept')){ var np=minSelValue_('p_ministry','p_dept'), nd=document.getElementById('p_dept').value;
        if(nd && (nd!==(S.me.dept||'') || np.ministry!==(S.me.ministry||'') || (np.cdKind!==undefined && np.cdKind!==(myCdKind_()||'')))){ payload.dept=nd; payload.ministry=np.ministry; if(np.cdKind!==undefined) payload.cdKind=np.cdKind; } }
    } else if(document.getElementById('p_dept')){   // the steps after sign-up
      payload.campus=document.getElementById('p_campus').value; payload.dept=document.getElementById('p_dept').value;
      payload.ministry=minSelValue_('p_ministry','p_dept').ministry;
      payload.ministries=[].map.call(document.querySelectorAll('[data-pmin]:checked'), function(c){ return c.getAttribute('data-pmin'); });
      var pk=minSelValue_('p_ministry','p_dept'); if(pk.cdKind!==undefined) payload.cdKind=pk.cdKind;
    }
    sp.disabled=true; sp.textContent=t('Saving…');
    run('updateProfile',[S.auth.user,S.auth.pin,payload],function(d){
      if(d.ok){
        // merged, not replaced: updateProfile sends the public card, which has no
        // isAdmin / hr / portal flags — replacing S.me dropped the Admin menu until a reload
        S.me=Object.assign({}, S.me, d.staff); S.profile=d.profile; saveStaffCard();
        showMsg(d.cltPending ? (((d.profile||{}).cltRequest||{}).dept ? gpT('Saved. Your move to {title} is waiting for an admin to approve it.',{title:cltRequestTitle_(d.profile.cltRequest)}) : t('Saved. Your move to Campus Leadership is waiting for an admin to approve it.')) : 'Profile saved');
        orgLoad_();   // a new title (Campus Leadership) shows on the charts
        // Ministry may have changed, so re-pull the KPI set for the new one.
        run('getMyMinistry',[S.auth.user,S.auth.pin],function(mn){ if(mn.ok) S.ministry=mn; render(); });
        run('teamRoster',[S.auth.user,S.auth.pin],function(r){S.roster=Array.isArray(r)?r:[];render();});
      }
      else {
        sp.disabled=false; sp.textContent=t('Save profile');
        showMsg(d && d.err==='email_taken' ? 'There’s already a profile with that email'
          : d && d.err==='bad_email' ? 'That doesn’t look like a real email address'
          : 'Could not save');
      }
    });
  };
  var pinBtn=document.getElementById('pinBtn');
  if(pinBtn) pinBtn.onclick=function(){
    var np=document.getElementById('p_newpin').value.trim();
    if(!/^\d{4}$/.test(np)){ showMsg('PIN must be 4 digits'); return; }
    run('changePin',[S.auth.user,S.auth.pin,np],function(d){
      if(d.ok){ S.auth.pin=np; lsSet('gp-staff',JSON.stringify(S.auth)); showMsg('PIN updated'); }
      else showMsg('Could not update PIN');
    });
  };
  var lo=document.getElementById('logoutBtn'); if(lo) lo.onclick=logout;
}

/* The old dashboard (index.html) is gone (Oct 2026): numbers are recorded on My
   Ministry, and Base shows the figures. What used to open it opens Base. */
function gpGo(p){
  if(p==='teams'){ window.location.href='teams.html'; return; }
  if(!S.me) gpEnterGuest_();
  S.menuOpen=false; renderMenu(); S.view='base'; render(); window.scrollTo(0,0);
}

/* Promise flavour of run() for the refresh gesture. Always resolves, even on a
   failed request — otherwise a dropped connection would leave the spinner
   turning forever. */
function runP(fn, args){
  if(S.student){ return new Promise(function(res){ run(fn, args, function(d){ res(d||null); }, function(){ res(null); }); }); }
  return fetch('/.netlify/functions/api', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ fn:fn, args:args })
  }).then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; });
}

function refreshAll(){
  if(!S.me) return Promise.resolve();
  if(S.teamApp) return new Promise(function(res){ run('getMyBoot',[S.auth.user, S.auth.pin], function(d){ if(d && d.ok && d.teamApp) teamAppApply_(d); S.schedData=null; render(); res(); }, function(){ res(); }); });
  if(S.board){ S.orgLoading=false; orgLoad_(); if(S.bd && S.bd.ov) bdLoad_(true); return gpGuestLoadBase_(); }   // pull to refresh: the board's Overview again too
  if(S.guest) return gpGuestLoadBase_();
  var u=S.auth.user, k=S.auth.pin;
  if(gpTasksApp_()) return runP('getTasksBoot',[u,k,gpTaCalFrom_()]).then(function(d){ if(d && d.ok){ S.me=d.staff; S.profile=d.profile||{}; applyBoot(d); } });   // the tasks app: its own boot again
  if(S.student) return runP('getMyBoot',[u,k]).then(function(d){ if(d && d.ok && d.student){ S.me=d.staff; S.profile=d.profile||{}; applyBoot(d); } });
  /* one call, the same one an open makes (Dec 2026, Uriah: "our Netlify credits are burning too fast"): a pull used to
     ask ten things one by one — the roster twice over, each with everyone's photo — where getMyBoot answers them all */
  S.whosAt=0; S.calHome=null; gpKeepDrop_('who:'); gpKeepDrop_('cal:');   // a pull means "fresh": who's here and Coming up ask again
  return runP('getMyBoot',[u,k]).then(function(d){ if(d && d.ok){ S.me=d.staff; S.profile=d.profile||{}; applyBoot(d); } }).then(function(){ render(); });
}

/* ---- pulling down also brings in a new version of the app (Oct 2026) ----
   Uriah: "fix the refresh pull down to bring the updated version". The data
   always refreshed; the page itself did not — an app on an iPhone's home screen
   can sit in memory for days running yesterday's code. So the page notes which
   version it started on (the ETags of teams.html, km.js and library.js, read
   with HEAD: a few hundred bytes, never through the service worker), and a pull
   asks again. Anything changed → it reloads, back to the same tab, telling the
   worker to wait for the network instead of the 4-second offline copy (sw.js,
   ?fresh). If the page itself came from the offline copy (the worker leaves a
   note in the gp-meta cache), the first pull that reaches the server reloads. */
/* the page and its code (teams/*) — a change to any of them is a new version */
var GP_VER_FILES=['teams.html','teams/teams.css','teams/01-core.js','teams/02-goals-okrs.js','teams/03-library-org.js','teams/04-ministry-strengths.js','teams/66-cafeday.js','teams/05-admin-hr.js','teams/06-numbers-contract.js','teams/07-health-leave.js','teams/08-team-profile.js','teams/09-finance.js','teams/10-review360.js','teams/12-tasks.js','teams/13-calendar.js','teams/15-khmer.js','teams/16-dts.js','teams/17-tests.js','teams/18-library-plus.js','teams/19-ux.js','teams/20-game.js','teams/21-voice.js','teams/22-setup.js','teams/23-structure.js','teams/24-school.js','teams/25-intercession.js','teams/26-worship.js','teams/27-meeting.js','teams/28-rocks.js','teams/24-school.js','teams/11-bind-boot.js','finance.js','km.js','library.js', 'teams/29-report.js', 'teams/30-boardroom.js','teams/31-today.js','teams/32-kitchen.js','teams/33-pip.js','teams/34-myfinance.js','teams/35-worshiphub.js','teams/36-outreach.js','teams/37-bible.js','bible-plans.js','teams/38-srmin.js','teams/39-jobs.js','teams/40-rota.js','teams/41-mbook.js','teams/42-tour.js','teams/43-teamapp.js','teams/46-cninvite.js','teams/47-invite.js','teams/48-call.js','teams/51-churches.js','teams/50-cafeev.js','teams/49-evhub.js','teams/45-coach.js','teams/44-localout.js','teams/52-hospfin.js','teams/53-ydcfin.js','teams/54-lifegame.js','teams/55-uofn.js','teams/56-home.js','teams/57-taskwins.js','teams/58-vision.js','teams/59-beta.js','teams/60-homew.js','teams/61-featureuse.js','teams/62-students.js','teams/63-dtscoach.js','teams/64-stuapp.js','teams/65-ops.js','teams/67-govreport.js','teams/68-huntevent.js','teams/69-rocktasks.js','teams/70-problems.js','teams/71-projects.js','teams/72-deptmeet.js', 'teams/73-scorecheck.js', 'teams/74-somd.js','teams/75-learn.js', 'teams/76-media.js', 'teams/77-tech.js','teams/78-hrdash.js','teams/79-cnight.js','teams/80-churchp.js','teams/86-sports.js','teams/87-deptlook.js','teams/88-teach.js', 'teams/89-workscore.js','teams/90-gptabs.js','teams/91-motion.js','teams/84-prayhub.js','teams/93-praywords.js','teams/94-gptodo.js','teams/95-guide.js','teams/94-l10.js','teams/83-cuhome.js','teams/82-teamhub.js','teams/81-scorecard.js','teams/85-schoolhome.js','socials.js'];
if(gpTasksApp_()) GP_VER_FILES=['tasks.html'].concat(GP_VER_FILES.slice(1));   // the tasks app's page is tasks.html
/* On the site the page names every file by its contents (scripts/stamp-assets.mjs: file?v=<hash>), so a change to any of
   them is a change to the page itself — one HEAD, not one a file (Dec 2026, Netlify's bill: ~55 requests every open). */
if(document.querySelector('script[src*="?v="]')) GP_VER_FILES=[GP_VER_FILES[0]];
var gpVerBase=null, gpVerStale=false;
function gpVerSig_(){
  return Promise.all(GP_VER_FILES.map(function(f){
    return fetch(f+'?ver='+Date.now(), { method:'HEAD', cache:'no-store' }).then(function(r){
      var e=r.ok && (r.headers.get('etag') || r.headers.get('last-modified'));
      if(!e) throw new Error('no version');
      return String(e).replace(/^W\//,'').replace(/"/g,'').split('-')[0];   // Netlify adds -df etc. per encoding
    });
  })).then(function(a){ return a.join('|'); });
}
function gpVerInit_(){
  try {
    if(window.caches) caches.open('gp-meta').then(function(c){
      return c.match('served-from-cache').then(function(r){
        if(!r) return;
        return r.text().then(function(at){ if(Date.now()-Number(at) < 5*60*1000) gpVerStale=true; return c.delete('served-from-cache'); });
      });
    }).catch(function(){});
  } catch(e){}
  /* not while the page is still loading: on a slow connection two dozen HEADs would queue beside the
     fresh boot. A second after it has landed (S.bootStale over, the person known), or 6s at most. */
  var waited=0, go=function(){ gpVerSig_().then(function(sig){ if(!gpVerBase) gpVerBase=sig; }, function(){}); };
  (function wait(){ if((!S.bootStale && S.me) || waited>=6000) setTimeout(go, 1000); else { waited+=300; setTimeout(wait, 300); } })();
}
function gpNewVersion_(){
  var check=gpVerSig_().then(function(sig){
    if(gpVerStale) return true;
    if(!gpVerBase){ gpVerBase=sig; return false; }
    return sig!==gpVerBase;
  }, function(){ return false; });
  // never hold the pull up for long on a slow connection
  return Promise.race([check, new Promise(function(res){ setTimeout(function(){ res(false); }, 3500); })]);
}
function gpReloadForUpdate_(){
  showMsg(t('Updating to the latest version…'));
  try { if(S.me && !S.guest) sessionStorage.setItem('gp-resume', S.view||''); } catch(e){}
  try { navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(function(r){ if(r) r.update(); }).catch(function(){}); } catch(e){}
  var q=new URLSearchParams(location.search||''); q.set('fresh', String(Date.now()));
  setTimeout(function(){ location.replace(location.pathname+'?'+q.toString()); }, 250);
  return new Promise(function(){});   // the spinner stays until the new page is up
}
function gpPullRefresh_(){
  return gpNewVersion_().then(function(newer){
    return newer ? gpReloadForUpdate_() : refreshAll();
  });
}
/* the ?fresh= a reload asked for has done its job — keep the address clean */
try { if(/[?&]fresh=/.test(location.search)){ var gq=new URLSearchParams(location.search); gq.delete('fresh'); history.replaceState(null,'',location.pathname+(gq.toString()?'?'+gq.toString():'')+location.hash); } } catch(e){}
gpVerInit_();

/* Shared with the dashboard — see gpPullToRefresh in rollup.js. The staff page
   also sits out the gesture while nobody is logged in. */
gpPullToRefresh(function(){ return gpPullRefresh_(); }, { blocked: function(){ return !S.me; } });

/* ---- the bottom bar and the on-screen keyboard ----
   iOS does not shrink the page for the keyboard: it only shrinks what is
   visible. A position:fixed bottom bar stays pinned to the bottom of the
   full-height page, so while someone types into a box (numbers, goals,
   notes…) and scrolls, the bar floats over the middle of what they can see —
   and when the keyboard goes away, iOS sometimes leaves it stuck there until
   the page is laid out again. Reported as the bar "getting stuck on the page,
   randomly blocking the middle of the page at different parts".

   So, on touch screens: while the keyboard is actually up — a field that
   brings one up has focus AND the visible area has shrunk for it — the bar
   is hidden (body.kbOpen). Both halves matter: focus alone is not enough (an
   iPad with a hardware keyboard never shows one; Android's back button
   closes the keyboard but leaves the field focused, and the bar must come
   back then), and a shrink alone is not either (the browser's own toolbars
   move). When it comes back, the scroll position is re-set to itself, which
   makes WebKit recompute where fixed things belong. */
(function gpKeyboardWatch(){
  var vv = window.visualViewport;
  if(!vv || !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
  var NO_KB = { checkbox:1, radio:1, button:1, submit:1, reset:1, range:1, file:1, color:1, image:1, hidden:1 };
  var KB_MIN = 120;                         // a keyboard takes far more than any toolbar
  function bringsKeyboard(el){
    if(!el || el === document.body) return false;
    if(el.isContentEditable) return true;
    var tag = el.tagName;
    if(tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return tag === 'INPUT' && !NO_KB[(el.type || 'text').toLowerCase()];
  }
  /* a nudge of one pixel and back: scrolling to where the page already is can be skipped by WebKit, and then fixed things
     (the bottom bar) stay where a keyboard or a photo / file picker left them — halfway up the screen (Dec 2026) */
  function settle(){ var x = window.pageXOffset, y = window.pageYOffset; window.scrollTo(x, y > 0 ? y - 1 : y + 1); window.scrollTo(x, y); }
  function settleSoon(){ settle(); setTimeout(settle, 350); setTimeout(settle, 900); }
  /* how much of the page the keyboard covers, as --kb on <html>: the bottom sheets (.gtSheet, .schedSheet)
     sit that much higher and shrink to fit above it (Andrew, Oct 2026: "the keyboard covers the name"
     — a fixed sheet at bottom:0 stays put under the keyboard, since the page itself does not shrink) */
  function kbVar(up){
    var kb = up ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
    document.documentElement.style.setProperty('--kb', kb + 'px');
    /* and what is really on screen, for a pop-up that sits at the TOP of it (GP Tasks' add-a-task, 90-gptabs.js): where the
       visible part starts and how tall it is. iPhone slides the page under the keyboard, so the top of the page isn't the top of the screen */
    document.documentElement.style.setProperty('--vvTop', (up ? Math.max(0, Math.round(vv.offsetTop)) : 0) + 'px');
    if(up) document.documentElement.style.setProperty('--vvH', Math.round(vv.height) + 'px'); else document.documentElement.style.removeProperty('--vvH');
  }
  var full = vv.height, width = vv.width, settleNext = false, shrunk = false;
  function update(){
    if(Math.abs(vv.width - width) > 1){ width = vv.width; full = vv.height; shrunk = false; }   // the phone was turned
    if(vv.height > full) full = vv.height;
    /* the screen came back to full size after something took a big part of it (a keyboard, a picker) — whatever had focus */
    if(vv.height < full - KB_MIN) shrunk = true;
    else if(shrunk && vv.height >= full - 2){ shrunk = false; if(!document.body.classList.contains('kbOpen')) settleSoon(); }
    var up = bringsKeyboard(document.activeElement) && vv.height < full - KB_MIN;
    kbVar(up);
    var was = document.body.classList.contains('kbOpen');
    if(up && !was) document.body.classList.add('kbOpen');
    else if(!up && was){
      document.body.classList.remove('kbOpen');
      /* the keyboard is still sliding away: settle now, after its animation,
         and once more on the resize that ends it — only then, never on an
         ordinary resize, which would stop a momentum scroll dead */
      settle(); setTimeout(settle, 350); settleNext = true;
    } else if(settleNext && !up){ settleNext = false; settle(); }
  }
  /* iPhone (a Home Screen app above all) sometimes leaves the page's own frame shorter than the screen after a keyboard, a share
     sheet, a copy prompt or a picker closes: everything fixed to the bottom (the tab bar, the round +, the sheets) then floats
     halfway up with the page showing under it (Dec 2026, Uriah: "fix this permanently across the whole app"). What the phone
     really shows is the visual viewport, so --vvShift is how far below the page's frame the screen's bottom is, and those
     things are moved down by it (teams.css) — and the page is nudged so WebKit sets its frame right. */
  /* Never while the page is being dragged or is still moving (Dec 2026, Uriah: "it shakes when you pull it all the way up
     from the bottom"): during iPhone's bounce past the bottom the screen's bottom reads below the frame for a moment, and
     moving the bar and nudging the page then fought the bounce. A frame really left short stays short once all is still. */
  var shiftWas = 0, shiftRaf = 0, shiftT = 0, movedAt = 0, touching = false, touchAt = 0, STILL_MS = 260, HOLD_MS = 600, pendSh = 0, pendAt = 0;
  function overscrolled(){
    var y = window.pageYOffset, max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return y < -1 || y > max + 1;
  }
  /* Still stuck in the middle now and then (Dec 2026, Uriah): sometimes iPhone gets BOTH numbers wrong after a keyboard — the frame and the
     visible part each read keyboard-short — so there was nothing to compare. So the bar itself is measured (where it is really drawn), and its
     place is the lower of: the bottom of what is visible, and, on an iPhone with nothing being typed in, the tallest this screen has been held this
     way round (tallH) once the reading is a keyboard short of it — a browser's own toolbars are never that tall. */
  var IOS = !!(window.CSS && CSS.supports && CSS.supports('-webkit-touch-callout', 'none')), tallH = window.innerHeight, tallW = window.innerWidth, SHORT_MIN = 150;
  function vvMeasure(){
    if(document.body.classList.contains('kbOpen') || (vv.scale||1) > 1.02) return 0;
    if(Math.abs(window.innerWidth - tallW) > 1){ tallW = window.innerWidth; tallH = window.innerHeight; }
    if(window.innerHeight > tallH) tallH = window.innerHeight;
    var want = vv.offsetTop + vv.height, nav = document.querySelector('nav.bottom'), r = nav && window.innerWidth < 900 ? nav.getBoundingClientRect() : null, at = r && r.height ? r.bottom - shiftWas : window.innerHeight;
    if((window.gpIosTest_ || IOS) && tallW < 700 && !bringsKeyboard(document.activeElement) && tallH - want >= SHORT_MIN) want = tallH;
    return Math.max(0, Math.round(want - at));
  }
  function vvShift(force){
    shiftRaf = 0;
    var sh = vvMeasure();
    if(sh < 8) sh = 0;
    if(sh === shiftWas) return;
    /* and only a reading that holds: the same number for HOLD_MS, with the page inside its own range — iPhone doesn't always
       send scroll events while it springs back, so "nothing moved lately" alone let the bar jump mid-bounce (Dec 2026) */
    if(!sh){ pendSh = 0; }
    else if(force !== true){
      if(sh !== pendSh){ pendSh = sh; pendAt = Date.now(); }
      if((touching && Date.now() - touchAt < 4000) || Date.now() - movedAt < STILL_MS || overscrolled() || Date.now() - pendAt < HOLD_MS){ vvShiftLater(); return; }
    }
    shiftWas = sh; document.documentElement.style.setProperty('--vvShift', sh + 'px'); if(sh) settleSoon();
  }
  function vvShiftLater(){ clearTimeout(shiftT); shiftT = setTimeout(function(){ vvShift(); }, STILL_MS); }
  function vvShiftSoon(){ if(!shiftRaf) shiftRaf = requestAnimationFrame(vvShift); }
  function vvMoved(){ movedAt = Date.now(); vvShiftSoon(); }
  /* touchAt: if the page is redrawn under a finger its touchend never reaches the document — a touch that has said nothing for four seconds is over */
  document.addEventListener('touchstart', function(){ touching = true; touchAt = Date.now(); }, { passive:true, capture:true });
  document.addEventListener('touchmove', function(){ touchAt = Date.now(); }, { passive:true, capture:true });
  function touchOff(e){ if(!e.touches || !e.touches.length){ touching = false; movedAt = Date.now(); setTimeout(vvShiftSoon, 700); } }   // and every tap looks again, so it can't stay stuck
  document.addEventListener('touchend', touchOff, { passive:true, capture:true });
  document.addEventListener('touchcancel', touchOff, { passive:true, capture:true });
  window.gpVvShift_ = function(){ vvShift(true); };
  vv.addEventListener('resize', vvShiftSoon); vv.addEventListener('scroll', vvMoved);
  window.addEventListener('resize', vvShiftSoon); window.addEventListener('scroll', vvMoved, { passive:true });
  document.addEventListener('focusout', function(){ setTimeout(vvShiftSoon, 400); setTimeout(vvShiftSoon, 1000); });
  window.addEventListener('focus', function(){ setTimeout(vvShiftSoon, 60); setTimeout(vvShiftSoon, 600); });
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') setTimeout(vvShiftSoon, 120); });
  vv.addEventListener('resize', update);
  vv.addEventListener('scroll', function(){ if(document.body.classList.contains('kbOpen')) kbVar(true); });   // the page slid under the keyboard
  document.addEventListener('focusin', function(e){ setTimeout(update, 0);
    /* a box inside a sheet: once the keyboard is up, bring it into the sheet's view */
    var el = e.target; if(el && el.closest && el.closest('.gtSheet, .schedSheet')) setTimeout(function(){ if(document.activeElement === el && document.body.classList.contains('kbOpen')) { try { el.scrollIntoView({ block:'nearest' }); } catch(x){} } }, 350);
  });
  /* focus moving to the next box is a focusout then a focusin: wait a beat so
     the bar does not flash up between two fields */
  document.addEventListener('focusout', function(){ setTimeout(update, 60); });
  /* back from a photo or file picker (Read my transcript, a photo, a document): it may never resize the page we can see */
  document.addEventListener('change', function(e){ var t = e.target; if(t && t.tagName === 'INPUT' && t.type === 'file') settleSoon(); }, true);
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') setTimeout(function(){ update(); settleSoon(); }, 60); });
  window.addEventListener('pageshow', function(){ setTimeout(settleSoon, 60); });
})();
gpSelectNumberOnFocus();   // tapping a number box types over it, rather than beside the 0
gpInstallPrompt();

/* The offline copy of the page (sw.js). Not under a test browser unless the
   test asks for it: a worker serving cached files would quietly change what
   every other test is testing. */
(function(){
  try {
    if(!('serviceWorker' in navigator)) return;
    if(navigator.webdriver && !lsGet('gp-sw-test')) return;
    window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
  } catch(e){}
})();
/* back from Google's page: take the token out of the address before anything else reads it (or, for the tasks app, go on to it) */
/* and an admin's one-time sign-in link (?signin=) signs them in instead of the boot */
var _signLink=signLinkTake_();
if(gglRedirectTake_()!=='away'){ if(_signLink) signLinkUse_(_signLink); else { boot(); gglRedirectFinish_(); } }
