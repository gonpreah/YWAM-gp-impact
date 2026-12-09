/* ==================== Performance improvement plans (Nov 2026, Uriah) ====================
   "When people we're mentoring are having an issue, we can put them on a PIP where we don't see improvement,
   and then they can kind of evaluate that improvement, and … understand that if they don't improve, that then
   they have to go home." A plan is made by the person's mentor (or HR / an admin) from Mentorship, shared with
   the person, read and acknowledged by them, rated by them goal by goal, checked in on by its leaders on a
   rhythm, and closed: improved, extended, or not improved — they go home.
   Server: api.js "Performance improvement plans" (pipList / pipSave / pipShare / pipAck / pipSelf / pipCheckin /
   pipClose / pipDelete). The boot carries only a glance (S.pipGlance: my own open plan, how many I lead); the
   list loads when Mentorship or a plan is opened and there is something to show (pipNeedLoad_).
   Who sees a plan: the person (once shared), its maker, their current approved mentor, HR and admins. */

var PIP_RATE = [['met','Met'],['progress','Making progress'],['not','Not yet']];
var PIP_RATE_EMO = { met:'✅', progress:'🌱', not:'⏳' };

function pipOn_(){ return !!(S.me && S.auth && S.auth.user && !S.guest && !S.student && !S.board && !S.demo); }
function pipHr_(){ return !!(S.me && (S.me.isAdmin || (S.me.hrTeam!==undefined ? S.me.hrTeam : S.me.hr))); }   // the HR team itself: Campus Leadership has HR's pages but the plans' own rule (pipClFor_)
/* Campus Leadership on the person's own campus: the Campus Directors, and the director of the person's department
   (the server's pipClOf_). */
function pipClFor_(r){ return !!(S.me && r && r.id!==S.me.id && S.me.dept===BL_DEPT && r.campus===S.me.campus && (S.me.ministry==='Campus Director' || (!!r.dept && S.me.ministry===r.dept))); }
/* Whom I may start a plan for, beyond my own mentees (HR and admins anyone on staff). */
function pipStartable_(){ return (S.roster||[]).filter(function(r){ return r.id!==S.me.id && (pipHr_() || pipClFor_(r)); }); }
/* Load the full list only when the glance says there is something, or someone may start one here. */
function pipNeedLoad_(){
  if(!pipOn_() || S.pips || S.pipLoading || S.pipErr) return false;
  if(S.view==='pip') return true;
  var g=S.pipGlance||{};
  return !!(g.mine || g.led);
}
function pipLoad_(){
  if(!pipOn_() || S.pipLoading) return;
  S.pipLoading=true; S.pipErr='';
  run('pipList',[S.auth.user,S.auth.pin],function(d){ S.pipLoading=false; if(d && d.ok) pipTake_(d); else S.pipErr=(d && d.err)||'error'; render(); },
    function(e){ S.pipLoading=false; S.pipErr=String(e && e.message || e || 'error'); render(); });
}
function pipTake_(d){ S.pips=d; if(d.glance) S.pipGlance=d.glance; }
function pipAll_(){ var P=S.pips||{}; return (P.mine||[]).concat(P.lead||[]); }
function pipById_(id){ return pipAll_().filter(function(p){ return p.id===id; })[0] || null; }
function pipIsOpen_(p){ return p && (p.status==='draft' || p.status==='active' || p.status==='extended'); }
function pipLive_(p){ return p && (p.status==='active' || p.status==='extended'); }
function pipToday_(){ return (S.pips && S.pips.today) || todayStr(); }
function pipDaysTo_(iso){ var a=new Date(pipToday_()+'T00:00:00Z'), b=new Date(String(iso)+'T00:00:00Z'); return Math.round((b-a)/86400000); }
function pipAddDays_(iso, n){ var d=new Date(String(iso)+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function pipDate_(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||''))) return '';
  var d=new Date(iso+'T00:00:00');
  try { return d.toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', { day:'numeric', month:'short', year:'numeric' }); } catch(e){ return iso; }
}
function pipStatusText_(p){
  return { draft:t('Draft — not shared yet'), active:t('Active'), extended:t('Extended'), improved:t('Improved — closed'), ended:t('Not improved — ended') }[p.status] || p.status;
}
function pipStatusHtml_(p){ return '<span class="pipStatus s-'+esc(p.status)+'">'+esc(pipStatusText_(p))+'</span>'; }
function pipLeftText_(p){
  if(!pipIsOpen_(p)) return '';
  var n=pipDaysTo_(p.end);
  return n>1 ? gpT('{n} days left',{n:n}) : n===1 ? t('1 day left') : n===0 ? t('Ends today') : t('The end date has passed');
}
function pipEveryText_(e){ return e==='2weeks' ? t('Check-ins every two weeks') : t('Check-ins every week'); }
function pipConsequence_(p){
  return p.consequence || gpT('If these goals are not met by {date}, your time on staff at YWAM GP will end and you will go home. We want you to succeed, and we will walk with you through this.',{date:pipDate_(p.end)});
}
function pipRateText_(r){ for(var i=0;i<PIP_RATE.length;i++) if(PIP_RATE[i][0]===r) return t(PIP_RATE[i][1]); return ''; }
function pipRateHtml_(r){ return r ? '<span class="pipRate r-'+esc(r)+'">'+PIP_RATE_EMO[r]+' '+esc(pipRateText_(r))+'</span>' : '<span class="pipRate none">—</span>'; }
function pipLastLead_(p, gid){ var c=(p.checkins||[]).slice().sort(function(a,b){ return a.date<b.date?1:-1; }); for(var i=0;i<c.length;i++) if(c[i].ratings && c[i].ratings[gid]) return c[i].ratings[gid]; return ''; }

