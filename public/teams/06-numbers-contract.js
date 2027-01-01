/* My YWAM GP — teams.html, part 6 of 11: department pulse, numbers people, My Ministry, My contract.
   Plain script, loaded in order by teams.html; the parts share one global
   scope, exactly as when this was one inline script. A function may call any
   function in any part. Code that RUNS while a part loads (not inside a
   function) can only use what this or an earlier part has defined. */
/* ==================== department pulse ====================
   A department leader's page leads with the department as it is this week,
   with nothing to type: numbers in on time, headcount and who is away, the
   health check-ins (two numbers only, none under the server's minimum —
   getDeptPulse), 1-on-1s this month, the quarter's rocks on track and staff
   debt (entered monthly by the Finance office). The Campus Director sees
   one for every department, plus the quarter's own scores to enter. */
var PULSE_DEPTS_ = ['Community Service','Youth Education','Leadership Development','Skills Training'];
function pulseDeptsForMe_(){
  if(!S.me || S.me.dept!==BL_DEPT) return [];
  if(S.me.ministry==='Campus Director') return PULSE_DEPTS_.slice();
  return PULSE_DEPTS_.indexOf(S.me.ministry)>-1 ? [S.me.ministry] : [];
}
function pulseLoad_(dept){
  S.pulse=S.pulse||{}; S.pulseLoading=S.pulseLoading||{};
  if(S.pulse[dept] || S.pulseLoading[dept]) return;
  S.pulseLoading[dept]=true;
  run('getDeptPulse',[S.auth.user,S.auth.pin,dept],function(d){
    S.pulseLoading[dept]=false;
    S.pulse[dept] = (d && d.ok && d.week) ? {
      ok:true, week:d.week, staff:d.staff||0, away:d.away||[], oneOnOnes:d.oneOnOnes||0, staffDebt:d.staffDebt||null,
      health:(d.health && d.health.length) ? d.health : [{ week:d.week, answered:0, total:0 }],
      numbers:d.numbers||{ logged:{} }
    } : { ok:false };
    if(S.view==='ministry') render();
  });
}
function pulseTile_(label, big, sub){
  return '<div class="pulseTile"><div class="pulseLabel">'+esc(label)+'</div><div class="pulseBig">'+big+'</div>'+
    (sub?'<div class="pulseSub">'+sub+'</div>':'')+'</div>';
}
function pulseCardHtml_(dept, compact){
  pulseLoad_(dept);
  var P=S.pulse && S.pulse[dept];
  var h='<div class="card pulseCard"><div class="goalCardTitle" style="margin-bottom:8px">📊 '+esc(gpT('{dept} this week',{dept:t(dept)}))+'</div>';
  if(!P) return h+'<p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  if(!P.ok) return h+'<p class="sub" style="margin:0">'+esc(t('Couldn’t load this — pull down to try again.'))+'</p></div>';
  var mins=numbersDeptMinistries_(dept), wk=P.week, lg=(P.numbers.logged||{})[wk]||[];
  var inN=mins.filter(function(m){ return lg.indexOf(m)>-1; }).length;
  var st=numbersDueState_(wk, inN===mins.length);
  var hNow=P.health[0], hLast=P.health[1]||null;
  var hShow=(hLast && hLast.score!==undefined) ? hLast : (hNow.score!==undefined ? hNow : null);
  var rk=rkPulse_(dept);   // the department's rocks this quarter: how many are on track (teams/28-rocks.js)
  h+='<div class="pulseGrid">';
  h+=pulseTile_(t('Numbers in'), inN+' / '+mins.length,
    esc(st==='done'?t('all in'):(st==='late'?t('overdue'):(st==='today'?t('due today'):gpT('due Friday, {date}',{date:shortDay_(weekFriday_(wk))})))));
  h+=pulseTile_(t('Staff'), String(P.staff), esc(P.away.length ? gpT('{n} away this week',{n:P.away.length}) : t('nobody away this week')));
  h+=pulseTile_(t('Health'), hShow ? hShow.score.toFixed(1) : '—',
    esc(hShow ? gpT('{n} of {total} answered · week {wk}',{n:hShow.answered,total:hShow.total,wk:hShow.week})
              : gpT('{n} answered — too few to show',{n:(hLast||hNow).answered})));
  h+=pulseTile_(t('1-on-1s'), String(P.oneOnOnes), esc(t('this month')));
  h+=pulseTile_(t('Rocks'), rk ? rk.on+' / '+rk.n : '—', esc(rk ? gpT('on track · Q{q}',{q:leadQNow_()}) : t('none this quarter')));
  h+=pulseTile_(t('Staff debt'), P.staffDebt ? fmt(P.staffDebt.value, 'Staff Debt ($)') : '—',
    esc(P.staffDebt ? gpT('from Finance, {date}',{date:P.staffDebt.at ? shortDay_(new Date(P.staffDebt.at)) : ''}) : t('not entered yet')));
  h+='</div>';
  if(P.away.length){
    h+='<div class="hint" style="margin:8px 0 0">'+esc(t('Away:'))+' '+esc(P.away.map(function(a){
      return a.name.split(' ')[0]+' ('+shortDay_(new Date(a.from+'T00:00:00'))+(a.to!==a.from?'–'+shortDay_(new Date(a.to+'T00:00:00')):'')+')'; }).join(', '))+'</div>';
  }
  h+='<div class="hint" style="margin:6px 0 0">'+esc(gpT('Health is the department’s average check-in score, never anyone’s answers — hidden when fewer than {n} answered.',{n:P.minN||3}))+'</div>';
  var list=numbersDeptListHtml_(P.numbers);
  if(list) h+= compact ? '<details class="pulseMore"><summary>'+esc(t('Which ministries are in'))+'</summary>'+list+'</details>' : list;
  return h+'</div>';
}

/* Finances: the staff debt for each department, monthly. */
function canEnterStaffDebtClient_(){
  var m=S.me; if(!m) return false;
  var key='Skills Training|Finances';
  return !!(m.isAdmin || (m.dept==='Skills Training' && m.ministry==='Finances') || (m.ministries||[]).indexOf(key)>-1 || (m.leads||[]).indexOf(key)>-1);
}
function staffDebtCardHtml_(){
  if(!canEnterStaffDebtClient_()) return '';
  if(!S.staffDebt && !S.staffDebtLoading){
    S.staffDebtLoading=true;
    run('getStaffDebt',[S.auth.user,S.auth.pin],function(d){ S.staffDebtLoading=false; S.staffDebt=(d&&d.ok)?d.debt:{}; if(S.view==='ministry') render(); });
  }
  var D=S.staffDebt, dr=S.debtDraft||{};
  var h='<div class="card"><div class="goalCardTitle" style="margin-bottom:4px">💵 '+esc(t('Staff debt by department'))+'</div>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(t('Fills itself in when the A/R ageing report is uploaded (Reports tab), or type it here. Department leaders see it on their page.'))+'</p>';
  if(!D) return h+'<p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  PULSE_DEPTS_.forEach(function(dept){
    var cur=D[dept], v = dr[dept]!==undefined ? dr[dept] : (cur ? cur.value : '');
    var sub = cur ? gpT('last entered {date}',{date: cur.at ? shortDay_(new Date(cur.at)) : ''})+(cur.by?' · '+cur.by:'') : t('not entered yet');
    h+='<div class="row"><div><div class="rowName">'+esc(t(dept))+'</div><div class="rowSub">'+esc(sub)+'</div></div>'+
      '<input type="number" inputmode="decimal" class="kpiIn" min="0" data-debt="'+esc(dept)+'" value="'+esc(String(v))+'" placeholder="$"></div>';
  });
  return h+'<button class="btn" id="debtSave">'+esc(t('Save staff debt'))+'</button></div>';
}

document.addEventListener('input', function(e){
  var el=e.target; if(!el || !el.getAttribute) return;
  if(el.hasAttribute('data-debt')){ S.debtDraft=S.debtDraft||{}; S.debtDraft[el.getAttribute('data-debt')]=el.value; }
});
document.addEventListener('click', function(e){
  var el=e.target && e.target.closest ? e.target.closest('#debtSave') : null;
  if(!el || S.busy) return;
  if(el.id==='debtSave'){
    var vals={};
    document.querySelectorAll('[data-debt]').forEach(function(inp){ if(inp.value!=='') vals[inp.getAttribute('data-debt')]=Number(inp.value); });
    S.busy=true; el.disabled=true; el.textContent=t('Saving…');
    run('saveStaffDebt',[S.auth.user,S.auth.pin,vals],function(d){
      S.busy=false;
      if(d && d.ok){ S.staffDebt=d.debt; S.debtDraft={}; S.pulse={}; showMsg(t('Saved')); } else showMsg(t('Could not save'));
      render();
    });
  }
});

/* ==================== numbers people ====================
   Each ministry's weekly numbers are somebody's job: a main person and a
   backup (with nobody set, the ministry's leaders), due by Friday of that
   week. Anyone on the ministry can still enter them. Set by the ministry's
   leader, its department's overseer or an admin (the server decides —
   data.numbers.canSet). Outreach Teams and Campus Leadership's own rows have
   none (numbersExempt_). The reminders are in notifItems_; the department
   overseer's done / not done list is numbersDeptListHtml_, inside their department card (pulseCardHtml_). */
function numbersExempt_(dept, min){ return isSrqMinistry_(dept, min) || isTeamsMinistry_(dept, min) || dept===BL_DEPT || (dept==='Leadership Development' && !!min && min===dtsToolMin(S.me && S.me.campus)) || (dept==='Community Service' && min==='Cafe'); }   // the Cafe's tool fills its numbers (Dec 2026)   // GPDTS counts itself
function weekFriday_(wk){ var d=new Date(mondayOfWeek_(wk)); d.setDate(d.getDate()+4); return d; }
function shortDay_(d){ return t(MONTH_ABBR[d.getMonth()])+' '+d.getDate(); }
/* 'done' · 'upcoming' (before Friday) · 'today' (Friday) · 'late' */
function numbersDueState_(wk, logged){
  if(logged) return 'done';
  var today=todayStr(), fri=isoDateOf_(weekFriday_(wk));
  return today<fri ? 'upcoming' : (today===fri ? 'today' : 'late');
}
function numbersProgress_(campus, dept, min, data, wk){
  var auto=autoMetricsFor(campus, dept, min);   // GPDTS's pipeline counts those; only the rest are "entered"
  var metrics=inputMetricsFor(campus, dept, min).filter(function(m){ return auto.indexOf(m)===-1; }), entries=(data&&data.entries)||{}, daily=(data&&data.daily)||{};
  var b=weekBounds_(wk), n=0;
  metrics.forEach(function(m){
    if(entries[m] && entries[m][String(wk)]!==undefined){ n++; return; }
    var d=daily[m]||{};
    for(var date in d){ if(date>=b.from && date<=b.to){ n++; return; } }
  });
  return { n:n, total:metrics.length };
}
function numbersPersonName_(n){
  if(n && n.main) return n.main.name;
  if(n && n.leaders && n.leaders.length) return n.leaders.map(function(p){ return p.name; }).join(', ');
  return '';
}
function numbersHeadHtml_(data, wk, ovMin){
  var dept=data&&data.dept, min=data&&data.ministry;
  if(!data || !min || numbersExempt_(dept, min)) return '';
  var n=data.numbers||null, key=dept+'|'+min;
  var logged=ministryWeekLogged_(data, wk), st=numbersDueState_(wk, logged);
  var pr=numbersProgress_(S.me.campus, dept, min, data, wk);
  var fri=shortDay_(weekFriday_(wk));
  var due = st==='done' ? gpT('Numbers are in · {n} of {total} entered',{n:pr.n,total:pr.total})
    : st==='today' ? gpT('Due today · {n} of {total} entered',{n:pr.n,total:pr.total})
    : st==='late' ? gpT('Overdue — was due Friday, {date} · {n} of {total} entered',{date:fri,n:pr.n,total:pr.total})
    : gpT('Due Friday, {date} · {n} of {total} entered',{date:fri,n:pr.n,total:pr.total});
  var h='<div class="numHead">'+
    '<div class="numTitle">📝 '+esc(gpT('Week {wk} numbers',{wk:wk}))+'</div>'+
    '<div class="numDue '+st+'">'+esc(due)+'</div>'+
    '<div class="numBar"><div style="width:'+(pr.total?Math.round(pr.n/pr.total*100):0)+'%"></div></div>';
  if(S.numEdit===key && n && n.canSet){
    h+=numbersEditHtml_(n, dept, min);
  } else {
    var main=n && n.main ? n.main.name : '', backup=n && n.backup ? n.backup.name : '';
    var who = main ? gpT('Numbers: {name}',{name:main}) :
      (n && n.leaders && n.leaders.length ? gpT('Numbers: {name} (ministry leader)',{name:numbersPersonName_(n)}) : t('Nobody is responsible for these numbers yet'));
    h+='<div class="numPeople"><span>'+esc(who)+(backup?' · '+esc(gpT('Backup: {name}',{name:backup})):'')+'</span>'+
      (n && n.canSet ? '<button class="linkbtn numChange" data-numedit="'+esc(key)+'">'+esc(main?t('Change'):t('Choose'))+'</button>' : '')+'</div>';
  }
  var lb=n && n.lastBy && n.lastBy[String(wk)];
  if(lb && lb.name) h+='<div class="hint" style="margin:2px 0 0">'+esc(gpT('Last entered by {name}, {date}',{name:lb.name, date: lb.at ? shortDay_(new Date(lb.at)) : ''}))+'</div>';
  return h+'</div>';
}
function numbersEditHtml_(n, dept, min){
  /* people on this ministry first, then everyone else on the campus */
  var people=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus; });
  var inMin=function(p){ return p.dept===dept && p.ministry===min; };
  people.sort(function(a,b){ return (inMin(b)?1:0)-(inMin(a)?1:0) || String(a.name).localeCompare(String(b.name)); });
  var opt=function(sel, none){
    return '<option value="">'+esc(none)+'</option>'+people.map(function(p){
      return '<option value="'+esc(p.id)+'"'+(sel===p.id?' selected':'')+'>'+esc(p.name)+(inMin(p)?'':' · '+esc(t(p.ministry||p.dept||'')))+'</option>';
    }).join('');
  };
  return '<div class="numEdit">'+
    '<label class="f">'+esc(t('Main person'))+'</label><select id="numMain">'+opt(n.main&&n.main.id, t('Nobody — the ministry leader'))+'</select>'+
    '<label class="f">'+esc(t('Backup'))+'</label><select id="numBackup">'+opt(n.backup&&n.backup.id, t('No backup'))+'</select>'+
    '<div class="hint">'+esc(t('They get a reminder on Friday if the week’s numbers aren’t in, and again on Saturday. Anyone on the ministry can still enter them.'))+'</div>'+
    '<div style="display:flex;gap:8px;margin-top:8px">'+
      '<button class="btn" data-numsave="'+esc(dept+'|'+min)+'" style="flex:2;margin-top:0">'+esc(t('Save'))+'</button>'+
      '<button class="btn ghost" data-numcancel="1" style="flex:1;margin-top:0">'+esc(t('Cancel'))+'</button></div></div>';
}
/* My numbers for (dept, min) are now in for week wk — the bell follows at
   once, without waiting for the next boot. */
function numbersMarkLogged_(dept, min, wk){
  var N=S.numbers; if(!N) return;
  (N.duty||[]).forEach(function(x){ if(x.dept===dept && x.ministry===min){ x.logged=x.logged||{}; x.logged[wk]=true; } });
  if(N.dept && N.dept.dept===dept && N.dept.logged && N.dept.logged[wk] && N.dept.logged[wk].indexOf(min)===-1) N.dept.logged[wk].push(min);
}
function numLogged_(x, wk){ return !(x && x.logged && x.logged[wk]===false); }
function numbersDeptMinistries_(dept){
  var d=(typeof getDepartments==='function' ? getDepartments(S.me.campus) : {})[dept]||{};
  return Object.keys(d).filter(function(m){ return !numbersExempt_(dept, m); });
}
function numbersWhoFor_(D, m){
  var p=D.people && D.people[m];
  if(p && p.main) return p.main.name;
  var l=D.leaders && D.leaders[m];
  return (l && l.length) ? l[0].name : t('nobody set');
}
/* A department's list: this week and last, done or not, and whose. */
function numbersDeptListHtml_(D){
  if(!D) return '';
  var mins=numbersDeptMinistries_(D.dept); if(!mins.length) return '';
  var nw=thisWeek(), weeks=[nw]; if(nw>1) weeks.push(nw-1);
  var h='<div class="numDeptCard">';
  weeks.forEach(function(w){
    var lg=D.logged && D.logged[w]; if(!lg) return;
    var done=mins.filter(function(m){ return lg.indexOf(m)>-1; }).length;
    var st=numbersDueState_(w, done===mins.length);
    h+='<div class="numDeptWeek"><b>'+esc(gpT('Week {wk}',{wk:w}))+'</b> · '+esc(gpT('{n} of {total} in',{n:done,total:mins.length}))+
      (st==='done'?'':' · <span class="numDue '+st+'" style="display:inline">'+esc(st==='late'?t('overdue'):(st==='today'?t('due today'):gpT('due Friday, {date}',{date:shortDay_(weekFriday_(w))})))+'</span>')+'</div>';
    mins.forEach(function(m){
      var ok=lg.indexOf(m)>-1;
      h+='<button class="numDeptRow" data-numgo="'+esc(D.dept+'|'+m)+'"><span>'+(ok?'✅':'⚠️')+' '+esc(t(m))+'</span>'+
        '<span class="numDeptWho">'+esc(numbersWhoFor_(D, m))+'</span></button>';
    });
    /* Outreach Teams is in Community Service too — its numbers come from the
       Teams Database, team by team, so it isn't one of the weekly "in" count */
    if(D.dept===TEAM_DEPT && (getDepartments(S.me.campus)[TEAM_DEPT]||{})[TEAM_MIN])
      h+='<button class="numDeptRow" data-numgo="'+esc(TEAM_DEPT+'|'+TEAM_MIN)+'"><span>🙌 '+esc(t(TEAM_MIN))+'</span>'+
        '<span class="numDeptWho">'+esc(t('from the Teams Database'))+'</span></button>';
  });
  return h+'</div>';
}
/* All the numbers-people taps, delegated once — these buttons are drawn in the
   page, the bell drawer and the My Home updates card alike. */
document.addEventListener('click', function(e){
  var el=e.target && e.target.closest ? e.target.closest('[data-numedit],[data-numcancel],[data-numsave],[data-numgo],[data-gonumbers],[data-gonumdept]') : null;
  if(!el) return;
  var open=function(v){ var i=v.lastIndexOf('|'); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel();
    S.view='ministry'; S.mmTab='ministry'; S.mmBrowseDept=v.slice(0,i); S.mmBrowseMinistry=v.slice(i+1); render(); window.scrollTo(0,0); };
  if(el.hasAttribute('data-numedit')){ gpTap(); S.numEdit=el.getAttribute('data-numedit'); render(); return; }
  if(el.hasAttribute('data-numcancel')){ S.numEdit=null; render(); return; }
  if(el.hasAttribute('data-numgo')){ gpTap(); open(el.getAttribute('data-numgo')); return; }
  if(el.hasAttribute('data-gonumbers')){ open(el.getAttribute('data-gonumbers')); return; }
  if(el.hasAttribute('data-gonumdept')){ S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel();
    S.view='ministry'; S.mmTab='ministry'; S.mmBrowseDept=BL_DEPT; S.mmBrowseMinistry=el.getAttribute('data-gonumdept'); S.lwTab='base'; S.lbPulseOpen=true; render(); window.scrollTo(0,0); return; }
  if(el.hasAttribute('data-numsave')){
    if(S.busy) return;
    var v=el.getAttribute('data-numsave'), i=v.lastIndexOf('|'), dept=v.slice(0,i), min=v.slice(i+1);
    var main=(document.getElementById('numMain')||{}).value||'', backup=(document.getElementById('numBackup')||{}).value||'';
    if(main && backup && main===backup){ showMsg(t('Pick two different people')); return; }
    if(!main && backup){ showMsg(t('Choose a main person first')); return; }
    S.busy=true; el.disabled=true; el.textContent=t('Saving…');
    run('setNumbersPeople',[S.auth.user,S.auth.pin,dept,min,{ main:main, backup:backup }],function(d){
      S.busy=false;
      if(!d || !d.ok){ showMsg(t('Could not save')); render(); return; }
      var data = (S.ministry && S.ministry.dept===dept && S.ministry.ministry===min) ? S.ministry : S.oversee[min];
      if(data) data.numbers=Object.assign({}, d.numbers, { lastBy:(data.numbers&&data.numbers.lastBy)||{} });
      S.numEdit=null; showMsg(t('Saved')); render();
      /* who is responsible changed, so whose reminders are due changed too */
      if(typeof refreshAll==='function') try { refreshAll(); } catch(e){}
    });
  }
});

function ministryWeekStatusHtml_(data, wk, ovMin){
  var isCur=Number(wk)===Number(thisWeek());
  var logged=ministryWeekLogged_(data, wk);
  var open = ovMin ? !!S.ovInputOpen[ovMin] : S.kpiInputOpen;
  // your own ministry's buttons carry ids; another ministry's carry its name
  var prevA = ovMin ? ' data-ovprev="'+esc(ovMin)+'"' : ' id="kpiPrevWeek"';
  var nextA = ovMin ? ' data-ovnext="'+esc(ovMin)+'"' : ' id="kpiNextWeek"';
  var h='<div class="card" id="mmWeekCard">';
  h+=numbersHeadHtml_(data, wk, ovMin);
  h+='<div class="weekNavLabel">'+esc(t('Week'))+'</div>'+
    '<div class="weekNavRow">'+
      '<button class="weekArrow"'+prevA+' aria-label="'+esc(t('Previous week'))+'"'+(wk<=1?' disabled':'')+'>‹</button>'+
      '<div class="weekPill">'+esc(weekRangeLabel_(wk))+
        '<span class="currentTag'+(isCur?' on':'')+'">'+esc(t('Current Week'))+'</span></div>'+
      '<button class="weekArrow"'+nextA+' aria-label="'+esc(t('Next week'))+'"'+(wk>=52?' disabled':'')+'>›</button>'+
    '</div>';
  var strip='';
  for(var w=Math.max(1,thisWeek()-7); w<=thisWeek(); w++){
    var l=ministryWeekLogged_(data,w);
    var goA = ovMin ? ' data-ovgoto="'+esc(ovMin)+'|'+w+'"' : ' data-kpigoto="'+w+'"';
    strip+='<button class="wkDot'+(l?' on':'')+(w===Number(wk)?' cur':'')+'"'+goA+' aria-label="'+esc(gpT('Week {wk}',{wk:w}))+'">'+w+'</button>';
  }
  h+='<div class="wkStrip">'+strip+'</div>';
  h+='<p class="hint" style="margin:0 0 8px">'+esc(t('Filled weeks have numbers in; hollow ones don’t yet. Tap a week to open it.'))+'</p>';
  h+='<div class="mmStatus">'+(logged
    ? '✅ '+esc(gpT('Week {wk} is logged',{wk:wk}))
    : '⚠️ '+esc(gpT('Nothing logged for week {wk} yet',{wk:wk})))+'</div>';
  h+='<button class="btn" id="kpiInputBtn"'+(ovMin?' data-ovinput="'+esc(ovMin)+'"':'')+' style="margin-top:0">'+
    esc(open ? t('Hide the metric form') : (logged ? t('Edit this week’s metrics') : t('Input this week’s metrics')))+'</button>';
  if(!isCur) h+='<button class="linkbtn"'+(ovMin?' data-ovjump="'+esc(ovMin)+'"':' id="kpiJumpCurrent"')+'>'+esc(t('Jump back to this week'))+'</button>';
  return h+'</div>';
}

/* The person's own four figures sit folded at the very bottom of the page:
   the ministry's numbers are what this page is for right now, and the
   personal ones are parked until they get their own design. Opening the
   fold is the only way to see them, so the inputs only exist while open. */
function personalCardHtml_(wk){
  return '<div class="accCard" style="margin-top:14px">'+accRowHtml('dbAcc', 'personal', '🙋 '+esc(t('My personal numbers')),
    esc(t('Your own four weekly figures — parked here for later')), function(){ return personalBodyHtml_(wk); })+'</div>';
}
function personalBodyHtml_(wk){
  var entries=(S.personal&&S.personal.entries)||{};
  var h='<div>';
  h+='<p class="sub" style="margin:0 0 8px">'+esc(gpT('Your own week {wk} — yours alone, not the ministry’s.',{wk:wk}))+'</p>';
  PERSONAL_METRICS.forEach(function(m){
    var wks=entries[m]||{};
    var stored=wks[String(wk)];
    var cur = S.personalDraft[m]!==undefined ? S.personalDraft[m] : (stored!==undefined ? stored : '');
    var sub=esc(t('week total'))+' '+fmt(stored===undefined?null:Number(stored), m)+gpVsLastWeek(wks, wk, m, cur);
    h+='<div class="row"><div><div class="rowName">'+esc(t(m))+'</div><div class="rowSub">'+sub+'</div></div>'+
      '<input type="number" inputmode="numeric" class="kpiIn" data-personal="'+esc(m)+'" value="'+esc(String(cur))+'"></div>';
  });
  h+='<button class="btn" id="savePersonalBtn">'+esc(t('Save my numbers'))+'</button></div>';
  return h;
}

/* ---------- Outreach Teams ----------
   The one ministry that isn't logged week by week. A team comes for a
   stretch, and its numbers are gathered once, when it leaves — so this page
   is a list of teams, one card each, plus a dashboard that adds them up by
   month, quarter or year (a team counts in the period it LEAVES). Adding or
   editing a team is a single form: who came, when, how many, and every
   Outreach Teams metric as a total for the visit. The server turns the
   teams into weekly rows for the Base dashboard, so nothing else changes.
   Who may add or edit is who may log for the ministry (canLogFor_ on the
   server, echoed back as canEdit): its own staff, its overseer, an admin. */
var TEAM_DEPT='Community Service', TEAM_MIN='Outreach Teams';
var MONTH_SHORT=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function isTeamsMinistry_(dept, min){ return dept===TEAM_DEPT && min===TEAM_MIN; }
function teamMetrics_(campus){ return metricsFor(campus, TEAM_DEPT, TEAM_MIN).filter(function(m){ return m!=='Teams Hosted'; }); }
/* Volunteers Mobilized is the team's own head count for a team leaving on or
   after TEAM_AUTO_FROM (tripMetrics_ in api.js does the same for the
   dashboards), so the form has no box for it; earlier teams keep theirs. */
var TEAM_AUTO_FROM='2026-10-01', TEAM_AUTO_METRIC='Volunteers Mobilized';
/* Dec 2026 (Andrew): Community Service Hours is worked out — 30 hours a week each, for the nights the team is with us
   (tripServiceHours_, api.js does the same) — and Total Kids is the boys and girls added up; neither is asked for. */
var TEAM_WEEK_HOURS=30, TEAM_HOURS_METRIC='Community Service Hours', KIDS_TOTAL='Total Kids', KIDS_BOYS='Boys Reached', KIDS_GIRLS='Girls Reached';
function tripServiceHours_(tr){
  if(!tr || !tr.from || !tr.to || tr.to<tr.from) return null;
  var nights=Math.round((Date.parse(tr.to+'T00:00:00Z')-Date.parse(tr.from+'T00:00:00Z'))/86400000);
  return Math.round(TEAM_WEEK_HOURS*Math.max(nights,1)/7);
}
function teamInputMetrics_(campus){ return teamMetrics_(campus).filter(function(m){ return m!==TEAM_AUTO_METRIC && m!==TEAM_HOURS_METRIC && m!==KIDS_TOTAL; }); }
/* the kids' boxes, drawn as one group: boys and girls side by side, the total under them (attr is the input's data- name,
   key(m) its value, val(m) what is in it) */
function kidsGroupHtml_(attr, key, val, ro){
  var b=val(KIDS_BOYS), g=val(KIDS_GIRLS), tot=(b===''&&g==='') ? '' : (Number(b)||0)+(Number(g)||0);
  var box=function(m, label){ return '<div><label class="f">'+esc(label)+'</label><input type="number" inputmode="numeric" min="0" class="kpiIn" data-kidsbox '+attr+'="'+esc(key(m))+'" value="'+esc(String(val(m)))+'"'+(ro||'')+'></div>'; };
  return '<div class="kidsGroup" data-kidsgroup><div class="kidsHead">🧒 '+esc(t('Children reached'))+'</div><div class="two">'+box(KIDS_BOYS, '👦 '+t('Boys'))+box(KIDS_GIRLS, '👧 '+t('Girls'))+'</div>'+
    '<div class="kidsTot">'+esc(t('Total kids'))+': <b data-kidstot>'+esc(tot===''?'—':String(tot))+'</b></div></div>';
}
/* keeps each kids group's total in step as the boxes are typed in, with no redraw */
function bindKidsGroups_(){
  document.querySelectorAll('[data-kidsgroup]').forEach(function(g){
    var ins=g.querySelectorAll('[data-kidsbox]'), out=g.querySelector('[data-kidstot]');
    var paint=function(){ var any=false, s=0; ins.forEach(function(i){ if(i.value!==''){ any=true; s+=Number(i.value)||0; } }); if(out) out.textContent=any?String(s):'—'; };
    ins.forEach(function(i){ i.addEventListener('input', paint); });
  });
}
function tripMetric_(tr, m){
  var size=(tr && tr.size!=null && tr.size!=='') ? Number(tr.size) : null;
  if(m===TEAM_AUTO_METRIC && tr && tr.to && tr.to>=TEAM_AUTO_FROM) return size;
  if(m===TEAM_HOURS_METRIC && tr && tr.to && tr.to>=TEAM_AUTO_FROM) return tripServiceHours_(tr);
  if(m===KIDS_TOTAL && tr && tr.metrics && (tr.metrics[KIDS_BOYS]!=null || tr.metrics[KIDS_GIRLS]!=null)) return (Number(tr.metrics[KIDS_BOYS])||0)+(Number(tr.metrics[KIDS_GIRLS])||0);
  var v=tr && tr.metrics ? tr.metrics[m] : null;
  if(m===TEAM_AUTO_METRIC && (v==null || v==='')) return size;   // an earlier team with nothing logged: its head count
  return v;
}
/* Where a team is from, as one spelling — "USA", "U.S." and "united states"
   are one country (the server folds new entries the same way). */
var TEAM_COUNTRY_ALIAS={ 'usa':'United States','us':'United States','u.s.':'United States','u.s.a.':'United States','america':'United States','united states of america':'United States',
  'uk':'United Kingdom','u.k.':'United Kingdom','england':'United Kingdom','scotland':'United Kingdom','wales':'United Kingdom','britain':'United Kingdom','great britain':'United Kingdom',
  'korea':'South Korea','republic of korea':'South Korea','nz':'New Zealand','the philippines':'Philippines','holland':'Netherlands','png':'Papua New Guinea','hk':'Hong Kong','viet nam':'Vietnam','burma':'Myanmar','khmer':'Cambodia','kh':'Cambodia' };
function teamCountry_(tr){
  var raw=String((tr && tr.country)||'').trim().replace(/\s+/g,' ');
  if(!raw) return '';
  var al=TEAM_COUNTRY_ALIAS[raw.toLowerCase()]; if(al) return al;
  return raw.replace(/\S+/g, function(w){ return /^(and|of|the|de|da)$/i.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase()+w.slice(1).toLowerCase(); });
}
/* The countries the teams in a period came from, most teams first. */
function teamCountries_(trips){
  var by={}, none=0;
  trips.forEach(function(tr){ var c=teamCountry_(tr); if(!c){ none++; return; } var x=by[c]||(by[c]={ name:c, teams:0, people:0 }); x.teams++; x.people+=Number(tr.size)||0; });
  return { list:Object.keys(by).map(function(k){ return by[k]; }).sort(function(a,b){ return b.teams-a.teams || b.people-a.people || a.name.localeCompare(b.name); }), none:none };
}
/* The page opens on the year so far — the overview first; Year, Quarter
   and Month narrow it from there. */
function teamPeriod_(){ return ['month','quarter','ytd','year'].indexOf(S.teamPeriod)>-1 ? S.teamPeriod : 'ytd'; }
function teamYear_(){ return S.teamYear || new Date().getFullYear(); }
function teamQ_(){ return S.teamQ || (Math.floor(new Date().getMonth()/3)+1); }
function teamMonth_(){ return S.teamMonth || (new Date().getMonth()+1); }
function teamDate_(iso){ if(!iso) return ''; var m=Number(iso.slice(5,7)), d=Number(iso.slice(8,10)); return t(MONTH_SHORT[m-1]||'')+' '+d+', '+iso.slice(0,4); }
/* A team that applied on the portal is pending (tr.pending, from the server)
   until it is marked arrived — it is listed and on the calendar, but not
   counted until then. */
function tripFinished_(tr){ return tr && tr.status!=='cancelled' && !tr.pending && !!tr.to && tr.to<=todayStr(); }
function tripInPeriod_(tr, year, period, n){
  if(!tripFinished_(tr)) return false;
  var y=Number(tr.to.slice(0,4)), mo=Number(tr.to.slice(5,7));
  if(y!==year) return false;
  if(period==='month') return mo===n;
  if(period==='quarter') return Math.ceil(mo/3)===n;
  if(period==='ytd') return tr.to.slice(5)<=todayStr().slice(5);   // Jan 1 up to today's date — of that year, so years compare like for like
  return true;
}
function teamPeriodLabel_(){
  var p=teamPeriod_(), y=teamYear_();
  if(p==='month') return t(MONTH_SHORT[teamMonth_()-1])+' '+y;
  if(p==='quarter') return 'Q'+teamQ_()+' '+y;
  if(p==='ytd') return gpT('{year} to {date}',{year:y, date:hospDate_(todayStr())});
  return String(y);
}
/* Each team counts once, in the period it leaves — so a team here across
   the end of a quarter (or a year) is counted in the later one. The page
   says so on the team, and a period lists the teams that were here during
   it but count in the next one, without adding them in. */
function teamPeriodKey_(iso, p){
  if(!iso) return '';
  if(p==='month') return iso.slice(0,7);
  if(p==='quarter') return iso.slice(0,4)+'Q'+Math.ceil(Number(iso.slice(5,7))/3);
  return iso.slice(0,4);
}
function teamPeriodName_(iso, p){
  if(p==='month') return t(MONTH_SHORT[Number(iso.slice(5,7))-1])+' '+iso.slice(0,4);
  if(p==='quarter') return 'Q'+Math.ceil(Number(iso.slice(5,7))/3)+' '+iso.slice(0,4);
  return iso.slice(0,4);
}
function teamPeriodRange_(){
  var p=teamPeriod_(), y=teamYear_(), pad=function(n){ return ('0'+n).slice(-2); };
  if(p==='month'){ var m=teamMonth_(); return { from:y+'-'+pad(m)+'-01', to:calIso_(new Date(y, m, 0)) }; }
  if(p==='quarter'){ var q=teamQ_(); return { from:y+'-'+pad(q*3-2)+'-01', to:calIso_(new Date(y, q*3, 0)) }; }
  if(p==='ytd') return { from:y+'-01-01', to:y+'-'+todayStr().slice(5) };
  return { from:y+'-01-01', to:y+'-12-31' };
}
/* "Arrived in Q1 — counted in Q2, when it left", for a team whose visit
   crosses into another period of the kind on show */
function teamCrossNote_(tr){
  if(!tr.from || !tr.to || tr.status==='cancelled') return '';
  var p=teamPeriod_(); if(p==='ytd') p='year';
  if(teamPeriodKey_(tr.from, p)===teamPeriodKey_(tr.to, p)) return '';
  return tripFinished_(tr) ? gpT('Arrived in {from} — counted in {to}, when it left',{from:teamPeriodName_(tr.from, p), to:teamPeriodName_(tr.to, p)})
    : gpT('Arrived in {from} — will count in {to}, when it leaves',{from:teamPeriodName_(tr.from, p), to:teamPeriodName_(tr.to, p)});
}
/* teams here during the period on show that count in a later one (not the
   ones still here or coming — they are listed below anyway) */
function tripsAlsoHere_(trips){
  var r=teamPeriodRange_(), shown=tripsShown_(trips), today=todayStr();
  return trips.filter(function(tr){
    return tr.status!=='cancelled' && !tr.pending && tr.from && tr.to && tr.to<today && tr.from<=r.to && tr.to>=r.from && shown.indexOf(tr)===-1;
  }).sort(function(a,b){ return a.from<b.from ? -1 : 1; });
}
function tripsShown_(trips){
  var p=teamPeriod_(), n = p==='month' ? teamMonth_() : teamQ_();
  return trips.filter(function(tr){ return tripInPeriod_(tr, teamYear_(), p, n); });
}
function teamPeriodBarHtml_(){
  var p=teamPeriod_(), yNow=new Date().getFullYear(), y=teamYear_();
  var h='<div class="campusSeg periodSeg">'+[['ytd','Year to date'],['year','Full year'],['quarter','Quarter'],['month','Month']].map(function(o){
    return '<button class="campusBtn'+(p===o[0]?' on':'')+'" data-teamperiod="'+o[0]+'">'+esc(t(o[1]))+'</button>'; }).join('')+'</div>';
  h+='<div class="pickerRow teamPickRow"><label class="pick"><span>'+esc(t('Year'))+'</span><select id="teamYearSel">'+
    [yNow-2,yNow-1,yNow].map(function(yy){ return '<option value="'+yy+'"'+(yy===y?' selected':'')+'>'+yy+'</option>'; }).join('')+'</select></label>';
  if(p==='month') h+='<label class="pick"><span>'+esc(t('Month'))+'</span><select id="teamMonthSel">'+
    MONTH_SHORT.map(function(m,i){ return '<option value="'+(i+1)+'"'+(i+1===teamMonth_()?' selected':'')+'>'+esc(t(m))+'</option>'; }).join('')+'</select></label>';
  h+='</div>';
  if(p==='quarter') h+='<div class="deptChips">'+[1,2,3,4].map(function(n){
    return '<button class="deptChip'+(n===teamQ_()?' on':'')+'" data-teamq="'+n+'">Q'+n+'</button>'; }).join('')+'</div>';
  return h;
}
/* The year at a glance, under Year and YTD: a bar per month (teams that
   finished, and how many people), the four quarters, and how it compares
   with the year before over the same stretch. Tapping a month or a quarter
   opens it. */
function teamYearOverviewHtml_(trips){
  var p=teamPeriod_(), y=teamYear_(), today=todayStr(), cutMd = p==='ytd' ? today.slice(5) : '12-31';
  var months=[], quarters=[0,0,0,0], qPeople=[0,0,0,0];
  for(var m=1;m<=12;m++) months.push({ teams:0, people:0 });
  var tally=function(year){ var n=0, ppl=0; trips.forEach(function(tr){ if(!tripFinished_(tr) || Number(tr.to.slice(0,4))!==year || tr.to.slice(5)>cutMd) return; n++; ppl+=Number(tr.size)||0; }); return { teams:n, people:ppl }; };
  trips.forEach(function(tr){
    if(!tripFinished_(tr) || Number(tr.to.slice(0,4))!==y || tr.to.slice(5)>cutMd) return;
    var mo=Number(tr.to.slice(5,7)), sz=Number(tr.size)||0;
    months[mo-1].teams++; months[mo-1].people+=sz; quarters[Math.ceil(mo/3)-1]++; qPeople[Math.ceil(mo/3)-1]+=sz;
  });
  var max=Math.max.apply(null, months.map(function(x){ return x.teams; }).concat([1]));
  var nowYm=today.slice(0,7);
  var h='<div class="card teamYear" id="teamYear"><h3 style="margin:0 0 2px">📅 '+esc(gpT('{year} month by month',{year:y}))+'</h3>';
  var cur=tally(y), prev=tally(y-1);
  var diff=function(a,b){ var d=a-b; return d>0 ? '▲ '+d : d<0 ? '▼ '+(-d) : '='; };
  h+='<p class="hint" style="margin:0 0 10px" id="teamYearVs">'+esc(gpT('vs {year} over the same stretch: {teams} teams ({td}), {people} people ({pd})',{year:y-1, teams:prev.teams, td:diff(cur.teams, prev.teams), people:prev.people, pd:diff(cur.people, prev.people)}))+'</p>';
  h+='<div class="teamYearBars">'+months.map(function(x, i){
    var ym=y+'-'+('0'+(i+1)).slice(-2), future=ym>nowYm;
    return '<button class="teamYearBar'+(future?' future':'')+'" data-teamym="'+(i+1)+'" aria-label="'+esc(t(MONTH_SHORT[i])+': '+gpT('{n} teams',{n:x.teams})+', '+gpT('{n} people',{n:x.people}))+'">'+
      '<span class="teamYearN">'+(x.teams||'')+'</span><span class="teamYearCol"><span style="height:'+Math.round(x.teams/max*100)+'%"></span></span>'+
      '<span class="teamYearM">'+esc(t(MONTH_SHORT[i]).slice(0,3))+'</span><span class="teamYearP">'+(x.people||'')+'</span></button>';
  }).join('')+'</div><div class="teamYearKey hint">'+esc(t('Bar: teams that finished that month. Below: people.'))+'</div>';
  h+='<div class="teamYearQs">'+quarters.map(function(n, i){
    return '<button class="teamYearQ" data-teamyq="'+(i+1)+'"><b>Q'+(i+1)+'</b><span>'+esc(gpT('{n} teams',{n:n}))+'</span><span class="hint">'+esc(gpT('{n} people',{n:qPeople[i]}))+'</span></button>';
  }).join('')+'</div>';
  return h+'</div>';
}
/* One tile per figure: how many teams, how many people came, then every
   Outreach Teams metric summed over the teams that finished in the period,
   and the men/women split of who was reached. */
function teamsDashboardHtml_(campus, trips){
  var shown=tripsShown_(trips), metrics=teamMetrics_(campus);
  var sum=function(fn){ var s=0, any=false; shown.forEach(function(tr){ var v=fn(tr); if(v!==null && v!==undefined && v!=='' && !isNaN(Number(v))){ s+=Number(v); any=true; } }); return any?s:null; };
  /* Teams Hosted, then Volunteers Mobilized (everyone who came) and how many
     countries they came from, then every other metric */
  var tiles=[{ name:t('Teams Hosted'), text:fmt(shown.length,''), has:shown.length>0 }];
  var vm=sum(function(tr){ return tripMetric_(tr, TEAM_AUTO_METRIC); }), ctry=teamCountries_(shown);
  /* under the total, how many were men and how many women (each team's own head counts) */
  var vmM=sum(function(tr){ return tr.males; }), vmF=sum(function(tr){ return tr.females; });
  tiles.push({ name:t(TEAM_AUTO_METRIC), text:fmt(vm,''), has:vm!==null, id:'vmTile',
    split: (vmM!==null || vmF!==null) ? gpT('{m} men · {w} women',{m:fmt(vmM,''), w:fmt(vmF,'')}) : '' });
  tiles.push({ name:t('Countries'), text:fmt(ctry.list.length,''), has:ctry.list.length>0 });
  metrics.forEach(function(m){ if(m===TEAM_AUTO_METRIC) return;
    /* service hours are each person's, so the tile says everyone's: each team's hours × its people */
    if(m===TEAM_HOURS_METRIC){ var hv=sum(function(tr){ var x=tripMetric_(tr, m); if(x==null || x==='') return null; var sz=Number(tr.size)||1; return Number(x)*sz; });
      tiles.push({ name:t('Hours of service (everyone)'), text:fmt(hv,''), has:hv!==null, id:'hoursTile' }); return; }
    var v=sum(function(tr){ return tripMetric_(tr, m); }); tiles.push({ name:t(m), text:fmt(v,m), has:v!==null,
      split: m===KIDS_TOTAL ? (function(){ var b=sum(function(tr){ return tr.metrics && tr.metrics[KIDS_BOYS]; }), g=sum(function(tr){ return tr.metrics && tr.metrics[KIDS_GIRLS]; }); return (b!==null||g!==null) ? gpT('{b} boys · {g} girls',{b:fmt(b,''), g:fmt(g,'')}) : ''; })() : '' }); });
  var rm=sum(function(tr){ return tr.reached&&tr.reached.male; }), rf=sum(function(tr){ return tr.reached&&tr.reached.female; });
  if(rm!==null || rf!==null) tiles.push({ name:t('Men / Women Reached'), text:fmt(rm,'')+' / '+fmt(rf,''), has:true });
  // figures with numbers in first, so the six on show aren't dashes
  tiles=tiles.slice(0,2).concat(tiles.slice(2).filter(function(x){ return x.has; }), tiles.slice(2).filter(function(x){ return !x.has; }));
  /* every figure as a block, wrapping onto the next row — no sideways strip, no "Show all" (Dec 2026, Andrew) */
  var list=tiles;
  var h='<h3>📈 '+esc(gpT('{period} at a glance',{period:teamPeriodLabel_()}))+'</h3><div class="mmGrid teamTiles" id="teamTiles">';
  list.forEach(function(tl){
    h+='<div class="mmTile'+(tl.has?'':' empty')+'"'+(tl.id?' id="'+tl.id+'"':'')+'><div class="mmTileName">'+esc(tl.name)+'</div>'+
      '<div class="mmTileNum">'+(tl.has?tl.text:'—')+'</div>'+
      (tl.split ? '<div class="mmTileSplit">'+esc(tl.split)+'</div>' : '')+
      '<div class="mmTileSub">'+esc(gpT('{n} teams',{n:shown.length}))+'</div></div>';
  });
  h+='</div>';
  if(ctry.list.length) h+='<div class="card slim teamCountries" id="teamCountries"><div class="teamCountriesHead">🌍 '+esc(gpT('{n} countries',{n:ctry.list.length}))+'</div>'+
    ctry.list.map(function(x){ return '<div class="teamCountry"><span>'+esc(x.name)+'</span><span class="hint">'+esc(gpT('{n} teams',{n:x.teams}))+(x.people?' · '+esc(gpT('{n} people',{n:x.people})):'')+'</span></div>'; }).join('')+
    (ctry.none ? '<div class="hint" style="margin-top:4px">'+esc(gpT('{n} teams with no country yet',{n:ctry.none}))+'</div>' : '')+'</div>';
  return h;
}
/* One team, kept short on purpose — the dates, and how many people (all,
   men, women). Everything else lives in Edit, or for a team that applied on
   the portal, in its application: "Open application" goes straight to it on
   the staff side of the portal (for anyone with portal access). */
function canPortalClient_(){ return !!(S.me && (S.me.isAdmin || S.me.portalStaff || S.me.portalAdmin || S.me.portal)); }
function tripDays_(tr){ return tr.from && tr.to ? Math.round((new Date(tr.to+'T00:00:00')-new Date(tr.from+'T00:00:00'))/86400000)+1 : 0; }
function teamPeopleLine_(tr){
  var bits=[];
  if(tr.size!=null && tr.size!=='') bits.push(gpT('{n} people',{n:tr.size}));
  if(tr.males!=null && tr.males!=='') bits.push(tr.males+' '+t('men'));
  if(tr.females!=null && tr.females!=='') bits.push(tr.females+' '+t('women'));
  return bits.length ? bits.join(' · ') : t('Head count not in yet');
}
/* the hours of service the app works out for a team (Dec 2026): 30 hours a week each, for its nights with us */
function teamHoursLine_(tr){
  if(!tr || !tr.to || tr.to<TEAM_AUTO_FROM) return '';
  var h=tripServiceHours_(tr); if(h==null) return '';
  var n=Number(tr.size)||0;
  return '<div class="rowSub" data-teamhours>⏱ '+esc(n ? gpT('{h} hours of service each · {all} in all',{h:h, all:(h*n).toLocaleString()}) : gpT('{h} hours of service each',{h:h}))+'</div>';
}
function teamCardHtml_(tr, canEdit, campus){
  var n=tripDays_(tr);
  var h='<div class="card slim teamCard'+(tr.status==='cancelled'?' cancelled':'')+'" data-teamcard="'+esc(tr.id)+'">';
  h+='<div class="teamHead"><div style="min-width:0"><div class="rowName"><b>'+esc(tr.name)+'</b>'+
      (tr.pending ? ' <span class="teamStat pending" data-fromportal data-pending title="'+esc(candStageLabel_(tr.portalStage))+'">⏳ '+esc(t('Pending'))+'</span>' : '')+
      (tr.status==='cancelled'?' <span class="teamStat">'+esc(t('Cancelled'))+'</span>':'')+'</div>'+
      '<div class="rowSub">📅 '+(tr.from && tr.to ? esc(teamDate_(tr.from))+' → '+esc(teamDate_(tr.to))+' · '+esc(gpT('{n} days',{n:n})) : esc(t('Dates not set yet')))+'</div>'+
      '<div class="rowSub">👥 '+esc(teamPeopleLine_(tr))+'</div>'+teamHoursLine_(tr)+
      (teamCrossNote_(tr) ? '<div class="rowSub teamCross">↪ '+esc(teamCrossNote_(tr))+'</div>' : '')+orTeamCardLine_(tr, campus)+'</div>'+
    (canEdit?'<button class="linkbtn inline" data-teamedit="'+esc(tr.id)+'">'+esc(t('Edit'))+'</button>':'')+'</div>';
  if(tripFinished_(tr)){
    var any=Object.keys(tr.metrics||{}).some(function(m){ return tr.metrics[m]!=null; });
    h+='<div class="rowSub" style="margin-top:4px">'+(any ? '📊 '+esc(t('Numbers entered')) : '⚠️ '+esc(t('No numbers entered for this team yet')))+'</div>';
  }
  h+=teamWeeksStaffHtml_(tr)+(canEdit ? teamTestsStaffHtml_(tr)+teamAppLinkHtml_(tr) : '');   // and the team's strengths, to read   // their numbers week by week; the link into the team's view of the app (43-teamapp.js)
  if(tr.candidateId && canPortalClient_()){
    h+='<a class="btn ghost small teamOpenApp" data-openapp="'+esc(tr.candidateId)+'" href="portal.html?open='+encodeURIComponent(tr.candidateId)+'" target="_blank" rel="noopener">🛂 '+esc(t('Open application'))+'</a>';
  }
  return h+'</div>';
}

/* ---------- the teams calendar ----------
   A month at a time, like Google Calendar: weeks start on Monday, each team
   is a bar across the days it is here (split at the week's edge and carried
   on the next row), stacked in lanes when teams overlap. Colour says where it
   stands — pending (applied on the portal, not arrived yet), coming, here now,
   been. Tap a bar for the team's card. Under the grid, the month's teams as a
   list, which is what a phone reads best. */
function calIso_(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function calKind_(tr, today){ return tr.pending ? 'pend' : tr.from<=today && tr.to>=today ? 'here' : tr.to<today ? 'past' : 'coming'; }
function teamCalHtml_(campus, trips){
  var today=todayStr(), ym=S.teamCalYm || today.slice(0,7);
  var y=Number(ym.slice(0,4)), m=Number(ym.slice(5,7));
  var first=new Date(y, m-1, 1), last=new Date(y, m, 0);
  var start=new Date(first); start.setDate(1-((first.getDay()+6)%7));
  var end=new Date(last); end.setDate(last.getDate()+(6-((last.getDay()+6)%7)));
  var mStart=calIso_(first), mEnd=calIso_(last);
  var live=trips.filter(function(tr){ return tr.status!=='cancelled' && tr.from && tr.to; })
    .sort(function(a,b){ return a.from<b.from?-1:a.from>b.from?1:(a.to<b.to?1:-1); });
  var h='<div class="card calCard" id="teamCal"><div class="calNav">'+
    '<button class="weekArrow" id="calPrev" aria-label="'+esc(t('Previous month'))+'">‹</button>'+
    '<div class="calTitle">'+esc(t(MONTH_SHORT[m-1]))+' '+y+'</div>'+
    '<button class="weekArrow" id="calNext" aria-label="'+esc(t('Next month'))+'">›</button>'+
    (ym!==today.slice(0,7) ? '<button class="linkbtn inline" id="calToday">'+esc(t('Today'))+'</button>' : '')+'</div>';
  h+='<div class="calHead">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(function(d){ return '<span>'+esc(t(d))+'</span>'; }).join('')+'</div>';
  for(var ws=new Date(start); ws<=end; ws.setDate(ws.getDate()+7)){
    var days=[]; for(var i=0;i<7;i++){ var d=new Date(ws); d.setDate(ws.getDate()+i); days.push(calIso_(d)); }
    var segs=[], lanes=[];
    live.forEach(function(tr){
      if(tr.to<days[0] || tr.from>days[6]) return;
      var a=Math.max(0, days.indexOf(tr.from<days[0]?days[0]:tr.from)), b=days.indexOf(tr.to>days[6]?days[6]:tr.to);
      var lane=0; while(lanes[lane]!==undefined && lanes[lane]>=a) lane++;
      lanes[lane]=b;
      segs.push({ tr:tr, a:a, b:b, lane:lane, cont:tr.from<days[0], more:tr.to>days[6] });
    });
    var rows=Math.max(2, lanes.length);
    h+='<div class="calWeek" style="grid-template-rows:22px repeat('+rows+',20px)">';
    days.forEach(function(iso, i){
      var cls=(iso<mStart||iso>mEnd?' out':'')+(iso===today?' today':'');
      h+='<div class="calDay'+cls+'" style="grid-column:'+(i+1)+';grid-row:1 / -1"><span class="calNum">'+Number(iso.slice(8,10))+'</span></div>';
    });
    segs.forEach(function(sg){
      var k=calKind_(sg.tr, today);
      h+='<button class="calBar '+k+(sg.cont?' cont':'')+(sg.more?' more':'')+(S.teamCalSel===sg.tr.id?' sel':'')+'" data-calteam="'+esc(sg.tr.id)+'" style="grid-column:'+(sg.a+1)+' / span '+(sg.b-sg.a+1)+';grid-row:'+(sg.lane+2)+'" title="'+esc(sg.tr.name)+'">'+esc(sg.tr.name)+'</button>';
    });
    h+='</div>';
  }
  h+='<div class="calLegend"><span class="calDot pend"></span>'+esc(t('Pending'))+'<span class="calDot coming"></span>'+esc(t('Coming'))+
    '<span class="calDot here"></span>'+esc(t('Here now'))+'<span class="calDot past"></span>'+esc(t('Been'))+'</div></div>';
  var sel=S.teamCalSel && live.filter(function(tr){ return tr.id===S.teamCalSel; })[0];
  if(sel) h+=teamCardHtml_(sel, (S.teamTrips[campus]||{}).canEdit, campus);
  var inMonth=live.filter(function(tr){ return tr.to>=mStart && tr.from<=mEnd; });
  var people=0; inMonth.forEach(function(tr){ people+=Number(tr.size)||0; });
  h+='<h3>'+esc(gpT('Teams in {month}',{month:t(MONTH_SHORT[m-1])+' '+y}))+' <small>· '+inMonth.length+(people?' · '+esc(gpT('{n} people',{n:people})):'')+'</small></h3>';
  if(!inMonth.length) h+='<div class="card slim"><p class="sub" style="margin:0">'+esc(t('No teams this month.'))+'</p></div>';
  else h+='<div class="accCard">'+inMonth.map(function(tr){
    var k=calKind_(tr, today);
    return '<button class="calRow" data-calteam="'+esc(tr.id)+'"><span class="calDot '+k+'"></span><span style="flex:1;min-width:0"><b>'+esc(tr.name)+'</b>'+
      '<span class="rowSub" style="display:block">'+esc(teamDate_(tr.from))+' → '+esc(teamDate_(tr.to))+' · '+esc(teamPeopleLine_(tr))+
      (tr.pending?' · ⏳ '+esc(t('Pending')):'')+'</span></span></button>';
  }).join('')+'</div>';
  return h;
}
function teamBlank_(campus){
  return { id:'', campus:campus, name:'', org:'', country:'', from:'', to:'', size:'', males:'', females:'', couples:'', families:'',
    staff:'', focus:'', status:'active', notes:'', metrics:{}, reached:{ male:'', female:'' } };
}
function teamFormHtml_(campus){
  var f=S.teamForm, metrics=teamInputMetrics_(campus), isNew=!f.id;
  var inp=function(key, label, type, extra){
    var v=f[key]; if(v==null) v='';
    if(f.shareOf && ['name','org','country','size','couples','males','females','families'].indexOf(key)>-1) extra=(extra||'')+' disabled';   // a team our other campus shares: who they are is theirs
    return '<div><label class="f">'+esc(label)+'</label><input type="'+type+'"'+(type==='number'?' inputmode="numeric" min="0"':'')+
      ' data-tf="'+key+'" value="'+esc(String(v))+'"'+(extra||'')+'></div>';
  };
  var h='<div class="card" id="teamFormCard"><h3 style="margin-top:0">'+esc(isNew?t('Add a team'):t('Edit team'))+'</h3>';
  if(f.shareOf) h+='<p class="hint" id="teamSharedNote" style="margin:0 0 8px">↔ '+esc(LANG==='km' ? 'ចែករំលែកពីមូលដ្ឋានមួយទៀត។ ឈ្មោះ និងចំនួនមនុស្សមកពីទីនោះ ថ្ងៃ និងតួលេខនៅទីនេះជារបស់យើង។' : 'Shared with us by our other campus. Their name and how many come from there; the days and numbers here are ours.')+'</p>';
  else if(f.candidateId) h+='<p class="hint" style="margin:0 0 8px">🛂 '+esc(t('This team applied on the portal. Its name, dates and head counts follow the application, and the team enters its own numbers there — you can still change them here.'))+'</p>';
  h+=inp('name', t('Team name'), 'text', ' maxlength="120" placeholder="'+esc(t('e.g. Endeavor DTS'))+'"');
  h+='<div class="teamGrid2">'+inp('org', t('Sending base / church'), 'text', ' maxlength="120"')+inp('country', t('Country'), 'text', ' maxlength="60" list="teamCountryList" autocomplete="off"')+'</div>'+
    '<datalist id="teamCountryList">'+COUNTRIES.map(function(c){ return '<option value="'+esc(c)+'">'; }).join('')+'</datalist>';
  h+='<div class="teamGrid2">'+inp('from', t('Arrived'), 'date')+inp('to', t('Left'), 'date')+'</div>';
  h+='<div class="teamGrid2">'+inp('size', t('People in the team'), 'number')+inp('couples', t('Couples'), 'number')+'</div>';
  h+='<div class="teamGrid3">'+inp('males', t('Men'), 'number')+inp('females', t('Women'), 'number')+inp('families', t('Families'), 'number')+'</div>';
  h+=inp('staff', t('Hosted by (our staff)'), 'text', ' maxlength="120"');
  h+=inp('focus', t('Outreach focus'), 'text', ' maxlength="200" placeholder="'+esc(t('e.g. Teaching, Evangelism'))+'"');
  h+='<label class="f">'+esc(t('Status'))+'</label><select data-tf="status">'+
    '<option value="active"'+(f.status!=='cancelled'?' selected':'')+'>'+esc(t('Came as planned'))+'</option>'+
    '<option value="cancelled"'+(f.status==='cancelled'?' selected':'')+'>'+esc(t('Cancelled'))+'</option></select>';
  h+='<h4 style="margin:16px 0 4px">'+esc(t('The team’s numbers — totals for the whole visit'))+'</h4>';
  h+='<p class="hint" style="margin:0 0 6px">'+esc(t('Gathered at the end of their trip. Leave a box empty if you don’t have it.'))+'</p>';
  /* a team that enters its numbers week by week on the portal (Dec 2026): the totals are the weeks' sum, changed week by week on its
     record in the portal — read only here, so a typed total can't disagree with the weeks */
  var wkN=f.weeks ? Object.keys(f.weeks).filter(function(k){ return k!=='0'; }).length : 0, ro=wkN ? ' disabled' : '';
  if(wkN) h+='<p class="hint" id="teamWeeksNote">📅 '+esc(gpT('These add up the team’s weekly numbers ({n} weeks in). Change them week by week on the team’s record in the portal.',{n:wkN}))+'</p>';
  var hrs=(f.to && f.to>=TEAM_AUTO_FROM) ? tripServiceHours_(f) : null;
  if(hrs!=null) h+='<p class="hint" id="teamHoursNote">⏱ '+esc(gpT('Hours of service are worked out: 30 hours a week each — {h} hours each for these dates.',{h:hrs}))+'</p>';
  metrics.forEach(function(m){
    if(m===KIDS_GIRLS) return;
    if(m===KIDS_BOYS){ h+=kidsGroupHtml_('data-tfm', function(x){ return x; }, function(x){ var v=f.metrics[x]; return v==null?'':v; }, ro); return; }
    var v=f.metrics[m]; if(v==null) v='';
    h+='<div class="row"><div class="rowName">'+esc(t(m))+'</div><input type="number" inputmode="numeric" class="kpiIn" data-tfm="'+esc(m)+'" value="'+esc(String(v))+'"'+ro+'></div>';
  });
  /* men / women reached are no longer asked (Dec 2026); a team that has them keeps them, and can change them here */
  var rm=f.reached.male==null?'':f.reached.male, rf=f.reached.female==null?'':f.reached.female;
  if(rm!=='' || rf!==''){
    h+='<div class="row"><div class="rowName">'+esc(t('Men reached'))+'</div><input type="number" inputmode="numeric" class="kpiIn" data-tfr="male" value="'+esc(String(rm))+'"'+ro+'></div>';
    h+='<div class="row"><div class="rowName">'+esc(t('Women reached'))+'</div><input type="number" inputmode="numeric" class="kpiIn" data-tfr="female" value="'+esc(String(rf))+'"'+ro+'></div>';
  }
  h+='<label class="f">'+esc(t('Notes'))+'</label><textarea data-tf="notes" rows="2" maxlength="1000">'+esc(f.notes||'')+'</textarea>';
  h+='<button class="btn" id="teamSaveBtn">'+esc(isNew?t('Add this team'):t('Save team'))+'</button>';
  h+='<button class="btn ghost" id="teamCancelBtn">'+esc(t('Cancel'))+'</button>';
  if(!isNew) h+='<button class="linkbtn teamDelete" id="teamDeleteBtn">'+esc(t('Delete this team'))+'</button>';
  return h+'</div>';
}
function teamsMinistryHtml_(campus){
  var c=S.teamTrips[campus];
  var h='<div id="teamsPage" data-campus="'+esc(campus)+'">';
  h+='<p class="sub" style="margin:0 0 8px">'+esc(t('Teams are entered one at a time, once their visit is over — not week by week. Each team counts in the week it leaves, and the Base dashboard picks it up from there.'))+'</p>';
  if(!c && S.teamError[campus]) return h+'<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load the teams.'))+'</p>'+
    '<p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.teamError[campus])+'</p>'+
    '<button class="btn ghost" id="teamRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div></div>';
  if(!c) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div></div>';
  var view=S.teamView==='cal' ? 'cal' : 'list';
  h+='<div class="campusSeg" style="max-width:none;margin-bottom:10px">'+
    '<button class="campusBtn'+(view==='list'?' on':'')+'" data-teamview="list">📋 '+esc(t('Teams'))+'</button>'+
    '<button class="campusBtn'+(view==='cal'?' on':'')+'" data-teamview="cal">📅 '+esc(t('Calendar'))+'</button></div>';
  if(view==='cal') return h+teamCalHtml_(campus, c.trips)+'</div>';
  h+=teamPeriodBarHtml_();
  h+=teamsDashboardHtml_(campus, c.trips);
  if(teamPeriod_()==='year' || teamPeriod_()==='ytd') h+=teamYearOverviewHtml_(c.trips);
  if(c.canEdit){
    if(S.teamForm && S.teamForm.campus===campus) h+=teamFormHtml_(campus);
    else h+='<button class="btn" id="teamAddBtn" style="margin-top:0">＋ '+esc(t('Add a team'))+'</button>';
  }
  var shown=tripsShown_(c.trips);
  h+='<h3>'+esc(gpT('Teams · {period}',{period:teamPeriodLabel_()}))+' <small>· '+shown.length+'</small></h3>';
  if(!shown.length) h+='<div class="card slim"><p class="sub" style="margin:0">'+esc(t('No teams finished in this period.'))+'</p></div>';
  shown.forEach(function(tr){ h+=teamCardHtml_(tr, c.canEdit, campus); });
  var also=tripsAlsoHere_(c.trips);
  if(also.length){
    h+='<h3 id="teamsAlso">'+esc(gpT('Also here in {period}',{period:teamPeriodLabel_()}))+' <small>· '+also.length+'</small></h3>'+
      '<p class="sub" style="margin:0 0 8px">'+esc(t('These teams were here during this time but left after it, so they count in the period they left — not here. Each team counts once.'))+'</p>';
    also.forEach(function(tr){ h+=teamCardHtml_(tr, c.canEdit, campus); });
  }
  var now=todayStr(), coming=c.trips.filter(function(tr){ return tr.status!=='cancelled' && (tr.to>=now || tr.pending || !tr.to); })
    .sort(function(a,b){ if(!a.from) return 1; if(!b.from) return -1; return a.from<b.from?-1:1; });
  if(coming.length){
    var comingPeople=0, pendN=0; coming.forEach(function(tr){ comingPeople+=Number(tr.size)||0; if(tr.pending) pendN++; });
    h+='<h3 id="teamsComing">'+esc(t('Here now or coming'))+' <small>· '+coming.length+(comingPeople?' · '+esc(gpT('{n} people',{n:comingPeople})):'')+(pendN?' · '+esc(gpT('{n} pending',{n:pendN})):'')+'</small></h3>';
    h+='<p class="sub" style="margin:0 0 8px">'+esc(t('Every team application is here from the day it comes in, and stays pending until its flights are confirmed. Enter their numbers once they leave — they join the dashboard then.'))+'</p>';
    coming.forEach(function(tr){ h+=teamCardHtml_(tr, c.canEdit, campus); });
  }
  return h+'</div>';
}

/* ---------- My Ministry ----------
   One page, two tabs, ONE ministry at a time. The page is built around the
   ministry you are entering numbers for — picked at the top (your own, one
   you oversee, or for an admin any on the campus), named in a banner so
   there is never a doubt whose boxes these are — then that ministry's
   dashboard, its week strip (which weeks have numbers in), and the one
   button that unfolds its form. Your own ministry gets the full daily /
   weekly form (kpiCardHtml); any other gets the weekly rows (ovWeekRowsHtml_).
   Outreach Teams is entered on its own Teams Database page instead.

   A Campus Leadership person's own row is their team's section: no weekly
   numbers (hidden for now) — leadership's rocks and the
   Monday meeting board (leadSectionHtml_). It sits last in the picker as
   "Campus Leadership" and is where the page opens for them. The person's own
   four personal numbers are off the page altogether for now (personalCardHtml_
   is kept for when they return). */
/* Only the ministries you are part of (same rule as canLogFor_ in api.js):
   your main one, the others on your profile, any you lead, and — for a
   department's Campus Leadership overseer — that department's ministries.
   An admin gets those first and then every other ministry on the campus
   (role 'admin'), always as the Department / Ministry dropdowns. */
function mmOptions_(){
  var deps=getDepartments(S.me.campus), out=[];
  var oversees=myOversightDept_(), isBL = S.me.dept===BL_DEPT;
  var push=function(d,m,role){ if(!out.some(function(o){ return o.dept===d && o.min===m; })) out.push({ dept:d, min:m, role:role }); };
  var pushKey=function(k,role){ var p=String(k||'').split('|'); if(p.length===2 && deps[p[0]] && deps[p[0]][p[1]]!==undefined && p[0]!==BL_DEPT) push(p[0], p[1], role); };
  if(S.me.ministry && !isBL) push(S.me.dept, S.me.ministry, 'main');
  (S.me.ministries||[]).forEach(function(k){ pushKey(k, 'member'); });
  (S.me.leads||[]).forEach(function(k){ pushKey(k, 'leader'); });
  if(oversees) Object.keys(deps[oversees]||{}).forEach(function(m){ push(oversees, m, 'oversee'); });
  if(S.me.isAdmin) Object.keys(deps).forEach(function(d){ if(d===BL_DEPT) return; Object.keys(deps[d]).forEach(function(m){ push(d, m, 'admin'); }); });
  else if(S.me.allMins) Object.keys(deps).forEach(function(d){ if(d===BL_DEPT) return; Object.keys(deps[d]).forEach(function(m){ push(d, m, 'all'); }); });   // the Finances leader: every ministry on the campus (not Campus Leadership) — allMins_ in api.js
  if(S.me.ministry && isBL) push(S.me.dept, blMyKey_(), 'main');   // last, never the default
  // a Campus Director or an admin can open every leadership role's board (blRoleKeys_)
  if(canBrowseBl_()) blRoleKeys_().forEach(function(k){ push(BL_DEPT, k, 'browse'); });
  return out;
}
/* ---------- Campus Leadership's roles, in the ministry picker ----------
   Oct 2026 (Uriah): "I want to be able to click different ministry from the campus
   leadership department then what leadership ministry from there." Under Campus
   Leadership the picker lists each leadership role — the two Campus Director roles kept
   apart ('@icd', '@ncd'), then a Director for each department (its name) — and picking
   one opens that role's board as they see it (blViewOf_, LW_ROLES). Your own role is
   yours as always (blMyKey_); "My week" is never anyone else's to open. Campus Directors
   and admins only — the department pulse behind a board is theirs to see (canSeePulse_). */
function canBrowseBl_(){ return !!(S.me && (S.me.isAdmin || (S.me.dept===BL_DEPT && S.me.ministry==='Campus Director'))); }
function blRoleKeys_(){
  var mins=Object.keys(getDepartments(S.me.campus)[BL_DEPT]||{});
  return (mins.indexOf('Campus Director')>-1 ? ['@icd','@ncd'] : []).concat(mins.filter(function(m){ return m!=='Campus Director'; }));
}
function blMyKey_(){
  if(S.me.ministry!=='Campus Director') return S.me.ministry;
  var tt=orgTitleOf_(S.me);
  return tt==='International Campus Director' ? '@icd' : tt==='National Campus Director' ? '@ncd' : 'Campus Director';
}
function blTitleOf_(key){ return key==='@icd' ? 'International Campus Director' : key==='@ncd' ? 'National Campus Director' : key==='Campus Director' ? 'Campus Director' : 'Director of '+key; }
function blViewOf_(key){
  if(!canBrowseBl_() || blRoleKeys_().indexOf(key)<0) return null;
  var role=key==='@icd' ? 'icd' : key==='@ncd' ? 'ncd' : 'dept';
  return { key:key, role:role, title:blTitleOf_(key), depts: role==='dept' ? [key] : PULSE_DEPTS_.slice() };
}
function mmSelected_(opts){
  if(!opts.length) return null;
  var pick=opts.filter(function(o){ return o.dept===S.mmBrowseDept && o.min===S.mmBrowseMinistry; })[0];
  if(pick) return pick;
  // a department picked with no ministry yet (the admin's Department select) → its first weekly ministry
  var inDept=opts.filter(function(o){ return o.dept===S.mmBrowseDept; });
  if(inDept.length) return inDept.filter(function(o){ return !isTeamsMinistry_(o.dept, o.min); })[0] || inDept[0];
  // your own first — for Campus Leadership that is its rocks and meeting board
  var own = opts.filter(function(o){ return o.dept===S.me.dept && o.min===(o.dept===BL_DEPT ? blMyKey_() : S.me.ministry); })[0];
  // otherwise the first weekly ministry — Outreach Teams is its own page
  return own || opts.filter(function(o){ return !isTeamsMinistry_(o.dept, o.min); })[0] || opts[0];
}
function mmOptionLabel_(o){
  if(o.dept===BL_DEPT) return '🧭 '+orgTitleText_(blTitleOf_(o.min))+(o.role==='main' ? ' · '+t('you') : '');
  return (MIN_EMOJI[o.min]?MIN_EMOJI[o.min]+' ':'')+t(o.min);
}
/* ---------- My Ministry's shell (Oct 2026, Uriah: "so cluttered, a lot of boxes") ----------
   One flat header — the ministry's name, where it sits, Switch ▾ to pick another (a sheet,
   grouped by department, with a search for admins) — then ONE row of tabs for that ministry
   (the Cafe: Today · Till · Rota · Week · Scorecard · Tasks · Rocks; most: Scorecard · Schedule ·
   Tasks · Rocks; Campus Leadership: its own tabs), and the tab's content as flat sections under
   hairlines, not cards in cards. Stats are a strip, not a grid of boxes. */
function mmPickerHtml_(opts, sel){   // the Switch ▾ sheet
  if(!S.mmPickOpen || opts.length<2) return '';
  var q=String(S.mmPickQ||'').trim().toLowerCase(), depts=[];
  opts.forEach(function(o){ if(depts.indexOf(o.dept)===-1) depts.push(o.dept); });
  var h='<div class="scrim" id="mmPickScrim"></div><div class="gtSheet mmSheet" id="mmPickSheet" role="dialog" aria-label="'+esc(t('Which ministry'))+'">'+
    '<div class="gtSheetHead"><b>'+esc(t('Which ministry'))+'</b></div>'+
    (opts.length>8 ? '<label class="gtFind">'+gptIc_('search')+'<input type="search" id="mmPickFind" value="'+esc(S.mmPickQ||'')+'" placeholder="'+esc(t('Search a ministry'))+'" autocomplete="off"></label>' : '')+
    '<div class="gtPick mmPickList">';
  var any=false;
  depts.forEach(function(d){
    var ms=opts.filter(function(o){ return o.dept===d && (!q || (mmOptionLabel_(o)+' '+o.min+' '+t(d)+' '+d).toLowerCase().indexOf(q)>-1); });
    if(!ms.length) return; any=true;
    h+='<div class="gtPickDept">'+esc(t(d))+'</div>'+ms.map(function(o){ var on=o.dept===sel.dept && o.min===sel.min;
      return '<button class="gtPickIt'+(on?' on':'')+'" data-mmpick="'+esc(o.dept)+'|'+esc(o.min)+'">'+mmOptionLabel_(o)+(on ? ' <span class="hint">✓</span>' : '')+'</button>'; }).join('');
  });
  if(!any) h+='<p class="sub" style="margin:6px 0">'+esc(t('No ministry by that name.'))+'</p>';
  return h+'</div></div>';
}
function mmHeadHtml_(opts, sel, mine){
  var isBL = sel.dept===BL_DEPT;
  var name = isBL ? t('Campus Leadership') : t(sel.min);
  var emoji = isBL ? '🧭' : (MIN_EMOJI[sel.min]||'📊');
  var leaders = isBL ? [] : ministryLeaders_(S.me.campus, sel.dept, sel.min);
  var sub=[isBL ? '' : t(sel.dept), campusName(S.me.campus)].filter(Boolean).join(' · ');
  if(leaders.length) sub+=' · 👑 '+esc(t('Led by'))+' '+leaders.map(function(p){ return esc(p.name); }).join(', ');
  var note = isBL ? '' : isWorshipMinistry_(sel.dept, sel.min) ? '' : mine ? t('Your main ministry — you are entering its numbers') : sel.role==='member' ? t('One of your ministries — you are entering its numbers') : sel.role==='leader' ? t('You lead this ministry — you are entering its numbers') : sel.role==='admin' ? t('As an admin you can see and enter its numbers') : sel.role==='all' ? t('As the Finances leader you can open every ministry on your campus') : sel.role==='oversee' ? t('Viewing as its director') : '';
  /* one row (Nov 2026, Uriah: "how can we simplify them?"): emoji, name, Switch ▾. Where it sits, who leads it, whose
     numbers these are and the quarter's report are behind a tap on the name (#mmAbout — always in the page, hidden
     until opened, flipped without a redraw). */
  var open=!!S.mmAboutOpen;
  return '<div class="mmHead'+(isBL?' leadBanner':'')+'" id="mmBanner">'+
    '<div class="mmHeadRow"><button type="button" class="mmNameBtn" id="mmNameBtn" aria-expanded="'+open+'" aria-controls="mmAbout" title="'+esc(t('About this ministry'))+'"><span class="mmBannerEmoji" aria-hidden="true">'+emoji+'</span><span class="mmNameTx"><span class="mmNameLn"><span class="mmBannerName">'+esc(name)+'</span><span class="mmNameChev" aria-hidden="true">ⓘ</span></span><small class="mmNameSub">'+esc(isBL ? campusName(S.me.campus) : [t(sel.dept), leaders.length ? '👑 '+leaders.map(function(p){ return firstName_(p.name); }).join(', ') : ''].filter(Boolean).join(' · '))+'</small></span></button>'+
    (opts.length>1 ? '<button class="mmSwitch" id="mmSwitch" aria-haspopup="dialog">'+esc(t('Switch'))+' ▾</button>' : '')+'</div>'+
    '<div class="mmAbout" id="mmAbout"'+(open ? '' : ' hidden')+'><div class="rowSub">'+sub+(note ? '<span class="mmBannerNote">'+esc(note)+'</span>' : '')+'</div>'+(typeof qrMmLinkHtml_==='function' ? qrMmLinkHtml_(sel) : '')+'</div></div>';
}
/* In two to four ministries of your own (Nov 2026, Uriah: "some people will have 2 ministry jobs … there needs to be
   some clarity around that"): one slim row under the header naming them, the open one marked, a tap opens the other.
   Only the ministries that are yours — main, the others on your profile, any you lead — never the ones an admin or a
   director can merely open; Switch ▾ stays for those. Its own attribute (data-mmgo), so Switch ▾'s rows are untouched. */
function mmMineHtml_(opts, sel){
  var own=opts.filter(function(o){ return o.role==='main' || o.role==='member' || o.role==='leader'; });
  if(own.length<2 || own.length>4) return '';
  return '<div class="mmMine" id="mmMine" role="group" aria-label="'+esc(t('Your ministries'))+'"><span class="mmMineLbl">'+esc(t('Your ministries'))+'</span>'+
    own.map(function(o){ var on=o.dept===sel.dept && o.min===sel.min;
      return '<button type="button" class="mmMinePill'+(on?' on':'')+'" data-mmgo="'+esc(o.dept)+'|'+esc(o.min)+'" aria-pressed="'+on+'">'+(o.dept===BL_DEPT ? '🧭 '+esc(t('Campus Leadership')) : mmOptionLabel_(o))+
        (o.role==='main' ? ' <small>'+esc(t('main'))+'</small>' : '')+'</button>'; }).join('')+'</div>';
}
/* the one row of tabs: [key, label, attr] — most keys are data-mmtab; a tool's own keys keep their
   own attribute (data-cafetab, data-fintab) so the tool's handlers work as before */
function mmTabsHtml_(tabs, cur, extraClass){
  if(extraClass==='mmTop3' && tabs.length>5) extraClass+=' mmTopMany';   // six or seven top tabs (YDC in beta): two rows of four, no word broken
  return '<div class="gtBar mmTabsBar"><div class="gtTabs mmTabs'+(extraClass?' '+extraClass:'')+'" role="tablist">'+tabs.map(function(x){
    return '<button class="gtTab'+(cur===x[0]?' on':'')+'" '+(x[2]||'data-mmtab')+'="'+esc(x[0])+'" role="tab">'+esc(x[1])+'</button>'; }).join('')+'</div></div>';
}
var MM_SHELL_KEYS=['mediadash','mediaplan','mediakit','somdhr','somdhelp','teamsdb','stus','evpage','localout','cninv','cnrota','orsched','ordir','orhunt','orchurch','socials','mmtools','mmplan','mmtoday','kfin','hfin','yfin','numbers','sched','tasks','okr','teams','dtsdash','dtsdb','dtsfin','sctoday','scstu','sctest','scgrade','scplace','scpay','scdash','icwed','icfast','icreq','icdash','wsweek','wsrota','wsteam','wssongs','wsdash'];
MM_SHELL_KEYS.push('whplans','whsongs','whreview','whsignup');
MM_SHELL_KEYS.push('evhub');
MM_SHELL_KEYS.push('scfam');   // YDC: parents and enrollment (teams/95-ydcfam.js)
MM_SHELL_KEYS.push('skhome');   // a community school's Dashboard (teams/85-schoolhome.js)
MM_SHELL_KEYS.push('hrdash','hrpeople');   // HR's Dashboard and People (teams/78-hrdash.js)
MM_SHELL_KEYS.push('evhub','cnhome','cnfollow');   // Community Night (teams/79-cnight.js)
MM_SHELL_KEYS.push('prhdash');   // Intercession's Dashboard (teams/84-prayhub.js)
MM_SHELL_KEYS.push('cumenu');   // the kitchen's menu (teams/83-cuhome.js)
MM_SHELL_KEYS.push('sprdash','sprlist','sprkit');   // Sports (teams/86-sports.js)
MM_SHELL_KEYS.push('cptdash','cptlist');   // Church Partnerships (teams/80-churchp.js)
MM_SHELL_KEYS.push('techdash','techrooms','techtools','opshome','opsproj','opsmaint','opsdash');   // Kitchen, Hospitality, Technical (teams/65-ops.js)   // Evangelism's week (teams/49-evhub.js)
MM_SHELL_KEYS.push('srqdash','srqin','srqweek','srqset','mbook');   // SR Ministries' quarter book (teams/38-srmin.js)   // Worship Hub's pages as My Ministry's tabs (teams/35-worshiphub.js)
function mmTabsFor_(sel, mine, schedH){
  var out=[];
  if(sel.dept==='Community Service' && sel.min==='Cafe'){
    /* Dec 2026 (Andrew: "get rid of the week 49 numbers and inputting metrics things … clear tabs of the quarter and year …
       a cafe dashboard that shows the overview"): Today · Dashboard (a top tab, like Kitchen Finance) · Our tools — no
       Scorecard to type into: the tool fills every number, and the cups are typed once a week, on Friday */
    out=[['today',t('Today'),'data-cafetab'],['cafedash',t('Dashboard'),'data-cafetab']].concat(isMbookMin_(sel) ? [['mbook',t('By month')]] : [], [['rota',t('Rota'),'data-cafetab']]).concat(S.cafe && S.cafe.canSetup ? [['setup',t('Set up'),'data-cafetab']] : []);
  } else if(sel.dept==='Skills Training' && sel.min==='Finances' && finCanEditClient_()){
    out=[['fdash',t('Dashboard'),'data-fintab'],['fmins',t('Ministries'),'data-fintab'],['finput',t('Input'),'data-fintab'],['flink',t('Link'),'data-fintab']];   // the finance tool (public/finance.html, teams/09-finance.js fin2FrameHtml_)
  } else if(isEvMinistry_(sel.dept, sel.min)){
    /* Evangelism, built round the EV leader (Dec 2026, Andrew): This week · Team schedule (the one Outreach Teams keeps) · Local
       outreach, then Ministries & contacts and the rest on Our tools (teams/49-evhub.js) */
    out=[['evhub',t('Dashboard')],['orsched',t('Calendar')],['ordir',t('Ministries & contacts')],['numbers',t('Scorecard')]];   // Dec 2026: Dashboard · Calendar (teams + local outreach, 49-evhub.js evCalHtml_)
  } else if(isTeamsMinistry_(sel.dept, sel.min)){
    out=[['teams',th_('dash')],['teamsdb',t('Database')],['orsched',t('Outreach schedules')],['localout',t('Local outreach')],['ordir',t('Ministries & contacts')],['orhunt',t('Scavenger hunt')],['orchurch',t('Churches')]];   // the teams' days with the ministries, and every ministry's people and place (teams/36-outreach.js)
  } else if(isIcpMinistry_(sel.dept, sel.min)){
    out=prhTabs_(); out.push(['numbers',t('Scorecard')]);   // Intercession: its Wednesdays and the fast, then Numbers for the one typed figure (teams/25-intercession.js)
  } else if(isSrqMinistry_(sel.dept, sel.min)){
    return srqTabs_();   // Sry Noi, LTN and Ponlork School: Dashboard · Enter a quarter · Schools & ages, nothing else — no Scorecard, Rocks or Tasks (Dec 2026, Andrew; teams/38-srmin.js)
  } else if(isWorshipMinistry_(sel.dept, sel.min)){
    return whTabs_().concat(mpTab_(sel));   // Worship Hub replaces the rota tool (Dec 2026): Plans · Songs · Admin, its own pages and nothing else (teams/35-worshiphub.js)
  } else if(isDtsMinistry_(sel.dept, sel.min)){
    out=dtsTabs_();   // GPDTS: the school's home — every number counts itself, so no Numbers tab (teams/16-dts.js); DBS, BCS, SMS and SOMD have the same, and keep their Scorecard
  } else if(isSchoolMinistry_(sel.dept, sel.min)){
    out=schTabs_(sel);   // the school tool (YDC; a community school keeps the shared Today and its Scorecard round it): roll, students, tests, payments — every number counts itself (teams/24-school.js)
  } else if(typeof opsOn_==='function' && opsOn_(sel)){
    out=opsTabs_(sel);   // Kitchen, Hospitality, Technical in beta: one simple page each, fewer tabs (teams/65-ops.js)
  } else if(isCnhMin_(sel)){
    out=[['cnhome',cnhTabName_()],['cnfollow',cnh_('fTab')],['numbers',t('Scorecard')]];   // Community Night: this week's night, the new friends (teams/79-cnight.js); the Rota beside them, Invites on Our tools
  } else if(isSprMin_(sel)){
    out=sprTabs_();   // Sports: Dashboard · Players · Coaches & kit (teams/86-sports.js)
  } else if(isCptMin_(sel)){
    out=cptTabs_();   // Church Partnerships: Dashboard · Churches (teams/80-churchp.js)
  } else if(isSocMinistry_(sel.dept, sel.min)){
    out=[['mediadash',md_('dash')],['mediaplan',md_('plan')],['mediakit',md_('kit')]].concat(isMbookMin_(sel) ? [['mbook',mbTabLabel_(sel)]] : [], [['numbers',t('Scorecard')]]);   // GP Media: what works, the week's posts, who has which camera (teams/76-media.js); By quarter is on Our tools
  } else if(hdMin_(sel) && hdCan_()){
    out=hdTabs_();   // HR, for those with HR access: Dashboard · People, then SOMD's two lists below (teams/78-hrdash.js); without it, the shared Today
  } else out=[['mmtoday',t('Today')]].concat(isKitchenMin_(sel.dept, sel.min) ? [['kfin',t('Kitchen Finance')]] : [], isHospMin_(sel.dept, sel.min) && hfCanClient_() ? [['hfin',t('Finance')]] : [], isMbookMin_(sel) ? [['mbook',mbTabLabel_(sel)]] : [], [['numbers',t('Scorecard')]]);   // By month: Train's numbers a month at a time (teams/41-mbook.js)   // Culinary: Kitchen Finance, a tab of its own beside Today (teams/32-kitchen.js)   // Today first (teams/31-today.js), then the ministry's weekly numbers page (key still 'numbers')
  var opsP=typeof opsOn_==='function' && opsOn_(sel);   // the Operations page has the schedule and SR Hospitality on it
  if(schedH && !isTeamsMinistry_(sel.dept, sel.min) && !opsP) out.push(['sched',t('Schedule')]);
  /* Evangelism's local outreach is in its Calendar tab now (49-evhub.js evCalHtml_) */   // the campus's outreach calendar, run by Evangelism (teams/44-localout.js)
  if((sel.dept==='Leadership Development' || sel.dept==='Community Service') && (sel.min==='Community Night' || sel.min==='Evangelism')) out.push(['cnrota',isCnhMin_(sel) ? t('Rota') : t('Community Night rota')]);   // who does each job at Community Night (teams/40-rota.js)
  if(evToolFor_(sel)) out.push(['evpage',t('Invite page')]);
  if(typeof stuMinFor_==='function' && stuMinFor_(sel)) out.push(['stus',t('Our students')]);
  if(sel.dept==='Leadership Development' && sttKey_(sel.min)) out.push(['numbers',t('Scorecard')]);   // the school's students, their class link (62-students.js)   // the invite QR's page and scans (47-invite.js)
  if((sel.dept==='Leadership Development' || sel.dept==='Community Service') && sel.min==='Community Night') out.push(['cninv',t('Invites')]);   // who invited whom, and who came (teams/46-cninvite.js)   // who does each job at Community Night (teams/40-rota.js)
  if(sel.dept==='Skills Training' && sel.min==='HR' && soOn_()) out.push(['somdhr','SOMD'],['somdhelp',so_('helpTab')]);   // HR's two lists (74-somd.js)
  if(isSocMinistry_(sel.dept, sel.min)) out.push(['socials',t('Our socials')]);   // Facebook, Instagram and YouTube followers count themselves (31-today.js)
  if(sel.dept==='Skills Training' && sel.min==='Hospitality' && canHospClient_() && !opsP) out.push(['goHosp',t('SR Hospitality'),'id']);   // a way in, not a tab (#goHosp opens it)
  /* Rocks and Tasks are for those who lead (Nov 2026, Uriah: "Remove all rocks from ministry pages and tasks … Leave them for
     leaders and departments. Just need to get the ministries using their app for gathering data for now"): the ministry's
     leader, Campus Leadership (its department's director) and admins still have both; everyone else has Today, the tools
     and the Scorecard. Nothing is deleted — the rocks and the ministry's task list are where they were. */
  if(typeof mpOn_==='function' && mpOn_()) out=out.concat(mpTab_(sel));   // one part, Projects, for the whole team: its rocks, projects and tasks as GP Tasks has them (97-minproj.js, Dec 2026)
  else if(mmLeads_(sel)){ out.push(['tasks',t('Tasks')]); out.push(['okr',t('Rocks')]); }   // the quarter's priorities (key still 'okr'; teams/28-rocks.js)
  return out;
}
/* Every time the app is opened a ministry's page opens on its FIRST tab — Today (Nov 2026, Uriah; teams/31-today.js).
   A tab chosen stays for that visit only (sessionStorage, as Campus Leadership's tabs do), per ministry. (The October
   "tool or numbers" flag on the phone, gp-cafe-view, is no longer read.) */
/* ---------- Three tabs (Nov 2026, Uriah: "how can we simplify them?" — "Do all") ----------
   Every ministry: Today · Our tools · Our plan. mmTabsFor_ is still the truth of what a ministry has (its keys, their
   attributes); the shell only groups them: the first is Today, 'numbers' / 'okr' / 'tasks' are the three folding
   sections of Our plan, and every other key is a big button on Our tools that opens its pane in place under one
   "← Our tools" line. So S.mmTab='okr', S.cafeTab='till', the tab kept for the visit and every deep link still land
   where they did: the section opened (and scrolled to), the tool's pane opened. Campus Leadership's rows and the
   Finances office (the finance tool) keep their own tabs. */
var MM_PLAN_KEYS=['mproj','numbers','okr','tasks'];   // Projects (97-minproj.js) leads Our plan; it stands in for Rocks and Tasks
MM_SHELL_KEYS.push('mproj');
function mpTab_(sel){ return typeof mpOn_==='function' && mpOn_() && mpSees_(sel) ? [['mproj',mp_('tab')]] : []; }
var MM_TOP_X=['cumenu','hrpeople','cptlist','sprlist','sprkit','teamsdb','kfin','hfin','yfin','cafedash','mbook','scgrade','opsmaint','somdhr','somdhelp','mediaplan','mediakit','opsproj','techrooms','techtools'];   // a top tab of its own, never a button on Our tools
/* … and, for Evangelism, the team schedule and local outreach (Dec 2026) */
function mmTopX_(sel){ if(isYdcMin_(sel.dept, sel.min) && typeof ydTrackOn_==='function' && ydTrackOn_()) return MM_TOP_X.filter(function(k){ return k!=='yfin'; }).concat(['sctoday','scstu']);   // YDC's classroom: Dashboard · Class · Grades · Students on top; the Level test, Tests, Payments and Finance on Our tools
  if(isSocMinistry_(sel.dept, sel.min)) return MM_TOP_X.filter(function(k){ return k!=='mbook'; });   // GP Media's quarters fill themselves in: on Our tools
  if(isSchoolMinistry_(sel.dept, sel.min) && schOptIn_(sel.dept, sel.min)) return MM_TOP_X.concat(['sctoday','scstu']);   // a community school: Dashboard · Roll · Students
  if(isCnhMin_(sel)) return MM_TOP_X.concat(['cnfollow','cnrota']);   // Community Night
  return isEvMinistry_(sel.dept, sel.min) ? MM_TOP_X.concat(['orsched']) : MM_TOP_X; }
var MM_TOOL_INFO={
  mbook:['📅','Each quarter’s views, interactions and posts'],
  evpage:['📲','What people see when they scan an invite QR, and every team’s scans'],
  stus:['🎓','Every student, their mentor and strengths, and the class link'],
  till:['🧾','Take orders and count the day’s sales'], rota:['🗓️','Who is on which shift'], week:['📈','The week’s cups, sales and best sellers'], setup:['⚙️','Menu, checklists and shifts'],
  scfam:['👨‍👩‍👧','The link and QR for parents, who is waiting to start, and payments to check'], scplace:['🧭','The English level test: the link to send, and who it placed'], yfin:['💰','Fees in, expenses, advances and the rent'],
  sctoday:['✅','Take today’s roll'], scstu:['🎒','Every student’s page'], sctest:['📝','Test scores and passing'], scpay:['💵','Who has paid'], scdash:['📊','Enrolment, attendance and results'],
  dtsdb:['🗂️','Speakers, students, events and outreach'], dtsfin:['💰','Fees, income, expenses and the budget'],
  icwed:['📅','Every Wednesday, planned or past'], icfast:['🕊️','Plan the fast and its gatherings'], icreq:['🙏','Prayer needs sent to the team'], icdash:['📊','Wednesdays, hours and testimonies'],
  wsrota:['🗓️','Who plays and sings each service'], wsteam:['🎸','The musicians and what they play'], wssongs:['🎵','Our song list'], wsdash:['📊','Services, practice and training'],
  localout:['📍','Parks, schools, English corners, game nights: who is going'],
  cninv:['🙋','Who invited whom, and who came — at the door'],
  cnrota:['🌙','Kids ministry, welcome team, worship team, MC and speaker'],
  orsched:['📅','Plan each team’s days with the ministries'], orhunt:['🗺️','How far each team has got, and the list'], orchurch:['⛪','The churches we go to, where they are, and who of us goes'], ordir:['📇','The ministries teams go to: who to call, where, when'],
  socials:['📲','Followers come in by themselves'], sched:['📅','This week’s schedule'], goHosp:['🛏️','Rooms, beds and bookings']
};
function mmLeads_(sel){ return sel.dept===BL_DEPT || canEditMetricsClient_(S.me.campus, sel.dept, sel.min); }
/* GPDTS keeps its own row of tabs — Dashboard · Database · Finances (· Tasks · Rocks for those who lead) — Nov 2026, Andrew:
   "Let's not have that apply for the GP DTS" */
function mmSimple_(sel){ return sel.dept!==BL_DEPT && !isSrqMinistry_(sel.dept, sel.min) && !isWorshipMinistry_(sel.dept, sel.min) && !(sel.dept==='Skills Training' && sel.min==='Finances' && finCanEditClient_()) && !isDtsMinistry_(sel.dept, sel.min); }
function mmPlanMem_(){ if(!S.mmPlanOpen){ try { S.mmPlanOpen=JSON.parse(sessionStorage.getItem('gp-mm-plan')||'{}') || {}; } catch(e){ S.mmPlanOpen={}; } } return S.mmPlanOpen; }
function mmPlanSet_(k, on){ var m=mmPlanMem_(); m[k]=!!on; try { sessionStorage.setItem('gp-mm-plan', JSON.stringify(m)); } catch(e){} }
/* open: the one asked for; what was opened earlier in the visit; and, arriving on Our plan itself, the first (the Scorecard) */
function mmPlanIsOpen_(k, cur, first){ var m=mmPlanMem_(); if(cur===k) return true; return m[k]!==undefined ? !!m[k] : (cur==='mmplan' && k===first); }
function mmPlanSum_(k, sel){
  try {
    if(k==='mproj') return mpSum_(sel);
    if(k==='okr'){ var l=rocksFor_(S.me.campus, sel.dept, sel.min, 'now'); return l.length ? gpT('{d} of {n} on track',{d:rkOnTrack_(l), n:l.length}) : t('None yet'); }
    if(k==='tasks'){ if(!S.gpt) return ''; var ids=gptLists_({ dept:sel.dept, min:sel.min }).map(function(L){ return L.id; });
      return gpT('{n} open',{n:(S.gpt.tasks||[]).filter(function(x){ return ids.indexOf(x.listId)>-1 && !x.done && x.status!=='declined'; }).length}); }
    if(k==='numbers'){ var data=tdData_(sel); if(!data) return ''; var R=tdRingCalc_(sel, data, tdMetrics_(sel)); return R.goals ? R.line : ''; }
  } catch(e){}
  return '';
}
/* Our plan: the Scorecard, the Rocks and the Tasks, stacked — each a line until opened (which are open is kept for the visit) */
function mmPlanHtml_(sel, cur, keys, paneOf){
  var NAMES={ mproj:['📁',typeof mp_==='function' ? mp_('tab') : ''], numbers:['📊',t('Scorecard')], okr:['🪨',t('Rocks')], tasks:['✅',t('Tasks')] };
  /* what "Our plan" is, in a line (Dec 2026, Andrew: "I'm not sure … what 'our plan' is") */
  var SAY={ mproj:typeof mp_==='function' ? mp_('say') : '', numbers:t('📊 Scorecard: the numbers we report each week.'), okr:t('🪨 Rocks: the three or four big things we must get done this quarter.'), tasks:t('✅ Tasks: the jobs on our list, each given to someone.') };
  var what=keys.length>1 ? '<p class="hint mmPlanWhat" id="mmPlanWhat"><b>'+esc(t('Our plan is how we get there.'))+'</b> '+keys.map(function(k){ return esc(SAY[k]||''); }).join(' ')+'</p>' : '';
  return '<div class="mmPlan" id="mmPlan">'+what+keys.map(function(k){
    var open=mmPlanIsOpen_(k, cur, keys[0]), sum=mmPlanSum_(k, sel);
    if(open) mmPlanMem_()[k]=true;
    return '<section class="mmPlanSec'+(open?' open':'')+'" id="mmPlan_'+k+'" data-mmplansec="'+k+'"><button type="button" class="mmPlanHead" data-mmplan="'+k+'" aria-expanded="'+open+'" aria-controls="mmPlanBody_'+k+'">'+
      '<span class="mmPlanIc" aria-hidden="true">'+NAMES[k][0]+'</span><b>'+esc(NAMES[k][1])+'</b>'+(sum ? '<span class="mmPlanSum">'+esc(sum)+'</span>' : '')+'<span class="mmPlanChev" aria-hidden="true">'+(open ? '▾' : '▸')+'</span></button>'+
      (open ? '<div class="mmPlanBody" id="mmPlanBody_'+k+'">'+paneOf(k)+'</div>' : '')+'</section>'; }).join('')+'</div>';
}
/* Our tools: one big button per tool page, each with its own attribute (data-cafetab, data-mmtab, an id) so the tool's handlers work as before */
function mmToolsHtml_(tools){
  var mmToolN_=0;   // the app look: a soft colour each, in turn
  return '<div class="card mmTools" id="mmTools">'+tools.map(function(x){ var info=MM_TOOL_INFO[x[0]] || ['🧰',''];
    return '<button type="button" class="mmTool qc-'+QA_COLORS[mmToolN_++ % QA_COLORS.length]+'"'+(info[1] ? ' title="'+esc(t(info[1]))+'"' : '')+' '+(x[2]||'data-mmtab')+'="'+esc(x[0])+'"><span class="mmToolIc" aria-hidden="true">'+info[0]+'</span><b>'+esc(x[1])+'</b>'+(info[1] ? '<small>'+esc(t(info[1]))+'</small>' : '')+'</button>'; }).join('')+'</div>';
}
function mmToolBackHtml_(name){ return '<div class="mmToolBack"><button type="button" class="linkbtn" id="mmToolBack" data-mmtab="mmtools">← '+esc(t('Our tools'))+'</button><b>'+esc(name)+'</b></div>'; }
/* after a draw: a section asked for from elsewhere (S.mmTab='okr' — the bell, a link, search) is scrolled to, once */
function mmPlanAfter_(){
  var sec=S.mmPlanWant && document.getElementById('mmPlan_'+S.mmPlanWant), stamp=mmTabKey_()+'|'+S.mmPlanWant;
  if(!sec || S.view!=='ministry'){ if(!document.getElementById('mmPlan')) S.mmPlanDone=''; return; }
  if(S.mmPlanDone===stamp) return; S.mmPlanDone=stamp;
  if(sec===sec.parentNode.querySelector('.mmPlanSec')) return;   // the first one is already in sight
  setTimeout(function(){ var el=document.getElementById(sec.id); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start' }); }, 40);
}
function mmTabKey_(){ return (S.mmBrowseDept||'')+'|'+(S.mmBrowseMinistry||''); }
function mmTabKeep_(k){ try { var m=JSON.parse(sessionStorage.getItem('gp-mm-tab')||'{}'); m[mmTabKey_()]=k; sessionStorage.setItem('gp-mm-tab', JSON.stringify(m)); } catch(e){} }
function mmTabKept_(){ try { var m=JSON.parse(sessionStorage.getItem('gp-mm-tab')||'{}'); return m[mmTabKey_()] || ''; } catch(e){ return ''; } }
function mmCurTab_(sel, tabs){
  var keys=tabs.map(function(x){ return x[0]; });
  if((S.mmTab==='okr' || S.mmTab==='tasks') && keys.indexOf(S.mmTab)===-1 && keys.indexOf('mproj')>-1) S.mmTab='mproj';   // the bell, a link, search: its rocks and tasks are Projects now
  if(MM_SHELL_KEYS.indexOf(S.mmTab)>-1 && keys.indexOf(S.mmTab)>-1) return S.mmTab;
  if(S.mmTab==='ministry' && !S.mmTabTouched){ var kept=mmTabKept_(); if(kept && keys.indexOf(kept)>-1){ if(MM_SHELL_KEYS.indexOf(kept)>-1) S.mmTab=kept; else if(sel.min==='Cafe') S.cafeTab=kept; else S.finTab=kept; S.mmTabTouched=true; return kept; } }
  if(sel.dept==='Community Service' && sel.min==='Cafe'){ if(S.cafeTab==='week') S.cafeTab='cafedash'; return keys.indexOf(S.cafeTab)>-1 ? S.cafeTab : 'today'; }   // the old Week tool is the Dashboard's Week (Dec 2026)
  if(sel.dept==='Skills Training' && sel.min==='Finances' && finCanEditClient_()) return keys.indexOf(S.finTab)>-1 ? S.finTab : 'fdash';
  return keys[0];
}
/* the month / quarter / year figures, folded under the Scorecard so the page is the board, the week and no more
   (open or shut is remembered for the visit) */
function mmGlanceHtml_(inner){
  return inner ? '<details class="mmGlance" id="mmGlance"'+(S.mmGlanceOpen?' open':'')+'><summary>📈 '+esc(t('Month, quarter and year totals'))+'</summary>'+inner+'</details>' : '';
}
function myMinistryHtml(){
  var h='<button class="linkbtn" id="ministryBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button>';
  var opts=mmOptions_(), sel=mmSelected_(opts);
  /* someone whose job is YWAM GP itself: their page is YWAM GP's — no campus ministry is asked for (an admin among them
     can still open a campus ministry from it, and comes back by the link on top) */
  if(gpHomeIs_(S.me)){
    if(!sel || !S.gpmAway) return h+gpMinistryHtml_(opts.length>0);
    h+='<button class="linkbtn" id="gpmBack" style="text-align:left;text-decoration:none;padding-left:0">🌏 '+esc(t('Back to YWAM GP'))+'</button>';
  }
  if(!sel){
    return h+'<h2>'+esc(t('My Ministry'))+'</h2><div class="card"><p class="sub" style="margin:4px 0 10px">'+
      esc(t('Set your ministry on the Profile tab and your team’s Scorecard will show up here, ready to fill in.'))+'</p>'+
      '<button class="btn ghost" id="goProfile">'+esc(t('Choose my ministry'))+'</button></div>';
  }
  var selMine = sel.dept===S.me.dept && (sel.dept===BL_DEPT ? sel.min===blMyKey_() : sel.min===S.me.ministry);
  var leadRow = !!(sel.dept===BL_DEPT && ((selMine && S.me.ministry) || (!selMine && blViewOf_(sel.min))));   // the rows with LW tabs
  /* anything that asks for "the Rocks tab" (S.mmTab='okr') lands on a leadership row's own Rocks tab */
  if(leadRow && S.mmTab==='okr'){ S.lwTab='okrs'; S.mmTab='ministry'; }
  S.mmBrowseDept=sel.dept; S.mmBrowseMinistry=sel.min;
  var mine = selMine;
  h+='<div class="mmPage">'+mmHeadHtml_(opts, sel, mine)+mmMineHtml_(opts, sel)+dmWayInHtml_(sel)+mmPickerHtml_(opts, sel);
  // Campus Leadership: its rocks and the Monday meeting board, no weekly numbers (hidden for now)
  S.leadShown = sel.dept===BL_DEPT;
  if(S.leadShown){
    var view = mine ? null : blViewOf_(sel.min);   // another leadership role's board, as they see it
    S.lwView = view;
    var pd = mine ? pulseDeptsForMe_() : view ? view.depts : [];
    var ph = pd.map(function(d){ return pulseCardHtml_(d, pd.length>1); }).join('');
    /* Your own leadership row: "My week" first — the numbers come from it — and
       the board, pulse and the Director's quarter a tab away. */
    if((mine && S.me.dept===BL_DEPT && S.me.ministry) || view){
      /* each role its own board — the tabs' order, what Overview leads with (LW_ROLES) */
      var role=view ? view.role : lwRole_(), R=LW_ROLES[role];
      var tabList=(view ? R.tabs.filter(function(k){ return k!=='week'; }) : R.tabs).filter(function(k){ return (k!=='vision' || featureOn_('vision')) && (k!=='dmeet' || dmOn_()); });   // the Vision tab is in beta (59-beta.js)   // someone else's week is theirs
      /* Dec 2026 (Uriah): the Leadership Development director plans Community Night; the Campus Directors the Friday staff development (teams/40-rota.js) */
      if(role==='dept' && (view ? view.key : S.me.ministry)===deptOfMinistry(S.me.campus, 'Community Night', 'Leadership Development') && tabList.indexOf('cnrota')<0) tabList=tabList.slice(0,2).concat(['cnrota'], tabList.slice(2));

      var lwt=tabList.indexOf(S.lwTab)>-1 ? S.lwTab : tabList[0];
      if(view){
        var holder=((orgCampus_(S.me.campus)||{}).clt||[]).filter(function(p){ return p.title===view.title; })[0];
        h+='<div class="orgYou">👁️ '+esc(gpT('Viewing: {title}',{title:orgTitleText_(view.title)}))+' · '+esc(holder ? holder.name : t('Nobody yet'))+'</div>';
      } else {
        /* who you are on the team — International / National Campus Director, Director of … */
        var myTitle=orgTitleOf_(S.me);
        if(myTitle) h+='<div class="orgYou">🧭 '+esc(gpT('Your role: {title}',{title:orgTitleText_(myTitle)}))+'</div>';
      }
      var TABS={ vision:vs_('tab'), dmeet:dm_('tab'), cnrota:t('Rota'), sdev:t('Fridays'), week:t('My week'), base: role==='dept' ? (view ? t(view.key) : t('My department')) : t('Overview'), money:t('Finances'), board:t('Meeting'), okrs:t('Rocks'), struct:t('Structure'), mentors:t('Mentors') };
      /* in beta (part leadtiles; Dec 2026, Uriah: "can't all the tabs be put into tiles on the overview page … with expansions when you
         click them"): no row of tabs — the Overview leads with a tile a tab, a tap opens it under "← Overview" */
      var tiles=typeof featureOn_==='function' && featureOn_('leadtiles');
      if(!tiles) h+=mmTabsHtml_(tabList.map(function(k){ return [k, TABS[k], 'data-lwtab']; }), lwt, 'lwSeg'+(tabList.length>6 ? ' lwSeg4' : ''));   // seven tabs: two rows of four, not a third row
      else if(lwt!=='base') h+='<div class="mmToolBack lwTileBack" id="lwTileBack"><button class="linkbtn" data-lwtab="base">← '+esc(TABS.base)+'</button><b>'+esc(TABS[lwt])+'</b></div>';
      if(R.focus && !tiles) h+='<p class="hint lwFocus">'+esc(t(R.focus))+'</p>';
      var pane;
      if(lwt==='week') pane=lwHtml_();
      // the base's finances: the finance tool's Dashboard (public/finance.html, teams/09-finance.js)
      else if(lwt==='money') pane='<div class="campusSeg fin2LeadSeg" style="max-width:none">'+[['dash',t('Dashboard')],['mins',t('Ministries')]].map(function(x){ return '<button class="campusBtn'+((S.finLeadView||'dash')===x[0]?' on':'')+'" data-finlead="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'+fin2FrameHtml_(S.finLeadView==='mins' ? 'mins' : 'dash');   // the finance tool, read-only for leadership: its Dashboard or Ministries
      else if(lwt==='dmeet') pane=dmHtml_(view ? view.key : S.me.ministry, true);   // the department's own weekly meeting (teams/72-deptmeet.js)
      else if(lwt==='sdev') pane=rotaHtml_('sd', true);   // the Friday staff development plan for the quarter (teams/40-rota.js)
      else if(lwt==='cnrota') pane=rotaHtml_('cn', true);
      else if(lwt==='mentors') pane=lmenHtml_();   // who mentors whom on the campus, set or changed by leadership (teams/05-admin-hr.js)
      else if(lwt==='struct') pane=sbLeadHtml_();   // the quarter's structure as a whiteboard tree (teams/23-structure.js)
      else if(lwt==='vision') pane=visionBodyHtml_();   // our vision, one plan for all of YWAM GP (teams/58-vision.js)
      else if(lwt==='okrs') pane=rocksTabHtml_({ dept:BL_DEPT, min:'' });   // leadership's rocks — the ones the meeting shows — and (admins) every department's
      else if(lwt==='base') pane=(tiles ? lwTilesHtml_(tabList, TABS)+leadBaseHtml_(ph, true) : lwStarLineHtml_()+leadBaseHtml_(ph));   // the role's own numbers (Dec 2026, Uriah: the leadership-team card at the foot isn't needed)
      else pane=leadSectionHtml_();
      return h+'<div class="mmPane'+(tiles?' lwTilesOn':'')+'">'+pane+'</div></div>';
    }
    return h+'<div class="mmPane">'+ph+orgCltCardHtml_(S.me.campus)+leadRocksDashHtml_()+leadSectionHtml_()+'</div></div>';
  }
  /* the Admin ministry is its own page, not a ministry shell (Dec 2026, Uriah; teams/67-govreport.js) */
  if(typeof isAdminMin_==='function' && isAdminMin_(sel) && aoCan_()){
    var aoP=mpTab_(sel).length;   // the office has its own tabs: its projects are one line on top, and a page under one ← line
    if(aoP && S.mmTab==='mproj') return h+'<div class="mmPane"><button type="button" class="linkbtn gdBack" data-mmtab="ministry">← '+esc(mp_('office'))+'</button>'+mpHtml_(sel)+'</div></div>';
    return h+'<div class="mmPane aoPane">'+(aoP ? '<button type="button" class="linkbtn mpOld" style="margin:0 0 10px" data-mmtab="mproj">📁 '+esc(mp_('tab'))+' ›</button>' : '')+aoHtml_(true)+'</div></div>'; }
  var schedH = (typeof dutyHtml==='function') ? schedMinistryHtml_(sel.dept, sel.min) : '';
  var tabs=mmTabsFor_(sel, mine, schedH), simple=mmSimple_(sel), top='', planKeys=[], tools=[], TOPX=mmTopX_(sel);
  if(simple){
    planKeys=MM_PLAN_KEYS.filter(function(k){ return tabs.some(function(x){ return x[0]===k; }); });
    tools=tabs.slice(1).filter(function(x){ return MM_PLAN_KEYS.indexOf(x[0])===-1 && TOPX.indexOf(x[0])===-1; });
  }
  var planOne=planKeys.length===1, planTab=!planKeys.length ? [] : [['mmplan', planOne && planKeys[0]==='numbers' ? t('Scorecard') : navLabel_('Our plan')]];   // only the Scorecard left: the tab is the Scorecard itself, nothing to fold
  var cur=mmCurTab_(sel, simple ? tabs.concat(tools.length ? [['mmtools']] : [], planTab) : tabs);
  var ENDX=typeof opsEndTabs_==='function' ? opsEndTabs_(sel) : [];   // tabs after Our plan (Hospitality's Finance, 65-ops.js)
  var topX=simple ? tabs.filter(function(x){ return TOPX.indexOf(x[0])>-1 && ENDX.indexOf(x[0])===-1; }) : [];
  var endX=simple ? tabs.filter(function(x){ return ENDX.indexOf(x[0])>-1; }) : [];   // tabs of their own beside Today: Kitchen Finance, the Cafe's Dashboard
  if(simple) top = cur===tabs[0][0] ? 'today' : TOPX.indexOf(cur)>-1 ? cur : (cur==='mmplan' || planKeys.indexOf(cur)>-1) ? 'plan' : (MM_PLAN_KEYS.indexOf(cur)>-1 || !tools.length) ? 'today' : 'tools';
  if(simple && top==='today') cur=tabs[0][0];
  S.mmPlanWant = top==='plan' && cur!=='mmplan' ? cur : '';
  if(sel.dept==='Community Service' && sel.min==='Cafe' && cur!=='numbers' && MM_SHELL_KEYS.indexOf(cur)===-1) S.cafeTab=cur;
  if(simple) h+=mmTabsHtml_([[tabs[0][0], (tabs[0][0]==='evhub' || tabs[0][0]==='scdash' || tabs[0][0]==='mediadash' || tabs[0][0]==='techdash' || tabs[0][0]==='hrdash' || tabs[0][0]==='cnhome' || tabs[0][0]==='skhome' || tabs[0][0]==='cptdash' || tabs[0][0]==='sprdash' || tabs[0][0]==='prhdash' || tabs[0][0]==='teams' || tabs[0][0]==='opsproj' || tabs[0][0]==='opsdash') ? tabs[0][1] : t('Today'), tabs[0][2]]].concat(topX.map(function(x){ return [x[0], x[0]==='kfin' ? navLabel_('Kitchen Finance') : x[1], x[2]]; }), tools.length ? [['mmtools', navLabel_('Our tools')]] : [], planTab, endX), top==='today' ? tabs[0][0] : TOPX.indexOf(top)>-1 ? top : top==='tools' ? 'mmtools' : 'mmplan', 'mmTop3');
  else h+=mmTabsHtml_(tabs, cur);
  var pane='';
  var mmTop=(sel.dept==='Skills Training' && sel.min==='Hospitality' && canHospClient_()) ? hospChangesHtml_(S.hospNews, false) : '';   // a team's new dates, someone who left (Nov 2026)
  S.mmSkip=autoMetricsFor(S.me.campus, sel.dept, sel.min);   // what counts itself (GPDTS) is not "logged" by hand
  if(cur===tabs[0][0] && cur!=='prhdash' && cur!=='teams' && tdToolMin_(sel) && !isWorshipMinistry_(sel.dept, sel.min) && !(sel.dept===CAFE_D && sel.min===CAFE_M)) mmTop+=todayStripHtml_(sel);
  if(cur===tabs[0][0] && cur!=='evhub' && typeof orComingHtml_==='function') mmTop+=orComingHtml_(sel);   // teams coming to help this ministry (teams/36-outreach.js)   // a ministry with its own daily home: the streak, the ring, the win of the day on top of it (teams/31-today.js)
  S.orEv=typeof isEvMinistry_==='function' && isEvMinistry_(sel.dept, sel.min);   // Evangelism's page highlights evangelism on the teams' calendar (36-outreach.js orEvHi_)
  if(cur===tabs[0][0] && hdMin_(sel) && !hdCan_()) mmTop=hdNoAccessHtml_()+mmTop;   // in HR, without HR access: what to ask for (teams/78-hrdash.js)
  if(cur===tabs[0][0] && typeof mpOn_==='function' && mpOn_()) mmTop=mkStripHtml_(sel, tabs[0][0], tabs.some(function(x){ return x[0]==='numbers'; }))+mmTop;   // the big numbers it tracks (97-minproj.js)
  if(cur==='mproj' && !simple) pane=mpHtml_(sel);   // a ministry with its own tabs (GPDTS, Worship Hub, the Finances office): a tab there, in Our plan everywhere else
  else if(cur==='mmtoday') pane=todayPaneHtml_(sel);
  else if(cur==='hrdash') pane=hdDashHtml_();   // HR (teams/78-hrdash.js)
  else if(cur==='hrpeople') pane=hdPeopleHtml_();
  else if(cur==='mediadash') pane=mdHtml_();   // GP Media (teams/76-media.js)
  else if(cur==='mediaplan') pane=mdPlanHtml_();
  else if(cur==='mediakit') pane=mdKitHtml_();
  else if(cur==='evhub') pane=evHubHtml_(sel);   // Evangelism's week: teams, visits, ministries to ask, transport (teams/49-evhub.js)   // Today: tap counters, the week's ring, the streak, the win of the day, the Friday wrap
  else if(DTS_TABS.indexOf(cur)>-1){ dtsSwap_(sel.min); pane=dtsPaneHtml_(cur); }
  else if(whTabKey_(cur)) pane=wsHubHtml_();   // Worship Hub (teams/35-worshiphub.js)
  else if(WS_TABS.indexOf(cur)>-1) pane=wsPaneHtml_(cur);
  else if(SRQ_TABS.indexOf(cur)>-1) pane=srqPaneHtml_(cur);   // SR Ministries' quarter book (38-srmin.js)
  else if(SCH_TABS.indexOf(cur)>-1) pane=schPaneHtml_(cur);
  else if(ICP_TABS.indexOf(cur)>-1) pane=icpPaneHtml_(cur);
  else if(cur==='kfin') pane=kfPaneHtml_();
  else if(cur==='hfin') pane=hfPaneHtml_();   // Hospitality's finances, a month at a time (teams/52-hospfin.js)
  else if(cur==='yfin') pane=yfPaneHtml_();   // YDC's finances, Month | Quarter (teams/53-ydcfin.js)
  else if(cur==='evpage') pane=evAdminHtml_(true);
  else if(cur==='stus') pane=stuMinHtml_(sel);   // the school's students (62-students.js)   // the invite QR's page and scans (47-invite.js)
  else if(cur==='somdhr') pane=somdHrHtml_();   // SOMD and who needs help (74-somd.js)
  else if(cur==='somdhelp') pane=helpHtml_();
  else if(cur==='cnrota') pane=rotaHtml_('cn', true);   // Community Night rota (teams/40-rota.js)
  else if(cur==='localout') pane=loHtml_(true);   // local outreach (teams/44-localout.js)
  else if(cur==='cninv') pane=cniHtml_(true);   // Community Night invites (teams/46-cninvite.js)
  else if(cur==='mbook') pane=mbHtml_(sel);
  else if(cur==='opshome') pane=isKitchenMin_(sel.dept, sel.min) ? cuhHtml_(sel) : opsHomeHtml_(sel);   // the kitchen's day (teams/83-cuhome.js)
  else if(cur==='cumenu') pane=cuhMenuHtml_();
  else if(cur==='opsproj') pane=opsProjHtml_();
  else if(cur==='opsmaint') pane=tcSchedHtml_();   // every A/C, then the routine checks (teams/77-tech.js)
  else if(cur==='techdash') pane=tcDashHtml_();
  else if(cur==='cnhome') pane=cnhHtml_(sel);   // Community Night (teams/79-cnight.js)
  else if(cur==='cnfollow') pane=cnhFollowHtml_();
  else if(cur==='prhdash') pane=prhDashHtml_(sel);   // Intercession (teams/84-prayhub.js)
  else if(cur==='sprdash') pane=sprDashHtml_();   // Sports (teams/86-sports.js)
  else if(cur==='sprlist') pane=sprListHtml_();
  else if(cur==='sprkit') pane=sprKitHtml_();
  else if(cur==='cptdash') pane=cptDashHtml_();   // Church Partnerships (teams/80-churchp.js)
  else if(cur==='cptlist') pane=cptListHtml_();
  else if(cur==='techtools') pane=tcToolsHtml_();
  else if(cur==='techrooms') pane=tcRoomsHtml_();
  else if(cur==='opsdash') pane=opsHospDashHtml_(sel);   // Hospitality's Dashboard (65-ops.js)   // Train's and the Cafe's numbers month by month (teams/41-mbook.js)
  else if(cur==='orsched') pane=S.orEv ? evCalHtml_() : orSchedHtml_();   // Evangelism: teams and local outreach together (49-evhub.js)   // Outreach Teams: the teams' schedules (teams/36-outreach.js)
  else if(cur==='orchurch') pane=chHtml_();   // the churches we go to (teams/51-churches.js)
  else if(cur==='orhunt') pane=hbHtml_();   // the teams' scavenger hunt (end of teams/36-outreach.js)
  else if(cur==='ordir') pane=orDirHtml_();   // … and every ministry's leaders, place and contacts   // Culinary's Kitchen Finance (teams/32-kitchen.js)
  else if(cur==='mmtools') pane=mmToolsHtml_(tools);
  else if(top==='plan') pane='';   // built below, once the Scorecard's pane can be asked for
  else if(cur==='okr') pane=rocksTabHtml_(sel);
  else if(cur==='tasks'){ S.gptFrom='ministry'; pane=gptPageHtml_({ dept:sel.dept, min:sel.min }, true); }
  else if(cur==='sched') pane=schedH;
  else if(cur==='teams'){
    /* the Dashboard (teams/82-teamhub.js), then the streak and the win of the day; the Teams Database is a tab of its own beside it (Dec 2026, Andrew); one small way to it stays here */
    pane=schedH+thHtml_()+todayStripHtml_(sel)+'<button class="btn ghost" id="goTeamsDb">🗂️ '+esc(t('Open the Teams Database'))+'</button>';
  }
  else if(cur==='teamsdb') pane=teamsMinistryHtml_(S.me.campus);   // Outreach Teams' Database tab (Dec 2026)
  else if(cur==='fdash' || cur==='finput' || cur==='fmins' || cur==='flink') pane=fin2FrameHtml_(cur==='finput' ? 'input' : cur==='fmins' ? 'mins' : cur==='flink' ? 'link' : 'dash');
  else if(cur==='socials') pane=socHtml_(sel);
  else if(cur!=='numbers' && top!=='plan') pane=cafeHtml_(true);   // the Cafe runs its day here — open, sell, close, the rota — and its numbers fill themselves in
  var numbersPane=function(){
    var pane='';
    /* The week's numbers — status, who is responsible, and the boxes themselves, already open when
       the week has nothing in yet — then the at-a-glance figures. */
    var noType=gpNoTyping_();   // nobody types numbers to report them (01-core.js): the board shows what the app counts
    if(noType) pane+='<p class="hint" id="noTypeHint">🔄 '+esc(t('These numbers count themselves from what this ministry does in the app — nothing to type here.'))+'</p>';
    else if(sel.dept==='Community Service' && sel.min==='Cafe') pane+='<p class="hint">'+esc(t('When the cafe tool is used, these numbers fill themselves in from it.'))+'</p>';
    if(S.mmSkip.length && isSocMinistry_(sel.dept, sel.min)) pane+='<p class="hint" id="socAutoHint">🔄 '+esc(t('Followers on Facebook, Instagram and YouTube come in by themselves from our socials. Enter the rest here.'))+'</p>';
    else if(S.mmSkip.length && isWorshipMinistry_(sel.dept, sel.min)) pane+='<p class="hint" id="wsAutoHint">🔄 '+esc(t('Services held, attendance, practice hours, musicians in training and our own songs count themselves from the rota. Enter the rest here.'))+'</p>';
    else if(S.mmSkip.length && (CS_AUTO_METRICS[sel.min] || isCptMin_(sel) || isSprMin_(sel) || (sel.dept==='Skills Training' && ST_AUTO_METRICS[sel.min]))) pane+='<p class="hint" id="toolAutoHint">🔄 '+esc(t('Some of these numbers count themselves from what the app already gathers (the boxes for them are left out). Enter the rest here.'))+'</p>';
    else if(S.mmSkip.length && sel.dept==='Leadership Development' && !isDtsMinistry_(sel.dept, sel.min)) pane+='<p class="hint" id="pipeAutoHint">🔄 '+esc(t('Students enrolled and graduated, and the next school’s applications and contacts, count themselves from the portal. Enter the rest here.'))+'</p>';
    else if(S.mmSkip.length) pane+='<p class="hint" id="dtsAutoHint">🔄 '+esc(isIcpMinistry_(sel.dept, sel.min) ? t('Prayer meetings, prayer hours, ministries covered and testimonies count themselves from the Wednesdays and the fast — enter the director’s weekly score here.') : t('Applied, accepted, enrolled, graduated, potential staff and students contacted count themselves from the portal — see the Dashboard. Enter the rest here.'))+'</p>';
    if(mine){
      var wk=kpiViewWeek(), akey=sel.dept+'|'+sel.min+'|'+wk;
      if(S.ministry && S.kpiAutoKey!==akey){
        S.kpiAutoKey=akey;
        S.kpiInputOpen=!ministryWeekLogged_(S.ministry, wk);
        if(S.kpiInputOpen){ S.dbAcc.kpiDay=true; S.dbAcc.kpiWeek=true; S.dbAcc.kpiMonth=true; S.dbAcc.kpiQuarter=true; }
      }
      pane+=scoreBoardHtml_(S.me.campus, sel.dept, sel.min, S.ministry, wk);   // the board: each number against its goal (teams/28-rocks.js)
      if(!noType){ pane+=ministryWeekStatusHtml_(S.ministry, wk, null);
        if(S.kpiInputOpen) pane+=kpiCardHtml(wk); }
      if(sel.dept==='Skills Training' && sel.min==='Finances') pane+=staffDebtCardHtml_();
      pane+=mmGlanceHtml_(ministryDashboardHtml_(S.me.campus, sel.dept, sel.min, S.ministry));
    } else {
      var data=S.oversee[sel.min];
      if(!data && S.ovError[sel.min]){
        pane+='<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(gpT('Couldn’t load {ministry}’s numbers.',{ministry:t(sel.min)}))+'</p>'+
          '<p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.ovError[sel.min])+'</p>'+
          '<button class="btn ghost" id="ovRetry" data-ministry="'+esc(sel.min)+'" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
      }
      else if(!data) pane+='<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
      else {
        var owk=ovWeekFor_(sel.min), okey=sel.dept+'|'+sel.min+'|'+owk;
        S.ovAutoKey=S.ovAutoKey||{};
        if(S.ovAutoKey[sel.min]!==okey){ S.ovAutoKey[sel.min]=okey; S.ovInputOpen[sel.min]=!ministryWeekLogged_(data, owk); }
        pane+=scoreBoardHtml_(S.me.campus, sel.dept, sel.min, data, owk);
        if(!noType){ pane+=ministryWeekStatusHtml_(data, owk, sel.min);
          if(S.ovInputOpen[sel.min]) pane+=ovWeekRowsHtml_(sel.dept, sel.min, data, owk); }
        if(sel.dept==='Skills Training' && sel.min==='Finances') pane+=staffDebtCardHtml_();
        pane+=mmGlanceHtml_(ministryDashboardHtml_(S.me.campus, sel.dept, sel.min, data));
      }
    }
    if(!noType && coreMetricsFor(sel.dept, sel.min)){
      var nAll=metricsFor(S.me.campus, sel.dept, sel.min).filter(function(m){ return S.mmSkip.indexOf(m)===-1; }).length, nCore=inputMetricsFor(S.me.campus, sel.dept, sel.min).filter(function(m){ return S.mmSkip.indexOf(m)===-1; }).length;
      var coreOn=mmCoreOn_(sel.dept, sel.min);
      pane+='<p class="hint" id="mmCoreNote">'+esc(coreOn ? t('For now we only ask for our core numbers — the few we report. Keep it simple.') : t('Showing all our numbers.'))+
        (mmLeads_(sel) && (!coreOn || nAll>nCore) ? ' <button type="button" class="linkbtn" id="mmCoreToggle" data-mmcore="'+esc(sel.dept+'|'+sel.min)+'">'+esc(coreOn ? gpT('Show all our numbers ({n} more)',{n:nAll-nCore}) : t('Back to our core numbers'))+'</button>' : '')+'</p>';
    }
    if(canEditMetricsClient_(S.me.campus, sel.dept, sel.min)){
      S.metricEditTarget = { campus:S.me.campus, dept:sel.dept, ministry:sel.min };
      pane+='<div class="accCard">'+accRowHtml('dbAcc', 'kpiMetrics', '⚙️ '+esc(t('Edit what we track')),
        esc(t('Add, rename or remove metrics; move a count to monthly or quarterly')),
        function(){ return metricEditorHtml_(S.me.campus, sel.dept, sel.min); })+'</div>';
    }
    return pane;
  };
  if(top==='plan' && planKeys[0]==='mproj' && cur!=='numbers' && (planOne || mpOpen_(sel))) pane='<div id="mmPlan" class="mmPlanOne">'+mpHtml_(sel)+'</div>';   // one project open: just that, its ← brings Our plan back
  else if(top==='plan' && planOne) pane='<div id="mmPlan" class="mmPlanOne"><div id="mmPlan_numbers" data-mmplansec="numbers" class="open"><div id="mmPlanBody_numbers">'+numbersPane()+'</div></div></div>';
  else if(top==='plan') pane=mmPlanHtml_(sel, cur, planKeys, function(k){
    if(k==='mproj') return mpHtml_(sel);
    if(k==='okr') return rocksTabHtml_(sel);
    if(k==='tasks'){ S.gptFrom='ministry'; return gptPageHtml_({ dept:sel.dept, min:sel.min }, true); }
    return numbersPane(); });
  else if(cur==='numbers') pane=numbersPane();
  else if(top==='tools' && cur!=='mmtools'){ var tl=tabs.filter(function(x){ return x[0]===cur; })[0]; pane=mmToolBackHtml_(tl ? tl[1] : '')+pane; }
  return h+'<div class="mmPane">'+mmTop+pane+'</div></div>';
}

/* ---------- Human Resources ----------
   Staff contracts, on the page an admin or anyone with `hr` reaches from
   the menu. One row per person; a person's page holds their contracts (a
   renewal is another row), the papers attached to each, how long they have
   served, when the current contract runs out, and the archive box for
   someone who leaves. The paper contract stays in the drawer — this is the
   record of it. Later this page grows into processing potential staff and
   volunteers; for now it is contracts. */
var HR_DUE_DAYS=90;
function hrMonthLabel_(ym){ if(!ym) return ''; return t(MONTH_SHORT[Number(ym.slice(5,7))-1]||'')+' '+ym.slice(0,4); }
function hrContractEnd_(c){ var y=Number(c.signed.slice(0,4)), m=Number(c.signed.slice(5,7))-1; return new Date(y, m+Math.round(Number(c.years)*12), 1); }
function hrEndYm_(c){ var d=hrContractEnd_(c); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2); }
function hrDaysLeft_(c){ var now=new Date(); now.setHours(0,0,0,0); return Math.round((hrContractEnd_(c)-now)/86400000); }
function hrInForce_(c){ return !c.digital || c.digital.status==='signed'; }
function hrCurrent_(p){ var l=(p.contracts||[]).filter(hrInForce_); return l.length ? l[l.length-1] : null; }
function hrStatus_(p){
  // label is the full sentence (banner, list line); short fits a chip
  if(p.archived) return { key:'archived', label:t('Archived'), short:t('Archived') };
  var c=hrCurrent_(p); if(!c) return { key:'none', label:t('No contract on file'), short:t('No contract') };
  var d=hrDaysLeft_(c);
  if(d<0) return { key:'expired', label:gpT('Expired {n} days ago',{n:-d}), short:t('Expired'), days:d };
  if(d<=HR_DUE_DAYS) return { key:'due', label:gpT('Renew in {n} days',{n:d}), short:t('Renew soon'), days:d };
  return { key:'active', label:gpT('Until {month}',{month:hrMonthLabel_(hrEndYm_(c))}), short:gpT('Until {month}',{month:hrMonthLabel_(hrEndYm_(c))}), days:d };
}
/* How long someone has served, three ways:
     In YWAM since      the year they joined YWAM anywhere in the world
                        (ywamSince — some served in other countries first)
     On each campus     when they started in Poipet and/or Siem Reap: the
                        month set for it (starts), or else the first contract
                        signed with that campus, or else — for the campus
                        they are on now — the year they joined. A campus's
                        time runs until they started on the next one.
     Serving YWAM GP    the two together: from the earliest campus start.
   Adding a newer contract never moves any of them. */
function hrContractCampus_(p, c){ return (c && c.campus) || p.campus; }
function hrStartOf_(p, campus){
  var set=(p.starts && p.starts[campus]) || (campus===p.campus && p.baseSince) || '';
  if(/^\d{4}-\d{2}$/.test(set)) return { month:set, set:true };
  /* Time with YWAM GP comes from the contracts (Oct 2026, Uriah): the earliest one signed
     with this campus — not the year on their profile, which people fill in with their DTS. */
  var first=(p.contracts||[]).filter(function(c){ return hrContractCampus_(p, c)===campus && /^\d{4}-\d{2}/.test(c.signed||''); })
    .map(function(c){ return c.signed.slice(0,7); }).sort()[0];
  return first ? { month:first, set:false, src:'contract' } : null;
}
/* each campus they have time on, oldest first, with where it ends */
function hrPeriods_(p){
  var list=CAMPUSES.map(function(x){ var s=hrStartOf_(p, x.id); return s ? { campus:x.id, from:s.month, set:s.set, src:s.src||'' } : null; }).filter(Boolean)
    .sort(function(a,b){ return a.from<b.from ? -1 : a.from>b.from ? 1 : 0; });
  list.forEach(function(x, i){ x.to = list[i+1] ? list[i+1].from : ''; });
  return list;
}
function hrSince_(p){ var s=hrStartOf_(p, p.campus); return s ? s.month+'-01' : ''; }
function hrGpSince_(p){ var l=hrPeriods_(p); return l.length ? l[0].from+'-01' : ''; }
function hrMonthsBetween_(a, b){ var ya=Number(a.slice(0,4)), ma=Number(a.slice(5,7)), yb=Number(b.slice(0,4)), mb=Number(b.slice(5,7)); return Math.max(0, (yb-ya)*12+(mb-ma)); }
function hrMonthsLabel_(months){ var y=Math.floor(months/12), m=months%12, parts=[]; if(y) parts.push(gpT('{n} yr',{n:y})); if(m||!y) parts.push(gpT('{n} mo',{n:m})); return parts.join(' '); }
function hrServing_(p){ return hrSpan_(hrGpSince_(p)); }
function hrSpan_(since){
  if(!since) return '';
  var a=new Date(since+'T00:00:00'), b=new Date();
  var months=(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth()); if(b.getDate()<a.getDate()) months--; if(months<0) months=0;
  var y=Math.floor(months/12), m=months%12, parts=[];
  if(y) parts.push(gpT('{n} yr',{n:y})); if(m||!y) parts.push(gpT('{n} mo',{n:m}));
  return parts.join(' ');
}
function hrYearsLabel_(n){ return Number(n)===1 ? t('1 year') : gpT('{n} years',{n:n}); }
function hrYwamYears_(since){ var y=Number(since); if(!(y>=1960)) return 0; return Math.max(0, new Date().getFullYear()-y); }
/* the HR list's filters: by where their contract stands, and who is still on paper */
var HR_FILTERS_=[['all','All'],['expired','Expired'],['due','Renew soon'],['active','Current'],['none','No contract'],['paper','Paper only']];
function hrIsDigital_(c){ return !!(c && c.digital && c.digital.status==='signed'); }
function hrFilterHas_(p, f){
  if(f==='all') return true;
  var st=hrStatus_(p);
  if(f==='paper'){ var c=hrCurrent_(p); return !!c && !hrIsDigital_(c); }
  return st.key===f;
}
/* soonest end first (run out the longest ago at the very top), no contract last */
function hrByEnd_(a, b){
  var A=hrStatus_(a), B=hrStatus_(b), ra=A.days==null ? 1e9 : A.days, rb=B.days==null ? 1e9 : B.days;
  return ra!==rb ? ra-rb : (a.name<b.name ? -1 : 1);
}
function hrStatusChip_(st){ return '<span class="hrChip '+st.key+'">'+esc(st.short)+'</span>'; }
function hrRowHtml_(p){
  var st=hrStatus_(p), serving=hrServing_(p);
  return '<div data-hrrow="'+esc((p.name+' '+p.username).toLowerCase())+'"><button class="adminRow" data-hrperson="'+esc(p.id)+'">'+avatarHtml(p,'sm')+
    '<span class="adminRowText"><span class="rowName">'+esc(p.name)+'</span>'+
    '<span class="rowSub">'+esc(t(p.dept))+(p.ministry?' · '+esc(t(p.ministry)):'')+(serving?' · '+esc(gpT('With YWAM GP {time}',{time:serving})):'')+(p.ywamSince?' · '+esc(gpT('Started in YWAM {year}',{year:p.ywamSince})):'')+
      ((st.key==='due'||st.key==='expired')?' · '+esc(st.label):'')+
      (hrCurrent_(p) ? ' · '+(hrIsDigital_(hrCurrent_(p)) ? '✍️ '+esc(t('Digital')) : '📄 '+esc(t('Paper'))) : '')+'</span></span>'+
    hrStatusChip_(st)+'</button></div>';
}
function hrBackHtml_(to, label){
  if(hdBackTo_(to)){ to='hrdash'; label=hd_('back'); }   // opened from HR's Dashboard: ← goes back there (teams/78-hrdash.js)
  return '<button class="linkbtn" id="hrBack" data-hrback="'+to+'" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(label)+'</button>';
}
function hrHtml(){
  if(!S.me || !(S.me.isAdmin || S.me.hr)) return hrBackHtml_('week', t('My Home'))+'<div class="card" id="hrNotYours"><p class="sub" style="margin:0">🔒 '+esc(t('HR, Campus Leadership and admins'))+'</p></div>';   // S.me.hr is the server's canHR_
  if(S.hrSub==='person' && S.hrStaff){
    var who=S.hrStaff.filter(function(x){ return x.id===S.hrPersonId; })[0];
    if(who) return hrPersonHtml_(who);
    S.hrSub='home';
  }
  if(S.hrTab==='stu') S.hrTab='staff';   // students are in Admin → Add people → Students now (Dec 2026, Andrew)
  if(S.hrTab==='cands') return candsHtml_();
  if((S.hrTab==='somd' || S.hrTab==='help') && soOn_()) return hrBackHtml_('week', t('My Home'))+'<h2>🗂️ '+esc(t('Human Resources'))+'</h2>'+hrTabsHtml_()+(S.hrTab==='somd' ? somdHrHtml_() : helpHtml_());
  if(S.hrTab==='docs') return hrBackHtml_('week', t('My Home'))+'<h2>🗂️ '+esc(t('Human Resources'))+'</h2>'+hrTabsHtml_()+reqHrHtml_();
  var h=hrBackHtml_('week', t('My Home'));
  h+='<h2>🗂️ '+esc(t('Human Resources'))+'</h2>'+hrTabsHtml_();
  h+='<p class="sub">'+esc(t('Staff contracts — who signed when, for how long, and whose is coming up for renewal.'))+'</p>';
  if(S.hrError) return h+'<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load the staff list.'))+'</p><p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.hrError)+'</p><button class="btn ghost" id="hrRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
  if(!S.hrStaff) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  var all=S.hrStaff;
  var active=all.filter(function(x){ return x.active && !x.archived; });
  var archived=all.filter(function(x){ return x.archived; });
  var withC=active.filter(function(x){ return (x.contracts||[]).length; });
  var due=active.filter(function(x){ var st=hrStatus_(x); return st.key==='due'||st.key==='expired'; })
    .sort(function(a,b){ return hrStatus_(a).days-hrStatus_(b).days; });
  S.hrDue=due.length;
  h+='<div class="mmGrid">'+[
      [t('Active staff'), active.length, false],
      [t('Contracts on file'), withC.length+' / '+active.length, false],
      [t('Renewals due'), due.length, due.length>0],
      [t('Archived'), archived.length, false]
    ].map(function(x){ return '<div class="mmTile'+(x[2]?' hot':'')+'"><div class="mmTileName">'+esc(x[0])+'</div><div class="mmTileNum">'+esc(String(x[1]))+'</div></div>'; }).join('')+'</div>';
  if(due.length){
    h+='<h3>⏰ '+esc(t('Renewals due'))+'</h3><p class="sub" style="margin:0 0 6px">'+esc(gpT('Contracts that have run out or run out within {n} days.',{n:HR_DUE_DAYS}))+'</p>';
    h+='<div class="accCard adminList" id="hrDueList">'+due.map(hrRowHtml_).join('')+'</div>';
  }
  h+='<h3>👥 '+esc(t('Everyone'))+'</h3>';
  var known_=CAMPUSES.map(function(c){ return c.id; });
  var pool = S.hrShowArchived ? all : all.filter(function(x){ return !x.archived; });
  var tabs=CAMPUSES.map(function(c){ return { id:c.id, label:c.short, n:pool.filter(function(x){ return x.campus===c.id; }).length }; });
  var other=pool.filter(function(x){ return known_.indexOf(x.campus)===-1; });
  if(other.length) tabs.push({ id:'__other', label:t('Other'), n:other.length });
  var activeTab = tabs.some(function(tb){ return tb.id===S.hrCampusTab; }) ? S.hrCampusTab
    : (tabs.some(function(tb){ return tb.id===S.me.campus; }) ? S.me.campus : tabs[0].id);
  S.hrCampusTab=activeTab;
  h+='<div class="deptChips">'+tabs.map(function(tb){
    return '<button class="deptChip'+(activeTab===tb.id?' on':'')+'" data-hrcampustab="'+esc(tb.id)+'">'+esc(tb.label)+' · '+tb.n+'</button>'; }).join('')+'</div>';
  h+='<div class="field" style="margin:10px 0 6px"><input type="text" id="hrSearch" value="'+esc(S.hrSearch||'')+'" placeholder="'+esc(t('Search by name or username…'))+'"></div>';
  h+='<label class="hrToggle"><input type="checkbox" id="hrShowArchived"'+(S.hrShowArchived?' checked':'')+'> '+esc(gpT('Show archived ({n})',{n:archived.length}))+'</label>';
  h+='<p class="emptyLine" id="hrSearchEmpty" style="display:none">'+esc(t('No one matches that search.'))+'</p>';
  var shown = activeTab==='__other' ? other : pool.filter(function(x){ return x.campus===activeTab; });
  shown.sort(function(a,b){ return a.name<b.name?-1:1; });
  if(!shown.length) return h+'<p class="sub">'+esc(t('No accounts yet.'))+'</p>';
  /* by contract: who has run out, who renews soon, then everyone else by when
     theirs ends, no contract at the bottom — and who is still on paper */
  var fs_=HR_FILTERS_.map(function(f){ return { id:f[0], label:t(f[1]), n:shown.filter(function(x){ return hrFilterHas_(x, f[0]); }).length }; });
  var fon=fs_.some(function(f){ return f.id===S.hrStatusF; }) ? S.hrStatusF : 'all';
  h+='<div class="deptChips hrStatusChips">'+fs_.map(function(f){ return '<button class="deptChip'+(fon===f.id?' on':'')+'" data-hrstatusf="'+f.id+'">'+esc(f.label)+' · '+f.n+'</button>'; }).join('')+'</div>';
  var byMin = S.hrGroupBy==='ministry';
  h+='<div class="leadFilters hrGroupBy"><button class="leadSeg'+(byMin?'':' on')+'" data-hrgroupby="end">'+esc(t('By contract end'))+'</button><button class="leadSeg'+(byMin?' on':'')+'" data-hrgroupby="ministry">'+esc(t('By ministry'))+'</button></div>';
  var rows=shown.filter(function(x){ return hrFilterHas_(x, fon); });
  h+='<div id="hrList">';
  if(!rows.length) h+='<p class="sub">'+esc(t('No one here.'))+'</p>';
  else if(byMin) staffGroups_(rows, activeTab==='__other' ? t('Other') : campusShort(activeTab)).forEach(function(g){
    if(!g.rows.length) return;
    h+='<div data-hrgroup="'+g.id+'"><div class="mentorLabel" style="margin:12px 0 6px">'+esc(g.label)+' · '+g.rows.length+'</div>'+
      '<div class="accCard adminList">'+g.rows.map(hrRowHtml_).join('')+'</div></div>';
  });
  else h+='<div data-hrgroup="byend"><div class="accCard adminList" style="margin-top:10px">'+rows.slice().sort(hrByEnd_).map(hrRowHtml_).join('')+'</div></div>';
  h+='</div>';
  return h;
}
function hrTabsHtml_(){
  var tab=S.hrTab==='cands'||S.hrTab==='docs'||((S.hrTab==='somd'||S.hrTab==='help') && soOn_()) ? S.hrTab : 'staff';
  return '<p class="sub hrWhat" style="margin:0 0 8px">'+esc(t('The people on our base: staff and their contracts, and everyone on their way in.'))+'</p>'+
    '<div class="campusSeg" style="max-width:none">'+
    '<button class="campusBtn'+(tab==='staff'?' on':'')+'" data-hrtab="staff">📄 '+esc(t('Staff'))+'</button>'+
    '<button class="campusBtn'+(tab==='cands'?' on':'')+'" data-hrtab="cands">🌱 '+esc(t('Pipeline'))+(S.hrFollowUps?' · '+S.hrFollowUps:'')+'</button>'+
    '<button class="campusBtn'+(tab==='docs'?' on':'')+'" data-hrtab="docs">✍️ '+esc(t('Papers'))+'</button></div>'+
    (soOn_() ? '<div class="campusSeg" style="max-width:none;margin-top:8px"><button class="campusBtn'+(tab==='somd'?' on':'')+'" data-hrtab="somd">🎓 SOMD</button><button class="campusBtn'+(tab==='help'?' on':'')+'" data-hrtab="help">🫶 '+esc(so_('helpTitle'))+'</button></div>' : '');
}
/* HR → Students: every student profile by school, who is staying now, a student's page and their app (was Admin → Students
   and ☰ → Students; Nov 2026). */
function hrStudentsPageHtml_(){
  if(S.hrStuOne && S.adminStuId) return adminStudentHtml_();
  var h=hrBackHtml_('week', t('My Home'))+'<h2>🗂️ '+esc(t('Human Resources'))+'</h2>'+hrTabsHtml_();
  return h+'<p class="sub">'+esc(t('Every student profile by school, who is staying with us now, and each one’s app.'))+'</p>'+adminStudentsHtml_();
}

/* ---------- Candidates — potential staff, volunteers, students ----------
   The CRM side of HR: a pipeline from first contact to arrival. One row per
   person with a stage, a next step and its date (the follow-up reminders
   hang on that), a running log of notes and stage moves, and an archive box
   for a no. Kept deliberately plain — a list you can search and filter,
   one page per person — rather than columns to drag between. */
var CAND_STAGES=[['new','New inquiry'],['contacted','Contacted'],['applied','Applied'],['interview','Interview'],['accepted','Accepted'],['practical','Getting ready'],['arrived','Arrived']];
/* A short-term team has its own stages — two calls instead of an interview,
   and the documents and visa between them (TEAM_STAGES in api.js). */
var TEAM_CAND_STAGES=[['new','New inquiry'],['applied','Applied'],['call1','1st call'],['docs','Awaiting documents'],['call2','2nd call — orientation'],['practical','Getting ready'],['arrived','Arrived']];
function candStagesFor_(type){ return type==='team' ? TEAM_CAND_STAGES : CAND_STAGES; }
var CAND_TYPES=[['staff','Staff'],['volunteer','Volunteer'],['student','Student'],['team','Team']];
var CAND_FOLLOWUP_DAYS=7;
function candStageLabel_(k){ var all=CAND_STAGES.concat(TEAM_CAND_STAGES); for(var i=0;i<all.length;i++) if(all[i][0]===k) return t(all[i][1]); return k; }
function candTypeLabel_(k){ for(var i=0;i<CAND_TYPES.length;i++) if(CAND_TYPES[i][0]===k) return t(CAND_TYPES[i][1]); return k; }
function candDaysUntil_(iso){ if(!iso) return null; var a=new Date(iso+'T00:00:00'), b=new Date(); b.setHours(0,0,0,0); return Math.round((a-b)/86400000); }
function candDue_(c){ if(c.archived || !c.nextDate) return ''; var d=candDaysUntil_(c.nextDate); return d<0 ? 'overdue' : d<=CAND_FOLLOWUP_DAYS ? 'soon' : ''; }
function candDueLabel_(c){ var d=candDaysUntil_(c.nextDate); if(d===null) return ''; return d<0 ? gpT('{n} days overdue',{n:-d}) : d===0 ? t('today') : d===1 ? t('tomorrow') : gpT('in {n} days',{n:d}); }
function candWhen_(iso){ return iso ? teamDate_(iso.slice(0,10)) : ''; }
function candRowHtml_(c){
  var due=candDue_(c);
  var sub=candTypeLabel_(c.type)+(c.subtype?' · '+c.subtype:'')+(c.school?' · '+c.school:'')+
    (c.nextStep ? ' · '+c.nextStep+(c.nextDate?' ('+candDueLabel_(c)+')':'') : '');
  return '<div data-candrow="'+esc((c.name+' '+(c.email||'')+' '+(c.country||'')).toLowerCase())+'"><button class="adminRow" data-candperson="'+esc(c.id)+'">'+avatarHtml({name:c.name,photo:''},'sm')+
    '<span class="adminRowText"><span class="rowName">'+esc(c.name)+'</span><span class="rowSub">'+esc(sub)+'</span></span>'+
    '<span class="hrChip '+(c.archived?'archived':due==='overdue'?'expired':due==='soon'?'due':c.stage==='arrived'||c.stage==='accepted'?'active':'')+'">'+esc(c.archived?t('Archived'):candStageLabel_(c.stage))+'</span></button></div>';
}
function candsHtml_(){
  var h='';
  if(S.hrSub==='cand' && S.cands){
    var who=S.cands.filter(function(x){ return x.id===S.candPersonId; })[0];
    if(who) return candPersonHtml_(who);
    S.hrSub='home';
  }
  if(S.hrSub==='candform') return candFormHtml_();
  h+=hrBackHtml_('week', t('My Home'));
  h+='<h2>🗂️ '+esc(t('Human Resources'))+'</h2>'+hrTabsHtml_();
  h+='<p class="sub">'+esc(t('Potential staff, volunteers and students — from first contact to arrival.'))+'</p>';
  if(S.candsError) return h+'<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load the candidates.'))+'</p><p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.candsError)+'</p><button class="btn ghost" id="candsRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
  if(!S.cands) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  var all=S.cands, live=all.filter(function(c){ return !c.archived; }), archived=all.filter(function(c){ return c.archived; });
  var due=live.filter(function(c){ return candDue_(c); }).sort(function(a,b){ return a.nextDate<b.nextDate?-1:1; });
  var won=live.filter(function(c){ return c.stage==='accepted'||c.stage==='arrived'; });
  S.hrFollowUps=due.length;
  h+='<div class="mmGrid">'+[
      [t('In the pipeline'), live.length, false], [t('Follow-ups due'), due.length, due.length>0],
      [t('Accepted or arrived'), won.length, false], [t('Archived'), archived.length, false]
    ].map(function(x){ return '<div class="mmTile'+(x[2]?' hot':'')+'"><div class="mmTileName">'+esc(x[0])+'</div><div class="mmTileNum">'+esc(String(x[1]))+'</div></div>'; }).join('')+'</div>';
  h+='<button class="btn" id="candAdd" style="margin-top:0">＋ '+esc(t('Add a candidate'))+'</button>';
  if(due.length){
    h+='<h3>⏰ '+esc(t('Follow-ups due'))+'</h3><p class="sub" style="margin:0 0 6px">'+esc(gpT('Next steps that are overdue or due within {n} days.',{n:CAND_FOLLOWUP_DAYS}))+'</p>';
    h+='<div class="accCard adminList" id="candDueList">'+due.map(candRowHtml_).join('')+'</div>';
  }
  h+='<h3>🌱 '+esc(t('Pipeline'))+'</h3>';
  var pool = S.candShowArchived ? all : live;
  h+='<div class="deptChips">'+[['',t('All types')]].concat(CAND_TYPES.map(function(x){ return [x[0], t(x[1])]; })).map(function(x){
    var n = x[0] ? pool.filter(function(c){ return c.type===x[0]; }).length : pool.length;
    return '<button class="deptChip'+((S.candType||'')===x[0]?' on':'')+'" data-candtype="'+esc(x[0])+'">'+esc(x[1])+' · '+n+'</button>'; }).join('')+'</div>';
  var typed = S.candType ? pool.filter(function(c){ return c.type===S.candType; }) : pool;
  h+='<div class="deptChips">'+[['',t('All stages')]].concat(CAND_STAGES.map(function(x){ return [x[0], t(x[1])]; })).map(function(x){
    var n = x[0] ? typed.filter(function(c){ return c.stage===x[0]; }).length : typed.length;
    return '<button class="deptChip'+((S.candStage||'')===x[0]?' on':'')+'" data-candstage="'+esc(x[0])+'">'+esc(x[1])+' · '+n+'</button>'; }).join('')+'</div>';
  h+='<div class="field" style="margin:10px 0 6px"><input type="text" id="candSearch" value="'+esc(S.candSearch||'')+'" placeholder="'+esc(t('Search by name, email or country…'))+'"></div>';
  h+='<label class="hrToggle"><input type="checkbox" id="candShowArchived"'+(S.candShowArchived?' checked':'')+'> '+esc(gpT('Show archived ({n})',{n:archived.length}))+'</label>';
  h+='<p class="emptyLine" id="candSearchEmpty" style="display:none">'+esc(t('No one matches that search.'))+'</p>';
  var shown = (S.candStage ? typed.filter(function(c){ return c.stage===S.candStage; }) : typed).slice()
    .sort(function(a,b){ return (a.nextDate||'9999')<(b.nextDate||'9999') ? -1 : (a.nextDate||'9999')>(b.nextDate||'9999') ? 1 : (a.name<b.name?-1:1); });
  if(!shown.length) return h+'<div class="card slim"><p class="sub" style="margin:0">'+esc(all.length ? t('Nobody at this stage.') : t('Nobody in the pipeline yet — add the first candidate.'))+'</p></div>';
  h+='<div class="accCard adminList" id="candList">'+shown.map(candRowHtml_).join('')+'</div>';
  return h;
}
function candBlank_(){ return { id:'', name:'', type:'staff', stage:'new', subtype:'', school:'', email:'', phone:'', country:'', source:'', assignedTo:'', expected:'', nextStep:'', nextDate:'', notes:'' }; }
function candFormHtml_(){
  var f=S.candForm||candBlank_(), isNew=!f.id;
  var h=hrBackHtml_(isNew?'cands':'cand', isNew?t('Candidates'):f.name);
  h+='<h2>'+esc(isNew?t('Add a candidate'):t('Edit details'))+'</h2><div class="card">';
  var inp=function(key,label,type,extra){ var v=f[key]; if(v==null) v=''; return '<div><label class="f">'+esc(label)+'</label><input type="'+type+'" data-cf="'+key+'" value="'+esc(String(v))+'"'+(extra||'')+'></div>'; };
  h+=inp('name', t('Name'), 'text', ' maxlength="120"');
  h+='<label class="f">'+esc(t('Type'))+'</label><select data-cf="type">'+CAND_TYPES.map(function(x){ return '<option value="'+x[0]+'"'+(f.type===x[0]?' selected':'')+'>'+esc(t(x[1]))+'</option>'; }).join('')+'</select>';
  h+='<div class="teamGrid2">'+inp('subtype', t('Khmer / International'), 'text', ' maxlength="60" placeholder="'+esc(t('e.g. International'))+'"')+inp('school', t('School (students)'), 'text', ' maxlength="80" placeholder="DTS, DBS…"')+'</div>';
  h+='<div class="teamGrid2">'+inp('email', t('Email'), 'email', ' maxlength="120"')+inp('phone', t('Phone / WhatsApp'), 'tel', ' maxlength="60"')+'</div>';
  h+='<div class="teamGrid2">'+inp('country', t('Country'), 'text', ' maxlength="60"')+inp('source', t('How they found us'), 'text', ' maxlength="120" placeholder="'+esc(t('e.g. DTS outreach, website, a friend'))+'"')+'</div>';
  h+='<label class="f">'+esc(t('Who is walking with them'))+'</label>'+
    ppickHtml_({ key:'cand', people:S.roster.slice().sort(function(a,b){ return a.name<b.name?-1:1; }).map(function(p){ return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:true, group:'' }; }), chosen:f.assignedTo ? [f.assignedTo] : [], multi:false, open:true, placeholder:t('Type a name…'),
      onPick:function(id){ S.candForm=S.candForm||f; S.candForm.assignedTo=id; render(); }, onRemove:function(){ S.candForm=S.candForm||f; S.candForm.assignedTo=''; render(); } })+
    '<select data-cf="assignedTo" hidden aria-hidden="true"><option value="">'+esc(t('— nobody yet —'))+'</option>'+
    S.roster.slice().sort(function(a,b){ return a.name<b.name?-1:1; }).map(function(p){ return '<option value="'+esc(p.id)+'"'+(f.assignedTo===p.id?' selected':'')+'>'+esc(p.name)+'</option>'; }).join('')+'</select>';
  h+='<div class="teamGrid2">'+inp('expected', t('Expected arrival'), 'month')+'<div></div></div>';
  h+='<h4 style="margin:14px 0 4px">'+esc(t('Next step'))+'</h4>';
  h+='<div class="teamGrid2">'+inp('nextStep', t('What'), 'text', ' maxlength="200" placeholder="'+esc(t('e.g. video call, send the application'))+'"')+inp('nextDate', t('By when'), 'date')+'</div>';
  h+='<label class="f">'+esc(t('Notes'))+'</label><textarea data-cf="notes" rows="3" maxlength="1000">'+esc(f.notes||'')+'</textarea>';
  h+='<button class="btn" id="candSave">'+esc(isNew?t('Add this candidate'):t('Save changes'))+'</button>';
  h+='<button class="btn ghost" id="candCancel">'+esc(t('Cancel'))+'</button></div>';
  return h;
}
function candPersonHtml_(c){
  var h=hrBackHtml_('cands', t('Candidates'));
  var who=c.assignedTo ? personOf(c.assignedTo) : null, due=candDue_(c);
  h+='<div class="card"><div class="adminPersonHead">'+avatarHtml({name:c.name,photo:''},'lg')+'<div style="min-width:0">'+
    '<div class="pname">'+esc(c.name)+'</div>'+
    '<div class="pmeta">'+esc(candTypeLabel_(c.type))+(c.subtype?' · '+esc(c.subtype):'')+(c.school?' · '+esc(c.school):'')+(c.country?' · '+esc(c.country):'')+'</div>'+
    (c.email?'<div class="pmeta"><a href="mailto:'+esc(c.email)+'">'+esc(c.email)+'</a></div>':'')+
    (c.phone?'<div class="pmeta"><a href="tel:'+esc(c.phone.replace(/\s+/g,''))+'">'+esc(c.phone)+'</a></div>':'')+
    (c.source?'<div class="pmeta">🔎 '+esc(c.source)+'</div>':'')+
    (who?'<div class="pmeta">🤝 '+esc(gpT('Walking with {name}',{name:who.name}))+'</div>':'')+
    (c.expected?'<div class="pmeta">📅 '+esc(gpT('Expected {month}',{month:hrMonthLabel_(c.expected)}))+'</div>':'')+
    '</div></div>';
  if(c.archived){
    h+='<div class="hrBanner archived">📦 <b>'+esc(t('Archived'))+'</b> · '+esc(candWhen_(c.archived.at))+(c.archived.reason?' — '+esc(c.archived.reason):'')+'</div>'+
      '<button class="btn ghost" id="candUnarchive">'+esc(t('Bring back (unarchive)'))+'</button>';
  }
  h+='<button class="linkbtn" id="candEdit" style="margin-top:6px">✏️ '+esc(t('Edit details'))+'</button></div>';

  // the stage, as a row of steps — tap one to move them
  var stagesHere=candStagesFor_(c.type);
  h+='<h3>🪜 '+esc(t('Stage'))+'</h3><div class="card slim"><div class="candSteps">'+stagesHere.map(function(x,i){
    var cur=stagesHere.map(function(y){ return y[0]; }).indexOf(c.stage);
    return '<button class="candStep'+(x[0]===c.stage?' on':i<cur?' done':'')+'" data-candmove="'+x[0]+'"'+(c.archived?' disabled':'')+'>'+(i<cur?'✓ ':'')+esc(t(x[1]))+'</button>'; }).join('')+'</div>';
  if(c.stage==='arrived'){
    var linked=c.staffId ? personOf(c.staffId) : null;
    h+='<div class="rowSub" style="margin-top:8px">'+esc(t('Arrived — link them to their staff account so HR can carry on with their contract there.'))+'</div>'+
      '<select id="candLink" style="margin-top:6px"><option value="">'+esc(t('— no account linked —'))+'</option>'+
      S.roster.slice().sort(function(a,b){ return a.name<b.name?-1:1; }).map(function(p){ return '<option value="'+esc(p.id)+'"'+(c.staffId===p.id?' selected':'')+'>'+esc(p.name)+' · @'+esc(p.username)+'</option>'; }).join('')+'</select>'+
      (linked?'<button class="linkbtn" id="candOpenStaff" data-staff="'+esc(linked.id)+'">'+esc(gpT('Open {name}’s HR page',{name:linked.name}))+'</button>':'');
  }
  h+='</div>';

  // next step
  h+='<h3>⏰ '+esc(t('Next step'))+'</h3><div class="card'+(due?' hrBanner '+(due==='overdue'?'expired':'due'):'')+'" style="margin-top:0">';
  h+='<div class="teamGrid2"><div><label class="f">'+esc(t('What'))+'</label><input type="text" id="cand_next" maxlength="200" value="'+esc(c.nextStep||'')+'" placeholder="'+esc(t('e.g. video call, send the application'))+'"></div>'+
    '<div><label class="f">'+esc(t('By when'))+'</label><input type="date" id="cand_nextdate" value="'+esc(c.nextDate||'')+'"></div></div>'+
    (c.nextDate?'<p class="hint" style="margin:0 0 6px">'+esc(candDueLabel_(c))+'</p>':'')+
    '<button class="btn ghost" id="candNextSave" style="margin-top:4px">'+esc(t('Save next step'))+'</button></div>';

  // notes & activity
  h+='<h3>📝 '+esc(t('Notes & activity'))+'</h3><div class="card">';
  h+='<div class="pickerRow" style="display:flex;gap:8px;margin:0 0 8px"><input type="text" id="candNote" maxlength="1000" value="'+esc(S.candNoteDraft||'')+'" placeholder="'+esc(t('Called, emailed, met… what happened?'))+'" style="flex:1">'+
    '<button class="btn ghost" id="candNoteAdd" style="margin:0;width:auto;padding:9px 14px">'+esc(t('Add'))+'</button></div>';
  if(c.notes) h+='<p class="sub" style="margin:0 0 8px">'+esc(c.notes)+'</p>';
  var log=(c.log||[]).slice().reverse();
  if(!log.length) h+='<p class="hint" style="margin:0">'+esc(t('Nothing logged yet.'))+'</p>';
  log.forEach(function(e){
    var by=personOf(e.by); var when=candWhen_(e.at);
    h+='<div class="candLog">'+(e.kind==='stage' ? '🪜 '+esc(gpT('Moved to {stage}',{stage:candStageLabel_(e.text)})) : esc(e.text))+
      '<div class="hint" style="margin-top:2px">'+esc(when)+(by?' · '+esc(by.name):'')+'</div></div>';
  });
  h+='</div>';

  if(!c.archived){
    h+='<h3>📦 '+esc(t('Not going ahead?'))+'</h3><div class="card">'+
      '<label class="f">'+esc(t('Why'))+'</label><select id="cand_why"><option>'+esc(t('Declined'))+'</option><option>'+esc(t('Withdrew'))+'</option><option>'+esc(t('No response'))+'</option><option>'+esc(t('Not a fit'))+'</option><option>'+esc(t('Other'))+'</option></select>'+
      '<label class="f">'+esc(t('Notes'))+'</label><input type="text" id="cand_whynote" maxlength="200">'+
      '<button class="danger" id="candArchive">'+esc(gpT('Archive {name}',{name:c.name}))+'</button></div>';
  }
  return h;
}

function hrFileSize_(n){ n=Number(n)||0; return n>1048576 ? (n/1048576).toFixed(1)+' MB' : Math.max(1,Math.round(n/1024))+' KB'; }
function hrContractCardHtml_(p, c, isCurrent){
  var h='<div class="card slim hrContract" data-hrcontract="'+esc(c.id)+'">';
  h+='<div class="teamHead"><div style="min-width:0"><div class="rowName"><b>'+esc(c.digital && c.digital.status!=='signed' ? gpT('From {month}',{month:hrMonthLabel_(c.signed)}) : gpT('Signed {month}',{month:hrMonthLabel_(c.signed)}))+'</b> · '+esc(hrYearsLabel_(c.years))+' <span class="hrCampusTag">'+esc(campusName(hrContractCampus_(p, c)))+'</span></div>'+
    '<div class="rowSub">'+esc(gpT('Ends {month}',{month:hrMonthLabel_(hrEndYm_(c))}))+(isCurrent && !p.archived ? ' · '+esc(hrStatus_(p).label) : '')+'</div>'+
    (c.notes?'<div class="rowSub" style="margin-top:2px">'+esc(c.notes)+'</div>':'')+'</div>'+
    '<button class="linkbtn inline" data-hredit="'+esc(c.id)+'">'+esc(t('Edit'))+'</button></div>';
  if(c.digital){
    var dg=c.digital;
    var signUrl='portal.html?staff=1&hr='+encodeURIComponent(p.id)+'&doc='+encodeURIComponent('contract:'+c.id);
    if(dg.status==='awaiting_leader') h+='<div class="hrDigital waiting">✍️ '+esc(gpT('{name} signed it on {date} through the link — your approval makes it their contract',{name:dg.staffName||p.name, date:fmtDateShort_(dg.staffSignedAt||'')}))+'</div>'+
      '<a class="btn small" href="'+signUrl+'" data-hrapprove="'+esc(c.id)+'">✅ '+esc(t('Approve and sign'))+'</a>';
    else if(dg.status!=='signed'){
      /* the one-time link (Uriah, Oct 2026): send it, and they fill it out and sign on their own phone */
      var link=dg.linkToken ? location.href.replace(/[^\/]*(\?.*)?$/, '')+'portal.html?contract='+dg.linkToken : '';
      h+='<div class="hrDigital waiting">✍️ '+esc(gpT('Not signed yet — send {name} this link. They read it, fill it in and sign on their own phone; you approve it here.',{name:p.name}))+'</div>'+
        (link ? '<div class="hrLinkRow"><input type="text" id="hrContractLink" readonly value="'+esc(link)+'" aria-label="'+esc(t('Link'))+'"><button class="btn small" data-hrcopylink="'+esc(link)+'">'+esc(t('Copy'))+'</button>'+
          (navigator.share ? '<button class="btn small ghost" data-hrsharelink="'+esc(link)+'">'+esc(t('Share'))+'</button>' : '')+'</div>' : '')+
        '<p class="hint" style="margin:6px 0 0">'+esc(t('No phone of their own at hand?'))+' <a class="linkbtn inline" href="'+signUrl+'" data-hrfillout="'+esc(c.id)+'">'+esc(t('Fill it out together on this one'))+'</a></p>';
    }
    else h+='<div class="hrDigital done">✅ '+esc(gpT('Signed by {name} · approved by {leader}',{name:dg.staffName||p.name, leader:dg.leaderName||''}))+'</div>'+
      '<button class="btn ghost small" data-hrcontractpdf="'+esc(c.id)+'">📄 '+esc(t('Signed contract (PDF)'))+'</button>';
    return h+'</div>';
  }
  var files=c.files||[];
  if(files.length){
    h+='<div class="hrFiles">'+files.map(function(f){
      return '<div class="hrFile"><span class="hrFileName">📄 '+esc(f.name)+' <span class="hint" style="display:inline">'+esc(hrFileSize_(f.size))+'</span></span>'+
        '<button class="linkbtn inline" data-hrfileopen="'+esc(f.id)+'">'+esc(t('Open'))+'</button>'+
        '<button class="linkbtn inline" data-hrfiledel="'+esc(c.id)+'|'+esc(f.id)+'">'+esc(t('Remove'))+'</button></div>'; }).join('')+'</div>';
  } else {
    h+='<div class="rowSub" style="margin-top:6px">⚠️ '+esc(t('No paper attached yet'))+'</div>';
  }
  h+='<label class="btn ghost hrAttach">'+esc(t('Attach the signed contract'))+' (PDF / photo)'+
    '<input type="file" accept="application/pdf,image/*" data-hrattach="'+esc(c.id)+'" style="display:none"></label>';
  return h+'</div>';
}
/* Send the Volunteer Staff Contract (Andrew, Oct 2026: "move it toward the link where they read it
   and sign"): its first month and length (a paper one being redone keeps its own), then the one-time
   link — they read, fill in and sign on their own phone; HR approves here. Filling it out together on
   this phone stays as the second way, on the contract's card. */
function hrSendFormHtml_(p){
  var f=S.hrSendForm, first=(p.name||'').split(' ')[0];
  return '<div class="card" id="hrSendForm"><h3 style="margin-top:0">✍️ '+esc(t('Send staff contract'))+'</h3><p class="sub" style="margin:0 0 8px">'+
    esc(gpT('{name} gets a one-time link: on their own phone they read the Volunteer Staff Contract, fill in their commitment and sign. You then approve it here, and it becomes their contract.',{name:p.name}))+'</p>'+
    (f.redo ? '<p class="hint" style="margin:0 0 8px">'+esc(t('Redoing their paper contract? The month and years below are from it.'))+'</p>' : '')+
    '<div class="teamGrid2"><div><label class="f">'+esc(t('From (month)'))+'</label><input type="month" id="hr_send_from" value="'+esc(f.from||'')+'"></div>'+
    '<div><label class="f" for="hr_send_years">'+esc(t('Years'))+'</label><input type="number" id="hr_send_years" inputmode="decimal" min="0.25" max="30" step="0.25" value="'+esc(f.years==null?'':String(f.years))+'" placeholder="2"></div></div>'+
    '<button class="btn" id="hrSendSave"'+(S.busy?' disabled':'')+'>'+esc(gpT('Make the link for {name}',{name:first}))+'</button><button class="btn ghost" id="hrSendCancel">'+esc(t('Cancel'))+'</button></div>';
}
/* ==================== My contract (☰ menu, every staff member) ====================
   Their own HR profile, read-only apart from their start dates: time in YWAM
   and on each campus, their contracts and when the current one ends (HR
   fills a new one out with them, in HR), and the legal documents —
   the Child Protection Agreement and the forms applicants sign in the portal
   — each signed here (or already in the portal) with its PDF. */
function openMyContract_(){ S.view='mycontract'; S.myc=null; S.hrStartEdit=null; render(); window.scrollTo(0,0); }
function myContractHtml(){
  var back='<button class="linkbtn" id="mycBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('Profile & settings'))+'</button>';
  var d=S.myc;
  if(!d) return back+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  if(!d.ok) return back+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Could not load — try again.'))+'</p></div>';
  var p=d.me, st=hrStatus_(p), cur=hrCurrent_(p);
  var h=back+'<h2 style="margin:4px 0 10px">📄 '+esc(t('My contract'))+'</h2>';
  h+=reqMyContractCardHtml_();
  h+='<div class="card"><div class="adminPersonHead">'+avatarHtml(p,'lg')+'<div style="min-width:0"><div class="pname">'+esc(p.name)+'</div>'+
    '<div class="pmeta">'+esc(campusName(p.campus))+' · '+esc(t(p.dept))+(p.ministry?' · '+esc(t(p.ministry)):'')+(p.role?' · '+esc(p.role):'')+'</div>'+
    hrStartsHtml_(p, true)+'</div></div>';
  h+='<div class="hrBanner '+st.key+'">'+(st.key==='none'?'📝':st.key==='expired'?'🔴':st.key==='due'?'🟠':'🟢')+' <b>'+esc(st.key==='none' ? t('No contract on file yet — HR adds it') : st.key==='due' ? gpT('Ends in {n} days — talk to HR about renewing',{n:st.days}) : st.label)+'</b>'+
    (cur ? '<span class="rowSub"> · '+esc(gpT('Signed {month}',{month:hrMonthLabel_(cur.signed)}))+' · '+esc(hrYearsLabel_(cur.years))+'</span>' : '')+'</div></div>';
  var list=(p.contracts||[]).filter(function(c){ return !(c.digital && c.digital.status!=='signed'); }).slice().reverse();
  h+='<h3>📄 '+esc(t('Contracts'))+'</h3>';
  if(!list.length) h+='<div class="card slim"><p class="sub" style="margin:0">'+esc(t('No contract on file yet. HR fills it out with you.'))+'</p></div>';
  list.forEach(function(c){
    var dg=c.digital;
    h+='<div class="card slim hrContract" data-myc="'+esc(c.id)+'"><div class="rowName"><b>'+esc(gpT('Signed {month}',{month:hrMonthLabel_(c.signed)}))+'</b> · '+esc(hrYearsLabel_(c.years))+' <span class="hrCampusTag">'+esc(campusName(hrContractCampus_(p, c)))+'</span></div>'+
      '<div class="rowSub">'+esc(gpT('Ends {month}',{month:hrMonthLabel_(hrEndYm_(c))}))+(cur && c.id===cur.id ? ' · '+esc(st.label) : '')+'</div>'+
      (dg ? '<button class="btn ghost small" data-myccontractpdf="'+esc(c.id)+'">📄 '+esc(t('Signed contract (PDF)'))+'</button>'
        : '<div class="rowSub" style="margin-top:4px">'+esc(t('On file with HR'))+'</div>')+'</div>';
  });
  var docs=d.legalDocs||[], l=p.legal||{}, n=docs.filter(function(x){ return l[x.id]; }).length;
  h+='<h3>✍️ '+esc(t('Legal documents'))+' <small>· '+n+'/'+docs.length+'</small></h3><div class="card slim" id="mycLegal">';
  if(!l.child) h+='<p class="sub" style="margin:0 0 6px">'+esc(t('Everyone reads and signs the revised Child Protection Agreement.'))+'</p>';
  h+=docs.map(function(x){ var g=l[x.id];
    return '<div class="hrLegalRow" data-myclegal="'+esc(x.id)+'"><span class="hrLegalName">'+(g?'✅':'⬜')+' '+esc(t(x.title))+'</span>'+
      (g ? '<span class="rowSub">'+esc(fmtDateShort_(g.at))+(g.from==='portal'?' · '+esc(t('in the portal')):'')+'</span><button class="linkbtn inline" data-myclegalpdf="'+esc(x.id)+'">📄 PDF</button>'
         : '<a class="btn small" href="portal.html?staff=1&doc='+encodeURIComponent(x.id)+'">'+esc(t('Read and sign'))+'</a>')+'</div>'; }).join('');
  return h+'</div>';
}
function bindMyContract_(){
  var bk=document.getElementById('mycBack'); if(bk) bk.onclick=function(){ gpTap(); S.view='profile'; render(); window.scrollTo(0,0); };
  if(!S.myc){
    if(S.mycLoading) return; S.mycLoading=true;
    run('myContract',[S.auth.user,S.auth.pin],function(d){ S.mycLoading=false; S.myc=d||{ ok:false }; if(d && d.required) S.required=d.required; render(); }, function(){ S.mycLoading=false; S.myc={ ok:false }; render(); });
    return;
  }
  if(!S.myc.ok) return;
  var p=S.myc.me;
  var pdf=function(b, fn, args){ b.disabled=true; run(fn, [S.auth.user,S.auth.pin].concat(args), function(r){ b.disabled=false; if(r && r.ok) hrOpenDataUrl_(r.dataUrl, r.name); else showMsg(t('Could not open the file')); }, function(){ b.disabled=false; showMsg(t('Connection problem — try again.')); }); };
  document.querySelectorAll('[data-myclegalpdf]').forEach(function(b){ b.onclick=function(){ pdf(b, 'hrLegalPdf', ['', b.getAttribute('data-myclegalpdf')]); }; });
  document.querySelectorAll('[data-myccontractpdf]').forEach(function(b){ b.onclick=function(){ pdf(b, 'hrContractPdf', ['', b.getAttribute('data-myccontractpdf')]); }; });
  /* their own start dates — the same boxes HR has */
  document.querySelectorAll('[data-hrstartedit]').forEach(function(b){ b.onclick=function(){ gpTap(); var k=b.getAttribute('data-hrstartedit'), st=k==='ywam' ? null : hrStartOf_(p, k.slice(6));
    S.hrStartEdit={ staffId:p.id, key:k, value: k==='ywam' ? (p.ywamSince==null?'':String(p.ywamSince)) : (st ? st.month : '') }; render(); var el=document.getElementById('hr_start'); if(el) el.focus(); }; });
  var se=S.hrStartEdit && S.hrStartEdit.staffId===p.id ? S.hrStartEdit : null; if(!se) return;
  var sin=document.getElementById('hr_start'); if(sin) sin.oninput=sin.onchange=function(){ se.value=sin.value; };
  var scn=document.getElementById('hrStartCancel'); if(scn) scn.onclick=function(){ S.hrStartEdit=null; render(); };
  var ss=document.getElementById('hrStartSave');
  if(ss) ss.onclick=function(){
    if(S.busy) return;
    var v=String(se.value||'').trim(), body={};
    if(se.key==='ywam'){
      if(v && !(/^\d{4}$/.test(v) && Number(v)>=1960 && Number(v)<=new Date().getFullYear())){ showMsg(t('Started with YWAM: a year like 2003, or leave it empty.')); return; }
      body.ywamSince = v ? Number(v) : '';
    } else {
      if(v && (!/^\d{4}-\d{2}$/.test(v) || v>todayStr().slice(0,7))){ showMsg(t('Pick the month you started here, or leave it empty.')); return; }
      body.starts={}; body.starts[se.key.slice(6)]=v;
    }
    S.busy=true; ss.disabled=true;
    run('mySaveStart',[S.auth.user,S.auth.pin,body],function(r){
      S.busy=false;
      if(r && r.ok){ S.myc.me=Object.assign({}, S.myc.me, r.staff); S.hrStartEdit=null; showMsg(t('Start dates saved')); }
      else showMsg(r && r.err==='base_before_ywam' ? t('You can’t have started here before you joined YWAM.') : t('Could not save — try again.'));
      render();
    }, function(){ S.busy=false; showMsg(t('Connection problem — try again.')); render(); });
  };
}
/* the five legal documents each staff member signs once */
function hrLegalHtml_(p){
  var docs=S.hrLegalDocs||[]; if(!docs.length) return '';
  var l=p.legal||{}, n=docs.filter(function(d){ return l[d.id]; }).length;
  var h='<h3>✍️ '+esc(t('Legal documents'))+' <small>· '+n+'/'+docs.length+'</small></h3><div class="card slim" id="hrLegal">';
  if(n<docs.length) h+='<p class="sub" style="margin:0 0 6px">'+esc(t('They sign these in My contract (☰ menu). Ones signed in the portal as an applicant count too.'))+'</p>';
  h+=docs.map(function(d){ var s=l[d.id];
    return '<div class="hrLegalRow" data-hrlegal="'+esc(d.id)+'"><span class="hrLegalName">'+(s?'✅':'⬜')+' '+esc(t(d.title))+(s && s.disclose ? ' <span class="hrFlag">'+esc(t('has something to disclose privately'))+'</span>' : '')+'</span>'+
      (s ? '<span class="rowSub">'+esc(fmtDateShort_(s.at))+'</span><button class="linkbtn inline" data-hrlegalpdf="'+esc(d.id)+'">📄 PDF</button>' : '<span class="rowSub">'+esc(t('Not yet'))+'</span>')+'</div>'; }).join('');
  return h+'</div>';
}
function hrContractFormHtml_(p){
  var f=S.hrContractForm, isNew=!f.id;
  var h='<div class="card" id="hrContractForm"><h3 style="margin-top:0">'+esc(isNew ? ((p.contracts||[]).length ? t('Add a renewal') : t('Add a contract')) : t('Edit contract'))+'</h3>';
  var fc=f.campus || p.campus;
  h+='<label class="f">'+esc(t('Signed with'))+'</label><div class="chips hospChips">'+CAMPUSES.map(function(x){
    return '<button class="hospChip'+(fc===x.id?' on':'')+'" data-hrcampus="'+esc(x.id)+'">'+esc(x.name)+'</button>'; }).join('')+'</div>'+
    '<div class="hint" style="margin:-2px 0 8px">'+esc(t('The campus this contract is with. Someone who moved keeps their old contract as it was — set when they started here at the top of their page.'))+'</div>';
  h+='<div class="teamGrid2"><div><label class="f">'+esc(t('Month signed'))+'</label><input type="month" id="hr_signed" value="'+esc(f.signed||'')+'"></div>'+
    '<div><label class="f">'+esc(gpT('Years serving in {campus}',{campus:campusName(fc)}))+'</label><input type="number" id="hr_years" inputmode="decimal" min="0.25" max="30" step="0.25" value="'+esc(f.years==null?'':String(f.years))+'" placeholder="2"></div></div>';
  h+='<label class="f">'+esc(t('Notes'))+'</label><input type="text" id="hr_notes" maxlength="500" value="'+esc(f.notes||'')+'" placeholder="'+esc(t('e.g. second term, part-time'))+'">';
  h+='<button class="btn" id="hrContractSave">'+esc(isNew?t('Save contract'):t('Save changes'))+'</button>';
  h+='<button class="btn ghost" id="hrContractCancel">'+esc(t('Cancel'))+'</button>';
  if(!isNew) h+='<button class="linkbtn teamDelete" id="hrContractDelete">'+esc(t('Delete this contract'))+'</button>';
  return h+'</div>';
}
/* The starts in the profile at the top: In YWAM, then Serving YWAM GP (both
   campuses together) with each campus's time under it. Each has a small ✏️
   that opens right there; a campus they haven't served on can be added. */
function hrStartsHtml_(p, self){
  var e=S.hrStartEdit && S.hrStartEdit.staffId===p.id ? S.hrStartEdit : null;
  var edit=function(k, label){ return '<button class="linkbtn inline hrStartEdit" data-hrstartedit="'+esc(k)+'" aria-label="'+esc(label||t('Edit'))+'">✏️</button>'; };
  var box=function(input){ return '<div class="pmeta hrStartBox" id="hrStartBox">'+input+'<button class="btn small" id="hrStartSave">'+esc(t('Save'))+'</button><button class="linkbtn inline" id="hrStartCancel">'+esc(t('Cancel'))+'</button></div>'; };
  var monthBox=function(campus){ return box('📍 <label for="hr_start">'+esc(gpT('Started in {campus}',{campus:campusName(campus)}))+'</label> <input type="month" id="hr_start" value="'+esc(e.value)+'">'); };
  var h='';
  if(e && e.key==='ywam') h+=box('🌍 <label for="hr_start">'+esc(t('Started in YWAM (the year — e.g. their DTS)'))+'</label> <input type="number" id="hr_start" inputmode="numeric" min="1960" max="'+new Date().getFullYear()+'" step="1" value="'+esc(e.value)+'" placeholder="'+esc(String(new Date().getFullYear()-2))+'">');
  /* Two different things, said plainly (Oct 2026, Uriah — Naomie did her DTS in 2018 but
     started with YWAM GP in Oct 2021): when they joined YWAM anywhere, and when they
     started with YWAM GP. */
  else h+='<div class="pmeta" id="hrYwamSince">🌍 '+(p.ywamSince ? '<b>'+esc(gpT('Started in YWAM in {year}',{year:p.ywamSince}))+'</b> · '+esc(gpT('{n} years in YWAM',{n:hrYwamYears_(p.ywamSince)}))+' <span class="hint" style="display:inline">('+esc(t('anywhere in the world — e.g. their DTS'))+')</span>' : '<span class="hint" style="display:inline">'+esc(t('Started in YWAM — add the year (e.g. their DTS)'))+'</span>')+' '+edit('ywam')+'</div>';
  var per=hrPeriods_(p), now=todayStr().slice(0,7);
  if(per.length) h+='<div class="pmeta" id="hrGpSince">🤝 <b>'+esc(gpT('With YWAM GP since {month}',{month:hrMonthLabel_(per[0].from)}))+'</b> · '+esc(gpT('{time} with YWAM GP',{time:hrMonthsLabel_(hrMonthsBetween_(per[0].from, now))}))+
    (per[0].set ? '' : ' <span class="hint" style="display:inline">('+esc(t('from their first contract'))+')</span>')+'</div>';
  else h+='<div class="pmeta" id="hrGpSince">🤝 <span class="hint" style="display:inline">'+esc(t('With YWAM GP — counts from their first contract; add it below, or set when they started'))+'</span></div>';
  h+='<div class="hrPeriods">';
  per.forEach(function(x){
    if(e && e.key==='start:'+x.campus){ h+=monthBox(x.campus); return; }
    h+='<div class="pmeta hrPeriod" data-hrperiod="'+esc(x.campus)+'">📍 '+esc(campusName(x.campus))+': '+
      esc(x.to ? hrMonthLabel_(x.from)+' – '+hrMonthLabel_(x.to) : gpT('since {month}',{month:hrMonthLabel_(x.from)}))+' · '+
      esc(hrMonthsLabel_(hrMonthsBetween_(x.from, x.to || now)))+(x.set?'':' <span class="hint" style="display:inline">('+esc(t('from the first contract'))+')</span>')+' '+edit('start:'+x.campus)+'</div>';
  });
  CAMPUSES.forEach(function(x){
    if(per.some(function(y){ return y.campus===x.id; })) return;
    if(e && e.key==='start:'+x.id){ h+=monthBox(x.id); return; }
    h+='<button class="linkbtn inline hrAddCampus" data-hrstartedit="start:'+esc(x.id)+'">＋ '+esc(x.id===p.campus ? gpT(self ? 'Add when you started in {campus}' : 'Add when they started in {campus}',{campus:campusName(x.id)}) : gpT('Add time in {campus}',{campus:campusName(x.id)}))+'</button>';
  });
  return h+'</div>';
}
function hrPersonHtml_(p){
  var st=hrStatus_(p), cur=hrCurrent_(p), serving=hrServing_(p), since=hrSince_(p);
  var h=hrBackHtml_('home', t('Human Resources'));
  h+='<div class="card"><div class="adminPersonHead">'+avatarHtml(p,'lg')+'<div style="min-width:0">'+
    '<div class="pname">'+esc(p.name)+'</div>'+
    '<div class="pmeta">@'+esc(p.username)+(p.email?' · '+esc(p.email):'')+'</div>'+
    '<div class="pmeta">'+esc(campusName(p.campus))+' · '+esc(t(p.dept))+(p.ministry?' · '+esc(t(p.ministry)):'')+(p.role?' · '+esc(p.role):'')+'</div>'+
    hrStartsHtml_(p)+
    '</div></div>';
  h+='<div class="hrBanner '+st.key+'">'+(st.key==='archived'?'📦':st.key==='none'?'📝':st.key==='expired'?'🔴':st.key==='due'?'🟠':'🟢')+' <b>'+esc(st.label)+'</b>'+
    (cur && !p.archived ? '<span class="rowSub"> · '+esc(gpT('Signed {month}',{month:hrMonthLabel_(cur.signed)}))+' · '+esc(hrYearsLabel_(cur.years))+'</span>' : '')+'</div>';
  if(p.archived){
    h+='<p class="sub" style="margin:8px 0 0">'+esc(gpT('Left on {date}',{date:p.archived.at||'—'}))+(p.archived.reason?' — '+esc(p.archived.reason):'')+'</p>'+
      '<button class="btn ghost" id="hrUnarchive">'+esc(t('Bring back (unarchive)'))+'</button>';
  }
  h+='</div>';

  h+='<h3>📄 '+esc(t('Contracts'))+'</h3>';
  var list=(p.contracts||[]).slice().reverse();
  if(!list.length && !S.hrContractForm) h+='<div class="card slim"><p class="sub" style="margin:0">'+esc(t('No contract on file yet. Add the one from the paper folder.'))+'</p></div>';
  list.forEach(function(c){ h+=hrContractCardHtml_(p, c, cur && c.id===cur.id); });
  if(S.hrContractForm && S.hrContractForm.staffId===p.id) h+=hrContractFormHtml_(p);
  else if(S.hrSendForm && S.hrSendForm.staffId===p.id) h+=hrSendFormHtml_(p);
  else if(!p.archived) h+='<div class="hrContractBtns"><button class="btn" id="hrSendContract" style="margin-top:0">✍️ '+esc(t('Send staff contract'))+'</button>'+
    '<button class="btn ghost" id="hrAddContract" style="margin-top:0">＋ '+esc(list.length ? t('Add a paper renewal') : t('Add a paper contract'))+'</button></div>';
  h+=hrLegalHtml_(p);

  if(!p.archived){
    var d=S.hrArchiveDraft && S.hrArchiveDraft.staffId===p.id ? S.hrArchiveDraft : { at:todayStr(), reason:'' };
    h+='<h3>📦 '+esc(t('Leaving?'))+'</h3><div class="card">'+
      '<p class="sub" style="margin:0 0 8px">'+esc(t('Archiving takes them off the roster and the staff count, and closes their sign-in. Their history stays. You can bring them back later.'))+'</p>'+
      '<div class="teamGrid2"><div><label class="f">'+esc(t('Date they left'))+'</label><input type="date" id="hr_left" value="'+esc(d.at)+'"></div>'+
      '<div><label class="f">'+esc(t('Reason'))+'</label><input type="text" id="hr_reason" maxlength="300" value="'+esc(d.reason)+'" placeholder="'+esc(t('e.g. moved home, finished term'))+'"></div></div>'+
      '<button class="danger" id="hrArchive">'+esc(gpT('Archive {name}',{name:p.name}))+'</button></div>';
  }
  return h;
}

/* ---------- Teams Database ----------
   Where Outreach Teams are entered, one record per team — its own page, off
   My Ministry, so the team list and its month / quarter / year dashboard
   have room and never sit among another ministry's weekly boxes. */
/* ---------- SR Hospitality ----------
   The hospitality team's booking book: who sleeps in which bed when. Four
   tabs, phone first — Dashboard (tonight, and how full each week / month /
   quarter is, so the busy and quiet seasons show), Requests (every upcoming
   team in the Teams Database, with whether it fits), Bookings (guests,
   speakers, teams, students, volunteers, staff — each with its beds) and
   Rooms (buildings, rooms, beds). For the Hospitality ministry (Skills
   Training) and admins; the server checks the same (canHosp_ in api.js).

   A booking holds `count` beds from `from` (the first night) to `to` (the
   morning they leave), or for good when it is a permanent staff bed. It can
   name its beds or just hold the number until they are picked — so "how
   full are we" counts people, and the bed picker only has to be right about
   the beds it names. */
var HOSP_CATS=[['guest','Guest','🧳'],['speaker','Speaker','🎤'],['team','Team','👥'],['student','Student','🎓'],['volunteer','Volunteer','🤝'],['staff','Staff','🏠']];
var HOSP_STYLES=[['mixed','Not set — men or women?'],['male','Men'],['female','Women'],['couple','Couple'],['family','Family'],['guest','Guest / speaker'],['staff','Staff']];
var HOSP_KEY='Skills Training|Hospitality';
function canHospClient_(){
  var m=S.me; if(!m) return false;
  if(m.isAdmin || m.hospitality) return true;
  return (m.dept==='Skills Training' && m.ministry==='Hospitality') || (m.ministries||[]).indexOf(HOSP_KEY)>-1 || (m.leads||[]).indexOf(HOSP_KEY)>-1;
}
function hospCat_(id){ return HOSP_CATS.filter(function(c){ return c[0]===id; })[0] || HOSP_CATS[0]; }
function hospStyle_(id){ var s=HOSP_STYLES.filter(function(c){ return c[0]===id; })[0]; return s ? t(s[1]) : ''; }
// dates as plain YYYY-MM-DD, stepped in UTC so a clock change never skips a night
function hospAdd_(iso, n){ var d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function hospNights_(from, to){ return Math.round((new Date(to+'T00:00:00Z')-new Date(from+'T00:00:00Z'))/86400000); }
function hospCap_(H){ var n=0; H.rooms.forEach(function(r){ r.beds.forEach(function(b){ if(!b.out) n++; }); }); return n; }
function hospBedIndex_(H){ var o={}; H.rooms.forEach(function(r){ r.beds.forEach(function(b){ o[b.id]={ bed:b, room:r }; }); }); return o; }
function hospEnd_(k){ return k.permanent ? '9999-12-31' : k.to; }
/* Beds held each night of [start, end): one number per night. `skip` leaves
   one booking out (the one being edited). */
function hospDaily_(list, start, end, skip){
  var n=hospNights_(start, end), out=[]; for(var i=0;i<n;i++) out.push(0);
  list.forEach(function(k){
    if(k.id && k.id===skip) return;
    var a=k.from>start?k.from:start, e=hospEnd_(k), b=e<end?e:end;
    if(a>=b) return;
    var i0=hospNights_(start, a), i1=hospNights_(start, b);
    for(var i=i0;i<i1;i++) out[i]+=Number(k.count)||0;
  });
  return out;
}
function hospReqNeed_(q){ var n=Number(q.size)||0; var mf=(Number(q.males)||0)+(Number(q.females)||0); return Math.max(n, mf, q.schoolId || q.stayId ? 0 : (q.people||[]).length); }   // a team: never fewer than its leaders and the names it listed (Dec 2026)
// the team requests nobody has booked yet, as bookings-to-be (for "if they all come")
/* teams cancelled or deleted with beds still booked for them */
function hospGoneReqs_(H){ return (H.requests||[]).filter(function(q){ return q.cancelled; }); }
/* a request's own key: a team's tripId, or 'sr:<id>' for a guest or speaker who asked from the link */
function hospReqKey_(q){ return q.stayId ? 'sr:'+q.stayId : q.schoolId ? 'sc:'+q.schoolId : q.tripId; }
/* a school booked for fewer beds than its students now (more were accepted since) */
function hospSchoolShort_(q){ return q && q.schoolId && q.bookingId ? Math.max(0, (Number(q.size)||0)-(Number(q.booked)||0)) : 0; }
function hospOpenReqs_(H){ return (H.requests||[]).filter(function(q){ return !q.bookingId && !q.cancelled; }).map(function(q){ return { id:'req_'+hospReqKey_(q), from:q.from, to:q.to, count:hospReqNeed_(q) }; }); }
/* Does a stay of `need` people over [from, to) fit? Against the tightest night. */
function hospFit_(H, from, to, need, skip){
  var today=todayStr(); if(from<today && to>today) from=today;   // a stay already begun: only the nights still to come
  var cap=hospCap_(H), d=hospDaily_(H.bookings, from, to, skip), peak=0;
  d.forEach(function(v){ if(v>peak) peak=v; });
  var free=cap-peak;
  return { cap:cap, free:free, fits: need<=free, short: Math.max(0, need-free), spare: free-need };
}
function hospFitChip_(f, need){
  if(!f.cap) return '<span class="teamStat hospFit no" data-fit="none">🛏 '+esc(t('No rooms set up yet'))+'</span>';
  if(!need) return '<span class="teamStat hospFit" data-fit="unknown">❔ '+esc(gpT('{n} beds free',{n:Math.max(0,f.free)}))+'</span>';
  if(f.fits) return '<span class="teamStat hospFit ok" data-fit="yes">✅ '+esc(t('Fits'))+' · '+esc(gpT('{n} beds spare',{n:f.spare}))+'</span>';
  return '<span class="teamStat hospFit no" data-fit="no">⚠️ '+esc(gpT('Short by {n} beds',{n:f.short}))+'</span>';
}
function hospDate_(iso){ if(!iso) return ''; return t(MONTH_SHORT[Number(iso.slice(5,7))-1]||'')+' '+Number(iso.slice(8,10)); }
function hospRange_(k){
  if(k.permanent) return gpT('From {date}',{date:hospDate_(k.from)})+' · '+t('Permanent');
  var n=hospNights_(k.from, k.to);
  return hospDate_(k.from)+' → '+hospDate_(k.to)+' · '+gpT(n===1?'{n} night':'{n} nights',{n:n});
}
function hospPeople_(k){
  var bits=[gpT(Number(k.count)===1?'{n} person':'{n} people',{n:Number(k.count)||0})];
  if(Number(k.males)) bits.push(Number(k.males)===1 ? hs_('man1') : k.males+' '+t('men'));
  if(Number(k.females)) bits.push(Number(k.females)===1 ? hs_('woman1') : k.females+' '+t('women'));
  if(k.family) bits.push(t('Family'));
  return bits.join(' · ');
}
function hospMonday_(iso){ var d=new Date(iso+'T00:00:00Z'); return hospAdd_(iso, -((d.getUTCDay()+6)%7)); }

/* The buckets the dashboard draws: 12 weeks from this week (paged), the 12
   months of a year, or its four quarters. */
function hospBuckets_(period){
  var today=todayStr(), out=[], y=S.hospYear || Number(today.slice(0,4));
  if(period==='week'){
    var w0=hospAdd_(hospMonday_(today), 7*12*(S.hospWeekOff||0));
    for(var i=0;i<12;i++){ var a=hospAdd_(w0, 7*i); out.push({ from:a, to:hospAdd_(a,7), label:hospDate_(a), now: today>=a && today<hospAdd_(a,7) }); }
  } else if(period==='quarter'){
    for(var q=0;q<4;q++){ var qa=y+'-'+('0'+(q*3+1)).slice(-2)+'-01', qb=q===3?(y+1)+'-01-01':y+'-'+('0'+(q*3+4)).slice(-2)+'-01';
      out.push({ from:qa, to:qb, label:'Q'+(q+1), now: today>=qa && today<qb }); }
  } else {
    for(var m=0;m<12;m++){ var ma=y+'-'+('0'+(m+1)).slice(-2)+'-01', mb=m===11?(y+1)+'-01-01':y+'-'+('0'+(m+2)).slice(-2)+'-01';
      out.push({ from:ma, to:mb, label:t(MONTH_SHORT[m]), now: today>=ma && today<mb }); }
  }
  return out;
}
function hospLevel_(pct){ return pct>=80 ? 'high' : pct>=50 ? 'mid' : 'low'; }
function hospFullHtml_(H){
  var cap=hospCap_(H), today=todayStr(), h='';
  var period=['week','month','quarter'].indexOf(S.hospPeriod)>-1 ? S.hospPeriod : 'month';
  h+='<h3>'+esc(t('How full we are'))+'</h3>';
  h+='<div class="campusSeg periodSeg">'+[['week','Weeks'],['month','Months'],['quarter','Quarters']].map(function(p){
    return '<button class="campusBtn'+(period===p[0]?' on':'')+'" data-hospperiod="'+p[0]+'">'+esc(t(p[1]))+'</button>'; }).join('')+'</div>';
  var y=S.hospYear || Number(today.slice(0,4));
  h+='<div class="calNav">'+
    '<button class="weekArrow" id="hospPrev" aria-label="'+esc(t('Earlier'))+'">‹</button>'+
    '<div class="calTitle">'+(period==='week' ? esc(t('12 weeks')) : String(y))+'</div>'+
    '<button class="weekArrow" id="hospNext" aria-label="'+esc(t('Later'))+'">›</button></div>';
  var bks=hospBuckets_(period), reqs=hospOpenReqs_(H);
  var start=bks[0].from, end=bks[bks.length-1].to;
  var held=hospDaily_(H.bookings, start, end), asked=hospDaily_(reqs, start, end);
  var best=null, worst=null;
  h+='<div class="card hospChart" id="hospChart">';
  bks.forEach(function(b){
    var i0=hospNights_(start, b.from), i1=hospNights_(start, b.to), used=0, req=0;
    for(var i=i0;i<i1;i++){ used+=held[i]; req+=asked[i]; }
    var room=cap*(i1-i0), pct=room ? Math.round(used/room*100) : 0, rpct=room ? Math.round(req/room*100) : 0;
    if(!best || pct>best.pct) best={ label:b.label, pct:pct };
    if(!worst || pct<worst.pct) worst={ label:b.label, pct:pct };
    var w=Math.min(100,pct), rw=Math.max(0, Math.min(100-w, rpct));
    h+='<div class="hospBarRow'+(b.now?' now':'')+'" data-hospbucket="'+b.from+'" data-pct="'+pct+'" data-req="'+rpct+'">'+
      '<span class="hospBarLabel">'+esc(b.label)+'</span>'+
      '<span class="hospBar"><span class="hospBarFill '+hospLevel_(pct)+'" style="width:'+w+'%"></span>'+
        (rw?'<span class="hospBarReq" style="width:'+rw+'%"></span>':'')+'</span>'+
      '<span class="hospBarPct">'+pct+'%'+(rpct?'<small> +'+rpct+'%</small>':'')+'</span></div>';
  });
  h+='<div class="calLegend"><span class="calDot hospLow"></span>'+esc(t('Quiet (under 50%)'))+'<span class="calDot hospMid"></span>'+esc(t('Busy'))+
    '<span class="calDot hospHigh"></span>'+esc(t('Full (80%+)'))+'<span class="calDot hospReqDot"></span>'+esc(t('Team requests not booked yet'))+'</div>';
  if(best && best.pct>0) h+='<p class="hint" id="hospSeason" style="margin:8px 0 0">📈 '+esc(gpT('Busiest: {a} ({p}%)',{a:best.label,p:best.pct}))+' · 📉 '+esc(gpT('Quietest: {a} ({p}%)',{a:worst.label,p:worst.pct}))+'</p>';
  h+='</div>';
  return h;
}
/* The top of the Overview (Nov 2026, Andrew: "clean up some things and make it easy and clear to see"):
   what changed on its own (a team's new dates, someone who left), then what needs doing — teams cancelled
   with beds still booked, requests waiting for beds, bookings in the next two weeks with beds to pick — and
   who comes and goes in the next seven days. Each line goes where it is done. */
/* nights in the next 90 days with more people booked than there are beds (mattresses and extra spaces count as beds) */
function hospOverNights_(H){
  var today=todayStr(), cap=hospCap_(H); if(!cap) return [];
  var d=hospDaily_(H.bookings, today, hospAdd_(today, 90)), runs=[], cur=null;
  d.forEach(function(v, i){
    if(v>cap){ var day=hospAdd_(today, i); if(!cur){ cur={ from:day, to:day, worst:0 }; runs.push(cur); } cur.to=day; cur.worst=Math.max(cur.worst, v-cap); }
    else cur=null;
  });
  return runs;
}
function hospAttnHtml_(H, o){
  o=o||{};
  var today=todayStr(), soon=hospAdd_(today, 14), wk=hospAdd_(today, 7), h='';
  if((H.changes||[]).length && !o.noChanges) h+=hospChangesHtml_(H.changes, true);
  var gone=hospGoneReqs_(H).length, wait=hospOpenReqs_(H).length;
  var pick=H.bookings.filter(function(k){ return k.from<soon && hospEnd_(k)>today && (k.bedIds||[]).length<(Number(k.count)||0); })
    .sort(function(a,b){ return a.from<b.from?-1:1; });
  var rows=[];
  if(gone) rows.push('<button class="hospAttnRow bad" data-hosptab="req">✕ '+esc(gpT(gone===1?'{n} team cancelled — beds still booked':'{n} teams cancelled — beds still booked',{n:gone}))+' ›</button>');
  if(wait) rows.push('<button class="hospAttnRow" data-hosptab="req">👥 '+esc(gpT(wait===1?'{n} request waiting for beds':'{n} requests waiting for beds',{n:wait}))+' ›</button>');
  (H.requests||[]).filter(hospSchoolShort_).forEach(function(q){ rows.push('<button class="hospAttnRow bad" data-hosptab="req">🎓 '+esc(gpT('{name}: {n} more students than beds booked',{name:q.name, n:hospSchoolShort_(q)}))+' ›</button>'); });
  pick.slice(0,5).forEach(function(k){ rows.push('<div class="hospAttnRow hospPickRow"><button class="hospPickMain" data-hospedit="'+esc(k.id)+'">🛏 '+esc(gpT('{name}: {n} beds to pick',{name:k.name, n:(Number(k.count)||0)-(k.bedIds||[]).length}))+' · '+esc(hospDate_(k.from))+' ›</button>'+
    '<button class="btn small hospPickMe" data-hosppick="'+esc(k.id)+'">✨ '+esc(t('Pick for me'))+'</button></div>'); });
  if(pick.length>5) rows.push('<button class="hospAttnRow" data-hosptab="book">'+esc(gpT('{n} more bookings with beds to pick',{n:pick.length-5}))+' ›</button>');
  hospOverNights_(H).slice(0,3).forEach(function(o){ rows.push('<button class="hospAttnRow bad" data-hosptab="beds" data-hospnight="'+esc(o.from)+'" data-hospover="'+o.worst+'">⚠️ '+
    esc(gpT(o.from===o.to ? '{from}: {n} more people than beds' : '{from} – {to}: up to {n} more people than beds',{from:hospDate_(o.from), to:hospDate_(o.to), n:o.worst}))+' ›</button>'); });
  h+=hospFindHtml_();
  h+='<div class="card slim hospAttn" id="hospAttn"><b>'+esc(t('Needs you'))+'</b>'+(rows.length ? rows.join('') : '<p class="sub" style="margin:4px 0 0">✓ '+esc(t('Nothing waiting — every request has beds.'))+'</p>')+'</div>';
  h+=hospTurnHtml_(H);
  var come=H.bookings.filter(function(k){ return k.from>=today && k.from<wk; }).sort(function(a,b){ return a.from<b.from?-1:1; });
  var go=H.bookings.filter(function(k){ return !k.permanent && k.to>=today && k.to<wk; }).sort(function(a,b){ return a.to<b.to?-1:1; });
  if(come.length || go.length){
    var line=function(k, d, ico){ var c=hospCat_(k.category);
      var chk = ico==='🛬' ? (k.came ? '<span class="hospWkDone">✓ '+esc(t('Arrived'))+'</span>' : k.from<=hospAdd_(today,1) ? '<button class="hospWkChk" data-hospcheck="in|'+esc(k.id)+'">✓ '+esc(t('Arrived'))+'</button>' : '')
              : (k.went ? '<span class="hospWkDone">✓ '+esc(t('Left'))+'</span>' : k.to===today && k.from<today ? '<button class="hospWkChk" data-hospcheck="out|'+esc(k.id)+'">✓ '+esc(t('Left'))+'</button>' : '');
      return '<div class="hospAttnRow hospWkRow"><button class="hospWkMain" data-hospedit="'+esc(k.id)+'">'+ico+' <b>'+esc(hospDate_(d))+'</b> · '+c[2]+' '+esc(k.name)+' <small>×'+(Number(k.count)||1)+'</small></button>'+chk+'</div>'; };
    h+='<div class="card slim hospWeek" id="hospWeek"><b>'+esc(t('The next 7 days'))+'</b>'+
      (come.length ? '<div class="hospWeekPart">'+esc(t('Arriving'))+'</div>'+come.map(function(k){ return line(k, k.from, '🛬'); }).join('') : '')+
      (go.length ? '<div class="hospWeekPart">'+esc(t('Leaving'))+'</div>'+go.map(function(k){ return line(k, k.to, '🛫'); }).join('') : '')+'</div>';
  }
  return h+(o.noBdays ? '' : hospBdayHtml_(H))+hospAwayHtml_(H);
}
/* staff off base now and in the next 60 days (getHospitality's `away`: names, dates, the kind — never the reason), each with
   the bed they hold, if any: beds that may be free, and who comes back when */
function hospBedOf_(H, staffId){
  var k=(H.bookings||[]).filter(function(b){ return b.staffId===staffId && (b.bedIds||[]).length; })[0]; if(!k) return '';
  var out=''; (H.rooms||[]).forEach(function(r){ (r.beds||[]).forEach(function(b){ if(!out && b.id===k.bedIds[0]) out=r.name+(b.label ? ' · '+b.label : ''); }); });
  return out;
}
/* 🎂 the teams' birthdays that fall while they're here (api.js hospBdays_: day and month read from their passports, or typed on the
   portal), so the base can celebrate — a cake, a song (Dec 2026, Andrew) */
function hospBdayHtml_(H){
  var B=H.bdays||{ list:[], unread:[] }, L=B.list||[], today=todayStr(), un=B.unread||[];
  var h='<div class="card slim hospBdays" id="hospBdays"><b>🎂 '+esc(t('Birthdays while they’re here'))+'</b>';
  if(!L.length) h+='<p class="sub" style="margin:4px 0 0">'+esc(t('No birthdays found during the teams’ stays yet.'))+'</p>';
  h+=L.map(function(b){ var n=Math.round((new Date(b.date+'T00:00:00Z')-new Date(today+'T00:00:00Z'))/864e5);
    return '<div class="hospAwayRow hospBdayRow'+(n===0?' now':'')+'" data-hospbday="'+esc(b.tripId+'|'+b.date)+'"><b>'+esc(b.name)+'</b> <span class="rowSub">· '+esc(b.team)+'</span>'+
      '<div class="rowSub">'+(n===0 ? '🎉 <b>'+esc(t('Today!'))+'</b>' : esc(hospDate_(b.date))+' · '+esc(n===1 ? t('tomorrow') : gpT('in {n} days',{n:n})))+'</div></div>'; }).join('');
  if(B.on && un.length) h+='<p class="hint" style="margin:8px 0 4px" id="hospBdayUnread">'+esc(un.length===1 ? gpT('{team} has passports not read yet.',{team:un[0]}) : gpT('{n} teams have passports not read yet.',{n:un.length}))+'</p>'+
    '<button type="button" class="btn small ghost" id="hospBdayFind">🔎 '+esc(t('Find birthdays in the passports'))+'</button>';
  h+='<p class="hint" style="margin:6px 0 0">'+esc(B.on ? t('Read from each team’s passports when they upload them — only the day and month are kept. The team can add or fix one on the portal.') : t('Each team can add birthdays on the portal, on its list of people.'))+'</p>';
  return h+'</div>';
}
function bindHospBdays_(){
  var b=document.getElementById('hospBdayFind'); if(!b) return;
  b.onclick=function(){ gpTap(); b.disabled=true; run('hospBdayReadAll', [S.auth.user, S.auth.pin], function(d){
    showMsg(d && d.ok ? (d.queued ? t('Reading the passports — open this again in a minute or two.') : t('Nothing new to read.')) : t('Could not start — try again.')); b.disabled=false; }, function(){ b.disabled=false; showMsg(t('Connection problem — try again.')); }); };
}
function hospAwayHtml_(H){
  var A=H.away||[], today=todayStr();
  if(!A.length) return '<div class="card slim hospAway" id="hospAway"><b>🧳 '+esc(t('Staff away'))+'</b><p class="sub" style="margin:4px 0 0">'+esc(t('No staff are away in the next two months.'))+'</p></div>';
  var now=A.filter(function(a){ return a.from<=today; }), soon=A.filter(function(a){ return a.from>today; });
  var line=function(a){ var bed=hospBedOf_(H, a.staffId), d=new Date(a.to+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+1);
    return '<div class="hospAwayRow" data-hospaway="'+esc(a.staffId)+'"><b>'+esc(a.name)+'</b> <span class="rowSub">· '+esc(whosAwayLabel_(a))+'</span>'+
      '<div class="rowSub">'+esc(a.from<=today ? gpT('Back {date}',{date:hospDate_(d.toISOString().slice(0,10))})+' · '+gpT('away until {date}',{date:hospDate_(a.to)}) : hospDate_(a.from)+' → '+hospDate_(a.to))+(bed ? ' · 🛏 '+esc(bed) : '')+'</div>'+
      (a.wait ? '<div class="rowSub hospAwayWait">⏳ '+esc(t('Not approved yet — these dates may change'))+'</div>' : '')+'</div>'; };
  return '<div class="card slim hospAway" id="hospAway"><b>🧳 '+esc(t('Staff away'))+'</b>'+
    '<div class="hospWeekPart">'+esc(t('Off base now'))+' · '+now.length+'</div>'+(now.length ? now.map(line).join('') : '<p class="sub" style="margin:2px 0">'+esc(t('Everyone is on base.'))+'</p>')+
    (soon.length ? '<div class="hospWeekPart">'+esc(t('Coming up'))+' · '+soon.length+'</div>'+soon.map(line).join('') : '')+'</div>';
}
/* a change SR Hospitality is told of (api.js hospNote_): a team's new dates, someone who left */
function hospRangeOf_(r){ return r ? hospDate_(r.from)+' → '+hospDate_(r.to) : ''; }
function hospChangeHtml_(c, inHosp){
  var h='<div class="hospChange" data-hospchange="'+esc(c.id)+'">';
  if(c.kind==='left' && c.team){   // a team the hourly cleanup marked Left: its Teams Database leaving day had come
    h+='<div class="rowName">🚪 <b>'+esc(gpT('{name} has left',{name:c.name}))+'</b></div>'+
      '<div class="rowSub">'+esc(gpT('Their dates say they left on {date}, so their beds are free: {beds}',{date:hospDate_(c.on), beds:(c.dropped||[]).join(', ')}))+'</div>';
  } else if(c.kind==='left'){
    h+='<div class="rowName">🚪 <b>'+esc(gpT('{name} has left',{name:c.name}))+'</b></div>'+
      '<div class="rowSub">'+esc((c.dropped||[]).length ? gpT('Their bed is free from today: {beds}',{beds:c.dropped.join(', ')}) : t('Their booking ended today.'))+'</div>';
  } else if(c.kind==='size'){   // the team's head count changed on the portal or in the Teams Database: its booking followed
    h+='<div class="rowName">👥 <b>'+esc(c.name)+'</b> · '+esc(gpT('{a} → {b} people',{a:c.was, b:c.now}))+'</div>'+
      '<div class="rowSub">'+esc(c.now<c.was ? ((c.freed||[]).length ? gpT('Their booking is for {n} now. Beds freed: {beds}',{n:c.now, beds:c.freed.join(', ')}) : gpT('Their booking is for {n} now.',{n:c.now}))
        : (c.toPick ? gpT('Their booking is for {n} now — pick {m} more beds.',{n:c.now, m:c.toPick}) : gpT('Their booking is for {n} now.',{n:c.now})))+'</div>';
  } else {
    h+='<div class="rowName">📅 <b>'+esc(c.name)+'</b> · '+esc(t('new dates'))+'</div>'+
      '<div class="rowSub"><b>'+esc(hospRangeOf_(c.now))+'</b> <span class="hint">('+esc(gpT('was {range}',{range:hospRangeOf_(c.was)}))+')</span></div>'+
      '<div class="rowSub">'+esc(c.booked ? (c.bookingNow ? gpT('Their booking moved with them: {range}',{range:hospRangeOf_(c.bookingNow)}) : t('Their booking moved with them.')) : t('Not booked yet — book beds for the new dates.'))+'</div>';
    if((c.dropped||[]).length) h+='<div class="rowSub hospChangeWarn">⚠️ '+esc(gpT('Pick beds again — someone else has {beds} on the new nights.',{beds:c.dropped.join(', ')}))+'</div>';
  }
  var by=c.byName ? (c.via==='portal' ? gpT('Changed on the portal by {name}',{name:c.byName}) : c.via==='teamsdb' ? gpT('Changed in the Teams Database by {name}',{name:c.byName}) : c.kind==='left' ? gpT('Archived by {name}',{name:c.byName}) : c.byName) : '';
  h+='<div class="hint">'+esc([by, hospDate_(String(c.at||'').slice(0,10))].filter(Boolean).join(' · '))+'</div>';
  h+='<div class="hospActions">'+(inHosp && c.bookingId ? '<button class="btn ghost small" data-hospedit="'+esc(c.bookingId)+'">'+esc(t('Open booking'))+'</button>' : '')+
    (inHosp && c.kind==='dates' && !c.booked ? '<button class="btn ghost small" data-hosptab="req">'+esc(t('Requests'))+'</button>' : '')+
    '<button class="btn small" data-hospnewsok="'+esc(c.id)+'">'+esc(t('Got it'))+'</button></div>';
  return h+'</div>';
}
function hospChangesHtml_(list, inHosp){
  list=list||[]; if(!list.length) return '';
  return '<div class="card slim hospChanges" id="'+(inHosp?'hospChanges':'hospNews')+'"><div class="teamHead"><b>🔔 '+esc(gpT(list.length===1?'{n} change in SR Hospitality':'{n} changes in SR Hospitality',{n:list.length}))+'</b>'+
    (list.length>1 ? '<button class="linkbtn inline" data-hospnewsok="all">'+esc(t('Got it, all'))+'</button>' : '')+'</div>'+
    list.map(function(c){ return hospChangeHtml_(c, inHosp); }).join('')+
    (inHosp ? '' : '<button class="btn ghost small" id="hospNewsOpen" style="margin-top:6px">🌺 '+esc(t('Open SR Hospitality'))+'</button>')+'</div>';
}
/* Got it — on My Ministry, in SR Hospitality and in the bell */
function bindHospNews_(){
  document.querySelectorAll('[data-hospnewsok]').forEach(function(b){ b.onclick=function(){
    if(S.busy) return; S.busy=true; b.disabled=true; gpTap();
    run('hospChangeDone', [S.auth.user, S.auth.pin, b.getAttribute('data-hospnewsok')], function(d){
      S.busy=false;
      if(d && d.ok){ S.hosp=d; S.hospNews=(d.changes||[]).slice(0,10); }
      else showMsg(hospErr_(d));
      render();
    }, function(){ S.busy=false; showMsg(t('Connection problem — try again.')); render(); });
  }; });
  var o=document.getElementById('hospNewsOpen'); if(o) o.onclick=function(){ gpTap(); S.view='hosp'; S.hospTab='dash'; render(); };
}
/* A team's head count, said so nobody wonders whether the leaders are in it (Dec 2026, Andrew: "check that the number of people
   on the team is including team leaders … for better clarity when booking beds"): the beds to book (hospReqNeed_), "leaders
   included", the men and women, who leads it and how many names they listed — and when the application's own total was lower
   than the leaders and names listed, it says so, and which number the beds follow. */
function hospTeamCountHtml_(q){
  var need=hospReqNeed_(q), ppl=q.people||[], lead=Number(q.leaders)||0;
  var h='<div class="rowSub hospCount" data-hospcount="'+need+'">👥 <b>'+esc(need ? gpT('{n} people, leaders included',{n:need}) : t('Head count not in yet'))+'</b>'+
    (q.males!=null && q.males!=='' ? ' · '+esc(q.males+' '+t('men')) : '')+(q.females!=null && q.females!=='' ? ' · '+esc(q.females+' '+t('women')) : '')+'</div>';
  if(lead) h+='<div class="rowSub" data-hospleaders>👑 '+esc(lead>2 ? gpT('The leader and {n} co-leaders',{n:lead-1}) : lead===2 ? t('The leader and a co-leader') : t('The leader'))+(ppl.length ? ' · '+esc(gpT('{n} names listed',{n:ppl.length})) : '')+'</div>';
  if(q.said!=null && q.said<need) h+='<div class="rowSub hospChangeWarn" data-hospsaid>⚠️ '+esc(gpT('Their application says {said} in total — with the leaders and the names listed it is {n}. Book {n} beds, or check with them.',{said:q.said, n:need}))+'</div>';
  return h;
}
function hospReqCardHtml_(H, q){
  if(q.cancelled) return '<div class="card slim hospReq hospGone" data-hospreq="'+esc(q.tripId)+'"><div class="rowName"><b>'+esc(q.name)+'</b> <span class="teamStat hospFit no" data-cancelled>✕ '+esc(q.cancelled==='deleted' ? t('Deleted') : t('Cancelled'))+'</span></div>'+
    '<div class="rowSub">📅 '+esc(hospRange_(q))+(q.count?' · 🛏 '+esc(gpT('{n} beds still booked',{n:q.count})):'')+'</div>'+
    '<div class="rowSub">'+esc(q.cancelled==='deleted' ? t('This team was deleted. Their beds are still booked — free them if they are not coming.') : t('This team was cancelled. Their beds are still booked — free them if they are not coming.'))+'</div>'+
    '<div class="hospActions"><button class="btn small" data-hospfree="'+esc(q.bookingId)+'">'+esc(t('Free the beds'))+'</button><button class="btn ghost small" data-hospedit="'+esc(q.bookingId)+'">'+esc(t('Open booking'))+'</button></div></div>';
  var need=hospReqNeed_(q), f=hospFit_(H, q.from, q.to, need);
  var h='<div class="card slim hospReq'+(q.stayId?' hospStay':'')+'" data-hospreq="'+esc(hospReqKey_(q))+'">';
  h+='<div class="rowName"><b>'+esc(q.name)+'</b>'+(q.pending?' <span class="teamStat pending" data-pending>⏳ '+esc(t('Pending'))+'</span>':'')+
    (q.stayId ? ' <span class="teamStat" data-staycat>'+(q.category==='speaker' ? '🎤 '+esc(t('Speaker')) : '🧳 '+esc(t('Guest')))+'</span>' : '')+
    (q.schoolId ? ' <span class="teamStat" data-school>🎓 '+esc(t('School'))+'</span>' : '')+'</div>';
  if(q.org) h+='<div class="rowSub">⛪ '+esc(q.org)+'</div>';
  if(q.country) h+='<div class="rowSub">📍 '+esc(q.country)+'</div>';
  h+='<div class="rowSub">📅 '+esc(hospRange_(q))+'</div>';
  if(q.schoolId){
    /* a school: its students accepted, how many still applying, when they arrive, and its booking against them */
    h+='<div class="rowSub">🎓 '+esc(gpT('{n} students accepted',{n:q.size||0}))+(q.males||q.females ? ' · '+esc([q.males?q.males+' '+t('men'):'', q.females?q.females+' '+t('women'):''].filter(Boolean).join(' · ')) : '')+
      (q.applied ? ' · '+esc(gpT('{n} still applying',{n:q.applied})) : '')+'</div>';
    var arr={}, first=0; (q.people||[]).forEach(function(p){ if(p.arrive) arr[p.arrive]=(arr[p.arrive]||0)+1; else first++; });
    var ad=Object.keys(arr).sort();
    if(ad.length) h+='<div class="rowSub">🛬 '+esc(ad.map(function(d){ return hospDate_(d)+' ('+arr[d]+')'; }).join(', '))+(first?' · '+esc(gpT('{n} on the first day',{n:first})):'')+'</div>';
    if((q.people||[]).length) h+='<details class="hospSchoolPeople"><summary>'+esc(gpT('Students ({n})',{n:q.people.length}))+'</summary><div class="rowSub">'+
      q.people.map(function(p){ return esc(p.name)+(p.sex?' '+(p.sex==='m'?'♂':'♀'):'')+(p.arrive?' · '+esc(hospDate_(p.arrive)):'')+(p.here?' · '+esc(t('here')):''); }).join('<br>')+'</div></details>';
    var sh=hospSchoolShort_(q);
    if(sh) h+='<div class="rowSub hospChangeWarn" data-schoolshort>⚠️ '+esc(gpT('{n} more students than beds booked ({b} booked)',{n:sh, b:q.booked}))+'</div>';
  } else if(q.stayId) h+='<div class="rowSub">'+(q.family ? (q.size===2 && q.males===1 && q.females===1 ? '💑 '+esc(hs_('couple')) : '👨‍👩‍👧 '+esc(hs_('family')))+' · ' : '👥 ')+esc(q.family ? gpT('{n} people',{n:q.size}) : teamPeopleLine_(q))+'</div>';
  else h+=hospTeamCountHtml_(q);   // a team: how many, leaders included, and where the number comes from (Dec 2026)
  if(q.stayId && (q.phone || q.email)) h+='<div class="rowSub">'+(q.phone?'📞 <a href="tel:'+esc(q.phone.replace(/[^\d+]/g,''))+'">'+esc(q.phone)+'</a>':'')+(q.phone && q.email?' · ':'')+(q.email?'✉️ <a href="mailto:'+esc(q.email)+'">'+esc(q.email)+'</a>':'')+'</div>';
  if(q.stayId && q.notes) h+='<div class="rowSub" style="white-space:pre-line">📝 '+esc(q.notes)+'</div>';
  if(q.stayId) h+=hospStayMailHtml_(H, q);
  h+='<div class="teamStats">'+(q.bookingId ? '<span class="teamStat hospFit ok" data-booked>✓ '+esc(t('Booked'))+'</span>' : hospFitChip_(f, need))+'</div>';
  h+='<div class="hospActions">'+(q.bookingId
    ? (hospSchoolShort_(q) ? '<button class="btn small" data-hospschoolup="'+esc(q.schoolId)+'">🛏 '+esc(t('Add beds for the new students'))+'</button>' : '')+'<button class="btn ghost small" data-hospedit="'+esc(q.bookingId)+'">'+esc(t('Open booking'))+'</button>'
    : '<button class="btn small" data-hospbookit="'+esc(hospReqKey_(q))+'">✨ '+esc(t('Book it'))+'</button><button class="btn ghost small" data-hospbookreq="'+esc(hospReqKey_(q))+'">🛏 '+esc(t('Choose beds myself'))+'</button>')+
    (q.stayId && !q.bookingId ? '<button class="btn ghost small" data-hospstaydecline="'+esc(q.stayId)+'">'+esc(t('Decline'))+'</button>' : '')+
    (q.candidateId && canPortalClient_() ? '<a class="btn ghost small" href="portal.html?open='+encodeURIComponent(q.candidateId)+'" target="_blank" rel="noopener">🛂 '+esc(t('Open application'))+'</a>' : '')+'</div>';
  return h+'</div>';
}
/* What the guest has been emailed (Dec 2026, Andrew): "we have your request" when they sent it, "your room is booked" once a
   booking is saved from it — each said on the card, with Send again; no email given → call or message them. Off (nothing
   shown) until the site has its email key (getHospitality's mail). */
function hospStayMailHtml_(H, q){
  if(!H.mail) return '';
  var m=q.mail||{}, d=function(iso){ return iso ? hospDate_(String(iso).slice(0,10)) : ''; };
  if(!q.email) return q.bookingId ? '<div class="rowSub" data-staymail="none">📵 '+esc(t('No email given — call or message them to say their room is booked.'))+'</div>' : '';
  var h='<div class="rowSub" data-staymail="got">📧 '+(m.got ? esc(gpT('Request confirmation emailed {date}',{date:d(m.got)})) : esc(m.gotErr ? t('The request confirmation could not be sent') : t('Request confirmation not emailed')))+'</div>';
  if(q.bookingId) h+='<div class="rowSub" data-staymail="booked">'+(m.booked ? '✅ '+esc(gpT('“Your room is booked” emailed {date}',{date:d(m.booked)})) : '⚠️ '+esc(m.bookedErr ? t('The “room is booked” email could not be sent') : t('Not emailed that their room is booked yet')))+
    ' <button class="btn ghost small" data-hospstaymail="'+esc(q.stayId)+'">'+esc(m.booked ? t('Send again') : t('Email them that it’s booked'))+'</button></div>';
  return h;
}
/* the link a guest or speaker uses to ask for a room (portal.html?stay=<campus>) */
function hospStayLink_(H){ return location.origin+location.pathname.replace(/[^/]*$/,'')+'portal.html?stay='+encodeURIComponent(H.campus||S.me.campus||'siemreap'); }
function hospBookingCardHtml_(H, k, idx){
  var c=hospCat_(k.category);
  var names=k.bedIds.map(function(id){ var x=idx[id]; return x ? x.room.name+' '+x.bed.label+(k.bedNames && k.bedNames[id] ? ' · '+k.bedNames[id] : '') : ''; }).filter(Boolean);
  var h='<button class="card slim hospBooking hospCat '+c[0]+'" data-hospedit="'+esc(k.id)+'">';
  var gq=k.tripId && hospGoneReqs_(H).filter(function(q){ return q.bookingId===k.id; })[0];
  h+='<div class="rowName"><b>'+esc(k.name)+'</b> <span class="teamStat">'+c[2]+' '+esc(t(c[1]))+'</span>'+(gq?' <span class="teamStat hospFit no" data-cancelled>✕ '+esc(gq.cancelled==='deleted' ? t('Deleted') : t('Cancelled'))+'</span>':'')+'</div>';
  h+='<div class="rowSub">📅 '+esc(hospRange_(k))+'</div>';
  h+='<div class="rowSub">👥 '+esc(hospPeople_(k))+((k.people||[]).length ? ' · '+esc(gpT('{n} named',{n:k.people.length})) : '')+'</div>';
  h+='<div class="rowSub">🛏 '+(names.length ? esc(names.join(', ')) : '')+
    (names.length<k.count ? (names.length?' · ':'')+'<span class="hospToPick">'+esc(k.count-names.length===1 ? hs_('bed1') : gpT('{n} beds to pick',{n:k.count-names.length}))+'</span>' : '')+'</div>';
  return h+'</button>';
}
function hospTaken_(H, f){
  var out={};
  if(!f.from || (!f.permanent && (!f.to || f.to<=f.from))) return out;
  var me={ from:f.from, to:f.to, permanent:f.permanent }, today=todayStr();
  H.bookings.forEach(function(k){
    if(k.id===f.id) return;
    if(!hmvShare_(k, me, today)) return;   // only the nights from tonight on: a bed a school slept in last week is free now (Dec 2026)
    (k.bedIds||[]).forEach(function(id){ out[id]=k.name; });
  });
  return out;
}
/* ---- Stays in four tabs, and couples and families (Dec 2026, Andrew: "when you add in a couple or a family, it's quite
   confusing … I don't know what this coming later is … a lot of scrolling … maybe like tabs … not things get lost") ----
   Words inline, Khmer a draft. */
var HS_TX={
  need:{ en:'Needs beds', km:'ត្រូវការគ្រែ' }, coming:{ en:'Coming', km:'នឹងមកដល់' }, here:{ en:'Here now', km:'នៅទីនេះ' }, left:{ en:'Left', km:'ចាកចេញហើយ' },
  needSub:{ en:'Everyone who still needs a bed — people asking to stay, and bookings with beds to pick. Once every bed is picked, they move to Coming.', km:'អ្នកដែលមិនទាន់មានគ្រែ — អ្នកស្នើសុំស្នាក់នៅ និងការកក់ដែលមិនទាន់រើសគ្រែ។ ពេលរើសគ្រែគ្រប់ហើយ ពួកគេទៅនៅ "នឹងមកដល់"។' },
  comingSub:{ en:'Beds are ready for all of these. Tap ✓ Arrived when they come.', km:'គ្រែរួចរាល់សម្រាប់អ្នកទាំងនេះ។ ចុច ✓ Arrived ពេលពួកគេមកដល់។' },
  hereSub:{ en:'Tap ✓ Left when they go — their beds are free from tonight.', km:'ចុច ✓ Left ពេលពួកគេចាកចេញ — គ្រែទំនេរចាប់ពីយប់នេះ។' },
  needNone:{ en:'Everyone has a bed. Nothing to do here.', km:'គ្រប់គ្នាមានគ្រែហើយ។ គ្មានអ្វីត្រូវធ្វើទេ។' }, comingNone:{ en:'Nobody is booked to come yet.', km:'មិនទាន់មានអ្នកកក់មកទេ។' },
  hereNone:{ en:'Nobody is staying right now.', km:'ឥឡូវនេះគ្មានអ្នកស្នាក់នៅទេ។' }, leftNone:{ en:'Nobody has left yet.', km:'មិនទាន់មានអ្នកចាកចេញទេ។' },
  now:{ en:'Today and tomorrow', km:'ថ្ងៃនេះ និងថ្ងៃស្អែក' }, week:{ en:'In the next 7 days', km:'ក្នុង ៧ ថ្ងៃខាងមុខ' }, after:{ en:'After that', km:'បន្ទាប់ពីនោះ' },
  alsoNeed:{ en:'{n} more coming still need beds', km:'{n} ទៀតនឹងមក តែមិនទាន់មានគ្រែ' }, everyone:{ en:'Everyone', km:'ទាំងអស់គ្នា' }, show:{ en:'Show', km:'បង្ហាញ' },
  tonight:{ en:'here tonight', km:'នៅយប់នេះ' }, free:{ en:'beds free', km:'គ្រែទំនេរ' }, ready1:{ en:'1 room to get ready — on Hospitality’s Dashboard', km:'បន្ទប់ ១ ត្រូវរៀបចំ — នៅផ្ទាំងការងារស្វាគមន៍' }, readyN:{ en:'{n} rooms to get ready — on Hospitality’s Dashboard', km:'បន្ទប់ {n} ត្រូវរៀបចំ — នៅផ្ទាំងការងារស្វាគមន៍' },
  savedNeed:{ en:'{name} is saved, but {n} more beds are needed. It stays under Needs beds.', km:'បានរក្សាទុក {name} ប៉ុន្តែត្រូវការគ្រែ {n} ទៀត។ នៅតែក្នុង "ត្រូវការគ្រែ"។' }, savedTo:{ en:'{name} is booked. You’ll find it under {tab}.', km:'បានកក់ {name}។ រកឃើញនៅក្រោម {tab}។' }, see:{ en:'See it', km:'មើល' },
  nothing:{ en:'Closed — nothing was changed', km:'បានបិទ — គ្មានអ្វីផ្លាស់ប្តូរទេ' },
  one:{ en:'One person', km:'មនុស្សម្នាក់' }, couple:{ en:'A couple', km:'ប្តីប្រពន្ធ' }, family:{ en:'A family', km:'គ្រួសារ' }, group:{ en:'A group', km:'ក្រុម' }, man:{ en:'A man', km:'បុរស' }, woman:{ en:'A woman', km:'ស្ត្រី' },
  coupleNote:{ en:'Two beds, together in one room.', km:'គ្រែពីរ ក្នុងបន្ទប់តែមួយ។' }, famCount:{ en:'How many beds?', km:'គ្រែប៉ុន្មាន?' }, famNote:{ en:'Parents, and each child who needs their own bed. They all go in one room.', km:'ឪពុកម្តាយ និងកូនម្នាក់ៗដែលត្រូវការគ្រែផ្ទាល់ខ្លួន។ ទាំងអស់នៅបន្ទប់តែមួយ។' },
  putCouple:{ en:'Tap a room to put the couple in it', km:'ចុចបន្ទប់មួយដើម្បីដាក់ប្តីប្រពន្ធ' }, putFamily:{ en:'Tap a room to put all {n} of them in it', km:'ចុចបន្ទប់មួយដើម្បីដាក់ទាំង {n} នាក់' }, noRoom:{ en:'No single room is free for all of them on those nights. Pick beds near each other below, or add mattresses to a room.', km:'គ្មានបន្ទប់ណាមួយទំនេរសម្រាប់ទាំងអស់គ្នានៅយប់ទាំងនោះទេ។ សូមរើសគ្រែជិតគ្នាខាងក្រោម ឬបន្ថែមពូកក្នុងបន្ទប់មួយ។' },
  bed1:{ en:'1 bed to pick', km:'១ គ្រែត្រូវរើស' }, man1:{ en:'1 man', km:'បុរស ១' }, woman1:{ en:'1 woman', km:'ស្ត្រី ១' },
  split:{ en:'They are in {n} different rooms. To keep them together, tap one room below.', km:'ពួកគេនៅ {n} បន្ទប់ផ្សេងគ្នា។ ដើម្បីនៅជុំគ្នា សូមចុចបន្ទប់មួយខាងក្រោម។' },
  short1:{ en:'1 bed still to pick. You can save now — it stays under Needs beds.', km:'នៅសល់ ១ គ្រែត្រូវរើស។ អាចរក្សាទុកឥឡូវ — វានៅក្នុង "ត្រូវការគ្រែ"។' }, shortN:{ en:'{n} beds still to pick. You can save now — it stays under Needs beds.', km:'នៅសល់ {n} គ្រែត្រូវរើស។ អាចរក្សាទុកឥឡូវ — វានៅក្នុង "ត្រូវការគ្រែ"។' }
};
var HS_WHO={ one:'🧍', couple:'💑', family:'👨‍👩‍👧', group:'👥' };
function hs_(k, v){ var s=(HS_TX[k]||{})[LANG==='km'?'km':'en']||k; Object.keys(v||{}).forEach(function(x){ s=s.split('{'+x+'}').join(v[x]); }); return s; }
/* one person, a couple, a family or a group: picked on the form, else read off the booking itself */
function hospWhoKind_(f){
  if(f.who) return f.who;
  if(f.family) return Number(f.males)===1 && Number(f.females)===1 && hospFormCount_(f)===2 ? 'couple' : 'family';
  return f.category==='team' || hospFormCount_(f)>1 ? 'group' : 'one';
}
function hospSetWho_(f, k){
  var was=hospWhoKind_(f), n=Math.max(Number(f.count)||0, (Number(f.males)||0)+(Number(f.females)||0)); if(was===k) return;
  f.who=k; f.family=k==='couple' || k==='family';
  if(k==='couple'){ f.males=1; f.females=1; f.count=2; }
  else if(k==='family'){ f.males=''; f.females=''; f.count=n>2 ? n : 3; }
  else if(k==='one'){ f.males=''; f.females=''; f.count=1; }
  else if(was!=='couple'){ f.males=''; f.females=''; }
  if((k==='one' || k==='couple') && f.bedIds.length>f.count){ f.bedIds.slice(f.count).forEach(function(id){ if(f.bedNames) delete f.bedNames[id]; }); f.bedIds=f.bedIds.slice(0, f.count); }
}
/* a room a couple or a family can have together: enough free beds, and nobody else's dorm — a couple / family / guest room, or
   any room with nobody else in it those nights */
function hospFamFits_(r, taken, need, f){
  if(r.style==='staff' && f.category!=='staff') return false;
  if(r.beds.filter(function(b){ return !b.out && !taken[b.id]; }).length<need) return false;
  return !r.beds.some(function(b){ return taken[b.id]; }) || r.style==='family';
}
function hospFamPick_(H, f, taken, sel){
  var need=hospFormCount_(f), mine=function(r){ return r.beds.filter(function(b){ return sel.indexOf(b.id)>-1; }).length; };
  var freeOf=function(r){ return r.beds.filter(function(b){ return !b.out && !taken[b.id]; }); };
  var rank=function(r){ return (mine(r) ? -100 : 0)+(r.style==='couple' ? (need<=2 ? 0 : 10) : r.style==='family' ? 5 : r.style==='guest' ? 20 : hospRS_(r) ? 40 : 30); };
  var best=function(list){ return list.sort(function(a,b){ return rank(a)-rank(b) || freeOf(a).length-freeOf(b).length; })[0]; };
  var one=best(H.rooms.filter(function(r){ return hospFamFits_(r, taken, need, f); }));
  if(one){ var ids=freeOf(one).map(function(b){ return b.id; }); return sel.filter(function(id){ return ids.indexOf(id)>-1; }).concat(ids.filter(function(id){ return sel.indexOf(id)===-1; })).slice(0, need); }
  /* no single room holds them: the biggest empty ones, side by side */
  var out=sel.slice();
  H.rooms.filter(function(r){ return hospFamFits_(r, taken, 1, f); }).sort(function(a,b){ return freeOf(b).length-freeOf(a).length || rank(a)-rank(b); })
    .forEach(function(r){ freeOf(r).forEach(function(b){ if(out.length<need && out.indexOf(b.id)===-1) out.push(b.id); }); });
  return out.slice(0, need);
}
function hospStep_(n, label){ return '<div class="hospFStep"><b>'+n+'</b>'+esc(label)+'</div>'; }
function hospFormHtml_(H){
  var f=S.hospForm, isNew=!f.id, taken=hospTaken_(H, f);
  var h='<div class="card" id="hospFormCard"><h3 style="margin-top:0">'+esc(isNew?t('New booking'):t('Edit booking'))+'</h3>';
  if(f.bookit) h+='<div class="hospBookIt" id="hospBookItNote">✨ '+esc(f.bookit.picked
      ? (f.bookit.named ? gpT('Picked {a} of {b} beds and put {n} names in them. Check them, then Save.',{a:f.bookit.picked, b:f.bookit.need, n:f.bookit.named})
                         : gpT('Picked {a} of {b} beds. Check them, then Save.',{a:f.bookit.picked, b:f.bookit.need}))
      : t('No beds free for all of those nights — the booking can still hold the number of beds, to pick later.'))+
    (f.bookit.picked<f.bookit.need ? ' '+esc(gpT('{n} more need a place — add mattresses to a room below (＋ Mattresses).',{n:f.bookit.need-f.bookit.picked})) : '')+'</div>';
  if(f.tripId) h+='<p class="hint" style="margin:0 0 8px">👥 '+esc(t('A team from the Teams Database — its dates and head count came with it.'))+'</p>';
  var inp=function(key, label, type, extra){ var v=f[key]; if(v==null) v='';
    return '<div><label class="f">'+esc(label)+'</label><input type="'+type+'"'+(type==='number'?' inputmode="numeric" min="0"':'')+' data-hf="'+key+'" value="'+esc(String(v))+'"'+(extra||'')+'></div>'; };
  h+=hospStep_(1, t('Who is coming?'));
  h+=inp('name', t('Name'), 'text', ' maxlength="120" placeholder="'+esc(t('e.g. Pastor Sam, YWAM Example DTS'))+'"');
  /* what they are, as tick-boxes right by the name — one at a time */
  h+='<div class="hospKinds" role="radiogroup" aria-label="'+esc(t('Who is coming?'))+'">'+hospKindOpts_(f.category).map(function(o){
    var on=o.ids.indexOf(f.category)>-1;
    return '<label class="hospKind'+(on?' on':'')+'"><input type="checkbox" data-hfcat="'+o.ids[0]+'"'+(on?' checked':'')+'> '+o.icon+' '+esc(t(o.label))+'</label>'; }).join('')+'</div>';
  if(['staff','student','volunteer'].indexOf(f.category)>-1) h+='<label class="hospCheck"><input type="checkbox" data-hfchk="permanent"'+(f.permanent?' checked':'')+'> '+esc(t('Permanent (no leaving date)'))+'</label>';
  h+=hospStep_(2, t('When?'));
  h+='<div class="teamGrid2">'+inp('from', t('Arriving'), 'date')+(f.permanent?'':inp('to', t('Leaving'), 'date'))+'</div>';
  h+=hospStep_(3, t('How many?'));
  var who=hospWhoKind_(f), fam=who==='couple' || who==='family';
  if(f.category!=='team' || fam) h+='<div class="hospWhoKinds" id="hospWhoKinds" role="group" aria-label="'+esc(t('How many?'))+'">'+['one','couple','family','group'].map(function(k){
    return '<button type="button" class="hospWhoKind'+(who===k?' on':'')+'" data-hfwho="'+k+'" aria-pressed="'+(who===k)+'"><span>'+HS_WHO[k]+'</span>'+esc(hs_(k))+'</button>'; }).join('')+'</div>';
  if(who==='one') h+='<div class="hospOneSex">'+[['m','👨','man'],['f','👩','woman']].map(function(x){ var on=Number(f[x[0]==='m'?'males':'females'])===1;
    return '<button type="button" class="hospChip'+(on?' on':'')+'" data-hfone="'+x[0]+'" aria-pressed="'+on+'">'+x[1]+' '+esc(hs_(x[2]))+'</button>'; }).join('')+'</div>';
  else if(who==='couple') h+='<p class="hint" id="hospCoupleNote" style="margin:6px 0 0">'+esc(hs_('coupleNote'))+'</p>';
  else if(who==='family') h+='<div class="teamGrid2">'+inp('count', hs_('famCount'), 'number')+'</div><p class="hint" style="margin:4px 0 0">'+esc(hs_('famNote'))+'</p>';
  else h+='<div class="teamGrid3">'+inp('males', t('Men'), 'number')+inp('females', t('Women'), 'number')+inp('count', t('Beds'), 'number')+'</div>';
  var pplSec=hospPeopleSecHtml_(H, f);
  if(pplSec){   // the names fold away: open while their portal has names to bring in, or once opened this visit
    var nList=(f.people||[]).length, portalLeft=/id="hospFromPortal"/.test(pplSec), namesOpen=S.hospNamesOpen!=null ? S.hospNamesOpen : (portalLeft || S.hospPaste);
    h+='<details class="hospFold" id="hospNamesFold"'+(namesOpen?' open':'')+'><summary>👥 '+esc(nList ? gpT('Names · {n}',{n:nList}) : t('Names (optional)'))+'<span class="hint"> — '+esc(t('add, paste or bring them in from the portal'))+'</span></summary>'+pplSec+'</details>';
  }
  var need=hospFormCount_(f);
  if(f.from && (f.permanent || (f.to && f.to>f.from)) && (f.bedIds||[]).length<need){
    var fit=hospFit_(H, f.from, f.permanent ? hospAdd_(f.from, 1) : f.to, need, f.id);
    h+='<div class="teamStats" id="hospFormFit" style="margin:2px 0 6px">'+hospFitChip_(fit, need)+'</div>';
  }
  // the bed picker
  var sel=f.bedIds||[];
  h+=hospStep_(4, sel.length>=need && need ? gpT('Beds · all {n} picked ✓',{n:need}) : gpT('Beds · {a} of {b} picked',{a:sel.length,b:need}));
  var pIdx0=hospBedIndex_(H), byRm={};
  sel.forEach(function(id){ var x=pIdx0[id]; if(!x) return; (byRm[x.room.name]=byRm[x.room.name]||[]).push(x.bed.label+(f.bedNames && f.bedNames[id] ? ' '+f.bedNames[id] : '')); });
  var bedsOpen = S.hospBedsOpen || !need || sel.length<need || !!S.hospBedPick;
  if(sel.length) h+='<div class="hospPickedSum" id="hospPickedSum">'+Object.keys(byRm).map(function(rn){ return '<div><b>'+esc(rn)+'</b> · '+esc(byRm[rn].join(', '))+'</div>'; }).join('')+'</div>';
  if(!H.rooms.length) h+='<p class="hint" style="margin:0">'+esc(t('No rooms set up yet — the booking can still hold the number of beds.'))+'</p>';
  else if(!bedsOpen) h+='<button class="btn ghost small" id="hospBedsChange">🛏 '+esc(t('Change beds'))+'</button>';
  else {
    h+='<div class="hospBedsTop"><button class="btn ghost small" id="hospAutoBtn" style="margin:0">✨ '+esc(t('Pick beds for me'))+'</button>'+
      (sel.length>=need && need ? '<button class="linkbtn" id="hospBedsDone">'+esc(t('Done with beds'))+'</button>' : '')+'</div>'+
      '<p class="hint" style="margin:6px 0">'+esc(t('Or tap the beds yourself. You can leave some to pick later.'))+'</p>';
    /* So nobody over-books (Uriah, Oct 2026): once the booking has all the
       beds it needs, every other free bed greys out; and when it says how
       many men and how many women, the men's rooms grey out once their beds
       are picked, the women's rooms once theirs are — any beds beyond the
       men and women (the Beds box) can go in either. */
    var pIdx=hospBedIndex_(H), picks={ male:0, female:0, any:0 };
    sel.forEach(function(id){ var x=pIdx[id]; if(!x) return; picks[hospRS_(x.room)==='male'?'male':hospRS_(x.room)==='female'?'female':'any']++; });
    var caps=null;
    if(!fam && f.males!=='' && f.males!=null && f.females!=='' && f.females!=null){   // a couple or a family goes in one room, whatever it is set for
      var mN=Number(f.males)||0, wN=Number(f.females)||0, spare=Math.max(0, need-mN-wN);
      caps={ male:mN+spare, female:wN+spare };
    }
    var totalFull = sel.length>=need;
    if(totalFull) h+='<p class="hint" id="hospBedsFull" style="margin:0 0 6px">✅ '+esc(t('Every bed they need is picked — the rest are greyed.'))+'</p>';
    else if(caps) h+='<p class="hint" id="hospBedsQuota" style="margin:0 0 6px">'+esc(gpT('Men’s beds {a} of {b} · Women’s beds {c} of {d}',{a:picks.male, b:caps.male, c:picks.female, d:caps.female}))+'</p>';
    var warn=[], namesMode=hospNamesMode_(H, f), bi=hospBedIndex_(H);
    if(namesMode){
      var pplAll=hospPeopleFor_(H, f), nmAll=f.bedNames||{}, usedAll={};
      sel.forEach(function(id){ if(nmAll[id]) usedAll[nmAll[id]]=1; });
      var leftAll=pplAll.filter(function(n){ return !usedAll[n]; });

      if(leftAll.length && sel.length && f.category==='team') h+='<button class="btn ghost small" id="hospNamesAuto" style="margin:0 0 6px">✨ '+esc(gpT('Fill the beds in order ({n} names)',{n:leftAll.length}))+'</button>';
      h+='<datalist id="hospPeopleList">'+pplAll.map(function(n){ return '<option value="'+esc(n)+'">'; }).join('')+'</datalist>';
    }
    if(fam){
      var inRooms={}; sel.forEach(function(id){ var x=pIdx[id]; if(x) inRooms[x.room.id]=1; });
      h+= Object.keys(inRooms).length>1 ? '<p class="hint hospWarn" id="hospFamSplit">⚠️ '+esc(hs_('split',{n:Object.keys(inRooms).length}))+'</p>' : '';
      /* the rooms that hold them all, one tap each: couple, family and guest rooms — a men's or women's dorm only when none of those is free */
      if(sel.length<need || Object.keys(inRooms).length>1){
        var fits=H.rooms.filter(function(r){ return hospFamFits_(r, taken, need, f); }), own=fits.filter(function(r){ return !hospRS_(r); }), bn={}; H.buildings.forEach(function(b){ bn[b.id]=b.name; });
        if(own.length) fits=own;
        h+= fits.length ? '<div class="hospFamRooms" id="hospFamRooms"><b>'+esc(who==='couple' ? hs_('putCouple') : hs_('putFamily',{n:need}))+'</b><div>'+fits.map(function(r){ return '<button class="hospFamRoom" data-hospfamroom="'+esc(r.id)+'"><b>'+esc(r.name)+'</b> '+hospRoomTag_(r)+(H.buildings.length>1 ? '<small>'+esc(bn[r.buildingId]||'')+'</small>' : '')+'</button>'; }).join('')+'</div></div>'
          : '<p class="hint hospWarn" id="hospFamNone">'+esc(hs_('noRoom'))+'</p>';
      }
    }
    h+=hospBedKeyHtml_();
    /* not enough beds free for those nights: the floor is the answer — a mattress is a bed of its own, added to a room */
    var freeAll=0; H.rooms.forEach(function(r){ if(r.style==='staff' && f.category!=='staff') return; r.beds.forEach(function(x){ if(!x.out && !taken[x.id] && sel.indexOf(x.id)===-1) freeAll++; }); });
    if(need-sel.length>freeAll) h+='<p class="hospShortMat" id="hospShortMat">🛏 '+esc(gpT('Not enough beds free for those nights — short by {n}. Tap ＋ Mattresses on a room to put mattresses on its floor; they are picked for this booking straight away.',{n:need-sel.length-freeAll}))+'</p>';
    var fullRooms=H.rooms.filter(function(r){ return !r.beds.some(function(x){ return !x.out && !taken[x.id]; }) && !r.beds.some(function(x){ return sel.indexOf(x.id)>-1; }); });
    var fullIds={}; fullRooms.forEach(function(r){ fullIds[r.id]=1; });
    H.buildings.forEach(function(b){
      var rooms=H.rooms.filter(function(r){ return r.buildingId===b.id && (S.hospFullOpen || !fullIds[r.id]); });
      if(!rooms.length) return;
      h+='<div class="hospPickBld">'+esc(b.name)+'</div>';
      rooms.forEach(function(r){
        var free=r.beds.filter(function(x){ return !x.out && !taken[x.id]; }).length;
        h+='<div class="hospPickRoom" data-hosppickroom="'+esc(r.id)+'"><div class="rowSub hospPickHead"><span><b>'+esc(r.name)+'</b> '+hospRoomTag_(r)+' · '+esc(gpT('{n} free',{n:free}))+'</span>'+hospMatBtnHtml_(r)+'</div>'+hospMatRowHtml_(H, r)+
          '<div class="hospBeds">';
        r.beds.forEach(function(x){
          var on=sel.indexOf(x.id)>-1, who=taken[x.id];
          var full = !on && !x.out && !who && (totalFull || (caps && (hospRS_(r)==='male'||hospRS_(r)==='female') && picks[hospRS_(r)]>=caps[hospRS_(r)]));
          var cls=(on?'sel':x.out?'out':who?'taken':full?'full':'free')+(!on && !x.out && !who && !full ? (hospRS_(r)==='male'?' bed-m':hospRS_(r)==='female'?' bed-f':r.style==='couple'?' bed-fam':'') : '');
          if(on && !fam && ((hospRS_(r)==='male' && Number(f.females)>0 && !Number(f.males)) || (hospRS_(r)==='female' && Number(f.males)>0 && !Number(f.females)))) warn.push(r.name);
          var fullWhy = full ? (totalFull ? t('All the beds this booking needs are picked') : hospRS_(r)==='male' ? t('All the men’s beds this booking needs are picked') : t('All the women’s beds this booking needs are picked')) : '';
          var mine=on && f.bedNames && f.bedNames[x.id];
          if(x.spot) cls+=' spot';
          h+='<button class="hospBed '+cls+(on && S.hospBedPick===x.id?' picking':'')+'" data-hbed="'+esc(x.id)+'"'+((x.out||who||full)&&!on?' disabled':'')+' title="'+esc(who||(x.out?t('Out of use'):fullWhy))+'">'+
            esc(x.label)+(who&&!on?'<small>'+esc(who)+'</small>':x.out?'<small>'+esc(t('Out of use'))+'</small>':mine?'<small>'+esc(mine)+'</small>':(on&&namesMode?'<small>'+esc(t('who?'))+'</small>':''))+'</button>';
        });
        h+='</div>';
        /* tap a bed, then tap the person — the names the room is for */
        if(namesMode && S.hospBedPick && sel.indexOf(S.hospBedPick)>-1 && r.beds.some(function(x){ return x.id===S.hospBedPick; })){
          var pb=r.beds.filter(function(x){ return x.id===S.hospBedPick; })[0], cur=(f.bedNames||{})[pb.id]||'';
          var offer=hospNamesForRoom_(H, f, r);
          h+='<div class="hospWho" id="hospWho"><div class="hospWhoHead"><b>'+esc(r.name+' '+pb.label)+'</b> · '+esc(t('Who sleeps here?'))+
            (hospRS_(r)==='male'?' <span class="pmeta">'+esc(t('men'))+'</span>':hospRS_(r)==='female'?' <span class="pmeta">'+esc(t('women'))+'</span>':'')+'</div>';
          if(offer.length){
            h+='<div class="hospWhoChips">'+offer.map(function(p){
              var here=p.bedId===pb.id, elsewhere=p.bedId && !here, ebi=elsewhere?bi[p.bedId]:null;
              return '<button class="catChip'+(here?' on':'')+(elsewhere?' dim':'')+'" data-hbwho="'+esc(pb.id)+'|'+esc(p.name)+'">'+(p.sex==='m'?'👨 ':p.sex==='f'?'👩 ':'')+esc(p.name)+
                (elsewhere?' <small>· '+esc(ebi ? ebi.room.name+' '+ebi.bed.label : t('in a bed'))+'</small>':'')+'</button>'; }).join('')+'</div>';
          } else h+='<p class="hint" style="margin:0 0 6px">'+esc(hospRS_(r)==='male' ? t('No men left to place — type a name, or pick another room.') : hospRS_(r)==='female' ? t('No women left to place — type a name, or pick another room.') : t('No names left to place — type one.'))+'</p>';
          h+='<div class="hospWhoType"><input type="text" list="hospPeopleList" maxlength="80" data-hbname="'+esc(pb.id)+'" value="'+esc(cur)+'" placeholder="'+esc(t('Or type a name'))+'"></div>';
          h+='<div class="hospWhoBtns">'+(cur?'<button class="linkbtn inline" id="hospWhoClear">'+esc(t('Clear the name'))+'</button>':'')+
            '<button class="linkbtn inline" id="hospWhoRemove">'+esc(t('Remove this bed'))+'</button><span style="flex:1"></span>'+
            '<button class="btn small" id="hospWhoClose">'+esc(t('Done'))+'</button></div></div>';
        }
        h+='</div>';
      });
    });
    if(fullRooms.length) h+='<button class="linkbtn" id="hospFullToggle">'+esc(S.hospFullOpen ? t('Hide the full rooms') : gpT('Show the full rooms ({n})',{n:fullRooms.length}))+'</button>';
    if(warn.length) h+='<p class="hint hospWarn" id="hospWarn">⚠️ '+esc(gpT('Check the room: {rooms} is set for the other gender.',{rooms:warn.filter(function(v,i,a){ return a.indexOf(v)===i; }).join(', ')}))+'</p>';
    if(namesMode && sel.length && leftAll.length) h+='<p class="hint" id="hospNamesLeft" style="margin:6px 0 0">'+esc(gpT('Not in a bed yet: {names}',{names:leftAll.join(', ')}))+'</p>';
  }
  h+='<details class="hospFold" id="hospNotesFold"'+(f.notes||S.hospNotesOpen?' open':'')+'><summary>📝 '+esc(f.notes ? t('Notes') : t('Add a note'))+'<span class="hint"> — '+esc(t('diet, arrival time, who to contact'))+'</span></summary>'+
    '<textarea data-hf="notes" rows="2" maxlength="1000" placeholder="'+esc(t('Diet, arrival time, who to contact…'))+'">'+esc(f.notes||'')+'</textarea></details>';
  h+='<div class="hospFormBar"><button class="btn ghost" id="hospCancelBtn">'+esc(t('Cancel'))+'</button><button class="btn" id="hospSaveBtn">'+esc(isNew?t('Save booking'):t('Save changes'))+'</button></div>'+
    (H.rooms.length && sel.length<need ? '<p class="hint" id="hospSaveShort" style="margin:6px 0 0;text-align:center">'+esc(hs_(need-sel.length===1 ? 'short1' : 'shortN',{n:need-sel.length}))+'</p>' : '');
  if(!isNew) h+='<button class="linkbtn teamDelete" id="hospDeleteBtn">'+esc(t('Delete this booking'))+'</button>';
  return h+'</div>';
}
/* The tick-boxes by a booking's name: Staff, Student, Team, Guest / speaker
   (a speaker ticks the same box as a guest). Volunteer shows only on a
   booking that is one already. */
function hospKindOpts_(cur){
  return [{ ids:['staff'], icon:'🏠', label:'Staff' }, { ids:['student'], icon:'🎓', label:'Student' }, { ids:['volunteer'], icon:'🤝', label:'Volunteer' },
    { ids:['team'], icon:'👥', label:'Team' }, { ids: cur==='speaker' ? ['speaker','guest'] : ['guest','speaker'], icon:'🧳', label:'Guest / speaker' }];
}
/* The people a booking can name in its beds: a team's from its portal (with
   the team's request), anyone already named. */
/* A group booking's people — a school's students, a team's members — typed
   in one by one (with man / woman, so beds can follow the rooms), pasted as
   a list, or for a team taken from its portal. The men / women / beds
   numbers follow the list. */
function hospPortalPeople_(H, f){ var q=f.tripId && (H.requests||[]).filter(function(x){ return x.tripId===f.tripId; })[0]; return (q && q.people) || []; }
function hospPeopleSecHtml_(H, f){
  if(f.category!=='student' && f.category!=='team') return '';
  var list=f.people||[], portal=hospPortalPeople_(H, f), have={};
  list.forEach(function(p){ have[String(p.name).toLowerCase()]=1; });
  var fromPortal=portal.filter(function(p){ return !have[String(p.name).toLowerCase()]; });
  var isTeam=f.category==='team';
  var h='<p class="hint" style="margin:6px 0">'+esc(isTeam ? t('Add each person, or paste a list — one name per line. Leave it empty to book the beds only.') : t('Booking a school? Add each student, or paste a list — one name per line. For one student on their own, put their name above and leave this empty.'))+'</p>';
  h+='<div class="hospPeople" id="hospPeople">'+list.map(function(p, i){
    return '<div class="hospPerson"><input type="text" maxlength="80" data-hpname="'+i+'" value="'+esc(p.name)+'" placeholder="'+esc(t('Name'))+'" aria-label="'+esc(t('Name'))+'">'+
      '<div class="hospSex"><button class="'+(p.sex==='m'?'on':'')+'" data-hpsex="'+i+'|m" aria-label="'+esc(t('Man'))+'">'+esc(t('M'))+'</button><button class="'+(p.sex==='f'?'on':'')+'" data-hpsex="'+i+'|f" aria-label="'+esc(t('Woman'))+'">'+esc(t('F'))+'</button></div>'+
      '<button class="linkbtn inline teamDelete" data-hpdel="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'; }).join('')+'</div>';
  h+='<div class="hospPeopleBtns"><button class="btn ghost small" id="hospPersonAdd">＋ '+esc(isTeam ? t('Add a person') : t('Add a student'))+'</button>'+
    '<button class="btn ghost small" id="hospPasteOpen">📋 '+esc(t('Paste a list'))+'</button>'+
    (fromPortal.length ? '<button class="btn ghost small" id="hospFromPortal">＋ '+esc(gpT('The {n} names from their portal',{n:fromPortal.length}))+'</button>' : '')+'</div>';
  if(S.hospPaste) h+='<div class="hospPasteBox"><textarea id="hospPasteText" rows="5" placeholder="'+esc(t('One name per line. Add (m) or (f) after a name to say man or woman.'))+'"></textarea>'+
    '<button class="btn small" id="hospPasteAdd">'+esc(t('Add these'))+'</button><button class="linkbtn inline" id="hospPasteCancel">'+esc(t('Cancel'))+'</button></div>';
  return h;
}
/* the men / women / beds follow the list */
function hospPeopleCount_(f){
  var l=f.people||[]; if(!l.length) return;
  var m=l.filter(function(p){ return p.sex==='m'; }).length, w=l.filter(function(p){ return p.sex==='f'; }).length;
  f.males=m||''; f.females=w||''; f.count=Math.max(l.length, (f.bedIds||[]).length, f.family ? Number(f.count)||0 : 0);
}
function hospPeopleFor_(H, f){
  var out=[];
  (f.people||[]).forEach(function(p){ if(p.name && out.indexOf(p.name)===-1) out.push(p.name); });
  hospPortalPeople_(H, f).forEach(function(p){ if(out.indexOf(p.name)===-1) out.push(p.name); });
  Object.keys(f.bedNames||{}).forEach(function(id){ var n=f.bedNames[id]; if(n && out.indexOf(n)===-1) out.push(n); });
  return out;
}
/* Who is a man and who a woman, from the names list and the team's portal. */
function hospSexOf_(H, f){
  var sexOf={};
  hospPortalPeople_(H, f).concat(f.people||[]).forEach(function(p){ if(p && p.name && p.sex) sexOf[p.name]=p.sex; });
  return sexOf;
}
/* Does this booking name who sleeps where? A team or a school, or anything
   with people listed, or more than one bed. A lone guest just picks a bed. */
function hospNamesMode_(H, f){
  return !!(hospPeopleFor_(H, f).length || f.category==='team' || hospFormCount_(f)>1);
}
/* The names to offer for a bed (Uriah, Oct 2026: the picker and "who sleeps
   where" are one step): in a men's room the men, in a women's room the
   women — anyone whose sex is not known in either — and people not yet in a
   bed first. */
function hospNamesForRoom_(H, f, room){
  var sexOf=hospSexOf_(H, f), nm=f.bedNames||{}, inBed={};
  Object.keys(nm).forEach(function(id){ if((f.bedIds||[]).indexOf(id)>-1) inBed[nm[id]]=id; });
  var want = hospRS_(room)==='male' ? 'm' : hospRS_(room)==='female' ? 'f' : '';
  var all=hospPeopleFor_(H, f).filter(function(n){ return !want || !sexOf[n] || sexOf[n]===want; });
  return all.map(function(n){ return { name:n, sex:sexOf[n]||'', bedId:inBed[n]||'' }; })
    .sort(function(a,b){ return (a.bedId?1:0)-(b.bedId?1:0); });
}
/* The name a bed shows: the person in it — "Name (Team)" for a team or a
   family — or else the booking's own name. */
/* Bed colours (Uriah, Oct 2026): men blue, women pink, a couple or family
   green. Who is in a bed: a family booking is green; else the person named on
   that bed, by their man / woman; else a booking of only men or only women;
   else the room's own style. An empty bed takes a light tint from its room. */
function hospBedSex_(k, bedId, room){
  if(k){
    if(k.family) return 'fam';
    var n=k.bedNames && k.bedNames[bedId], p=n && (k.people||[]).filter(function(x){ return x.name===n; })[0];
    if(p && (p.sex==='m' || p.sex==='f')) return p.sex;
    var m=Number(k.males)||0, w=Number(k.females)||0;
    if(m && !w) return 'm';
    if(w && !m) return 'f';
  }
  return room && hospRS_(room)==='male' ? 'm' : room && hospRS_(room)==='female' ? 'f' : room && room.style==='couple' ? 'fam' : '';
}
var HOSP_BED_SYM={m:'♂', f:'♀', fam:'👪'};
/* ＋ Mattresses (Dec 2026, Andrew: "when we don't have enough beds … put mattresses in the other rooms … we put like 12 girls in
   one room"): a room's extra spaces (`spot` beds, the room form's "How many people can sleep here?") added right where beds are
   picked and on the bed board — several at once — and, with a booking open, picked for it straight away. An empty one (nobody
   booked on it, any night) can be taken away again. */
function hospMatFree_(H, r){   // the room's extra spaces nobody is booked on, at any time, and not picked in the open form
  var f=S.hospForm, held={};
  (H.bookings||[]).forEach(function(k){ if(f && f.id && k.id===f.id) return; (k.bedIds||[]).forEach(function(id){ held[id]=1; }); });
  (f && f.bedIds || []).forEach(function(id){ held[id]=1; });
  return r.beds.filter(function(x){ return x.spot && x.id && !held[x.id]; });
}
function hospMatBtnHtml_(r){
  return '<button class="hospMatBtn" data-hospmat="'+esc(r.id)+'" aria-expanded="'+(S.hospMat && S.hospMat.room===r.id ? 'true' : 'false')+'">＋ '+esc(t('Mattresses'))+'</button>';
}
function hospMatRowHtml_(H, r){
  var m=S.hospMat; if(!m || m.room!==r.id) return '';
  var spare=hospMatFree_(H, r).length;
  return '<div class="hospMatRow" id="hospMatRow"><span>'+esc(t('Mattresses on the floor:'))+'</span>'+
    '<button class="weekArrow" data-hospmatn="-1" aria-label="'+esc(t('Fewer'))+'">−</button><b id="hospMatN">'+m.n+'</b>'+
    '<button class="weekArrow" data-hospmatn="1" aria-label="'+esc(t('More'))+'">＋</button>'+
    '<button class="btn small" id="hospMatAdd" style="margin:0">'+esc(gpT('Add {n}',{n:m.n}))+'</button>'+
    '<button class="linkbtn inline" id="hospMatCancel">'+esc(t('Cancel'))+'</button>'+
    (spare ? '<button class="linkbtn inline" id="hospMatTake">'+esc(gpT('Take away the empty ones ({n})',{n:spare}))+'</button>' : '')+'</div>';
}
function hospMatSave_(roomId, delta){
  var H=S.hosp, r=H && H.rooms.filter(function(x){ return x.id===roomId; })[0]; if(!r || S.busy) return;
  var beds=r.beds.map(function(b){ return { id:b.id||'', label:b.label, out:!!b.out, spot:!!b.spot }; }), before={};
  r.beds.forEach(function(b){ before[b.id]=1; });
  if(delta>0){ var used={}; beds.forEach(function(b){ used[b.label]=1; });
    for(var k=1, n=0; n<delta && beds.length<60; k++){ if(!used['+'+k]){ beds.push({ id:'', label:'+'+k, out:false, spot:true }); used['+'+k]=1; n++; } } }
  else { var drop={}; hospMatFree_(H, r).forEach(function(x){ drop[x.id]=1; }); beds=beds.filter(function(b){ return !drop[b.id]; }); }
  var doc={ id:r.id, buildingId:r.buildingId, name:r.name, style:r.style, notes:r.notes||'', beds:beds };
  S.busy=true;
  run('hospSave', [S.auth.user, S.auth.pin, 'room', doc], function(d){
    S.busy=false;
    if(!(d && d.ok)){ showMsg(hospErr_(d)); render(); return; }
    S.hosp=d; S.hospMat=null;
    var r2=d.rooms.filter(function(x){ return x.id===roomId; })[0], f=S.hospForm, got=0;
    if(delta>0 && r2 && f){   // picked for the open booking straight away, up to what it needs
      var need=hospFormCount_(f); f.bedIds=f.bedIds||[];
      r2.beds.forEach(function(b){ if(!before[b.id] && b.spot && f.bedIds.length<need){ f.bedIds.push(b.id); got++; } });
    }
    showMsg(delta>0 ? (got ? gpT('{n} mattresses added and picked for this booking',{n:got}) : gpT('{n} mattresses added to {room}',{n:delta, room:r.name})) : t('Empty mattresses taken away'));
    render();
  }, function(){ S.busy=false; showMsg(t('Connection problem — try again.')); render(); });
}
/* ✨ Pick for me: the booking opened with its missing beds picked (and its names in them), to check and save — as Book it does */
function hospPickForMe_(id){
  var H=S.hosp, k=H && (H.bookings||[]).filter(function(x){ return x.id===id; })[0]; if(!k) return;
  var f=JSON.parse(JSON.stringify(k)), had=(f.bedIds||[]).length;
  f.bedIds=hospAutoPick_(H, f);
  if(f.bedIds.length && hospNamesMode_(H, f) && hospPeopleFor_(H, f).length) hospFillNames_(f);
  f.bookit={ need:hospFormCount_(f), picked:f.bedIds.length, named:Object.keys(f.bedNames||{}).length, had:had };
  S.view='hosp'; S.hospForm=f; S.hospBedPick=null; render();
  setTimeout(function(){ var el=document.getElementById('hospFormCard'); if(el) el.scrollIntoView({block:'start'}); }, 0);
}
if(!window._hospMatBound){ window._hospMatBound=true;
  document.addEventListener('click', function(e){
    var el=e.target && e.target.closest && e.target.closest('[data-hospmat],[data-hospmatn],#hospMatAdd,#hospMatCancel,#hospMatTake,[data-hosppick]'); if(!el) return;
    e.preventDefault(); e.stopPropagation(); gpTap();
    if(el.hasAttribute('data-hosppick')){ hospPickForMe_(el.getAttribute('data-hosppick')); return; }
    if(el.hasAttribute('data-hospmat')){ var rid=el.getAttribute('data-hospmat'); S.hospMat=(S.hospMat && S.hospMat.room===rid) ? null : { room:rid, n:1 }; render(); return; }
    var m=S.hospMat; if(!m) return;
    if(el.hasAttribute('data-hospmatn')){ m.n=Math.max(1, Math.min(30, m.n+Number(el.getAttribute('data-hospmatn')))); var nEl=document.getElementById('hospMatN'); if(nEl) nEl.textContent=m.n; var ad=document.getElementById('hospMatAdd'); if(ad) ad.textContent=gpT('Add {n}',{n:m.n}); return; }
    if(el.id==='hospMatCancel'){ S.hospMat=null; render(); return; }
    if(el.id==='hospMatAdd'){ hospMatSave_(m.room, m.n); return; }
    if(el.id==='hospMatTake'){ hospMatSave_(m.room, -1); return; }
  }, true);
}
function hospBedKeyHtml_(){ return '<div class="hospBedKey" id="hospBedKey"><span class="bm">♂ '+esc(t('Men'))+'</span><span class="bf">♀ '+esc(t('Women'))+'</span><span class="bfam">👪 '+esc(t('Couple / family'))+'</span></div>'; }
function hospStyleTag_(st){ var c=st==='male'?'st-m':st==='female'?'st-f':st==='couple'?'st-fam':''; return '<span class="hospStyleTag '+c+'">'+esc(hospStyle_(st))+'</span>'; }
/* a room's tag: whose room it is — a staff or guest room also says men's or women's; a dorm nobody has set says so */
function hospRoomTag_(r){
  if(!r) return '';
  var rs=hospRS_(r);
  if(r.style==='mixed') return rs ? hospStyleTag_(rs) : '<span class="hospStyleTag st-unset">❔ '+esc(t('Not set'))+'</span>';
  if(r.style==='staff' || r.style==='guest') return hospStyleTag_(r.style)+(rs ? ' <span class="hospStyleTag '+(rs==='male'?'st-m':'st-f')+'">'+(rs==='male'?'♂':'♀')+'</span>' : '');
  return hospStyleTag_(r.style);
}
function hospBedWho_(k, bedId){
  var n=k.bedNames && k.bedNames[bedId];
  return n ? n+' ('+k.name+')' : k.name;
}
/* Put the booking's people in its beds: men into men's rooms and women into
   women's first, then anyone anywhere; beds already named keep theirs. */
function hospFillNames_(f){
  f.bedNames=f.bedNames||{}; var used={}; f.bedIds.forEach(function(id){ if(f.bedNames[id]) used[f.bedNames[id]]=1; });
  var left=hospPeopleFor_(S.hosp, f).filter(function(n){ return !used[n]; });
  /* men into men's rooms and women into women's first (as the portal says who is which), then anyone anywhere */
  var sexOf={};
  hospPortalPeople_(S.hosp, f).concat(f.people||[]).forEach(function(p){ if(p.sex) sexOf[p.name]=p.sex; });
  var bi=hospBedIndex_(S.hosp), want=function(id){ var x=bi[id]; return x && hospRS_(x.room)==='male' ? 'm' : x && hospRS_(x.room)==='female' ? 'f' : ''; };
  var take=function(pred){ var i=left.findIndex(pred); return i>-1 ? left.splice(i,1)[0] : ''; };
  f.bedIds.forEach(function(id){ var w=want(id); if(!f.bedNames[id] && w){ var n=take(function(n){ return sexOf[n]===w; }); if(n) f.bedNames[id]=n; } });
  f.bedIds.forEach(function(id){ var w=want(id); if(!f.bedNames[id] && left.length){ var n=take(function(n){ return !w || !sexOf[n] || sexOf[n]===w; }); if(n) f.bedNames[id]=n; } });
}
function hospFormCount_(f){ return Math.max(Number(f.count)||0, (Number(f.males)||0)+(Number(f.females)||0), (f.bedIds||[]).length, (f.people||[]).length, 1); }
/* Pick beds for me: men into men's rooms first, women into women's, then
   anyone into mixed / family / guest rooms; staff rooms only for staff. */
function hospAutoPick_(H, f){
  var taken=hospTaken_(H, f), sel=(f.bedIds||[]).slice(), idx=hospBedIndex_(H);
  if(f.family) return hospFamPick_(H, f, taken, sel);   // a couple or a family: one room, never split by men's and women's
  var have={ male:0, female:0, any:0 };
  sel.forEach(function(id){ var x=idx[id]; if(!x) return; have[hospRS_(x.room)==='male'?'male':hospRS_(x.room)==='female'?'female':'any']++; });
  var freeIn=function(test){ var out=[]; H.rooms.forEach(function(r){ if(!test(r)) return; r.beds.forEach(function(b){ if(!b.out && !taken[b.id] && sel.indexOf(b.id)===-1) out.push(b.id); }); }); return out; };
  var ok=function(r){ return r.style!=='staff' || f.category==='staff'; };
  var flex=function(r){ return ok(r) && r.style!=='male' && r.style!=='female'; };
  var take=function(list, n){ while(n>0 && list.length){ var id=list.shift(); if(sel.indexOf(id)===-1){ sel.push(id); n--; } } return n; };
  var m=Math.max(0,(Number(f.males)||0)-have.male), w=Math.max(0,(Number(f.females)||0)-have.female);
  m=take(freeIn(function(r){ return hospRS_(r)==='male'; }), m);
  w=take(freeIn(function(r){ return hospRS_(r)==='female'; }), w);
  var rest=hospFormCount_(f)-sel.length;
  take(freeIn(flex), rest);
  return sel.slice(0, hospFormCount_(f));
}
/* ---- upload the rooms sheet ----
   The base's own "Rooms and Peoples in Base" sheet, downloaded as CSV, read
   as it is (hospSheetRows_): each "Room 102" block with its "Bunk" line and
   name / bed-letter rows; each family, couple or teacher room with its
   "Total:" head count; and Peace House's "Unit N" rows with the family and
   how many. "(staff)" after a name makes them staff, anyone else in a dorm a
   student, families staff. A plain list with a header row (Building, Room,
   Room type, Bed, Name, Category) is read too. Either way it becomes rows for
   hospImport, which fills the beds already in the book (and adds any room or
   bed it hasn't got). */
function hospCsvParse_(text){
  var rows=[], row=[], cell='', q=false, i, c;
  text=String(text||'').replace(/^\uFEFF/,'');
  for(i=0;i<text.length;i++){
    c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){ cell+='"'; i++; } else q=false; } else cell+=c; continue; }
    if(c==='"') q=true;
    else if(c===','){ row.push(cell); cell=''; }
    else if(c==='\n' || c==='\r'){ if(c==='\r' && text[i+1]==='\n') i++; row.push(cell); rows.push(row); row=[]; cell=''; }
    else cell+=c;
  }
  if(cell!=='' || row.length){ row.push(cell); rows.push(row); }
  return rows.filter(function(r){ return r.some(function(x){ return String(x).trim(); }); });
}
function hospStyleOf_(v){
  v=String(v||'').toLowerCase();
  if(/family/.test(v)) return 'family';
  if(/couple/.test(v)) return 'couple';
  if(/girl|wom|female|ladies/.test(v)) return 'female';
  if(/boy|bosy|guy|\bmen\b|\bman\b|male/.test(v)) return 'male';
  if(/guest|speaker|teacher/.test(v)) return 'guest';
  if(/staff/.test(v)) return 'staff';
  return 'mixed';
}
var HOSP_LETTERS='ABCDEFGHIJKL';
function hospSheetRows_(grid){
  var cell=function(r,c){ return (grid[r] && grid[r][c]!=null) ? String(grid[r][c]).trim() : ''; };
  var num=function(v){ v=String(v||'').trim(); return /^\d+$/.test(v) ? Number(v) : null; };
  var rows=[], r, c;
  var staffName=function(n){ return /\(\s*staff\s*\)/i.test(n); };
  var clean=function(n){ return n.replace(/\(\s*staff\s*\)/ig,'').replace(/\s+/g,' ').trim(); };
  for(r=0;r<grid.length;r++) for(c=0;c<(grid[r]||[]).length;c++){
    var v=cell(r,c), m;
    // Peace House: "Unit 2 | Yi family | 2 | 1 | 3"
    if((m=v.match(/^unit\s*(\d+)$/i))){
      var fam=cell(r,c+1), people=num(cell(r,c+4)); if(people==null) people=(num(cell(r,c+2))||0)+(num(cell(r,c+3))||0);
      for(var u=0; u<(fam?people:0) && u<HOSP_LETTERS.length; u++) rows.push({ building:'Peace House', room:'Unit '+m[1], style:'family', bed:HOSP_LETTERS[u], name:fam, category:'staff' });
      if(!fam || !people) rows.push({ building:'Peace House', room:'Unit '+m[1], style:'family', bed:'', name:'', category:'' });
      continue;
    }
    // a room heading: "Bosy Room 102(students)", "Couple - R402", "Emmy's Family 202"…
    if(!/[a-z]/i.test(v) || !(m=v.match(/(?:^|[^\d])(\d{3})(?!\d)/))) continue;
    var room=m[1];
    if(/bunk/i.test(cell(r+1,c))){
      var style=hospStyleOf_(v);
      for(var rr=r+2; rr<grid.length && /^[A-L]$/i.test(cell(rr,c+1)); rr++){
        var nm=cell(rr,c);
        rows.push({ building:'Old Base', room:room, style:style, bed:cell(rr,c+1).toUpperCase(), name:clean(nm), category: !nm ? '' : staffName(nm) ? 'staff' : 'student' });
      }
      continue;
    }
    // family / couple / teacher: how many, from the "Total:" line below it
    var total=null;
    for(var tr=r+1; tr<=r+8 && tr<grid.length; tr++){
      if((grid[tr]||[]).some(function(x){ return /^total\s*:?$/i.test(String(x).trim()); })){ total=num(cell(tr,c)); if(total==null) total=num(cell(tr,c+1)); break; }
    }
    var label=v.replace(/(?:room\s*)?-?\s*\bR?\s*\d{3}\b/ig,'').replace(/[-–]+\s*$/,'').replace(/\s+/g,' ').trim();
    var kind=/couple/i.test(v) ? 'couple' : /teacher|speaker|guest/i.test(v) ? 'guest' : 'family';
    var generic=/^(couple|teacher|speaker|guest|family)$/i.test(label);
    if(total && !generic) for(var k=0;k<total && k<HOSP_LETTERS.length;k++) rows.push({ building:'Old Base', room:room, style:kind, bed:HOSP_LETTERS[k], name:label, category:'staff' });
    else rows.push({ building:'Old Base', room:room, style:kind, bed:'', name:'', category:'' });
  }
  return rows;
}
/* The rows to send, or an error to show. */
function hospCsvRows_(text){
  var all=hospCsvParse_(text);
  if(all.length<2) return { err:t('That file has no rows under its header.') };
  var head=all[0].map(function(h){ return String(h).trim().toLowerCase(); });
  var listLike=head.some(function(h){ return /^building/.test(h); }) && head.some(function(h){ return /^room/.test(h); });
  if(!listLike){
    var sheet=hospSheetRows_(all);
    return sheet.length ? { rows:sheet } : { err:t('No rooms found in that file.') };
  }
  var col=function(re){ for(var i=0;i<head.length;i++) if(re.test(head[i])) return i; return -1; };
  var cb=col(/^building|house/), cr=col(/^room$|^room\s*(name|number|no)/), cs=col(/type|style|kind/), cd=col(/^bed/), cn=col(/^name|person|who$/), cc=col(/categ|role/);
  if(cr<0) cr=col(/room/);
  if(cb<0 || cr<0) return { err:t('The file needs at least a Building and a Room column.') };
  var out=[];
  all.slice(1).forEach(function(r){
    var g=function(i){ return i<0 ? '' : String(r[i]==null?'':r[i]).trim(); };
    var name=g(cn), cat=g(cc).toLowerCase();
    if(/\(\s*staff\s*\)/i.test(name)){ cat='staff'; name=name.replace(/\(\s*staff\s*\)/ig,'').trim(); }
    cat = /staff/.test(cat) ? 'staff' : /student/.test(cat) ? 'student' : /volunt/.test(cat) ? 'volunteer' : (name ? 'staff' : '');
    if(!g(cb) || !g(cr)) return;
    out.push({ building:g(cb), room:g(cr), style:hospStyleOf_(g(cs)), bed:g(cd), name:name, category:cat });
  });
  if(!out.length) return { err:t('No rooms found in that file.') };
  return { rows:out };
}
function hospImportHtml_(){
  var I=S.hospImport||{};
  var h='<div class="card" id="hospImportCard"><h3 style="margin-top:0">⬆️ '+esc(t('Upload your rooms sheet'))+'</h3>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(t('The “Rooms and Peoples in Base” sheet, as it is: in Google Sheets choose File → Download → CSV, then pick that file here. Everyone on it goes into their bed from today — (staff) after a name makes them staff.'))+'</p>'+
    '<input type="file" id="hospCsvFile" accept=".csv,text/csv">';
  if(I.err) h+='<p class="hint hospWarn" id="hospImportErr">⚠️ '+esc(I.err)+'</p>';
  if(I.rows){
    var b={}, r={}, people={};
    I.rows.forEach(function(x){ b[x.building]=1; r[x.building+'|'+x.room]=1; if(x.name) people[x.building+'|'+x.room+'|'+(x.style==='family'||x.style==='couple'?x.name:x.bed)]=1; });
    var beds=I.rows.filter(function(x){ return x.bed; }).length;
    h+='<p class="sub" id="hospImportPreview" style="margin:10px 0 4px"><b>'+esc(I.file||'')+'</b>: '+esc(gpT('{b} buildings, {r} rooms, {d} beds, {p} people',{b:Object.keys(b).length, r:Object.keys(r).length, d:beds, p:Object.keys(people).length}))+'</p>'+
      '<button class="btn" id="hospImportGo" style="margin-top:6px">'+esc(t('Import'))+'</button>';
  }
  if(I.done){
    var d=I.done;
    h+='<p class="sub" id="hospImportDone" style="margin:10px 0 0">✅ '+esc(gpT('Added {b} buildings, {r} rooms, {d} beds and {p} people.',{b:d.buildings, r:d.rooms, d:d.beds, p:d.people}))+'</p>'+
      (d.skipped && d.skipped.length ? '<p class="hint">'+esc(gpT('{n} already had their bed taken and were left out:',{n:d.skipped.length}))+' '+d.skipped.slice(0,20).map(function(x){ return esc(x.name+' ('+x.room+')'); }).join(', ')+'</p>' : '');
  }
  return h+'</div>';
}
function hospRoomsHtml_(H){
  var h='<p class="sub" style="margin:0 0 10px">'+esc(t('Your buildings, rooms and beds. A bed out of use isn’t counted or booked.'))+'</p>';
  h+=hospImportHtml_();
  if(S.hospBld) h+=hospBldFormHtml_();
  else h+='<button class="btn ghost" id="hospAddBld" style="margin-top:0">＋ '+esc(t('Add a building'))+'</button>';
  H.buildings.forEach(function(b){
    var rooms=H.rooms.filter(function(r){ return r.buildingId===b.id; });
    var beds=0; rooms.forEach(function(r){ r.beds.forEach(function(x){ if(!x.out) beds++; }); });
    h+='<div class="card slim hospBld" data-hospbld="'+esc(b.id)+'"><div class="teamHead"><div style="min-width:0"><div class="rowName"><b>🏠 '+esc(b.name)+'</b></div>'+
      '<div class="rowSub">'+esc(gpT('{r} rooms · {b} beds',{r:rooms.length,b:beds}))+'</div></div>'+
      '<button class="linkbtn inline" data-hospbldedit="'+esc(b.id)+'">'+esc(t('Rename'))+'</button></div><div class="hospRoomGrid">';
    rooms.forEach(function(r){
      var out=r.beds.filter(function(x){ return x.out; }).length, sp=r.beds.filter(function(x){ return x.spot; }).length;
      h+='<button class="hospRoomRow" data-hosproom="'+esc(r.id)+'"><span><b>'+esc(r.name)+'</b> '+hospRoomTag_(r)+'</span><span class="rowSub">'+
        esc(sp ? gpT('{b} beds + {s} extra · fits {n}',{b:r.beds.length-sp, s:sp, n:r.beds.length-out}) : (r.beds.length===1 ? t('1 bed') : gpT('{n} beds',{n:r.beds.length})))+(out?' · '+esc(gpT('{n} out',{n:out})):'')+' ›</span></button>';
    });
    h+='</div><button class="btn ghost small" data-hospaddroom="'+esc(b.id)+'" style="margin:8px 0 0">＋ '+esc(t('Add a room'))+'</button>';
    if(!rooms.length) h+=' <button class="linkbtn inline teamDelete" data-hospbldel="'+esc(b.id)+'">'+esc(t('Delete building'))+'</button>';
    h+='</div>';
  });
  return h;
}
function hospBldFormHtml_(){
  var f=S.hospBld;
  return '<div class="card" id="hospBldForm"><label class="f">'+esc(t('Building name'))+'</label>'+
    '<input type="text" id="hospBldName" maxlength="80" value="'+esc(f.name||'')+'" placeholder="'+esc(t('e.g. Main House'))+'">'+
    '<button class="btn" id="hospBldSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="hospBldCancel">'+esc(t('Cancel'))+'</button></div>';
}
function hospRoomFormHtml_(H){
  var f=S.hospRoom, isNew=!f.id;
  var h='<div class="card" id="hospRoomForm"><h3 style="margin-top:0">'+esc(isNew?t('Add a room'):t('Edit room'))+'</h3>';
  h+='<div class="teamGrid2"><div><label class="f">'+esc(t('Room name or number'))+'</label><input type="text" data-hrf="name" maxlength="60" value="'+esc(f.name||'')+'" placeholder="101"></div>'+
    '<div><label class="f">'+esc(t('Building'))+'</label><select data-hrf="buildingId">'+H.buildings.map(function(b){ return '<option value="'+esc(b.id)+'"'+(b.id===f.buildingId?' selected':'')+'>'+esc(b.name)+'</option>'; }).join('')+'</select></div></div>';
  /* no mixed dorms (Dec 2026): a room is for men, for women, for a couple or a family — a staff or guest room says men or women too */
  h+='<label class="f">'+esc(t('Who is this room for?'))+'</label><select data-hrf="style" id="hrStyle">'+HOSP_STYLES.filter(function(s){ return s[0]!=='mixed' || f.style==='mixed'; }).map(function(s){
    return '<option value="'+s[0]+'"'+(s[0]===f.style?' selected':'')+'>'+esc(s[0]==='mixed' ? t('Choose…') : s[0]==='male' ? t('Men’s room') : s[0]==='female' ? t('Women’s room') : t(s[1]))+'</option>'; }).join('')+'</select>';
  if(f.style==='staff' || f.style==='guest') h+='<label class="f">'+esc(t('Men or women?'))+'</label><div class="hospSexTog big" id="hrSex" role="group">'+
    '<button class="m'+(f.sex==='m'?' on':'')+'" data-hrfsex="m" aria-pressed="'+(f.sex==='m')+'">♂ '+esc(t('Men'))+'</button>'+
    '<button class="f'+(f.sex==='f'?' on':'')+'" data-hrfsex="f" aria-pressed="'+(f.sex==='f')+'">♀ '+esc(t('Women'))+'</button></div>';
  /* How many people fit (Nov 2026, Andrew: "overwrite how many people we can fit in a room … the apartment … a
     bunch of girls"): more than its beds adds extra spaces (+1, +2 … — a mattress, a sofa) that book like beds */
  var realN=f.beds.filter(function(b){ return !b.spot; }).length, spotN=f.beds.length-realN;
  h+='<label class="f" for="hrFit">'+esc(t('How many people can sleep here?'))+'</label><div class="hospFitRow"><input type="number" id="hrFit" min="1" max="60" inputmode="numeric" value="'+f.beds.length+'">'+
    '<span class="hint" id="hrFitHint">'+esc(spotN ? gpT('{b} beds + {s} extra spaces',{b:realN, s:spotN}) : t('One for each bed. Make it bigger to add extra spaces — mattresses, a sofa.'))+'</span></div>';
  h+='<label class="f">'+esc(gpT('Beds ({n})',{n:realN}))+(spotN?' · '+esc(gpT('{n} extra spaces',{n:spotN})):'')+'</label>';
  f.beds.forEach(function(b, i){
    h+='<div class="hospBedEdit'+(b.spot?' spot':'')+'"><input type="text" data-hrbed="'+i+'" maxlength="20" value="'+esc(b.label)+'" aria-label="'+esc(b.spot?t('Extra space'):t('Bed name'))+'">'+(b.spot?'<span class="hospSpotTag">'+esc(t('extra space'))+'</span>':'')+
      (b.spot ? '' : '<label class="hospCheck"><input type="checkbox" data-hrout="'+i+'"'+(b.out?' checked':'')+'> '+esc(t('Out of use'))+'</label>')+
      '<button class="linkbtn inline teamDelete" data-hrdel="'+i+'" aria-label="'+esc(t('Remove bed'))+'">✕</button></div>';
  });
  h+='<button class="btn ghost small" id="hospAddBed" style="margin:6px 0 0">＋ '+esc(t('Add a bed'))+'</button>';
  h+='<label class="f">'+esc(t('Notes'))+'</label><input type="text" data-hrf="notes" maxlength="300" value="'+esc(f.notes||'')+'" placeholder="'+esc(t('e.g. Air-con, own bathroom'))+'">';
  h+='<button class="btn" id="hospRoomSave">'+esc(t('Save room'))+'</button><button class="btn ghost" id="hospRoomCancel">'+esc(t('Cancel'))+'</button>';
  if(!isNew) h+='<button class="linkbtn teamDelete" id="hospRoomDelete">'+esc(t('Delete this room'))+'</button>';
  return h+'</div>';
}
/* ---- SR Hospitality, part 2: the calendar and the bed board ----
   Calendar: one row per bed (grouped by room), 14 days across from a Monday,
   each booking a bar over the nights it holds that bed; a booking with beds
   still to pick sits in "No bed yet" rows at the bottom. Over each day, how
   full the base is that night. Tap a bar for the booking. It scrolls
   sideways inside its card on a phone; the bed names stay put.

   Bed board: the rooms on one night, each bed with who sleeps in it. Tap a
   person, then a bed: an empty bed moves them, someone else's swaps the two
   (hospMoveBed, for the whole stay). People still without a bed that night
   wait at the top and are placed the same way. On a desktop the same moves
   can be dragged. */
var HOSP_CAL_DAYS=14;
var HOSP_WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function hospCalHtml_(H){
  var today=todayStr(), d0=S.hospCalFrom || hospMonday_(today), dN=hospAdd_(d0, HOSP_CAL_DAYS);
  var days=[]; for(var i=0;i<HOSP_CAL_DAYS;i++) days.push(hospAdd_(d0,i));
  var cap=hospCap_(H), held=hospDaily_(H.bookings, d0, dN);
  var h='<div class="calNav">'+
    '<button class="weekArrow" id="hospCalPrev" aria-label="'+esc(t('Earlier'))+'">‹</button>'+
    '<div class="calTitle">'+esc(hospDate_(d0))+' – '+esc(hospDate_(hospAdd_(dN,-1)))+'</div>'+
    '<button class="weekArrow" id="hospCalNext" aria-label="'+esc(t('Later'))+'">›</button>'+
    (S.hospCalFrom && S.hospCalFrom!==hospMonday_(today) ? '<button class="linkbtn inline" id="hospCalToday">'+esc(t('Today'))+'</button>' : '')+'</div>';
  if(!H.rooms.length) return h+'<div class="card slim"><p class="sub" style="margin:0">'+esc(t('No rooms set up yet'))+'</p></div>';
  var rows=[], row=2;   // row 1 is the day header
  var inWin=function(k){ return k.from<dN && hospEnd_(k)>d0; };
  var span=function(k, st){ var f0=st||k.from, a=f0>d0?f0:d0, e=hospEnd_(k), b=e<dN?e:dN; return [hospNights_(d0,a), hospNights_(d0,b)]; };
  var bar=function(k, r, extra, st){
    var s=span(k, st), c=hospCat_(k.category);
    return '<button class="hospCalBar hospBg '+c[0]+((st||k.from)<d0?' cont':'')+(hospEnd_(k)>dN?' more':'')+'" data-hospedit="'+esc(k.id)+'" data-calbar="'+esc(k.id)+'" style="grid-row:'+r+';grid-column:'+(s[0]+2)+' / '+(s[1]+2)+'" title="'+esc(k.name)+'">'+esc(k.name)+(extra||'')+'</button>';
  };
  H.buildings.forEach(function(b){
    H.rooms.filter(function(r){ return r.buildingId===b.id; }).forEach(function(r){
      rows.push('<div class="hospCalRoom" style="grid-row:'+row+'"><b>'+esc(r.name)+'</b> · '+esc(hospStyle_(r.style))+(H.buildings.length>1?' · '+esc(b.name):'')+'</div>'); row++;
      r.beds.forEach(function(x){
        rows.push('<div class="hospCalBed'+(x.out?' out':'')+'" style="grid-row:'+row+'">'+esc(x.label)+(x.out?' 🔧':'')+'</div>');
        var ks=H.bookings.filter(function(k){ return inWin(k) && (k.bedIds||[]).indexOf(x.id)>-1; });
        ks.forEach(function(k){
          var st=k.from;   // a bed two stays held on nights gone by: the one that ended first was in it, the other from then on
          ks.forEach(function(o){ if(o!==k && o.from<hospEnd_(k) && k.from<hospEnd_(o) && hospEnd_(o)<hospEnd_(k) && hospEnd_(o)>st) st=hospEnd_(o); });
          if(st<dN) rows.push(bar(k, row, '', st>k.from ? st : ''));
        });
        row++;
      });
    });
  });
  // bookings with beds still to pick, stacked in lanes
  var waiting=H.bookings.filter(function(k){ return inWin(k) && (k.bedIds||[]).length<k.count; })
    .sort(function(a,b){ return a.from<b.from?-1:1; });
  if(waiting.length){
    rows.push('<div class="hospCalRoom wait" style="grid-row:'+row+'"><b>'+esc(t('No bed yet'))+'</b></div>'); row++;
    var lanes=[];
    waiting.forEach(function(k){
      var s=span(k), l=0; while(lanes[l]!==undefined && lanes[l]>s[0]) l++;
      lanes[l]=s[1];
      rows.push(bar(k, row+l, ' ×'+(k.count-(k.bedIds||[]).length)));
    });
    for(var l=0;l<lanes.length;l++) rows.push('<div class="hospCalBed" style="grid-row:'+(row+l)+'"></div>');
    row+=lanes.length;
  }
  var g='<div class="hospCalGrid" id="hospCal" style="grid-template-rows:50px repeat('+(row-2)+', 30px)">';
  g+='<div class="hospCalCorner" style="grid-row:1"></div>';
  days.forEach(function(iso, i){
    var pct=cap ? Math.round(held[i]/cap*100) : 0, wd=HOSP_WD[(i+((new Date(d0+'T00:00:00Z').getUTCDay()+6)%7))%7];
    g+='<div class="hospCalDay'+(iso===today?' today':'')+'" data-hospday="'+iso+'" data-pct="'+pct+'" style="grid-column:'+(i+2)+'"><span>'+esc(t(wd))+'</span><b>'+Number(iso.slice(8,10))+'</b>'+
      '<small class="'+hospLevel_(pct)+'">'+pct+'%</small></div>';
    g+='<div class="hospCalCol'+(iso===today?' today':'')+'" style="grid-column:'+(i+2)+';grid-row:2 / '+row+'"></div>';
  });
  g+=rows.join('')+'</div>';
  h+='<div class="card hospCalCard"><div class="hospCalScroll">'+g+'</div></div>';
  h+='<div class="calLegend">'+HOSP_CATS.map(function(c){ return '<span class="calDot hospBg '+c[0]+'"></span>'+esc(t(c[1])); }).join('')+'</div>';
  return h;
}
/* who has each bed on night `iso`, and who is here that night without one. Two bookings can hold one bed on a night gone
   by (a team took it once the school had left, and a bed is held for a whole stay): the stay that ended first was the one
   in it. `dbl` = the beds two bookings hold that night — a real double booking only when the night is still to come. */
function hospNight_(H, iso){
  var byBed={}, wait=[], dbl={};
  H.bookings.forEach(function(k){
    if(!(k.from<=iso && iso<hospEnd_(k))) return;
    (k.bedIds||[]).forEach(function(id){
      var o=byBed[id];
      if(o){ dbl[id]=[o, k]; if(hospEnd_(o)<=hospEnd_(k)) return; }
      byBed[id]=k;
    });
    var left=k.count-(k.bedIds||[]).length;
    if(left>0) wait.push({ k:k, left:left });
  });
  return { byBed:byBed, wait:wait, dbl:dbl };
}
/* ---- Men's rooms and women's rooms (Dec 2026, Andrew: "I don't like the whole mixed dorm thing … there is no way that we
   will put a boy and a girl together sharing a room … a toggle … being able to filter through that") ----
   A dorm is a men's room or a women's room (style male | female); a staff or guest room keeps its style and says which in
   `sex`. hospRS_ answers 'male' | 'female' | '' for any room — every place that asked `style==='male'` asks it now. A couple's
   or family's room has none. The bed board switches a room with one tap (♂ | ♀), filters by it, and won't put a man in a
   women's room or the other way round. */
function hospRS_(r){
  if(!r) return '';
  if(r.style==='male' || r.style==='female') return r.style;
  if(r.style==='couple' || r.style==='family') return '';
  return r.sex==='m' ? 'male' : r.sex==='f' ? 'female' : '';
}
function hospFamRoom_(r){ return !!r && (r.style==='couple' || r.style==='family'); }
/* is the person in this bed a man or a woman, when the app knows: their name on the list, or a booking of only one */
function hospPersonSex_(H, k, bedId){
  if(!k || k.family) return '';
  var n=bedId && k.bedNames && k.bedNames[bedId];
  if(n){ var sx=hospSexOf_(H, k)[n]; if(sx==='m' || sx==='f') return sx; }
  var m=Number(k.males)||0, w=Number(k.females)||0;
  return m && !w ? 'm' : w && !m ? 'f' : '';
}
/* 'm' | 'f' | '': what the room is set to, else what the people sleeping in it that night are */
function hospRoomSexNow_(H, r, N){
  var s=hospRS_(r); if(s) return s==='male' ? 'm' : 'f';
  if(hospFamRoom_(r)) return '';
  var seen={};
  r.beds.forEach(function(x){ var k=N.byBed[x.id]; if(!k) return; var p=hospPersonSex_(H, k, x.id); if(p) seen[p]=1; });
  return seen.m && !seen.f ? 'm' : seen.f && !seen.m ? 'f' : '';
}
/* of a booking's people still without a bed: how many, and — when it says how many men and women — how many of each */
function hospLeftBySex_(H, k){
  var idx=hospBedIndex_(H), m=Number(k.males)||0, w=Number(k.females)||0, pm=0, pf=0;
  var left=Math.max(0, (Number(k.count)||0)-(k.bedIds||[]).length);
  if(!(m+w)) return { left:left, m:null, f:null };
  (k.bedIds||[]).forEach(function(id){
    var x=idx[id]; if(!x) return;
    var s=hospPersonSex_(H, k, id) || (hospRS_(x.room)==='male' ? 'm' : hospRS_(x.room)==='female' ? 'f' : '');
    if(s==='m') pm++; else if(s==='f') pf++;
  });
  return { left:left, m:Math.min(left, Math.max(0, m-pm)), f:Math.min(left, Math.max(0, w-pf)) };
}
/* why a move can't be: '' when it can. Never a man into a women's room, or a woman into a men's. */
function hospSexGuard_(H, N, k, fromBed, toBed){
  var idx=hospBedIndex_(H), x=idx[toBed]; if(!x || !k) return '';
  var rs=hospRoomSexNow_(H, x.room, N);
  var say=function(room, sex, who){
    return sex==='f' ? gpT('{room} is a women’s room and {who} is a man. Pick a men’s room — or tap ♂ on the room if it is now a men’s room.',{room:room.name, who:who})
                     : gpT('{room} is a men’s room and {who} is a woman. Pick a women’s room — or tap ♀ on the room if it is now a women’s room.',{room:room.name, who:who});
  };
  if(fromBed){
    var ps=hospPersonSex_(H, k, fromBed);
    if(rs && ps && ps!==rs) return say(x.room, rs, (k.bedNames && k.bedNames[fromBed]) || k.name);
    var o=N.byBed[toBed], fx=idx[fromBed];   // a swap: whoever is in that bed comes to this one
    if(o && o.id!==k.id && fx){
      var frs=hospRoomSexNow_(H, fx.room, N), os=hospPersonSex_(H, o, toBed);
      if(frs && os && os!==frs) return say(fx.room, frs, (o.bedNames && o.bedNames[toBed]) || o.name);
    }
    return '';
  }
  if(!rs) return '';
  var L=hospLeftBySex_(H, k); if(L.m==null) return '';
  if((rs==='m' ? L.m : L.f)>0) return '';
  return rs==='f' ? gpT('{room} is a women’s room, and every woman in {name} already has a bed — the ones still waiting are men.',{room:x.room.name, name:k.name})
                  : gpT('{room} is a men’s room, and every man in {name} already has a bed — the ones still waiting are women.',{room:x.room.name, name:k.name});
}
function hospSexTogHtml_(r){
  var rs=hospRS_(r);
  return '<span class="hospSexTog'+(rs?'':' unset')+'" role="group" aria-label="'+esc(t('Men’s or women’s room'))+'">'+
    '<button class="m'+(rs==='male'?' on':'')+'" data-hosproomsex="'+esc(r.id)+'|m" aria-pressed="'+(rs==='male')+'">♂ '+esc(t('Men'))+'</button>'+
    '<button class="f'+(rs==='female'?' on':'')+'" data-hosproomsex="'+esc(r.id)+'|f" aria-pressed="'+(rs==='female')+'">♀ '+esc(t('Women'))+'</button></span>';
}
/* the groups here on a night, for the strip on top of the bed board: each team, school and guest, the ones with people
   still to place first, and all the staff as one */
function hospBoardWho_(H, iso){
  var out=[], staff={ id:'staff', k:null, name:t('Staff'), n:0, left:0 };
  H.bookings.forEach(function(k){
    if(!(k.from<=iso && iso<hospEnd_(k))) return;
    var n=Number(k.count)||1, left=Math.max(0, n-(k.bedIds||[]).length);
    if(k.category==='staff' && !left){ staff.n+=n; return; }
    out.push({ id:k.id, k:k, name:k.name, n:n, left:left });
  });
  out.sort(function(a,b){ return (b.left?1:0)-(a.left?1:0) || b.n-a.n || (a.name<b.name?-1:1); });
  if(staff.n) out.push(staff);
  return out;
}
/* The bed board (Dec 2026, Andrew: "I like the bed board map because it visually shows us who's in what … that could be the
   main area where we can move people around"): the Beds tab opens on it. On top, who is here that night — a tap on a group
   lights up its beds; a group with people still to place is amber, and a tap starts placing them: a free bed takes one, and
   "Put n here" on a room fills it, the group staying picked until everyone has a bed. A tap on a free bed with nobody picked
   asks who sleeps there. A bed someone else has later in the stay says so and can't be picked. Every move can be undone. */
function hospBoardHtml_(H){
  var today=todayStr(), iso=S.hospBoardDay || today, N=hospNight_(H, iso), mv=S.hospMove, idx=hospBedIndex_(H);
  var nav='<div class="calNav">'+
    '<button class="weekArrow" id="hospBoardPrev" aria-label="'+esc(t('Previous day'))+'">‹</button>'+
    '<input type="date" id="hospBoardDay" class="hospBoardDay" value="'+esc(iso)+'" aria-label="'+esc(t('Night'))+'">'+
    '<button class="weekArrow" id="hospBoardNext" aria-label="'+esc(t('Next day'))+'">›</button>'+
    (iso!==today ? '<button class="linkbtn inline" id="hospBoardToday">'+esc(t('Tonight'))+'</button>' : '')+'</div>';
  if(!H.rooms.length) return nav+'<div class="card slim"><p class="sub" style="margin:0">'+esc(t('No rooms set up yet'))+'</p></div>';
  var who=mv && H.bookings.filter(function(k){ return k.id===mv.id; })[0];
  if(mv && !who){ S.hospMove=null; mv=null; }
  var placing=!!(who && !mv.bed), L=placing ? hospLeftBySex_(H, who) : null;
  if(placing && !L.left){ S.hospMove=null; mv=null; who=null; placing=false; }
  var hi=S.hospBoardHi||'', sexF=S.hospBoardSex||'all', onlyFree=!!S.hospBoardFree;
  var groups=hospBoardWho_(H, iso), people=groups.reduce(function(a, g){ return a+g.n; }, 0), cap=hospCap_(H);
  var h='', D=S.hospBoardDone;
  if(D) h+='<div class="card slim hmvDone" id="hospBoardDone" role="status"><span>✓ '+esc(D.text)+'</span>'+
    (D.undo && D.undo.length ? '<button class="btn ghost small" id="hospBoardUndo">↩ '+esc(t('Undo'))+'</button>' : '')+'</div>';
  if(people>cap) h+='<div class="card slim hospOver" id="hospBoardOver"><b>⚠️ '+esc(gpT('{n} more people than beds on this night',{n:people-cap}))+'</b>'+
    '<div class="rowSub">'+esc(t('Add mattresses to a room (＋ Mattresses), or move a stay to other dates.'))+'</div></div>';
  var dblIds=iso>=today ? Object.keys(N.dbl) : [];
  if(dblIds.length) h+='<div class="card slim hospOver" id="hospBoardDbl"><b>⚠️ '+esc(t('Two bookings in one bed'))+'</b>'+dblIds.slice(0,6).map(function(id){
    var x=idx[id], p=N.dbl[id]; return '<div class="rowSub">'+esc((x ? x.room.name+' '+x.bed.label : '')+' — '+p[0].name+' · '+p[1].name)+'</div>'; }).join('')+
    '<div class="rowSub">'+esc(t('Tap one of them, then a free bed, to move them.'))+'</div></div>';
  h+='<div class="hospHere" id="hospBoardWho"><div class="hospHereLab"><b>'+esc(gpT(people===1?'Here this night · {n} person':'Here this night · {n} people',{n:people}))+'</b> <span>'+esc(t('Tap a group to see its beds'))+'</span></div><div class="hospHereRow">'+
    groups.map(function(g){
      var w=!!(g.left && g.k), on=hi===g.id || (mv && !mv.bed && mv.id===g.id);
      return '<button class="hospHereChip'+(w?' wait':'')+(on?' on':'')+'" data-hospbhi="'+esc(g.id)+'"'+(w?' data-hmove="'+esc(g.id)+'" data-hmovebed="" draggable="true"':'')+'>'+
        (g.k ? hospCat_(g.k.category)[2] : '🏠')+' '+esc(g.name)+' <b>'+g.n+'</b>'+
        (g.left ? '<span class="hospNeed">'+esc(gpT(g.left===1?'{n} needs a bed':'{n} need a bed',{n:g.left}))+'</span>' : '')+'</button>'; }).join('')+'</div></div>';
  if(placing){
    var sexTxt=L.m!=null && L.m+L.f===L.left ? ' <span class="hospNeedSex">'+(L.m?'♂ '+L.m:'')+(L.m && L.f?' · ':'')+(L.f?'♀ '+L.f:'')+'</span>' : '';
    h+='<div class="card slim hospMoveBar placing" id="hospMoveBar"><div class="rowName">🛏 '+esc(gpT('Placing {name}',{name:who.name}))+'</div>'+
      '<div class="rowSub"><b id="hospPlaceLeft">'+esc(gpT(L.left===1?'{n} person still needs a bed':'{n} people still need a bed',{n:L.left}))+'</b>'+sexTxt+'</div>'+
      '<div class="rowSub">'+esc(t('Tap a free bed to put one person in it, or “Put … here” on a room to fill it. They keep the bed for the rest of their stay.'))+'</div>'+
      '<div class="hospActions"><button class="btn ghost small" id="hospMoveCancel">'+esc(t('Done'))+'</button></div></div>';
  } else if(who){
    var bx=idx[mv.bed], cur=(who.bedNames||{})[mv.bed]||'', nameHtml='';
    if(bx && hospNamesMode_(H, who)){
      var offer=hospNamesForRoom_(H, who, bx.room).filter(function(p){ return !p.bedId; }).slice(0,14);
      nameHtml='<div class="hospBedName" id="hospBedName"><label class="f" for="hospBedNameIn">'+esc(t('Who is in this bed?'))+'</label>'+
        (offer.length ? '<div class="hospWhoChips">'+offer.map(function(p){ return '<button class="catChip" data-hospbname="'+esc(p.name)+'">'+(p.sex==='m'?'👨 ':p.sex==='f'?'👩 ':'')+esc(p.name)+'</button>'; }).join('')+'</div>' : '')+
        '<div class="hospBedNameRow"><input type="text" id="hospBedNameIn" maxlength="80" value="'+esc(cur)+'" placeholder="'+esc(t('Type a name'))+'"><button class="btn small" id="hospBedNameSave">'+esc(t('Save name'))+'</button></div></div>';
    }
    h+='<div class="card slim hospMoveBar" id="hospMoveBar"><div class="rowName">↔️ <b>'+esc(hospBedWho_(who, mv.bed))+'</b>'+(bx ? ' <small>· '+esc(bx.room.name+' '+bx.bed.label)+'</small>' : '')+'</div>'+
      '<div class="rowSub">'+esc(t('Tap an empty bed to move them, or someone’s bed to swap. It moves them for their whole stay.'))+'</div>'+nameHtml+
      '<div class="hospActions"><button class="btn ghost small" id="hospMoveOff">'+esc(t('Take off this bed'))+'</button>'+
      '<button class="btn ghost small" id="hospMoveCancel">'+esc(t('Cancel'))+'</button></div></div>';
  }
  /* who comes and goes that day, so the night reads at a glance */
  var inn=H.bookings.filter(function(k){ return k.from===iso; }), outt=H.bookings.filter(function(k){ return !k.permanent && k.to===iso; });
  var nm=function(k){ return esc(k.name)+' <small>×'+(Number(k.count)||1)+'</small>'; };
  if(inn.length || outt.length) h+='<div class="card slim hospComeGo" id="hospComeGo">'+(inn.length?'<div class="rowSub">🛬 <b>'+esc(t('Arriving'))+':</b> '+inn.map(nm).join(', ')+'</div>':'')+
    (outt.length?'<div class="rowSub">🛫 <b>'+esc(t('Leaving that morning'))+':</b> '+outt.map(nm).join(', ')+'</div>':'')+'</div>';
  /* which rooms to show: all · men's · women's · couples and families (· not set), each with its free beds that night */
  var catOf=function(r){ if(hospFamRoom_(r)) return 'fam'; var s=hospRoomSexNow_(H, r, N); return s || 'unset'; };
  var freeBy={ all:0, m:0, f:0, fam:0, unset:0 }, roomsBy={ all:0, m:0, f:0, fam:0, unset:0 };
  H.rooms.forEach(function(r){ var c=catOf(r); roomsBy[c]++; roomsBy.all++; r.beds.forEach(function(x){ if(!x.out && !N.byBed[x.id]){ freeBy.all++; freeBy[c]++; } }); });
  if(sexF!=='all' && !roomsBy[sexF]) sexF='all';
  var fchip=function(id, label){ return '<button class="hospChip sx-'+id+(sexF===id?' on':'')+'" data-hospbsex="'+id+'" data-free="'+freeBy[id]+'" aria-pressed="'+(sexF===id)+'">'+label+' <b>'+freeBy[id]+'</b></button>'; };
  h+='<div class="hospSexFilter" id="hospBoardSexF"><div class="chips" style="margin:0">'+fchip('all', esc(t('All rooms')))+fchip('m', '♂ '+esc(t('Men')))+fchip('f', '♀ '+esc(t('Women')))+
    (roomsBy.fam ? fchip('fam', '👪 '+esc(t('Couple / family'))) : '')+(roomsBy.unset ? fchip('unset', '❔ '+esc(t('Not set'))) : '')+'</div>'+
    '<span class="hint">'+esc(t('Blue is a men’s room, pink a women’s. The number is the beds free that night.'))+'</span></div>';
  h+='<label class="hospCheck" style="margin:0 0 8px"><input type="checkbox" id="hospBoardOnlyFree"'+(onlyFree?' checked':'')+'> '+esc(t('Only rooms with a free bed'))+'</label>';
  var free=0, used=0;
  H.rooms.forEach(function(r){ r.beds.forEach(function(x){ if(N.byBed[x.id]) used++; else if(!x.out) free++; }); });
  H.buildings.forEach(function(b){
    var rooms=H.rooms.filter(function(r){ return r.buildingId===b.id; });
    if(sexF!=='all') rooms=rooms.filter(function(r){ return catOf(r)===sexF; });
    if(onlyFree) rooms=rooms.filter(function(r){ return r.beds.some(function(x){ return !x.out && !N.byBed[x.id]; }); });
    if(!rooms.length) return;
    h+='<div class="hospPickBld">'+esc(b.name)+'</div><div class="hospGrid">';
    rooms.forEach(function(r){
      var rf=r.beds.filter(function(x){ return !x.out && !N.byBed[x.id]; }).length, rn=r.beds.filter(function(x){ return !x.out; }).length;
      var fam=hospFamRoom_(r), eff=hospRoomSexNow_(H, r, N), put='';
      if(placing){
        var stay=hmvFree_(H, who, r).filter(function(x){ return !N.byBed[x.id]; });
        var allow=!fam && eff && L.m!=null ? (eff==='m' ? L.m : L.f) : L.left, n=Math.min(stay.length, allow);
        if(n>0) put='<button class="btn small hospPutRoom" data-hospputroom="'+esc(r.id)+'" data-n="'+n+'">＋ '+esc(gpT('Put {n} here',{n:n}))+'</button>';
      }
      h+='<div class="card slim hospBoardRoom'+(eff==='m'?' rs-m':eff==='f'?' rs-f':'')+'" data-hospboardroom="'+esc(r.id)+'" data-roomsex="'+esc(eff||(fam?'fam':''))+'"><div class="rowSub hospBoardHead"><span class="hospBoardName"><b>'+esc(r.name)+'</b> '+
        (fam ? hospStyleTag_(r.style) : (r.style==='staff' || r.style==='guest' ? hospStyleTag_(r.style)+' ' : '')+hospSexTogHtml_(r))+'</span>'+
        '<span class="hospRoomFree '+(rf? (rf>=rn?'f-all':'f-some') : 'f-none')+'">'+esc(rf ? gpT('{a} of {b} free',{a:rf, b:rn}) : t('Full'))+'</span>'+hospMatBtnHtml_(r)+put+'</div>'+hospMatRowHtml_(H, r)+'<div class="hospBeds">';
      r.beds.forEach(function(x){
        var k=N.byBed[x.id], c=k && hospCat_(k.category), on=mv && k && mv.id===k.id && mv.bed===x.id;
        var sx=x.out ? '' : hospBedSex_(k, x.id, r);
        var later=who && !k && !x.out ? hmvHolder_(H, who, x.id) : null;   // free that night, but someone has it later in their stay
        var cls=(x.out?'out':k?'held hospCat '+c[0]:'free')+(sx?' bed-'+sx:'');
        if(mv && !on && !x.out && who && !later && !(placing && k)) cls+=' target';
        if(later) cls+=' later';
        if(x.spot) cls+=' spot';
        if(hi && k) cls+=(k.id===hi || (hi==='staff' && k.category==='staff')) ? ' hi' : ' dim';   // free beds stay as they are: they are where people go
        var two=iso>=today && N.dbl[x.id];
        if(two) cls+=' dbl';
        h+='<button class="hospBed board '+cls+(on?' moving':'')+'" data-hboard="'+esc(x.id)+'"'+(k?' data-hmove="'+esc(k.id)+'" data-hmovebed="'+esc(x.id)+'" draggable="true"':'')+(x.out?' disabled':'')+'>'+
          '<span class="hospBedLab">'+(sx?'<span class="hospBedSym">'+HOSP_BED_SYM[sx]+'</span> ':'')+esc(x.label)+'</span>'+
          (k ? '<small>'+(two?'⚠️ ':'')+c[2]+' '+esc(hospBedWho_(k, x.id))+'</small>' : x.out ? '<small>'+esc(t('Out of use'))+'</small>' :
           later ? '<small>⏳ '+esc(later.name)+' · '+esc(hospDate_(later.from))+'</small>' : '<small>'+esc(t('Free'))+'</small>')+'</button>';
      });
      h+='</div>';
      /* a free bed tapped with nobody picked: who sleeps here? */
      var ask=S.hospBedAsk && !mv && r.beds.filter(function(x){ return x.id===S.hospBedAsk && !x.out && !N.byBed[x.id]; })[0];
      if(ask){
        h+='<div class="hospWho hospBedAsk" id="hospBedAsk"><div class="hospWhoHead"><b>'+esc(r.name+' '+ask.label)+'</b> · '+esc(t('Who sleeps here?'))+'</div>'+
          (N.wait.length ? '<div class="hospWhoChips">'+N.wait.map(function(w){ return '<button class="catChip" data-hospaskput="'+esc(w.k.id)+'">'+hospCat_(w.k.category)[2]+' '+esc(w.k.name)+
            ' <small>· '+esc(gpT(w.left===1?'{n} needs a bed':'{n} need a bed',{n:w.left}))+'</small></button>'; }).join('')+'</div>'
            : '<p class="hint" style="margin:0 0 6px">'+esc(t('Nobody is waiting for a bed on this night. To move someone here, tap them first, then this bed.'))+'</p>')+
          '<div class="hospWhoBtns"><button class="btn ghost small" id="hospAskNew">＋ '+esc(t('New booking in this bed'))+'</button>'+
          '<button class="linkbtn inline" id="hospAskCancel">'+esc(t('Cancel'))+'</button></div></div>';
      }
      h+='</div>';
    });
    h+='</div>';
  });
  return nav+'<div class="hospNightHead"><b>'+esc(gpT('Night of {day}',{day:t(HOSP_WD[(new Date(iso+'T00:00:00Z').getUTCDay()+6)%7])+' '+hospDate_(iso)}))+'</b><span id="hospBoardSum">'+esc(gpT('{a} in a bed · {b} beds free',{a:used,b:free}))+'</span></div>'+
    '<details class="hospFold hospBoardHow" id="hospBoardHow"><summary>❓ '+esc(t('How the bed board works'))+'</summary>'+
    '<p class="hint">'+esc(t('Each box is one bed on this night. Filled in = someone sleeps there (their name is under it). White = free. A dashed edge = a mattress or extra space. To move someone: tap them, then tap the bed they go to. Full? ＋ Mattresses on a room adds floor spaces.'))+'</p>'+
    '<p class="hint">'+esc(t('A group in amber on top still has people without a bed: tap it, then tap free beds — or “Put … here” on a room. ♂ | ♀ on a room says whose room it is; tap the other one to switch it.'))+'</p></details>'+h;
}
function hospCalTabHtml_(H){
  var mode=['free','board','cal'].indexOf(S.hospCalMode)>-1 ? S.hospCalMode : 'board';
  var h='<div class="campusSeg periodSeg">'+
    '<button class="campusBtn'+(mode==='board'?' on':'')+'" data-hospcalmode="board">🛏 '+esc(t('Bed board'))+'</button>'+
    '<button class="campusBtn'+(mode==='free'?' on':'')+'" data-hospcalmode="free">🟢 '+esc(t('Free beds'))+'</button>'+
    '<button class="campusBtn'+(mode==='cal'?' on':'')+'" data-hospcalmode="cal">📅 '+esc(t('Calendar'))+'</button></div>';
  return h+(mode==='board' ? hospBoardHtml_(H) : mode==='cal' ? hospCalHtml_(H) : hospFreeHtml_(H));
}
/* Free beds, day by day (Nov 2026, Andrew: "show the availability based on the days"): every room down the
   side, 14 nights across, each box how many of its beds are free that night — green all free, amber some,
   grey none — with the whole base on top and the people booked with no bed yet under it (they take a bed
   somewhere, so the top line counts them). Tap a night for the bed board of that night. */
var HOSP_FREE_DAYS=14;
function hospFreeHtml_(H){
  var today=todayStr(), d0=S.hospFreeFrom || today, dN=hospAdd_(d0, HOSP_FREE_DAYS);
  var days=[]; for(var i=0;i<HOSP_FREE_DAYS;i++) days.push(hospAdd_(d0,i));
  var h='<div class="calNav">'+
    '<button class="weekArrow" id="hospFreePrev" aria-label="'+esc(t('Earlier'))+'">‹</button>'+
    '<div class="calTitle">'+esc(hospDate_(d0))+' – '+esc(hospDate_(hospAdd_(dN,-1)))+'</div>'+
    '<button class="weekArrow" id="hospFreeNext" aria-label="'+esc(t('Later'))+'">›</button>'+
    (d0!==today ? '<button class="linkbtn inline" id="hospFreeToday">'+esc(t('Today'))+'</button>' : '')+'</div>';
  if(!H.rooms.length) return h+'<div class="card slim"><p class="sub" style="margin:0">'+esc(t('No rooms set up yet'))+'</p></div>';
  var cap=hospCap_(H), held=hospDaily_(H.bookings, d0, dN);
  var byNight=days.map(function(iso){ return hospNight_(H, iso); });
  var wait=byNight.map(function(N){ return N.wait.reduce(function(a, w){ return a+w.left; }, 0); });
  var cls=function(free, of){ return of<=0 ? 'f-none' : free<=0 ? 'f-none' : free>=of ? 'f-all' : 'f-some'; };
  var wd=function(iso){ return t(HOSP_WD[(new Date(iso+'T00:00:00Z').getUTCDay()+6)%7]); };
  var t1='<table class="hospFree" id="hospFree"><thead><tr><th class="hospFreeRoom">'+esc(t('Night of'))+'</th>'+days.map(function(iso){
    return '<th class="'+(iso===today?'today':'')+'"><span>'+esc(wd(iso))+'</span><b>'+Number(iso.slice(8,10))+'</b></th>'; }).join('')+'</tr></thead><tbody>';
  t1+='<tr class="hospFreeAll"><th class="hospFreeRoom">'+esc(t('All rooms'))+'<small>'+esc(gpT('{n} beds',{n:cap}))+'</small></th>'+days.map(function(iso, i){
    var free=Math.max(0, cap-held[i]);
    return '<td><button class="hospFreeCell '+cls(free, cap)+'" data-hospfreeday="'+iso+'" data-free="'+free+'" title="'+esc(gpT('{n} beds free',{n:free}))+'">'+free+'</button></td>'; }).join('')+'</tr>';
  if(wait.some(function(n){ return n>0; })) t1+='<tr class="hospFreeWait"><th class="hospFreeRoom">'+esc(t('Booked, no bed yet'))+'</th>'+wait.map(function(n){ return '<td>'+(n?'<span class="hospFreeWaitN">'+n+'</span>':'')+'</td>'; }).join('')+'</tr>';
  H.buildings.forEach(function(b){
    var rooms=H.rooms.filter(function(r){ return r.buildingId===b.id; });
    if(!rooms.length) return;
    t1+='<tr class="hospFreeBld"><th colspan="'+(HOSP_FREE_DAYS+1)+'">🏠 '+esc(b.name)+'</th></tr>';
    rooms.forEach(function(r){
      var beds=r.beds.filter(function(x){ return !x.out; });
      t1+='<tr data-hospfreeroom="'+esc(r.id)+'"><th class="hospFreeRoom"><b>'+esc(r.name)+'</b> '+hospRoomTag_(r)+'<small>'+esc(gpT('fits {n}',{n:beds.length}))+'</small></th>'+days.map(function(iso, i){
        var free=beds.filter(function(x){ return !byNight[i].byBed[x.id]; }).length;
        return '<td><button class="hospFreeCell '+cls(free, beds.length)+'" data-hospfreeday="'+iso+'" data-free="'+free+'">'+(beds.length?free:'–')+'</button></td>'; }).join('')+'</tr>';
    });
  });
  t1+='</tbody></table>';
  h+='<div class="card slim hospFreeHow" id="hospFreeHow"><b>'+esc(t('How to read this'))+'</b>'+
    '<p>'+esc(t('Each row is a room, each column a night. The number in a box is how many beds in that room are still free that night.'))+'</p>'+
    '<p><span class="hospFreeCell f-all hospKeyBox">4</span> '+esc(t('Green — the whole room is free'))+'<br>'+
    '<span class="hospFreeCell f-some hospKeyBox">2</span> '+esc(t('Yellow — some beds are taken; the number is what is still free'))+'<br>'+
    '<span class="hospFreeCell f-none hospKeyBox">0</span> '+esc(t('Grey — full'))+'</p>'+
    '<p>'+esc(t('Tap any box to open that night: every room, and who sleeps in which bed.'))+'</p></div>';
  h+='<div class="card hospCalCard"><div class="hospCalScroll">'+t1+'</div></div>';
  return h;
}
function bindHospCal_(send){
  var shiftCal=function(n){ S.hospCalFrom=hospAdd_(S.hospCalFrom||hospMonday_(todayStr()), n); render(); };
  var cp=document.getElementById('hospCalPrev'); if(cp) cp.onclick=function(){ gpTap(); shiftCal(-7); };
  var cn=document.getElementById('hospCalNext'); if(cn) cn.onclick=function(){ gpTap(); shiftCal(7); };
  var ct=document.getElementById('hospCalToday'); if(ct) ct.onclick=function(){ gpTap(); S.hospCalFrom=null; render(); };
  document.querySelectorAll('[data-hospcalmode]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hospCalMode=b.getAttribute('data-hospcalmode'); S.hospMove=null; render(); }; });
  var day=function(n){ S.hospBoardDay=hospAdd_(S.hospBoardDay||todayStr(), n); S.hospMove=null; render(); };
  var bp=document.getElementById('hospBoardPrev'); if(bp) bp.onclick=function(){ gpTap(); day(-1); };
  var bn=document.getElementById('hospBoardNext'); if(bn) bn.onclick=function(){ gpTap(); day(1); };
  var bt=document.getElementById('hospBoardToday'); if(bt) bt.onclick=function(){ gpTap(); S.hospBoardDay=null; S.hospMove=null; render(); };
  var fp=document.getElementById('hospFreePrev'); if(fp) fp.onclick=function(){ gpTap(); S.hospFreeFrom=hospAdd_(S.hospFreeFrom||todayStr(), -7); render(); };
  var fn=document.getElementById('hospFreeNext'); if(fn) fn.onclick=function(){ gpTap(); S.hospFreeFrom=hospAdd_(S.hospFreeFrom||todayStr(), 7); render(); };
  var ft=document.getElementById('hospFreeToday'); if(ft) ft.onclick=function(){ gpTap(); S.hospFreeFrom=null; render(); };
  document.querySelectorAll('[data-hospfreeday]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hospBoardDay=b.getAttribute('data-hospfreeday'); S.hospCalMode='board'; S.hospMove=null; render(); }; });
  var of=document.getElementById('hospBoardOnlyFree'); if(of) of.onchange=function(){ S.hospBoardFree=of.checked; render(); };
  var bd=document.getElementById('hospBoardDay'); if(bd) bd.onchange=function(){ if(/^\d{4}-\d{2}-\d{2}$/.test(bd.value)){ S.hospBoardDay=bd.value; S.hospMove=null; render(); } };
  var mc=document.getElementById('hospMoveCancel'); if(mc) mc.onclick=function(){ S.hospMove=null; S.hospBoardHi=''; render(); };
  var bookingOf=function(id){ return (S.hosp.bookings||[]).filter(function(k){ return k.id===id; })[0]; };
  var leftOf=function(id){ var k=bookingOf(id); return k ? Math.max(0, (Number(k.count)||0)-(k.bedIds||[]).length) : 0; };
  var bedName=function(id){ var x=hospBedIndex_(S.hosp)[id]; return x ? x.room.name+' '+x.bed.label : ''; };
  var boardNight=function(){ return hospNight_(S.hosp, S.hospBoardDay||todayStr()); };
  /* one move on the board: never a man into a women's room (or the other way round), a group being placed stays picked
     until everyone has a bed, and the way back is kept for Undo */
  var move=function(id, from, to){
    var k=bookingOf(id), why=to && k ? hospSexGuard_(S.hosp, boardNight(), k, from, to) : '';
    if(why){ showMsg(why, 6500); return; }
    var nm=k ? k.name : '', toName=to ? bedName(to) : '', fromName=from ? bedName(from) : '';
    send('hospMoveBed', [id, from, to], function(){
      var left=leftOf(id);
      S.hospBedAsk=null;
      S.hospMove = (!from && left>0) ? { id:id, bed:'' } : null;
      if(!S.hospMove) S.hospBoardHi='';
      S.hospBoardDone={ text: !to ? gpT('{name} taken off {bed}',{name:nm, bed:fromName}) : !from ? gpT('{name} · 1 person put in {bed}',{name:nm, bed:toName}) : gpT('Moved to {bed}',{bed:toName}),
        undo:[{ bookingId:id, from:to, to:from }] };
      showMsg(!to ? t('Taken off the bed') : (!from && !left) ? gpT('Everyone in {name} has a bed ✓',{name:nm}) : t('Moved'));
    });
  };
  var mo=document.getElementById('hospMoveOff'); if(mo) mo.onclick=function(){ var m=S.hospMove; if(m) move(m.id, m.bed, ''); };
  var un=document.getElementById('hospBoardUndo'); if(un) un.onclick=function(){
    var D=S.hospBoardDone; if(!D || !D.undo) return;
    send('hospMoveMany', [D.undo], function(){ S.hospBoardDone={ text:t('Moved back'), undo:null }; S.hospMove=null; S.hospBoardHi=''; }, un);
  };
  document.querySelectorAll('[data-hboard]').forEach(function(b){
    b.onclick=function(){
      var bed=b.getAttribute('data-hboard'), m=S.hospMove, held=b.getAttribute('data-hmove');
      if(m && !(held===m.id && bed===m.bed)){
        if(b.classList.contains('later')){ showMsg(t('Someone else has that bed later in their stay — pick another one.'), 5000); return; }
        if(!m.bed && held){ showMsg(t('That bed is taken — tap a free one.')); return; }
        move(m.id, m.bed, bed); return;
      }
      if(held){ gpTap(); S.hospMove = m ? null : { id:held, bed:bed }; S.hospBedAsk=null; render(); return; }
      gpTap(); S.hospBedAsk = S.hospBedAsk===bed ? null : bed; render();   // a free bed, nobody picked: who sleeps here?
    };
  });
  /* the strip on top: a group with people to place starts placing them; any group lights up its beds */
  document.querySelectorAll('[data-hospbhi]').forEach(function(b){
    b.onclick=function(){
      var id=b.getAttribute('data-hospbhi'); gpTap(); S.hospBedAsk=null;
      if(b.classList.contains('wait')){
        var was=S.hospMove && S.hospMove.id===id && !S.hospMove.bed;
        S.hospMove = was ? null : { id:id, bed:'' }; S.hospBoardHi = was ? '' : id;
      } else { S.hospMove=null; S.hospBoardHi = S.hospBoardHi===id ? '' : id; }
      render();
    };
  });
  document.querySelectorAll('[data-hospbsex]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hospBoardSex=b.getAttribute('data-hospbsex'); render(); }; });
  /* "Put n here": the room's free beds, as many as are still waiting (and of that room's kind), in one write */
  document.querySelectorAll('[data-hospputroom]').forEach(function(b){
    b.onclick=function(){
      var m=S.hospMove, H=S.hosp; if(!m || m.bed) return;
      var k=bookingOf(m.id), r=H.rooms.filter(function(x){ return x.id===b.getAttribute('data-hospputroom'); })[0]; if(!k || !r) return;
      var N=boardNight(), n=Number(b.getAttribute('data-n'))||0;
      var moves=hmvFree_(H, k, r).filter(function(x){ return !N.byBed[x.id]; }).slice(0, n).map(function(x){ return { bookingId:k.id, from:'', to:x.id }; });
      if(!moves.length) return;
      send('hospMoveMany', [moves], function(){
        var left=leftOf(k.id);
        S.hospMove = left>0 ? { id:k.id, bed:'' } : null; if(!S.hospMove) S.hospBoardHi='';
        S.hospBoardDone={ text:gpT(moves.length===1?'{name} · {n} person put in {room}':'{name} · {n} people put in {room}',{name:k.name, n:moves.length, room:r.name}),
          undo:moves.slice().reverse().map(function(x){ return { bookingId:x.bookingId, from:x.to, to:'' }; }) };
        showMsg(left ? gpT('{n} still need a bed',{n:left}) : gpT('Everyone in {name} has a bed ✓',{name:k.name}));
      }, b);
    };
  });
  document.querySelectorAll('[data-hospaskput]').forEach(function(b){ b.onclick=function(){ var bed=S.hospBedAsk; if(bed) move(b.getAttribute('data-hospaskput'), '', bed); }; });
  var ac=document.getElementById('hospAskCancel'); if(ac) ac.onclick=function(){ S.hospBedAsk=null; render(); };
  var an=document.getElementById('hospAskNew'); if(an) an.onclick=function(){
    var f=hospBlank_(); f.from=S.hospBoardDay||todayStr(); f.bedIds=[S.hospBedAsk]; f.count=1;
    gpTap(); S.hospBedAsk=null; S.hospForm=f; S.hospBedPick=null; S.hospBedsOpen=null; S.hospNamesOpen=null; S.hospNotesOpen=null; S.hospFullOpen=false; render();
    var fc=document.getElementById('hospFormCard'); if(fc) fc.scrollIntoView({ block:'start' });
  };
  /* ♂ | ♀ on a room: a dorm becomes a men's or a women's room; a staff or guest room keeps its kind and says which */
  document.querySelectorAll('[data-hosproomsex]').forEach(function(b){
    b.onclick=function(){
      var v=b.getAttribute('data-hosproomsex').split('|'), sx=v[1], want=sx==='m' ? 'male' : 'female';
      var r=S.hosp.rooms.filter(function(x){ return x.id===v[0]; })[0]; if(!r || hospRS_(r)===want) return;
      var N=hospNight_(S.hosp, todayStr()), inRoom=r.beds.filter(function(x){ return N.byBed[x.id]; }).length;
      var askW=gpT(inRoom===1?'{n} person sleeps in {room} tonight. Make it a women’s room?':'{n} people sleep in {room} tonight. Make it a women’s room?',{n:inRoom, room:r.name});
      var askM=gpT(inRoom===1?'{n} person sleeps in {room} tonight. Make it a men’s room?':'{n} people sleep in {room} tonight. Make it a men’s room?',{n:inRoom, room:r.name});
      if(inRoom && !gpAsk_(want==='female' ? askW : askM)) return;
      var r2=JSON.parse(JSON.stringify(r));
      if(['mixed','male','female'].indexOf(r2.style)>-1) r2.style=want;
      r2.sex=sx;
      send('hospSave', ['room', r2], function(){ showMsg(sx==='f' ? gpT('{room} is a women’s room now',{room:r.name}) : gpT('{room} is a men’s room now',{room:r.name})); }, b);
    };
  });
  /* who is in this bed: a name from their list, or typed */
  var saveBedName=function(name){
    var m=S.hospMove, k=m && m.bed && bookingOf(m.id); if(!k) return;
    name=String(name||'').trim().slice(0,80);
    var k2=JSON.parse(JSON.stringify(k)); k2.bedNames=k2.bedNames||{};
    Object.keys(k2.bedNames).forEach(function(id){ if(name && k2.bedNames[id]===name && id!==m.bed) delete k2.bedNames[id]; });
    if(name) k2.bedNames[m.bed]=name; else delete k2.bedNames[m.bed];
    send('hospSave', ['booking', k2], function(){ S.hospMove=null; S.hospBoardHi=''; showMsg(name ? name+' · '+bedName(m.bed) : t('Saved')); });
  };
  var bns=document.getElementById('hospBedNameSave'), bni=document.getElementById('hospBedNameIn');
  if(bns && bni){ bns.onclick=function(){ saveBedName(bni.value); }; bni.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); saveBedName(bni.value); } }; }
  document.querySelectorAll('[data-hospbname]').forEach(function(b){ b.onclick=function(){ saveBedName(b.getAttribute('data-hospbname')); }; });
  // the same moves, dragged (a mouse; a phone uses the taps above)
  document.querySelectorAll('[data-hmove][draggable]').forEach(function(el){
    el.ondragstart=function(e){ try { e.dataTransfer.setData('text/plain', el.getAttribute('data-hmove')+'|'+el.getAttribute('data-hmovebed')); e.dataTransfer.effectAllowed='move'; } catch(x){} };
  });
  document.querySelectorAll('[data-hboard]').forEach(function(b){
    if(b.disabled) return;
    b.ondragover=function(e){ e.preventDefault(); b.classList.add('drop'); };
    b.ondragleave=function(){ b.classList.remove('drop'); };
    b.ondrop=function(e){
      e.preventDefault(); b.classList.remove('drop');
      var v=''; try { v=e.dataTransfer.getData('text/plain'); } catch(x){}
      var i=v.indexOf('|'); if(i<0) return;
      var id=v.slice(0,i), from=v.slice(i+1), to=b.getAttribute('data-hboard');
      if(to===from) return;
      move(id, from, to);
    };
  });
}

/* ---- Stays · Beds · Set up (Dec 2026, Andrew: "make using it easier and have it flow better with all of the integrations") ----
   Six tabs became three. Stays is everyone, in the order they go through: waiting for beds → arriving → here now → coming
   later → left; Beds is the free beds grid, the bed board and the calendar, with how full we are; Set up is the rooms and
   the staff beds. The old tab names still open the right place (other pages and the bell set them). */
var HOSP_TAB_OF={ dash:'stays', req:'stays', book:'stays', stays:'stays', cal:'beds', beds:'beds', staff:'setup', rooms:'setup', setup:'setup' };
function hospTabNow_(){
  var raw=S.hospTab||'stays', tab=HOSP_TAB_OF[raw]||'stays';
  if(raw!==tab){ if(raw==='staff' || raw==='rooms') S.hospSetup=raw; if(raw==='req') S.hospSec='need'; S.hospTab=tab; }
  return tab;
}
function hospReqForm_(q){
  if(q.schoolId) return Object.assign(hospBlank_(), { category:'student', name:q.name, from:q.from, to:q.to, males:q.males||'', females:q.females||'',
    count:q.size||'', schoolId:q.schoolId, people:(q.people||[]).map(function(p){ return { name:p.name, sex:p.sex||'' }; }) });
  if(q.stayId) return Object.assign(hospBlank_(), { category:q.category==='speaker'?'speaker':'guest', name:q.name, from:q.from, to:q.to, males:q.males||'', females:q.females||'',
    count:hospReqNeed_(q)||'', family:!!q.family, notes:[q.org, q.phone, q.email, q.notes].filter(Boolean).join(' · '), stayId:q.stayId });
  return Object.assign(hospBlank_(), { category:'team', name:q.name, from:q.from, to:q.to, males:q.males==null?'':q.males, females:q.females==null?'':q.females,
    count:hospReqNeed_(q)||'', tripId:q.tripId });
}
/* where each stay is today: arriving (not marked yet, due in the next 7 days or up to 2 days late), here now (to the
   morning they leave), coming later, living here (no leaving date), left (the last 14 days) */
function hospStayGroups_(H, cat){
  var today=todayStr(), wk=hospAdd_(today,7), back2=hospAdd_(today,-2), back14=hospAdd_(today,-14);
  var g={ arriving:[], here:[], later:[], living:[], left:[] };
  H.bookings.forEach(function(k){
    if(cat!=='all' && k.category!==cat) return;
    if(k.permanent){ if(k.from<=today) g.living.push(k); else (k.from<wk ? g.arriving : g.later).push(k); return; }
    if(k.went || k.to<today){ if((k.went||k.to)>=back14) g.left.push(k); return; }
    if(!k.came && k.from>=back2 && k.from<wk) g.arriving.push(k);
    else if(k.from<=today) g.here.push(k);
    else g.later.push(k);
  });
  var by=function(f){ return function(a,b){ return a[f]<b[f]?-1:a[f]>b[f]?1:0; }; };
  g.arriving.sort(by('from')); g.later.sort(by('from')); g.living.sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
  g.here.sort(function(a,b){ var la=a.to===today, lb=b.to===today; if(la!==lb) return la?-1:1; return a.to<b.to?-1:a.to>b.to?1:0; });
  g.left.sort(function(a,b){ var x=a.went||a.to, y=b.went||b.to; return x<y?1:x>y?-1:0; });
  return g;
}
function hospStayCardHtml_(H, k, idx, sec){
  var today=todayStr(), c=hospCat_(k.category), id=esc(k.id);
  var names=(k.bedIds||[]).map(function(b){ var x=idx[b]; return x ? x.room.name+' '+x.bed.label+(k.bedNames && k.bedNames[b] ? ' · '+k.bedNames[b] : '') : ''; }).filter(Boolean);
  var chip='';
  if(sec==='arriving'){
    var days=hospNights_(today, k.from);
    chip = k.from<today ? '<span class="teamStat hospLate" data-hosplate>⏰ '+esc(gpT('Due {date} — here yet?',{date:hospDate_(k.from)}))+'</span>'
      : days===0 ? '<span class="teamStat hospSoon">🛬 '+esc(t('Arriving today'))+'</span>'
      : '<span class="teamStat">🛬 '+esc(days===1 ? t('Tomorrow') : gpT('In {n} days',{n:days}))+'</span>';
  } else if(sec==='here'){
    chip = k.to===today ? '<span class="teamStat hospSoon" data-hospleaving>🛫 '+esc(t('Leaving today'))+'</span>'
      : k.came ? '<span class="teamStat hospFit ok">✓ '+esc(gpT('Arrived {date}',{date:hospDate_(k.came)}))+'</span>' : '';
  } else if(sec==='left') chip = '<span class="teamStat">'+esc(k.went ? gpT('Left {date}',{date:hospDate_(k.went)}) : gpT('Stay ended {date}',{date:hospDate_(k.to)}))+'</span>';
  var gq=k.tripId && hospGoneReqs_(H).filter(function(q){ return q.bookingId===k.id; })[0];
  var rq=(H.requests||[]).filter(function(r){ return (k.stayId && r.stayId===k.stayId) || (k.tripId && r.tripId===k.tripId) || (k.schoolId && r.schoolId===k.schoolId); })[0];
  var h='<div class="card slim hospStayCard hospCat '+c[0]+'" data-hospstay="'+id+'" data-hospsec="'+sec+'"'+(rq?' data-hospfrom="'+esc(hospReqKey_(rq))+'"':'')+'>';
  h+='<button class="hospStayMain" data-hospedit="'+id+'"><div class="rowName"><b>'+esc(k.name)+'</b> <span class="teamStat">'+c[2]+' '+esc(t(c[1]))+'</span>'+
    (gq?' <span class="teamStat hospFit no" data-cancelled>✕ '+esc(gq.cancelled==='deleted' ? t('Deleted') : t('Cancelled'))+'</span>':'')+(chip?' '+chip:'')+'</div>';
  h+='<div class="rowSub">📅 '+esc(hospRange_(k))+' · 👥 '+esc(hospPeople_(k))+((k.people||[]).length ? ' · '+esc(gpT('{n} named',{n:k.people.length})) : '')+'</div>';
  h+='<div class="rowSub">🛏 '+(names.length ? esc(names.slice(0,6).join(', '))+(names.length>6?' · '+esc(gpT('+{n} more',{n:names.length-6})):'') : '')+
    (names.length<k.count ? (names.length?' · ':'')+'<span class="hospToPick">'+esc(k.count-names.length===1 ? hs_('bed1') : gpT('{n} beds to pick',{n:k.count-names.length}))+'</span>' : '')+'</div></button>';
  var q=(H.requests||[]).filter(function(r){ return (k.stayId && r.stayId===k.stayId) || (k.tripId && r.tripId===k.tripId) || (k.schoolId && r.schoolId===k.schoolId); })[0];
  if(q && q.stayId) h+=hospStayMailHtml_(H, q);
  if(q && hospSchoolShort_(q)) h+='<div class="rowSub hospChangeWarn" data-schoolshort>⚠️ '+esc(gpT('{n} more students than beds booked ({b} booked)',{n:hospSchoolShort_(q), b:q.booked}))+'</div>';
  var act=[], chk=function(op, label, ghost){ act.push('<button class="btn small'+(ghost?' ghost':'')+'" data-hospcheck="'+op+'|'+id+'">'+label+'</button>'); };
  if(!k.permanent && sec!=='left' && H.rooms.length && (k.bedIds||[]).length<(Number(k.count)||0)) act.push('<button class="btn small" data-hosppick="'+id+'">✨ '+esc(t('Pick for me'))+'</button>');
  if(sec==='arriving'){
    if(k.from<=hospAdd_(today,1)) chk('in', '✓ '+esc(k.from>today ? t('Here early') : t('Arrived')));
    if(k.from<=today) chk('late', esc(t('Not here yet')), true);
  } else if(sec==='here'){
    if(k.from<today) chk('out', '✓ '+esc(t('Left')), k.to!==today);
    if(k.came) act.push('<button class="linkbtn" data-hospcheck="undo|'+id+'">'+esc(t('Undo arrived'))+'</button>');
  } else if(sec==='living'){
    if(k.from<today) chk('out', esc(t('Moved out')), true);
  } else if(sec==='left' && k.went) act.push('<button class="linkbtn" data-hospcheck="undo|'+id+'">'+esc(t('Undo left'))+'</button>');
  if((k.bedIds||[]).length && (sec==='here' || sec==='arriving' || sec==='coming' || sec==='living')) act.push('<button class="btn ghost small" data-hospmoverooms="'+id+'">🔀 '+esc(t('Move rooms'))+'</button>');
  if(q && hospSchoolShort_(q)) act.push('<button class="btn small" data-hospschoolup="'+esc(q.schoolId)+'">🛏 '+esc(t('Add beds for the new students'))+'</button>');
  if(q && q.candidateId && canPortalClient_()) act.push('<a class="btn ghost small" href="portal.html?open='+encodeURIComponent(q.candidateId)+'" target="_blank" rel="noopener">🛂 '+esc(t('Open application'))+'</a>');
  if(act.length) h+='<div class="hospActions">'+act.join('')+'</div>';
  return h+'</div>';
}
/* Rooms someone left in the last two days, not marked ready since — with who comes next into them */
function hospTurnRooms_(H){
  var today=todayStr(), from=hospAdd_(today,-2), idx=hospBedIndex_(H), rooms={}, ready=H.ready||{};
  H.bookings.forEach(function(k){
    var end = k.went || (!k.permanent ? k.to : '');
    if(!end || end<from || end>today) return;
    (k.bedIds||[]).forEach(function(b){ var x=idx[b]; if(!x) return;
      var o=rooms[x.room.id]||(rooms[x.room.id]={ room:x.room, end:'', who:[], next:null });
      if(end>o.end) o.end=end; if(o.who.indexOf(k.name)===-1) o.who.push(k.name); });
  });
  var list=Object.keys(rooms).map(function(id){ return rooms[id]; }).filter(function(o){ return !(ready[o.room.id] && ready[o.room.id]>=o.end); });
  list.forEach(function(o){
    var beds={}; o.room.beds.forEach(function(b){ beds[b.id]=1; });
    H.bookings.forEach(function(k){ if(k.from>=today && (k.bedIds||[]).some(function(b){ return beds[b]; }) && (!o.next || k.from<o.next.from)) o.next=k; });
  });
  return list.sort(function(a,b){ var x=a.next?a.next.from:'9999', y=b.next?b.next.from:'9999'; return x<y?-1:x>y?1:0; });
}
function hospTurnHtml_(H){
  var list=hospTurnRooms_(H); if(!list.length) return '';
  var bld={}; H.buildings.forEach(function(b){ bld[b.id]=b.name; });
  return '<div class="card slim hospTurn" id="hospTurn"><b>🧹 '+esc(t('Rooms to get ready'))+' <small>· '+list.length+'</small></b>'+list.map(function(o){
    return '<div class="hospTurnRow" data-hospturn="'+esc(o.room.id)+'"><div><b>'+esc(o.room.name)+'</b> <small>'+esc(bld[o.room.buildingId]||'')+'</small>'+
      '<div class="rowSub">'+esc(gpT('After {names} · {date}',{names:o.who.slice(0,2).join(', ')+(o.who.length>2?' +'+(o.who.length-2):''), date:hospDate_(o.end)}))+
      (o.next ? ' · <b>'+esc(gpT('Next: {name} {date}',{name:o.next.name, date:hospDate_(o.next.from)}))+'</b>' : '')+'</div></div>'+
      '<button class="btn small ghost" data-hospcheck="ready|'+esc(o.room.id)+'">✓ '+esc(t('Ready'))+'</button></div>';
  }).join('')+'</div>';
}
function hospStaysHtml_(H){
  var today=todayStr(), cat=S.hospCat||'all', idx=hospBedIndex_(H), cap=hospCap_(H), h='';
  if((H.changes||[]).length) h+=hospChangesHtml_(H.changes, true);
  if(!H.rooms.length) h+='<div class="card slim"><p class="sub" style="margin:0 0 8px">🛏 '+esc(t('Start by adding your buildings, rooms and beds — then bookings and team requests can be checked against them.'))+'</p>'+
    '<button class="btn small" data-hosptab="setup" style="margin-top:0">'+esc(t('Set up rooms'))+'</button></div>';
  /* saved or booked just now: where it went */
  if(S.hospSaved) h+='<div class="hospSavedLine" id="hospSavedLine" role="status">'+(S.hospSaved.sec==='need'?'🛏 ':'✓ ')+esc(S.hospSaved.text)+(S.hospSaved.sec!==hospSecNow_(H) ? ' <button class="linkbtn" data-hosps="'+S.hospSaved.sec+'">'+esc(hs_('see'))+' ›</button>' : '')+'</div>';
  h+='<div class="hospNewRow"><button class="btn" id="hospNewBtn" style="margin-top:0">＋ '+esc(t('New booking'))+'</button>'+
    '<button class="btn ghost" id="hospMoveGo" style="margin-top:0">🔀 '+esc(t('Move people'))+'</button>'+
    '<button class="btn ghost" id="hospLinkBtn" style="margin-top:0" aria-expanded="'+(S.hospLinkOpen?'true':'false')+'" aria-controls="hospStayLink">🔗 '+esc(t('Guest booking link'))+'</button></div>';
  h+='<div class="card slim" id="hospStayLink"'+(S.hospLinkOpen?'':' hidden')+'><b>🔗 '+esc(t('Link for guests and speakers'))+'</b><p class="sub" style="margin:4px 0 8px">'+esc(t('Send it to a guest or speaker coming for a short stay: they fill in their name, dates and how many are coming, and it shows here as a request.'))+'</p>'+
    '<input type="text" id="hospStayUrl" readonly value="'+esc(hospStayLink_(H))+'" onclick="this.select()"><div class="hospActions" style="margin-top:8px"><button class="btn small" id="hospStayCopy">'+esc(t('Copy link'))+'</button>'+
    (navigator.share ? '<button class="btn ghost small" id="hospStayShare">📤 '+esc(t('Share'))+'</button>' : '')+'</div></div>';
  // four tabs: who still needs a bed, who is coming, who is here, who has left — each person in one place
  var L=hospLists_(H, cat), now=hospSecNow_(H), tonight=hospDaily_(H.bookings, today, hospAdd_(today,1))[0];
  h+=hospFindHtml_();
  h+='<div class="hospSTabs" id="hospSTabs" role="tablist">'+[['need','⏳'],['coming','📅'],['here','🏠'],['left','👋']].map(function(x){
    var n=L.n[x[0]]; return '<button role="tab" class="hospSTab'+(now===x[0]?' on':'')+(x[0]==='need'&&n?' due':'')+'" data-hosps="'+x[0]+'" aria-selected="'+(now===x[0])+'"><span>'+x[1]+(x[0]!=='left' ? ' <b>'+n+'</b>' : '')+'</span>'+esc(hs_(x[0]))+'</button>'; }).join('')+'</div>';
  h+='<div class="hospSBar"><label>'+esc(hs_('show'))+' <select id="hospCatSel">'+[['all','','']].concat(HOSP_CATS).map(function(c){ return '<option value="'+c[0]+'"'+(cat===c[0]?' selected':'')+'>'+(c[2]?c[2]+' ':'')+esc(c[0]==='all' ? hs_('everyone') : t(c[1]))+'</option>'; }).join('')+'</select></label>'+
    (cap ? '<span class="hospTonight"><b data-hosptile="tonight"><i class="mmTileNum">'+tonight+'</i></b> '+esc(hs_('tonight'))+' · <b data-hosptile="free"><i class="mmTileNum">'+Math.max(0,cap-tonight)+'</i></b> '+esc(hs_('free'))+'</span>' : '')+'</div>';
  var grid=function(l){ return '<div class="hospGrid">'+l.join('')+'</div>'; }, card=function(x){ return hospStayCardHtml_(H, x.k, idx, x.s); };
  var none=function(k){ return '<div class="card slim" data-hospnone="'+k+'"><p class="sub" style="margin:0">'+(k==='needNone'?'✅ ':'')+esc(hs_(k))+'</p></div>'; }, sub=function(k){ return '<p class="hint" style="margin:0 0 8px">'+esc(hs_(k))+'</p>'; };
  var fold=function(id, title, l, hint){ if(!l.length) return ''; var op=S.hospFold && S.hospFold[id]; return '<details class="hospStaysSec" id="'+id+'" data-hospsfold="'+id+'"'+(op?' open':'')+'><summary><h3>'+esc(title)+' <small>· '+l.length+'</small></h3></summary>'+(hint?'<p class="hint" style="margin:0 0 8px">'+esc(hint)+'</p>':'')+grid(l)+'</details>'; };
  h+='<div id="hospStaysList" data-hospsnow="'+now+'">';
  if(now==='need'){
    if(L.gone.length) h+='<div class="hospStaysSec" id="hospGone"><h3>✕ '+esc(t('Cancelled — beds still booked'))+' <small>· '+L.gone.length+'</small></h3>'+grid(L.gone.map(function(q){ return hospReqCardHtml_(H, q); }))+'</div>';
    if(L.need.length) h+='<div class="hospStaysSec" id="hospWaiting">'+sub('needSub')+grid(L.need.map(function(x){ return x.q ? hospReqCardHtml_(H, x.q) : card(x); }))+'</div>';
    if(!L.gone.length && !L.need.length) h+=none('needNone');
  } else if(now==='coming'){
    var alsoN=L.need.filter(function(x){ return x.q || x.s!=='here'; }).length;
    if(L.coming.length) h+=sub('comingSub');
    if(alsoN) h+='<button class="hospAttnRow" id="hospAlsoNeed" data-hosps="need">⏳ '+esc(hs_('alsoNeed',{n:alsoN}))+' ›</button>';
    var tom=hospAdd_(today,1), wk=hospAdd_(today,7);
    [['now',function(d){ return d<=tom; }],['week',function(d){ return d>tom && d<wk; }],['after',function(d){ return d>=wk; }]].forEach(function(w){
      var l=L.coming.filter(function(x){ return w[1](x.k.from); }); if(l.length) h+='<div class="hospStaysSec" data-hospwhen="'+w[0]+'"><h3>'+esc(hs_(w[0]))+' <small>· '+l.length+'</small></h3>'+grid(l.map(card))+'</div>'; });
    if(!L.coming.length) h+=none('comingNone');
    h+=hospBdayHtml_(H);
  } else if(now==='here'){
    var turn=hospTurnRooms_(H).length;
    if(turn) h+='<button class="hospAttnRow hospToDash" id="hospToDash">🧹 '+esc(turn===1 ? hs_('ready1') : hs_('readyN',{n:turn}))+' ›</button>';
    if(L.here.length) h+='<div class="hospStaysSec" id="hospHere">'+sub('hereSub')+grid(L.here.map(card))+'</div>'; else h+=none('hereNone');
    h+=fold('hospLiving', '🏡 '+t('Living here'), L.living.map(card), t('No leaving date: staff, students and volunteers who live here.'));
  } else {
    if(L.left.length) h+='<div class="hospStaysSec" id="hospLeft"><h3>'+esc(t('Left in the last 2 weeks'))+' <small>· '+L.left.length+'</small></h3>'+grid(L.left.map(card))+'</div>';
    h+=fold('hospOlder', t('Older stays'), L.older.map(function(k){ return hospBookingCardHtml_(H, k, idx); }));
    if(!L.left.length && !L.older.length) h+=none('leftNone');
  }
  return h+'</div>'+hospHowHtml_();
}
/* everyone in exactly one list: `need` = requests with no booking and stays with beds still to pick, by the day they come
   (someone already here without a bed is under Here now too — they need their ✓ Left); `coming` have every bed */
function hospLists_(H, cat){
  var today=todayStr(), g=hospStayGroups_(H, cat), miss=function(k){ return !k.permanent && (k.bedIds||[]).length<(Number(k.count)||0); };
  var tag=function(l, s){ return l.map(function(k){ return { k:k, s:s }; }); };
  var reqs=(H.requests||[]).filter(function(q){ return cat==='all' || (q.schoolId ? 'student' : q.stayId ? (q.category==='speaker'?'speaker':'guest') : 'team')===cat; });
  var goneIds={}; reqs.forEach(function(q){ if(q.cancelled) goneIds[q.bookingId]=1; });
  var up=tag(g.arriving,'arriving').concat(tag(g.later,'later')).filter(function(x){ return !goneIds[x.k.id]; }), here=tag(g.here,'here').filter(function(x){ return !goneIds[x.k.id]; });
  var short=function(k){ return (H.requests||[]).some(function(q){ return q.bookingId===k.id && hospSchoolShort_(q); }); };
  var wants=function(x){ return miss(x.k) || short(x.k); }, day=function(x){ return x.q ? x.q.from : x.k.from; };
  var L={ gone:reqs.filter(function(q){ return q.cancelled; }), living:tag(g.living,'living'), left:tag(g.left,'left'), here:here, coming:up.filter(function(x){ return !wants(x); }) };
  L.need=reqs.filter(function(q){ return !q.bookingId && !q.cancelled; }).map(function(q){ return { q:q }; }).concat(up.filter(wants), here.filter(wants)).sort(function(a,b){ return day(a)<day(b)?-1:day(a)>day(b)?1:0; });
  L.older=H.bookings.filter(function(k){ return !k.permanent && (cat==='all' || k.category===cat) && (k.went||k.to)<hospAdd_(today,-14); }).sort(function(a,b){ return (a.went||a.to)<(b.went||b.to)?1:-1; });
  L.n={ need:L.gone.length+L.need.length, coming:L.coming.length, here:L.here.length+L.living.length, left:L.left.length };
  return L;
}
/* the tab on show: the one tapped, else where there is something to do */
function hospSecNow_(H){
  if(S.hospSec) return S.hospSec;
  var L=hospLists_(H, 'all'); return (S.hospSec = L.n.need ? 'need' : L.coming.length ? 'coming' : 'here');
}
function hospSecOf_(H, id){
  var L=hospLists_(H, 'all'), has=function(l){ return l.some(function(x){ return x.k && x.k.id===id; }); };
  return has(L.need) ? 'need' : has(L.coming) ? 'coming' : has(L.here) || has(L.living) ? 'here' : 'left';
}
/* "Where is ___ sleeping?" (Dec 2026): anyone in a stay that is on now or in the next 60 days, or lives here — the booking's
   name, its people and the names on its beds — with their bed. Drawn as you type, without a redraw; a tap opens the stay. */
function hospFindHtml_(){
  return '<div class="hospFind"><input type="search" id="hospFind" autocomplete="off" placeholder="🔎 '+esc(t('Where is ___ sleeping?'))+'" value="'+esc(S.hospFindQ||'')+'" aria-label="'+esc(t('Where is ___ sleeping?'))+'">'+
    '<div id="hospFindOut">'+hospFindOut_(S.hospFindQ||'')+'</div></div>';
}
function hospFindOut_(q){
  var H=S.hosp; q=String(q||'').trim().toLowerCase();
  if(!H || q.length<2) return '';
  var today=todayStr(), until=hospAdd_(today,60), idx=hospBedIndex_(H), out=[];
  H.bookings.forEach(function(k){
    if(!(hospEnd_(k)>today && k.from<until)) return;
    var names={}, add=function(n, bed){ n=String(n||'').trim(); if(!n) return; var key=n.toLowerCase(); if(key.indexOf(q)===-1) return; (names[key]=names[key]||{ name:n, beds:[] }); if(bed) names[key].beds.push(bed); };
    Object.keys(k.bedNames||{}).forEach(function(b){ add(k.bedNames[b], b); });
    (k.people||[]).forEach(function(p){ add(p.name); });
    add(k.name);
    Object.keys(names).forEach(function(key){
      var x=names[key], beds=(x.beds.length ? x.beds : (key===String(k.name).toLowerCase() ? (k.bedIds||[]) : [])).map(function(b){ var y=idx[b]; return y ? y.room.name+' '+y.bed.label : ''; }).filter(Boolean);
      out.push({ k:k, name:x.name, beds:beds });
    });
  });
  if(!out.length) return '<p class="hint hospFindNone">'+esc(t('Nobody by that name in a stay now or coming.'))+'</p>';
  return out.slice(0,12).map(function(o){ var k=o.k, c=hospCat_(k.category), when=k.from>today ? gpT('from {date}',{date:hospDate_(k.from)}) : k.permanent ? t('lives here') : gpT('until {date}',{date:hospDate_(k.to)});
    return '<button class="hospFindRow" data-hospopen="'+esc(k.id)+'"><b>'+esc(o.name)+'</b> <span>'+(o.beds.length ? '🛏 '+esc(o.beds.join(', ')) : '<span class="hospToPick">'+esc(t('no bed yet'))+'</span>')+'</span>'+
      '<small>'+c[2]+' '+esc(k.name===o.name ? t(c[1]) : k.name)+' · '+esc(when)+'</small></button>'; }).join('')+(out.length>12 ? '<p class="hint">'+esc(gpT('+{n} more',{n:out.length-12}))+'</p>' : '');
}
if(!window._hospFindBound){ window._hospFindBound=true;
  document.addEventListener('input', function(e){ if(!e.target || e.target.id!=='hospFind') return; S.hospFindQ=e.target.value; var o=document.getElementById('hospFindOut'); if(o) o.innerHTML=hospFindOut_(S.hospFindQ); });
  document.addEventListener('click', function(e){
    var d=e.target && e.target.closest && e.target.closest('#hospToDash');
    if(d){ e.preventDefault(); gpTap(); S.view='ministry'; S.mmBrowseDept='Skills Training'; S.mmBrowseMinistry='Hospitality'; S.mmTab='opsdash'; S.mmTabTouched=true; render(); window.scrollTo(0,0); return; }
    var b=e.target && e.target.closest && e.target.closest('[data-hospopen]'); if(!b) return;
    var k=S.hosp && (S.hosp.bookings||[]).filter(function(x){ return x.id===b.getAttribute('data-hospopen'); })[0]; if(!k) return;
    e.preventDefault(); gpTap(); S.view='hosp'; S.hospForm=JSON.parse(JSON.stringify(k)); S.hospBedPick=null; render(); window.scrollTo(0,0);
  });
}
function hospSetupHtml_(H){
  var sub=S.hospSetup==='staff' ? 'staff' : 'rooms';
  var h='<div class="campusSeg periodSeg" id="hospSetupSeg">'+
    '<button class="campusBtn'+(sub==='rooms'?' on':'')+'" data-hospsetup="rooms">🏠 '+esc(t('Rooms'))+'</button>'+
    '<button class="campusBtn'+(sub==='staff'?' on':'')+'" data-hospsetup="staff">🛌 '+esc(t('Staff beds'))+'</button></div>';
  return h+(sub==='staff' ? hospStaffHtml_(H) : hospRoomsHtml_(H));
}
/* ✓ Arrived, Not here yet, ✓ Left, Undo, ✓ Ready (hospCheck) — one listener for every page that draws them (SR Booking and
   Hospitality's Dashboard on My Ministry) */
var HOSP_CHECK_SAID={ in:'Marked as arrived', late:'Moved to tomorrow', out:'Marked as left — their beds are free from tonight', undo:'Taken back', ready:'Room ready' };
function hospCheckGo_(op, id, btn){
  if(S.busy || !S.auth) return;
  var k=op!=='ready' && S.hosp && (S.hosp.bookings||[]).filter(function(x){ return x.id===id; })[0];
  if(op==='out' && k && k.permanent && !gpAsk_(gpT('Has {name} moved out? Their bed is free from tonight.',{name:k.name}))) return;
  S.busy=true; if(btn) btn.disabled=true; gpTap();
  run('hospCheck', [S.auth.user, S.auth.pin, op, id], function(d){
    S.busy=false;
    if(d && d.ok){ S.hosp=d; S.hospNews=(d.changes||[]).slice(0,10);
      showMsg(op==='in' && k && k.tripId ? t('Marked as arrived — their application is ticked Arrived too') : t(HOSP_CHECK_SAID[op]||'Saved')); }
    else showMsg(hospErr_(d));
    render();
  }, function(){ S.busy=false; showMsg(t('Connection problem — try again.')); render(); });
}
if(!window._hospChkBound){ window._hospChkBound=true;
  document.addEventListener('click', function(e){ var b=e.target && e.target.closest && e.target.closest('[data-hospcheck]'); if(!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation(); var p=b.getAttribute('data-hospcheck').split('|'); hospCheckGo_(p[0], p.slice(1).join('|'), b); }, true);
}
function hospHtml(){
  var inner=!!(S.hospForm || S.hospRoom || S.hmv || S.hospBld);
  var h='<button class="linkbtn" id="hospBack" style="text-align:left;text-decoration:none;padding-left:0"'+(inner?' data-hosphome="1"':'')+'>← '+esc(inner ? t('SR Hospitality') : t('My Ministry'))+'</button>';
  h+='<h2>🌺 '+esc(t('SR Hospitality'))+'</h2>';
  h+='<div id="hospPage">';
  if(!canHospClient_()) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('SR Hospitality is for the Hospitality ministry and admins.'))+'</p></div></div>';
  var H=S.hosp;
  if(!H && S.hospError) return h+'<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load SR Hospitality.'))+'</p>'+
    '<p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.hospError)+'</p><button class="btn ghost" id="hospRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div></div>';
  if(!H) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div></div>';
  if(S.hospForm){ if(S.hospFormY==null) S.hospFormY=window.pageYOffset||0; return h+hospFormHtml_(H)+'</div>'; }   // where the list was, to come back to
  S.hospFormY=null;
  if(S.hospRoom) return h+hospRoomFormHtml_(H)+'</div>';
  if(S.hmv) return h+hmvHtml_(H)+'</div>';
  var tab=hospTabNow_();
  var nReq=hospLists_(H, 'all').n.need;
  h+='<div class="hospTabs hospTabs3">'+[['stays','🛏','Stays'],['beds','🟢','Beds'],['setup','🏠','Set up']].map(function(x){
    return '<button class="hospTab'+(tab===x[0]?' on':'')+'" data-hosptab="'+x[0]+'"><span>'+x[1]+'</span>'+esc(t(x[2]))+(x[0]==='stays'&&nReq?' <b class="hospBadge">'+nReq+'</b>':'')+'</button>'; }).join('')+'</div>';
  if(tab==='beds') h+=hospCalTabHtml_(H)+(H.rooms.length ? hospFullHtml_(H) : '')+hospAwayHtml_(H);
  else if(tab==='setup') h+=hospSetupHtml_(H);
  else h+=hospStaysHtml_(H);
  return h+'</div>';
}
/* Staff who live here, bed by bed: a name box on every bed, saved together.
   A name makes the bed taken from today on (a permanent staff booking —
   hospStaffBeds in api.js); clearing it frees the bed from today. A bed
   someone else has tonight or later shows who, and can't be given. */
function hospStaffMap_(H){
  var m={}, today=todayStr();
  H.bookings.forEach(function(k){ if(k.category==='staff' && k.permanent && (k.bedIds||[]).length===1 && k.from<=hospAdd_(today, 3650)) m[k.bedIds[0]]=k.name; });
  return m;
}
function hospStaffHtml_(H){
  if(!H.rooms.length) return '<div class="card slim"><p class="sub" style="margin:0">'+esc(t('No rooms set up yet'))+'</p></div>';
  var cur=hospStaffMap_(H), d=S.hospStaffDraft || (S.hospStaffDraft=Object.assign({}, cur)), today=todayStr();
  var other={};
  H.bookings.forEach(function(k){ if(k.category==='staff' && k.permanent && (k.bedIds||[]).length===1) return; if(hospEnd_(k)>today) (k.bedIds||[]).forEach(function(id){ if(!other[id]) other[id]=k; }); });
  var dirty=Object.keys(d).concat(Object.keys(cur)).some(function(id){ return (d[id]||'')!==(cur[id]||''); });
  var people=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus; }).map(function(p){ return p.name; }).sort();
  var n=Object.keys(cur).length;
  var h='<p class="sub" style="margin:0 0 8px">'+esc(t('Type who lives in each bed. They stay there until you change it, and the bed shows as taken in every booking.'))+'</p>'+
    '<p class="hint" style="margin:0 0 10px" id="hospStaffCount">'+esc(gpT('{n} staff beds',{n:n}))+'</p>'+
    '<datalist id="hospStaffList">'+people.map(function(p){ return '<option value="'+esc(p)+'">'; }).join('')+'</datalist>';
  H.buildings.forEach(function(b){
    var rooms=H.rooms.filter(function(r){ return r.buildingId===b.id; });
    if(!rooms.length) return;
    h+='<div class="hospPickBld">'+esc(b.name)+'</div><div class="hospGrid">';
    rooms.forEach(function(r){
      h+='<div class="card slim hospStaffRoom"><div class="rowSub"><b>'+esc(r.name)+'</b> '+hospRoomTag_(r)+'</div>';
      r.beds.forEach(function(x){
        var o=other[x.id];
        h+='<label class="hospWhoRow hospStaffRow"><span>'+esc(x.label)+'</span>'+
          (x.out ? '<em class="hint">'+esc(t('Out of use'))+'</em>'
          : o && !d[x.id] ? '<em class="hint hospStaffTaken" data-staffheld="'+esc(x.id)+'">'+esc(gpT('{name} until {date}',{name:hospBedWho_(o, x.id), date:o.permanent?'—':hospDate_(o.to)}))+'</em>'
          : '<input type="text" list="hospStaffList" maxlength="120" data-hstaff="'+esc(x.id)+'" value="'+esc(d[x.id]||'')+'" placeholder="'+esc(t('Nobody'))+'">')+'</label>';
      });
      h+='</div>';
    });
    h+='</div>';
  });
  h+='<div class="schedActions hospStaffBar"><button class="btn" id="hospStaffSave"'+(dirty?'':' disabled')+'>'+esc(dirty ? t('Save staff beds') : t('Saved'))+'</button>'+
    (dirty ? '<button class="linkbtn" id="hospStaffUndo">'+esc(t('Undo changes'))+'</button>' : '')+'</div>';
  return h;
}
function hospBlank_(){ return { id:'', category:'guest', name:'', from:'', to:'', males:'', females:'', count:'', family:false, permanent:false, bedIds:[], bedNames:{}, people:[], notes:'', tripId:'', stayId:'' }; }
function hospErr_(d){
  var e=d && d.err;
  if(e==='bed_taken') return gpT('That bed is already taken by {name} on those nights.',{name:d.with||''});
  if(e==='bed_out') return t('One of those beds is out of use.');
  if(e==='not_set_up') return t('Emails aren’t set up for the app yet.');
  if(e==='no_email') return t('They didn’t give an email.');
  if(e==='not_booked') return t('Book their beds first.');
  if(e==='bad_key' || e==='refused' || e==='network') return t('The email could not be sent — try again.');
  if(e==='already_booked') return t('This team already has a booking.');
  if(e==='not_empty') return t('Move or delete its rooms first.');
  if(e==='in_use') return t('Someone is still booked into this room.');
  if(e==='not_authorized') return t('SR Hospitality is for the Hospitality ministry and admins.');
  if(e==='bad_record') return t('Check the name and dates.');
  if(e==='empty') return t('No rooms found in that file.');
  if(e==='all_placed') return t('Everyone in this booking already has a bed.');
  if(e==='not_in_bed' || e==='not_found') return t('That booking changed — try again.');
  if(e==='same_bed') return t('They are already in that bed.');
  if(e==='already') return t('That’s already marked.');
  if(e==='over') return t('That stay has already ended — open the booking to change its dates.');
  if(e==='too_early') return t('That stay starts more than a week from now — open the booking to change its dates.');
  if(e==='not_yet') return t('Their first night hasn’t come yet.');
  if(e==='nothing') return t('Nothing to take back.');
  return t('Could not save');
}
/* Cancel or ← on a booking: closed, nothing saved, back exactly where the list was */
function hospFormShut_(){
  var y=S.hospFormY||0; S.hospForm=null; S.hospBedPick=null; S.hospBedsOpen=null; S.hospNamesOpen=null; S.hospNotesOpen=null; S.hospFullOpen=false; S.hospSaved=null;
  render(); window.scrollTo(0, y); showMsg(hs_('nothing'));
}
function bindHosp(){
  bindHospBdays_();
  var pg=document.getElementById('hospPage');
  var bk=document.getElementById('hospBack');
  if(bk) bk.onclick=function(){
    if(bk.getAttribute('data-hosphome')){ if(S.hospForm){ hospFormShut_(); return; } S.hospRoom=null; S.hospBld=null; S.hmv=null; S.hospBedPick=null; render(); window.scrollTo(0,0); return; }
    S.view='ministry'; S.hospForm=null; S.hospRoom=null; S.hospBld=null; S.hmv=null; render(); };
  var fz=function(id, key){ var d=document.getElementById(id); if(d) d.ontoggle=function(){ S[key]=d.open; }; };
  fz('hospNamesFold', 'hospNamesOpen'); fz('hospNotesFold', 'hospNotesOpen');
  var bc=document.getElementById('hospBedsChange'); if(bc) bc.onclick=function(){ gpTap(); S.hospBedsOpen=true; render(); };
  var bdn=document.getElementById('hospBedsDone'); if(bdn) bdn.onclick=function(){ gpTap(); S.hospBedsOpen=false; S.hospBedPick=null; render(); };
  var ft=document.getElementById('hospFullToggle'); if(ft) ft.onclick=function(){ gpTap(); S.hospFullOpen=!S.hospFullOpen; render(); };
  if(!pg) return;
  if(canHospClient_() && !S.hosp && !S.hospLoading && !S.hospError){
    S.hospLoading=true;
    run('getHospitality',[S.auth.user,S.auth.pin],function(d){
      S.hospLoading=false;
      if(d && d.ok){ S.hosp=d; S.hospNews=(d.changes||[]).slice(0,10); } else S.hospError = hospErr_(d);
      render();
    }, function(e){ S.hospLoading=false; S.hospError=(e && e.message) || t('Connection problem — try again.'); render(); });
  }
  var rt=document.getElementById('hospRetry'); if(rt) rt.onclick=function(){ S.hospError=''; render(); };
  if(S.hmv){ bindHmv_(); return; }
  var put=function(d){ S.hosp=d; if(d && d.changes) S.hospNews=d.changes.slice(0,10); };
  var send=function(fn, args, done, btn){
    if(S.busy) return;
    S.busy=true; if(btn){ btn.disabled=true; }
    run(fn, [S.auth.user,S.auth.pin].concat(args), function(d){
      S.busy=false;
      if(d && d.ok){ put(d); if(done) done(d); }
      else showMsg(hospErr_(d));
      render();
    });
  };
  bindHospCal_(send);
  bindHospNews_();
  var top=function(id){ var el=document.getElementById(id); if(el) el.scrollIntoView({block:'start'}); };
  document.querySelectorAll('[data-hosptab]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hospTab=b.getAttribute('data-hosptab');
    if(b.getAttribute('data-hospnight')){ S.hospCalMode='board'; S.hospBoardDay=b.getAttribute('data-hospnight'); S.hospMove=null; }
    render(); }; });
  document.querySelectorAll('[data-hospperiod]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hospPeriod=b.getAttribute('data-hospperiod'); render(); }; });
  var shift=function(n){ if((S.hospPeriod||'month')==='week') S.hospWeekOff=(S.hospWeekOff||0)+n; else S.hospYear=(S.hospYear||Number(todayStr().slice(0,4)))+n; render(); };
  var hp=document.getElementById('hospPrev'); if(hp) hp.onclick=function(){ gpTap(); shift(-1); };
  var hn=document.getElementById('hospNext'); if(hn) hn.onclick=function(){ gpTap(); shift(1); };
  document.querySelectorAll('[data-hosps]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hospSec=b.getAttribute('data-hosps'); S.hospSaved=null; render(); var bar=document.getElementById('hospSTabs'); if(bar && bar.getBoundingClientRect().top<0) bar.scrollIntoView({block:'start'}); }; });
  var cs=document.getElementById('hospCatSel'); if(cs) cs.onchange=function(){ S.hospCat=cs.value; render(); };
  // bookings
  var mg=document.getElementById('hospMoveGo'); if(mg) mg.onclick=function(){ gpTap(); hmvOpen_(null); };
  document.querySelectorAll('[data-hospmoverooms]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); gpTap(); hmvOpen_(b.getAttribute('data-hospmoverooms')); }; });
  var hw=document.getElementById('hospHow'); if(hw) hw.ontoggle=function(){ S.hospHowOpen=hw.open; };
  var lb=document.getElementById('hospLinkBtn'); if(lb) lb.onclick=function(){ gpTap(); S.hospLinkOpen=!S.hospLinkOpen; var c=document.getElementById('hospStayLink'); if(c) c.hidden=!S.hospLinkOpen; lb.setAttribute('aria-expanded', S.hospLinkOpen?'true':'false'); };
  var nb=document.getElementById('hospNewBtn'); if(nb) nb.onclick=function(){ gpTap(); S.hospForm=hospBlank_(); S.hospBedPick=null; S.hospBedsOpen=null; S.hospNamesOpen=null; S.hospNotesOpen=null; S.hospFullOpen=false; render(); top('hospFormCard'); };
  document.querySelectorAll('[data-hospedit]').forEach(function(b){ b.onclick=function(){
    var k=S.hosp.bookings.filter(function(x){ return x.id===b.getAttribute('data-hospedit'); })[0];
    if(!k) return; gpTap(); S.hospForm=JSON.parse(JSON.stringify(k)); S.hospBedPick=null; render(); top('hospFormCard'); }; });
  document.querySelectorAll('[data-hospfree]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-hospfree'), k=(S.hosp.bookings||[]).filter(function(x){ return x.id===id; })[0];
    if(!gpAsk_(gpT('Free the beds booked for “{name}”? The booking is deleted.',{name:k ? k.name : ''}))) return;
    send('hospDelete', ['booking', id], function(){ showMsg(t('Beds freed')); }, b);
  }; });
  document.querySelectorAll('[data-hospstaymail]').forEach(function(b){ b.onclick=function(){
    gpTap();
    send('hospStayMail', [b.getAttribute('data-hospstaymail'), 'booked'], function(){ showMsg(t('Email sent')); }, b);
  }; });
  document.querySelectorAll('[data-hospstaydecline]').forEach(function(b){ b.onclick=function(){
    var q=(S.hosp.requests||[]).filter(function(x){ return x.stayId===b.getAttribute('data-hospstaydecline'); })[0];
    if(!gpAsk_(gpT('Decline the request from “{name}”? It comes off the list.',{name:q ? q.name : ''}))) return;
    send('hospStayStatus', [b.getAttribute('data-hospstaydecline'), 'declined'], function(){ showMsg(t('Declined')); }, b);
  }; });
  var su=document.getElementById('hospStayUrl');
  var sc=document.getElementById('hospStayCopy');
  if(sc) sc.onclick=function(){ var done=function(){ showMsg(t('Link copied')); }; if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(su.value).then(done, function(){ su.select(); document.execCommand('copy'); done(); }); else { su.select(); document.execCommand('copy'); done(); } };
  var ss=document.getElementById('hospStayShare');
  if(ss) ss.onclick=function(){ navigator.share({ title:t('Stay with us'), text:t('Ask for a room at YWAM Siem Reap here:'), url:su.value }).catch(function(){}); };
  document.querySelectorAll('[data-hospbookreq]').forEach(function(b){ b.onclick=function(){
    var q=(S.hosp.requests||[]).filter(function(x){ return hospReqKey_(x)===b.getAttribute('data-hospbookreq'); })[0];
    if(!q) return; gpTap();
    S.hospBedPick=null; S.hospForm=hospReqForm_(q);
    render(); top('hospFormCard'); }; });
  /* ✨ Book it: the same form, with the beds already picked (men's rooms for the men, women's for the women, families
     together) and the names put in them — to check and save */
  document.querySelectorAll('[data-hospbookit]').forEach(function(b){ b.onclick=function(){
    var q=(S.hosp.requests||[]).filter(function(x){ return hospReqKey_(x)===b.getAttribute('data-hospbookit'); })[0];
    if(!q) return; gpTap();
    var f=hospReqForm_(q);
    f.bedIds=S.hosp.rooms.length ? hospAutoPick_(S.hosp, f) : [];
    if(f.bedIds.length && hospNamesMode_(S.hosp, f) && hospPeopleFor_(S.hosp, f).length) hospFillNames_(f);
    f.bookit={ need:hospFormCount_(f), picked:f.bedIds.length, named:Object.keys(f.bedNames||{}).length };
    S.hospBedPick=null; S.hospForm=f; render(); top('hospFormCard'); }; });
  document.querySelectorAll('[data-hospjump]').forEach(function(b){ b.onclick=function(){ gpTap(); top(b.getAttribute('data-hospjump')); }; });
  document.querySelectorAll('[data-hospsetup]').forEach(function(b){ b.onclick=function(){ gpTap(); S.hospSetup=b.getAttribute('data-hospsetup'); render(); }; });
  document.querySelectorAll('[data-hospsfold]').forEach(function(d){ d.ontoggle=function(){ S.hospFold=S.hospFold||{}; S.hospFold[d.getAttribute('data-hospsfold')]=d.open; }; });
  if(S.hospJump){ var jid=S.hospJump; S.hospJump=''; setTimeout(function(){ top(jid); }, 0); }
  /* a school with more students than beds booked: its booking, with everyone in it now, to pick the new beds */
  document.querySelectorAll('[data-hospschoolup]').forEach(function(b){ b.onclick=function(){
    var q=(S.hosp.requests||[]).filter(function(x){ return x.schoolId===b.getAttribute('data-hospschoolup'); })[0];
    var k=q && S.hosp.bookings.filter(function(x){ return x.id===q.bookingId; })[0];
    if(!k) return; gpTap();
    var f=JSON.parse(JSON.stringify(k)), have={};
    (f.people||[]).forEach(function(p){ have[String(p.name).toLowerCase()]=1; });
    (q.people||[]).forEach(function(p){ if(!have[String(p.name).toLowerCase()]) (f.people=f.people||[]).push({ name:p.name, sex:p.sex||'' }); });
    f.count=Math.max(Number(f.count)||0, Number(q.size)||0); f.males=q.males||f.males; f.females=q.females||f.females;
    S.hospForm=f; S.hospBedPick=null; render(); top('hospFormCard'); }; });
  /* staff beds */
  document.querySelectorAll('[data-hstaff]').forEach(function(inp){
    inp.oninput=function(){ S.hospStaffDraft=S.hospStaffDraft||{}; var v=inp.value.trim(); if(v) S.hospStaffDraft[inp.getAttribute('data-hstaff')]=v; else delete S.hospStaffDraft[inp.getAttribute('data-hstaff')];
      var sv=document.getElementById('hospStaffSave'); if(sv){ sv.disabled=false; sv.textContent=t('Save staff beds'); } };
  });
  var ssv=document.getElementById('hospStaffSave');
  if(ssv) ssv.onclick=function(){
    var cur=hospStaffMap_(S.hosp), d=S.hospStaffDraft||{}, map={};
    document.querySelectorAll('[data-hstaff]').forEach(function(inp){ map[inp.getAttribute('data-hstaff')]=(d[inp.getAttribute('data-hstaff')]||'').trim(); });
    Object.keys(cur).forEach(function(id){ if(!(id in map)) map[id]=d[id]||''; });
    send('hospStaffBeds', [map], function(){ S.hospStaffDraft=null; showMsg(t('Staff beds saved')); }, ssv);
  };
  var sud=document.getElementById('hospStaffUndo'); if(sud) sud.onclick=function(){ S.hospStaffDraft=null; render(); };
  var f=S.hospForm;
  if(f){
    document.querySelectorAll('[data-hf]').forEach(function(inp){
      var k=inp.getAttribute('data-hf');
      inp.oninput=function(){ f[k]=inp.value; };
      // dates and head counts change what's free and what fits: redraw on commit
      // (after the tap has landed, so the next box keeps its focus)
      if(inp.type==='date' || inp.type==='number') inp.onchange=function(){ f[k]=inp.value; setTimeout(function(){
        var ae=document.activeElement, key=ae && ae.getAttribute && ae.getAttribute('data-hf');
        render(); if(key){ var nx=document.querySelector('[data-hf="'+key+'"]'); if(nx) nx.focus(); } }, 0); };
    });
    document.querySelectorAll('[data-hfchk]').forEach(function(inp){ inp.onchange=function(){ f[inp.getAttribute('data-hfchk')]=inp.checked; render(); }; });
    document.querySelectorAll('[data-hfwho]').forEach(function(b){ b.onclick=function(){ gpTap(); hospSetWho_(f, b.getAttribute('data-hfwho')); render(); }; });
    document.querySelectorAll('[data-hfone]').forEach(function(b){ b.onclick=function(){ gpTap(); var m=b.getAttribute('data-hfone')==='m'; f.who='one'; f.males=m?1:''; f.females=m?'':1; f.count=1; render(); }; });
    document.querySelectorAll('[data-hospfamroom]').forEach(function(b){ b.onclick=function(){
      var r=S.hosp.rooms.filter(function(x){ return x.id===b.getAttribute('data-hospfamroom'); })[0], tk=hospTaken_(S.hosp, f); if(!r) return;
      gpTap(); f.bedIds=r.beds.filter(function(x){ return !x.out && !tk[x.id]; }).slice(0, hospFormCount_({ count:f.count, males:f.males, females:f.females, people:f.people })).map(function(x){ return x.id; });
      f.bedNames={}; S.hospBedPick=null; S.hospBedsOpen=false; if((f.people||[]).length) hospFillNames_(f); render(); }; });
    document.querySelectorAll('[data-hfcat]').forEach(function(b){ b.onchange=function(){ gpTap(); var c=b.getAttribute('data-hfcat'); if(!b.checked && f.category!==c && !(c==='guest' && f.category==='speaker')){ render(); return; } if(!(c==='guest' && f.category==='speaker')) f.category=c; if(c==='team' && !f.family) f.who=''; if(['staff','student','volunteer'].indexOf(f.category)===-1) f.permanent=false; render(); }; });
    document.querySelectorAll('[data-hbname]').forEach(function(inp){ inp.oninput=function(){ f.bedNames=f.bedNames||{}; var v=inp.value.trim(); if(v) f.bedNames[inp.getAttribute('data-hbname')]=v; else delete f.bedNames[inp.getAttribute('data-hbname')]; };
      inp.onchange=function(){ setTimeout(function(){ var ae=document.activeElement, key=ae && ae.getAttribute && ae.getAttribute('data-hbname'); render(); if(key){ var nx=document.querySelector('[data-hbname="'+key+'"]'); if(nx) nx.focus(); } }, 0); }; });
    var na=document.getElementById('hospNamesAuto');
    if(na) na.onclick=function(){ gpTap(); hospFillNames_(f); render(); };
    document.querySelectorAll('[data-hbed]').forEach(function(b){ b.onclick=function(){
      var id=b.getAttribute('data-hbed'), i=f.bedIds.indexOf(id);
      gpTap(); S.hospBedsOpen=true;   // working on the beds: they stay in view
      if(hospNamesMode_(S.hosp, f)){
        /* tap a bed: it's yours and asks who sleeps in it; tap it again to open or close that */
        if(i===-1){ f.bedIds.push(id); S.hospBedPick=id; }
        else S.hospBedPick = S.hospBedPick===id ? null : id;
      } else {
        if(i>-1){ f.bedIds.splice(i,1); if(f.bedNames) delete f.bedNames[id]; } else f.bedIds.push(id);
      }
      render(); }; });
    document.querySelectorAll('[data-hbwho]').forEach(function(b){ b.onclick=function(){
      var p=b.getAttribute('data-hbwho').split('|'), bed=p[0], name=p.slice(1).join('|');
      gpTap(); f.bedNames=f.bedNames||{};
      if(f.bedNames[bed]===name){ delete f.bedNames[bed]; render(); return; }
      Object.keys(f.bedNames).forEach(function(k){ if(f.bedNames[k]===name) delete f.bedNames[k]; });   // one bed each
      f.bedNames[bed]=name; S.hospBedPick=null; render(); }; });
    var whoClear=document.getElementById('hospWhoClear'); if(whoClear) whoClear.onclick=function(){ if(f.bedNames) delete f.bedNames[S.hospBedPick]; render(); };
    var whoRemove=document.getElementById('hospWhoRemove'); if(whoRemove) whoRemove.onclick=function(){ gpTap(); var i=f.bedIds.indexOf(S.hospBedPick); if(i>-1) f.bedIds.splice(i,1); if(f.bedNames) delete f.bedNames[S.hospBedPick]; S.hospBedPick=null; render(); };
    var whoClose=document.getElementById('hospWhoClose'); if(whoClose) whoClose.onclick=function(){ S.hospBedPick=null; render(); };
    var ab=document.getElementById('hospAutoBtn');
    if(ab) ab.onclick=function(){
      if(!f.from || (!f.permanent && (!f.to || f.to<=f.from))){ showMsg(t('Enter the dates first.')); return; }
      S.hospBedsOpen=true;
      gpTap(); var before=f.bedIds.length; f.bedIds=hospAutoPick_(S.hosp, f);
      if(f.bedIds.length===before) showMsg(t('No more free beds for those nights.'));
      if((f.people||[]).length) hospFillNames_(f);   // and puts the people in them
      render(); };
    /* the people of a school or team */
    var pplChanged=function(){ hospPeopleCount_(f); render(); };
    document.querySelectorAll('[data-hpname]').forEach(function(inp){ var i=+inp.getAttribute('data-hpname');
      inp.oninput=function(){ if(f.people[i]) f.people[i].name=inp.value; };
      inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); f.people.push({ name:'', sex:'' }); pplChanged(); var all=document.querySelectorAll('[data-hpname]'); if(all.length) all[all.length-1].focus(); } }; });
    document.querySelectorAll('[data-hpsex]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-hpsex').split('|'), x=f.people[+p[0]]; if(!x) return; gpTap(); x.sex = x.sex===p[1] ? '' : p[1]; pplChanged(); }; });
    document.querySelectorAll('[data-hpdel]').forEach(function(b){ b.onclick=function(){ var i=+b.getAttribute('data-hpdel'), x=f.people[i]; if(!x) return; gpTap();
      f.people.splice(i,1); if(f.bedNames) Object.keys(f.bedNames).forEach(function(id){ if(f.bedNames[id]===x.name) delete f.bedNames[id]; }); pplChanged(); }; });
    var pa=document.getElementById('hospPersonAdd'); if(pa) pa.onclick=function(){ gpTap(); f.people=f.people||[]; f.people.push({ name:'', sex:'' }); pplChanged(); var all=document.querySelectorAll('[data-hpname]'); if(all.length) all[all.length-1].focus(); };
    var po=document.getElementById('hospPasteOpen'); if(po) po.onclick=function(){ gpTap(); S.hospPaste=!S.hospPaste; render(); var tx=document.getElementById('hospPasteText'); if(tx) tx.focus(); };
    var pc=document.getElementById('hospPasteCancel'); if(pc) pc.onclick=function(){ S.hospPaste=false; render(); };
    var pd=document.getElementById('hospPasteAdd'); if(pd) pd.onclick=function(){
      var tx=document.getElementById('hospPasteText'), have={}; f.people=(f.people||[]).filter(function(p){ return String(p.name).trim(); });
      f.people.forEach(function(p){ have[p.name.toLowerCase()]=1; });
      String(tx ? tx.value : '').split(/\n|;/).forEach(function(line){
        var l=line.replace(/^\s*(?:\d+[.)]\s*|[-*•]\s*)/, '').trim(), sex='';
        var m=l.match(/\s*[\(\[]?\s*(m|f|male|female|man|woman)\s*[\)\]]?\s*$/i);
        if(m && l.length>m[0].length){ sex=/^(f|female|woman)$/i.test(m[1]) ? 'f' : 'm'; l=l.slice(0, l.length-m[0].length).trim(); }
        l=l.replace(/[,;]+$/, '').slice(0, 80);
        if(l && !have[l.toLowerCase()]){ have[l.toLowerCase()]=1; f.people.push({ name:l, sex:sex }); }
      });
      S.hospPaste=false; gpTap(); pplChanged(); };
    var fp=document.getElementById('hospFromPortal'); if(fp) fp.onclick=function(){ gpTap(); f.people=(f.people||[]).filter(function(p){ return String(p.name).trim(); }); var have={};
      f.people.forEach(function(p){ have[p.name.toLowerCase()]=1; });
      hospPortalPeople_(S.hosp, f).forEach(function(p){ if(!have[p.name.toLowerCase()]) f.people.push({ name:p.name, sex:p.sex||'' }); }); pplChanged(); };
    var cc=document.getElementById('hospCancelBtn'); if(cc) cc.onclick=hospFormShut_;
    var sv=document.getElementById('hospSaveBtn');
    if(sv) sv.onclick=function(){
      if(!(f.name||'').trim()){ showMsg(t('Give the booking a name first.')); return; }
      if(!f.from){ showMsg(t('Enter the arriving date.')); return; }
      if(!f.permanent && (!f.to || f.to<=f.from)){ showMsg(t('The leaving date has to be after the arriving date.')); return; }
      var num=function(v){ return v===''||v==null ? 0 : Number(v); };
      var doc={ id:f.id||'', category:f.category, name:f.name.trim(), from:f.from, to:f.permanent?'':f.to, permanent:!!f.permanent,
        males:num(f.males), females:num(f.females), count:hospFormCount_(f), family:!!f.family, bedIds:f.bedIds.slice(), bedNames:Object.assign({}, f.bedNames||{}), people:(f.people||[]).filter(function(p){ return String(p.name||'').trim(); }).map(function(p){ return { name:String(p.name).trim(), sex:p.sex||'' }; }), notes:f.notes||'', tripId:f.tripId||'', stayId:f.stayId||'', schoolId:f.schoolId||'', staffId:f.staffId||'' };
      send('hospSave', ['booking', doc], function(d){ S.hospForm=null; S.hospBedsOpen=null; S.hospNamesOpen=null; S.hospNotesOpen=null;
        var k=(d.saved && d.saved.id && d.bookings.filter(function(x){ return x.id===d.saved.id; })[0]) || d.bookings.filter(function(x){ return (doc.id && x.id===doc.id) || (x.name===doc.name && x.from===doc.from); }).slice(-1)[0];
        if(k){ var sc=hospSecOf_(d, k.id), lack=(Number(k.count)||0)-(k.bedIds||[]).length; S.hospSaved={ sec:sc, text: sc==='need' && lack>0 ? hs_('savedNeed',{ name:k.name, n:lack }) : hs_('savedTo',{ name:k.name, tab:hs_(sc) }) }; setTimeout(function(){ window.scrollTo(0,0); }, 0); } showMsg(d && d.mailed==='sent' ? gpT('Booking saved — {name} has been emailed that their room is booked',{name:doc.name}) : d && d.mailed==='failed' ? t('Booking saved — but the email to them could not be sent') : t('Booking saved')); }, sv);
    };
    var dl=document.getElementById('hospDeleteBtn');
    if(dl) dl.onclick=function(){
      if(!gpAsk_(gpT('Delete the booking for “{name}”?',{name:f.name}))) return;
      send('hospDelete', ['booking', f.id], function(){ S.hospForm=null; showMsg(t('Booking deleted')); }, dl);
    };
  }
  // import from a spreadsheet
  var cf=document.getElementById('hospCsvFile');
  if(cf) cf.onchange=function(){
    var file=cf.files && cf.files[0]; if(!file) return;
    var rd=new FileReader();
    rd.onload=function(){ var res=hospCsvRows_(rd.result); S.hospImport={ file:file.name, rows:res.rows||null, err:res.err||'' }; render(); };
    rd.readAsText(file);
  };
  var ig=document.getElementById('hospImportGo');
  if(ig) ig.onclick=function(){
    var rows=S.hospImport && S.hospImport.rows; if(!rows) return;
    send('hospImport', [rows], function(d){ S.hospImport={ done:d.imported }; showMsg(t('Imported')); }, ig);
  };
  // buildings
  var abd=document.getElementById('hospAddBld'); if(abd) abd.onclick=function(){ gpTap(); S.hospBld={ id:'', name:'' }; render(); var i=document.getElementById('hospBldName'); if(i) i.focus(); };
  document.querySelectorAll('[data-hospbldedit]').forEach(function(b){ b.onclick=function(){
    var x=S.hosp.buildings.filter(function(y){ return y.id===b.getAttribute('data-hospbldedit'); })[0]; if(!x) return;
    S.hospBld={ id:x.id, name:x.name }; render(); top('hospBldForm'); }; });
  var bn=document.getElementById('hospBldName'); if(bn) bn.oninput=function(){ S.hospBld.name=bn.value; };
  var bc=document.getElementById('hospBldCancel'); if(bc) bc.onclick=function(){ S.hospBld=null; render(); };
  var bs=document.getElementById('hospBldSave');
  if(bs) bs.onclick=function(){
    if(!(S.hospBld.name||'').trim()){ showMsg(t('Give the building a name first.')); return; }
    send('hospSave', ['building', { id:S.hospBld.id, name:S.hospBld.name.trim() }], function(){ S.hospBld=null; }, bs);
  };
  document.querySelectorAll('[data-hospbldel]').forEach(function(b){ b.onclick=function(){
    if(!gpAsk_(t('Delete this building?'))) return;
    send('hospDelete', ['building', b.getAttribute('data-hospbldel')], null, b); }; });
  // rooms
  document.querySelectorAll('[data-hospaddroom]').forEach(function(b){ b.onclick=function(){
    gpTap(); S.hospRoom={ id:'', buildingId:b.getAttribute('data-hospaddroom'), name:'', style:'mixed', notes:'', beds:[{label:'A'},{label:'B'}] }; render(); }; });
  document.querySelectorAll('[data-hosproom]').forEach(function(b){ b.onclick=function(){
    var r=S.hosp.rooms.filter(function(y){ return y.id===b.getAttribute('data-hosproom'); })[0]; if(!r) return;
    gpTap(); S.hospRoom=JSON.parse(JSON.stringify(r)); render(); }; });
  var rf=S.hospRoom;
  if(rf){
    document.querySelectorAll('[data-hrf]').forEach(function(inp){ var k=inp.getAttribute('data-hrf'); inp.oninput=function(){ rf[k]=inp.value; }; inp.onchange=function(){ rf[k]=inp.value; if(k==='style') render(); }; });
    document.querySelectorAll('[data-hrfsex]').forEach(function(b){ b.onclick=function(){ gpTap(); rf.sex=b.getAttribute('data-hrfsex'); render(); }; });
    document.querySelectorAll('[data-hrbed]').forEach(function(inp){ inp.oninput=function(){ rf.beds[Number(inp.getAttribute('data-hrbed'))].label=inp.value; }; });
    document.querySelectorAll('[data-hrout]').forEach(function(inp){ inp.onchange=function(){ rf.beds[Number(inp.getAttribute('data-hrout'))].out=inp.checked; }; });
    document.querySelectorAll('[data-hrdel]').forEach(function(b){ b.onclick=function(){ rf.beds.splice(Number(b.getAttribute('data-hrdel')),1); render(); }; });
    var fit=document.getElementById('hrFit');
    if(fit) fit.onchange=function(){
      var real=rf.beds.filter(function(b){ return !b.spot; }), spots=rf.beds.filter(function(b){ return b.spot; });
      var n=Math.max(1, Math.min(60, Math.round(Number(fit.value)||0)));
      if(n<real.length){ showMsg(gpT('This room has {n} beds. To fit fewer, take beds off below.',{n:real.length})); n=real.length; }
      var want=n-real.length, keep=spots.slice(0, want), used={};
      rf.beds.forEach(function(b){ used[b.label]=1; });
      for(var k=1; keep.length<want; k++){ if(!used['+'+k]){ keep.push({ label:'+'+k, spot:true }); used['+'+k]=1; } }
      rf.beds=real.concat(keep); render();
    };
    var adb=document.getElementById('hospAddBed');
    if(adb) adb.onclick=function(){
      var used={}; rf.beds.forEach(function(b){ used[b.label]=1; });
      var n=0, lab; do { lab=n<26 ? String.fromCharCode(65+n) : String(n+1); n++; } while(used[lab]);
      var firstSpot=rf.beds.findIndex(function(b){ return b.spot; });   // a real bed goes before the extra spaces
      if(firstSpot>-1) rf.beds.splice(firstSpot, 0, { label:lab }); else rf.beds.push({ label:lab }); render(); };
    var rc=document.getElementById('hospRoomCancel'); if(rc) rc.onclick=function(){ S.hospRoom=null; render(); };
    var rs=document.getElementById('hospRoomSave');
    if(rs) rs.onclick=function(){
      if(!(rf.name||'').trim()){ showMsg(t('Give the room a name or number first.')); return; }
      if(rf.style==='mixed' || ((rf.style==='staff' || rf.style==='guest') && rf.sex!=='m' && rf.sex!=='f')){ showMsg(t('Say who the room is for — men or women.'), 5000); return; }
      var doc={ id:rf.id, buildingId:rf.buildingId, name:rf.name.trim(), style:rf.style, sex:rf.sex||'', notes:rf.notes||'',
        beds:rf.beds.filter(function(b){ return String(b.label||'').trim(); }).map(function(b){ return { id:b.id||'', label:String(b.label).trim(), out:!!b.out, spot:!!b.spot }; }) };
      send('hospSave', ['room', doc], function(){ S.hospRoom=null; showMsg(t('Room saved')); }, rs);
    };
    var rd=document.getElementById('hospRoomDelete');
    if(rd) rd.onclick=function(){
      if(!gpAsk_(gpT('Delete room {name} and its beds?',{name:rf.name}))) return;
      send('hospDelete', ['room', rf.id], function(){ S.hospRoom=null; }, rd);
    };
  }
}


/* Campus Leadership's tabs as tiles on the Overview (beta part leadtiles): each a button with the tab's own attribute, so the
   tabs' handler opens it; one line says where it stands. */
/* Four big tiles, like My Home's week at a glance (Dec 2026, Uriah: "more like this but bigger with a summary in the tiles, only
   need the 4, and the scorecard should only be the ones clicked by all the department and leaders combined"): the team's
   Scorecard (the starred numbers), Rocks, the Meeting (its agenda) and Finance — each with its top lines and a count. The other
   tabs are a quiet row of chips under them. The agenda and to-dos come with the meeting's own load. */
var LWB_TX={ glance:{en:'Our team at a glance',km:'ក្រុមយើងមួយភ្លែត'}, tap:{en:'Tap to open',km:'ចុចដើម្បីបើក'},
  score:{en:'Scorecard',km:'តារាងពិន្ទុ'}, rocks:{en:'Rocks',km:'ថ្មធំ'}, meet:{en:'Meeting',km:'កិច្ចប្រជុំ'}, todos:{en:'Tasks',km:'កិច្ចការ'},
  scoreSub:{en:'{d} of {n} on track · last week',km:'ដើរតាមផែនការ {d} ក្នុងចំណោម {n} · សប្តាហ៍មុន'}, scoreNone:{en:'Nothing starred yet',km:'មិនទាន់មានអ្វីដាក់ផ្កាយ'}, scoreHow:{en:'Tap here, then ☆ beside one of your numbers',km:'ចុចទីនេះ រួចចុច ☆ ក្បែរលេខរបស់អ្នក'},
  rocksSub:{en:'{d} of {n} on track · Q{q}',km:'ដើរតាមផែនការ {d} ក្នុងចំណោម {n} · Q{q}'}, rocksNone:{en:'No rocks yet',km:'មិនទាន់មានថ្មធំ'},
  meetSub:{en:'{n} on the agenda',km:'{n} នៅក្នុងរបៀបវារៈ'}, meetNone:{en:'Nothing on the agenda yet',km:'មិនទាន់មានអ្វីក្នុងរបៀបវារៈ'}, meetOn:{en:'Going now — join',km:'កំពុងដំណើរការ — ចូលរួម'},
  todosSub:{en:'{d} of {n} done since last time',km:'ធ្វើរួច {d} ក្នុងចំណោម {n} តាំងពីលើកមុន'}, todosNone:{en:'Nothing due',km:'គ្មានអ្វីដល់កំណត់'}, todosSince:{en:'Since the last meeting',km:'តាំងពីកិច្ចប្រជុំលើកមុន'},
  onTarget:{en:'{d} of {n} on target',km:'ត្រូវគោលដៅ {d} ក្នុងចំណោម {n}'}, rocksOn:{en:'{d} of {n} on track',km:'ដើរតាមផែនការ {d} ក្នុងចំណោម {n}'}, goal:{en:'goal',km:'គោលដៅ'}, noGoal:{en:'no goal yet',km:'មិនទាន់មានគោលដៅ'},
  projects:{en:'{n} projects',km:'គម្រោង {n}'}, noProject:{en:'No project yet',km:'មិនទាន់មានគម្រោង'}, a_sdev:{en:'Fridays',km:'ថ្ងៃសុក្រ'}, a_cnrota:{en:'Rota',km:'វេន'},
  fin:{en:'Finance',km:'ហិរញ្ញវត្ថុ'}, finLiquid:{en:'Cash and bank',km:'សាច់ប្រាក់ និងធនាគារ'}, finRec:{en:'Reconciled',km:'បានផ្ទៀងផ្ទាត់'}, finNotRec:{en:'Not yet',km:'មិនទាន់'}, finDebt:{en:'Staff debt',km:'បំណុលបុគ្គលិក'}, finOwing:{en:'Staff who owe',km:'បុគ្គលិកដែលជំពាក់'},
  finNone:{en:'The Finances office hasn’t entered balances yet',km:'ការិយាល័យហិរញ្ញវត្ថុមិនទាន់បញ្ចូលសមតុល្យ'}, finAsOf:{en:'As of {d}',km:'គិតត្រឹម {d}'}, finOpen:{en:'Open the dashboard',km:'បើកផ្ទាំងព័ត៌មាន'}, loading:{en:'Loading…',km:'កំពុងផ្ទុក…'},
  more:{en:'More',km:'ផ្សេងទៀត'}, plus:{en:'+{n} more',km:'+{n} ទៀត'}, a_dmeet:{en:'Dept meeting',km:'ប្រជុំផ្នែក'},
  ledBy:{en:'{who} leads',km:'{who} ដឹកនាំ'}, ledNone:{en:'Nobody leading yet',km:'មិនទាន់មានអ្នកដឹកនាំ'},
  p_title:{en:'Our people',km:'មនុស្សរបស់យើង'}, p_men:{en:'Has a mentor',km:'មានអ្នកណែនាំ'}, p_role:{en:'Has a ministry',km:'មានការបម្រើ'}, p_miss:{en:'{n} to go',km:'នៅសល់ {n}'}, p_all:{en:'All set',km:'គ្រប់ហើយ'},
  p_noLead:{en:'These ministries need a leader',km:'ការបម្រើទាំងនេះត្រូវការអ្នកដឹកនាំ'}, p_who:{en:'Show all {n} and who leads',km:'បង្ហាញទាំង {n} និងអ្នកដឹកនាំ'}, p_noMen:{en:'They need a mentor',km:'ពួកគេត្រូវការអ្នកណែនាំ'},
  p_noMin:{en:'They need a clear ministry',km:'ពួកគេត្រូវការការបម្រើច្បាស់លាស់'}, p_goMen:{en:'Set mentors',km:'កំណត់អ្នកណែនាំ'}, p_goStruct:{en:'Place them on the structure',km:'ដាក់ពួកគេក្នុងរចនាសម្ព័ន្ធ'} };
function lwb_(k, v){ var x=LWB_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||''); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
/* the team's scorecard for the tile: with the stars on, only what the leaders starred */
function lwbScore_(){ var L=S.leadScore||{}, rows=(L.score||[]), wk=L.weeks||[], last=wk[1]||wk[0];
  if(typeof featureOn_==='function' && featureOn_('myscore')) rows=rows.filter(function(m){ return m.star; });
  return rows.map(function(m){ var v=m.vals ? m.vals[last] : null, o=(v==null || m.goal==null) ? null : (m.dir==='lte' ? v<=m.goal : v>=m.goal);
    return { name:m.star && typeof msRowName_==='function' ? msRowName_(m) : t(m.name), v:v, on:o, m:m }; }); }
/* without the tiles: one card for the team's scorecard — what the leaders starred, and the way to star */
function lwStarLineHtml_(){ if(!(typeof featureOn_==='function' && featureOn_('myscore')) || (S.lwView && S.lwView.key)) return '';
  var sc=lwbScore_(), had=sc.filter(function(x){ return x.on!=null; }), on=had.filter(function(x){ return x.on; }).length;
  return '<div class="card lwCard" id="lwStarLine" role="button" tabindex="0" onclick="lwbGo_(\'score\')" onkeydown="if(event.key===\'Enter\'){lwbGo_(\'score\');}">'+
    '<div class="lwCardHead"><span class="lwCardT">📊 '+esc(lwb_('score'))+'</span><span class="lwCardR">'+esc(had.length ? lwb_('onTarget',{d:on, n:had.length}) : '')+'</span><span class="lwCardGo" aria-hidden="true">›</span></div>'+
    (sc.length ? sc.slice(0,5).map(function(x){ var num=typeof msNum_==='function' && x.m.star ? msNum_(x.m, x.v) : (x.v==null ? '—' : String(x.v));
        return '<div class="lwoRow" data-lwbline><div class="lwoRowTop"><span class="lwoRowName">★ '+esc(x.name)+'</span><b class="lwoRowVal">'+esc(num)+'</b><span class="lwoMark '+(x.on===true?'on':x.on===false?'off':'')+'">'+(x.on===true?'✓':x.on===false?'✗':'·')+'</span></div></div>'; }).join('')
      : '<div class="lwoRow" data-lwbline><div class="lwoRowTop"><span class="lwoRowName lwoQuiet">'+esc(lwb_('scoreNone')+' — '+lwb_('scoreHow'))+'</span></div></div>')+'</div>'; }
function lwbGo_(k){ gpTap();
  if(k==='rocks'){ S.lwTab='okrs'; lwTabKeep_('okrs'); }
  else if(k==='fin'){ S.lwTab='money'; lwTabKeep_('money'); }
  else { S.lwTab='board'; lwTabKeep_('board'); S.leadTab='meet'; S.leadForm=null; S.leadBack=null; if(typeof lmT_==='function') lmT_().sec = k==='score' ? 'score' : k==='todos' ? 'todos' : null; }
  render(); window.scrollTo(0,0); }
/* Dec 2026 (Uriah, with the first mock-up beside My Home: "I like this original mock up more but with those 4 categories and
   then match the home page more with the finance language etc. style"): a row of round icons on top, like My Home's quick apps,
   for the page's other parts (Vision, Structure, Fridays, the rota); then four cards one under another, each a list —
   Scorecard (a row a starred number: the figure, ✓ / ✗, thirteen weeks), Rocks (a bar and On track / Off track), Meeting (the
   agenda), Finance. A tap on a card opens its page under ← Overview. */
function lwTilesHtml_(tabList, TABS){
  if(!S.meet && !S.meetLoading && !S.meetErr && typeof lmLoad_==='function') setTimeout(function(){ if(!S.meet && !S.meetLoading) lmLoad_(); }, 0);
  var ready=!!(S.meet && S.lead), Q=rkQ_('now'), N=5;
  var card=function(k, icon, right, body, foot){
    return '<div class="card lwCard" data-lwbig="'+k+'" role="button" tabindex="0" onclick="lwbGo_(\''+k+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();lwbGo_(\''+k+'\');}">'+
      '<div class="lwCardHead"><span class="lwCardT">'+icon+' '+esc(lwb_(k))+'</span><span class="lwCardR">'+esc(right||'')+'</span><span class="lwCardGo" aria-hidden="true">›</span></div>'+body+(foot ? '<div class="lwCardFoot">'+esc(foot)+'</div>' : '')+'</div>'; };
  var plain=function(txt){ return '<div class="lwoRow" data-lwbline><div class="lwoRowTop"><span class="lwoRowName lwoQuiet">'+esc(txt)+'</span></div></div>'; };
  var kv=function(label, val, cls){ return '<div class="lwoRow" data-lwbline><div class="lwoRowTop"><span class="lwoRowName">'+esc(label)+'</span><b class="lwoRowVal '+(cls||'')+'">'+esc(val)+'</b></div></div>'; };
  var more=function(n){ return n>0 ? '<div class="lwoRow lwoQuiet">'+esc(lwb_('plus',{n:n}))+'</div>' : ''; };
  /* scorecard: a row a number, as on My scorecard */
  var L=S.leadScore||{}, wk=(L.weeks||[]).slice().reverse(), sc=lwbScore_(), had=sc.filter(function(x){ return x.on!=null; }), on=had.filter(function(x){ return x.on; }).length;
  var hit=function(m, v){ return (v==null || m.goal==null) ? null : (m.dir==='lte' ? v<=m.goal : v>=m.goal); };
  var num=function(x, v){ return typeof msNum_==='function' && x.m.star ? msNum_(x.m, v) : (v==null ? '—' : String(v)); };
  var scB=sc.length ? sc.slice(0,N).map(function(x){ var who=(x.m.owners||[]).map(function(id){ return firstName_(staffName_(id)||''); }).filter(Boolean).join(', ');
      return '<div class="lwoRow" data-lwbline><div class="lwoRowTop"><span class="lwoRowName">'+esc(x.name)+'<small>'+esc((x.m.goal!=null ? lwb_('goal')+' '+(x.m.dir==='lte'?'≤ ':'≥ ')+num(x, x.m.goal) : lwb_('noGoal'))+(who ? ' · ★ '+who : ''))+'</small></span>'+
        '<b class="lwoRowVal">'+esc(num(x, x.v))+'</b><span class="lwoMark '+(x.on===true?'on':x.on===false?'off':'')+'" aria-label="'+esc(x.on===true ? t('On track') : x.on===false ? t('Off track') : '')+'">'+(x.on===true?'✓':x.on===false?'✗':'·')+'</span></div>'+
        '<span class="msStrip" aria-hidden="true">'+wk.map(function(k){ var v=x.m.vals ? x.m.vals[k] : null, o=hit(x.m, v); return '<i class="'+(o===true?'on':o===false?'off':v!=null?'had':'')+'"></i>'; }).join('')+'</span></div>'; }).join('')+more(sc.length-N)
    : plain(lwb_('scoreNone')+' — '+lwb_('scoreHow'));
  var scH=card('score', '📊', had.length ? lwb_('onTarget',{d:on, n:had.length}) : '', scB, '');
  /* the meeting: when, and what is on its agenda */
  var day=''; try { day=leadDayDate_(leadTuesdays_(1)[0]); } catch(e){}
  var ag=ready ? lmIssues_() : [], going=!!(S.meet && S.meet.run);
  var fac=''; try { var ftr=S.lead ? leadTuesFor_(leadTuesdays_(1)[0]) : null; fac=leadTuesWho_(ftr && ftr.facilitator); } catch(e){}
  /* the next meeting: one line, and a tap opens it (Dec 2026, Uriah: "next meeting isn't clickable, so I don't even know what to do") */
  var mtH='<button type="button" class="card lwNext" id="lbTues" data-lwbig="meet" onclick="lwbGo_(\'meet\')"><span class="lwNextIc" aria-hidden="true">'+(going ? '▶' : '🗓️')+'</span><span class="lwNextTx"><b>'+esc(going ? lwb_('meetOn') : gpT('Next meeting · {day} {date}',{day:lmDayName_(), date:hospDate_(leadTuesdays_(1)[0])}))+'</b>'+
    '<small>'+esc([fac ? lwb_('ledBy',{who:fac}) : S.lead ? lwb_('ledNone') : '', ready ? (ag.length ? lwb_('meetSub',{n:ag.length}) : lwb_('meetNone')) : lwb_('loading')].filter(Boolean).join(' · '))+'</small></span><span class="lwCardGo" aria-hidden="true">›</span></button>';
  /* finance: what the office last entered, totals only */
  var F=S.meet ? S.meet.fin : null, usd=function(n){ return '$'+Math.round(Number(n)||0).toLocaleString('en-US'); }, fl='';
  if(F && F.total!=null) fl+=kv(lwb_('finLiquid'), usd(F.total))+kv(lwb_('finRec'), F.reconciled ? hospDate_(F.reconciled) : lwb_('finNotRec'), F.reconciled ? 'on' : 'off');
  if(F && F.debt!=null) fl+=kv(lwb_('finDebt'), usd(F.debt), F.debt>0 ? 'off' : 'on')+kv(lwb_('finOwing'), String(F.owing||0));
  var fnH=card('fin', '💵', F && F.asOf ? lwb_('finAsOf',{d:hospDate_(F.asOf)}) : '', !S.meet ? plain(lwb_('loading')) : fl || plain(lwb_('finNone')), '');
  /* the page's parts, as My Home's apps are: coloured tiles in a card, two rows of four. No Rocks: they live on My Home and in Projects, and the
     meeting has the team's (Dec 2026, Uriah). A link to the Rocks page still opens it. */
  var rest=tabList.filter(function(k){ return ['base','board','okrs','money','mentors'].indexOf(k)===-1; });   // Mentors: no icon (30 Dec 2026, Uriah) — "Has a mentor" below opens it
  var SHORT={ sdev:lwb_('a_sdev'), cnrota:lwb_('a_cnrota'), dmeet:lwb_('a_dmeet') };
  var apps=[['board',lwb_('meet'),'onclick="lwbGo_(\'meet\')"'],['money',lwb_('fin'),'onclick="lwbGo_(\'fin\')"']]
    .concat(rest.map(function(k){ return [k, SHORT[k]||TABS[k], 'data-lwtab="'+k+'"']; }), typeof clbOn_==='function' && clbOn_() ? [['collab', clb_('short'), 'onclick="clbOpen_(\'lead\')"']] : [], typeof chtOn_==='function' && chtOn_() ? [['chat', cht_('chat')+(chtNew_('lead|'+S.me.campus) ? ' · '+chtNew_('lead|'+S.me.campus) : ''), 'data-chtroom="lead|'+esc(S.me.campus)+'"']] : []);   // both campuses together
  return '<div class="card lwHome"><div class="lwApps" id="lwMore" role="toolbar">'+apps.map(function(a){ return '<button class="lwApp" '+a[2]+' data-lwapp="'+a[0]+'"><span class="qaIc qaApp qc-'+(LW_APP_C[a[0]]||'cobalt')+'" aria-hidden="true">'+lwAppG_(a[0])+'</span><span class="lwAppLab">'+esc(a[1])+'</span></button>'; }).join('')+'</div></div>'+
    mtH+lwPeopleHtml_()+'<div class="lwCards" id="lwTiles">'+scH+fnH+'</div>';
}
var LW_APP_C={ chat:'sky', collab:'gold', board:'cobalt', money:'teal', vision:'gold', struct:'plum', mentors:'ink', sdev:'clay', dmeet:'sky', cnrota:'plum', week:'gold' };
var LW_APP_G=(function(){ var g=function(x){ return '<svg class="qaGl" viewBox="0 0 24 24" fill="currentColor">'+x+'</svg>'; }; return {
  chat:g('<path d="M12 3.500c5 0 9 3.300 9 7.500s-4 7.500-9 7.500c-1 0-2-.150-2.900-.400L4.600 20.400a.700.700 0 0 1-.950-.850l1.150-3.500C3.700 14.700 3 12.900 3 11c0-4.200 4-7.500 9-7.500Z"/>'),
  collab:g('<circle cx="7.5" cy="7.6" r="3.4"/><circle cx="16.5" cy="7.6" r="3.4"/><path d="M1.6 19.4c.3-3.9 2.5-6.2 5.9-6.2 1.9 0 3.4.7 4.5 2 1.100-1.300 2.600-2 4.500-2 3.400 0 5.600 2.300 5.900 6.200z"/>'),
  board:g('<path d="M5.500 3.500h13A2.500 2.500 0 0 1 21 6v7.500a2.500 2.500 0 0 1-2.500 2.500H13l-4.300 3.900a.8.8 0 0 1-1.300-.600V16H5.500A2.500 2.500 0 0 1 3 13.500V6a2.500 2.500 0 0 1 2.500-2.500Z"/>'),
  vision:g('<path fill-rule="evenodd" d="M12 2.500a9.500 9.500 0 1 1 0 19 9.500 9.500 0 0 1 0-19Zm4.900 4.600-6.700 3-3 6.700 6.700-3 3-6.700ZM12 10.700a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600Z"/>'),
  struct:g('<rect x="8.500" y="2.500" width="7" height="6" rx="1.600"/><rect x="2" y="15.500" width="6" height="6" rx="1.600"/><rect x="9" y="15.500" width="6" height="6" rx="1.600"/><rect x="16" y="15.500" width="6" height="6" rx="1.600"/><path d="M12 8.500v7M5 15.500v-3.500h14v3.500" fill="none" stroke="currentColor" stroke-width="1.700"/>'),
  dmeet:g('<circle cx="7.500" cy="7.500" r="3.300"/><circle cx="16.500" cy="7.500" r="3.300"/><path d="M1.500 18.500c0-3.500 2.600-5.700 6-5.700 1.700 0 3.300.6 4.500 1.600a7 7 0 0 1 4.500-1.600c3.400 0 6 2.200 6 5.700a1 1 0 0 1-1 1h-19a1 1 0 0 1-1-1Z"/>'),
  cnrota:g('<path d="M20.700 14.600A9 9 0 0 1 9.400 3.300a.6.6 0 0 0-.8-.7A9.700 9.700 0 1 0 21.400 15.400a.6.6 0 0 0-.7-.8Z"/>') }; })();
function lwAppG_(k){ return LW_APP_G[k] || QA_GLYPH[{ money:'finance', mentors:'mentor', sdev:'library', week:'caltasks' }[k]] || ''; }   // My Home's own glyphs where it has one (19-ux.js, loaded later)
/* Our people: everyone a mentor, a clear ministry, and every ministry a clear leader (Dec 2026, Uriah: "clear leaders … should be more
   prominent … I want everyone to have a mentor and a clear ministry role"). Three boxes with a ring; a tap lists who is still missing, with
   the way to set it. From the roster on the phone — nothing fetched. A department's director sees their department's. */
function lwPeople_(){
  var V=S.lwView, scope=V ? V.depts : leadScopeDepts_(), all=scope.length>1, depts=getDepartments(S.me.campus), rows=[];
  scope.forEach(function(d){ Object.keys(depts[d]||{}).forEach(function(m){ rows.push({ dept:d, min:m, leaders:ministryLeaders_(S.me.campus, d, m) }); }); });
  var ids={}; (S.roster||[]).forEach(function(p){ ids[p.id]=1; });
  var ppl=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus && (all || scope.indexOf(p.dept)>-1); }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
  return { rows:rows, noLead:rows.filter(function(r){ return !r.leaders.length; }), ppl:ppl, noMen:ppl.filter(function(p){ return !(p.mentorId && ids[p.mentorId]); }),
    noMin:ppl.filter(function(p){ return !p.gpHome && !(p.dept && p.ministry); }), all:all };
}
function lwPeopleHtml_(){
  var D=lwPeople_(), k=S.lwPpl===undefined ? 'leaders' : S.lwPpl, V=S.lwView; if(S.lbLeadPick) k='leaders';
  var box=function(id, name, miss, of){ var ok=of-miss, pc=of ? Math.round(ok/of*100) : 0;
    return '<button type="button" class="lwPBox'+(k===id?' on':'')+'" data-lwppl="'+id+'" aria-expanded="'+(k===id)+'"><span class="gRing lwPRing" style="'+gpRingVars(pc)+'"><span>'+ok+'</span></span><b>'+esc(name)+'</b><small class="'+(miss?'miss':'ok')+'">'+esc(!of ? '—' : miss ? lwb_('p_miss',{n:miss}) : '✓ '+lwb_('p_all'))+'</small></button>'; };
  var h='<div class="card lwPeople" id="lwPeople"><div class="lwCardHead"><span class="lwCardT">👥 '+esc(lwb_('p_title'))+'</span></div><div class="lwPRow">'+
    box('leaders', t('Clear leaders'), D.noLead.length, D.rows.length)+box('mentors', lwb_('p_men'), D.noMen.length, D.ppl.length)+(D.all ? box('roles', lwb_('p_role'), D.noMin.length, D.ppl.length) : '')+'</div>';
  if(k==='leaders'){
    var show=S.lwPplAll ? D.rows : D.noLead.length ? D.noLead.slice(0,6) : [], can=!V && (S.me.isAdmin || S.me.dept==='Campus Leadership');
    h+='<div class="lwPList" id="lbLeaders">'+(D.noLead.length ? '<div class="lwPHead">'+esc(lwb_('p_noLead'))+'</div>' : '')+lbLeadRowsHtml_(show, can)+
      (D.rows.length>show.length || S.lwPplAll ? '<button type="button" class="linkbtn lwPMore" data-lwpplall="1">'+esc(S.lwPplAll ? t('Show fewer') : lwb_('p_who',{n:D.rows.length}))+'</button>' : '')+'</div>';
  } else if(k==='mentors' || k==='roles'){
    var miss=k==='mentors' ? D.noMen : D.noMin, go=k==='mentors' ? 'mentors' : 'struct';
    h+='<div class="lwPList"><div class="lwPHead">'+esc(miss.length ? lwb_(k==='mentors' ? 'p_noMen' : 'p_noMin') : '✓ '+lwb_('p_all'))+'</div>'+
      (miss.length ? '<div class="lwPFaces">'+miss.slice(0,24).map(function(p){ return '<span class="lwPFace">'+avatarHtml(p,'sm')+'<span>'+esc(firstName_(p.name))+'</span></span>'; }).join('')+(miss.length>24 ? '<span class="lwPFace more">+'+(miss.length-24)+'</span>' : '')+'</div>' : '')+
      (V ? '' : '<button type="button" class="btn ghost small" data-lwtab="'+go+'">'+esc(lwb_(k==='mentors' ? 'p_goMen' : 'p_goStruct'))+' ›</button>')+'</div>';
  }
  return h+'</div>';
}
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest ? e.target.closest('[data-lwppl],[data-lwpplall]') : null; if(!b) return;
  gpTap(); if(b.hasAttribute('data-lwpplall')) S.lwPplAll=!S.lwPplAll; else { var k=b.getAttribute('data-lwppl'), was=S.lwPpl===undefined ? 'leaders' : S.lwPpl; S.lwPpl=was===k ? '' : k; S.lbLeadPick=null; }
  render();
});

/* ================= SR Hospitality → 🔀 Move people (Dec 2026, Andrew) =================
   "We need to move people around to make space for other teams … even when we have current teams here right now, just
   moving them into different rooms … make it easy." One screen, two steps: who moves (a stay, then the people in it —
   one, a room's worth or everyone), then where to (each room says how many beds are free for that stay, from tonight).
   A room with space takes them in one tap; a full room shows who is in it, and a tap on one of them moves THEM out first
   (making space). Every move goes through hospMoveMany (one write, all or nothing) and can be undone at once.
   State: S.hmv = { id, sel: {bedId: true}, room, q, done: {text, undo} } — the panel replaces the page while open. */
function hmvShare_(a, b, today){
  var aEnd=hospEnd_(a), bEnd=hospEnd_(b), from=[a.from, b.from, today].sort()[2], to=aEnd<bEnd ? aEnd : bEnd;
  return from<to;
}
/* the beds of the room free for booking A's nights from tonight: not out, not A's, nobody else sharing a night holds it */
function hmvFree_(H, A, room){
  var today=todayStr();
  return room.beds.filter(function(x){
    if(x.out || (A.bedIds||[]).indexOf(x.id)>-1) return false;
    return !H.bookings.some(function(o){ return o.id!==A.id && hmvShare_(o, A, today) && (o.bedIds||[]).indexOf(x.id)>-1; });
  });
}
/* who holds a bed on a night A is here (from tonight) */
function hmvHolder_(H, A, bedId){
  var today=todayStr();
  return H.bookings.filter(function(o){ return o.id!==A.id && hmvShare_(o, A, today) && (o.bedIds||[]).indexOf(bedId)>-1; })[0] || null;
}
function hmvStays_(H){
  var today=todayStr(), soon=hospAdd_(today, 60);
  var list=H.bookings.filter(function(k){ return (k.bedIds||[]).length && hospEnd_(k)>today && k.from<=soon; });
  var rank=function(k){ return k.permanent ? 2 : k.from<=today ? 0 : 1; };
  return list.sort(function(a,b){ return rank(a)-rank(b) || (a.from<b.from?-1:a.from>b.from?1:0) || (a.name<b.name?-1:1); });
}
function hmvPerson_(k, bedId){ var n=k.bedNames && k.bedNames[bedId]; return n || ''; }
function hmvWhen_(k){
  var today=todayStr();
  return k.permanent ? t('Lives here') : k.from<=today ? gpT('Here now · until {date}',{date:hospDate_(k.to)}) : gpT('Coming {date}',{date:hospDate_(k.from)});
}
function hmvHtml_(H){
  var M=S.hmv, idx=hospBedIndex_(H), A=M.id && H.bookings.filter(function(k){ return k.id===M.id; })[0];
  var h='<div id="hmv"><div class="hmvTop"><button class="linkbtn" id="hmvBack" style="padding-left:0">← '+esc(t('Back to Stays'))+'</button>'+
    '<h3 style="margin:2px 0 0">🔀 '+esc(t('Move people'))+'</h3></div>';
  var BK=M.back && H.bookings.filter(function(k){ return k.id===M.back.id; })[0];
  if(BK) h+='<button class="btn ghost small hmvBackTo" id="hmvBackTo">← '+esc(gpT('Back to moving {name}',{name:BK.name}))+'</button>';
  if(M.done) h+='<div class="card slim hmvDone" id="hmvDone" role="status"><span>✓ '+esc(M.done.text)+'</span>'+
    (M.done.undo && M.done.undo.length ? '<button class="btn ghost small" id="hmvUndo">↩ '+esc(t('Undo'))+'</button>' : '')+'</div>';
  if(!A){
    var list=hmvStays_(H);
    h+='<p class="hint hmvStep"><b>1</b> '+esc(t('Who is moving? Pick the team or guest.'))+'</p>';
    if(!list.length) return h+'<div class="card slim"><p class="sub" style="margin:0">'+esc(t('Nobody is in a bed now or in the next 60 days.'))+'</p></div></div>';
    if(list.length>6) h+='<input type="search" id="hmvQ" class="hmvQ" placeholder="'+esc(t('Find a name…'))+'" value="'+esc(M.q||'')+'" autocomplete="off">';
    h+='<div class="hmvList" id="hmvList">'+list.map(function(k){
      var c=hospCat_(k.category), rooms={};
      (k.bedIds||[]).forEach(function(b){ var x=idx[b]; if(x) rooms[x.room.name]=1; });
      return '<button class="card slim hmvStay hospCat '+c[0]+'" data-hmvpick="'+esc(k.id)+'" data-hmvname="'+esc((k.name||'').toLowerCase())+'">'+
        '<div class="rowName"><b>'+esc(k.name)+'</b> <span class="teamStat">'+c[2]+' '+esc(t(c[1]))+'</span></div>'+
        '<div class="rowSub">'+esc(hmvWhen_(k))+' · 🛏 '+esc(gpT('{n} in beds',{n:(k.bedIds||[]).length}))+' · '+esc(Object.keys(rooms).slice(0,4).join(', '))+(Object.keys(rooms).length>4?'…':'')+'</div></button>';
    }).join('')+'</div>';
    return h+'</div>';
  }
  var c=hospCat_(A.category), sel=M.sel||{}, selIds=(A.bedIds||[]).filter(function(b){ return sel[b]; });
  h+='<div class="card slim hmvWho hospCat '+c[0]+'"><div class="rowName"><b>'+esc(A.name)+'</b> <span class="teamStat">'+c[2]+' '+esc(t(c[1]))+'</span>'+
    ' <button class="linkbtn" id="hmvChange">'+esc(t('Someone else'))+'</button></div><div class="rowSub">'+esc(hmvWhen_(A))+' · 📅 '+esc(hospRange_(A))+'</div></div>';
  // step 1: the people, by the room they are in now
  var byRoom={}, order=[];
  (A.bedIds||[]).forEach(function(b){ var x=idx[b]; var rid=x ? x.room.id : '?'; if(!byRoom[rid]){ byRoom[rid]=[]; order.push(rid); } byRoom[rid].push(b); });
  h+='<p class="hint hmvStep"><b>1</b> '+esc(t('Who moves? Tap the people — or a whole room.'))+'</p><div class="card slim hmvPeople" id="hmvPeople">';
  h+='<div class="hmvSelBar"><span id="hmvSelN">'+esc(selIds.length ? gpT('{n} picked',{n:selIds.length}) : t('Nobody picked yet'))+'</span>'+
    '<button class="linkbtn" id="hmvAll">'+esc(selIds.length===(A.bedIds||[]).length ? t('Unpick everyone') : t('Pick everyone'))+'</button></div>';
  order.forEach(function(rid){
    var beds=byRoom[rid], x0=idx[beds[0]], room=x0 && x0.room;
    var allOn=beds.every(function(b){ return sel[b]; });
    h+='<div class="hmvRoomNow"><div class="hmvRoomHead"><b>'+esc(room ? room.name : t('Bed not found'))+'</b>'+(room ? ' '+hospStyleTag_(room.style) : '')+
      '<button class="linkbtn" data-hmvroomall="'+esc(rid)+'">'+esc(allOn ? t('Unpick this room') : t('Pick this room'))+'</button></div><div class="chips" style="margin:0">';
    beds.forEach(function(b){
      var x=idx[b], sx=hospBedSex_(A, b, x && x.room), nm=hmvPerson_(A, b);
      h+='<button class="hospChip hmvPerson'+(sel[b]?' on':'')+'" data-hmvsel="'+esc(b)+'" aria-pressed="'+(sel[b]?'true':'false')+'">'+
        (sel[b]?'✓ ':'')+(sx?HOSP_BED_SYM[sx]+' ':'')+esc(nm || t('Bed')+' '+(x ? x.bed.label : ''))+(nm && x ? ' <small>'+esc(x.bed.label)+'</small>' : '')+'</button>';
    });
    h+='</div></div>';
  });
  h+='</div>';
  if(!selIds.length) return h+'</div>';
  // step 2: where to
  var sexes={}; selIds.forEach(function(b){ var x=idx[b]; var sx=hospBedSex_(A, b, x && x.room); if(sx) sexes[sx]=1; });
  h+='<p class="hint hmvStep"><b>2</b> '+esc(gpT('Where to? Tap a room for the {n} you picked. The count is the beds free for their stay, from tonight.',{n:selIds.length}))+'</p>';
  H.buildings.forEach(function(bd){
    var rooms=H.rooms.filter(function(r){ return r.buildingId===bd.id; });
    if(!rooms.length) return;
    h+='<div class="hospPickBld">'+esc(bd.name)+'</div><div class="hmvRooms">';
    rooms.forEach(function(r){
      var free=hmvFree_(H, A, r), need=selIds.filter(function(b){ var x=idx[b]; return !(x && x.room.id===r.id); }).length;
      var here=selIds.length-need, open=M.room===r.id;
      var warn=(hospRS_(r)==='male' && sexes.f) ? t('Men’s room') : (hospRS_(r)==='female' && sexes.m) ? t('Women’s room') : '';
      var fit=!need ? 'here' : free.length>=need ? 'fits' : free.length ? 'some' : 'full';
      var badge=fit==='here' ? t('They’re in here') : fit==='fits' ? gpT('Room for all {n}',{n:need}) : fit==='some' ? gpT('{n} free',{n:free.length}) : t('Full');
      h+='<div class="card slim hmvRoom'+(open?' open':'')+'" data-hmvroomcard="'+esc(r.id)+'">'+
        '<button class="hmvRoomBtn" data-hmvroom="'+esc(r.id)+'" aria-expanded="'+(open?'true':'false')+'"><span><b>'+esc(r.name)+'</b> '+hospRoomTag_(r)+(warn?' <span class="hmvWarn">⚠️ '+esc(warn)+'</span>':'')+'</span>'+
        '<span class="hmvFit f-'+fit+'">'+esc(badge)+'</span></button>';
      if(open){
        if(need && free.length>=need) h+='<button class="btn hmvGo" id="hmvGo" data-hmvgo="'+esc(r.id)+'">🔀 '+esc(need===1 ? t('Move 1 person here') : gpT('Move {n} people here',{n:need}))+'</button>';
        else if(need && free.length) h+='<button class="btn ghost hmvGo" id="hmvGoSome" data-hmvgo="'+esc(r.id)+'">🔀 '+esc(gpT('Move {n} here — the rest stay where they are',{n:free.length}))+'</button>';
        if(need && free.length<need) h+='<p class="hint" style="margin:6px 0">'+esc(t('To make space, tap someone below to move them somewhere else first. Or tap a bed to swap one of your people with whoever is in it.'))+'</p>';
        h+='<div class="hospBeds hmvBeds">';
        r.beds.forEach(function(x){
          var o=x.out ? null : hmvHolder_(H, A, x.id), mine=(A.bedIds||[]).indexOf(x.id)>-1;
          var sx=hospBedSex_(o || (mine ? A : null), x.id, r);
          var cls=x.out ? 'out' : mine ? 'held mine' : o ? 'held' : 'free';
          var lab='<span class="hospBedLab">'+(sx?'<span class="hospBedSym">'+HOSP_BED_SYM[sx]+'</span> ':'')+esc(x.label)+'</span>';
          if(x.out) h+='<span class="hospBed board out">'+lab+'<small>'+esc(t('Out of use'))+'</small></span>';
          else if(mine) h+='<span class="hospBed board held mine">'+lab+'<small>'+esc(hmvPerson_(A, x.id) || A.name)+'</small></span>';
          else if(o) h+='<button class="hospBed board held" data-hmvtaken="'+esc(o.id)+'|'+esc(x.id)+'">'+lab+'<small>'+esc(hospBedWho_(o, x.id))+'</small></button>';
          else h+='<span class="hospBed board free'+(x.spot?' spot':'')+'">'+lab+'<small>'+esc(t('Free'))+'</small></span>';
        });
        h+='</div>';
        if(r.beds.some(function(x){ return !x.out && hmvHolder_(H, A, x.id); })) h+='<div id="hmvTakenAsk"></div>';
      }
      h+='</div>';
    });
    h+='</div>';
  });
  return h+'</div>';
}
/* send moves; on success remember the way back */
function hmvSend_(moves, text, after){
  if(!moves.length) return;
  if(S.hmvBusy) return; S.hmvBusy=true;
  run('hospMoveMany', [S.auth.user, S.auth.pin, moves], function(d){
    S.hmvBusy=false;
    if(!d || d.ok===false){
      var e=d && d.err, w=d && d.with;
      showMsg(e==='bed_taken' ? gpT('That bed is taken by {name} on some of those nights. Try another room.',{name:w||''}) :
        e==='not_in_bed' || e==='not_found' ? t('Someone moved in the meantime — the list is fresh now, try again.') : t('Couldn’t move them — check your connection and try again.'));
      if(d && d.bookings){ S.hosp=d; }
      render(); return;
    }
    S.hosp=d;
    var back=moves.slice().reverse().map(function(m){ return { bookingId:m.bookingId, from:m.to, to:m.from }; });
    S.hmv.done={ text:text, undo:back }; S.hmv.sel={}; S.hmv.room=null;
    if(after) after();
    gpTap(); render();
  }, function(){ S.hmvBusy=false; showMsg(t('Couldn’t move them — check your connection and try again.')); });
}
function hmvOpen_(id){ S.hmv={ id:id||null, sel:{}, room:null, q:'', done:null }; S.hospForm=null; render(); window.scrollTo(0,0); }
function bindHmv_(){
  var root=document.getElementById('hmv'); if(!root || !S.hmv) return;
  var H=S.hosp, M=S.hmv, idx=hospBedIndex_(H), A=M.id && H.bookings.filter(function(k){ return k.id===M.id; })[0];
  var on=function(id, fn){ var e=document.getElementById(id); if(e) e.onclick=fn; };
  on('hmvBack', function(){ S.hmv=null; render(); });
  on('hmvBackTo', function(){ var b=M.back; if(!b) return; gpTap(); S.hmv={ id:b.id, sel:{}, room:b.room||null, q:'', done:null }; render(); window.scrollTo(0,0); });
  on('hmvChange', function(){ S.hmv.id=null; S.hmv.sel={}; S.hmv.room=null; render(); });
  on('hmvUndo', function(){ var u=M.done && M.done.undo; if(!u) return; hmvSend_(u, t('Moved back'), function(){ S.hmv.done={ text:t('Moved back'), undo:null }; }); });
  var q=document.getElementById('hmvQ');
  if(q) q.oninput=function(){ M.q=q.value; var v=q.value.trim().toLowerCase();
    root.querySelectorAll('[data-hmvpick]').forEach(function(b){ b.hidden = !!v && b.getAttribute('data-hmvname').indexOf(v)===-1; }); };
  root.querySelectorAll('[data-hmvpick]').forEach(function(b){ b.onclick=function(){ gpTap(); M.id=b.getAttribute('data-hmvpick'); M.sel={}; M.room=null; M.done=null; render(); }; });
  if(!A) return;
  root.querySelectorAll('[data-hmvsel]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-hmvsel'); M.sel=M.sel||{}; if(M.sel[id]) delete M.sel[id]; else M.sel[id]=true; M.done=null; render(); }; });
  on('hmvAll', function(){ gpTap(); var all=(A.bedIds||[]).every(function(b){ return M.sel[b]; }); M.sel={}; if(!all) (A.bedIds||[]).forEach(function(b){ M.sel[b]=true; }); M.done=null; render(); });
  root.querySelectorAll('[data-hmvroomall]').forEach(function(b){ b.onclick=function(){ gpTap(); var rid=b.getAttribute('data-hmvroomall');
    var beds=(A.bedIds||[]).filter(function(x){ var i=idx[x]; return (i ? i.room.id : '?')===rid; }), all=beds.every(function(x){ return M.sel[x]; });
    beds.forEach(function(x){ if(all) delete M.sel[x]; else M.sel[x]=true; }); M.done=null; render(); }; });
  root.querySelectorAll('[data-hmvroom]').forEach(function(b){ b.onclick=function(){ gpTap(); var rid=b.getAttribute('data-hmvroom'); M.room = M.room===rid ? null : rid; render();
    var c=document.querySelector('[data-hmvroomcard="'+rid+'"]'); if(c && c.scrollIntoView) c.scrollIntoView({ block:'nearest' }); }; });
  root.querySelectorAll('[data-hmvgo]').forEach(function(b){ b.onclick=function(){
    var r=H.rooms.filter(function(x){ return x.id===b.getAttribute('data-hmvgo'); })[0]; if(!r) return;
    var free=hmvFree_(H, A, r), moving=(A.bedIds||[]).filter(function(x){ var i=idx[x]; return M.sel[x] && !(i && i.room.id===r.id); }).slice(0, free.length);
    var moves=moving.map(function(from, i){ return { bookingId:A.id, from:from, to:free[i].id }; });
    hmvSend_(moves, moves.length===1 ? gpT('Moved 1 person to {room}',{room:r.name}) : gpT('Moved {n} people to {room}',{n:moves.length, room:r.name}));
  }; });
  // a full room: tap whoever is in a bed — swap one of yours with them, or move them out first to make space
  root.querySelectorAll('[data-hmvtaken]').forEach(function(b){ b.onclick=function(){
    gpTap();
    var v=b.getAttribute('data-hmvtaken').split('|'), O=H.bookings.filter(function(k){ return k.id===v[0]; })[0], bed=v[1]; if(!O) return;
    var picked=(A.bedIds||[]).filter(function(x){ return M.sel[x]; }), ask=document.getElementById('hmvTakenAsk'); if(!ask) return;
    var who=hmvPerson_(O, bed) || O.name, r=idx[bed] && idx[bed].room;
    ask.innerHTML='<div class="card slim hmvAsk"><div class="rowName"><b>'+esc(hospBedWho_(O, bed))+'</b> · '+esc(t('Bed'))+' '+esc(idx[bed] ? idx[bed].bed.label : '')+'</div><div class="hospActions">'+
      (picked.length===1 ? '<button class="btn small" id="hmvSwap">⇄ '+esc(gpT('Swap with {name}',{name:hmvPerson_(A, picked[0]) || A.name}))+'</button>' : '')+
      '<button class="btn ghost small" id="hmvMoveOut">🔀 '+esc(gpT('Move {name} somewhere else',{name:who}))+'</button></div>'+
      (picked.length>1 ? '<p class="hint" style="margin:6px 0 0">'+esc(t('To swap, pick just one of your people first.'))+'</p>' : '')+'</div>';
    var sw=document.getElementById('hmvSwap');
    if(sw) sw.onclick=function(){ hmvSend_([{ bookingId:A.id, from:picked[0], to:bed }], gpT('Swapped with {name}',{name:who})); };
    document.getElementById('hmvMoveOut').onclick=function(){ gpTap(); S.hmv={ id:O.id, sel:{}, room:null, q:'', done:null, back:{ id:A.id, room:r && r.id } }; S.hmv.sel[bed]=true; render(); window.scrollTo(0,0); };
  }; });
}

/* How SR Hospitality works (Dec 2026, Andrew: "I'm very lost in how to use it") — folded on Stays; open state for the visit */
function hospHowHtml_(){
  var row=function(ic, head, body){ return '<div class="hospHowRow"><span class="hospHowIc">'+ic+'</span><div><b>'+esc(head)+'</b><div class="sub" style="margin:2px 0 0">'+esc(body)+'</div></div></div>'; };
  return '<details class="card slim hospHow" id="hospHow"'+(S.hospHowOpen?' open':'')+'><summary>❓ '+esc(t('How SR Hospitality works'))+'</summary>'+
    row('📥', t('Someone asks to stay'), t('Their request waits under “Needs beds” on Stays. Tap ✨ Book it: the app picks beds and puts names in. Check it, then Save.'))+
    row('🛬', t('They arrive'), t('Tap ✓ Arrived on their card. When they go, tap ✓ Left, and their beds are free from that night.'))+
    row('🔀', t('Move people to another room'), t('Tap 🔀 Move people (or 🔀 Move rooms on someone’s card). Pick who moves, then the room. Full room? Tap who is in it to move them out first, or swap.'))+
    row('🟢', t('See who sleeps where'), t('The Beds tab: Free beds shows which rooms have space each night; the Bed board shows every bed on one night.'))+
    row('🔗', t('A guest or speaker wants a room'), t('Tap 🔗 Guest booking link and send it to them. What they fill in comes here as a request.'))+
    row('🏠', t('Rooms and beds'), t('Set up: add or change rooms, beds and who on staff lives where.'))+
    '</details>';
}
