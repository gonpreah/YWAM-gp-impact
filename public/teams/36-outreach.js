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
   Server: outreachBoard / outreachSaveMin / outreachSaveList / outreachSaveSched (api.js "Outreach schedules"); the boot's
   `outreach` carries the published visits for the Calendar (orCalEvents_).
   The ministries are Outreach Teams' own list (Dec 2026, after the leadership meeting): Base ministries and Outside ministries,
   added, renamed or taken off by hand — not the base's whole taxonomy. And 📅 Plan all teams (orPlanHtml_): every team's
   visits in one week, ministry by ministry — which teams meet where, what is over its places, and who is free. */
var OR_DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var OR_ERR={};
function orErrInit_(){ OR_ERR={ not_authorized:t('Only Outreach Teams and admins can change this.'), no_team:t('That team isn’t in the Teams Database any more.'),
  empty:t('Add a visit before publishing.'), too_many:t('That is more than this can hold.'), bad_ministry:t('Pick a ministry.'), busy:t('Someone else was saving — try again.'),
  empty_list:t('Keep at least one ministry on the list.'), bad_list:t('Could not save — try again.') }; }
var OR_GROUPS=['base','outside'];
/* the week at the base every team lives by — meals, chores, base worship, intercession, Community Night (Dec 2026, Andrew):
   already on every team's schedule, greyed; changed in one place (🔁 Every week at the base) */
function orRhythm_(){ return (S.or.data && S.or.data.rhythm) || []; }
function orRhythmOn_(date){ var wd=orWd_(date); return orRhythm_().filter(function(r){ return r.days.indexOf(wd)>-1; }).slice().sort(function(a,b){ return a.from<b.from?-1:1; }); }
function orRhythmDays_(r){ var d=r.days.slice().sort(function(a,b){ return ((a+6)%7)-((b+6)%7); }), wk=[1,2,3,4,5];
  if(d.length===5 && wk.every(function(x){ return d.indexOf(x)>-1; })) return t('Mon–Fri');
  if(d.length===7) return t('Every day');
  return d.map(function(x){ return t(OR_DOW[x]); }).join(', '); }
/* the rhythm a visit runs into, on the days it happens */
function orRhythmHits_(dates, from, to){
  var hit=[], seen={};
  if(!from || !to) return hit;
  dates.forEach(function(d){ orRhythmOn_(d).forEach(function(r){ if(r.from<to && from<r.to && !seen[r.id]){ seen[r.id]=1; hit.push(r); } }); });
  return hit;
}
function orGroupName_(g){ return g==='outside' ? t('Outside ministries') : t('Base ministries'); }
function orGroupHint_(g){ return g==='outside' ? t('Ministries outside the base that teams serve with — LTN, Ponlork Hope School and others.') : t('Ministries on our base that teams can join.'); }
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
/* the ministries a team can visit: Outreach Teams' own list (the server sends the defaults until it is first saved) —
   `all` includes those taken off it */
function orMinList_(all){
  return ((S.or.data && S.or.data.list)||[]).filter(function(x){ return all || !x.off; }).map(function(x){
    var p=String(x.key).split('|'), own=p[0]==='c';
    return { key:x.key, name:x.name, group:x.group==='outside' ? 'outside' : 'base', off:!!x.off, own:own, dept:own ? '' : p[0], min:own ? '' : p[1] };
  });
}
function orEntry_(key){ return ((S.or.data && S.or.data.list)||[]).filter(function(x){ return x.key===key; })[0] || null; }
function orMinIcon_(key){ var p=String(key).split('|'); return p[0]==='c' ? '🤝' : (MIN_EMOJI[p[1]] || '🤝'); }
function orMinLabel_(key){ var e=orEntry_(key), p=String(key).split('|'); return e ? t(e.name) : (p[0]==='c' ? t('A ministry') : t(p[1]||key)); }
function orMinName_(key){ return orMinIcon_(key)+' '+orMinLabel_(key); }
/* a visit's name: its ministry's, or the title of something of our own (✨) */
function orItemName_(it){ if(!(it && it.min)) return '✨ '+String((it && it.title)||t('Something else')); var sb=orSubOf_(it.min, it.sub); return orMinName_(it.min)+(sb ? ' · '+sb.name : ''); }
/* a ministry's schools or places (LTN's three schools…), each with its own weekly times */
function orSubs_(key){ var m=(S.or.data && S.or.data.mins||{})[key]; return (m && m.subs)||[]; }
function orSubOf_(key, sub){ return sub ? orSubs_(key).filter(function(x){ return x.id===sub; })[0] || null : null; }
/* Something of our own (Dec 2026, Andrew): ready-made ones to start from — saved in English (teams read it), changed as wanted —
   then the titles used before on this campus's schedules */
var OR_PRESETS=[
  { title:'Orientation', note:'Welcome to the base: how the week works, the base rules and staying safe.' },
  { title:'Base tour', note:'A walk round the base: where to eat, sleep, pray and find help.' },
  { title:'Hospitality & kitchen orientation', note:'How rooms, meals, morning chores and the kitchen work, and where things are.' },
  { title:'Mission & vision', note:'Who YWAM GP is, what we do and why.' },
  { title:'Pay housing', note:'Pay for housing and food at the office.' }];
function orPresetsUsed_(){
  var seen={}, out=[]; OR_PRESETS.forEach(function(p){ seen[p.title.toLowerCase()]=1; });
  var sc=(S.or.data && S.or.data.scheds)||{};
  Object.keys(sc).forEach(function(k){ (sc[k].items||[]).forEach(function(it){ var ti=String(it.title||'').trim(), lk=ti.toLowerCase();
    if(it.min || !ti || seen[lk]) return; seen[lk]=1; out.push({ title:ti, note:it.note||'', place:it.place||'' }); }); });
  return out.slice(0, 8);
}
function orTrip_(id){ return ((S.or.data && S.or.data.trips)||[]).filter(function(x){ return x.id===id; })[0] || null; }
function orSched_(id){ return (S.or.data.scheds||{})[id] || null; }
function orSlotDays_(sl){ return sl.days.map(function(d){ return t(OR_DOW[d]); }).join(', '); }
function orSlotTxt_(sl){ return orSlotDays_(sl)+' · '+orTimes_(sl.from, sl.to)+(sl.cap ? ' · '+gpT('up to {n}',{n:sl.cap}) : ''); }
/* how many people other visits have booked with a ministry on a day, at a time (drafts count too — a draft holds the time) */
function orBooked_(key, date, from, to, skipId, sub){
  var n=0, S2=S.or.data.scheds||{};
  Object.keys(S2).forEach(function(tid){
    var tr=orTrip_(tid); if(tr && tr.status==='cancelled') return;
    (S2[tid].items||[]).forEach(function(it){
      if(it.min!==key || it.id===skipId || !(it.from<to && from<it.to)) return;
      if(sub!==undefined && (it.sub||'')!==(sub||'')) return;   // a school's places are its own
      if(orOccur_(it, date, date).length) n+=Number(it.people) || (tr && Number(tr.size)) || 1;
    });
  });
  return n;
}
/* Is a ministry free on a day, at a time, for `need` people? state: free | open (no regular times set — any time) | full |
   closed | notday | nottime, with what to say */