/* ---------- ways in ---------- */
function pipOpen_(id){ S.view='pip'; S.pipId=id; S.pipForm=null; S.pipCk=null; S.pipCloseKind=''; S.mentee=null; render(); window.scrollTo(0,0); }
function pipStart_(staffId){
  S.view='pip'; S.pipId=null; S.pipCk=null; S.pipCloseKind='';
  S.pipForm={ staffId:staffId, concern:'', goals:[{text:'',measure:'',support:''}], days:60, end:pipAddDays_(pipToday_(), 60), every:'week', consequence:'' };
  render(); window.scrollTo(0,0);
}
function pipEdit_(p){
  S.pipForm={ id:p.id, staffId:p.staffId, concern:p.concern, goals:p.goals.map(function(g){ return {id:g.id, text:g.text, measure:g.measure, support:g.support}; }),
    days:0, start:p.start, end:p.end, every:p.every, consequence:p.consequence||'' };
  render(); window.scrollTo(0,0);
}

/* A mentee's page (Mentorship → a person): their plan, or a way to start one. */
function pipMenteeCardHtml_(m){
  if(!pipOn_() || !m) return '';
  var first=String(m.name||'').split(' ')[0];
  var open=pipAll_().filter(function(p){ return p.staffId===m.id && pipIsOpen_(p); })[0];
  var past=pipAll_().filter(function(p){ return p.staffId===m.id && !pipIsOpen_(p); });
  var h='<div class="card pipCard" id="pipMentee"><div class="pipHead">📋 '+esc(t('Performance improvement plan'))+'</div>';
  if(S.pipLoading && !S.pips) h+='<p class="sub" style="margin:6px 0">'+esc(t('Loading…'))+'</p>';
  else if(open){
    h+='<div class="pipLine">'+pipStatusHtml_(open)+' <span class="pmeta">'+esc(pipDate_(open.start))+' → '+esc(pipDate_(open.end))+(pipLeftText_(open)?' · '+esc(pipLeftText_(open)):'')+'</span></div>'+
      '<button class="btn" style="margin:8px 0 0" data-gopip="'+esc(open.id)+'">'+esc(t('Open'))+'</button>';
  } else {
    h+='<p class="sub" style="margin:4px 0 8px">'+esc(t('For when things aren’t improving: clear goals, the help you’ll give, check-ins, and a clear end date.'))+'</p>'+
      '<button class="btn ghost" style="margin:0" id="pipStartMentee" data-pipstart="'+esc(m.id)+'">'+esc(gpT('Start a plan for {name}',{name:first}))+'</button>';
  }
  if(past.length) h+='<div class="pipPast">'+past.map(function(p){ return '<button class="linkbtn inline" data-gopip="'+esc(p.id)+'">'+esc(pipDate_(p.start))+' · '+esc(pipStatusText_(p))+'</button>'; }).join('')+'</div>';
  return h+'</div>';
}

