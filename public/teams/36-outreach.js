/* ==================== Outreach Teams: schedules and the ministries directory (Dec 2026, Andrew) ====================
   "For the teams can you add in a tools/resources tab and in it will have ministries with contacts and ministry leaders with
   location and a description of what that ministry is … we create outreach schedules for teams on google calendar … based on
   when the teams are coming and the dates and time we schedule teams with ministries it will also show which ministries are
   available for the teams. kinda like our hospitality system … have the portal teams applications be synced to this … it will
   show like the teams and says schedule not made yet and once the schedule is made, it will show up in the outreach leaders
   app view on the portal" — and: "make it like google calendar like there's recurring and repeating things".
   Two tools on Outreach Teams' My Ministry (Our tools):
     📅 Outreach schedules (orsched) — every team from the Teams Database (portal applications included), "Schedule not made
        yet" until it has one; a team's days one under another, each visit a time with a ministry; a visit can repeat every
        day or every week on chosen days until the team leaves, and one day can be taken out of it. The ministry picker says
        which are free that day and time — from each ministry's weekly times and what other teams have booked — and greys out
        those full, closed or not on that day, as SR Hospitality's bed picker does. Publish puts it on the team's portal.
     📇 Ministries & contacts (ordir) — every ministry on the campus: what it is (jobfocus.js), who leads it, where it is, who
        to call, and the times it can host a team. Staff only; Outreach Teams and admins edit it.
   Server: outreachBoard / outreachSaveMin / outreachSaveSched (api.js "Outreach schedules"); the boot's `outreach` carries the
   published visits for the Calendar (orCalEvents_). */
var OR_DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var OR_ERR={};
function orErrInit_(){ OR_ERR={ not_authorized:t('Only Outreach Teams and admins can change this.'), no_team:t('That team isn’t in the Teams Database any more.'),
  empty:t('Add a visit before publishing.'), too_many:t('That is more than this can hold.'), bad_ministry:t('Pick a ministry.'), busy:t('Someone else was saving — try again.') }; }