function orAvail_(key, date, from, to, need, skipId, sub){
  var m=(S.or.data.mins||{})[key], sb=orSubOf_(key, sub);
  if(sb) m=Object.assign({}, m, { slots:sb.slots||[] });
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
  var left=sl.cap-orBooked_(key, date, from, to, skipId, sb ? sub : undefined);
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
  var none=coming.filter(function(x){ return orStatusOf_(x.id)==='none'; }).length, view=S.or.view==='plan' ? 'plan' : 'teams';
  var h='<div class="orPage" id="orSched"><div class="campusSeg orViewSeg" id="orViewSeg"><button class="campusBtn'+(view==='teams'?' on':'')+'" data-orview="teams">👥 '+esc(t('Each team'))+'</button>'+
    '<button class="campusBtn'+(view==='plan'?' on':'')+'" data-orview="plan">🗓️ '+esc(t('Plan all teams'))+'</button></div>';
  if(view==='plan') return h+'<p class="sub" style="margin:0 0 10px">'+esc(t('Every team’s visits in one week, ministry by ministry: who is where, what clashes or is over its places, and who is free.'))+'</p>'+orPlanHtml_()+'</div>';
  h+='<p class="sub" style="margin:0 0 10px">'+esc(t('Every team from the Teams Database and the portal. Plan each team’s days with the ministries — the team sees it on their portal once it is published.'))+'</p>';
  h+=orRhythmCardHtml_();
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
    (function(){ var n=orTripIssueCount_(x); return n ? '<span class="orWarn" data-orwarn="'+n+'" title="'+esc(t('Clashes or overbooking on its days'))+'">⚠️ '+n+'</span>' : ''; })()+
    orStatusChip_(x.id)+'</button>';
}
function orTeamHtml_(tr){
  var sc=orSched_(tr.id) || { items:[], note:'' }, can=S.or.data.canEdit, items=sc.items||[];
  var h='<div class="orPage" id="orTeam" data-ortripid="'+esc(tr.id)+'"><button class="linkbtn orBackBtn" id="orBack">← '+esc(S.or.view==='plan' ? t('Plan all teams') : t('All teams'))+'</button>';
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
    var rh=orRhythmOn_(d);
    h+='<div class="orDay'+(vis.length?'':' free')+'" data-orday="'+d+'"><div class="orDayHead"><b>'+esc(orDay_(d, true))+'</b>'+
      (can ? '<button type="button" class="orDayAdd" data-oradd="'+d+'" aria-label="'+esc(gpT('Add a visit on {day}',{day:orDay_(d)}))+'">＋</button>' : '')+'</div>';
    if(rh.length) h+='<div class="orRhyLine" data-orrhyday="'+d+'">'+rh.map(function(r){ return '<span>'+esc((r.icon||'')+' '+orTime_(r.from)+' '+t(r.name))+'</span>'; }).join('')+'</div>';
    if(!vis.length) h+='<div class="orFree">'+esc(t('Nothing planned'))+'</div>';
    vis.forEach(function(it){ var sb=orSubOf_(it.min, it.sub), m=it.min ? (sb && sb.location ? { location:sb.location } : (S.or.data.mins||{})[it.min]||{}) : { location:it.place||'' };
      h+='<button type="button" class="orVisit'+(it.min?'':' own')+'" data-orvisit="'+esc(it.id)+'|'+d+'"'+(can?'':' disabled')+'><span class="orVisitTime">'+esc(orTimes_(it.from, it.to))+'</span>'+
        '<span class="orVisitBody"><b>'+esc(orItemName_(it))+'</b>'+(it.freq!=='none' ? ' <span class="orRep" title="'+esc(t('Repeats'))+'">🔁</span>' : '')+
        '<span class="rowSub">'+[m.location ? '📍 '+esc(m.location) : '', it.people ? '👥 '+esc(gpT('{n} people',{n:it.people})) : '', it.note ? esc(it.note) : ''].filter(Boolean).join(' · ')+'</span></span></button>';
    });
    h+='</div>';
    d=orAddDays_(d,1);
  }
  var out=items.filter(function(it){ return !inStay[it.id]; });
  if(out.length) h+='<div class="orDay" id="orOutside"><div class="orDayHead"><b>'+esc(t('Outside the team’s dates'))+'</b></div>'+out.map(function(it){
    return '<button type="button" class="orVisit" data-orvisit="'+esc(it.id)+'|'+it.date+'"'+(can?'':' disabled')+'><span class="orVisitTime">'+esc(orDay_(it.date))+'</span><span class="orVisitBody"><b>'+esc(orItemName_(it))+'</b></span></button>'; }).join('')+'</div>';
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
    occ[d].concat(d>=tr.from && d<=tr.to ? orRhythmOn_(d) : []).forEach(function(it){ h0=Math.min(h0, Math.floor(orMin_(it.from)/60)*60); h1=Math.max(h1, Math.ceil(orMin_(it.to)/60)*60); });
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
    if(inS) orRhythmOn_(d).forEach(function(r){
      var top=(orMin_(r.from)-h0)/60*OR_HOUR_PX, ht=Math.max(14, (orMin_(r.to)-orMin_(r.from))/60*OR_HOUR_PX-1);
      h+='<div class="orBase" data-orbase="'+esc(r.id)+'" style="top:'+top+'px;height:'+ht+'px" title="'+esc(t(r.name)+' '+orTimes_(r.from, r.to))+'"><span>'+esc((r.icon||'')+' '+t(r.name))+'</span></div>';
    });
    list.forEach(function(it, i){
      var top=(orMin_(it.from)-h0)/60*OR_HOUR_PX, ht=Math.max(22, (orMin_(it.to)-orMin_(it.from))/60*OR_HOUR_PX-2);
      h+='<button type="button" class="orBlock'+(it.freq!=='none'?' rep':'')+(it.min?'':' own')+'" data-orvisit="'+esc(it.id)+'|'+d+'"'+(can && it.freq==='none' ? ' data-ordrag="'+esc(it.id)+'"' : '')+(can?'':' disabled')+
        ' style="top:'+top+'px;height:'+ht+'px;left:calc('+(at[i]*100/nL)+'% + 1px);width:calc('+(100/nL)+'% - 2px)">'+
        '<b>'+esc(orItemName_(it))+'</b><span>'+esc(orTime_(it.from))+(it.freq!=='none'?' 🔁':'')+'</span></button>';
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
function orFormNew_(tr, date){ return { id:'', kind:'min', min:'', sub:'', title:'', place:'', date:date||tr.from, from:'09:00', to:'11:00', freq:'none', days:[orWd_(date||tr.from)], until:tr.to, skip:[], people:'', note:'', occ:'', q:'' }; }
/* the visit form's first choice: a ministry, or something of our own */
function orKindHtml_(f){
  return '<div class="seg orKind" id="orKind" role="group"><button type="button" data-orfkind="min" class="'+(f.kind==='own'?'':'on')+'">🏛 '+esc(t('A ministry'))+'</button>'+
    '<button type="button" data-orfkind="own" class="'+(f.kind==='own'?'on':'')+'">✨ '+esc(t('Something else'))+'</button></div>';
}
function orOwnHtml_(f){
  var used=orPresetsUsed_(), chip=function(p, i, k){ var on=String(f.title||'').toLowerCase()===p.title.toLowerCase();
    return '<button type="button" class="chip'+(on?' on':'')+'" data-orpreset="'+k+'|'+i+'">'+esc(k==='b' ? t(p.title) : p.title)+'</button>'; };
  return '<div class="orOwn" id="orOwn"><div class="hint" style="margin:0 0 6px">'+esc(t('Start from one, then change the words as you like:'))+'</div>'+
    '<div class="chips orPresets">'+OR_PRESETS.map(function(p, i){ return chip(p, i, 'b'); }).join('')+used.map(function(p, i){ return chip(p, i, 'u'); }).join('')+'</div>'+
    '<label class="f" for="orfTitle">'+esc(t('Title'))+'</label><input type="text" id="orfTitle" maxlength="80" value="'+esc(f.title||'')+'" placeholder="'+esc(t('e.g. Orientation'))+'">'+
    '<label class="f" for="orfPlace">'+esc(t('Where (optional)'))+'</label><input type="text" id="orfPlace" maxlength="120" value="'+esc(f.place||'')+'" placeholder="'+esc(t('e.g. The meeting room'))+'"></div>';
}
function orNeed_(f, tr){ return Number(f.people) || Number(tr.size) || 1; }
function orPickHtml_(f, tr){
  var need=orNeed_(f, tr), q=String(f.q||'').trim().toLowerCase();
  var rows=[]; orMinList_().forEach(function(x){ var subs=orSubs_(x.key);
    if(!subs.length){ rows.push({ x:x, sub:'', a:orAvail_(x.key, f.date, f.from, f.to, need, f.id) }); return; }
    subs.forEach(function(sb){ rows.push({ x:x, sub:sb.id, sbName:sb.name, a:orAvail_(x.key, f.date, f.from, f.to, need, f.id, sb.id) }); }); });
  rows=rows.filter(function(r){ return !q || (orMinName_(r.x.key)+' '+r.x.name+' '+(r.sbName||'')+' '+orGroupName_(r.x.group)).toLowerCase().indexOf(q)>-1 || r.x.key===f.min; })
    .sort(function(a,b){ return (OR_ST_ORDER[a.a.state]-OR_ST_ORDER[b.a.state]) || 0; });
  if(f.min && !rows.some(function(r){ return r.x.key===f.min; }) && orEntry_(f.min)) rows.unshift({ x:{ key:f.min, name:orEntry_(f.min).name, group:orEntry_(f.min).group }, sub:f.sub||'', a:orAvail_(f.min, f.date, f.from, f.to, need, f.id, f.sub||undefined) });
  var free=rows.filter(function(r){ return r.a.state==='free'; }).length;
  var h='<div class="orPick" id="orPick"><div class="orPickHead">'+esc(gpT('Free at that time: {n}',{n:free}))+'</div>';
  rows.forEach(function(r){
    var on=r.x.key===f.min && (r.sub||'')===(f.sub||''), off=r.a.state==='full' || r.a.state==='closed' || r.a.state==='notday';
    var also=f.from && f.to ? orOthers_(r.x.key, f.date, f.from, f.to, S.or.trip) : [];
    h+='<div class="orPickRow '+r.a.state+(on?' on':'')+(r.sub?' sub':'')+'"><button type="button" class="orPickBtn" data-orfmin="'+esc(r.x.key)+'" data-orfsub="'+esc(r.sub||'')+'"'+(off && !on ? ' disabled' : '')+' aria-pressed="'+on+'">'+
      '<span class="orPickIc" aria-hidden="true">'+(on ? '✓' : OR_ST_ICON[r.a.state])+'</span><span><b>'+esc(orMinName_(r.x.key))+(r.sbName ? ' · 🏫 '+esc(r.sbName) : '')+'</b><span class="rowSub">'+esc(orGroupName_(r.x.group))+' · '+esc(r.a.note||'')+'</span>'+
      (also.length ? '<span class="rowSub orAlso" data-oralso="'+esc(r.x.key)+'">👥 '+esc(t('Also there:'))+' '+esc(also.map(function(o){ return o.name+' '+orTimes_(o.from, o.to); }).join(' · '))+'</span>' : '')+'</span></button>'+
      (r.a.state==='nottime' ? '<span class="orSlotChips">'+(r.a.slots||[]).map(function(sl){ return '<button type="button" class="chip orSlotChip" data-orfslot="'+esc(r.x.key+'|'+sl.from+'|'+sl.to+(r.sub?'|'+r.sub:''))+'">'+esc(orTimes_(sl.from, sl.to))+'</button>'; }).join('')+'</span>' : '')+'</div>';
  });
  if(!rows.length) h+='<p class="sub">'+esc(t('No ministry by that name.'))+'</p>';
  return h+'</div>';
}
/* a repeating visit: the days it lands on that are full or closed, with one tap to leave them out */
function orConflictsHtml_(f, tr){
  if(!f.min || f.freq==='none') return '<div id="orConf"></div>';
  var it={ date:f.date, freq:f.freq, days:f.days, until:f.until||tr.to, skip:[] }, need=orNeed_(f, tr), bad=[], days=orOccur_(it, tr.from, tr.to);
  days.forEach(function(d){ if(f.skip.indexOf(d)>-1) return; var a=orAvail_(f.min, d, f.from, f.to, need, f.id, f.sub||undefined); if(a.state==='full' || a.state==='closed' || a.state==='notday' || a.state==='nottime') bad.push({ d:d, a:a }); });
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
  h+=orRhyWarnHtml_(f, tr);
  var own=f.kind==='own';
  h+=orKindHtml_(f);
  if(own) h+=orOwnHtml_(f);
  else h+='<label class="f" for="orfFind">'+esc(t('Which ministry'))+'</label><input type="search" id="orfFind" placeholder="'+esc(t('Search a ministry'))+'" value="'+esc(f.q||'')+'" autocomplete="off">'+orPickHtml_(f, tr)+orConflictsHtml_(f, tr);
  h+='<div class="orTwo"><label class="f">'+esc(t('How many going'))+'<input type="number" inputmode="numeric" min="1" id="orfPeople" value="'+esc(String(f.people||''))+'" placeholder="'+esc(String(tr.size||''))+'"></label></div>'+
    '<label class="f" for="orfNote">'+esc(own ? t('Description') : t('Note'))+'</label><textarea id="orfNote" rows="'+(own?3:2)+'" maxlength="'+(own?600:300)+'" placeholder="'+esc(own ? t('What it is, and anything to bring') : t('What to bring, who meets them…'))+'">'+esc(f.note||'')+'</textarea>';
  if(!isNew && f.freq!=='none') h+='<p class="hint">'+esc(t('Changes apply to every day of this visit. To change one day, leave it out and add it on its own.'))+'</p>';
  h+='<div class="orBtns"><button class="btn" id="orfSave">'+esc(isNew ? (own ? t('Add it') : t('Add this visit')) : t('Save'))+'</button><button class="btn ghost" id="orfCancel">'+esc(t('Cancel'))+'</button></div>';
  if(!isNew) h+='<div class="orBtns">'+(f.freq!=='none' && f.occ ? '<button class="linkbtn" id="orfDelDay">'+esc(gpT('Take out {day} only',{day:orDay_(f.occ)}))+'</button>' : '')+
    '<button class="linkbtn teamDelete" id="orfDel">'+esc(f.freq!=='none' ? t('Remove every day of this visit') : t('Remove this visit'))+'</button></div>';
  return h+'</div>';
}
function orRhyWarnHtml_(f, tr){
  var dates=f.freq==='none' ? [f.date] : orOccur_({ date:f.date, freq:f.freq, days:f.days, until:f.until||tr.to, skip:f.skip }, tr.from, tr.to);
  var hit=orRhythmHits_(dates, f.from, f.to);
  if(!hit.length) return '<div id="orRhyWarn"></div>';
  return '<div id="orRhyWarn" class="orBad clash">🔁 '+esc(t('That runs into the week at the base:'))+' '+esc(hit.map(function(r){ return t(r.name)+' '+orTimes_(r.from, r.to); }).join(' · '))+'</div>';
}
function orPickRefresh_(){
  var tr=orTrip_(S.or.trip), f=S.or.form; if(!tr || !f) return;
  var p=document.getElementById('orPick'), c=document.getElementById('orConf'), rw=document.getElementById('orRhyWarn');
  if(rw) rw.outerHTML=orRhyWarnHtml_(f, tr);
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
  document.querySelectorAll('[data-orfmin]').forEach(function(b){ b.onclick=function(){ gpTap(); f.min=b.getAttribute('data-orfmin'); f.sub=b.getAttribute('data-orfsub')||''; orPickRefresh_(); }; });
  document.querySelectorAll('[data-orfslot]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-orfslot').split('|'); f.min=p[0]+'|'+p[1]; f.from=p[2]; f.to=p[3]; f.sub=p[4]||'';
    var a=document.getElementById('orfFrom'), z=document.getElementById('orfTo'); if(a) a.value=f.from; if(z) z.value=f.to; orPickRefresh_(); }; });
  var sk=document.getElementById('orSkipBad');
  if(sk) sk.onclick=function(){ var tr=orTrip_(S.or.trip), need=orNeed_(f, tr);
    orOccur_({ date:f.date, freq:f.freq, days:f.days, until:f.until||tr.to, skip:[] }, tr.from, tr.to).forEach(function(d){ var a=orAvail_(f.min, d, f.from, f.to, need, f.id, f.sub||undefined); if(a.state!=='free' && a.state!=='open' && f.skip.indexOf(d)<0) f.skip.push(d); });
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
  document.querySelectorAll('[data-orview]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.view=b.getAttribute('data-orview'); S.or.cell=''; render(); }; });
  bindOrDir_(); bindOrPlan_(); bindOrRhythm_();
  var tr=S.or && S.or.trip && orHave_() && orTrip_(S.or.trip); if(!tr) return;
  var add=document.getElementById('orAdd'); if(add) add.onclick=function(){ gpTap(); S.or.form=orFormNew_(tr); render(); orToForm_(); };
  document.querySelectorAll('[data-orlook]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.look=b.getAttribute('data-orlook'); render(); }; });
  orBindWeek_(tr);
  document.querySelectorAll('[data-oradd]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.form=orFormNew_(tr, b.getAttribute('data-oradd')); render(); orToForm_(); }; });
  document.querySelectorAll('[data-orvisit]').forEach(function(b){ b.onclick=function(){
    var p=b.getAttribute('data-orvisit').split('|'), it=((orSched_(tr.id)||{}).items||[]).filter(function(x){ return x.id===p[0]; })[0]; if(!it) return; gpTap();
    S.or.form=Object.assign({ q:'', occ:p[1], kind:it.min ? 'min' : 'own', title:'', place:'', sub:'' }, JSON.parse(JSON.stringify(it))); if(!S.or.form.people) S.or.form.people=''; if(!S.or.form.days.length) S.or.form.days=[orWd_(it.date)]; if(!S.or.form.until) S.or.form.until=tr.to;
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
  var keepTyped=function(){ ['orfTitle','orfPlace','orfNote','orfPeople'].forEach(function(id){ var el=document.getElementById(id); if(el) f[{ orfTitle:'title', orfPlace:'place', orfNote:'note', orfPeople:'people' }[id]]=el.value; }); };
  document.querySelectorAll('[data-orfkind]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped(); f.kind=b.getAttribute('data-orfkind'); if(f.kind==='own'){ f.min=''; f.sub=''; } render(); }; });
  document.querySelectorAll('[data-orpreset]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped();
    var p=b.getAttribute('data-orpreset').split('|'), x=(p[0]==='b' ? OR_PRESETS : orPresetsUsed_())[Number(p[1])]; if(!x) return;
    f.title=x.title; if(!f.note || OR_PRESETS.concat(orPresetsUsed_()).some(function(y){ return y.note===f.note; })) f.note=x.note||''; if(x.place && !f.place) f.place=x.place; render(); }; });
  var ti=document.getElementById('orfTitle'); if(ti) ti.oninput=function(){ f.title=ti.value; };
  var pl=document.getElementById('orfPlace'); if(pl) pl.oninput=function(){ f.place=pl.value; };
  var nt=document.getElementById('orfNote'); if(nt) nt.oninput=function(){ f.note=nt.value; };
  orBindPick_();
  var cn=document.getElementById('orfCancel'); if(cn) cn.onclick=function(){ S.or.form=null; render(); };
  var sv=document.getElementById('orfSave');
  if(sv) sv.onclick=function(){
    f.from=val('orfFrom')||f.from; f.to=val('orfTo')||f.to; f.note=val('orfNote'); f.people=val('orfPeople');
    var own=f.kind==='own'; if(own){ f.title=String(val('orfTitle')).trim(); f.place=String(val('orfPlace')).trim(); f.min=''; }
    if(own && !f.title){ showMsg(t('Give it a title.')); return; }
    if(!own && !f.min){ showMsg(t('Pick a ministry.')); return; }
    if(!(f.from && f.to && f.to>f.from)){ showMsg(t('The end time must be after the start.')); return; }
    var it={ id:f.id||'', min:f.min, date:f.date, from:f.from, to:f.to, freq:f.freq, days:f.freq==='weekly' ? f.days.slice() : [], until:f.freq==='none' ? '' : (f.until||tr.to),
      skip:f.freq==='none' ? [] : f.skip.slice(), people:Number(f.people)||0, note:f.note };
    if(own){ it.title=f.title; it.place=f.place; } else if(f.sub && orSubOf_(f.min, f.sub)) it.sub=f.sub;
    var items=orItemsWithout_(f.id); items.push(it);
    orSave_(items, 'save', null, function(){ S.or.form=null; showMsg(own ? t('Saved') : t('Visit saved')); });
  };
  var del=document.getElementById('orfDel');
  if(del) del.onclick=function(){ if(!gpAsk_(f.freq!=='none' ? t('Remove every day of this visit?') : t('Remove this visit?'))) return;
    orSave_(orItemsWithout_(f.id), 'save', null, function(){ S.or.form=null; showMsg(t('Visit removed')); }); };
  var dd=document.getElementById('orfDelDay');
  if(dd) dd.onclick=function(){ var items=((orSched_(tr.id)||{}).items||[]).map(function(x){ if(x.id!==f.id) return x; var y=JSON.parse(JSON.stringify(x)); y.skip=(y.skip||[]).concat([f.occ]).sort(); return y; });
    orSave_(items, 'save', null, function(){ S.or.form=null; showMsg(t('That day is taken out')); }); };
}
function orToForm_(){ setTimeout(function(){ var el=document.getElementById('orForm'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start', behavior:'smooth' }); }, 30); }


/* ---------- 🔁 Every week at the base: on every team's schedule already ---------- */
function orRhythmCardHtml_(){
  var can=S.or.data.canEdit, R0=orRhythm_(), E=S.or.rhy;
  if(E) return orRhythmFormHtml_();
  var h='<details class="card orRhy" id="orRhythm"'+(S.or.rhyOpen ? ' open' : '')+'><summary><b>🔁 '+esc(t('Every week at the base'))+'</b> <span class="hint">· '+esc(gpT('{n} times, on every team’s schedule',{n:R0.length}))+'</span></summary>'+
    '<p class="hint" style="margin:6px 0">'+esc(t('Meals, chores, base worship and the rest — already on each team’s days, greyed, and on their portal and GP app once their schedule is published.'))+'</p>';
  if(!R0.length) h+='<p class="sub">'+esc(t('Nothing set yet.'))+'</p>';
  h+=R0.slice().sort(function(a,b){ return a.from<b.from?-1:1; }).map(function(r){
    return '<div class="orRhyRow" data-orrhy="'+esc(r.id)+'"><span class="orRhyT">'+esc(orTimes_(r.from, r.to))+'</span><span><b>'+esc((r.icon||'')+' '+t(r.name))+'</b> <span class="hint">'+esc(orRhythmDays_(r))+'</span></span></div>'; }).join('');
  if(can) h+='<button type="button" class="btn ghost small" id="orRhyEdit" style="margin-top:8px">'+esc(t('Change these'))+'</button>';
  return h+'</details>';
}
function orRhythmFormHtml_(){
  var E=S.or.rhy;
  var h='<div class="card orRhy orForm" id="orRhyForm"><h4 style="margin:0 0 6px">🔁 '+esc(t('Every week at the base'))+'</h4><p class="hint" style="margin:0 0 8px">'+esc(t('Changes show on every team’s schedule, and on the portal of teams whose schedule is published.'))+'</p>';
  E.forEach(function(r, i){
    h+='<div class="orRhyEd" data-orrhyrow="'+i+'"><div class="orRow"><input data-orrhyf="'+i+'|name" maxlength="60" value="'+esc(r.name||'')+'" placeholder="'+esc(t('What'))+'">'+
      '<input type="time" data-orrhyf="'+i+'|from" value="'+esc(r.from||'')+'"><input type="time" data-orrhyf="'+i+'|to" value="'+esc(r.to||'')+'">'+
      '<button type="button" class="linkbtn" data-orrhyx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'+
      '<div class="chips">'+[1,2,3,4,5,6,0].map(function(d){ return '<button type="button" class="chip'+(r.days.indexOf(d)>-1?' on':'')+'" data-orrhyd="'+i+'|'+d+'">'+esc(t(OR_DOW[d]))+'</button>'; }).join('')+'</div></div>';
  });
  h+='<button type="button" class="linkbtn" id="orRhyAdd">＋ '+esc(t('Add a time'))+'</button>';
  return h+'<div class="orBtns"><button class="btn" id="orRhySave">'+esc(t('Save'))+'</button><button class="btn ghost" id="orRhyCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
function bindOrRhythm_(){
  var dt=document.getElementById('orRhythm'); if(dt) dt.addEventListener('toggle', function(){ S.or.rhyOpen=dt.open; });
  var ed=document.getElementById('orRhyEdit'); if(ed) ed.onclick=function(){ gpTap(); S.or.rhy=JSON.parse(JSON.stringify(orRhythm_())).sort(function(a,b){ return a.from<b.from?-1:1; }); render(); };
  if(!document.getElementById('orRhyForm')) return;
  var E=S.or.rhy;
  document.querySelectorAll('[data-orrhyf]').forEach(function(inp){ inp.oninput=inp.onchange=function(){ var p=inp.getAttribute('data-orrhyf').split('|'); E[+p[0]][p[1]]=inp.value; }; });
  document.querySelectorAll('[data-orrhyd]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-orrhyd').split('|'), r=E[+p[0]], d=+p[1], i=r.days.indexOf(d); if(i>-1) r.days.splice(i,1); else r.days.push(d); b.classList.toggle('on', i<0); }; });
  document.querySelectorAll('[data-orrhyx]').forEach(function(b){ b.onclick=function(){ E.splice(+b.getAttribute('data-orrhyx'),1); render(); }; });
  var ad=document.getElementById('orRhyAdd'); if(ad) ad.onclick=function(){ E.push({ id:'', name:'', icon:'📌', days:[1,2,3,4,5], from:'09:00', to:'10:00' }); render(); };
  var cn=document.getElementById('orRhyCancel'); if(cn) cn.onclick=function(){ S.or.rhy=null; render(); };
  var sv=document.getElementById('orRhySave');
  if(sv) sv.onclick=function(){
    var bad=E.filter(function(r){ return !String(r.name||'').trim() || !r.days.length || !r.from || !r.to || r.to<=r.from; });
    if(bad.length){ showMsg(t('Each time needs a name, a day, and an end after its start.')); return; }
    if(S.busy) return; S.busy=true;
    run('outreachSaveRhythm',[S.auth.user,S.auth.pin,orCampus_(),E],function(d){ S.busy=false;
      if(d && d.ok){ S.or.data=d; S.or.rhy=null; S.or.rhyOpen=true; showMsg(t('Saved')); render(); } else showMsg(OR_ERR[d && d.err] || t('Could not save — try again.')); },
      function(){ S.busy=false; showMsg(t('Could not save — try again.')); });
  };
}

/* ---------- 🗓️ Plan all teams (Dec 2026, Andrew: "more like Google Calendar … showing us which teams are overlapping with what
   ministries … if we're overbooking ministries … which ministries we're able to book with them, especially if we have more
   than 2 or 3 teams here at a time") ----------
   One week, every team: a row for each ministry, a column for each day, each team's visits in its own colour. A day where two
   teams meet at one ministry at the same time is marked; one over the ministry's places, or on a day or time it doesn't host,
   too — and listed on top, each a tap from the visit. A tap on a day opens it: who is booked, when the ministry hosts, and the
   teams here that day to book there. "Who's free?" answers for any day and time. Drafts count (a draft holds the time). */
var OR_TEAM_COLORS=['blue','green','amber','pink','purple','teal','orange','indigo','lime','lavender','sky','mint','rose','red','brown'];
function orTeamColor_(id){ var n=0, s=String(id||''); for(var i=0;i<s.length;i++) n=(n*31+s.charCodeAt(i))>>>0; return OR_TEAM_COLORS[n%OR_TEAM_COLORS.length]; }
/* every team's visits on a day, by ministry (kept on the board's data, so a save starts afresh) */
function orDayOcc_(date){
  var D=S.or.data, c=D._occ||(D._occ={}); if(c[date]) return c[date];
  var out={}, sc=D.scheds||{};
  Object.keys(sc).forEach(function(tid){ var tr=orTrip_(tid); if(!tr || tr.status==='cancelled') return;
    (sc[tid].items||[]).forEach(function(it){ if(!it.min || !orOccur_(it, date, date).length) return;
      (out[it.min]=out[it.min]||[]).push({ tid:tid, name:tr.name||t('Team'), it:it, from:it.from, to:it.to, people:Number(it.people)||Number(tr.size)||1 }); }); });
  Object.keys(out).forEach(function(k){ out[k].sort(function(a,b){ return a.from<b.from?-1:a.from>b.from?1:0; }); });
  return (c[date]=out);
}
/* the other teams at a ministry on a day, at a time */
function orOthers_(key, date, from, to, tid){ return ((orDayOcc_(date)[key])||[]).filter(function(o){ return o.tid!==tid && o.from<to && from<o.to; }); }
/* what is wrong at a ministry on a day: clash (two teams at once), over (more people than its places), bad (a day or time it
   doesn't host) */
function orCellIssues_(key, date){
  var list=orDayOcc_(date)[key]||[], out={ clash:[], over:[], bad:[] };
  if(!list.length) return out;
  var m=(S.or.data.mins||{})[key]||{}, wd=orWd_(date), shut=(m.closed||[]).filter(function(c){ return date>=c.from && date<=c.to; })[0];
  var slots=(m.slots||[]).filter(function(sl){ return sl.days.indexOf(wd)>-1; });
  list.forEach(function(o){
    var sb=orSubOf_(key, o.it.sub), all=sb ? (sb.slots||[]) : (m.slots||[]), slots=all.filter(function(sl){ return sl.days.indexOf(wd)>-1; });
    var meet=list.filter(function(p){ return p!==o && p.from<o.to && o.from<p.to && (p.it.sub||'')===(o.it.sub||''); });
    if(meet.some(function(p){ return p.tid!==o.tid; })) out.clash.push(o);
    if(shut || (all.length && !slots.some(function(sl){ return sl.from<=o.from && o.to<=sl.to; }))) out.bad.push(o);
    var sl=slots.filter(function(sl){ return sl.cap && sl.from<=o.from && o.to<=sl.to; })[0];
    if(sl && meet.reduce(function(n, p){ return n+p.people; }, o.people)>sl.cap) out.over.push(o);
  });
  return out;
}
function orIssueRows_(days){
  var rows=[];
  days.forEach(function(d){ var occ=orDayOcc_(d);
    Object.keys(occ).forEach(function(k){ var is=orCellIssues_(k, d);
      ['over','bad','clash'].forEach(function(kind){ var L=is[kind]; if(!L.length) return;
        if(kind==='clash' && is.over.length) return;   // the same meeting, said once
        var names=[]; L.forEach(function(o){ if(names.indexOf(o.name)<0) names.push(o.name); });
        rows.push({ d:d, key:k, kind:kind, o:L[0], names:names, from:L.map(function(o){ return o.from; }).sort()[0], to:L.map(function(o){ return o.to; }).sort().pop(),
          people:L.reduce(function(n, o){ return n+o.people; }, 0) });
      });
    });
  });
  return rows;
}
/* how many problems a team's own days have (the list of teams shows it) */
function orTripIssueCount_(tr){
  if(!tr.from || !tr.to) return 0;
  var n=0, d=tr.from, i=0;
  while(d<=tr.to && i++<90){ var occ=orDayOcc_(d);
    Object.keys(occ).forEach(function(k){ var is=orCellIssues_(k, d); if(is.over.concat(is.bad, is.clash).some(function(o){ return o.tid===tr.id; })) n++; });
    d=orAddDays_(d,1); }
  return n;
}
function orPlanWeek_(){ return S.or.pwk || orMonday_(todayStr()); }
function orIssueText_(r){
  var m=(S.or.data.mins||{})[r.key]||{}, sl=(m.slots||[]).filter(function(s){ return s.cap && s.days.indexOf(orWd_(r.d))>-1 && s.from<=r.from; })[0];
  var why = r.kind==='over' ? gpT('{n} people, room for {cap}',{n:r.people, cap:sl ? sl.cap : '?'}) : r.kind==='bad' ? t('it doesn’t host teams then') : t('more than one team at the same time');
  return orDay_(r.d)+' · '+orMinLabel_(r.key)+' · '+orTimes_(r.from, r.to)+' — '+r.names.join(', ')+': '+why;
}
function orPlanHtml_(){
  var w0=orPlanWeek_(), days=[0,1,2,3,4,5,6].map(function(i){ return orAddDays_(w0, i); }), today=todayStr(), can=S.or.data.canEdit;
  var trips=(S.or.data.trips||[]).filter(function(x){ return x.status!=='cancelled' && x.from && x.to && x.from<=days[6] && x.to>=days[0]; }).sort(function(a,b){ return a.from<b.from?-1:1; });
  var h='<div id="orPlan"><div class="orWeekNav"><button class="weekArrow" id="orPlPrev" aria-label="'+esc(t('Previous week'))+'">‹</button>'+
    '<div class="calTitle" id="orPlTitle">'+esc(orDay_(days[0])+' – '+orDay_(days[6]))+'</div>'+
    '<button class="weekArrow" id="orPlNext" aria-label="'+esc(t('Next week'))+'">›</button></div>'+
    (w0!==orMonday_(today) ? '<div style="text-align:center;margin:-4px 0 8px"><button class="linkbtn" id="orPlToday">'+esc(t('This week'))+'</button></div>' : '');
  /* the teams here this week, each in its colour */
  h+='<div class="orPlTeams" id="orPlTeams">';
  if(!trips.length) h+='<p class="sub" style="margin:0">'+esc(t('No teams here this week.'))+'</p>';
  trips.forEach(function(x){ var st=orStatusOf_(x.id);
    h+='<button type="button" class="orTeamChip cal-'+orTeamColor_(x.id)+'" data-ortrip="'+esc(x.id)+'"><i aria-hidden="true"></i><span><b>'+esc(x.name||t('Team'))+'</b>'+
      '<small>'+esc(orRange_(x.from, x.to))+(x.size ? ' · '+esc(gpT('{n} people',{n:x.size})) : '')+(st==='none' ? ' · 📅 '+esc(t('no schedule yet')) : '')+'</small></span></button>'; });
  h+='</div>';
  /* what to look at */
  var iss=orIssueRows_(days);
  h+='<div class="orPlIssues '+(iss.length?'bad':'ok')+'" id="orPlIssues">';
  if(!iss.length) h+='✓ '+esc(trips.length ? t('No clashes or overbooking this week.') : t('Nothing booked this week.'));
  else h+='<b>⚠️ '+esc(gpT('{n} things to look at this week',{n:iss.length}))+'</b>'+iss.map(function(r){
    return '<button type="button" class="orIssue '+r.kind+'" data-orplgo="'+esc(r.o.tid+'|'+r.o.it.id+'|'+r.d)+'"><span aria-hidden="true">'+(r.kind==='over' ? '⛔' : r.kind==='bad' ? '🚫' : '👥')+'</span><span>'+esc(orIssueText_(r))+'</span></button>'; }).join('');
  h+='</div>';
  /* the board: ministries down, days across */
  h+='<div class="orBoardWrap"><table class="orBoard" id="orBoard"><thead><tr><th scope="col" class="orBoardMin">'+esc(t('Ministry'))+'</th>'+days.map(function(d){
    var here=trips.filter(function(x){ return x.from<=d && x.to>=d; }).length;
    return '<th scope="col" class="'+(d===today?'today':'')+'">'+esc(t(OR_DOW[orWd_(d)]))+'<b>'+Number(d.slice(8))+'</b>'+(here ? '<small>'+esc(gpT('{n} teams',{n:here}))+'</small>' : '')+'</th>'; }).join('')+'</tr></thead><tbody>';
  OR_GROUPS.forEach(function(g){
    var mins=orMinList_().filter(function(x){ return x.group===g; });
    if(!mins.length) return;
    h+='<tr class="orBoardGroup"><th colspan="8" scope="colgroup">'+esc(orGroupName_(g))+'</th></tr>';
    mins.forEach(function(x){
      h+='<tr data-orrow="'+esc(x.key)+'"><th scope="row" class="orBoardMin">'+esc(orMinName_(x.key))+'</th>';
      days.forEach(function(d){
        var occ=orDayOcc_(d)[x.key]||[], is=orCellIssues_(x.key, d), a=orAvail_(x.key, d, '', '', 1);
        var st = is.over.length ? 'over' : is.bad.length ? 'bad' : is.clash.length ? 'clash' : occ.length ? 'busy' : a.state==='closed' ? 'closed' : a.state==='notday' ? 'notday' : a.state==='nottime' ? 'can' : '';
        var lbl=orMinLabel_(x.key)+', '+orDay_(d)+': '+(occ.length ? occ.map(function(o){ return o.name+' '+orTimes_(o.from, o.to); }).join('; ') : (a.note||t('Nothing booked')));
        h+='<td class="orCell '+st+(S.or.cell===x.key+'|'+d ? ' on' : '')+'"><button type="button" data-orcell="'+esc(x.key+'|'+d)+'" aria-label="'+esc(lbl)+'">';
        occ.forEach(function(o){ h+='<span class="orBk cal-'+orTeamColor_(o.tid)+'">'+esc(o.name)+'<small>'+esc(orTime_(o.from))+'</small></span>'; });
        if(!occ.length) h+= st==='closed' ? '<span class="orCellMark" aria-hidden="true">🚫</span>' : st==='can' ? '<span class="orCellMark free" aria-hidden="true">✓</span>' : '';
        h+='</button></td>';
      });
      h+='</tr>';
    });
  });
  h+='</tbody></table></div>';
  h+='<p class="hint orPlKey" id="orPlKey"><span class="k can">✓</span> '+esc(t('hosts teams that day'))+' · <span class="k clash"></span> '+esc(t('two teams at once'))+' · <span class="k over"></span> '+esc(t('over its places or not hosting then'))+' · <span class="k closed"></span> '+esc(t('closed or not that day'))+'</p>';
  if(S.or.cell) h+=orCellHtml_(trips);
  return h+orFreeHtml_(days, trips)+'</div>';
}
/* a ministry on a day: who is booked, when it hosts, and the teams here to book there */
function orCellHtml_(trips){
  var p=String(S.or.cell).split('|'), d=p.pop(), key=p.join('|'), occ=orDayOcc_(d)[key]||[], m=(S.or.data.mins||{})[key]||{}, can=S.or.data.canEdit;
  if(!orEntry_(key)) return '';
  var wd=orWd_(d), slots=(m.slots||[]).filter(function(sl){ return sl.days.indexOf(wd)>-1; }), shut=(m.closed||[]).filter(function(c){ return d>=c.from && d<=c.to; })[0];
  var h='<div class="card orCellSheet" id="orCellSheet" data-orcellat="'+esc(key+'|'+d)+'"><div class="orCellTop"><b>'+esc(orMinName_(key))+' · '+esc(orDay_(d, true))+'</b><button type="button" class="linkbtn" id="orCellClose" aria-label="'+esc(t('Close'))+'">✕</button></div>';
  h+='<div class="rowSub">'+(shut ? '🚫 '+esc(shut.note || t('Closed that day')) : slots.length ? '🕒 '+esc(t('Hosts teams'))+' '+esc(slots.map(function(sl){ return orTimes_(sl.from, sl.to)+(sl.cap ? ' ('+gpT('up to {n}',{n:sl.cap})+')' : ''); }).join(', ')) :
    (m.slots||[]).length ? '— '+esc(gpT('Not on {day}s',{day:t(OR_DOW[wd])})) : esc(t('No regular times set'))+(m.location ? '' : ''))+(m.location ? ' · 📍 '+esc(m.location) : '')+'</div>';
  var is=orCellIssues_(key, d);
  if(is.over.length) h+='<p class="orBad">⛔ '+esc(t('More people than it has places at that time.'))+'</p>';
  else if(is.clash.length) h+='<p class="orBad clash">👥 '+esc(t('More than one team at the same time — check with the ministry that it works.'))+'</p>';
  if(is.bad.length) h+='<p class="orBad">🚫 '+esc(t('Booked on a day or at a time it doesn’t host teams.'))+'</p>';
  h+='<div class="orList">'+(occ.length ? occ.map(function(o){
    return '<button type="button" class="orVisit" data-orplgo="'+esc(o.tid+'|'+o.it.id+'|'+d)+'"><span class="orVisitTime">'+esc(orTimes_(o.from, o.to))+'</span><span class="orVisitBody"><b><i class="calDot cal-'+orTeamColor_(o.tid)+'" aria-hidden="true"></i>'+esc(o.name)+'</b>'+
      '<span class="rowSub">👥 '+esc(gpT('{n} people',{n:o.people}))+(o.it.freq!=='none' ? ' · 🔁' : '')+(o.it.note ? ' · '+esc(o.it.note) : '')+'</span></span></button>'; }).join('') : '<p class="sub" style="margin:4px 0">'+esc(t('Nothing booked'))+'</p>')+'</div>';
  if(can){
    var here=trips.filter(function(x){ return x.from<=d && x.to>=d; });
    h+='<div class="orCellBook"><span class="hint">'+esc(t('Book a team here:'))+'</span> '+(here.length ? here.map(function(x){
      return '<button type="button" class="chip orTeamPick cal-'+orTeamColor_(x.id)+'" data-orplbook="'+esc(x.id)+'"><i class="calDot" aria-hidden="true"></i>'+esc(x.name||t('Team'))+'</button>'; }).join(' ') : '<span class="hint">'+esc(t('No team is here that day.'))+'</span>')+'</div>';
  }
  return h+'</div>';
}
/* Who's free? — a day and a time, and every ministry: free first (with places left and who else is there), then the rest */
function orFreeHtml_(days, trips){
  var F=S.or.fr||{}, inWeek=days.indexOf(F.day)>-1;
  if(!inWeek){ var first=days.filter(function(d){ return trips.some(function(x){ return x.from<=d && x.to>=d; }); })[0]; F.day=first || days[0]; }
  F.from=F.from||'09:00'; F.to=F.to||'11:00'; S.or.fr=F;
  var h='<section class="orFreeBox" id="orFree"><h3>🔎 '+esc(t('Who’s free?'))+'</h3><div class="chips orFrDays">'+days.map(function(d){
    return '<button type="button" class="chip'+(d===F.day?' on':'')+'" data-orfrday="'+d+'">'+esc(t(OR_DOW[orWd_(d)]))+' '+Number(d.slice(8))+'</button>'; }).join('')+'</div>'+
    '<div class="orTwo"><label class="f">'+esc(t('From'))+'<input type="time" id="orFrFrom" value="'+esc(F.from)+'"></label><label class="f">'+esc(t('To'))+'<input type="time" id="orFrTo" value="'+esc(F.to)+'"></label></div>';
  return h+orFreeListHtml_()+'</section>';
}
function orFreeListHtml_(){
  var F=S.or.fr, ok=F.from && F.to && F.to>F.from;
  if(!ok) return '<div id="orFrList"><p class="sub">'+esc(t('The end time must be after the start.'))+'</p></div>';
  var rows=orMinList_().map(function(x){ return { x:x, a:orAvail_(x.key, F.day, F.from, F.to, 1), o:orOthers_(x.key, F.day, F.from, F.to, '') }; });
  var yes=rows.filter(function(r){ return (r.a.state==='free' || r.a.state==='open') && !r.o.length; }), shared=rows.filter(function(r){ return (r.a.state==='free' || r.a.state==='open') && r.o.length; }),
    no=rows.filter(function(r){ return r.a.state!=='free' && r.a.state!=='open'; });
  var row=function(r){ return '<div class="orFrRow '+r.a.state+'" data-orfr="'+esc(r.x.key)+'"><b>'+esc(orMinName_(r.x.key))+'</b> <span class="rowSub">'+esc(r.a.note||'')+
    (r.o.length ? ' · 👥 '+esc(r.o.map(function(o){ return o.name; }).join(', ')) : '')+'</span></div>'; };
  var h='<div id="orFrList"><div class="orFrHead">✓ '+esc(gpT('Free and nobody booked: {n}',{n:yes.length}))+'</div>'+yes.map(row).join('');
  if(shared.length) h+='<div class="orFrHead">👥 '+esc(gpT('Has room, another team is there: {n}',{n:shared.length}))+'</div>'+shared.map(row).join('');
  if(no.length) h+='<details class="orFrNo"><summary>'+esc(gpT('Not then: {n}',{n:no.length}))+'</summary>'+no.map(row).join('')+'</details>';
  return h+'</div>';
}
/* from the board to a team's visit (or a new one at a ministry on a day) */
function orPlGo_(tid, itemId, date){
  var tr=orTrip_(tid), it=((orSched_(tid)||{}).items||[]).filter(function(x){ return x.id===itemId; })[0]; if(!tr) return;
  S.or.trip=tid; S.or.wk=orMonday_(date); S.or.form=null;
  if(it){ S.or.form=Object.assign({ q:'', occ:date }, JSON.parse(JSON.stringify(it))); if(!S.or.form.people) S.or.form.people=''; if(!S.or.form.days.length) S.or.form.days=[orWd_(it.date)]; if(!S.or.form.until) S.or.form.until=tr.to; }
  render(); if(it) orToForm_(); else window.scrollTo(0,0);
}
function orPlBook_(tid, key, date){
  var tr=orTrip_(tid); if(!tr) return;
  var m=(S.or.data.mins||{})[key]||{}, sl=(m.slots||[]).filter(function(s){ return s.days.indexOf(orWd_(date))>-1; })[0];
  var f=orFormNew_(tr, date); f.min=key; if(sl){ f.from=sl.from; f.to=sl.to; }
  S.or.trip=tid; S.or.wk=orMonday_(date); S.or.form=f; render(); orToForm_();
}
function bindOrPlan_(){
  if(!document.getElementById('orPlan')) return;
  var w0=orPlanWeek_();
  var pv=document.getElementById('orPlPrev'), nx=document.getElementById('orPlNext'), td=document.getElementById('orPlToday');
  if(pv) pv.onclick=function(){ gpTap(); S.or.pwk=orAddDays_(w0, -7); S.or.cell=''; render(); };
  if(nx) nx.onclick=function(){ gpTap(); S.or.pwk=orAddDays_(w0, 7); S.or.cell=''; render(); };
  if(td) td.onclick=function(){ gpTap(); S.or.pwk=''; S.or.cell=''; render(); };
  document.querySelectorAll('[data-orcell]').forEach(function(b){ b.onclick=function(){ gpTap(); var c=b.getAttribute('data-orcell'); S.or.cell=S.or.cell===c ? '' : c; render();
    setTimeout(function(){ var el=document.getElementById('orCellSheet'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'nearest', behavior:'smooth' }); }, 30); }; });
  var cc=document.getElementById('orCellClose'); if(cc) cc.onclick=function(){ S.or.cell=''; render(); };
  document.querySelectorAll('[data-orplgo]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-orplgo').split('|'); orPlGo_(p[0], p[1], p[2]); }; });
  document.querySelectorAll('[data-orplbook]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=String(S.or.cell).split('|'), d=p.pop(); orPlBook_(b.getAttribute('data-orplbook'), p.join('|'), d); }; });
  document.querySelectorAll('[data-orfrday]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.fr.day=b.getAttribute('data-orfrday'); render(); }; });
  ['orFrFrom','orFrTo'].forEach(function(id){ var el=document.getElementById(id); if(el) el.onchange=function(){ S.or.fr[id==='orFrFrom'?'from':'to']=el.value; var L=document.getElementById('orFrList'); if(L) L.outerHTML=orFreeListHtml_(); }; });
}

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
  var can=S.or.data.canEdit, off=orMinList_(true).filter(function(x){ return x.off; });
  var h='<div class="orPage" id="orDir"><p class="sub" style="margin:0 0 8px">'+esc(t('The ministries teams serve with: on our base and outside it. Who leads each one, where it is, who to call and when it can host a team. For staff only — teams never see the contacts.'))+'</p>'+
    '<input type="search" id="orDirFind" placeholder="'+esc(t('Search a ministry, a person or a place'))+'" value="'+esc(S.or.dirQ||'')+'" autocomplete="off">';
  OR_GROUPS.forEach(function(g){
    var list=orMinList_().filter(function(x){ return x.group===g; });
    h+='<section class="orDirDept" data-ordirdept="'+g+'"><h3>'+esc(orGroupName_(g))+' <small>· '+list.length+'</small></h3><p class="hint" style="margin:-4px 0 8px">'+esc(orGroupHint_(g))+'</p>';
    list.forEach(function(x){ h+=(S.or.dirEdit && S.or.dirEdit.key===x.key) ? orDirFormHtml_(x) : orDirCardHtml_(x, can); });
    if(!list.length) h+='<p class="sub orDirEmpty">'+esc(t('None yet.'))+'</p>';
    if(can) h+='<div class="orAddMin" data-oraddgroup="'+g+'"><input id="orAddName_'+g+'" maxlength="60" placeholder="'+esc(g==='outside' ? t('Another outside ministry…') : t('Another base ministry…'))+'" value="'+esc((S.or.addName||{})[g]||'')+'"><button type="button" class="btn small" data-oraddmin="'+g+'">＋ '+esc(t('Add'))+'</button></div>';
    h+='</section>';
  });
  if(can && off.length) h+='<details class="orPast" id="orDirOff"><summary>'+esc(t('Taken off the list'))+' · '+off.length+'</summary>'+off.map(function(x){
    return '<div class="orOffRow"><span>'+esc(orMinName_(x.key))+' <span class="hint">· '+esc(orGroupName_(x.group))+'</span></span><button type="button" class="linkbtn" data-oron="'+esc(x.key)+'">'+esc(t('Put it back'))+'</button></div>'; }).join('')+'</details>';
  return h+'<p class="sub" id="orDirNone" hidden>'+esc(t('No ministry by that name.'))+'</p></div>';
}
function orDirCardHtml_(x, can){
  var m=(S.or.data.mins||{})[x.key]||{}, leaders=x.own ? [] : ministryLeaders_(orCampus_(), x.dept, x.min), focus=!x.own && typeof jobFocus==='function' ? jobFocus(x.dept, x.min) : '';
  var today=todayStr(), closed=(m.closed||[]).filter(function(c){ return c.to>=today; });
  var text=[orMinName_(x.key), x.name, x.min, orGroupName_(x.group), m.location||'', (m.subs||[]).map(function(sb){ return sb.name+' '+(sb.location||''); }).join(' '), (m.contacts||[]).map(function(c){ return c.name+' '+c.phone; }).join(' '), leaders.map(function(p){ return p.name; }).join(' ')].join(' ').toLowerCase();
  var h='<article class="orDirCard" data-ordir="'+esc(x.key)+'" data-ordirtext="'+esc(text)+'"><div class="orDirTop"><b>'+esc(orMinName_(x.key))+'</b>'+
    (can ? '<button type="button" class="linkbtn" data-ordiredit="'+esc(x.key)+'">'+esc(t('Edit'))+'</button>' : '')+'</div>';
  if(!x.own) h+='<div class="orDirLine">👑 '+(leaders.length ? leaders.map(function(p){ return esc(p.name); }).join(', ') : '<span class="hint">'+esc(t('No leader set'))+'</span>')+'</div>';
  h+='<div class="orDirLine">📍 '+(m.location ? esc(m.location) : '<span class="hint">'+esc(t('Location not set'))+'</span>')+'</div>';
  (m.contacts||[]).forEach(function(c){ var tel=String(c.phone||'').replace(/[^\d+]/g,'');
    h+='<div class="orDirLine">📞 '+esc(c.name||'')+(c.phone ? ' · '+(tel ? '<a href="tel:'+esc(tel)+'">'+esc(c.phone)+'</a>' : esc(c.phone)) : '')+(c.note ? ' <span class="hint">· '+esc(c.note)+'</span>' : '')+'</div>'; });
  if((m.slots||[]).length) h+='<div class="orDirLine">🕒 '+esc(t('Can host teams:'))+' '+m.slots.map(function(sl){ return esc(orSlotTxt_(sl)); }).join(' · ')+'</div>';
  (m.subs||[]).forEach(function(sb){ h+='<div class="orDirLine orDirSub" data-ordirsub="'+esc(sb.id)+'">🏫 <b>'+esc(sb.name)+'</b>'+(sb.location ? ' · 📍 '+esc(sb.location) : '')+
    ((sb.slots||[]).length ? ' · 🕒 '+sb.slots.map(function(sl){ return esc(orSlotTxt_(sl)); }).join(' · ') : ' · <span class="hint">'+esc(t('No times set'))+'</span>')+'</div>'; });
  if(closed.length) h+='<div class="orDirLine">🚫 '+esc(t('Closed:'))+' '+closed.map(function(c){ return esc(orRange_(c.from, c.to)+(c.note ? ' ('+c.note+')' : '')); }).join(' · ')+'</div>';
  if(m.about) h+='<p class="orDirAbout">'+esc(m.about)+'</p>';
  if(focus) h+='<details class="orDirFocus"><summary>'+esc(t('What this ministry does'))+'</summary><p>'+esc(t(focus))+'</p></details>';
  return h+'</article>';
}
function orDirFormHtml_(x){
  var f=S.or.dirEdit.rec;
  var h='<article class="orDirCard orDirForm" id="orDirForm" data-ordir="'+esc(x.key)+'"><b>'+esc(orMinName_(x.key))+'</b>'+
    '<label class="f">'+esc(t('Name'))+'<input id="ordName" maxlength="60" value="'+esc(f.name||'')+'"></label>'+
    '<div class="chips orGroupPick">'+OR_GROUPS.map(function(g){ return '<button type="button" class="chip'+(f.group===g?' on':'')+'" data-ordgroup="'+g+'">'+esc(orGroupName_(g))+'</button>'; }).join('')+'</div>'+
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
  h+='<label class="f">'+esc(t('Its schools or places'))+'</label><p class="hint" style="margin-top:0">'+esc(t('Like LTN’s schools: each with where it is and the days and times it runs. A visit can then be booked at one of them.'))+'</p>';
  (f.subs||[]).forEach(function(sb, j){
    h+='<div class="orSubEd" data-ordsub="'+j+'"><div class="orRow"><input data-ordsb="'+j+'|name" maxlength="60" value="'+esc(sb.name||'')+'" placeholder="'+esc(t('Name, e.g. LTN School 1'))+'">'+
      '<button type="button" class="linkbtn" data-ordsbx="'+j+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'+
      '<input data-ordsb="'+j+'|location" maxlength="120" value="'+esc(sb.location||'')+'" placeholder="'+esc(t('Where it is'))+'">';
    (sb.slots||[]).forEach(function(sl, i){
      h+='<div class="orSlotEd"><div class="chips">'+[1,2,3,4,5,6,0].map(function(d){ return '<button type="button" class="chip'+(sl.days.indexOf(d)>-1?' on':'')+'" data-ordsbd="'+j+'|'+i+'|'+d+'">'+esc(t(OR_DOW[d]))+'</button>'; }).join('')+'</div>'+
        '<div class="orRow"><input type="time" data-ordsbt="'+j+'|'+i+'|from" value="'+esc(sl.from||'')+'"><input type="time" data-ordsbt="'+j+'|'+i+'|to" value="'+esc(sl.to||'')+'">'+
        '<input type="number" inputmode="numeric" min="0" data-ordsbc="'+j+'|'+i+'" value="'+esc(sl.cap ? String(sl.cap) : '')+'" placeholder="'+esc(t('How many'))+'"><button type="button" class="linkbtn" data-ordsbtx="'+j+'|'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div></div>';
    });
    h+='<button type="button" class="linkbtn" data-ordsbadd="'+j+'">＋ '+esc(t('Add a day and time it runs'))+'</button></div>';
  });
  if((f.subs||[]).length<10) h+='<button type="button" class="linkbtn" id="ordAddSub">＋ '+esc(t('Add a school or place'))+'</button>';
  h+='<label class="f">'+esc(t('Days it is closed'))+'</label>';
  f.closed.forEach(function(c, i){ h+='<div class="orRow"><input type="date" data-ordx="'+i+'|from" value="'+esc(c.from||'')+'"><input type="date" data-ordx="'+i+'|to" value="'+esc(c.to||'')+'">'+
    '<input data-ordx="'+i+'|note" maxlength="80" value="'+esc(c.note||'')+'" placeholder="'+esc(t('Why'))+'"><button type="button" class="linkbtn" data-ordxx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'; });
  h+='<button type="button" class="linkbtn" id="ordAddX">＋ '+esc(t('Add days it is closed'))+'</button>';
  return h+'<div class="orBtns"><button class="btn" id="ordSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="ordCancel">'+esc(t('Cancel'))+'</button></div>'+
    '<div class="orBtns"><button type="button" class="linkbtn teamDelete" id="ordOff">'+esc(t('Take it off the list'))+'</button></div></article>';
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
/* the list, changed and sent whole (names, groups, order, off) */
function orListSave_(list, done){
  if(S.busy) return; S.busy=true;
  run('outreachSaveList',[S.auth.user,S.auth.pin,orCampus_(),list],function(d){ S.busy=false;
    if(d && d.ok){ S.or.data=d; if(done) done(d); render(); } else showMsg(OR_ERR[d && d.err] || t('Could not save — try again.')); },
    function(){ S.busy=false; showMsg(t('Could not save — try again.')); });
}
function orListCopy_(){ return ((S.or.data && S.or.data.list)||[]).map(function(x){ return { key:x.key, name:x.name, group:x.group, off:!!x.off }; }); }
function bindOrDir_(){
  if(!document.getElementById('orDir')) return;
  var fd=document.getElementById('orDirFind'); if(fd){ fd.oninput=function(){ S.or.dirQ=fd.value; orDirFilter_(); }; }
  orDirFilter_();
  OR_GROUPS.forEach(function(g){ var inp=document.getElementById('orAddName_'+g); if(!inp) return;
    inp.oninput=function(){ (S.or.addName=S.or.addName||{})[g]=inp.value; };
    inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var b=document.querySelector('[data-oraddmin="'+g+'"]'); if(b) b.click(); } }; });
  document.querySelectorAll('[data-oraddmin]').forEach(function(b){ b.onclick=function(){
    var g=b.getAttribute('data-oraddmin'), inp=document.getElementById('orAddName_'+g), name=String(inp && inp.value || '').trim();
    if(!name){ showMsg(t('Type the ministry’s name first.')); if(inp) inp.focus(); return; }
    var same=orMinList_(true).filter(function(x){ return String(x.name).toLowerCase()===name.toLowerCase(); })[0];
    var list=orListCopy_();
    if(same){ if(!same.off){ showMsg(t('That ministry is already on the list.')); return; } list.forEach(function(x){ if(x.key===same.key){ x.off=false; x.group=g; } }); }
    else list.push({ key:'', name:name, group:g, off:false });
    gpTap(); orListSave_(list, function(){ (S.or.addName=S.or.addName||{})[g]=''; showMsg(gpT('{name} is on the list',{name:name})); }); }; });
  document.querySelectorAll('[data-oron]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-oron'), list=orListCopy_();
    list.forEach(function(x){ if(x.key===k) x.off=false; }); gpTap(); orListSave_(list, function(){ showMsg(t('Back on the list')); }); }; });
  document.querySelectorAll('[data-ordiredit]').forEach(function(b){ b.onclick=function(){ gpTap(); var key=b.getAttribute('data-ordiredit'), m=(S.or.data.mins||{})[key]||{}, e=orEntry_(key)||{};
    S.or.dirEdit={ key:key, rec:{ name:e.name||'', group:e.group==='outside' ? 'outside' : 'base', location:m.location||'', about:m.about||'', contacts:JSON.parse(JSON.stringify(m.contacts||[])), slots:JSON.parse(JSON.stringify(m.slots||[])), closed:JSON.parse(JSON.stringify(m.closed||[])), subs:JSON.parse(JSON.stringify(m.subs||[])) } };
    render(); setTimeout(function(){ var el=document.getElementById('orDirForm'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start' }); }, 30); }; });
  var E=S.or.dirEdit; if(!E || !document.getElementById('orDirForm')) return;
  var f=E.rec, keep=function(){ var l=document.getElementById('ordLoc'), a=document.getElementById('ordAbout'), n=document.getElementById('ordName'); if(l) f.location=l.value; if(a) f.about=a.value; if(n) f.name=n.value; };
  document.querySelectorAll('[data-ordgroup]').forEach(function(b){ b.onclick=function(){ keep(); f.group=b.getAttribute('data-ordgroup'); render(); }; });
  var of=document.getElementById('ordOff');
  if(of) of.onclick=function(){ if(!gpAsk_(gpT('Take {name} off the list? Visits already booked with it stay, and you can put it back.',{name:orMinLabel_(E.key)}))) return;
    var list=orListCopy_(); list.forEach(function(x){ if(x.key===E.key) x.off=true; }); orListSave_(list, function(){ S.or.dirEdit=null; showMsg(t('Taken off the list')); }); };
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
  f.subs=f.subs||[];
  var sub=function(attr){ return attr.split('|').map(Number); };
  var asb=document.getElementById('ordAddSub'); if(asb) asb.onclick=function(){ keep(); f.subs.push({ name:'', location:'', slots:[{ days:[], from:'08:00', to:'11:00', cap:0 }] }); render();
    setTimeout(function(){ var el=document.querySelector('[data-ordsb="'+(f.subs.length-1)+'|name"]'); if(el) el.focus(); }, 30); };
  document.querySelectorAll('[data-ordsb]').forEach(function(inp){ inp.oninput=function(){ var p=inp.getAttribute('data-ordsb').split('|'); f.subs[+p[0]][p[1]]=inp.value; }; });
  document.querySelectorAll('[data-ordsbx]').forEach(function(b){ b.onclick=function(){ keep(); f.subs.splice(+b.getAttribute('data-ordsbx'),1); render(); }; });
  document.querySelectorAll('[data-ordsbadd]').forEach(function(b){ b.onclick=function(){ keep(); f.subs[+b.getAttribute('data-ordsbadd')].slots.push({ days:[], from:'08:00', to:'11:00', cap:0 }); render(); }; });
  document.querySelectorAll('[data-ordsbd]').forEach(function(b){ b.onclick=function(){ keep(); var p=sub(b.getAttribute('data-ordsbd')), sl=f.subs[p[0]].slots[p[1]], i=sl.days.indexOf(p[2]); if(i>-1) sl.days.splice(i,1); else sl.days.push(p[2]); render(); }; });
  document.querySelectorAll('[data-ordsbt]').forEach(function(inp){ inp.onchange=function(){ var p=inp.getAttribute('data-ordsbt').split('|'); f.subs[+p[0]].slots[+p[1]][p[2]]=inp.value; }; });
  document.querySelectorAll('[data-ordsbc]').forEach(function(inp){ inp.oninput=function(){ var p=sub(inp.getAttribute('data-ordsbc')); f.subs[p[0]].slots[p[1]].cap=Number(inp.value)||0; }; });
  document.querySelectorAll('[data-ordsbtx]').forEach(function(b){ b.onclick=function(){ keep(); var p=sub(b.getAttribute('data-ordsbtx')); f.subs[p[0]].slots.splice(p[1],1); render(); }; });
  var cn=document.getElementById('ordCancel'); if(cn) cn.onclick=function(){ S.or.dirEdit=null; render(); };
  var sv=document.getElementById('ordSave');
  if(sv) sv.onclick=function(){ keep();
    var bad=f.slots.filter(function(sl){ return !sl.days.length || !sl.from || !sl.to || sl.to<=sl.from; });
    (f.subs||[]).forEach(function(sb){ (sb.slots||[]).forEach(function(sl){ if(!sl.days.length || !sl.from || !sl.to || sl.to<=sl.from) bad.push(sl); }); });
    if(bad.length){ showMsg(t('Each time needs a day, and an end after its start.')); return; }
    if((f.subs||[]).some(function(sb){ return !String(sb.name||'').trim(); })){ showMsg(t('Each school or place needs a name.')); return; }
    var nm=String(f.name||'').trim(), e=orEntry_(E.key)||{};
    if(!nm){ showMsg(t('Type the ministry’s name first.')); return; }
    if(S.busy) return; S.busy=true;
    run('outreachSaveMin',[S.auth.user,S.auth.pin,orCampus_(),E.key,f],function(d){ S.busy=false;
      if(!(d && d.ok)){ showMsg(OR_ERR[d && d.err] || t('Could not save — try again.')); return; }
      S.or.data=d;
      if(nm===e.name && f.group===(e.group==='outside' ? 'outside' : 'base')){ S.or.dirEdit=null; showMsg(t('Saved')); render(); return; }
      var list=orListCopy_(); list.forEach(function(x){ if(x.key===E.key){ x.name=nm; x.group=f.group; } });
      orListSave_(list, function(){ S.or.dirEdit=null; showMsg(t('Saved')); }); },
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