/* The Mentorship page: my own plan on top; the plans I lead below. */
function pipMineTopHtml_(){
  if(!pipOn_()) return '';
  var g=S.pipGlance||{}, p=(S.pips && (S.pips.mine||[]).filter(pipLive_)[0]) || null;
  if(!p && !g.mine) return '';
  var id=p ? p.id : g.mine.id, acked=p ? !!p.ack : g.mine.acked, end=p ? p.end : g.mine.end;
  return '<div class="card pipCard pipMine" id="pipMineTop"><div class="pipHead">📋 '+esc(t('Your improvement plan'))+'</div>'+
    '<p class="sub" style="margin:4px 0 8px">'+esc(acked ? gpT('It runs until {date}. Rate your own progress as you go.',{date:pipDate_(end)}) : t('Please read it and let your leader know you understand it.'))+'</p>'+
    '<button class="btn" style="margin:0" data-gopip="'+esc(id)+'">'+esc(t('Open my plan'))+'</button></div>';
}
function pipLeadListHtml_(){
  if(!pipOn_()) return '';
  var g=S.pipGlance||{}, starts=pipStartable_(), hr=starts.length>0;
  if(!g.led && !hr && !(S.pips && (S.pips.lead||[]).length)) return '';
  var lead=(S.pips && S.pips.lead) || [];
  var open=lead.filter(pipIsOpen_), closed=lead.filter(function(p){ return !pipIsOpen_(p); });
  var h='<h3>📋 '+esc(t('Improvement plans you lead'))+(open.length?' <small>· '+open.length+'</small>':'')+'</h3><div class="card" id="pipLead">';
  if(S.pipLoading && !S.pips) h+='<p class="sub" style="margin:6px 0">'+esc(t('Loading…'))+'</p>';
  else if(S.pipErr && !S.pips) h+='<p class="sub" style="margin:6px 0">'+esc(S.pipErr)+'</p><button class="btn ghost" style="margin:0" id="pipRetry">'+esc(t('Try again'))+'</button>';
  else if(!open.length) h+='<p class="sub" style="margin:4px 0">'+esc(t('No open plans. Start one from the page of someone you mentor.'))+'</p>';
  open.forEach(function(p){ h+=pipRowHtml_(p); });
  if(closed.length) h+='<details class="pipFold"><summary>'+esc(gpT('Closed plans · {n}',{n:closed.length}))+'</summary>'+closed.map(pipRowHtml_).join('')+'</details>';
  if(hr){
    var people=starts.slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); })
      .map(function(r){ return { id:r.id, name:r.name, sub:t(r.ministry||r.dept||''), first:r.campus===S.me.campus, group:'' }; });
    h+='<details class="pipFold" id="pipHrStart"'+(S.pipHrOpen?' open':'')+'><summary>'+esc(t('Start a plan for someone on staff'))+'</summary>'+
      ppickHtml_({ key:'pip', people:people, placeholder:t('Type a name…'), onPick:function(id){ S.pipHrOpen=false; pipStart_(id); } })+'</details>';
  }
  return h+'</div>';
}
function pipRowHtml_(p){
  return '<button class="row pipRow" data-gopip="'+esc(p.id)+'">'+avatarHtml(p.person,'sm')+
    '<span class="rowName"><strong>'+esc(p.person.name)+'</strong><div class="pmeta">'+esc(pipStatusText_(p))+' · '+esc(pipDate_(p.start))+' → '+esc(pipDate_(p.end))+(pipLeftText_(p)?' · '+esc(pipLeftText_(p)):'')+'</div></span><span class="ooChev">›</span></button>';
}

/* ---------- the bell ---------- */
function pipNotifItems_(){
  var out=[], g=S.pipGlance; if(!pipOn_() || !g || !g.mine) return out;
  var btn='<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gopip="'+esc(g.mine.id)+'">'+esc(t('Open'))+'</button>';
  if(!g.mine.acked) out.push({ when:todayStr(), text:'📋 '+t('Your improvement plan is waiting for you to read it'), actions:btn });
  else if(g.mine.selfDue) out.push({ when:todayStr(), text:'📋 '+t('Time to rate your own progress on your improvement plan'), actions:btn });
  return out;
}
function bindGoPip_(sel){
  document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(){ gpTap(); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); pipOpen_(b.getAttribute('data-gopip')); }; });
}