function orCampus_(){ return S.me.campus; }
function orHave_(){ return !!(S.or && S.or.data && S.or.data.campus===orCampus_()); }
function orLoad_(){
  S.or=S.or||{};
  if(S.or.loading || orHave_()) return;
  S.or.loading=true; S.or.err='';
  run('outreachBoard',[S.auth.user,S.auth.pin,orCampus_()],function(d){
    S.or.loading=false;
    if(d && d.ok){ d.campus=d.campus||orCampus_(); d.trips=d.trips||[]; d.scheds=d.scheds||{}; d.mins=d.mins||{}; S.or.data=d; } else S.or.err=(d && d.err) || 'failed';   // never ask again on every draw
    render();
  }, function(e){ S.or.loading=false; S.or.err=String(e && e.message || e || 'failed'); render(); });
}
function orAddDays_(iso, n){ var d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function orWd_(iso){ return new Date(iso+'T00:00:00Z').getUTCDay(); }
function orDay_(iso, long){ return new Date(iso+'T00:00:00').toLocaleDateString(CAL_LOC(), long ? { weekday:'long', day:'numeric', month:'long' } : { weekday:'short', day:'numeric', month:'short' }); }
function orRange_(a, b){ return !a ? t('Dates not set yet') : (b && b!==a ? orDay_(a)+' – '+orDay_(b) : orDay_(a)); }
function orTime_(hm){ return typeof calTime_==='function' ? calTime_(hm) : hm; }
function orTimes_(a, b){ return orTime_(a)+'–'+orTime_(b); }
/* the days a visit happens on, between from and to — the server's orOccur_, the same rule (tests/test-outreach.mjs compares them) */
function orOccur_(it, from, to){
  var out=[];
  if(!it || !it.date) return out;
  if(it.freq!=='daily' && it.freq!=='weekly'){ if(it.date>=from && it.date<=to) out.push(it.date); return out; }
  var end=it.until && it.until<to ? it.until : to, skip=it.skip||[], d=it.date, n=0;
  while(d<=end && n++<400){
    if(d>=from && skip.indexOf(d)<0 && (it.freq==='daily' || (it.days||[]).indexOf(orWd_(d))>-1)) out.push(d);
    d=orAddDays_(d,1);
  }
  return out;
}
/* every ministry a team can visit: the campus's, not Campus Leadership's rows and not Outreach Teams itself */
function orMinList_(){
  var deps=getDepartments(orCampus_()), out=[];
  Object.keys(deps).forEach(function(d){ if(d===BL_DEPT) return; Object.keys(deps[d]).forEach(function(m){ if(isTeamsMinistry_(d, m)) return; out.push({ key:d+'|'+m, dept:d, min:m }); }); });
  return out;
}
function orMinName_(key){ var p=String(key).split('|'); return (MIN_EMOJI[p[1]] ? MIN_EMOJI[p[1]]+' ' : '')+t(p[1]||key); }
function orTrip_(id){ return ((S.or.data && S.or.data.trips)||[]).filter(function(x){ return x.id===id; })[0] || null; }
function orSched_(id){ return (S.or.data.scheds||{})[id] || null; }
function orSlotDays_(sl){ return sl.days.map(function(d){ return t(OR_DOW[d]); }).join(', '); }
function orSlotTxt_(sl){ return orSlotDays_(sl)+' · '+orTimes_(sl.from, sl.to)+(sl.cap ? ' · '+gpT('up to {n}',{n:sl.cap}) : ''); }
/* how many people other visits have booked with a ministry on a day, at a time (drafts count too — a draft holds the time) */
function orBooked_(key, date, from, to, skipId){
  var n=0, S2=S.or.data.scheds||{};
  Object.keys(S2).forEach(function(tid){
    var tr=orTrip_(tid); if(tr && tr.status==='cancelled') return;
    (S2[tid].items||[]).forEach(function(it){
      if(it.min!==key || it.id===skipId || !(it.from<to && from<it.to)) return;
      if(orOccur_(it, date, date).length) n+=Number(it.people) || (tr && Number(tr.size)) || 1;
    });
  });
  return n;
}
/* Is a ministry free on a day, at a time, for `need` people? state: free | open (no regular times set — any time) | full |
   closed | notday | nottime, with what to say */
function orAvail_(key, date, from, to, need, skipId){
  var m=(S.or.data.mins||{})[key];
  if(!m || !(m.slots||[]).length){
    var shut0=m && (m.closed||[]).filter(function(c){ return date>=c.from && date<=c.to; })[0];
    return shut0 ? { state:'closed', note:shut0.note||t('Closed that day') } : { state:'open', note:t('No regular times set') };
  }
  var shut=(m.closed||[]).filter(function(c){ return date>=c.from && date<=c.to; })[0];
  if(shut) return { state:'closed', note:shut.note || t('Closed that day') };
  var wd=orWd_(date), day=m.slots.filter(function(sl){ return sl.days.indexOf(wd)>-1; });
  if(!day.length) return { state:'notday', note:gpT('Not on {day}s',{day:t(OR_DOW[wd])})+' · '+m.slots.map(orSlotTxt_).join(' · ') };
  if(!from || !to) return { state:'nottime', slots:day, note:day.map(function(sl){ return orTimes_(sl.from, sl.to); }).join(' · ') };
  var fit=day.filter(function(sl){ return sl.from<=from && to<=sl.to; });
  if(!fit.length) return { state:'nottime', slots:day, note:gpT('Hosts teams {times}',{times:day.map(function(sl){ return orTimes_(sl.from, sl.to); }).join(', ')}) };
  var sl=fit[0];
  if(!sl.cap) return { state:'free', note:orTimes_(sl.from, sl.to) };
  var left=sl.cap-orBooked_(key, date, from, to, skipId);
  if(left<need) return { state:'full', note:left>0 ? gpT('Only {n} places left',{n:left}) : t('Full') };
  return { state:'free', note:gpT('{n} of {cap} places left',{n:left, cap:sl.cap}) };
}
var OR_ST_ORDER={ free:0, open:1, nottime:2, full:3, notday:4, closed:5 };
var OR_ST_ICON={ free:'✓', open:'·', nottime:'🕒', full:'⛔', notday:'—', closed:'🚫' };
function orStatusOf_(id){
  var sc=orSched_(id);
  if(!sc || !(sc.items||[]).length) return sc && sc.pub ? 'pub' : 'none';
  return sc.pub ? (sc.changed ? 'changed' : 'pub') : 'draft';
}
function orStatusChip_(id){
  var st=orStatusOf_(id), sc=orSched_(id), n=sc ? (sc.items||[]).length : 0;
  var txt = st==='none' ? '📅 '+t('Schedule not made yet') : st==='draft' ? '✏️ '+gpT('Draft · {n} visits',{n:n}) : st==='changed' ? '✓ '+t('Published')+' · '+t('changes not published yet') : '✓ '+gpT('Published · {n} visits',{n:n});
  return '<span class="orSt '+st+'" data-orst="'+st+'">'+esc(txt)+'</span>';
}

/* ---------- 📅 Outreach schedules ---------- */
function orSchedHtml_(){
  orErrInit_();
  if(!orHave_()){
    if(S.or && S.or.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(OR_ERR[S.or.err] || t('Couldn’t load the outreach schedules.'))+'</p><button class="btn ghost" id="orRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card" id="orLoading"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  if(S.or.trip && orTrip_(S.or.trip)) return orTeamHtml_(orTrip_(S.or.trip));
  var today=todayStr(), trips=(S.or.data.trips||[]).filter(function(x){ return x.status!=='cancelled'; });
  var coming=trips.filter(function(x){ return !x.to || x.to>=today; }).sort(function(a,b){ if(!a.from) return 1; if(!b.from) return -1; return a.from<b.from?-1:1; });
  var past=trips.filter(function(x){ return x.to && x.to<today; }).sort(function(a,b){ return a.to<b.to?1:-1; }).slice(0,20);
  var none=coming.filter(function(x){ return orStatusOf_(x.id)==='none'; }).length;
  var h='<div class="orPage" id="orSched"><p class="sub" style="margin:0 0 10px">'+esc(t('Every team from the Teams Database and the portal. Plan each team’s days with the ministries — the team sees it on their portal once it is published.'))+'</p>';
  if(none) h+='<p class="orNeed" id="orNeed">📅 '+esc(gpT('{n} teams coming have no schedule yet',{n:none}))+'</p>';
  h+='<h3>'+esc(t('Here now or coming'))+' <small>· '+coming.length+'</small></h3>';
  if(!coming.length) h+='<p class="sub">'+esc(t('No teams coming yet.'))+'</p>';
  h+='<div class="orList">'+coming.map(orTripRowHtml_).join('')+'</div>';
  if(past.length) h+='<details class="orPast"><summary>'+esc(t('Teams that have left'))+' · '+past.length+'</summary><div class="orList">'+past.map(orTripRowHtml_).join('')+'</div></details>';
  return h+'</div>';
}
function orTripRowHtml_(x){
  var today=todayStr(), here=x.from && x.from<=today && (!x.to || x.to>=today);
  return '<button type="button" class="orTrip" data-ortrip="'+esc(x.id)+'"><span class="orTripMain"><b>'+esc(x.name||t('Team'))+'</b>'+
    '<span class="rowSub">'+esc(orRange_(x.from, x.to))+(x.size ? ' · '+esc(gpT('{n} people',{n:x.size})) : '')+(here ? ' · '+esc(t('Here now')) : '')+(x.pending ? ' · ⏳ '+esc(t('Pending')) : '')+'</span></span>'+
    orStatusChip_(x.id)+'</button>';
}
function orTeamHtml_(tr){
  var sc=orSched_(tr.id) || { items:[], note:'' }, can=S.or.data.canEdit, items=sc.items||[];
  var h='<div class="orPage" id="orTeam" data-ortripid="'+esc(tr.id)+'"><button class="linkbtn orBackBtn" id="orBack">← '+esc(t('All teams'))+'</button>';
  h+='<div class="orHead"><h3 style="margin:4px 0 2px">'+esc(tr.name||t('Team'))+'</h3><div class="rowSub">'+esc([tr.org, tr.country].filter(Boolean).join(' · '))+'</div>'+
    '<div class="rowSub">📅 '+esc(orRange_(tr.from, tr.to))+(tr.size ? ' · 👥 '+esc(gpT('{n} people',{n:tr.size})) : '')+(tr.pending ? ' · ⏳ '+esc(t('Pending')) : '')+'</div></div>';
  /* where it stands, and the one button that moves it on */
  var st=orStatusOf_(tr.id);
  h+='<div class="orPubBar '+st+'" id="orPubBar">'+orStatusChip_(tr.id)+
    (sc.pub ? '<span class="hint">'+esc(gpT('Published {date} by {name}',{date:orDay_(String(sc.pub.at).slice(0,10)), name:sc.pub.byName||''}))+'</span>' : '<span class="hint">'+esc(t('The team sees it on their portal once it is published.'))+'</span>');
  if(can){
    if(items.length && (!sc.pub || sc.changed)) h+='<button class="btn small" id="orPublish">📣 '+esc(sc.pub ? t('Publish the changes') : t('Publish to the team’s portal'))+'</button>';
    if(sc.pub) h+='<button class="btn ghost small" id="orUnpublish">'+esc(t('Take it off their portal'))+'</button>';
  }
  h+='</div>';
  if(!tr.from || !tr.to){
    h+='<p class="sub" id="orNoDates">'+esc(t('This team has no dates yet — add them in the Teams Database (or the team adds them on the portal), then plan their days here.'))+'</p>';
  }
  if(can && tr.from && tr.to){
    if(S.or.form) h+=orFormHtml_(tr);
    else h+='<button class="btn" id="orAdd" style="margin-top:0">＋ '+esc(t('Add a visit'))+'</button>';
  }
  if(tr.from && tr.to){
    var look=S.or.look||'week';
    h+='<div class="campusSeg orLook" id="orLook"><button class="campusBtn'+(look==='week'?' on':'')+'" data-orlook="week">📅 '+esc(t('Week'))+'</button><button class="campusBtn'+(look==='list'?' on':'')+'" data-orlook="list">☰ '+esc(t('List'))+'</button></div>';
    h+= look==='list' ? orAgendaHtml_(tr, items, can) : orWeekHtml_(tr, items, can);
  }
  h+='<label class="f" for="orNote">'+esc(t('A note for the team (on their schedule)'))+'</label><textarea id="orNote" rows="2" maxlength="600"'+(can?'':' disabled')+'>'+esc(sc.note||'')+'</textarea>';
  return h+'</div>';
}
/* the team's days, one under another, like a calendar's agenda: each day its visits, a free day said so */
function orAgendaHtml_(tr, items, can){
  var h='<div class="orAgenda" id="orAgenda">', d=tr.from, n=0, inStay={};
  while(d<=tr.to && n++<120){
    var vis=[];
    items.forEach(function(it){ if(orOccur_(it, d, d).length) vis.push(it); });
    vis.sort(function(a,b){ return a.from<b.from?-1:a.from>b.from?1:0; });
    vis.forEach(function(it){ inStay[it.id]=1; });
    h+='<div class="orDay'+(vis.length?'':' free')+'" data-orday="'+d+'"><div class="orDayHead"><b>'+esc(orDay_(d, true))+'</b>'+
      (can ? '<button type="button" class="orDayAdd" data-oradd="'+d+'" aria-label="'+esc(gpT('Add a visit on {day}',{day:orDay_(d)}))+'">＋</button>' : '')+'</div>';
    if(!vis.length) h+='<div class="orFree">'+esc(t('Nothing planned'))+'</div>';
    vis.forEach(function(it){ var m=(S.or.data.mins||{})[it.min]||{};
      h+='<button type="button" class="orVisit" data-orvisit="'+esc(it.id)+'|'+d+'"'+(can?'':' disabled')+'><span class="orVisitTime">'+esc(orTimes_(it.from, it.to))+'</span>'+
        '<span class="orVisitBody"><b>'+esc(orMinName_(it.min))+'</b>'+(it.freq!=='none' ? ' <span class="orRep" title="'+esc(t('Repeats'))+'">🔁</span>' : '')+
        '<span class="rowSub">'+[m.location ? '📍 '+esc(m.location) : '', it.people ? '👥 '+esc(gpT('{n} people',{n:it.people})) : '', it.note ? esc(it.note) : ''].filter(Boolean).join(' · ')+'</span></span></button>';
    });
    h+='</div>';
    d=orAddDays_(d,1);
  }
  var out=items.filter(function(it){ return !inStay[it.id]; });
  if(out.length) h+='<div class="orDay" id="orOutside"><div class="orDayHead"><b>'+esc(t('Outside the team’s dates'))+'</b></div>'+out.map(function(it){
    return '<button type="button" class="orVisit" data-orvisit="'+esc(it.id)+'|'+it.date+'"'+(can?'':' disabled')+'><span class="orVisitTime">'+esc(orDay_(it.date))+'</span><span class="orVisitBody"><b>'+esc(orMinName_(it.min))+'</b></span></button>'; }).join('')+'</div>';
  return h+'</div>';
}
/* ---- the week, like Google Calendar (Dec 2026, Andrew: "make making the schedule like google calendar") ----
   The team's days as columns (Monday to Sunday, ‹ › a week), the hours down the side, each visit a block at its time —
   side by side when two meet. Tap an empty place: a new visit that day at that time. Tap a block: its form. Hold a block
   (a visit that doesn't repeat) and drag it to another day or time: it moves there, in 15-minute steps. */
var OR_HOUR_PX=48;
function orMin_(hm){ var p=String(hm||'0:0').split(':'); return Number(p[0])*60+Number(p[1]||0); }
function orHm_(m){ m=Math.max(0, Math.min(24*60-15, Math.round(m/15)*15)); return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+(m%60)).slice(-2); }
function orMonday_(iso){ var w=orWd_(iso); return orAddDays_(iso, -((w+6)%7)); }
function orWeekStart_(tr){
  var today=todayStr(), base=today<tr.from ? tr.from : today>tr.to ? tr.from : today;
  var w=S.or.wk || orMonday_(base);
  if(w<orMonday_(tr.from)) w=orMonday_(tr.from);
  if(w>orMonday_(tr.to)) w=orMonday_(tr.to);
  return w;
}
function orWeekHtml_(tr, items, can){
  var w0=orWeekStart_(tr), days=[0,1,2,3,4,5,6].map(function(i){ return orAddDays_(w0, i); }), today=todayStr();
  var occ={}, h0=7*60, h1=21*60;
  days.forEach(function(d){
    occ[d]=items.filter(function(it){ return d>=tr.from && d<=tr.to && orOccur_(it, d, d).length; }).sort(function(a,b){ return a.from<b.from?-1:1; });
    occ[d].forEach(function(it){ h0=Math.min(h0, Math.floor(orMin_(it.from)/60)*60); h1=Math.max(h1, Math.ceil(orMin_(it.to)/60)*60); });
  });
  var hours=[]; for(var m=h0; m<h1; m+=60) hours.push(m);
  var H=hours.length*OR_HOUR_PX;
  var h='<div class="orWeekNav"><button class="weekArrow" id="orWkPrev" aria-label="'+esc(t('Previous week'))+'"'+(w0<=orMonday_(tr.from)?' disabled':'')+'>‹</button>'+
    '<div class="calTitle" id="orWkTitle">'+esc(orDay_(days[0])+' – '+orDay_(days[6]))+'</div>'+
    '<button class="weekArrow" id="orWkNext" aria-label="'+esc(t('Next week'))+'"'+(w0>=orMonday_(tr.to)?' disabled':'')+'>›</button></div>';
  if(can) h+='<p class="hint" id="orWkHint">'+esc(t('Tap an empty time to add a visit. Hold a visit and drag it to move it.'))+'</p>';
  h+='<div class="orWeek" id="orWeek" data-orh0="'+h0+'"><div class="orWkHead"><span></span>'+days.map(function(d){
    var inS=d>=tr.from && d<=tr.to;
    return '<span class="'+(inS?'':'out ')+(d===today?'today':'')+'">'+esc(t(OR_DOW[orWd_(d)]))+'<b>'+Number(d.slice(8))+'</b></span>'; }).join('')+'</div>';
  h+='<div class="orWkBody"><div class="orWkHours">'+hours.map(function(m){ return '<span style="height:'+OR_HOUR_PX+'px">'+esc(orTime_(orHm_(m)))+'</span>'; }).join('')+'</div>';
  days.forEach(function(d){
    var inS=d>=tr.from && d<=tr.to, list=occ[d], lanes=[], at=[];
    list.forEach(function(it){   // side by side where two meet
      var a=orMin_(it.from), b=orMin_(it.to), L=0;
      while(lanes[L]!=null && lanes[L]>a) L++;
      lanes[L]=b; at.push(L);
    });
    var nL=Math.max(1, lanes.length);
    h+='<div class="orWkCol'+(inS?'':' out')+(d===today?' today':'')+'" data-orcol="'+d+'"'+(inS && can?' data-orcolcan="1"':'')+' style="height:'+H+'px">';
    list.forEach(function(it, i){
      var top=(orMin_(it.from)-h0)/60*OR_HOUR_PX, ht=Math.max(22, (orMin_(it.to)-orMin_(it.from))/60*OR_HOUR_PX-2);
      var p=String(it.min).split('|');
      h+='<button type="button" class="orBlock'+(it.freq!=='none'?' rep':'')+'" data-orvisit="'+esc(it.id)+'|'+d+'"'+(can && it.freq==='none' ? ' data-ordrag="'+esc(it.id)+'"' : '')+(can?'':' disabled')+
        ' style="top:'+top+'px;height:'+ht+'px;left:calc('+(at[i]*100/nL)+'% + 1px);width:calc('+(100/nL)+'% - 2px)">'+
        '<b>'+esc((MIN_EMOJI[p[1]] ? MIN_EMOJI[p[1]]+' ' : '')+t(p[1]||''))+'</b><span>'+esc(orTime_(it.from))+(it.freq!=='none'?' 🔁':'')+'</span></button>';
    });
    h+='</div>';
  });
  return h+'</div></div>';
}
function orBindWeek_(tr){
  var wk=document.getElementById('orWeek'); if(!wk) return;
  var can=S.or.data.canEdit, h0=Number(wk.getAttribute('data-orh0'))||420;
  var pv=document.getElementById('orWkPrev'), nx=document.getElementById('orWkNext');
  if(pv) pv.onclick=function(){ gpTap(); S.or.wk=orAddDays_(orWeekStart_(tr), -7); render(); };
  if(nx) nx.onclick=function(){ gpTap(); S.or.wk=orAddDays_(orWeekStart_(tr), 7); render(); };
  if(!can) return;
  /* an empty place: a new visit there */
  wk.querySelectorAll('[data-orcolcan]').forEach(function(col){ col.onclick=function(e){
    if(e.target.closest('.orBlock') || Date.now()-(S.or.dragEnd||0)<400) return;
    var r=col.getBoundingClientRect(), m=h0+Math.floor((e.clientY-r.top)/OR_HOUR_PX*2)*30;
    gpTap(); var f=orFormNew_(tr, col.getAttribute('data-orcol')); f.from=orHm_(m); f.to=orHm_(m+60); S.or.form=f; render(); orToForm_(); }; });
  /* hold and drag a visit that doesn't repeat */
  wk.querySelectorAll('[data-ordrag]').forEach(function(bl){
    var st=null;
    var cols=function(){ return Array.prototype.slice.call(wk.querySelectorAll('[data-orcolcan]')); };
    var end=function(save){
      if(!st) return; clearTimeout(st.timer);
      var was=st; st=null; bl.classList.remove('dragging'); bl.style.transform='';
      if(!was.on) return;
      S.or.dragEnd=Date.now();
      if(!save) return;
      var it=((orSched_(tr.id)||{}).items||[]).filter(function(x){ return x.id===bl.getAttribute('data-ordrag'); })[0]; if(!it) return;
      var col=cols().filter(function(c){ var r=c.getBoundingClientRect(); return was.x>=r.left && was.x<r.right; })[0];
      if(!col){ showMsg(t('Drop it on one of the team’s days.')); render(); return; }
      var r=col.getBoundingClientRect(), dur=orMin_(it.to)-orMin_(it.from);
      var top=was.top0+(was.y-was.y0)-r.top, nm=h0+Math.round(top/OR_HOUR_PX*4)*15;
      var y=JSON.parse(JSON.stringify(it)); y.date=col.getAttribute('data-orcol'); y.from=orHm_(nm); y.to=orHm_(nm+dur);
      if(y.date===it.date && y.from===it.from){ render(); return; }
      var items=orItemsWithout_(it.id); items.push(y);
      orSave_(items, 'save', null, function(){ showMsg(gpT('Moved to {day}, {time}',{day:orDay_(y.date), time:orTime_(y.from)})); });
    };
    bl.addEventListener('pointerdown', function(e){
      if(e.button && e.button!==0) return;
      st={ id:e.pointerId, x0:e.clientX, y0:e.clientY, x:e.clientX, y:e.clientY, top0:bl.getBoundingClientRect().top, on:false };
      var me=st;
      st.timer=setTimeout(function(){ if(st!==me) return; me.on=true; bl.classList.add('dragging'); gpTap(); try { bl.setPointerCapture(me.id); } catch(x){} }, e.pointerType==='mouse' ? 120 : 380);
    });
    bl.addEventListener('pointermove', function(e){
      if(!st) return; st.x=e.clientX; st.y=e.clientY;
      if(!st.on){ if(Math.abs(e.clientX-st.x0)+Math.abs(e.clientY-st.y0)>8){ clearTimeout(st.timer); st=null; } return; }
      bl.style.transform='translate('+(st.x-st.x0)+'px,'+(st.y-st.y0)+'px)';
    });
    bl.addEventListener('pointerup', function(){ end(true); });
    bl.addEventListener('pointercancel', function(){ end(false); });
    bl.addEventListener('touchmove', function(e){ if(st && st.on) e.preventDefault(); }, { passive:false });
    bl.addEventListener('click', function(e){ if(Date.now()-(S.or.dragEnd||0)<400){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  });
}
/* ---- the visit form: when, how it repeats, and which ministry (free ones first) ---- */
function orFormNew_(tr, date){ return { id:'', min:'', date:date||tr.from, from:'09:00', to:'11:00', freq:'none', days:[orWd_(date||tr.from)], until:tr.to, skip:[], people:'', note:'', occ:'', q:'' }; }
function orNeed_(f, tr){ return Number(f.people) || Number(tr.size) || 1; }
function orPickHtml_(f, tr){
  var need=orNeed_(f, tr), q=String(f.q||'').trim().toLowerCase();
  var rows=orMinList_().map(function(x){ var a=orAvail_(x.key, f.date, f.from, f.to, need, f.id); return { x:x, a:a }; })
    .filter(function(r){ return !q || (orMinName_(r.x.key)+' '+r.x.min+' '+t(r.x.dept)+' '+r.x.dept).toLowerCase().indexOf(q)>-1 || r.x.key===f.min; })
    .sort(function(a,b){ return (OR_ST_ORDER[a.a.state]-OR_ST_ORDER[b.a.state]) || 0; });
  var free=rows.filter(function(r){ return r.a.state==='free'; }).length;
  var h='<div class="orPick" id="orPick"><div class="orPickHead">'+esc(gpT('Free at that time: {n}',{n:free}))+'</div>';
  rows.forEach(function(r){
    var on=r.x.key===f.min, off=r.a.state==='full' || r.a.state==='closed' || r.a.state==='notday';
    h+='<div class="orPickRow '+r.a.state+(on?' on':'')+'"><button type="button" class="orPickBtn" data-orfmin="'+esc(r.x.key)+'"'+(off && !on ? ' disabled' : '')+' aria-pressed="'+on+'">'+
      '<span class="orPickIc" aria-hidden="true">'+(on ? '✓' : OR_ST_ICON[r.a.state])+'</span><span><b>'+esc(orMinName_(r.x.key))+'</b><span class="rowSub">'+esc(t(r.x.dept))+' · '+esc(r.a.note||'')+'</span></span></button>'+
      (r.a.state==='nottime' ? '<span class="orSlotChips">'+(r.a.slots||[]).map(function(sl){ return '<button type="button" class="chip orSlotChip" data-orfslot="'+esc(r.x.key+'|'+sl.from+'|'+sl.to)+'">'+esc(orTimes_(sl.from, sl.to))+'</button>'; }).join('')+'</span>' : '')+'</div>';
  });
  if(!rows.length) h+='<p class="sub">'+esc(t('No ministry by that name.'))+'</p>';
  return h+'</div>';
}
/* a repeating visit: the days it lands on that are full or closed, with one tap to leave them out */
function orConflictsHtml_(f, tr){
  if(!f.min || f.freq==='none') return '<div id="orConf"></div>';
  var it={ date:f.date, freq:f.freq, days:f.days, until:f.until||tr.to, skip:[] }, need=orNeed_(f, tr), bad=[], days=orOccur_(it, tr.from, tr.to);
  days.forEach(function(d){ if(f.skip.indexOf(d)>-1) return; var a=orAvail_(f.min, d, f.from, f.to, need, f.id); if(a.state==='full' || a.state==='closed' || a.state==='notday' || a.state==='nottime') bad.push({ d:d, a:a }); });
  var h='<div id="orConf" class="orConf"><div class="hint">🔁 '+esc(gpT('{n} days',{n:days.filter(function(d){ return f.skip.indexOf(d)<0; }).length}))+': '+
    esc(days.filter(function(d){ return f.skip.indexOf(d)<0; }).map(function(d){ return orDay_(d); }).join(', '))+'</div>';
  if(bad.length) h+='<div class="orBad">⚠️ '+bad.map(function(b){ return esc(orDay_(b.d)+' — '+(b.a.state==='full' ? t('full') : b.a.state==='closed' ? t('closed') : b.a.state==='notday' ? t('not that day') : t('not at that time'))); }).join(' · ')+
    ' <button type="button" class="linkbtn" id="orSkipBad">'+esc(t('Leave these days out'))+'</button></div>';
  if(f.skip.length) h+='<div class="hint orSkipped">'+esc(t('Left out:'))+' '+f.skip.map(function(d){ return '<button type="button" class="chip" data-orunskip="'+d+'">'+esc(orDay_(d))+' ↩</button>'; }).join(' ')+'</div>';
  return h+'</div>';
}
function orFormHtml_(tr){
  var f=S.or.form, isNew=!f.id;
  var h='<div class="card orForm" id="orForm"><h4 style="margin:0 0 8px">'+esc(isNew ? t('New visit') : t('Change this visit'))+'</h4>'+
    '<label class="f">'+esc(t('Day'))+'<input type="date" id="orfDate" value="'+esc(f.date)+'" min="'+esc(tr.from)+'" max="'+esc(tr.to)+'"></label>'+
    '<div class="orTwo"><label class="f">'+esc(t('From'))+'<input type="time" id="orfFrom" value="'+esc(f.from)+'"></label><label class="f">'+esc(t('To'))+'<input type="time" id="orfTo" value="'+esc(f.to)+'"></label></div>'+
    '<label class="f">'+esc(t('Repeat'))+'</label><div class="chips orFreq">'+[['none',t('Does not repeat')],['daily',t('Every day')],['weekly',t('Every week on…')]].map(function(x){
      return '<button type="button" class="chip'+(f.freq===x[0]?' on':'')+'" data-orfreq="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>';
  if(f.freq==='weekly') h+='<div class="chips orDays">'+[1,2,3,4,5,6,0].map(function(d){ return '<button type="button" class="chip'+(f.days.indexOf(d)>-1?' on':'')+'" data-orfday="'+d+'">'+esc(t(OR_DOW[d]))+'</button>'; }).join('')+'</div>';
  if(f.freq!=='none') h+='<label class="f">'+esc(t('Until'))+'<input type="date" id="orfUntil" value="'+esc(f.until||tr.to)+'" min="'+esc(f.date)+'" max="'+esc(tr.to)+'"></label>';
  h+='<label class="f" for="orfFind">'+esc(t('Which ministry'))+'</label><input type="search" id="orfFind" placeholder="'+esc(t('Search a ministry'))+'" value="'+esc(f.q||'')+'" autocomplete="off">'+orPickHtml_(f, tr)+orConflictsHtml_(f, tr);
  h+='<div class="orTwo"><label class="f">'+esc(t('How many going'))+'<input type="number" inputmode="numeric" min="1" id="orfPeople" value="'+esc(String(f.people||''))+'" placeholder="'+esc(String(tr.size||''))+'"></label></div>'+
    '<label class="f" for="orfNote">'+esc(t('Note'))+'</label><textarea id="orfNote" rows="2" maxlength="300" placeholder="'+esc(t('What to bring, who meets them…'))+'">'+esc(f.note||'')+'</textarea>';
  if(!isNew && f.freq!=='none') h+='<p class="hint">'+esc(t('Changes apply to every day of this visit. To change one day, leave it out and add it on its own.'))+'</p>';
  h+='<div class="orBtns"><button class="btn" id="orfSave">'+esc(isNew ? t('Add this visit') : t('Save'))+'</button><button class="btn ghost" id="orfCancel">'+esc(t('Cancel'))+'</button></div>';
  if(!isNew) h+='<div class="orBtns">'+(f.freq!=='none' && f.occ ? '<button class="linkbtn" id="orfDelDay">'+esc(gpT('Take out {day} only',{day:orDay_(f.occ)}))+'</button>' : '')+
    '<button class="linkbtn teamDelete" id="orfDel">'+esc(f.freq!=='none' ? t('Remove every day of this visit') : t('Remove this visit'))+'</button></div>';
  return h+'</div>';
}
function orPickRefresh_(){
  var tr=orTrip_(S.or.trip), f=S.or.form; if(!tr || !f) return;
  var p=document.getElementById('orPick'), c=document.getElementById('orConf');
  if(p) p.outerHTML=orPickHtml_(f, tr); if(c) c.outerHTML=orConflictsHtml_(f, tr);
  orBindPick_();
}
function orSave_(items, action, note, done){
  var tid=S.or.trip, sc=orSched_(tid)||{};
  if(S.busy) return; S.busy=true;
  run('outreachSaveSched',[S.auth.user,S.auth.pin,orCampus_(),tid,{ items:items, note:note!=null ? note : (sc.note||'') },action||'save'],function(d){
    S.busy=false;
    if(d && d.ok){ S.or.data=d; orFollowTeamsDb_(d); if(done) done(); render(); }
    else showMsg(OR_ERR[d && d.err] || t('Could not save — try again.'));
  }, function(){ S.busy=false; showMsg(t('Could not save — try again.')); });
}
/* the Teams Database's cards follow at once (they read the same map getTeamTrips sends) */
function orFollowTeamsDb_(d){
  var c=S.teamTrips && S.teamTrips[d.campus]; if(!c) return;
  var o={}; Object.keys(d.scheds||{}).forEach(function(k){ var sc=d.scheds[k]; o[k]={ n:(sc.items||[]).length, pub:!!sc.pub, changed:!!sc.changed }; }); c.outreach=o;
}
function orItemsWithout_(id){ var sc=orSched_(S.or.trip); return ((sc && sc.items)||[]).filter(function(x){ return x.id!==id; }); }
function orBindPick_(){
  var f=S.or.form; if(!f) return;
  document.querySelectorAll('[data-orfmin]').forEach(function(b){ b.onclick=function(){ gpTap(); f.min=b.getAttribute('data-orfmin'); orPickRefresh_(); }; });
  document.querySelectorAll('[data-orfslot]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-orfslot').split('|'); f.min=p[0]+'|'+p[1]; f.from=p[2]; f.to=p[3];
    var a=document.getElementById('orfFrom'), z=document.getElementById('orfTo'); if(a) a.value=f.from; if(z) z.value=f.to; orPickRefresh_(); }; });
  var sk=document.getElementById('orSkipBad');
  if(sk) sk.onclick=function(){ var tr=orTrip_(S.or.trip), need=orNeed_(f, tr);
    orOccur_({ date:f.date, freq:f.freq, days:f.days, until:f.until||tr.to, skip:[] }, tr.from, tr.to).forEach(function(d){ var a=orAvail_(f.min, d, f.from, f.to, need, f.id); if(a.state!=='free' && a.state!=='open' && f.skip.indexOf(d)<0) f.skip.push(d); });
    f.skip.sort(); orPickRefresh_(); };
  document.querySelectorAll('[data-orunskip]').forEach(function(b){ b.onclick=function(){ var d=b.getAttribute('data-orunskip'); f.skip=f.skip.filter(function(x){ return x!==d; }); orPickRefresh_(); }; });
}
function bindOutreach_(){
  if(!document.getElementById('orSched') && !document.getElementById('orTeam') && !document.getElementById('orLoading') && !document.getElementById('orDir') && !document.getElementById('orToday') && !document.getElementById('orRetry')) return;
  orErrInit_();
  if(!orHave_() && !(S.or && S.or.err)) orLoad_();
  var rt=document.getElementById('orRetry'); if(rt) rt.onclick=function(){ S.or.err=''; S.or.data=null; orLoad_(); render(); };
  document.querySelectorAll('[data-ortrip]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.trip=b.getAttribute('data-ortrip'); S.or.form=null;
    if(b.hasAttribute('data-orgo')){ S.mmTab='orsched'; } render(); window.scrollTo(0,0); }; });
  var bk=document.getElementById('orBack'); if(bk) bk.onclick=function(){ S.or.trip=''; S.or.form=null; render(); };
  bindOrDir_();
  var tr=S.or && S.or.trip && orHave_() && orTrip_(S.or.trip); if(!tr) return;
  var add=document.getElementById('orAdd'); if(add) add.onclick=function(){ gpTap(); S.or.form=orFormNew_(tr); render(); orToForm_(); };
  document.querySelectorAll('[data-orlook]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.look=b.getAttribute('data-orlook'); render(); }; });
  orBindWeek_(tr);
  document.querySelectorAll('[data-oradd]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.form=orFormNew_(tr, b.getAttribute('data-oradd')); render(); orToForm_(); }; });
  document.querySelectorAll('[data-orvisit]').forEach(function(b){ b.onclick=function(){
    var p=b.getAttribute('data-orvisit').split('|'), it=((orSched_(tr.id)||{}).items||[]).filter(function(x){ return x.id===p[0]; })[0]; if(!it) return; gpTap();
    S.or.form=Object.assign({ q:'', occ:p[1] }, JSON.parse(JSON.stringify(it))); if(!S.or.form.people) S.or.form.people=''; if(!S.or.form.days.length) S.or.form.days=[orWd_(it.date)]; if(!S.or.form.until) S.or.form.until=tr.to;
    render(); orToForm_(); }; });
  var note=document.getElementById('orNote');
  if(note && !note.disabled) note.onchange=function(){ var sc=orSched_(tr.id)||{ items:[] }; orSave_(sc.items||[], 'save', note.value, function(){ showMsg(t('Saved')); }); };
  var pub=document.getElementById('orPublish');
  if(pub) pub.onclick=function(){ var sc=orSched_(tr.id); if(!sc) return; if(!gpAsk_(gpT('Publish {team}’s schedule? They will see it on their portal.',{team:tr.name||t('the team')}))) return;
    orSave_(sc.items, 'publish', null, function(){ if(typeof gpConfetti==='function') gpConfetti(); showMsg(t('Published — the team can see it now')); }); };
  var unp=document.getElementById('orUnpublish');
  if(unp) unp.onclick=function(){ var sc=orSched_(tr.id); if(!sc) return; if(!gpAsk_(t('Take the schedule off the team’s portal? You can publish it again.'))) return;
    orSave_(sc.items, 'unpublish', null, function(){ showMsg(t('Taken off the portal')); }); };
  var f=S.or.form; if(!f) return;
  var val=function(id){ var el=document.getElementById(id); return el ? el.value : ''; };
  var dt=document.getElementById('orfDate'); if(dt) dt.onchange=function(){ if(!dt.value) return; f.date=dt.value; if(f.freq==='weekly' && f.days.length<=1) f.days=[orWd_(f.date)]; if(f.until && f.until<f.date) f.until=f.date; render(); };
  ['orfFrom','orfTo'].forEach(function(id){ var el=document.getElementById(id); if(el) el.onchange=function(){ f[id==='orfFrom'?'from':'to']=el.value; orPickRefresh_(); }; });
  var un=document.getElementById('orfUntil'); if(un) un.onchange=function(){ f.until=un.value; orPickRefresh_(); };
  document.querySelectorAll('[data-orfreq]').forEach(function(b){ b.onclick=function(){ gpTap(); f.freq=b.getAttribute('data-orfreq'); if(f.freq==='weekly' && !f.days.length) f.days=[orWd_(f.date)]; render(); }; });
  document.querySelectorAll('[data-orfday]').forEach(function(b){ b.onclick=function(){ var d=Number(b.getAttribute('data-orfday')), i=f.days.indexOf(d); if(i>-1){ if(f.days.length>1) f.days.splice(i,1); } else f.days.push(d); render(); }; });
  var fd=document.getElementById('orfFind'); if(fd) fd.oninput=function(){ f.q=fd.value; var p=document.getElementById('orPick'); if(p){ p.outerHTML=orPickHtml_(f, tr); orBindPick_(); } };
  var pp=document.getElementById('orfPeople'); if(pp) pp.oninput=function(){ f.people=pp.value; };
  var nt=document.getElementById('orfNote'); if(nt) nt.oninput=function(){ f.note=nt.value; };
  orBindPick_();
  var cn=document.getElementById('orfCancel'); if(cn) cn.onclick=function(){ S.or.form=null; render(); };
  var sv=document.getElementById('orfSave');
  if(sv) sv.onclick=function(){
    f.from=val('orfFrom')||f.from; f.to=val('orfTo')||f.to; f.note=val('orfNote'); f.people=val('orfPeople');
    if(!f.min){ showMsg(t('Pick a ministry.')); return; }
    if(!(f.from && f.to && f.to>f.from)){ showMsg(t('The end time must be after the start.')); return; }
    var it={ id:f.id||'', min:f.min, date:f.date, from:f.from, to:f.to, freq:f.freq, days:f.freq==='weekly' ? f.days.slice() : [], until:f.freq==='none' ? '' : (f.until||tr.to),
      skip:f.freq==='none' ? [] : f.skip.slice(), people:Number(f.people)||0, note:f.note };
    var items=orItemsWithout_(f.id); items.push(it);
    orSave_(items, 'save', null, function(){ S.or.form=null; showMsg(t('Visit saved')); });
  };
  var del=document.getElementById('orfDel');
  if(del) del.onclick=function(){ if(!gpAsk_(f.freq!=='none' ? t('Remove every day of this visit?') : t('Remove this visit?'))) return;
    orSave_(orItemsWithout_(f.id), 'save', null, function(){ S.or.form=null; showMsg(t('Visit removed')); }); };
  var dd=document.getElementById('orfDelDay');
  if(dd) dd.onclick=function(){ var items=((orSched_(tr.id)||{}).items||[]).map(function(x){ if(x.id!==f.id) return x; var y=JSON.parse(JSON.stringify(x)); y.skip=(y.skip||[]).concat([f.occ]).sort(); return y; });
    orSave_(items, 'save', null, function(){ S.or.form=null; showMsg(t('That day is taken out')); }); };
}
function orToForm_(){ setTimeout(function(){ var el=document.getElementById('orForm'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start', behavior:'smooth' }); }, 30); }

/* ---------- Outreach Teams' Today: the teams coming that still need a schedule ---------- */
function orTodayHtml_(){
  if(!orHave_()) return '<div id="orToday" class="orTodayWait"></div>';
  var today=todayStr(), soon=orAddDays_(today, 60);
  var need=(S.or.data.trips||[]).filter(function(x){ return x.status!=='cancelled' && x.from && x.to>=today && x.from<=soon && orStatusOf_(x.id)!=='pub' && orStatusOf_(x.id)!=='changed'; })
    .sort(function(a,b){ return a.from<b.from?-1:1; });
  var h='<div class="card" id="orToday"><h3 style="margin-top:0">📅 '+esc(t('Outreach schedules'))+'</h3>';
  if(!need.length) return h+'<p class="sub" style="margin:0">'+esc(t('Every team coming in the next two months has a published schedule.'))+'</p></div>';
  h+='<p class="sub" style="margin:0 0 8px">'+esc(gpT('{n} teams coming in the next two months still need a published schedule',{n:need.length}))+'</p><div class="orList">';
  return h+need.slice(0,6).map(function(x){ return orTripRowHtml_(x).replace('data-ortrip=', 'data-orgo data-ortrip='); }).join('')+'</div></div>';
}

/* ---------- 📇 Ministries & contacts ---------- */
function orDirHtml_(){
  orErrInit_();
  if(!orHave_()){
    if(S.or && S.or.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(OR_ERR[S.or.err] || t('Couldn’t load the ministries.'))+'</p><button class="btn ghost" id="orRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card" id="orLoading"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var can=S.or.data.canEdit, depts=[];
  var h='<div class="orPage" id="orDir"><p class="sub" style="margin:0 0 8px">'+esc(t('Every ministry on the campus: what it does, who leads it, where it is, who to call and when it can host a team. For staff only — teams never see the contacts.'))+'</p>'+
    '<input type="search" id="orDirFind" placeholder="'+esc(t('Search a ministry, a person or a place'))+'" value="'+esc(S.or.dirQ||'')+'" autocomplete="off">';
  orMinList_().forEach(function(x){ if(depts.indexOf(x.dept)<0) depts.push(x.dept); });
  depts.forEach(function(d){
    h+='<section class="orDirDept" data-ordirdept="'+esc(d)+'"><h3>'+esc(t(d))+'</h3>';
    orMinList_().filter(function(x){ return x.dept===d; }).forEach(function(x){
      h+=(S.or.dirEdit && S.or.dirEdit.key===x.key) ? orDirFormHtml_(x) : orDirCardHtml_(x, can);
    });
    h+='</section>';
  });
  return h+'<p class="sub" id="orDirNone" hidden>'+esc(t('No ministry by that name.'))+'</p></div>';
}
function orDirCardHtml_(x, can){
  var m=(S.or.data.mins||{})[x.key]||{}, leaders=ministryLeaders_(orCampus_(), x.dept, x.min), focus=typeof jobFocus==='function' ? jobFocus(x.dept, x.min) : '';
  var today=todayStr(), closed=(m.closed||[]).filter(function(c){ return c.to>=today; });
  var text=[orMinName_(x.key), x.min, x.dept, t(x.dept), m.location||'', (m.contacts||[]).map(function(c){ return c.name+' '+c.phone; }).join(' '), leaders.map(function(p){ return p.name; }).join(' ')].join(' ').toLowerCase();
  var h='<article class="orDirCard" data-ordir="'+esc(x.key)+'" data-ordirtext="'+esc(text)+'"><div class="orDirTop"><b>'+esc(orMinName_(x.key))+'</b>'+
    (can ? '<button type="button" class="linkbtn" data-ordiredit="'+esc(x.key)+'">'+esc(t('Edit'))+'</button>' : '')+'</div>';
  h+='<div class="orDirLine">👑 '+(leaders.length ? leaders.map(function(p){ return esc(p.name); }).join(', ') : '<span class="hint">'+esc(t('No leader set'))+'</span>')+'</div>';
  h+='<div class="orDirLine">📍 '+(m.location ? esc(m.location) : '<span class="hint">'+esc(t('Location not set'))+'</span>')+'</div>';
  (m.contacts||[]).forEach(function(c){ var tel=String(c.phone||'').replace(/[^\d+]/g,'');
    h+='<div class="orDirLine">📞 '+esc(c.name||'')+(c.phone ? ' · '+(tel ? '<a href="tel:'+esc(tel)+'">'+esc(c.phone)+'</a>' : esc(c.phone)) : '')+(c.note ? ' <span class="hint">· '+esc(c.note)+'</span>' : '')+'</div>'; });
  if((m.slots||[]).length) h+='<div class="orDirLine">🕒 '+esc(t('Can host teams:'))+' '+m.slots.map(function(sl){ return esc(orSlotTxt_(sl)); }).join(' · ')+'</div>';
  if(closed.length) h+='<div class="orDirLine">🚫 '+esc(t('Closed:'))+' '+closed.map(function(c){ return esc(orRange_(c.from, c.to)+(c.note ? ' ('+c.note+')' : '')); }).join(' · ')+'</div>';
  if(m.about) h+='<p class="orDirAbout">'+esc(m.about)+'</p>';
  if(focus) h+='<details class="orDirFocus"><summary>'+esc(t('What this ministry does'))+'</summary><p>'+esc(t(focus))+'</p></details>';
  return h+'</article>';
}
function orDirFormHtml_(x){
  var f=S.or.dirEdit.rec;
  var h='<article class="orDirCard orDirForm" id="orDirForm" data-ordir="'+esc(x.key)+'"><b>'+esc(orMinName_(x.key))+'</b>'+
    '<label class="f">'+esc(t('Where it is'))+'<input id="ordLoc" maxlength="120" value="'+esc(f.location||'')+'" placeholder="'+esc(t('A place, a village, a building…'))+'"></label>'+
    '<label class="f">'+esc(t('A note for staff'))+'<textarea id="ordAbout" rows="2" maxlength="600">'+esc(f.about||'')+'</textarea></label>'+
    '<label class="f">'+esc(t('Contacts'))+'</label>';
  f.contacts.forEach(function(c, i){ h+='<div class="orRow"><input data-ordc="'+i+'|name" maxlength="60" value="'+esc(c.name||'')+'" placeholder="'+esc(t('Name'))+'"><input data-ordc="'+i+'|phone" maxlength="40" inputmode="tel" value="'+esc(c.phone||'')+'" placeholder="'+esc(t('Phone'))+'">'+
    '<input data-ordc="'+i+'|note" maxlength="80" value="'+esc(c.note||'')+'" placeholder="'+esc(t('Role, Telegram…'))+'"><button type="button" class="linkbtn" data-ordcx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'; });
  if(f.contacts.length<8) h+='<button type="button" class="linkbtn" id="ordAddC">＋ '+esc(t('Add a contact'))+'</button>';
  h+='<label class="f">'+esc(t('When it can host a team (every week)'))+'</label>';
  f.slots.forEach(function(sl, i){
    h+='<div class="orSlotEd"><div class="chips">'+[1,2,3,4,5,6,0].map(function(d){ return '<button type="button" class="chip'+(sl.days.indexOf(d)>-1?' on':'')+'" data-ords="'+i+'|'+d+'">'+esc(t(OR_DOW[d]))+'</button>'; }).join('')+'</div>'+
      '<div class="orRow"><input type="time" data-ordst="'+i+'|from" value="'+esc(sl.from||'')+'"><input type="time" data-ordst="'+i+'|to" value="'+esc(sl.to||'')+'">'+
      '<input type="number" inputmode="numeric" min="0" data-ordcap="'+i+'" value="'+esc(sl.cap ? String(sl.cap) : '')+'" placeholder="'+esc(t('How many'))+'"><button type="button" class="linkbtn" data-ordsx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div></div>';
  });
  h+='<button type="button" class="linkbtn" id="ordAddS">＋ '+esc(t('Add a time'))+'</button><p class="hint">'+esc(t('How many: the most people it can take at once. Leave it empty for no limit.'))+'</p>';
  h+='<label class="f">'+esc(t('Days it is closed'))+'</label>';
  f.closed.forEach(function(c, i){ h+='<div class="orRow"><input type="date" data-ordx="'+i+'|from" value="'+esc(c.from||'')+'"><input type="date" data-ordx="'+i+'|to" value="'+esc(c.to||'')+'">'+
    '<input data-ordx="'+i+'|note" maxlength="80" value="'+esc(c.note||'')+'" placeholder="'+esc(t('Why'))+'"><button type="button" class="linkbtn" data-ordxx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'; });
  h+='<button type="button" class="linkbtn" id="ordAddX">＋ '+esc(t('Add days it is closed'))+'</button>';
  return h+'<div class="orBtns"><button class="btn" id="ordSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="ordCancel">'+esc(t('Cancel'))+'</button></div></article>';
}
function orDirFilter_(){
  var q=String(S.or.dirQ||'').trim().toLowerCase(), any=false;
  document.querySelectorAll('#orDir .orDirDept').forEach(function(sec){
    var shown=0;
    sec.querySelectorAll('.orDirCard').forEach(function(c){ var hit=!q || c.id==='orDirForm' || String(c.getAttribute('data-ordirtext')||'').indexOf(q)>-1 || t(String(sec.getAttribute('data-ordirdept')||'')+'').toLowerCase().indexOf(q)>-1; c.hidden=!hit; if(hit) shown++; });
    sec.hidden=!shown; if(shown) any=true;
  });
  var no=document.getElementById('orDirNone'); if(no) no.hidden=any;
}
function bindOrDir_(){
  if(!document.getElementById('orDir')) return;
  var fd=document.getElementById('orDirFind'); if(fd){ fd.oninput=function(){ S.or.dirQ=fd.value; orDirFilter_(); }; }
  orDirFilter_();
  document.querySelectorAll('[data-ordiredit]').forEach(function(b){ b.onclick=function(){ gpTap(); var key=b.getAttribute('data-ordiredit'), m=(S.or.data.mins||{})[key]||{};
    S.or.dirEdit={ key:key, rec:{ location:m.location||'', about:m.about||'', contacts:JSON.parse(JSON.stringify(m.contacts||[])), slots:JSON.parse(JSON.stringify(m.slots||[])), closed:JSON.parse(JSON.stringify(m.closed||[])) } };
    render(); setTimeout(function(){ var el=document.getElementById('orDirForm'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start' }); }, 30); }; });
  var E=S.or.dirEdit; if(!E || !document.getElementById('orDirForm')) return;
  var f=E.rec, keep=function(){ var l=document.getElementById('ordLoc'), a=document.getElementById('ordAbout'); if(l) f.location=l.value; if(a) f.about=a.value; };
  document.querySelectorAll('[data-ordc]').forEach(function(inp){ inp.oninput=function(){ var p=inp.getAttribute('data-ordc').split('|'); f.contacts[+p[0]][p[1]]=inp.value; }; });
  document.querySelectorAll('[data-ordcx]').forEach(function(b){ b.onclick=function(){ keep(); f.contacts.splice(+b.getAttribute('data-ordcx'),1); render(); }; });
  var ac=document.getElementById('ordAddC'); if(ac) ac.onclick=function(){ keep(); f.contacts.push({ name:'', phone:'', note:'' }); render(); };
  document.querySelectorAll('[data-ords]').forEach(function(b){ b.onclick=function(){ keep(); var p=b.getAttribute('data-ords').split('|'), sl=f.slots[+p[0]], d=+p[1], i=sl.days.indexOf(d); if(i>-1) sl.days.splice(i,1); else sl.days.push(d); render(); }; });
  document.querySelectorAll('[data-ordst]').forEach(function(inp){ inp.onchange=function(){ var p=inp.getAttribute('data-ordst').split('|'); f.slots[+p[0]][p[1]]=inp.value; }; });
  document.querySelectorAll('[data-ordcap]').forEach(function(inp){ inp.oninput=function(){ f.slots[+inp.getAttribute('data-ordcap')].cap=Number(inp.value)||0; }; });
  document.querySelectorAll('[data-ordsx]').forEach(function(b){ b.onclick=function(){ keep(); f.slots.splice(+b.getAttribute('data-ordsx'),1); render(); }; });
  var as=document.getElementById('ordAddS'); if(as) as.onclick=function(){ keep(); f.slots.push({ days:[], from:'15:00', to:'17:00', cap:0 }); render(); };
  document.querySelectorAll('[data-ordx]').forEach(function(inp){ inp.onchange=inp.oninput=function(){ var p=inp.getAttribute('data-ordx').split('|'); f.closed[+p[0]][p[1]]=inp.value; }; });
  document.querySelectorAll('[data-ordxx]').forEach(function(b){ b.onclick=function(){ keep(); f.closed.splice(+b.getAttribute('data-ordxx'),1); render(); }; });
  var ax=document.getElementById('ordAddX'); if(ax) ax.onclick=function(){ keep(); var d=todayStr(); f.closed.push({ from:d, to:d, note:'' }); render(); };
  var cn=document.getElementById('ordCancel'); if(cn) cn.onclick=function(){ S.or.dirEdit=null; render(); };
  var sv=document.getElementById('ordSave');
  if(sv) sv.onclick=function(){ keep();
    var bad=f.slots.filter(function(sl){ return !sl.days.length || !sl.from || !sl.to || sl.to<=sl.from; });
    if(bad.length){ showMsg(t('Each time needs a day, and an end after its start.')); return; }
    if(S.busy) return; S.busy=true;
    run('outreachSaveMin',[S.auth.user,S.auth.pin,orCampus_(),E.key,f],function(d){ S.busy=false;
      if(d && d.ok){ S.or.data=d; S.or.dirEdit=null; showMsg(t('Saved')); render(); } else showMsg(OR_ERR[d && d.err] || t('Could not save — try again.')); },
      function(){ S.busy=false; showMsg(t('Could not save — try again.')); });
  };
}

/* ---------- the Calendar: the visits booked with my ministries (or, for Outreach Teams, every visit) ---------- */
function orCalEvents_(from, to){
  var O=S.outreach; if(!O || !O.visits || S.student) return [];
  return O.visits.filter(function(v){ return v.date>=from && v.date<=to; }).map(function(v){
    return { cal:'outreach', calName:t('Team visits'), color:'lavender', title:v.team+' · '+t(v.ministry), where:v.location||'', notes:v.note||'',
      date:v.date, time:v.from, endTime:v.to, allDay:false, endDate:'' };
  });
}
/* a team's card in the Teams Database: where its outreach schedule stands, and a way to it */
function orTeamCardLine_(tr, campus){
  var c=S.teamTrips && S.teamTrips[campus], o=c && c.outreach ? c.outreach[tr.id] : null;
  if(!c || !c.canEdit || tr.status==='cancelled') return '';
  var st = !o || !o.n ? 'none' : o.pub ? (o.changed ? 'changed' : 'pub') : 'draft';
  var txt = st==='none' ? '📅 '+t('Schedule not made yet') : st==='draft' ? '✏️ '+gpT('Draft · {n} visits',{n:o.n}) : st==='changed' ? '✓ '+t('Published')+' · '+t('changes not published yet') : '✓ '+gpT('Published · {n} visits',{n:o.n});
  return '<button type="button" class="orSt '+st+' orCardLine" data-orschedgo="'+esc(tr.id)+'">'+esc(txt)+' ›</button>';
}
function bindOrTeamCards_(){
  document.querySelectorAll('[data-orschedgo]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); gpTap();
    S.or=S.or||{}; S.or.trip=b.getAttribute('data-orschedgo'); S.or.form=null;
    S.view='ministry'; S.mmBrowseDept=TEAM_DEPT; S.mmBrowseMinistry=TEAM_MIN; S.mmTab='orsched'; render(); window.scrollTo(0,0); }; });
}