/* ---------- the plan page ---------- */
function pipPageHtml_(){
  var back='<button class="linkbtn" id="pipBack" style="text-align:left;text-decoration:none">← '+esc(t('Mentorship'))+'</button>';
  if(S.pipForm) return back+pipFormHtml_();
  var p=pipById_(S.pipId);
  if(!p){
    if(S.pipLoading || !S.pips) return back+'<div class="card"><p class="sub" style="margin:6px 0">'+esc(t('Loading…'))+'</p></div>';
    return back+'<div class="card"><p class="sub" style="margin:6px 0">'+esc(t('This plan isn’t here — it may have been removed, or it isn’t yours to see.'))+'</p></div>';
  }
  var lead=p.iLead, me=p.mine, first=String(p.person.name||'').split(' ')[0];
  var h=back+'<div class="card pipTop" id="pipTop"><div class="pcard">'+avatarHtml(p.person,'lg')+'<div><div class="pname">'+esc(me ? t('Your improvement plan') : p.person.name)+'</div>'+
    '<div class="pmeta">'+pipStatusHtml_(p)+'</div></div></div>'+
    '<div class="pipFacts"><div><b>'+esc(pipDate_(p.start))+' → '+esc(pipDate_(p.end))+'</b>'+(pipLeftText_(p)?' · <span id="pipLeft">'+esc(pipLeftText_(p))+'</span>':'')+'</div>'+
    '<div class="pmeta">'+esc(pipEveryText_(p.every))+(p.nextCheck?' · '+esc(gpT('next around {date}',{date:pipDate_(p.nextCheck)})):'')+'</div>'+
    '<div class="pmeta">'+esc(gpT('Made by {name}',{name:p.byName||'—'}))+'</div></div></div>';
  if(lead && p.status==='draft') h+='<div class="banner" id="pipDraftNote">🔒 '+esc(gpT('Only you and the other leaders can see this draft. {name} sees it once you share it.',{name:first}))+'</div>';
  if(me) h+='<p class="sub pipKind">'+esc(t('This plan is here to help you grow. Read it slowly, ask about anything that isn’t clear, and rate your own progress as you go.'))+'</p>';

  h+='<h3>'+esc(t('What isn’t working'))+'</h3><div class="card"><p class="pipText">'+esc(p.concern)+'</p></div>';

  h+='<h3>🎯 '+esc(t('Goals'))+'</h3>';
  p.goals.forEach(function(g, i){
    var mineR=(p.self||{})[g.id];
    h+='<div class="card pipGoal" data-pipgoal="'+esc(g.id)+'"><div class="pipGoalT"><span class="pipN">'+(i+1)+'</span>'+esc(g.text)+'</div>'+
      (g.measure?'<div class="pipSub"><span class="pipK">'+esc(t('How we’ll know'))+'</span>'+esc(g.measure)+'</div>':'')+
      (g.support?'<div class="pipSub"><span class="pipK">'+esc(t('The help we’ll give'))+'</span>'+esc(g.support)+'</div>':'')+
      '<div class="pipRates"><div><span class="pipK">'+esc(t('Leader’s last rating'))+'</span>'+pipRateHtml_(pipLastLead_(p, g.id))+'</div>'+
      '<div><span class="pipK">'+esc(me ? t('Your own rating') : gpT('{name}’s own rating',{name:first}))+'</span>'+pipRateHtml_(mineR && mineR.rating)+
        (mineR && mineR.note?'<div class="pmeta">“'+esc(mineR.note)+'”</div>':'')+'</div></div>';
    if(me && pipLive_(p)){
      var dr=(S.pipSelfDraft||{})[g.id]||{};
      h+='<div class="pipSelfBox"><div class="pipK">'+esc(t('How do you think you’re doing?'))+'</div><div class="chips">'+
        PIP_RATE.map(function(r){ return '<button class="chip'+(dr.rating===r[0]?' on':'')+'" data-pipself="'+esc(g.id)+'|'+r[0]+'">'+PIP_RATE_EMO[r[0]]+' '+esc(t(r[1]))+'</button>'; }).join('')+'</div>'+
        '<input class="pipIn" data-pipselfnote="'+esc(g.id)+'" maxlength="600" placeholder="'+esc(t('A few words (optional)'))+'" value="'+esc(dr.note||'')+'">'+
        '<button class="btn" style="margin:6px 0 0" data-pipselfsave="'+esc(g.id)+'"'+(dr.rating?'':' disabled')+'>'+esc(t('Save my rating'))+'</button></div>';
    }
    h+='</div>';
  });

  h+='<div class="pipConseq" id="pipConseq"><div class="pipConseqH">⚠️ '+esc(t('If things don’t change'))+'</div><p class="pipText">'+esc(pipConsequence_(p))+'</p></div>';

  if(p.status!=='draft'){
    h+='<div class="card" id="pipAck">';
    if(p.ack) h+='<div>✅ '+esc(gpT('{who} read and understood this on {date}.',{who: me ? t('You') : first, date:pipDate_(String(p.ack.at).slice(0,10))}))+'</div>'+(p.ack.note?'<div class="pmeta">“'+esc(p.ack.note)+'”</div>':'');
    else if(me && pipLive_(p)) h+='<div class="pipK">'+esc(t('Have you read it all?'))+'</div><textarea class="pipIn" id="pipAckNote" maxlength="600" rows="2" placeholder="'+esc(t('Anything you want to say (optional)'))+'">'+esc(S.pipAckNote||'')+'</textarea>'+
      '<button class="btn" style="margin:8px 0 0" id="pipAckBtn">'+esc(t('I’ve read and understand'))+'</button>';
    else h+='<div class="pmeta">⏳ '+esc(gpT('{name} hasn’t said they’ve read it yet.',{name:first}))+'</div>';
    h+='</div>';
  }

  if(p.outcome) h+='<div class="card pipOutcome" id="pipOutcome"><b>'+esc(pipStatusText_(p))+'</b> · '+esc(pipDate_(String(p.outcome.at).slice(0,10)))+(p.outcome.byName?' · '+esc(p.outcome.byName):'')+(p.outcome.note?'<p class="pipText">'+esc(p.outcome.note)+'</p>':'')+'</div>';

  /* leaders' actions */
  if(lead && pipIsOpen_(p)){
    h+='<div class="pipActs" id="pipActs"><button class="btn ghost" id="pipEdit">'+esc(t('Edit'))+'</button>';
    if(p.status==='draft') h+='<button class="btn" id="pipShare">'+esc(gpT('Share with {name}',{name:first}))+'</button><button class="btn ghost pipDanger" id="pipDel">'+esc(t('Delete the draft'))+'</button>';
    h+='</div>';
  }
  if(lead && pipLive_(p)){
    if(S.pipCk && S.pipCk.id===p.id){
      h+='<div class="card" id="pipCkForm"><div class="pipHead">'+esc(t('Add a check-in'))+'</div>';
      p.goals.forEach(function(g, i){
        h+='<div class="pipK" style="margin-top:8px">'+(i+1)+'. '+esc(g.text)+'</div><div class="chips">'+PIP_RATE.map(function(r){ return '<button class="chip'+(S.pipCk.ratings[g.id]===r[0]?' on':'')+'" data-pipck="'+esc(g.id)+'|'+r[0]+'">'+PIP_RATE_EMO[r[0]]+' '+esc(t(r[1]))+'</button>'; }).join('')+'</div>';
      });
      h+='<label class="f" for="pipCkNotes">'+esc(t('Notes'))+'</label><textarea class="pipIn" id="pipCkNotes" rows="3" maxlength="2000">'+esc(S.pipCk.notes||'')+'</textarea>'+
        '<div class="pipActs"><button class="btn" id="pipCkSave">'+esc(t('Save the check-in'))+'</button><button class="btn ghost" id="pipCkCancel">'+esc(t('Cancel'))+'</button></div></div>';
    } else h+='<button class="btn" id="pipCkOpen" style="margin:6px 0">'+esc(t('Add a check-in'))+'</button>';

    h+='<div class="card" id="pipCloseBox"><div class="pipHead">'+esc(t('Close or extend the plan'))+'</div><div class="pipCloseBtns">'+
      '<button class="btn ghost'+(S.pipCloseKind==='improved'?' on':'')+'" data-pipclose="improved">✅ '+esc(t('Improved — close the plan'))+'</button>'+
      '<button class="btn ghost'+(S.pipCloseKind==='extended'?' on':'')+'" data-pipclose="extended">⏳ '+esc(t('Extend'))+'</button>'+
      '<button class="btn ghost pipDanger'+(S.pipCloseKind==='ended'?' on':'')+'" data-pipclose="ended">🏠 '+esc(t('Not improved — they will go home'))+'</button></div>';
    if(S.pipCloseKind){
      if(S.pipCloseKind==='extended') h+='<label class="f" for="pipNewEnd">'+esc(t('New end date'))+'</label><input type="date" class="pipIn" id="pipNewEnd" min="'+esc(pipAddDays_(p.end,1))+'" value="'+esc(S.pipNewEnd||pipAddDays_(p.end,30))+'">';
      if(S.pipCloseKind==='ended') h+='<p class="sub pipWarn">'+esc(gpT('This ends {name}’s time on staff. HR and the admins on their campus will be told so they can help arrange it.',{name:first}))+'</p>';
      h+='<label class="f" for="pipCloseNote">'+esc(t('A note'))+'</label><textarea class="pipIn" id="pipCloseNote" rows="2" maxlength="2000">'+esc(S.pipCloseNote||'')+'</textarea>'+
        '<button class="btn'+(S.pipCloseKind==='ended'?' pipDangerFill':'')+'" id="pipCloseGo" style="margin-top:8px">'+esc(S.pipCloseKind==='improved' ? t('Close the plan') : S.pipCloseKind==='extended' ? t('Extend the plan') : t('End the plan — they will go home'))+'</button>';
    }
    h+='</div>';
  }

  var cks=(p.checkins||[]).slice().sort(function(a,b){ return a.date<b.date?1:-1; });
  h+='<h3>🗓️ '+esc(t('Check-ins'))+(cks.length?' <small>· '+cks.length+'</small>':'')+'</h3>';
  if(!cks.length) h+='<div class="card"><p class="sub" style="margin:4px 0">'+esc(t('No check-ins yet.'))+'</p></div>';
  else h+='<div class="card" id="pipCks">'+cks.map(function(c){
    return '<div class="pipCk"><div><b>'+esc(pipDate_(c.date))+'</b>'+(c.byName?' · '+esc(c.byName):'')+'</div>'+
      p.goals.filter(function(g){ return c.ratings && c.ratings[g.id]; }).map(function(g){ return '<div class="pipCkRow"><span>'+esc(g.text)+'</span>'+pipRateHtml_(c.ratings[g.id])+'</div>'; }).join('')+
      (c.notes?'<p class="pipText">'+esc(c.notes)+'</p>':'')+'</div>';
  }).join('')+'</div>';
  (p.extensions||[]).forEach(function(x){ h+='<p class="sub">⏳ '+esc(gpT('Extended from {from} to {to}',{from:pipDate_(x.from), to:pipDate_(x.to)}))+(x.note?' — '+esc(x.note):'')+'</p>'; });
  return h;
}

function pipFormHtml_(){
  var F=S.pipForm, who=personOf(F.staffId)||(pipById_(F.id)||{}).person||{name:''}, first=String(who.name||'').split(' ')[0];
  var h='<h2>📋 '+esc(F.id ? t('Edit the plan') : gpT('A plan for {name}',{name:who.name}))+'</h2>'+
    '<p class="sub">'+esc(t('Say it kindly and plainly. Clear goals, the help you’ll give, and a clear end date are what make a plan fair.'))+'</p>';
  h+='<div class="card" id="pipForm"><label class="f" for="pipConcern">'+esc(t('What isn’t working'))+'</label>'+
    '<textarea class="pipIn" id="pipConcern" rows="4" maxlength="2000" placeholder="'+esc(t('What you have seen, and why it matters'))+'">'+esc(F.concern)+'</textarea>';
  h+='<div class="pipK" style="margin-top:12px">'+esc(t('Goals'))+' <small>('+F.goals.length+'/6)</small></div>';
  F.goals.forEach(function(g, i){
    h+='<div class="pipGoalForm" data-pipgf="'+i+'"><div class="pipGfHead"><span class="pipN">'+(i+1)+'</span>'+
      (F.goals.length>1?'<button class="gptX" data-pipgrm="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button>':'')+'</div>'+
      '<input class="pipIn" data-pipg="'+i+'|text" maxlength="300" placeholder="'+esc(t('The goal'))+'" value="'+esc(g.text)+'">'+
      '<input class="pipIn" data-pipg="'+i+'|measure" maxlength="300" placeholder="'+esc(t('How we’ll know'))+'" value="'+esc(g.measure)+'">'+
      '<input class="pipIn" data-pipg="'+i+'|support" maxlength="300" placeholder="'+esc(t('The help we’ll give'))+'" value="'+esc(g.support)+'"></div>';
  });
  if(F.goals.length<6) h+='<button class="linkbtn inline" id="pipAddGoal">＋ '+esc(t('Add a goal'))+'</button>';
  h+='<div class="pipK" style="margin-top:12px">'+esc(t('How long'))+'</div><div class="chips">'+[30,60,90].map(function(n){
    return '<button class="chip'+(F.days===n?' on':'')+'" data-pipdays="'+n+'">'+esc(gpT('{n} days',{n:n}))+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="pipEnd">'+esc(t('End date'))+'</label><input type="date" class="pipIn" id="pipEnd" value="'+esc(F.end)+'">';
  h+='<div class="pipK" style="margin-top:12px">'+esc(t('Check-ins'))+'</div><div class="chips">'+
    '<button class="chip'+(F.every==='week'?' on':'')+'" data-pipevery="week">'+esc(t('Every week'))+'</button>'+
    '<button class="chip'+(F.every==='2weeks'?' on':'')+'" data-pipevery="2weeks">'+esc(t('Every two weeks'))+'</button></div>';
  h+='<label class="f" for="pipConseqIn">'+esc(t('If things don’t change'))+'</label>'+
    '<textarea class="pipIn" id="pipConseqIn" rows="3" maxlength="600" placeholder="'+esc(pipConsequence_({ end:F.end }))+'">'+esc(F.consequence)+'</textarea>'+
    '<p class="sub">'+esc(t('Leave it empty to use the standard words, with the end date.'))+'</p>';
  h+='<div class="pipActs"><button class="btn" id="pipSave">'+esc(F.id ? t('Save changes') : t('Save as a draft'))+'</button><button class="btn ghost" id="pipFormCancel">'+esc(t('Cancel'))+'</button></div>';
  if(!F.id) h+='<p class="sub">'+esc(gpT('{name} won’t see it until you share it.',{name:first}))+'</p>';
  return h+'</div>';
}

/* ---------- binding ---------- */
function pipCall_(fn, args, then){
  if(S.pipBusy) return; S.pipBusy=true;
  run(fn, [S.auth.user, S.auth.pin].concat(args), function(d){
    S.pipBusy=false;
    if(d && d.ok){ if(d.mine) pipTake_(d); if(then) then(d); render(); }
    else showMsg(pipErrText_(d && d.err));
  }, function(){ S.pipBusy=false; showMsg(t('Could not save')); });
}
function pipErrText_(e){
  return { need_concern:t('Say what isn’t working first.'), need_goal:t('Add at least one goal.'), bad_date:t('Pick an end date after the start.'),
    open_exists:t('They already have an open plan.'), not_authorized:t('You can’t do that on this plan.'), empty:t('Rate a goal or write a note first.') }[e] || t('Could not save');
}
function pipFormRead_(){
  var F=S.pipForm; if(!F) return;
  var c=document.getElementById('pipConcern'); if(c) F.concern=c.value;
  var q=document.getElementById('pipConseqIn'); if(q) F.consequence=q.value;
  var e=document.getElementById('pipEnd'); if(e && e.value) F.end=e.value;
  document.querySelectorAll('[data-pipg]').forEach(function(inp){ var a=inp.getAttribute('data-pipg').split('|'); if(F.goals[+a[0]]) F.goals[+a[0]][a[1]]=inp.value; });
}
function bindPip_(){
  if(pipNeedLoad_() && (S.view==='mentor' || S.view==='pip')) pipLoad_();
  bindGoPip_('#main [data-gopip]');
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  document.querySelectorAll('[data-pipstart]').forEach(function(b){ b.onclick=function(){ gpTap(); pipStart_(b.getAttribute('data-pipstart')); }; });
  var hrs=document.getElementById('pipHrStart'); if(hrs) hrs.ontoggle=function(){ S.pipHrOpen=hrs.open; };
  on('pipRetry', function(){ S.pipErr=''; pipLoad_(); });
  if(S.view!=='pip') return;
  on('pipBack', function(){ S.pipForm=null; S.view='mentor'; S.mentee=null; render(); window.scrollTo(0,0); });
  /* the form: typing is kept in S.pipForm, so a redraw (a chip, a goal added) loses nothing */
  if(S.pipForm){
    document.querySelectorAll('#pipForm textarea, #pipForm input').forEach(function(el){ el.oninput=pipFormRead_; });
    var end=document.getElementById('pipEnd'); if(end) end.onchange=function(){ pipFormRead_(); S.pipForm.days=0; render(); };
    document.querySelectorAll('[data-pipdays]').forEach(function(b){ b.onclick=function(){ pipFormRead_(); var n=+b.getAttribute('data-pipdays'); S.pipForm.days=n; S.pipForm.end=pipAddDays_(S.pipForm.start||pipToday_(), n); render(); }; });
    document.querySelectorAll('[data-pipevery]').forEach(function(b){ b.onclick=function(){ pipFormRead_(); S.pipForm.every=b.getAttribute('data-pipevery'); render(); }; });
    document.querySelectorAll('[data-pipgrm]').forEach(function(b){ b.onclick=function(){ pipFormRead_(); S.pipForm.goals.splice(+b.getAttribute('data-pipgrm'),1); render(); }; });
    on('pipAddGoal', function(){ pipFormRead_(); if(S.pipForm.goals.length<6) S.pipForm.goals.push({text:'',measure:'',support:''}); render(); });
    on('pipFormCancel', function(){ var F=S.pipForm; S.pipForm=null; if(!F.id){ S.view='mentor'; S.mentee=null; } render(); window.scrollTo(0,0); });
    on('pipSave', function(){
      pipFormRead_(); var F=S.pipForm;
      var rec={ id:F.id||undefined, staffId:F.staffId, concern:F.concern, goals:F.goals, end:F.end, every:F.every, consequence:F.consequence };
      pipCall_('pipSave', [rec], function(d){ S.pipForm=null; S.pipId=d.id; showMsg(t('Saved')); window.scrollTo(0,0); });
    });
    return;
  }
  var p=pipById_(S.pipId); if(!p) return;
  on('pipEdit', function(){ pipEdit_(p); });
  on('pipShare', function(){ pipCall_('pipShare', [p.id], function(){ showMsg(gpT('Shared with {name}',{name:String(p.person.name).split(' ')[0]})); }); });
  on('pipDel', function(){ if(!gpAsk_(t('Delete this draft?'))) return; pipCall_('pipDelete', [p.id], function(){ S.pipId=null; S.view='mentor'; S.mentee=null; }); });
  /* the person */
  var an=document.getElementById('pipAckNote'); if(an) an.oninput=function(){ S.pipAckNote=an.value; };
  on('pipAckBtn', function(){ pipCall_('pipAck', [p.id, S.pipAckNote||''], function(){ S.pipAckNote=''; showMsg(t('Thank you')); }); });
  document.querySelectorAll('[data-pipself]').forEach(function(b){ b.onclick=function(){
    var a=b.getAttribute('data-pipself').split('|'); S.pipSelfDraft=S.pipSelfDraft||{}; var d=S.pipSelfDraft[a[0]]||(S.pipSelfDraft[a[0]]={});
    var note=document.querySelector('[data-pipselfnote="'+a[0]+'"]'); if(note) d.note=note.value; d.rating=a[1]; render(); }; });
  document.querySelectorAll('[data-pipselfnote]').forEach(function(inp){ inp.oninput=function(){ S.pipSelfDraft=S.pipSelfDraft||{}; var g=inp.getAttribute('data-pipselfnote'); (S.pipSelfDraft[g]||(S.pipSelfDraft[g]={})).note=inp.value; }; });
  document.querySelectorAll('[data-pipselfsave]').forEach(function(b){ b.onclick=function(){
    var g=b.getAttribute('data-pipselfsave'), d=(S.pipSelfDraft||{})[g]; if(!d || !d.rating) return;
    pipCall_('pipSelf', [p.id, g, { rating:d.rating, note:d.note||'' }], function(){ delete S.pipSelfDraft[g]; showMsg(t('Saved')); }); }; });
  /* leaders: a check-in */
  on('pipCkOpen', function(){ S.pipCk={ id:p.id, ratings:{}, notes:'' }; render(); });
  on('pipCkCancel', function(){ S.pipCk=null; render(); });
  var ckn=document.getElementById('pipCkNotes'); if(ckn) ckn.oninput=function(){ if(S.pipCk) S.pipCk.notes=ckn.value; };
  document.querySelectorAll('[data-pipck]').forEach(function(b){ b.onclick=function(){ var a=b.getAttribute('data-pipck').split('|'); if(S.pipCk){ S.pipCk.ratings[a[0]]=a[1]; render(); } }; });
  on('pipCkSave', function(){ var C=S.pipCk; if(!C) return; pipCall_('pipCheckin', [p.id, { ratings:C.ratings, notes:C.notes }], function(){ S.pipCk=null; showMsg(t('Saved')); }); });
  /* leaders: close or extend */
  document.querySelectorAll('[data-pipclose]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-pipclose'); S.pipCloseKind=S.pipCloseKind===k?'':k; render(); }; });
  var cn=document.getElementById('pipCloseNote'); if(cn) cn.oninput=function(){ S.pipCloseNote=cn.value; };
  var ne=document.getElementById('pipNewEnd'); if(ne) ne.onchange=function(){ S.pipNewEnd=ne.value; };
  on('pipCloseGo', function(){
    var k=S.pipCloseKind; if(!k) return;
    if(k==='ended' && !gpAsk_(gpT('End the plan? {name} will go home, and HR will be told.',{name:String(p.person.name).split(' ')[0]}))) return;
    var x={ kind:k, note:S.pipCloseNote||'' };
    if(k==='extended'){ var el=document.getElementById('pipNewEnd'); x.end=(el && el.value) || S.pipNewEnd || ''; }
    pipCall_('pipClose', [p.id, x], function(){ S.pipCloseKind=''; S.pipCloseNote=''; S.pipNewEnd=''; showMsg(t('Saved')); window.scrollTo(0,0); });
  });
}
