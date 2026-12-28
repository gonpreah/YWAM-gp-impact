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
function orErrInit_(){ OR_ERR={ not_authorized:t('Only Outreach Teams, Evangelism and admins can change this.'), no_team:t('That team isn’t in the Teams Database any more.'),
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
  dates.forEach(function(d){ orRhythmOn_(d).forEach(function(r){ if((r.allDay || (r.from<to && from<r.to)) && !seen[r.id]){ seen[r.id]=1; hit.push(r); } }); });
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
  if(it.freq!=='daily' && it.freq!=='weekly'){   // one day, or each day to its `end` (several days in a row)
    var last=it.end && it.end>it.date ? it.end : it.date, dd=it.date, k=0;
    while(dd<=last && k++<100){ if(dd>=from && dd<=to) out.push(dd); dd=orAddDays_(dd,1); }
    return out;
  }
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
    var group=x.group==='outside' ? 'outside' : 'base';
    return { key:x.key, name:x.name, group:group, cat:group==='base' && x.cat==='work' ? 'work' : '', off:!!x.off, own:own, dept:own ? '' : p[0], min:own ? '' : p[1] };
  });
}
function orEntry_(key){ return ((S.or.data && S.or.data.list)||[]).filter(function(x){ return x.key===key; })[0] || null; }
function orMinIcon_(key){ var p=String(key).split('|'); return p[0]==='c' ? '🤝' : (MIN_EMOJI[p[1]] || '🤝'); }
function orMinLabel_(key){ var e=orEntry_(key), p=String(key).split('|'); return e ? t(e.name) : (p[0]==='c' ? t('A ministry') : t(p[1]||key)); }
function orMinName_(key){ return orMinIcon_(key)+' '+orMinLabel_(key); }
/* a visit's name: its ministry's, or the title of something of our own (✨) */
function orItemName_(it){ if(!(it && it.min)) return '✨ '+String((it && it.title)||t('Something else')); var sb=orSubOf_(it.min, it.sub), e=orEntry_(it.min);
  return orMinIcon_(it.min)+' '+(e && e.cat==='work' ? t('Work duties')+' · ' : '')+orMinLabel_(it.min)+(sb ? ' · '+sb.name : ''); }
/* when a visit is: "All day", or its times; and its days when it runs several in a row */
function orWhen_(it){ return it && it.allDay ? t('All day') : orTimes_(it.from, it.to); }
function orDaysOf_(it){ return it && it.freq==='none' && it.end && it.end>it.date ? orRange_(it.date, it.end) : ''; }
/* the kind of a ministry on the list, said in words: "Base ministry · Work duties" */
function orKindWords_(x){ return x.group==='outside' ? t('Outside ministry') : x.cat==='work' ? t('Base ministry')+' · '+t('Work duties') : t('Base ministry'); }
/* a ministry's schools or places (LTN's three schools…), each with its own weekly times */
function orSubs_(key){ var m=(S.or.data && S.or.data.mins||{})[key]; return (m && m.subs)||[]; }
function orSubOf_(key, sub){ return sub ? orSubs_(key).filter(function(x){ return x.id===sub; })[0] || null : null; }
/* Only an outside ministry can be overbooked (Dec 2026, Andrew: "for base ministries, it's okay if there's overbooking. It's the
   outside ministry where we need to know") */
function orIsOutside_(key){ var e=orEntry_(key); return !!(e && e.group==='outside'); }
/* when a ministry (or one of its schools) runs, said once: "Mon, Wed · 8:00–11:00" — shown, never filled in for you */
function orSlotsOf_(key, sub){ var sb=orSubOf_(key, sub); if(sb) return sb.slots||[]; var m=((S.or.data && S.or.data.mins)||{})[key]; return (m && m.slots)||[]; }
function orRunsTxt_(slots){ return (slots||[]).map(function(sl){ return orSlotDays_(sl)+' · '+orTimes_(sl.from, sl.to)+(sl.what ? ' ('+sl.what+')' : ''); }).join(' · '); }
/* a big team in groups (Dec 2026, Andrew: "when we have larger teams we need to break them up into groups"): the schedule's
   `groups` [{id, name, n}]; a visit names one (`group`, '' = the whole team) and its people are that group's size */
function orGroups_(tid){ var sc=tid && S.or.data && orSched_(tid); return (sc && sc.groups)||[]; }
function orGroupOf_(tid, gid){ return gid ? orGroups_(tid).filter(function(g){ return g.id===gid; })[0] || null : null; }
function orItemPeople_(it, tr){ var g=tr && orGroupOf_(tr.id, it.group); return Number(it.people) || (g && Number(g.n)) || (tr && Number(tr.size)) || 1; }
function orGroupLbl_(tid, it){ var g=orGroupOf_(tid, it && it.group); return g ? '👥 '+g.name : ''; }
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
function orSlotTxt_(sl){ return orSlotDays_(sl)+' · '+orTimes_(sl.from, sl.to)+(sl.what ? ' ('+sl.what+')' : '')+(sl.cap ? ' · '+gpT('up to {n}',{n:sl.cap}) : ''); }
/* how many people other visits have booked with a ministry on a day, at a time (drafts count too — a draft holds the time) */
function orBooked_(key, date, from, to, skipId, sub){
  var n=0, S2=S.or.data.scheds||{};
  Object.keys(S2).forEach(function(tid){
    var tr=orTrip_(tid); if(tr && tr.status==='cancelled') return;
    (S2[tid].items||[]).forEach(function(it){
      if(it.min!==key || it.id===skipId || !(it.from<to && from<it.to)) return;
      if(sub!==undefined && (it.sub||'')!==(sub||'')) return;   // a school's places are its own
      if(orOccur_(it, date, date).length) n+=orItemPeople_(it, tr);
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
  var booked=orBooked_(key, date, from, to, skipId, sb ? sub : undefined), left=sl.cap-booked;
  if(left<need && !orIsOutside_(key)) return { state:'free', note:gpT('{n} already booked — that’s fine on the base',{n:booked}) };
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
var OR_VIEWS=[['cal','🗓️','Calendar'],['teams','👥','Teams'],['plan','🏛','Each ministry'],['tell','📣','Tell ministries']];
function orView_(){ var v=S.or && S.or.view; return OR_VIEWS.some(function(x){ return x[0]===v; }) ? v : 'cal'; }
function orSchedHtml_(){
  orErrInit_();
  if(!orHave_()){
    if(S.or && S.or.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(OR_ERR[S.or.err] || t('Couldn’t load the outreach schedules.'))+'</p><button class="btn ghost" id="orRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card" id="orLoading"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  if(S.or.trip && orTrip_(S.or.trip) && !S.or.sheet) return orTeamHtml_(orTrip_(S.or.trip));
  var today=todayStr(), trips=(S.or.data.trips||[]).filter(function(x){ return x.status!=='cancelled'; });
  var coming=trips.filter(function(x){ return !x.to || x.to>=today; }).sort(function(a,b){ if(!a.from) return 1; if(!b.from) return -1; return a.from<b.from?-1:1; });
  var past=trips.filter(function(x){ return x.to && x.to<today; }).sort(function(a,b){ return a.to<b.to?1:-1; }).slice(0,20);
  var none=coming.filter(function(x){ return orStatusOf_(x.id)==='none'; }).length, view=orView_();
  var h='<div class="orPage" id="orSched"><div class="campusSeg orViewSeg" id="orViewSeg" role="tablist">'+OR_VIEWS.map(function(v){
    return '<button class="campusBtn'+(view===v[0]?' on':'')+'" data-orview="'+v[0]+'" role="tab" aria-selected="'+(view===v[0])+'">'+v[1]+' '+esc(t(v[2]))+'</button>'; }).join('')+'</div>';
  if(view==='cal') return h+'<p class="sub" style="margin:0 0 10px">'+esc(t('All the teams at once, like a calendar: choose the teams to show under Teams, then tap a day or a visit.'))+'</p>'+orCalHtml_()+
    (S.or.sheet && S.or.form && orTrip_(S.or.trip) ? orSheetHtml_(orTrip_(S.or.trip)) : '')+'</div>';
  if(view==='tell') return h+orTellHtml_()+'</div>';
  if(view==='plan') return h+'<p class="sub" style="margin:0 0 10px">'+esc(t('Every team’s visits in one week, ministry by ministry: who is where, what clashes or is over its places, and who is free.'))+'</p>'+orPlanHtml_()+'</div>';
  h+='<p class="sub" style="margin:0 0 10px">'+esc(t('Every team from the Teams Database and the portal. Plan each team’s days with the ministries — the team sees it on their portal once it is published.'))+'</p>';
  h+=orRhythmCardHtml_();
  if(none) h+='<p class="orNeed" id="orNeed">📅 '+esc(none===1 ? t('1 team coming has no schedule yet') : gpT('{n} teams coming have no schedule yet',{n:none}))+'</p>';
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
  var h='<div class="orPage" id="orTeam" data-ortripid="'+esc(tr.id)+'"><button class="linkbtn orBackBtn" id="orBack">← '+esc(t((OR_VIEWS.filter(function(v){ return v[0]===orView_(); })[0]||OR_VIEWS[0])[2]))+'</button>'+orTeamNavHtml_(tr);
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
  h+=orGroupsHtml_(tr, sc, can);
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
/* ---- groups: a big team split up (Dec 2026, Andrew: "when we have larger teams we need to break them up into groups, so also
   helping to do that when creating schedules") ---- Split into 2–6 at a tap (the team's size shared out evenly), each group's name
   and size changed as wanted; a visit then goes with one group or the whole team. Saved with the schedule, at once. */
var OR_GRP_MAX=8;
function orGrpId_(){ return 'og'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function orGrpSplit_(n, size, keep){
  var out=[], base=size ? Math.floor(size/n) : 0, extra=size ? size%n : 0;
  for(var i=0;i<n;i++){ var k=keep && keep[i]; out.push({ id:k ? k.id : orGrpId_(), name:k ? k.name : gpT('Group {n}',{n:i+1}), n:size ? base+(i<extra?1:0) : 0, people:(k && k.people) ? k.people.slice() : [] }); }
  return out;
}
/* who is in which group (Dec 2026, Andrew: "show the team members so that you can select their names so that their name on the kitchen
   schedule will show that they are in ministry"): the trip's people (outreachBoard, for those who plan) — each in one group or none */
function orGrpPeople_(tr){ return (tr && tr.people) || []; }
function orGrpOf_(E, key){ for(var i=0;i<E.length;i++){ if((E[i].people||[]).indexOf(key)>-1) return i; } return -1; }
function orGrpPut_(E, key, i){ E.forEach(function(g){ g.people=(g.people||[]).filter(function(k){ return k!==key; }); }); if(i>-1 && E[i]) E[i].people.push(key); }
/* share everyone out: the leaders first, then the men, then the women, each into the group with the fewest so far (so each group has a guy where there are enough) */
function orGrpDeal_(E, ppl){
  E.forEach(function(g){ g.people=[]; });
  var order=ppl.filter(function(p){ return p.role!=='member'; }).concat(ppl.filter(function(p){ return p.role==='member' && p.sex==='m'; }),
    ppl.filter(function(p){ return p.role==='member' && p.sex==='f'; }), ppl.filter(function(p){ return p.role==='member' && p.sex!=='m' && p.sex!=='f'; }));
  order.forEach(function(p){ var best=0; E.forEach(function(g, i){ if(g.people.length<E[best].people.length) best=i; }); E[best].people.push(p.key); });
}
/* each group's size follows its names: exactly them when the whole team is listed, else never fewer than them */
function orGrpSizes_(E, ppl, size){ var all=ppl.length && ppl.length>=size; E.forEach(function(g){ var k=(g.people||[]).length; if(all) g.n=k; else if(k>(Number(g.n)||0)) g.n=k; }); }
function orGrpWhoHtml_(tr, E){
  var ppl=orGrpPeople_(tr); if(!ppl.length || !E.length) return '';
  var free=ppl.filter(function(p){ return orGrpOf_(E, p.key)===-1; }).length;
  var h='<div class="orGrpPeople" id="orGrpPeople"><div class="orGrpPeopleHead"><b>'+esc(t('Who is in which group'))+'</b>'+
    '<button type="button" class="btn ghost small" id="orGrpDeal">🔀 '+esc(t('Share everyone out'))+'</button></div>'+
    '<p class="hint" style="margin:2px 0 8px">'+esc(t('Tap a group by each name. When a group is out on a visit, its people show as on outreach on the cooking and chores schedules (once the schedule is published).'))+'</p>';
  ppl.forEach(function(p){ var at=orGrpOf_(E, p.key);
    h+='<div class="orGrpPerson" data-orgrpp="'+esc(p.key)+'"><span class="orGrpPName">'+esc(p.name)+(p.role!=='member' ? ' <small>'+esc(t('Leader'))+'</small>' : '')+'</span><span class="orGrpPick">'+
      E.map(function(g, i){ var on=at===i; return '<button type="button" class="chip'+(on?' on':'')+'" data-orgrpput="'+esc(p.key)+'|'+i+'" aria-pressed="'+on+'">'+esc(g.name||gpT('Group {n}',{n:i+1}))+'</button>'; }).join('')+
      '</span></div>';
  });
  h+='<p class="hint" id="orGrpFree" style="margin:6px 0 0">'+esc(free ? gpT('{n} not in a group yet',{n:free}) : t('Everyone is in a group'))+'</p>';
  return h+'</div>';
}
function orGroupsHtml_(tr, sc, can){
  var G=sc.groups||[], E=S.or.grp && S.or.grp.tid===tr.id ? S.or.grp.list : null, size=Number(tr.size)||0;
  var h='<section class="orGroups'+(E?' editing':'')+'" id="orGroups">';
  if(E){
    var sum=E.reduce(function(a, g){ return a+(Number(g.n)||0); }, 0);
    h+='<b>👥 '+esc(t('Split the team into groups'))+'</b><p class="hint" style="margin:4px 0 8px">'+esc(t('How many groups? The team is shared out evenly — change any name or size.'))+'</p>'+
      '<div class="chips orGrpN" id="orGrpN">'+[2,3,4,5,6].map(function(n){ var on=E.length===n; return '<button type="button" class="chip'+(on?' on':'')+'" data-orgrpn="'+n+'" aria-pressed="'+on+'">'+esc(gpT('{n} groups',{n:n}))+'</button>'; }).join('')+'</div>';
    E.forEach(function(g, i){
      h+='<div class="orGrpRow" data-orgrprow="'+i+'"><input data-orgrpf="'+i+'|name" maxlength="30" value="'+esc(g.name||'')+'" aria-label="'+esc(t('Group name'))+'">'+
        '<input type="number" inputmode="numeric" min="0" data-orgrpf="'+i+'|n" value="'+esc(g.n ? String(g.n) : '')+'" aria-label="'+esc(t('How many in it'))+'" placeholder="0">'+
        '<button type="button" class="orEdX" data-orgrpx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>';
    });
    if(E.length<OR_GRP_MAX) h+='<button type="button" class="btn ghost small orAddBtn" id="orGrpAdd">＋ '+esc(t('Another group'))+'</button>';
    h+=orGrpWhoHtml_(tr, E);
    h+='<p class="hint" id="orGrpSum" style="margin:6px 0 0">'+esc(size ? gpT('The groups add up to {n} of {size} people',{n:sum, size:size}) : gpT('The groups add up to {n} people',{n:sum}))+'</p>';
    h+='<div class="orBtns"><button class="btn" id="orGrpSave">'+esc(t('Save the groups'))+'</button><button class="btn ghost" id="orGrpCancel">'+esc(t('Cancel'))+'</button></div>';
    if(G.length) h+='<div class="orBtns"><button type="button" class="linkbtn teamDelete" id="orGrpNone">'+esc(t('Back to one team (no groups)'))+'</button></div>';
    return h+'</section>';
  }
  if(!G.length){
    h+='<span class="orGrpLine">👥 '+esc(size ? gpT('One team · {n} people',{n:size}) : t('One team'))+'</span>';
    if(can) h+='<button type="button" class="btn ghost small" id="orGrpSplit">'+esc(t('Split into groups'))+'</button>';
    return h+'</section>';
  }
  h+='<span class="orGrpLine">👥 '+esc(gpT('{n} groups',{n:G.length}))+'</span><span class="orGrpChips">'+G.map(function(g){
    var n=((sc.items||[]).filter(function(it){ return it.group===g.id; })).length;
    return '<span class="orGrpChip" data-orgrp="'+esc(g.id)+'">'+esc(g.name)+(g.n ? ' · '+esc(String(g.n)) : '')+'<small>'+esc(gpT('{n} visits',{n:n}))+'</small></span>'; }).join('')+'</span>';
  var byKey={}; orGrpPeople_(tr).forEach(function(p){ byKey[p.key]=p.name; });
  var who=G.filter(function(g){ return (g.people||[]).some(function(k){ return byKey[k]; }); });
  if(who.length) h+='<div class="orGrpWhoList" id="orGrpWhoList">'+who.map(function(g){ return '<div data-orgrpwho="'+esc(g.id)+'"><b>'+esc(g.name)+'</b> · '+esc(g.people.map(function(k){ return byKey[k]; }).filter(Boolean).join(', '))+'</div>'; }).join('')+'</div>';
  else if(can && orGrpPeople_(tr).length) h+='<p class="hint orGrpWhoHint" id="orGrpWhoHint">'+esc(t('Put the team’s names in their groups (Change the groups), so the cooking and chores schedules know who is out.'))+'</p>';
  if(can) h+='<button type="button" class="btn ghost small" id="orGrpEdit">'+esc(t('Change the groups'))+'</button>';
  return h+'</section>';
}
function bindOrGroups_(tr){
  var sc=orSched_(tr.id)||{ items:[] }, size=Number(tr.size)||0;
  var ppl=orGrpPeople_(tr);
  var sp=document.getElementById('orGrpSplit'); if(sp) sp.onclick=function(){ gpTap(); var L=orGrpSplit_(size>=12 ? 3 : 2, size); if(ppl.length){ orGrpDeal_(L, ppl); orGrpSizes_(L, ppl, size); } S.or.grp={ tid:tr.id, list:L }; render(); };
  var ed=document.getElementById('orGrpEdit'); if(ed) ed.onclick=function(){ gpTap(); var L=JSON.parse(JSON.stringify(sc.groups||[])); L.forEach(function(g){ g.people=g.people||[]; }); S.or.grp={ tid:tr.id, list:L }; render(); };
  if(!S.or.grp || S.or.grp.tid!==tr.id || !document.getElementById('orGrpSave')) return;
  var E=S.or.grp.list, sumLine=function(){ var el=document.getElementById('orGrpSum'); if(!el) return; var sum=E.reduce(function(a, g){ return a+(Number(g.n)||0); }, 0);
    el.textContent=size ? gpT('The groups add up to {n} of {size} people',{n:sum, size:size}) : gpT('The groups add up to {n} people',{n:sum}); };
  document.querySelectorAll('[data-orgrpn]').forEach(function(b){ b.onclick=function(){ gpTap(); var L=orGrpSplit_(Number(b.getAttribute('data-orgrpn')), size, E);
    if(ppl.length){ orGrpDeal_(L, ppl); orGrpSizes_(L, ppl, size); } S.or.grp.list=L; render(); }; });
  document.querySelectorAll('[data-orgrpput]').forEach(function(b){ b.onclick=function(){ gpTap(); var v=b.getAttribute('data-orgrpput'), cut=v.lastIndexOf('|'), key=v.slice(0,cut), i=+v.slice(cut+1);
    var was=orGrpOf_(E, key); orGrpPut_(E, key, was===i ? -1 : i);
    orGrpSizes_(E, ppl, size); render(); }; });
  var deal=document.getElementById('orGrpDeal'); if(deal) deal.onclick=function(){ gpTap(); orGrpDeal_(E, ppl); orGrpSizes_(E, ppl, size); render(); };
  document.querySelectorAll('[data-orgrpf]').forEach(function(inp){ inp.oninput=function(){ var p=inp.getAttribute('data-orgrpf').split('|'), g=E[+p[0]]; if(!g) return;
    if(p[1]==='n') g.n=Math.max(0, Math.round(Number(inp.value)||0)); else g.name=inp.value; sumLine(); }; });
  document.querySelectorAll('[data-orgrpx]').forEach(function(b){ b.onclick=function(){ E.splice(+b.getAttribute('data-orgrpx'),1); render(); }; });
  var ad=document.getElementById('orGrpAdd'); if(ad) ad.onclick=function(){ E.push({ id:orGrpId_(), name:gpT('Group {n}',{n:E.length+1}), n:0, people:[] }); render(); };
  var cn=document.getElementById('orGrpCancel'); if(cn) cn.onclick=function(){ S.or.grp=null; render(); };
  var none=document.getElementById('orGrpNone'); if(none) none.onclick=function(){ if(!gpAsk_(t('Back to one team? Visits planned for a group become the whole team’s.'))) return;
    orSave_(sc.items||[], 'save', null, function(){ S.or.grp=null; showMsg(t('Saved')); }, []); };
  var sv=document.getElementById('orGrpSave'); if(sv) sv.onclick=function(){
    var list=E.map(function(g, i){ var o={ id:g.id||orGrpId_(), name:String(g.name||'').trim() || gpT('Group {n}',{n:i+1}), n:Number(g.n)||0 }; if(g.people && g.people.length){ o.people=g.people.slice(); o.n=Math.max(o.n, o.people.length); } return o; });
    if(list.length<2 && !gpAsk_(t('Only one group — save it anyway?'))) return;
    orSave_(sc.items||[], 'save', null, function(){ S.or.grp=null; showMsg(t('Groups saved — pick a group when you add a visit')); }, list); };
}
/* the team's days, one under another, like a calendar's agenda: each day its visits, a free day said so */
function orAgendaHtml_(tr, items, can){
  var h='<div class="orAgenda" id="orAgenda">', d=tr.from, n=0, inStay={};
  while(d<=tr.to && n++<120){
    var vis=[];
    items.forEach(function(it){ if(orOccur_(it, d, d).length) vis.push(it); });
    vis.sort(function(a,b){ return a.from<b.from?-1:a.from>b.from?1:0; });
    vis.forEach(function(it){ inStay[it.id]=1; });
    var rh=orRhythmOn_(d), isT=d===todayStr(), nowHm=orNowHm_(), nowDone=!isT;
    h+='<div class="orDay'+(vis.length?'':' free')+(isT?' today':'')+'" data-orday="'+d+'"><div class="orDayHead"><b>'+esc(orDay_(d, true))+'</b>'+
      (can ? '<button type="button" class="orDayAdd" data-oradd="'+d+'" aria-label="'+esc(gpT('Add a visit on {day}',{day:orDay_(d)}))+'">＋</button>' : '')+'</div>';
    if(rh.length) h+='<div class="orRhyLine" data-orrhyday="'+d+'">'+rh.map(function(r){ return '<span'+(r.allDay ? ' class="orRhyAll"' : '')+'>'+esc((r.icon||'')+' '+(r.allDay ? t(r.name)+' · '+t('All day') : orTime_(r.from)+' '+t(r.name)))+'</span>'; }).join('')+'</div>';
    if(!vis.length) h+='<div class="orFree">'+esc(t('Nothing planned'))+'</div>';
    vis.forEach(function(it){ if(!nowDone && !it.allDay && it.from && it.from>nowHm){ nowDone=true; h+=orNowRowHtml_(); }
      var sb=orSubOf_(it.min, it.sub), m=it.min ? (sb && sb.location ? { location:sb.location } : (S.or.data.mins||{})[it.min]||{}) : { location:it.place||'' };
      h+='<button type="button" class="orVisit'+(it.min?'':' own')+(orEvHi_(it)?' evHi':'')+'" data-orvisit="'+esc(it.id)+'|'+d+'"'+(can?'':' disabled')+'><span class="orVisitTime">'+esc(orWhen_(it))+'</span>'+
        '<span class="orVisitBody"><b>'+orEvTag_(it)+esc(orItemName_(it))+'</b>'+(it.freq!=='none' ? ' <span class="orRep" title="'+esc(t('Repeats'))+'">🔁</span>' : '')+
        '<span class="rowSub">'+[orDaysOf_(it) ? '📆 '+esc(orDaysOf_(it)) : '', m.location ? '📍 '+esc(m.location) : '', orGroupLbl_(tr.id, it) ? esc(orGroupLbl_(tr.id, it)) : '', it.people ? '👥 '+esc(gpT('{n} people',{n:it.people})) : '', it.note ? esc(it.note) : ''].filter(Boolean).join(' · ')+'</span></span></button>';
    });
    if(!nowDone) h+=orNowRowHtml_();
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
/* Zoom (Dec 2026, Andrew: "zoom out and see the whole week schedule just in one screen view, but also zooming in … a max to how much you
   can zoom out and a max to how much you can zoom in"): one factor on this phone (`gp-or-zoom`), from OR_Z_MIN to OR_Z_MAX, for both
   weeks (a team's and the calendar's). Every size in the week is written as calc(var(--orz) * px), so a pinch changes one CSS variable
   on the box and nothing is redrawn while the fingers move. */
var OR_Z_MIN=0.25, OR_Z_MAX=1.8, OR_ZC=null;
function orZ_(){ if(OR_ZC==null){ var v=Number(lsGet('gp-or-zoom')); OR_ZC=v>=OR_Z_MIN && v<=OR_Z_MAX ? v : 1; } return OR_ZC; }
function orZpx_(n){ return 'calc(var(--orz,1)*'+(Math.round(n*100)/100)+'px)'; }
/* widths shrink faster than the hours once zoomed out (zoom², below 100%), so a week with many visits side by side still fits a phone */
function orZw_(z){ return z<1 ? z*z : z; }
function orZwpx_(n){ return 'calc(var(--orzw,1)*'+(Math.round(n*100)/100)+'px)'; }
function orZvars_(){ var z=orZ_(); return '--orz:'+z+';--orzw:'+(Math.round(orZw_(z)*10000)/10000); }
function orHp_(){ return OR_HOUR_PX*orZ_(); }
function orZoomHtml_(){
  var z=orZ_(), fs=OR_FULL;
  return '<div class="orZoom'+(fs?' full':'')+'" id="orZoom" role="group" aria-label="'+esc(t('Zoom'))+'">'+
    (fs ? '<button type="button" class="orZoomBtn" id="orFsPrev" aria-label="'+esc(t('Previous week'))+'">‹</button>' : '')+
    '<button type="button" class="orZoomBtn" id="orZoomOut" aria-label="'+esc(t('Zoom out'))+'"'+(z<=OR_Z_MIN+0.001?' disabled':'')+'>−</button>'+
    '<button type="button" class="orZoomFit" id="orZoomFit" aria-label="'+esc(t('Whole week'))+'">⤢'+(fs ? '' : ' '+esc(t('Whole week')))+'</button>'+
    '<button type="button" class="orZoomBtn" id="orZoomIn" aria-label="'+esc(t('Zoom in'))+'"'+(z>=OR_Z_MAX-0.001?' disabled':'')+'>＋</button>'+
    '<span class="orZoomPct" id="orZoomPct" aria-live="polite">'+Math.round(z*100)+'%</span>'+
    (fs ? '<button type="button" class="orZoomBtn" id="orFsNext" aria-label="'+esc(t('Next week'))+'">›</button>'+
      '<button type="button" class="orZoomBtn orFsClose" id="orFsClose" aria-label="'+esc(t('Close full screen'))+'">✕</button>'
      : '<button type="button" class="orZoomBtn orFsGo" id="orFsGo" aria-label="'+esc(t('Full screen'))+'" title="'+esc(t('Full screen'))+'">⛶</button>')+'</div>';
}
/* ⛶ the week on the whole screen (Dec 2026, Andrew: "still hard to slide and move"): the box no longer sits inside a page that
   scrolls too, so a finger only ever moves the week. Kept for the visit; ✕ or Esc puts it back. */
var OR_FULL=false;
function orFull_(on){ OR_FULL=!!on; gpTap(); render(); }
/* sets the zoom on the week's box, keeping the point (cx, cy) — in the box's own coordinates — where it was */
function orZoomSet_(z, box, cx, cy){
  z=Math.max(OR_Z_MIN, Math.min(OR_Z_MAX, Math.round(z*100)/100));
  box=box || document.querySelector('.orZoomable'); var old=orZ_(); OR_ZC=z;
  if(box){
    if(cx==null){ cx=box.clientWidth/2; cy=box.clientHeight/2; }
    var sx=(box.scrollLeft+cx)*orZw_(z)/orZw_(old)-cx, sy=(box.scrollTop+cy)*z/old-cy;
    box.style.setProperty('--orz', z); box.style.setProperty('--orzw', orZw_(z)); box.scrollLeft=Math.max(0, sx); box.scrollTop=Math.max(0, sy);
  }
  var pc=document.getElementById('orZoomPct'); if(pc) pc.textContent=Math.round(z*100)+'%';
  var zo=document.getElementById('orZoomOut'), zi=document.getElementById('orZoomIn');
  if(zo) zo.disabled=z<=OR_Z_MIN+0.001; if(zi) zi.disabled=z>=OR_Z_MAX-0.001;
}
function orZoomSave_(){ lsSet('gp-or-zoom', String(orZ_())); }
/* the whole week on one screen: as wide as the box, and the day's hours in the height a phone has */
function orZoomFit_(){
  var box=document.querySelector('.orZoomable'), wk=box && box.querySelector('.orWeek'); if(!wk) return;
  var W=Number(wk.getAttribute('data-orw'))||740, hrs=Number(wk.getAttribute('data-orhrs'))||14;
  var top=wk.querySelector('.orWkHead'), all=wk.querySelector('.orWkAll'), fixed=(top ? top.offsetHeight : 40)+(all ? all.offsetHeight : 0)+4;
  var room=(box.classList.contains('full') ? box.clientHeight : Math.max(360, window.innerHeight-200))-fixed;
  var z=Math.floor(Math.min(Math.sqrt(Math.max(0, (box.clientWidth-72)/Math.max(1, W-54))), room/(hrs*OR_HOUR_PX), 1)*100)/100;
  orZoomSet_(z, box, 0, 0); box.scrollLeft=0; box.scrollTop=0; orZoomSave_();
}
/* − / ＋ / ⤢, two fingers on the week, and ctrl + the wheel (a trackpad's pinch) */
function orZoomBind_(){
  var box=document.querySelector('.orZoomable'); if(!box) return;
  var zo=document.getElementById('orZoomOut'), zi=document.getElementById('orZoomIn'), zf=document.getElementById('orZoomFit');
  if(zo) zo.onclick=function(){ gpTap(); orZoomSet_(orZ_()/1.25, box); orZoomSave_(); };
  if(zi) zi.onclick=function(){ gpTap(); orZoomSet_(orZ_()*1.25, box); orZoomSave_(); };
  if(zf) zf.onclick=function(){ gpTap(); orZoomFit_(); };
  if(OR_FULL) box.classList.add('full');
  var fg=document.getElementById('orFsGo'), fc=document.getElementById('orFsClose');
  if(fg) fg.onclick=function(){ orFull_(true); };
  if(fc) fc.onclick=function(){ orFull_(false); };
  var step=function(dir){ var b=['orCwPrev','orWkPrev','toWkPrev','orCwNext','orWkNext','toWkNext'].slice(dir<0 ? 0 : 3, dir<0 ? 3 : 6)
    .map(function(id){ return document.getElementById(id); }).filter(Boolean)[0]; if(b && !b.disabled) b.click(); };
  var fp=document.getElementById('orFsPrev'), fn=document.getElementById('orFsNext');
  if(fp){ fp.disabled=!!['orCwPrev','orWkPrev','toWkPrev'].map(function(id){ return document.getElementById(id); }).filter(function(b){ return b && b.disabled; }).length; fp.onclick=function(){ step(-1); }; }
  if(fn){ fn.disabled=!!['orCwNext','orWkNext','toWkNext'].map(function(id){ return document.getElementById(id); }).filter(function(b){ return b && b.disabled; }).length; fn.onclick=function(){ step(1); }; }
  if(!orZoomBind_.esc){ orZoomBind_.esc=true; document.addEventListener('keydown', function(e){ if(e.key==='Escape' && OR_FULL && !document.getElementById('orSheet') && document.querySelector('.orZoomable')) orFull_(false); }); }
  if(box._orZoom) return; box._orZoom=true;
  var p=null, dist=function(e){ var a=e.touches[0], b=e.touches[1]; return Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY); };
  box.addEventListener('touchstart', function(e){ if(e.touches.length!==2) return; var r=box.getBoundingClientRect();
    p={ d0:dist(e) || 1, z0:orZ_(), cx:(e.touches[0].clientX+e.touches[1].clientX)/2-r.left, cy:(e.touches[0].clientY+e.touches[1].clientY)/2-r.top }; }, { passive:true });
  /* passive, so the phone never waits on this before it scrolls the week (a non-passive touchmove on the box made every drag
     sticky); the box's touch-action (pan-x pan-y) keeps Chrome from zooming the page, and Safari's own gesture events, cancelled
     below, keep an iPhone from it */
  box.addEventListener('touchmove', function(e){ if(!p || e.touches.length!==2) return;
    orZoomSet_(p.z0*dist(e)/p.d0, box, p.cx, p.cy); }, { passive:true });
  ['gesturestart','gesturechange'].forEach(function(ev){ box.addEventListener(ev, function(e){ e.preventDefault(); }, { passive:false }); });
  var end=function(e){ if(p && (!e.touches || e.touches.length<2)){ p=null; orZoomSave_(); } };
  box.addEventListener('touchend', end, { passive:true }); box.addEventListener('touchcancel', end, { passive:true });
  box.addEventListener('wheel', function(e){ if(!e.ctrlKey) return; e.preventDefault(); var r=box.getBoundingClientRect();
    orZoomSet_(orZ_()*Math.exp(-e.deltaY/200), box, e.clientX-r.left, e.clientY-r.top); clearTimeout(box._orZt); box._orZt=setTimeout(orZoomSave_, 300); }, { passive:false });
  orPan_(box);
}
/* One finger moves the week, by the app and not the browser (Dec 2026, Andrew: "it moves sometimes but most often not"). Left to the
   phone, a finger landing on a visit, a grey base block or the sticky hours was sometimes taken as a tap or the page's own scroll, and the
   week stayed put. The box is touch-action:none (CSS) and this moves scrollLeft / scrollTop itself. A tap (under 6px) is still a tap; a
   hold on a visit still drags it (team week) or shows its details; two fingers still pinch (orZoomBind_). A mouse keeps the browser's
   own scrolling.
   Smoother (Dec 2026, Andrew: "scrolling and sliding … it's glitchy"): the finger's movement is gathered and put on the week once a
   frame (it was every touch event — two or three a frame on a fast screen); a slide that sets off up or down stays up or down, and one
   that sets off sideways stays sideways (the week no longer wobbles); the speed is measured over the last 100 ms, and the glide slows
   by time (an iPhone's own 0.998 a millisecond), so it feels the same at 60 or 120 frames a second; up or down past the week's edge
   carries on to the page while the finger is down, never in the glide. */
var OR_PAN_DECEL=0.998, OR_PAN_VMAX=4.5;
function orPan_(box){
  if(box._orPan) return; box._orPan=true;
  var P=null, glide=0, pts={}, n=0, MOVE=6, acc={ x:0, y:0 }, raf=0;
  var stop=function(){ if(glide){ cancelAnimationFrame(glide); glide=0; } };
  /* moves the week by (dx, dy) — the finger's way, so the content follows it; page: what the week can't take up or down goes on to the page */
  var by=function(dx, dy, page){ var l0=box.scrollLeft, t0=box.scrollTop;
    if(dx) box.scrollLeft=l0-dx; if(dy) box.scrollTop=t0-dy;
    var mx=box.scrollLeft-l0, my=box.scrollTop-t0, left=dy+my;
    if(page && Math.abs(left)>0.5) window.scrollBy(0, -left);
    return { x:Math.abs(mx)>0.2, y:Math.abs(my)>0.2 || (page && Math.abs(left)>0.5) }; };
  var flush=function(){ raf=0; if(!acc.x && !acc.y) return; var dx=acc.x, dy=acc.y; acc.x=acc.y=0; by(dx, dy, true); };
  box.addEventListener('pointerdown', function(e){ if(e.pointerType==='mouse') return; pts[e.pointerId]=1; n++; stop();
    if(n>1){ P=null; acc.x=acc.y=0; return; }   // a second finger: the pinch has it
    P={ id:e.pointerId, x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY, on:false, lock:'', s:[] }; });
  box.addEventListener('pointermove', function(e){ if(!P || e.pointerId!==P.id) return;
    if(box.querySelector('.orBlock.dragging')){ P=null; acc.x=acc.y=0; return; }   // a held visit is being moved
    if(!P.on){ var ax=Math.abs(e.clientX-P.x0), ay=Math.abs(e.clientY-P.y0); if(ax+ay<MOVE) return;
      P.on=true; P.lock=ay>ax*1.6 ? 'y' : ax>ay*1.6 ? 'x' : ''; P.x=P.x0; P.y=P.y0; box.classList.add('orPanning'); }
    var dx=e.clientX-P.x, dy=e.clientY-P.y; P.x=e.clientX; P.y=e.clientY;
    if(P.lock==='y') dx=0; if(P.lock==='x') dy=0;
    acc.x+=dx; acc.y+=dy;
    P.s.push({ t:e.timeStamp, x:e.clientX, y:e.clientY }); while(P.s.length>2 && e.timeStamp-P.s[0].t>100) P.s.shift();
    if(!raf) raf=requestAnimationFrame(flush); });
  var up=function(e){ if(pts[e.pointerId]){ delete pts[e.pointerId]; n=Math.max(0, n-1); }
    if(!P || e.pointerId!==P.id) return; var was=P; P=null; box.classList.remove('orPanning'); if(!was.on) return;
    if(raf){ cancelAnimationFrame(raf); flush(); }
    box._orPanEnd=Date.now();
    var s=was.s, last=s[s.length-1];
    if(e.type==='pointercancel' || !last || s.length<2 || e.timeStamp-last.t>80) return;   // the finger stopped before it let go: no glide
    var dt=Math.max(16, last.t-s[0].t), cap=function(v){ return Math.max(-OR_PAN_VMAX, Math.min(OR_PAN_VMAX, v)); };
    var vx=was.lock==='y' ? 0 : cap((last.x-s[0].x)/dt), vy=was.lock==='x' ? 0 : cap((last.y-s[0].y)/dt);   // px a millisecond
    if(Math.abs(vx)<0.15 && Math.abs(vy)<0.15) return;
    var prev=0;
    var go=function(ts){ if(!prev){ prev=ts; glide=requestAnimationFrame(go); return; }
      var ms=Math.min(40, ts-prev); prev=ts; var k=Math.pow(OR_PAN_DECEL, ms);
      var m=by(vx*ms, vy*ms, false); if(!m.x) vx=0; if(!m.y) vy=0;
      vx*=k; vy*=k;
      if(Math.abs(vx)<0.02 && Math.abs(vy)<0.02){ glide=0; return; }
      glide=requestAnimationFrame(go); };
    glide=requestAnimationFrame(go); };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('wheel', stop, { passive:true });
  /* a slide is never also a tap on what it started on */
  box.addEventListener('click', function(e){ if(box._orPanEnd && Date.now()-box._orPanEnd<350){ e.stopPropagation(); e.preventDefault(); } }, true);
}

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
    occ[d]=items.filter(function(it){ return !it.allDay && d>=tr.from && d<=tr.to && orOccur_(it, d, d).length; }).sort(function(a,b){ return a.from<b.from?-1:1; });
    occ[d].concat(d>=tr.from && d<=tr.to ? orRhythmOn_(d).filter(function(r){ return !r.allDay; }) : []).forEach(function(it){ h0=Math.min(h0, Math.floor(orMin_(it.from)/60)*60); h1=Math.max(h1, Math.ceil(orMin_(it.to)/60)*60); });
  });
  var hours=[]; for(var m=h0; m<h1; m+=60) hours.push(m);
  var H=hours.length*OR_HOUR_PX;
  var h='<div class="orWeekNav"><button class="weekArrow" id="orWkPrev" aria-label="'+esc(t('Previous week'))+'"'+(w0<=orMonday_(tr.from)?' disabled':'')+'>‹</button>'+
    '<div class="calTitle" id="orWkTitle">'+esc(orDay_(days[0])+' – '+orDay_(days[6]))+'</div>'+
    '<button class="weekArrow" id="orWkNext" aria-label="'+esc(t('Next week'))+'"'+(w0>=orMonday_(tr.to)?' disabled':'')+'>›</button></div>';
  if(can) h+='<p class="hint" id="orWkHint">'+esc(t('Tap an empty time to add a visit. Hold a visit and drag it to move it.'))+'</p>';
  h+=orZoomHtml_();
  h+='<div class="orWkScroll orWkBox orZoomable" id="orWkBox" style="'+orZvars_()+'" data-noptr="1" data-orwkbox="team:'+esc(tr.id)+':'+w0+'"><div class="orWeek" id="orWeek" data-orh0="'+h0+'" data-orw="740" data-orhrs="'+hours.length+'" style="min-width:'+orZwpx_(740)+'"><div class="orWkHead"><span></span>'+days.map(function(d){
    var inS=d>=tr.from && d<=tr.to;
    return '<span class="'+(inS?'':'out ')+(d===today?'today':'')+'">'+esc(t(OR_DOW[orWd_(d)]))+'<b>'+Number(d.slice(8))+'</b></span>'; }).join('')+'</div>';
  /* all-day things (a holiday, Christmas week) sit in a row of their own over the hours, as in Google Calendar */
  var allD=days.map(function(d){ return items.filter(function(it){ return it.allDay && d>=tr.from && d<=tr.to && orOccur_(it, d, d).length; }); });
  var allR=days.map(function(d){ return d>=tr.from && d<=tr.to ? orRhythmOn_(d).filter(function(r){ return r.allDay; }) : []; });   // the base's all-day ones: the Sabbath
  if(allD.concat(allR).some(function(x){ return x.length; })) h+='<div class="orWkAll" id="orWkAll"><span class="orWkAllLbl">'+esc(t('All day'))+'</span>'+days.map(function(d, i){
    return '<div class="orWkAllCell">'+allR[i].map(function(r){ return '<span class="orAllChip base" data-orbase="'+esc(r.id)+'">'+esc((r.icon||'')+' '+t(r.name))+'</span>'; }).join('')+allD[i].map(function(it){ return '<button type="button" class="orAllChip'+(it.min?'':' own')+'" data-orvisit="'+esc(it.id)+'|'+d+'"'+(can?'':' disabled')+'>'+esc(orItemName_(it))+'</button>'; }).join('')+'</div>'; }).join('')+'</div>';
  h+='<div class="orWkBody"><div class="orWkHours">'+hours.map(function(m){ return '<span style="height:'+orZpx_(OR_HOUR_PX)+'">'+esc(orTime_(orHm_(m)))+'</span>'; }).join('')+'</div>';
  days.forEach(function(d){
    var inS=d>=tr.from && d<=tr.to, list=occ[d], lanes=[], at=[];
    list.forEach(function(it){   // side by side where two meet
      var a=orMin_(it.from), b=orMin_(it.to), L=0;
      while(lanes[L]!=null && lanes[L]>a) L++;
      lanes[L]=b; at.push(L);
    });
    var nL=Math.max(1, lanes.length);
    h+='<div class="orWkCol'+(inS?'':' out')+(d===today?' today':'')+'" data-orcol="'+d+'"'+(inS && can?' data-orcolcan="1"':'')+' style="height:'+orZpx_(H)+'">'+(d===today ? orNowLineHtml_(h0, h1) : '');
    if(inS) orRhythmOn_(d).filter(function(r){ return !r.allDay; }).forEach(function(r){
      var top=(orMin_(r.from)-h0)/60*OR_HOUR_PX, ht=Math.max(14, (orMin_(r.to)-orMin_(r.from))/60*OR_HOUR_PX-1);
      h+='<div class="orBase" data-orbase="'+esc(r.id)+'" style="top:'+orZpx_(top)+';height:'+orZpx_(ht)+'" title="'+esc(t(r.name)+' '+orTimes_(r.from, r.to))+'"><span>'+esc((r.icon||'')+' '+t(r.name))+'</span></div>';
    });
    list.forEach(function(it, i){
      var top=(orMin_(it.from)-h0)/60*OR_HOUR_PX, ht=Math.max(22, (orMin_(it.to)-orMin_(it.from))/60*OR_HOUR_PX-2);
      h+='<button type="button" class="orBlock'+(it.freq!=='none'?' rep':'')+(it.min?'':' own')+(orEvHi_(it)?' evHi':'')+'" data-orvisit="'+esc(it.id)+'|'+d+'"'+(can && it.freq==='none' && !(it.end>it.date) ? ' data-ordrag="'+esc(it.id)+'"' : '')+(can?'':' disabled')+
        ' style="top:'+orZpx_(top)+';height:'+orZpx_(ht)+';left:calc('+(at[i]*100/nL)+'% + 1px);width:calc('+(100/nL)+'% - 2px)">'+
        '<b>'+orEvTag_(it)+esc(orItemName_(it))+'</b><span>'+esc(orTime_(it.from))+(it.freq!=='none'?' 🔁':'')+(it.group && orGroupOf_(tr.id, it.group) ? ' · '+esc(orGroupOf_(tr.id, it.group).name) : '')+'</span></button>';
    });
    h+='</div>';
  });
  return h+'</div></div></div>';
}
function orBindWeek_(tr){
  var wk=document.getElementById('orWeek'); if(!wk) return;
  orNowTick_();
  var can=S.or.data.canEdit, h0=Number(wk.getAttribute('data-orh0'))||420;
  var pv=document.getElementById('orWkPrev'), nx=document.getElementById('orWkNext');
  if(pv) pv.onclick=function(){ gpTap(); S.or.wk=orAddDays_(orWeekStart_(tr), -7); render(); };
  if(nx) nx.onclick=function(){ gpTap(); S.or.wk=orAddDays_(orWeekStart_(tr), 7); render(); };
  if(!can) return;
  /* an empty place: a new visit there */
  wk.querySelectorAll('[data-orcolcan]').forEach(function(col){ col.onclick=function(e){
    if(e.target.closest('.orBlock') || Date.now()-(S.or.dragEnd||0)<400) return;
    var r=col.getBoundingClientRect(), m=h0+Math.floor((e.clientY-r.top)/orHp_()*2)*30;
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
      var top=was.top0+(was.y-was.y0)-r.top, nm=h0+Math.round(top/orHp_()*4)*15;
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
function orFormNew_(tr, date){ var d=date||tr.from; return { id:'', kind:'base', min:'', sub:'', title:'', place:'', date:d, end:d, allDay:false, from:'09:00', to:'11:00', freq:'none', days:[orWd_(d)], until:tr.to, skip:[], people:'', group:'', note:'', occ:'', q:'' }; }
/* The visit form, step by step (Dec 2026, Andrew: "when click on base ministry or outside ministry show what you're selecting … its just
   confusing"): 1 · what is it — a base ministry, an outside ministry or something of our own, three big buttons, the chosen one filled
   with ✓; 2 · which one — that group's ministries as tiles (base: Work duties apart), the chosen tile filled, and one line saying what
   is chosen; 3 · when — the first day and the last (several days in a row: Christmas week), all day or from–to, and repeat. */
var OR_KINDS=[['base','🏛','Base ministry','On our base'],['outside','🤝','Outside ministry','A ministry we partner with'],['own','✨','Something else','Orientation, a holiday, a base tour…']];
function orKindOf_(it){ if(!(it && it.min)) return 'own'; var e=orEntry_(it.min); return e && e.group==='outside' ? 'outside' : 'base'; }
function orKindHtml_(f){
  return '<div class="orChoice orKind" id="orKind" role="radiogroup">'+OR_KINDS.map(function(k){ var on=f.kind===k[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" data-orfkind="'+k[0]+'" class="orChoiceBtn'+(on?' on':'')+'"><span class="orChoiceIc">'+k[1]+'</span><b>'+esc(t(k[2]))+'</b><small>'+esc(t(k[3]))+'</small>'+(on ? '<span class="orChoiceTick" aria-hidden="true">✓</span>' : '')+'</button>'; }).join('')+'</div>';
}
function orOwnHtml_(f){
  var used=orPresetsUsed_(), chip=function(p, i, k){ var on=String(f.title||'').toLowerCase()===p.title.toLowerCase();
    return '<button type="button" class="chip'+(on?' on':'')+'" data-orpreset="'+k+'|'+i+'">'+esc(k==='b' ? t(p.title) : p.title)+'</button>'; };
  return '<div class="orOwn" id="orOwn"><div class="hint" style="margin:0 0 6px">'+esc(t('Start from one, then change the words as you like:'))+'</div>'+
    '<div class="chips orPresets">'+OR_PRESETS.map(function(p, i){ return chip(p, i, 'b'); }).join('')+used.map(function(p, i){ return chip(p, i, 'u'); }).join('')+'</div>'+
    '<label class="f" for="orfTitle">'+esc(t('Title'))+'</label><input type="text" id="orfTitle" maxlength="80" value="'+esc(f.title||'')+'" placeholder="'+esc(t('e.g. Orientation'))+'">'+
    '<label class="f" for="orfPlace">'+esc(t('Where (optional)'))+'</label><input type="text" id="orfPlace" maxlength="120" value="'+esc(f.place||'')+'" placeholder="'+esc(t('e.g. The meeting room'))+'"></div>';
}
function orNeed_(f, tr){ var g=orGroupOf_(tr.id, f.group); return Number(f.people) || (g && Number(g.n)) || Number(tr.size) || 1; }
function orAvailFor_(f, key, need, sub){ return f.allDay ? { state:'open', note:t('All day') } : orAvail_(key, f.date, f.from, f.to, need, f.id, sub); }
var OR_ST_WORD={ free:'Free', open:'No set times', nottime:'Not at that time', full:'Full', notday:'Not that day', closed:'Closed' };
function orPickHtml_(f, tr){
  var need=orNeed_(f, tr), q=String(f.q||'').trim().toLowerCase(), g=f.kind==='outside' ? 'outside' : 'base';
  var rows=[]; orMinList_().filter(function(x){ return x.group===g || x.key===f.min; }).forEach(function(x){ var subs=orSubs_(x.key);
    if(!subs.length){ rows.push({ x:x, sub:'', a:orAvailFor_(f, x.key, need), runs:orRunsTxt_(orSlotsOf_(x.key)) }); return; }
    subs.forEach(function(sb){ rows.push({ x:x, sub:sb.id, sbName:sb.name, a:orAvailFor_(f, x.key, need, sb.id), runs:orRunsTxt_(sb.slots) }); }); });
  var all=rows.length;
  rows=rows.filter(function(r){ return !q || (orMinName_(r.x.key)+' '+r.x.name+' '+(r.sbName||'')+' '+(r.x.cat==='work' ? t('Work duties') : '')).toLowerCase().indexOf(q)>-1 || (r.x.key===f.min && (r.sub||'')===(f.sub||'')); });
  var sel=rows.filter(function(r){ return r.x.key===f.min && (r.sub||'')===(f.sub||''); })[0], D=orDutiesOn_(f);
  var h='<div id="orPick" class="orPickWrap">';
  if(D) h+='<div class="orSel on" id="orSel" aria-live="polite">✓ '+esc(t('Chosen:'))+' <b>'+esc(D.map(orPickName_).join(', '))+'</b> <span class="orSelSt">'+esc(gpT(orAllWork_(D) ? '{n} work duties' : '{n} places',{n:D.length}))+'</span></div>';
  else h+='<div class="orSel'+(sel ? ' on' : '')+'" id="orSel" aria-live="polite">'+(sel ? '✓ '+esc(t('Chosen:'))+' <b>'+esc(orMinName_(sel.x.key)+(sel.sbName ? ' · '+sel.sbName : ''))+'</b> <span class="orSelSt" data-orst="'+sel.a.state+'">'+esc(t(OR_ST_WORD[sel.a.state]||''))+(sel.a.note && sel.a.state!=='open' ? ' · '+esc(sel.a.note) : '')+'</span>'+
      (sel.runs ? '<span class="orSelRuns" id="orSelRuns">🕒 '+esc(gpT('It runs {when}. Pick the days your team goes below — nothing is added for you.',{when:sel.runs}))+'</span>' : '')
    : esc(t('Tap one to choose it.')))+'</div>';
  var tile=function(r){
    var wk=r.x.cat==='work', on=D ? orDutyIdx_(f, r.x.key, r.sub)>-1 : sel===r, off=!on && (r.a.state==='full' || r.a.state==='closed' || r.a.state==='notday');
    var also=f.from && f.to && !f.allDay ? orOthers_(r.x.key, f.date, f.from, f.to, S.or.trip) : [];
    return '<button type="button" class="orTile '+r.a.state+(on?' on':'')+'" data-orfmin="'+esc(r.x.key)+'" data-orfsub="'+esc(r.sub||'')+'"'+(wk ? ' data-orfwork="1"' : '')+(off ? ' disabled' : '')+' aria-pressed="'+on+'">'+
      '<span class="orTileIc">'+esc(orMinIcon_(r.x.key))+'</span><b>'+esc(orMinLabel_(r.x.key))+(r.sbName ? '<small> · '+esc(r.sbName)+'</small>' : '')+'</b>'+
      '<span class="orTileSt">'+(on ? '✓ '+esc(t('Chosen')) : esc((r.a.state==='open' ? '' : OR_ST_ICON[r.a.state]+' ')+t(OR_ST_WORD[r.a.state]||'')))+'</span>'+
      (r.a.note && r.a.state!=='open' && r.a.state!=='nottime' && r.a.state!=='notday' ? '<span class="orTileNote">'+esc(r.a.note)+'</span>' : '')+
      (r.runs ? '<span class="orTileRuns" data-ortileruns="1">🕒 '+esc(r.runs)+'</span>' : '')+
      (also.length ? '<span class="orTileAlso" data-oralso="'+esc(r.x.key)+'">👥 '+esc(t('Also there:'))+' '+esc(also.map(function(o){ return o.name; }).join(', '))+'</span>' : '')+'</button>'+
      (r.a.state==='nottime' && !f.allDay ? '<span class="orSlotChips">'+(r.a.slots||[]).map(function(sl){ return '<button type="button" class="chip orSlotChip" data-orfslot="'+esc(r.x.key+'|'+sl.from+'|'+sl.to+(r.sub?'|'+r.sub:''))+'">'+esc(gpT('Use its time: {times}',{times:orTimes_(sl.from, sl.to)}))+'</button>'; }).join('')+'</span>' : '');
  };
  var plain=rows.filter(function(r){ return r.x.cat!=='work'; }), work=rows.filter(function(r){ return r.x.cat==='work'; });
  if(plain.length && !f.id) h+='<p class="hint orDutyHint" id="orMultiHint">'+esc(t('Tap more than one to add the same visit to several places at once — each is saved as its own visit.'))+'</p>';
  h+='<div class="orTiles">'+plain.map(tile).join('')+'</div>';
  if(work.length){ h+='<div class="orTilesHead" id="orPickWork">🧹 '+esc(t('Work duties'))+'</div>'+(f.id ? '' : '<p class="hint orDutyHint" id="orDutyHint">'+esc(t('Tap more than one to send people to several duties at once, each with its own number.'))+'</p>')+
    '<div class="orTiles">'+work.map(tile).join('')+'</div>'; }
  if(D) h+=orDutiesHtml_(f, tr);
  if(!rows.length) h+='<p class="sub">'+esc(all ? t('No ministry by that name.') : t('Nothing on this list yet — add them in Ministries & contacts.'))+'</p>';
  return h+'</div>';
}
/* Work duties, several at once (Dec 2026, Andrew: "under work duties, be able to select multiple and assign numbers to each thing"):
   a new visit may take more than one duty — f.duties = [{key, n}] — and is saved as one visit a duty, each with its own number */
/* Several places at once (Dec 2026, Andrew: "when adding a visit for the outreach team schedules, be able to select more than one"):
   any tile — a ministry, one of its schools, a work duty — on a NEW visit goes in or out of f.duties = [{key, sub, n}]; with two or more,
   Save makes one visit a place, same day, time and repeat. A visit opened again stays one visit: a tap swaps it. */
function orDutiesOn_(f){ return !f.id && f.duties && f.duties.length>1 ? f.duties : null; }
function orDutyIdx_(f, key, sub){ var D=f.duties||[]; for(var i=0;i<D.length;i++) if(D[i].key===key && (D[i].sub||'')===(sub||'')) return i; return -1; }
function orDutyKey_(d){ return d.key+(d.sub ? '~'+d.sub : ''); }
function orPickName_(d){ var sb=d.sub && orSubOf_(d.key, d.sub); return orMinLabel_(d.key)+(sb ? ' · '+sb.name : ''); }
function orAllWork_(D){ var L=orMinList_(); return D.every(function(d){ return !d.sub && L.some(function(x){ return x.key===d.key && x.cat==='work'; }); }); }
function orDutiesHtml_(f, tr){
  var work=orAllWork_(f.duties);
  return '<div class="orDuties" id="orDuties"><div class="orTilesHead">👥 '+esc(t(work ? 'How many on each duty?' : 'How many going to each?'))+'</div>'+f.duties.map(function(d){ var k=orDutyKey_(d), nm=orPickName_(d);
    return '<label class="orDutyRow" data-orduty="'+esc(k)+'"><span class="orDutyName">'+esc(orMinIcon_(d.key)+' '+nm)+'</span>'+
      '<input type="number" inputmode="numeric" min="1" max="500" data-ordutyn="'+esc(k)+'" value="'+esc(String(d.n||''))+'" placeholder="'+esc(work ? t('People') : t('Whole team'))+'" aria-label="'+esc(gpT('People on {duty}',{duty:nm}))+'"></label>'; }).join('')+
    '<p class="hint" style="margin:4px 0 0">'+esc(gpT('Saved as {n} visits at the same time — each can be changed later on its own.',{n:f.duties.length}))+'</p></div>';
}
function orDutyAt_(f, k){ var i=k.lastIndexOf('~'), key=i>-1 ? k.slice(0, i) : k, sub=i>-1 ? k.slice(i+1) : ''; return orDutyIdx_(f, key, sub); }
/* a tile tapped on a new visit: in or out of the list; the first one is what the rest of the form checks against */
function orDutyToggle_(f, key, sub){
  sub=sub||''; f.duties=f.duties||[];
  if(!f.duties.length && f.min) f.duties.push({ key:f.min, sub:f.sub||'', n:f.people||'' });
  var i=orDutyIdx_(f, key, sub);
  if(i>-1) f.duties.splice(i,1); else f.duties.push({ key:key, sub:sub, n:f.duties.length ? '' : (f.people||'') });
  if(f.duties.length===1 && f.duties[0].n && !f.people){ f.people=f.duties[0].n; var pp=document.getElementById('orfPeople'); if(pp) pp.value=f.people; }
  f.min=f.duties.length ? f.duties[0].key : ''; f.sub=f.duties.length ? (f.duties[0].sub||'') : '';
  if(f.duties.length<2) f.duties=[];
}
/* a repeating visit: the days it lands on that are full or closed, with one tap to leave them out */
function orConflictsHtml_(f, tr){
  if(!f.min || (f.freq==='none' && !(f.end>f.date)) || f.allDay) return '<div id="orConf"></div>';
  var it={ date:f.date, end:f.freq==='none' ? f.end : '', freq:f.freq, days:f.days, until:f.until||tr.to, skip:[] }, need=orNeed_(f, tr), bad=[], days=orOccur_(it, tr.from, tr.to);
  days.forEach(function(d){ if(f.skip.indexOf(d)>-1) return; var a=orAvail_(f.min, d, f.from, f.to, need, f.id, f.sub||undefined); if(a.state==='full' || a.state==='closed' || a.state==='notday' || a.state==='nottime') bad.push({ d:d, a:a }); });
  var h='<div id="orConf" class="orConf"><div class="hint">'+(f.freq==='none' ? '📆 ' : '🔁 ')+''+esc(gpT('{n} days',{n:days.filter(function(d){ return f.skip.indexOf(d)<0; }).length}))+': '+
    esc(days.filter(function(d){ return f.skip.indexOf(d)<0; }).map(function(d){ return orDay_(d); }).join(', '))+'</div>';
  if(bad.length && f.freq==='none') h+='<div class="orBad">⚠️ '+bad.map(function(b){ return esc(orDay_(b.d)+' — '+(b.a.state==='full' ? t('full') : b.a.state==='closed' ? t('closed') : b.a.state==='notday' ? t('not that day') : t('not at that time'))); }).join(' · ')+'</div>';
  else if(bad.length) h+='<div class="orBad">⚠️ '+bad.map(function(b){ return esc(orDay_(b.d)+' — '+(b.a.state==='full' ? t('full') : b.a.state==='closed' ? t('closed') : b.a.state==='notday' ? t('not that day') : t('not at that time'))); }).join(' · ')+
    ' <button type="button" class="linkbtn" id="orSkipBad">'+esc(t('Leave these days out'))+'</button></div>';
  if(f.skip.length) h+='<div class="hint orSkipped">'+esc(t('Left out:'))+' '+f.skip.map(function(d){ return '<button type="button" class="chip" data-orunskip="'+d+'">'+esc(orDay_(d))+' ↩</button>'; }).join(' ')+'</div>';
  return h+'</div>';
}
/* The form, one step a screen (Dec 2026, Andrew: "on the phone … the layout of the input is a bit too much and can get easy to get
   confused … a step by step thing … when you click on the day you want to add a schedule, it shows first for what team, and then rest
   of the info … make it clear to what you're inputting"). Steps (orFSteps_): 👥 which team (only from the calendar, when more than one
   team is here that day) · 🏛 what · 📅 when · ✏️ who goes and a note. On top, always, what is being put in so far (#orFSum): the
   team, what, when — each a tap back to its step — and the steps themselves (#orFProg, `data-orfstep`). At the foot ‹ Back · Next ›;
   a new visit is saved on the last step, a visit opened again can be saved on any. */
var OR_FSTEP={ team:['👥','Team','Which team is this for?'], what:['🏛','What','What are they doing?'], when:['📅','When','When is it?'], more:['✏️','Details','Who goes, and anything to add'] };
function orFHere_(f){ return orCalTrips_().filter(function(x){ return x.from<=f.date && x.to>=f.date; }); }
function orFSteps_(f){ return (S.or.sheet && !f.id && orFHere_(f).length>1 ? ['team'] : []).concat(['what','when','more']); }
function orFStep_(f){ var L=orFSteps_(f); return L.indexOf(f.step)>-1 ? f.step : L[0]; }
function orFWhat_(f){
  if(f.kind==='own') return f.title ? { ic:'✨', txt:f.title } : null;
  var D=orDutiesOn_(f); if(D) return { ic:orMinIcon_(D[0].key), txt:D.map(function(d){ return orPickName_(d); }).join(', ') };
  if(!f.min) return null; var sb=f.sub && orSubOf_(f.min, f.sub);
  return { ic:orMinIcon_(f.min), txt:orMinName_(f.min)+(sb ? ' · '+sb.name : '') };
}
function orFSumHtml_(f, tr){
  var steps=orFSteps_(f), cur=orFStep_(f), what=orFWhat_(f), g=orGroupOf_(tr.id, f.group);
  var also=(f.also||[]).map(function(id){ var x=orTrip_(id); return x && x.id!==tr.id ? (x.name||t('Team')) : ''; }).filter(Boolean);
  var row=function(k, ic, txt, empty){ var can=steps.indexOf(k)>-1;
    return '<'+(can ? 'button type="button" data-orfstep="'+k+'"' : 'div')+' class="orFSumRow'+(k===cur?' on':'')+(txt?'':' empty')+'"><span class="orFSumIc" aria-hidden="true">'+ic+'</span><span class="orFSumTxt">'+esc(txt || empty)+'</span>'+(can && k!==cur ? '<span class="orFSumGo" aria-hidden="true">›</span>' : '')+'</'+(can ? 'button' : 'div')+'>'; };
  return '<div class="orFSum" id="orFSum"><div class="orFSumHead">'+esc(f.id ? t('You are changing') : t('You are adding'))+'</div>'+
    '<div class="orFSumTeam cal-'+orTeamColor_(tr.id)+'">'+row('team', '<i class="calDot"></i>', (tr.name||t('Team'))+(g ? ' · '+g.name : '')+(also.length ? ' + '+also.join(', ') : ''), '')+'</div>'+
    row('what', what ? esc(what.ic) : '🏛', what ? what.txt : '', t('What — not chosen yet'))+
    row('when', '📅', orWhenText_(f), '')+'</div>'+
    '<ol class="orFProg" id="orFProg" aria-label="'+esc(t('Steps'))+'">'+steps.map(function(k, i){ var at=steps.indexOf(cur), st=i<at ? ' done' : i===at ? ' on' : '';
      return '<li><button type="button" class="orFProgB'+st+'" data-orfstep="'+k+'"'+(i===at ? ' aria-current="step"' : '')+'><span class="orFProgN">'+(i<at ? '✓' : (i+1))+'</span>'+esc(t(OR_FSTEP[k][1]))+'</button></li>'; }).join('')+'</ol>';
}
function orFormHtml_(tr){
  var f=S.or.form, isNew=!f.id, own=f.kind==='own', multi=f.freq==='none' && f.end>f.date;
  var steps=orFSteps_(f), cur=orFStep_(f), at=steps.indexOf(cur), last=at===steps.length-1;
  var h='<div class="card orForm" id="orForm" data-orfcur="'+cur+'">'+orFSumHtml_(f, tr)+
    '<h4 class="orFTitle" id="orFTitle"><span class="orFTitleN">'+esc(gpT('Step {n} of {m}',{n:at+1, m:steps.length}))+'</span>'+esc(OR_FSTEP[cur][0]+' '+t(OR_FSTEP[cur][2]))+'</h4>';
  if(cur==='team'){
    h+='<div class="orSheetFor orTeamList" id="orSheetFor">'+orFHere_(f).map(function(x){ var on=x.id===tr.id;
      return '<button type="button" class="orTeamBig cal-'+orTeamColor_(x.id)+(on?' on':'')+'" data-orfteam="'+esc(x.id)+'" aria-pressed="'+on+'"><i class="calDot" aria-hidden="true"></i><span><b>'+esc(x.name||t('Team'))+'</b><small>'+esc(orRange_(x.from, x.to)+(x.size ? ' · '+gpT('{n} people',{n:x.size}) : ''))+'</small></span>'+(on ? '<span class="orChoiceTick" aria-hidden="true">✓</span>' : '')+'</button>'; }).join('')+'</div>';
  }
  if(cur==='what'){
    h+=orKindHtml_(f);
    h+='<div class="orFSub">'+esc(own ? t('What is it called?') : f.kind==='outside' ? t('Which outside ministry?') : t('Which base ministry?'))+'</div>';
    if(own) h+=orOwnHtml_(f);
    else h+=((orMinList_().filter(function(x){ return x.group===(f.kind==='outside' ? 'outside' : 'base'); }).length>6) ? '<input type="search" id="orfFind" placeholder="'+esc(t('Search a ministry'))+'" value="'+esc(f.q||'')+'" autocomplete="off">' : '')+orPickHtml_(f, tr);
  }
  if(cur==='when'){
    h+='<button type="button" class="orSwitch'+(f.allDay?' on':'')+'" id="orfAllDay" role="switch" aria-checked="'+!!f.allDay+'"><span class="orSwitchKnob" aria-hidden="true"></span>'+esc(t('All day'))+'</button>'+
      '<div class="orTwo"><label class="f">'+esc(t('Starts'))+'<input type="date" id="orfDate" value="'+esc(f.date)+'" min="'+esc(tr.from)+'" max="'+esc(tr.to)+'"></label>'+
        (f.freq==='none' ? '<label class="f">'+esc(t('Ends'))+'<input type="date" id="orfEnd" value="'+esc(f.end>f.date ? f.end : f.date)+'" min="'+esc(f.date)+'" max="'+esc(tr.to)+'"></label>' : '')+'</div>';
    if(!f.allDay) h+='<div class="orTwo"><label class="f">'+esc(t('From'))+'<input type="time" id="orfFrom" value="'+esc(f.from)+'"></label><label class="f">'+esc(t('To'))+'<input type="time" id="orfTo" value="'+esc(f.to)+'"></label></div>';
    var sb=!own && f.min && !orDutiesOn_(f) ? (f.sub ? (orSubOf_(f.min, f.sub)||{}).slots : orSlotsOf_(f.min)) : null, runs=sb ? orRunsTxt_(sb) : '';
    if(runs) h+='<p class="hint orFRuns" id="orFRuns">🕒 '+esc(gpT('{min} runs {when}.',{min:orMinName_(f.min), when:runs}))+'</p>';
    h+=orRepeatHtml_(f, tr);
    h+='<p class="hint orWhenLine" id="orWhenLine">'+esc(orWhenText_(f))+'</p>';
    h+=orRhyWarnHtml_(f, tr);
    if(!own) h+=orConflictsHtml_(f, tr);
  }
  if(cur==='more'){
    var grps=orGroups_(tr.id), fg=orGroupOf_(tr.id, f.group);
    if(grps.length) h+='<label class="f">'+esc(t('Who goes?'))+'</label><div class="chips orWho" id="orfWho">'+[{ id:'', name:t('Whole team'), n:tr.size }].concat(grps).map(function(g){ var on=(f.group||'')===g.id;
      return '<button type="button" class="chip'+(on?' on':'')+'" data-orfgroup="'+esc(g.id)+'" aria-pressed="'+on+'">'+(on ? '✓ ' : '')+esc(g.name)+(g.n ? ' · '+esc(String(g.n)) : '')+'</button>'; }).join('')+'</div>';
    h+='<div class="orTwo" id="orfPeopleBox"'+((orDutiesOn_(f)||[]).length>1 ? ' hidden' : '')+'><label class="f">'+esc(t('How many going'))+'<input type="number" inputmode="numeric" min="1" id="orfPeople" value="'+esc(String(f.people||''))+'" placeholder="'+esc(String((fg && fg.n) || tr.size || ''))+'"></label></div>';
    if(orDutiesOn_(f)) h+='<p class="hint">'+esc(t('How many on each was set with what they are doing.'))+'</p>';
    h+='<label class="f" for="orfNote">'+esc(own ? t('Description') : t('Note'))+'</label><textarea id="orfNote" rows="'+(own?3:2)+'" maxlength="'+(own?600:300)+'" placeholder="'+esc(own ? t('What it is, and anything to bring') : t('What to bring, who meets them…'))+'">'+esc(f.note||'')+'</textarea>';
    var others=orCalTrips_().filter(function(x){ return x.id!==tr.id && x.from<=f.date && x.to>=f.date; });
    if(others.length){ var al=f.also||[];
      h+='<div class="orAlso" id="orfAlso"><label class="f">'+esc(isNew ? t('Also add the same to') : t('Also add a copy to'))+'</label><div class="chips">'+others.map(function(x){ var on=al.indexOf(x.id)>-1;
        return '<button type="button" class="chip orTeamPick cal-'+orTeamColor_(x.id)+(on?' on':'')+'" data-orfalso="'+esc(x.id)+'" aria-pressed="'+on+'"><i class="calDot" aria-hidden="true"></i>'+(on ? '✓ ' : '')+esc(x.name||t('Team'))+'</button>'; }).join('')+'</div>'+
        '<p class="hint" style="margin:4px 0 0">'+esc(t('For things the teams share — each team gets its own copy, to change later on its own.'))+'</p></div>'; }
    if(!isNew && (f.freq!=='none' || multi)) h+='<p class="hint">'+esc(t('Changes apply to every day of this visit. To change one day, leave it out and add it on its own.'))+'</p>';
  }
  var saveLbl=isNew ? (own ? t('Add it') : t('Add this visit')) : t('Save');
  h+='<div class="orFNav" id="orFNav">'+(at>0 ? '<button type="button" class="btn ghost" id="orfBack">‹ '+esc(t('Back'))+'</button>' : '<button type="button" class="btn ghost" id="orfCancel">'+esc(t('Cancel'))+'</button>')+
    (!last ? '<button type="button" class="btn'+(isNew ? '' : ' ghost')+'" id="orfNext">'+esc(t('Next'))+' ›</button>' : '')+
    (last || !isNew ? '<button type="button" class="btn" id="orfSave">'+esc(saveLbl)+'</button>' : '')+'</div>';
  if(at>0) h+='<div class="orBtns orFCancelRow"><button type="button" class="linkbtn" id="orfCancel">'+esc(t('Cancel'))+'</button></div>';
  if(!isNew && cur==='more') h+='<div class="orBtns">'+(f.freq!=='none' && f.occ ? '<button class="linkbtn" id="orfDelDay">'+esc(gpT('Take out {day} only',{day:orDay_(f.occ)}))+'</button>' : '')+
    '<button class="linkbtn teamDelete" id="orfDel">'+esc(f.freq!=='none' || multi ? t('Remove every day of this visit') : t('Remove this visit'))+'</button></div>';
  return h+'</div>';
}
function orRhyWarnHtml_(f, tr){
  if(f.allDay) return '<div id="orRhyWarn"></div>';   // all day: of course it meets the week at the base
  var dates=orOccur_({ date:f.date, end:f.freq==='none' ? f.end : '', freq:f.freq, days:f.days, until:f.until||tr.to, skip:f.skip }, tr.from, tr.to);
  var hit=orRhythmHits_(dates, f.from, f.to);
  if(!hit.length) return '<div id="orRhyWarn"></div>';
  return '<div id="orRhyWarn" class="orBad clash">🔁 '+esc(t('That runs into the week at the base:'))+' '+esc(hit.map(function(r){ return t(r.name)+' '+(r.allDay ? t('All day') : orTimes_(r.from, r.to)); }).join(' · '))+'</div>';
}
/* Repeat, like Google Calendar (Dec 2026, Andrew: "choose the days of the week and if its recurring or not"): always in sight under
   the day and time — Does not repeat · Every day · Every weekday (Mon–Fri) · Pick the days (a round button a day) — and when it
   stops (the day the team leaves, unless changed). Picking a repeat makes it a one-day visit again; nothing new on the server:
   "Every weekday" is weekly on Mon–Fri. */
function orIsWeekdays_(f){ return f.freq==='weekly' && f.days.slice().sort().join()==='1,2,3,4,5'; }
function orRepeatHtml_(f, tr){
  var cur = f.freq==='none' ? 'none' : f.freq==='daily' ? 'daily' : orIsWeekdays_(f) ? 'weekdays' : 'weekly';
  var h='<div class="orRepeat" id="orRepeat"><div class="orRepeatHead">🔁 '+esc(t('Repeat'))+'</div><div class="chips orFreq">'+
    [['none',t('Does not repeat')],['daily',t('Every day')],['weekdays',t('Every weekday (Mon–Fri)')],['weekly',t('Pick the days')]].map(function(x){ var on=cur===x[0];
      return '<button type="button" class="chip'+(on?' on':'')+'" data-orfreq="'+x[0]+'" aria-pressed="'+on+'">'+(on ? '✓ ' : '')+esc(x[1])+'</button>'; }).join('')+'</div>';
  if(f.freq==='weekly') h+='<div class="orDays" role="group" aria-label="'+esc(t('Which days'))+'">'+[1,2,3,4,5,6,0].map(function(d){ var on=f.days.indexOf(d)>-1;
    return '<button type="button" class="orDayDot'+(on?' on':'')+'" data-orfday="'+d+'" aria-pressed="'+on+'" title="'+esc(t(OR_DOW[d]))+'">'+esc(t(OR_DOW[d]))+'</button>'; }).join('')+'</div>';
  if(f.freq!=='none') h+='<label class="f orUntil">'+esc(t('Until'))+'<input type="date" id="orfUntil" value="'+esc(f.until||tr.to)+'" min="'+esc(f.date)+'" max="'+esc(tr.to)+'"></label>'+
    '<p class="hint" style="margin:2px 0 0">'+esc((f.until||tr.to)===tr.to ? t('Until the team leaves.') : t('Stops before the team leaves.'))+'</p>';
  return h+'</div>';
}
function orRepeatText_(f){
  if(f.freq==='daily') return t('Every day');
  if(f.freq!=='weekly') return '';
  if(orIsWeekdays_(f)) return t('Every weekday (Mon–Fri)');
  return gpT('Every {days}',{ days:[1,2,3,4,5,6,0].filter(function(d){ return f.days.indexOf(d)>-1; }).map(function(d){ return t(OR_DOW[d]); }).join(', ') });
}
function orWhenText_(f){ if(f.freq!=='none'){ var tr=orTrip_(S.or.trip)||{}; return orRepeatText_(f)+' · '+gpT('from {a} until {b}',{ a:orDay_(f.date), b:orDay_(f.until||tr.to||f.date) })+' · '+(f.allDay ? t('All day') : orTimes_(f.from, f.to)); }
  return (f.end>f.date ? orRange_(f.date, f.end)+' · '+gpT('{n} days',{n:orOccur_({ date:f.date, end:f.end, freq:'none' }, f.date, f.end).length}) : orDay_(f.date, true))+' · '+(f.allDay ? t('All day') : orTimes_(f.from, f.to)); }
function orPickRefresh_(){
  var tr=orTrip_(S.or.trip), f=S.or.form; if(!tr || !f) return;
  var wl=document.getElementById('orWhenLine'); if(wl) wl.textContent=orWhenText_(f);
  var p=document.getElementById('orPick'), c=document.getElementById('orConf'), rw=document.getElementById('orRhyWarn');
  if(rw) rw.outerHTML=orRhyWarnHtml_(f, tr);
  if(p) p.outerHTML=orPickHtml_(f, tr); if(c) c.outerHTML=orConflictsHtml_(f, tr);
  var pb=document.getElementById('orfPeopleBox'); if(pb) pb.hidden=(orDutiesOn_(f)||[]).length>1;
  orBindPick_();
}
function orSave_(items, action, note, done, groups){ orSaveTo_(S.or.trip, items, action, note, done, groups); }
/* Saving a team's schedule (Dec 2026, Andrew: "some issues with adding things for teams schedules … might be a connectivity issue"):
   - its own "saving" flag — it shared the app-wide S.busy, so a save tapped while anything else was on its way did nothing at all,
     with no word; now a second tap says so;
   - `base` = the visits this page knew, so the server keeps any visit someone else added since (it used to be wiped);
   - a new visit gets its id here, so sending the same save again (one automatic retry when the connection drops or the store is
     busy) never makes it twice; the form stays open with what was typed until it is saved. */
function orNewId_(){ return 'ov'+Date.now().toString(36)+Math.random().toString(36).slice(2, 7); }
function orSaving_(on){ S.or.saving=on ? Date.now() : 0;
  var b=document.getElementById('orfSave'); if(b){ b.disabled=!!on; if(on){ b.setAttribute('data-was', b.textContent); b.textContent=t('Saving…'); } else if(b.getAttribute('data-was')) b.textContent=b.getAttribute('data-was'); } }
function orSaveTo_(tid, items, action, note, done, groups){
  var sc=orSched_(tid)||{};
  if(S.or.saving && Date.now()-S.or.saving<45000){ showMsg(t('Still saving — one moment.')); return; }
  var base=(sc.items||[]).map(function(x){ return x.id; });
  items=(items||[]).map(function(x){ if(x.id) return x; var y=JSON.parse(JSON.stringify(x)); y.id=orNewId_(); return y; });
  var payload={ items:items, note:note!=null ? note : (sc.note||''), groups:groups || sc.groups || [], base:base }, tries=0;
  orSaving_(true);
  var fail=function(err){ orSaving_(false); showMsg(OR_ERR[err] || t('Could not save — check your connection and tap Save again. What you typed is still here.')); };
  var go=function(){
    tries++;
    run('outreachSaveSched',[S.auth.user,S.auth.pin,orCampus_(),tid,payload,action||'save'],function(d){
      if(d && d.ok){ orSaving_(false); S.or.data=d; orFollowTeamsDb_(d); if(done) done(); render(); return; }
      if(d && d.err==='busy' && tries<3){ setTimeout(go, 900*tries); return; }
      fail(d && d.err);
    }, function(){ if(tries<2){ setTimeout(go, 1500); return; } fail(''); });
  };
  go();
}
/* Update every team's schedule at once (Dec 2026, Andrew): on the calendar's week, one button publishes every team whose schedule has
   changes its team can't see yet — a draft, or changed since it was published (outreachPublishAll). */
function orPubAllPending_(){
  return ((S.or.data && S.or.data.trips)||[]).filter(function(x){ var st=orStatusOf_(x.id); return x.status!=='cancelled' && (st==='draft' || st==='changed'); });
}
function orPubAllHtml_(){
  var L=orPubAllPending_();
  if(!L.length) return '<div class="orPubAll ok" id="orPubAll">✓ '+esc(t('Every team can see its latest schedule.'))+'</div>';
  return '<div class="orPubAll" id="orPubAll"><div><b>'+esc(gpT('{n} teams have changes they can’t see yet',{n:L.length}))+'</b>'+
    '<small>'+esc(L.map(function(x){ return x.name || t('Team'); }).join(' · '))+'</small></div>'+
    '<button type="button" class="btn small" id="orPubAllBtn">📣 '+esc(t('Update all teams’ schedules'))+'</button></div>';
}
function bindOrPubAll_(){
  var b=document.getElementById('orPubAllBtn'); if(!b) return;
  b.onclick=function(){
    var L=orPubAllPending_(); if(!L.length || S.busy) return;
    if(!gpAsk_(gpT('Publish the schedules of {n} teams? Each team sees its days at once, and the ministries they visit are told.',{n:L.length}))) return;
    S.busy=true; gpTap(); b.disabled=true;
    run('outreachPublishAll',[S.auth.user,S.auth.pin,orCampus_(),L.map(function(x){ return x.id; })],function(d){
      S.busy=false;
      if(d && d.ok){ S.or.data=d; orFollowTeamsDb_(d); showMsg(gpT('{n} teams’ schedules updated',{n:(d.published||[]).length})); render(); }
      else { b.disabled=false; showMsg(OR_ERR[d && d.err] || t('Could not save — try again.')); }
    }, function(){ S.busy=false; b.disabled=false; showMsg(t('Could not save — try again.')); });
  };
}
/* the Teams Database's cards follow at once (they read the same map getTeamTrips sends) */
function orFollowTeamsDb_(d){
  var c=S.teamTrips && S.teamTrips[d.campus]; if(!c) return;
  var o={}; Object.keys(d.scheds||{}).forEach(function(k){ var sc=d.scheds[k]; o[k]={ n:(sc.items||[]).length, pub:!!sc.pub, changed:!!sc.changed }; }); c.outreach=o;
}
function orItemsWithout_(id){ var sc=orSched_(S.or.trip); return ((sc && sc.items)||[]).filter(function(x){ return x.id!==id; }); }
function orBindPick_(){
  var f=S.or.form; if(!f) return;
  document.querySelectorAll('[data-orfmin]').forEach(function(b){ b.onclick=function(){ gpTap(); var key=b.getAttribute('data-orfmin');
    if(!f.id){ orDutyToggle_(f, key, b.getAttribute('data-orfsub')||''); orPickRefresh_(); return; }
    f.duties=[]; f.min=key; f.sub=b.getAttribute('data-orfsub')||''; orPickRefresh_(); }; });
  document.querySelectorAll('[data-ordutyn]').forEach(function(el){ el.oninput=function(){ var i=orDutyAt_(f, el.getAttribute('data-ordutyn')); if(i>-1) f.duties[i].n=el.value; }; });
  document.querySelectorAll('[data-orfslot]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-orfslot').split('|'); f.from=p[2]; f.to=p[3];
    if(f.duties && f.duties.length){ if(orDutyIdx_(f, p[0]+'|'+p[1], p[4]||'')<0) f.duties.push({ key:p[0]+'|'+p[1], sub:p[4]||'', n:'' }); } else { f.min=p[0]+'|'+p[1]; f.sub=p[4]||''; }
    var a=document.getElementById('orfFrom'), z=document.getElementById('orfTo'); if(a) a.value=f.from; if(z) z.value=f.to; orPickRefresh_(); }; });
  var sk=document.getElementById('orSkipBad');
  if(sk) sk.onclick=function(){ var tr=orTrip_(S.or.trip), need=orNeed_(f, tr);
    orOccur_({ date:f.date, freq:f.freq, days:f.days, until:f.until||tr.to, skip:[] }, tr.from, tr.to).forEach(function(d){ var a=orAvail_(f.min, d, f.from, f.to, need, f.id, f.sub||undefined); if(a.state!=='free' && a.state!=='open' && f.skip.indexOf(d)<0) f.skip.push(d); });
    f.skip.sort(); orPickRefresh_(); };
  document.querySelectorAll('[data-orunskip]').forEach(function(b){ b.onclick=function(){ var d=b.getAttribute('data-orunskip'); f.skip=f.skip.filter(function(x){ return x!==d; }); orPickRefresh_(); }; });
}
function bindOutreach_(){
  bindHuntStaff_();
  if(typeof bindChurch_==='function') bindChurch_();   // ⛪ Churches (51-churches.js)
  if(!document.getElementById('orSched') && !document.getElementById('orTeam') && !document.getElementById('orLoading') && !document.getElementById('orDir') && !document.getElementById('orToday') && !document.getElementById('orRetry')) return;
  orErrInit_();
  if(!orHave_() && !(S.or && S.or.err)) orLoad_();
  var rt=document.getElementById('orRetry'); if(rt) rt.onclick=function(){ S.or.err=''; S.or.data=null; orLoad_(); render(); };
  document.querySelectorAll('#orTodayList [data-orcalgo]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-orcalgo').split('|');
    S.mmTab='orsched'; S.or.view='cal'; S.or.cday=p[2]; orSheetGo_(p[0], p[1], p[2]); window.scrollTo(0,0); }; });
  var ta=document.getElementById('orTodayAll'); if(ta) ta.onclick=function(){ gpTap(); S.mmTab='orsched'; S.or.view='cal'; S.or.cview='list'; S.or.trip=''; render(); window.scrollTo(0,0); };
  if(document.getElementById('orTodayList')) orNowTick_();
  document.querySelectorAll('[data-ortrip]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.trip=b.getAttribute('data-ortrip'); S.or.form=null; S.or.sheet=false;
    S.or.wk=b.hasAttribute('data-oradday') ? orMonday_(b.getAttribute('data-oradday')) : '';
    if(b.hasAttribute('data-orgo')){ S.mmTab='orsched'; } render(); window.scrollTo(0,0); }; });
  var bk=document.getElementById('orBack'); if(bk) bk.onclick=function(){ S.or.trip=''; S.or.form=null; S.or.grp=null; render(); };
  document.querySelectorAll('[data-orview]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.view=b.getAttribute('data-orview'); S.or.cell=''; render(); }; });
  bindOrDir_(); bindOrPlan_(); bindOrRhythm_(); bindOrTell_(); bindOrCal_(); bindOrTeamNav_(); bindOrSheet_();
  var tr=S.or && S.or.trip && orHave_() && orTrip_(S.or.trip); if(!tr) return;
  var add=document.getElementById('orAdd'); if(add) add.onclick=function(){ gpTap(); S.or.form=orFormNew_(tr); render(); orToForm_(); };
  document.querySelectorAll('[data-orlook]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.look=b.getAttribute('data-orlook'); render(); }; });
  orBindWeek_(tr); bindOrGroups_(tr);
  document.querySelectorAll('[data-oradd]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.form=orFormNew_(tr, b.getAttribute('data-oradd')); render(); orToForm_(); }; });
  document.querySelectorAll('[data-orvisit]').forEach(function(b){ b.onclick=function(){
    var p=b.getAttribute('data-orvisit').split('|'), it=((orSched_(tr.id)||{}).items||[]).filter(function(x){ return x.id===p[0]; })[0]; if(!it) return; gpTap();
    S.or.form=orFormFrom_(it, tr, p[1]);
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
  var keepTyped=function(){ ['orfTitle','orfPlace','orfNote','orfPeople','orfFrom','orfTo'].forEach(function(id){ var el=document.getElementById(id); if(el && !(el.type==='time' && !el.value)) f[{ orfTitle:'title', orfPlace:'place', orfNote:'note', orfPeople:'people', orfFrom:'from', orfTo:'to' }[id]]=el.value; });
    document.querySelectorAll('[data-ordutyn]').forEach(function(el){ var i=orDutyAt_(f, el.getAttribute('data-ordutyn')); if(i>-1) f.duties[i].n=el.value; }); };
  /* a step that isn't filled in yet: says so, and stays (or goes back) there */
  var stepBad=function(k){
    if(k==='what'){ if(f.kind==='own' && !String(f.title||'').trim()) return t('Give it a title.'); if(f.kind!=='own' && !f.min) return t('Pick a ministry.'); }
    if(k==='when' && !f.allDay && !(f.from && f.to && f.to>f.from)) return t('The end time must be after the start.');
    return '';
  };
  var goStep=function(k){ f.step=k; render(); orToForm_(); };
  document.querySelectorAll('[data-orfstep]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped(); goStep(b.getAttribute('data-orfstep')); }; });
  var nx=document.getElementById('orfNext'); if(nx) nx.onclick=function(){ gpTap(); keepTyped(); var L=orFSteps_(f), cur=orFStep_(f), bad=stepBad(cur);
    if(bad){ showMsg(bad); return; } goStep(L[Math.min(L.length-1, L.indexOf(cur)+1)]); };
  var bkS=document.getElementById('orfBack'); if(bkS) bkS.onclick=function(){ gpTap(); keepTyped(); var L=orFSteps_(f), cur=orFStep_(f); goStep(L[Math.max(0, L.indexOf(cur)-1)]); };
  var dt=document.getElementById('orfDate'); if(dt) dt.onchange=function(){ if(!dt.value) return; keepTyped();
    var span=f.end>f.date ? Math.round((new Date(f.end)-new Date(f.date))/864e5) : 0;   // the first day moved: the last day keeps its distance
    f.date=dt.value; f.end=span ? orAddDays_(f.date, span) : f.date; if(f.end>tr.to) f.end=tr.to;
    if(f.freq==='weekly' && f.days.length<=1) f.days=[orWd_(f.date)]; if(f.until && f.until<f.date) f.until=f.date; render(); };
  var de=document.getElementById('orfEnd'); if(de) de.onchange=function(){ keepTyped(); f.end=de.value && de.value>f.date ? de.value : f.date; render(); };
  var ad=document.getElementById('orfAllDay'); if(ad) ad.onclick=function(){ gpTap(); keepTyped(); f.allDay=!f.allDay; render(); };
  ['orfFrom','orfTo'].forEach(function(id){ var el=document.getElementById(id); if(el) el.onchange=function(){ f[id==='orfFrom'?'from':'to']=el.value;
    var rw=document.getElementById('orRhyWarn'); if(rw) rw.outerHTML=orRhyWarnHtml_(f, tr); orPickRefresh_(); }; });
  var un=document.getElementById('orfUntil'); if(un) un.onchange=function(){ f.until=un.value; orPickRefresh_(); };
  document.querySelectorAll('[data-orfreq]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped(); var v=b.getAttribute('data-orfreq'), was=orIsWeekdays_(f);
    if(v==='weekdays'){ f.freq='weekly'; f.days=[1,2,3,4,5]; }
    else { var from=f.freq; f.freq=v; if(v==='weekly' && (!f.days.length || was || from!=='weekly')) f.days=[orWd_(f.date)]; }   // a fresh "Pick the days" starts on the visit's own day
    if(f.freq!=='none') f.end=f.date; render(); }; });
  document.querySelectorAll('[data-orfday]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped(); var d=Number(b.getAttribute('data-orfday')), i=f.days.indexOf(d); if(i>-1){ if(f.days.length>1) f.days.splice(i,1); } else f.days.push(d); render(); }; });
  var fd=document.getElementById('orfFind'); if(fd) fd.oninput=function(){ f.q=fd.value; var p=document.getElementById('orPick'); if(p){ p.outerHTML=orPickHtml_(f, tr); orBindPick_(); } };
  var pp=document.getElementById('orfPeople'); if(pp) pp.oninput=function(){ f.people=pp.value; };
  document.querySelectorAll('[data-orfgroup]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped(); f.group=b.getAttribute('data-orfgroup')||''; render(); }; });
  document.querySelectorAll('[data-orfkind]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped(); f.kind=b.getAttribute('data-orfkind'); f.q='';
    if(f.kind==='own' || (f.min && orKindOf_({ min:f.min })!==f.kind)){ f.min=''; f.sub=''; f.duties=[]; } render(); }; });
  document.querySelectorAll('[data-orpreset]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped();
    var p=b.getAttribute('data-orpreset').split('|'), x=(p[0]==='b' ? OR_PRESETS : orPresetsUsed_())[Number(p[1])]; if(!x) return;
    f.title=x.title; if(!f.note || OR_PRESETS.concat(orPresetsUsed_()).some(function(y){ return y.note===f.note; })) f.note=x.note||''; if(x.place && !f.place) f.place=x.place; render(); }; });
  var ti=document.getElementById('orfTitle'); if(ti) ti.oninput=function(){ f.title=ti.value; };
  var pl=document.getElementById('orfPlace'); if(pl) pl.oninput=function(){ f.place=pl.value; };
  var nt=document.getElementById('orfNote'); if(nt) nt.oninput=function(){ f.note=nt.value; };
  orBindPick_();
  document.querySelectorAll('#orfCancel').forEach(function(cn){ cn.onclick=function(){ orFormClose_(); render(); }; });
  document.querySelectorAll('[data-orfalso]').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped(); var id=b.getAttribute('data-orfalso'); f.also=f.also||[];
    var i=f.also.indexOf(id); if(i>-1) f.also.splice(i,1); else f.also.push(id); render(); }; });
  document.querySelectorAll('[data-orfteam]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-orfteam'), tr2=orTrip_(id); if(!tr2 || id===S.or.trip) return; gpTap(); keepTyped();
    S.or.trip=id; f.group=''; f.also=(f.also||[]).filter(function(x){ return x!==id; }); if(f.until && f.until>tr2.to) f.until=tr2.to; if(f.end>tr2.to) f.end=f.date;
    if(orFStep_(f)==='team') f.step='what'; render(); orToForm_(); }; });
  /* the team already chosen tapped again: on to the next step */
  document.querySelectorAll('[data-orfteam].on').forEach(function(b){ b.onclick=function(){ gpTap(); keepTyped(); goStep('what'); }; });
  var sv=document.getElementById('orfSave');
  if(sv) sv.onclick=function(){
    keepTyped();
    var own=f.kind==='own'; if(own){ f.title=String(f.title||'').trim(); f.place=String(f.place||'').trim(); f.min=''; }
    var badW=stepBad('what'), badT=stepBad('when');
    if(badW || badT){ showMsg(badW || badT); if(orFStep_(f)!==(badW ? 'what' : 'when')) goStep(badW ? 'what' : 'when'); return; }
    var it={ id:f.id||'', min:f.min, date:f.date, from:f.allDay ? '00:00' : f.from, to:f.allDay ? '23:59' : f.to, allDay:!!f.allDay, end:f.freq==='none' && f.end>f.date ? f.end : '', freq:f.freq, days:f.freq==='weekly' ? f.days.slice() : [], until:f.freq==='none' ? '' : (f.until||tr.to),
      skip:f.freq==='none' ? [] : f.skip.slice(), people:Number(f.people)||0, note:f.note };
    if(own){ it.title=f.title; it.place=f.place; } else if(f.sub && orSubOf_(f.min, f.sub)) it.sub=f.sub;
    if(f.group && orGroupOf_(tr.id, f.group)) it.group=f.group;
    var D=!own && orDutiesOn_(f), adds=[it];
    if(D && D.length>1){
      document.querySelectorAll('[data-ordutyn]').forEach(function(el){ var i=orDutyAt_(f, el.getAttribute('data-ordutyn')); if(i>-1) f.duties[i].n=el.value; });
      adds=D.map(function(d){ var c=JSON.parse(JSON.stringify(it)); c.min=d.key; delete c.sub; if(d.sub && orSubOf_(d.key, d.sub)) c.sub=d.sub; c.people=Number(d.n)||0; return c; });
    }
    var items=orItemsWithout_(f.id).concat(adds);
    var also=(f.also||[]).filter(function(id){ var x=orTrip_(id); return x && id!==tr.id && x.from<=f.date && x.to>=f.date; });
    orSave_(items, 'save', null, function(){
      if(!also.length){ orFormClose_(); showMsg(adds.length>1 ? gpT(D && orAllWork_(D) ? '{n} work duties added' : '{n} visits added',{n:adds.length}) : own ? t('Saved') : t('Visit saved')); return; }
      orCopyTo_(also, adds, function(n){ orFormClose_(); render(); showMsg(gpT('Saved for {n} teams',{n:n+1})); });
    });
  };
  var del=document.getElementById('orfDel');
  if(del) del.onclick=function(){ if(!gpAsk_(f.freq!=='none' ? t('Remove every day of this visit?') : t('Remove this visit?'))) return;
    orSave_(orItemsWithout_(f.id), 'save', null, function(){ orFormClose_(); showMsg(t('Visit removed')); }); };
  var dd=document.getElementById('orfDelDay');
  if(dd) dd.onclick=function(){ var items=((orSched_(tr.id)||{}).items||[]).map(function(x){ if(x.id!==f.id) return x; var y=JSON.parse(JSON.stringify(x)); y.skip=(y.skip||[]).concat([f.occ]).sort(); return y; });
    orSave_(items, 'save', null, function(){ orFormClose_(); showMsg(t('That day is taken out')); }); };
}
function orToForm_(){ if(S.or && S.or.sheet){ setTimeout(function(){ var sh=document.getElementById('orSheet'); if(sh) sh.scrollTop=0; }, 30); return; }
  setTimeout(function(){ var el=document.getElementById('orForm'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start', behavior:'smooth' }); }, 30); }
/* the form done (saved, cancelled, removed): opened over the calendar, it closes back onto the calendar as it was */
function orFormClose_(){ S.or.form=null; if(S.or.sheet){ S.or.sheet=false; S.or.trip=''; } }
/* the same visit added to other teams too — things the teams share (Dec 2026, Andrew: "there are some things that they share in the
   schedule … edit and add and change multiple team schedules at once") — each team its own copy, one save after another */
function orCopyTo_(tids, it, done){
  var n=0, next=function(){
    var id=tids.shift(); if(!id){ done(n); return; }
    var tr=orTrip_(id); if(!tr){ next(); return; }
    var cs=(Array.isArray(it) ? it : [it]).map(function(x){ var c=JSON.parse(JSON.stringify(x)); c.id=''; delete c.group; if(c.until && c.until>tr.to) c.until=tr.to; if(c.end && c.end>tr.to) c.end=''; return c; });
    var items=(((orSched_(id)||{}).items)||[]).concat(cs);
    orSaveTo_(id, items, 'save', null, function(){ n++; next(); });
  };
  next();
}


/* ---------- 🔁 Every week at the base: on every team's schedule already ---------- */
function orRhythmCardHtml_(){
  var can=S.or.data.canEdit, R0=orRhythm_(), E=S.or.rhy;
  if(E) return orRhythmFormHtml_();
  var h='<details class="card orRhy" id="orRhythm"'+(S.or.rhyOpen ? ' open' : '')+'><summary><b>🔁 '+esc(t('Every week at the base'))+'</b> <span class="hint">· '+esc(gpT('{n} times, on every team’s schedule',{n:R0.length}))+'</span></summary>'+
    '<p class="hint" style="margin:6px 0">'+esc(t('Meals, chores, base worship and the rest — already on each team’s days, greyed, and on their portal and GP app once their schedule is published.'))+'</p>';
  if(!R0.length) h+='<p class="sub">'+esc(t('Nothing set yet.'))+'</p>';
  h+=R0.slice().sort(function(a,b){ return a.from<b.from?-1:1; }).map(function(r){
    return '<div class="orRhyRow" data-orrhy="'+esc(r.id)+'"><span class="orRhyT">'+esc(r.allDay ? t('All day') : orTimes_(r.from, r.to))+'</span><span><b>'+esc((r.icon||'')+' '+t(r.name))+'</b> <span class="hint">'+esc(orRhythmDays_(r))+'</span></span></div>'; }).join('');
  if(can) h+='<button type="button" class="btn ghost small" id="orRhyEdit" style="margin-top:8px">'+esc(t('Change these'))+'</button>';
  return h+'</details>';
}
function orRhythmFormHtml_(){
  var E=S.or.rhy;
  var h='<div class="card orRhy orForm" id="orRhyForm"><h4 style="margin:0 0 6px">🔁 '+esc(t('Every week at the base'))+'</h4><p class="hint" style="margin:0 0 8px">'+esc(t('Changes show on every team’s schedule, and on the portal of teams whose schedule is published.'))+'</p>';
  /* each time its own small card: what it is, from–to, the days (Dec 2026: the one-line editor was cramped on a phone) */
  E.forEach(function(r, i){
    h+='<div class="orRhyEd orEdCard" data-orrhyrow="'+i+'"><div class="orEdHead"><input class="orIconIn" data-orrhyf="'+i+'|icon" maxlength="4" value="'+esc(r.icon||'📌')+'" aria-label="'+esc(t('Icon'))+'">'+
      '<input data-orrhyf="'+i+'|name" maxlength="60" value="'+esc(r.name||'')+'" placeholder="'+esc(t('What, e.g. Lunch'))+'" aria-label="'+esc(t('What'))+'">'+
      '<button type="button" class="orEdX" data-orrhyx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'+
      '<button type="button" class="orSwitch'+(r.allDay?' on':'')+'" data-orrhyall="'+i+'" role="switch" aria-checked="'+!!r.allDay+'"><span class="orSwitchKnob" aria-hidden="true"></span>'+esc(t('All day'))+'</button>'+
      (r.allDay ? '' : '<div class="orTwo"><label class="f">'+esc(t('From'))+'<input type="time" data-orrhyf="'+i+'|from" value="'+esc(r.from||'')+'"></label><label class="f">'+esc(t('To'))+'<input type="time" data-orrhyf="'+i+'|to" value="'+esc(r.to||'')+'"></label></div>')+
      '<div class="chips orDayChips">'+[1,2,3,4,5,6,0].map(function(d){ var on=r.days.indexOf(d)>-1; return '<button type="button" class="chip'+(on?' on':'')+'" data-orrhyd="'+i+'|'+d+'" aria-pressed="'+on+'">'+esc(t(OR_DOW[d]))+'</button>'; }).join('')+'</div></div>';
  });
  h+='<button type="button" class="btn ghost small" id="orRhyAdd">＋ '+esc(t('Add a time'))+'</button>';
  return h+'<div class="orBtns"><button class="btn" id="orRhySave">'+esc(t('Save'))+'</button><button class="btn ghost" id="orRhyCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
function bindOrRhythm_(){
  var dt=document.getElementById('orRhythm'); if(dt) dt.addEventListener('toggle', function(){ S.or.rhyOpen=dt.open; });
  var ed=document.getElementById('orRhyEdit'); if(ed) ed.onclick=function(){ gpTap(); S.or.rhy=JSON.parse(JSON.stringify(orRhythm_())).sort(function(a,b){ return a.from<b.from?-1:1; }); render(); };
  if(!document.getElementById('orRhyForm')) return;
  var E=S.or.rhy;
  document.querySelectorAll('[data-orrhyf]').forEach(function(inp){ inp.oninput=inp.onchange=function(){ var p=inp.getAttribute('data-orrhyf').split('|'); E[+p[0]][p[1]]=inp.value; }; });
  document.querySelectorAll('[data-orrhyd]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-orrhyd').split('|'), r=E[+p[0]], d=+p[1], i=r.days.indexOf(d); if(i>-1) r.days.splice(i,1); else r.days.push(d); b.classList.toggle('on', i<0); b.setAttribute('aria-pressed', String(i<0)); }; });
  document.querySelectorAll('[data-orrhyx]').forEach(function(b){ b.onclick=function(){ E.splice(+b.getAttribute('data-orrhyx'),1); render(); }; });
  document.querySelectorAll('[data-orrhyall]').forEach(function(b){ b.onclick=function(){ gpTap(); var r=E[+b.getAttribute('data-orrhyall')]; r.allDay=!r.allDay; if(r.allDay){ r.from='00:00'; r.to='23:59'; } else if(r.from==='00:00'){ r.from='09:00'; r.to='10:00'; } render(); }; });
  var ad=document.getElementById('orRhyAdd'); if(ad) ad.onclick=function(){ E.push({ id:'', name:'', icon:'📌', days:[1,2,3,4,5], from:'09:00', to:'10:00' }); render();
    setTimeout(function(){ var el=document.querySelector('[data-orrhyf="'+(E.length-1)+'|name"]'); if(el){ el.focus(); if(el.scrollIntoView) el.scrollIntoView({ block:'center' }); } }, 30); };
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
/* each team its own colour (Dec 2026, Andrew: "different colors for each team"): teams in date order take the colours in turn, so
   two teams side by side never share one (a hash could); a team not on the list falls back to its id's hash */
function orTeamColor_(id){
  var D=S.or && S.or.data, map=D && (D._col || (D._col=(function(){ var m={}, i=0;
    (D.trips||[]).filter(function(x){ return x.status!=='cancelled'; }).slice().sort(function(a,b){ var A=(a.from||'9')+a.id, B=(b.from||'9')+b.id; return A<B?-1:A>B?1:0; })
      .forEach(function(x){ m[x.id]=OR_TEAM_COLORS[i++ % OR_TEAM_COLORS.length]; }); return m; })()));
  if(map && map[id]) return map[id];
  var n=0, s=String(id||''); for(var i=0;i<s.length;i++) n=(n*31+s.charCodeAt(i))>>>0; return OR_TEAM_COLORS[n%OR_TEAM_COLORS.length];
}
/* every team's visits on a day, by ministry (kept on the board's data, so a save starts afresh) */
function orDayOcc_(date){
  var D=S.or.data, c=D._occ||(D._occ={}); if(c[date]) return c[date];
  var out={}, sc=D.scheds||{};
  Object.keys(sc).forEach(function(tid){ var tr=orTrip_(tid); if(!tr || tr.status==='cancelled') return;
    (sc[tid].items||[]).forEach(function(it){ if(!it.min || !orOccur_(it, date, date).length) return;
      var g=orGroupOf_(tid, it.group);
      (out[it.min]=out[it.min]||[]).push({ tid:tid, name:(tr.name||t('Team'))+(g ? ' · '+g.name : ''), team:tr.name||t('Team'), it:it, from:it.from, to:it.to, people:orItemPeople_(it, tr) }); }); });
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
  var m=(S.or.data.mins||{})[key]||{}, wd=orWd_(date), shut=(m.closed||[]).filter(function(c){ return date>=c.from && date<=c.to; })[0], outside=orIsOutside_(key);
  var slots=(m.slots||[]).filter(function(sl){ return sl.days.indexOf(wd)>-1; });
  list.forEach(function(o){
    var sb=orSubOf_(key, o.it.sub), all=sb ? (sb.slots||[]) : (m.slots||[]), slots=all.filter(function(sl){ return sl.days.indexOf(wd)>-1; });
    var meet=list.filter(function(p){ return p!==o && p.from<o.to && o.from<p.to && (p.it.sub||'')===(o.it.sub||''); });
    if(outside && meet.some(function(p){ return p.tid!==o.tid; })) out.clash.push(o);   // a base ministry can take several teams
    if(shut || (all.length && !slots.some(function(sl){ return sl.from<=o.from && o.to<=sl.to; }))) out.bad.push(o);
    var sl=slots.filter(function(sl){ return sl.cap && sl.from<=o.from && o.to<=sl.to; })[0];
    if(outside && sl && meet.reduce(function(n, p){ return n+p.people; }, o.people)>sl.cap) out.over.push(o);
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
  if(it) S.or.form=orFormFrom_(it, tr, date);
  render(); if(it) orToForm_(); else window.scrollTo(0,0);
}
function orPlBook_(tid, key, date){
  var tr=orTrip_(tid); if(!tr) return;
  var m=(S.or.data.mins||{})[key]||{}, sl=(m.slots||[]).filter(function(s){ return s.days.indexOf(orWd_(date))>-1; })[0];
  var f=orFormNew_(tr, date); f.min=key; f.kind=orKindOf_({ min:key }); if(sl){ f.from=sl.from; f.to=sl.to; }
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

/* ---------- 📇 Ministries & contacts ---------- */
/* Ministries & contacts, remade (Dec 2026, Andrew: "i dont like how it looks and things dont really work … when click on base ministry or
   outside ministry show what you're selecting … for base ministries, can we bunch media, cafe, hospitality, kitchen into work duties and
   have each of these as subcategories"): two big tabs (Base · Outside, the open one filled with ✓), the base's own ministries, then its
   Work duties as one group with each duty under it; each ministry a card with a clear head (icon, name, what kind, Edit) and its facts
   in rows. A search looks through both tabs. */
function orDirTab_(){ return S.or.dirG==='outside' ? 'outside' : 'base'; }
function orDirHtml_(){
  orErrInit_();
  if(!orHave_()){
    if(S.or && S.or.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(OR_ERR[S.or.err] || t('Couldn’t load the ministries.'))+'</p><button class="btn ghost" id="orRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card" id="orLoading"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var can=S.or.data.canEdit, off=orMinList_(true).filter(function(x){ return x.off; }), G=orDirTab_(), q=String(S.or.dirQ||'').trim();
  var h='<div class="orPage" id="orDir"><p class="sub" style="margin:0 0 10px">'+esc(t('The ministries teams serve with: who leads each one, where it is, who to call and when it can host a team. For staff only — teams never see the contacts.'))+'</p>';
  h+='<div class="orChoice two orDirTabs" id="orDirTabs" role="tablist">'+OR_GROUPS.map(function(g){ var on=g===G, n=orMinList_().filter(function(x){ return x.group===g; }).length;
    return '<button type="button" role="tab" aria-selected="'+on+'" class="orChoiceBtn'+(on?' on':'')+'" data-ordirg="'+g+'"><span class="orChoiceIc">'+(g==='outside' ? '🤝' : '🏛')+'</span><b>'+esc(orGroupName_(g))+' · '+n+'</b><small>'+esc(orGroupHint_(g))+'</small>'+(on ? '<span class="orChoiceTick" aria-hidden="true">✓</span>' : '')+'</button>'; }).join('')+'</div>';
  h+='<input type="search" id="orDirFind" placeholder="'+esc(t('Search a ministry, a person or a place'))+'" value="'+esc(S.or.dirQ||'')+'" autocomplete="off">';
  OR_GROUPS.forEach(function(g){
    var list=orMinList_().filter(function(x){ return x.group===g; }), plain=list.filter(function(x){ return x.cat!=='work'; }), work=list.filter(function(x){ return x.cat==='work'; });
    var card=function(x){ return (S.or.dirEdit && S.or.dirEdit.key===x.key) ? orDirFormHtml_(x) : orDirCardHtml_(x, can); };
    h+='<section class="orDirDept" data-ordirdept="'+g+'"'+(g!==G && !q ? ' hidden' : '')+'><h3 class="orDirH">'+esc(orGroupName_(g))+'</h3>';
    h+=plain.map(card).join('');
    if(!plain.length && !work.length) h+='<p class="sub orDirEmpty">'+esc(t('None yet.'))+'</p>';
    if(can) h+='<div class="orAddMin" data-oraddgroup="'+g+'"><input id="orAddName_'+g+'" maxlength="60" placeholder="'+esc(g==='outside' ? t('Add an outside ministry…') : t('Add a base ministry…'))+'" value="'+esc((S.or.addName||{})[g]||'')+'"><button type="button" class="btn small" data-oraddmin="'+g+'">＋ '+esc(t('Add'))+'</button></div>';
    if(g==='base'){
      h+='<div class="orDirWork" id="orDirWork" data-ordirwork="1"><h3 class="orDirH">🧹 '+esc(t('Work duties'))+' <small>· '+work.length+'</small></h3><p class="hint" style="margin:-2px 0 8px">'+esc(t('The work of the base teams help with — each duty on its own.'))+'</p>'+
        work.map(card).join('')+(work.length ? '' : '<p class="sub orDirEmpty">'+esc(t('None yet.'))+'</p>');
      if(can) h+='<div class="orAddMin" data-oraddgroup="work"><input id="orAddName_work" maxlength="60" placeholder="'+esc(t('Add a work duty…'))+'" value="'+esc((S.or.addName||{}).work||'')+'"><button type="button" class="btn small" data-oraddmin="work">＋ '+esc(t('Add'))+'</button></div>';
      h+='</div>';
    }
    h+='</section>';
  });
  if(can && off.length) h+='<details class="orPast" id="orDirOff"><summary>'+esc(t('Taken off the list'))+' · '+off.length+'</summary>'+off.map(function(x){
    return '<div class="orOffRow"><span>'+esc(orMinName_(x.key))+' <span class="hint">· '+esc(orKindWords_(x))+'</span></span><button type="button" class="linkbtn" data-oron="'+esc(x.key)+'">'+esc(t('Put it back'))+'</button></div>'; }).join('')+'</details>';
  return h+'<p class="sub" id="orDirNone" hidden>'+esc(t('No ministry by that name.'))+'</p></div>';
}
function orDirCardHtml_(x, can){
  var m=(S.or.data.mins||{})[x.key]||{}, leaders=x.own ? [] : ministryLeaders_(orCampus_(), x.dept, x.min), focus=!x.own && typeof jobFocus==='function' ? jobFocus(x.dept, x.min) : '';
  var today=todayStr(), closed=(m.closed||[]).filter(function(c){ return c.to>=today; });
  var text=[orMinName_(x.key), x.name, x.min, orKindWords_(x), m.location||'', (m.subs||[]).map(function(sb){ return sb.name+' '+(sb.location||''); }).join(' '), (m.contacts||[]).map(function(c){ return c.name+' '+c.phone; }).join(' '), leaders.map(function(p){ return p.name; }).join(' ')].join(' ').toLowerCase();
  var row=function(ic, html, cls){ return '<div class="orDirLine'+(cls?' '+cls:'')+'"><span class="orDirK" aria-hidden="true">'+ic+'</span><span class="orDirV">'+html+'</span></div>'; };
  var h='<article class="orDirCard" data-ordir="'+esc(x.key)+'" data-ordirtext="'+esc(text)+'"><div class="orDirTop"><span class="orDirIc" aria-hidden="true">'+esc(orMinIcon_(x.key))+'</span>'+
    '<span class="orDirName"><b>'+esc(orMinLabel_(x.key))+'</b><small>'+esc(orKindWords_(x))+'</small></span>'+
    (can ? '<button type="button" class="btn ghost small orDirEdit" data-ordiredit="'+esc(x.key)+'">✏️ '+esc(t('Edit'))+'</button>' : '')+'</div>';
  if(!x.own) h+=row('👑', leaders.length ? leaders.map(function(p){ return esc(p.name); }).join(', ') : '<span class="hint">'+esc(t('No leader set'))+'</span>');
  h+=row('📍', m.location ? esc(m.location) : '<span class="hint">'+esc(t('Location not set'))+'</span>');
  (m.contacts||[]).forEach(function(c){ var tel=String(c.phone||'').replace(/[^\d+]/g,'');
    h+=row('📞', esc(c.name||'')+(c.phone ? ' · '+(tel ? '<a href="tel:'+esc(tel)+'">'+esc(c.phone)+'</a>' : esc(c.phone)) : '')+(c.note ? ' <span class="hint">· '+esc(c.note)+'</span>' : '')); });
  h+=row('🕒', (m.slots||[]).length ? esc(t('Can host teams:'))+' '+m.slots.map(function(sl){ return esc(orSlotTxt_(sl)); }).join(' · ') : '<span class="hint">'+esc(t('No set times — any time can be booked'))+'</span>');
  (m.subs||[]).forEach(function(sb){ h+='<div class="orDirLine orDirSub" data-ordirsub="'+esc(sb.id)+'"><span class="orDirK" aria-hidden="true">🏫</span><span class="orDirV"><b>'+esc(sb.name)+'</b>'+(sb.location ? ' · 📍 '+esc(sb.location) : '')+
    ((sb.slots||[]).length ? ' · 🕒 '+sb.slots.map(function(sl){ return esc(orSlotTxt_(sl)); }).join(' · ') : ' · <span class="hint">'+esc(t('No times set'))+'</span>')+'</span></div>'; });
  if(closed.length) h+=row('🚫', esc(t('Closed:'))+' '+closed.map(function(c){ return esc(orRange_(c.from, c.to)+(c.note ? ' ('+c.note+')' : '')); }).join(' · '));
  if(m.about) h+='<p class="orDirAbout">'+esc(m.about)+'</p>';
  if(focus) h+='<details class="orDirFocus"><summary>'+esc(t('What this ministry does'))+'</summary><p>'+esc(t(focus))+'</p></details>';
  return h+'</article>';
}
/* The ministry's form (Dec 2026, remade): each box under its own label, full width; each contact, time, school and closed day a small
   card with ✕ in its corner; the add buttons plain buttons under their part. */
function orDayChipsHtml_(days, attr){ return '<div class="chips orDayChips">'+[1,2,3,4,5,6,0].map(function(d){ var on=days.indexOf(d)>-1; return '<button type="button" class="chip'+(on?' on':'')+'" '+attr+'|'+d+'" aria-pressed="'+on+'">'+esc(t(OR_DOW[d]))+'</button>'; }).join('')+'</div>'; }
function orFld_(label, input){ return '<div class="orFld"><span class="orFldL">'+esc(label)+'</span>'+input+'</div>'; }
function orDirFormHtml_(x){
  var f=S.or.dirEdit.rec, X=function(attr){ return '<button type="button" class="orEdX" '+attr+' aria-label="'+esc(t('Remove'))+'">✕</button>'; };
  var h='<article class="orDirCard orDirForm" id="orDirForm" data-ordir="'+esc(x.key)+'"><div class="orDirTop"><span class="orDirIc" aria-hidden="true">'+esc(orMinIcon_(x.key))+'</span><span class="orDirName"><b>'+esc(orMinLabel_(x.key))+'</b><small>'+esc(t('Changing its details'))+'</small></span></div>'+
    orFld_(t('Name'), '<input id="ordName" maxlength="60" value="'+esc(f.name||'')+'">')+
    '<div class="orFld"><span class="orFldL">'+esc(t('Which list is it on?'))+'</span><div class="orChoice two orGroupPick" role="radiogroup">'+OR_GROUPS.map(function(g){ var on=f.group===g;
      return '<button type="button" role="radio" aria-checked="'+on+'" class="orChoiceBtn'+(on?' on':'')+'" data-ordgroup="'+g+'"><span class="orChoiceIc">'+(g==='outside' ? '🤝' : '🏛')+'</span><b>'+esc(orGroupName_(g))+'</b>'+(on ? '<span class="orChoiceTick" aria-hidden="true">✓</span>' : '')+'</button>'; }).join('')+'</div></div>'+
    (f.group==='base' ? '<button type="button" class="orSwitch'+(f.cat==='work'?' on':'')+'" id="ordWork" role="switch" aria-checked="'+(f.cat==='work')+'"><span class="orSwitchKnob" aria-hidden="true"></span>🧹 '+esc(t('One of the Work duties'))+'</button>' : '')+
    orFld_(t('Where it is'), '<input id="ordLoc" maxlength="120" value="'+esc(f.location||'')+'" placeholder="'+esc(t('A place, a village, a building…'))+'">')+
    orFld_(t('A note for staff'), '<textarea id="ordAbout" rows="2" maxlength="600">'+esc(f.about||'')+'</textarea>')+
    '<h5 class="orFormH">📞 '+esc(t('Contacts'))+'</h5>';
  f.contacts.forEach(function(c, i){ h+='<div class="orEdCard orEdRel">'+X('data-ordcx="'+i+'"')+
    '<div class="orTwo">'+orFld_(t('Name'), '<input data-ordc="'+i+'|name" maxlength="60" value="'+esc(c.name||'')+'">')+orFld_(t('Phone'), '<input data-ordc="'+i+'|phone" maxlength="40" inputmode="tel" value="'+esc(c.phone||'')+'">')+'</div>'+
    orFld_(t('Role or Telegram (optional)'), '<input data-ordc="'+i+'|note" maxlength="80" value="'+esc(c.note||'')+'">')+'</div>'; });
  if(!f.contacts.length) h+='<p class="hint orNone">'+esc(t('No contacts yet.'))+'</p>';
  if(f.contacts.length<8) h+='<button type="button" class="btn ghost small orAddBtn" id="ordAddC">＋ '+esc(t('Add a contact'))+'</button>';
  h+='<h5 class="orFormH">🕒 '+esc(t('When it can host a team (every week)'))+'</h5><p class="hint" style="margin-top:0">'+esc(t('No times set: a team can be booked any time.'))+'</p>';
  f.slots.forEach(function(sl, i){
    h+='<div class="orEdCard orEdRel orSlotEd">'+X('data-ordsx="'+i+'"')+'<span class="orFldL">'+esc(t('Days'))+'</span>'+orDayChipsHtml_(sl.days, 'data-ords="'+i)+
      '<div class="orTwo">'+orFld_(t('From'), '<input type="time" data-ordst="'+i+'|from" value="'+esc(sl.from||'')+'">')+orFld_(t('To'), '<input type="time" data-ordst="'+i+'|to" value="'+esc(sl.to||'')+'">')+'</div>'+
      orFld_(t('How many people at once (empty: no limit)'), '<input type="number" inputmode="numeric" min="0" data-ordcap="'+i+'" value="'+esc(sl.cap ? String(sl.cap) : '')+'">')+'</div>';
  });
  h+='<button type="button" class="btn ghost small orAddBtn" id="ordAddS">＋ '+esc(t('Add a time'))+'</button>';
  h+='<h5 class="orFormH">🏫 '+esc(t('Its schools or places'))+'</h5><p class="hint" style="margin-top:0">'+esc(t('Like LTN’s schools: each with where it is, the days it runs and its time. When you plan a team, you’ll see them — you still pick the team’s own days.'))+'</p>';
  (f.subs||[]).forEach(function(sb, j){
    /* a school LTN (Sry Noi, Ponlork) keeps on its own My Ministry: shown here, changed there (Dec 2026) */
    if(sb.srq){ h+='<div class="orEdCard orSubEd orSubSrq" data-ordsub="'+j+'" data-ordsrq="'+esc(sb.srq)+'"><b>'+esc(sb.name)+'</b>'+(sb.location ? '<div class="hint" style="margin:2px 0 0">📍 '+esc(sb.location)+'</div>' : '')+
      '<div class="hint" style="margin:2px 0 0">🕒 '+esc((sb.slots||[]).length ? orRunsTxt_(sb.slots) : t('No times set yet'))+'</div>'+
      '<p class="hint" style="margin:6px 0 0">🔗 '+esc(gpT('From {ministry}’s My Ministry — its times are changed there.',{ministry:f.name||x.name||''}))+'</p></div>'; return; }
    h+='<div class="orEdCard orEdRel orSubEd" data-ordsub="'+j+'">'+X('data-ordsbx="'+j+'"')+
      orFld_(t('Name'), '<input data-ordsb="'+j+'|name" maxlength="60" value="'+esc(sb.name||'')+'" placeholder="'+esc(t('Name, e.g. LTN School 1'))+'">')+
      orFld_(t('Where it is'), '<input data-ordsb="'+j+'|location" maxlength="120" value="'+esc(sb.location||'')+'">');
    (sb.slots||[]).forEach(function(sl, i){
      h+='<div class="orSlotEd orEdRel">'+X('data-ordsbtx="'+j+'|'+i+'"')+'<span class="orFldL">'+esc(i ? t('Other days, at another time') : t('Tick every day it runs'))+'</span>'+orDayChipsHtml_(sl.days, 'data-ordsbd="'+j+'|'+i)+
        (i ? '' : '<p class="hint" style="margin:2px 0 4px">'+esc(t('One time for all of them — the same every week.'))+'</p>')+
        '<div class="orTwo">'+orFld_(t('From'), '<input type="time" data-ordsbt="'+j+'|'+i+'|from" value="'+esc(sl.from||'')+'">')+orFld_(t('To'), '<input type="time" data-ordsbt="'+j+'|'+i+'|to" value="'+esc(sl.to||'')+'">')+'</div>'+
        orFld_(t('How many people at once (empty: no limit)'), '<input type="number" inputmode="numeric" min="0" data-ordsbc="'+j+'|'+i+'" value="'+esc(sl.cap ? String(sl.cap) : '')+'">')+'</div>';
    });
    h+='<button type="button" class="btn ghost small orAddBtn" data-ordsbadd="'+j+'">＋ '+esc(t('Some days at a different time'))+'</button></div>';
  });
  if((f.subs||[]).length<10) h+='<button type="button" class="btn ghost small orAddBtn" id="ordAddSub">＋ '+esc(t('Add a school or place'))+'</button>';
  h+='<h5 class="orFormH">🚫 '+esc(t('Days it is closed'))+'</h5>';
  f.closed.forEach(function(c, i){ h+='<div class="orEdCard orEdRel">'+X('data-ordxx="'+i+'"')+
    '<div class="orTwo">'+orFld_(t('From'), '<input type="date" data-ordx="'+i+'|from" value="'+esc(c.from||'')+'">')+orFld_(t('To'), '<input type="date" data-ordx="'+i+'|to" value="'+esc(c.to||'')+'">')+'</div>'+
    orFld_(t('Why (optional)'), '<input data-ordx="'+i+'|note" maxlength="80" value="'+esc(c.note||'')+'">')+'</div>'; });
  h+='<button type="button" class="btn ghost small orAddBtn" id="ordAddX">＋ '+esc(t('Add days it is closed'))+'</button>';
  return h+'<div class="orBtns orSaveRow"><button class="btn" id="ordSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="ordCancel">'+esc(t('Cancel'))+'</button></div>'+
    '<div class="orBtns"><button type="button" class="linkbtn teamDelete" id="ordOff">'+esc(t('Take it off the list'))+'</button></div></article>';
}
function orDirFilter_(){
  var q=String(S.or.dirQ||'').trim().toLowerCase(), any=false, G=orDirTab_();
  document.querySelectorAll('#orDir .orDirDept').forEach(function(sec){
    var shown=0, g=sec.getAttribute('data-ordirdept');
    sec.querySelectorAll('.orDirCard').forEach(function(c){ var hit=!q || c.id==='orDirForm' || String(c.getAttribute('data-ordirtext')||'').indexOf(q)>-1; c.hidden=!hit; if(hit) shown++; });
    var wk=sec.querySelector('.orDirWork'); if(wk) wk.hidden=!!q && !wk.querySelector('.orDirCard:not([hidden])');
    sec.querySelectorAll('.orAddMin, .orDirEmpty').forEach(function(el){ el.hidden=!!q; });
    sec.hidden=q ? !shown : g!==G; if(!sec.hidden && (shown || !q)) any=true;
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
function orListCopy_(){ return ((S.or.data && S.or.data.list)||[]).map(function(x){ return { key:x.key, name:x.name, group:x.group, off:!!x.off, cat:x.cat||'' }; }); }
function bindOrDir_(){
  if(!document.getElementById('orDir')) return;
  var fd=document.getElementById('orDirFind'); if(fd){ fd.oninput=function(){ S.or.dirQ=fd.value; orDirFilter_(); }; }
  orDirFilter_();
  document.querySelectorAll('[data-ordirg]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.dirG=b.getAttribute('data-ordirg'); S.or.dirQ=''; render(); }; });
  OR_GROUPS.concat(['work']).forEach(function(g){ var inp=document.getElementById('orAddName_'+g); if(!inp) return;
    inp.oninput=function(){ (S.or.addName=S.or.addName||{})[g]=inp.value; };
    inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var b=document.querySelector('[data-oraddmin="'+g+'"]'); if(b) b.click(); } }; });
  document.querySelectorAll('[data-oraddmin]').forEach(function(b){ b.onclick=function(){
    var g=b.getAttribute('data-oraddmin'), inp=document.getElementById('orAddName_'+g), name=String(inp && inp.value || '').trim(), cat=g==='work' ? 'work' : '', grp=g==='work' ? 'base' : g;
    if(!name){ showMsg(t('Type the ministry’s name first.')); if(inp) inp.focus(); return; }
    var same=orMinList_(true).filter(function(x){ return String(x.name).toLowerCase()===name.toLowerCase(); })[0];
    var list=orListCopy_();
    if(same){ if(!same.off){ showMsg(t('That ministry is already on the list.')); return; } list.forEach(function(x){ if(x.key===same.key){ x.off=false; x.group=grp; x.cat=cat; } }); }
    else list.push({ key:'', name:name, group:grp, off:false, cat:cat });
    gpTap(); orListSave_(list, function(){ (S.or.addName=S.or.addName||{})[g]=''; showMsg(gpT('{name} is on the list',{name:name})); }); }; });
  document.querySelectorAll('[data-oron]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-oron'), list=orListCopy_();
    list.forEach(function(x){ if(x.key===k) x.off=false; }); gpTap(); orListSave_(list, function(){ showMsg(t('Back on the list')); }); }; });
  document.querySelectorAll('[data-ordiredit]').forEach(function(b){ b.onclick=function(){ gpTap(); var key=b.getAttribute('data-ordiredit'), m=(S.or.data.mins||{})[key]||{}, e=orEntry_(key)||{};
    S.or.dirEdit={ key:key, rec:{ name:e.name||'', group:e.group==='outside' ? 'outside' : 'base', cat:e.group!=='outside' && e.cat==='work' ? 'work' : '', location:m.location||'', about:m.about||'', contacts:JSON.parse(JSON.stringify(m.contacts||[])), slots:JSON.parse(JSON.stringify(m.slots||[])), closed:JSON.parse(JSON.stringify(m.closed||[])), subs:JSON.parse(JSON.stringify(m.subs||[])) } };
    render(); setTimeout(function(){ var el=document.getElementById('orDirForm'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start' }); }, 30); }; });
  var E=S.or.dirEdit; if(!E || !document.getElementById('orDirForm')) return;
  var f=E.rec, keep=function(){ var l=document.getElementById('ordLoc'), a=document.getElementById('ordAbout'), n=document.getElementById('ordName'); if(l) f.location=l.value; if(a) f.about=a.value; if(n) f.name=n.value; };
  document.querySelectorAll('[data-ordgroup]').forEach(function(b){ b.onclick=function(){ keep(); f.group=b.getAttribute('data-ordgroup'); if(f.group==='outside') f.cat=''; render(); }; });
  var wk=document.getElementById('ordWork'); if(wk) wk.onclick=function(){ gpTap(); keep(); f.cat=f.cat==='work' ? '' : 'work'; render(); };
  var of=document.getElementById('ordOff');
  if(of) of.onclick=function(){ if(!gpAsk_(gpT('Take {name} off the list? Visits already booked with it stay, and you can put it back.',{name:orMinLabel_(E.key)}))) return;
    var list=orListCopy_(); list.forEach(function(x){ if(x.key===E.key) x.off=true; }); orListSave_(list, function(){ S.or.dirEdit=null; showMsg(t('Taken off the list')); }); };
  document.querySelectorAll('[data-ordc]').forEach(function(inp){ inp.oninput=function(){ var p=inp.getAttribute('data-ordc').split('|'); f.contacts[+p[0]][p[1]]=inp.value; }; });
  document.querySelectorAll('[data-ordcx]').forEach(function(b){ b.onclick=function(){ keep(); f.contacts.splice(+b.getAttribute('data-ordcx'),1); render(); }; });
  var ac=document.getElementById('ordAddC'); if(ac) ac.onclick=function(){ keep(); f.contacts.push({ name:'', phone:'', note:'' }); render(); };
  document.querySelectorAll('[data-ords]').forEach(function(b){ b.onclick=function(){ keep(); var p=b.getAttribute('data-ords').split('|'), sl=f.slots[+p[0]], d=+p[1], i=sl.days.indexOf(d); if(i>-1) sl.days.splice(i,1); else sl.days.push(d); render(); }; });
  document.querySelectorAll('[data-ordst]').forEach(function(inp){ inp.onchange=inp.oninput=function(){ var p=inp.getAttribute('data-ordst').split('|'); f.slots[+p[0]][p[1]]=inp.value; }; });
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
  document.querySelectorAll('[data-ordsbt]').forEach(function(inp){ inp.onchange=inp.oninput=function(){ var p=inp.getAttribute('data-ordsbt').split('|'); f.subs[+p[0]].slots[+p[1]][p[2]]=inp.value; }; });
  document.querySelectorAll('[data-ordsbc]').forEach(function(inp){ inp.oninput=function(){ var p=sub(inp.getAttribute('data-ordsbc')); f.subs[p[0]].slots[p[1]].cap=Number(inp.value)||0; }; });
  document.querySelectorAll('[data-ordsbtx]').forEach(function(b){ b.onclick=function(){ keep(); var p=sub(b.getAttribute('data-ordsbtx')); f.subs[p[0]].slots.splice(p[1],1); render(); }; });
  var cn=document.getElementById('ordCancel'); if(cn) cn.onclick=function(){ S.or.dirEdit=null; render(); };
  var sv=document.getElementById('ordSave');
  if(sv) sv.onclick=function(){ keep();
    /* what is typed in the time boxes counts even if the phone hasn't said "changed" yet */
    document.querySelectorAll('[data-ordst]').forEach(function(inp){ var p=inp.getAttribute('data-ordst').split('|'); if(f.slots[+p[0]] && inp.value) f.slots[+p[0]][p[1]]=inp.value; });
    document.querySelectorAll('[data-ordsbt]').forEach(function(inp){ var p=inp.getAttribute('data-ordsbt').split('|'), sb=f.subs[+p[0]]; if(sb && sb.slots[+p[1]] && inp.value) sb.slots[+p[1]][p[2]]=inp.value; });
    /* a time with no days ticked is simply left out (Dec 2026, Andrew: "it keeps telling me that each day needs a time and end") —
       only days with a time that doesn't work are asked about, naming where */
    var badTime=function(sl){ return !sl.from || !sl.to || sl.to<=sl.from; }, where=[];
    f.slots=f.slots.filter(function(sl){ return sl.days.length; });
    if(f.slots.some(badTime)) where.push(t('When it can host a team'));
    (f.subs||[]).forEach(function(sb){ sb.slots=(sb.slots||[]).filter(function(sl){ return sl.days.length; }); if(sb.slots.some(badTime)) where.push(String(sb.name||'').trim() || t('A school or place')); });
    if(where.length){ render(); showMsg(gpT('{where}: the time needs an end after its start.',{where:where.join(', ')})); return; }
    if((f.subs||[]).some(function(sb){ return !String(sb.name||'').trim(); })){ showMsg(t('Each school or place needs a name.')); return; }
    var nm=String(f.name||'').trim(), e=orEntry_(E.key)||{};
    if(!nm){ showMsg(t('Type the ministry’s name first.')); return; }
    if(S.busy) return; S.busy=true;
    /* the ministry's own schools are kept on its page; one Outreach Teams had typed in before (its own id) stays here, so visits booked to it keep it */
    var fSend=Object.assign({}, f, { subs:(f.subs||[]).filter(function(sb){ return !sb.srq || String(sb.id).indexOf('srq_')!==0; })
      .map(function(sb){ if(!sb.srq) return sb; var c=Object.assign({}, sb); delete c.srq; return c; }) });
    run('outreachSaveMin',[S.auth.user,S.auth.pin,orCampus_(),E.key,fSend],function(d){ S.busy=false;
      if(!(d && d.ok)){ showMsg(OR_ERR[d && d.err] || t('Could not save — try again.')); return; }
      S.or.data=d;
      if(nm===e.name && f.group===(e.group==='outside' ? 'outside' : 'base') && (f.cat||'')===(e.cat||'')){ S.or.dirEdit=null; showMsg(t('Saved')); render(); return; }
      var list=orListCopy_(); list.forEach(function(x){ if(x.key===E.key){ x.name=nm; x.group=f.group; x.cat=f.group==='base' ? (f.cat||'') : ''; } });
      orListSave_(list, function(){ S.or.dirEdit=null; showMsg(t('Saved')); }); },
      function(){ S.busy=false; showMsg(t('Could not save — try again.')); });
  };
}

/* ---------- the Calendar: the visits booked with my ministries (or, for Outreach Teams, every visit) ---------- */
function orCalEvents_(from, to){
  var O=S.outreach; if(!O || !O.visits || S.student) return [];
  return O.visits.filter(function(v){ return v.date>=from && v.date<=to; }).map(function(v){
    return { cal:'outreach', calName:t('Team visits'), color:'lavender', title:v.team+' · '+t(v.ministry), where:v.location||'', notes:v.note||'',
      date:v.date, time:v.allDay ? '' : v.from, endTime:v.allDay ? '' : v.to, allDay:!!v.allDay, endDate:'' };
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

/* ---------- 🗓️ Calendar: every team at once (Dec 2026, Andrew: "like Google Calendar … an overview of all the teams that I'm
   making schedules of … check box them … once they have finished their thing, it will go away") ----------
   The teams here now or coming (with dates), each with a tick that shows or hides it — kept on this phone (`gp-or-hide`); a team
   that has left drops off by itself. A month at a time: each team's stay as a coloured line across its days, how many visits a
   day; a tap on a day lists them, each opening its visit in that team's schedule. Drafts too, marked. Nothing new is stored. */
function orHideGet_(){ try { var v=JSON.parse(lsGet('gp-or-hide')||'[]'); return Array.isArray(v) ? v : []; } catch(e){ return []; } }
function orHideSet_(a){ lsSet('gp-or-hide', JSON.stringify(a.slice(-200))); }
function orCalTrips_(){ var today=todayStr(); return ((S.or.data && S.or.data.trips)||[]).filter(function(x){ return x.status!=='cancelled' && x.from && x.to && x.to>=today; }).sort(function(a,b){ return a.from<b.from?-1:a.from>b.from?1:0; }); }
function orCalShown_(){ var hide=orHideGet_(); return orCalTrips_().filter(function(x){ return hide.indexOf(x.id)<0; }); }
function orCalMonth_(){ return S.or.cmon || todayStr().slice(0,7); }
function orMonthName_(ym){ return new Date(ym+'-01T00:00:00').toLocaleDateString(CAL_LOC(), { month:'long', year:'numeric' }); }
function orMonthAdd_(ym, n){ var y=Number(ym.slice(0,4)), m=Number(ym.slice(5,7))-1+n; y+=Math.floor(m/12); m=((m%12)+12)%12; return y+'-'+('0'+(m+1)).slice(-2); }
/* Evangelism, picked out on its own page (Dec 2026, Andrew: "in the evangelism my ministry, things that are marked evangelism, can you
   highlight that"): on Evangelism's My Ministry (S.orEv, set as the page is drawn) a visit to Evangelism — the ministry, or something of
   our own named so — is outlined in marigold with 📣, and "📣 Evangelism only" on the calendar shows just those. */
function orIsEv_(it){ if(!it) return false; var re=/evangel|ផ្សាយដំណឹងល្អ/i; if(it.min) return /\|Evangelism$/.test(it.min) || re.test(orMinLabel_(it.min)); return re.test(String(it.title||'')); }
function orEvHi_(it){ return !!S.orEv && orIsEv_(it); }
function orEvTag_(it){ return orEvHi_(it) && !/evangel|ផ្សាយដំណឹងល្អ/i.test(orItemName_(it)) ? '<span class="evHiTag" title="'+esc(t('Evangelism'))+'" aria-label="'+esc(t('Evangelism'))+'">📣</span>' : ''; }
/* the time now on Cambodia's clock, and the red line / row that says where the day is (Dec 2026, Andrew: "show a line in where it's at in
   the time of day"); one timer moves them all once a minute without a redraw */
function orNowHm_(){ return new Date(Date.now()+7*3600e3).toISOString().slice(11,16); }
function orNowLineHtml_(h0, h1){ var hm=orNowHm_(), nm=orMin_(hm); if(nm<h0 || nm>h1) return '';
  return '<div class="toNowLine orNowLine" data-orh0="'+h0+'" style="top:'+orZpx_((nm-h0)/60*OR_HOUR_PX)+'" aria-label="'+esc(gpT('Now · {time}',{time:orTime_(hm)}))+'"><span>'+esc(orTime_(hm))+'</span></div>'; }
function orNowRowHtml_(){ return '<div class="toNowRow orNowRow" data-ornow="1"><b>'+esc(gpT('Now · {time}',{time:orTime_(orNowHm_())}))+'</b></div>'; }
/* A list opens where the day is (Dec 2026, Andrew: "in the list view … show it at where the line is currently. Not having to scroll down
   to see it"): the first time a list is drawn — a team's List, the calendar's Coming up, the team app's List — the page slides to its
   Now line (else today, else the next day to come), just under the header. Once a visit to that list; leaving it and coming back does it again. */
var OR_LIST_SEEN={};
function orListToNow_(key, list, now, dayAttr){
  if(!list){ delete OR_LIST_SEEN[key]; return; }
  if(OR_LIST_SEEN[key]) return; OR_LIST_SEEN[key]=1;
  var el=list.querySelector(now), today=todayStr();
  if(!el && dayAttr){ var ds=list.querySelectorAll('['+dayAttr+']'); for(var i=0;i<ds.length;i++){ if(ds[i].getAttribute(dayAttr)>=today){ el=ds[i]; break; } } }
  if(!el) return;
  setTimeout(function(){ if(!el.isConnected) return;
    var hd=document.querySelector('header'), top=(hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0)+90, r=el.getBoundingClientRect();
    if(r.top>=top-10 && r.bottom<=innerHeight-90) return;   // already in sight
    var rm=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top:Math.max(0, scrollY+r.top-top), behavior:rm ? 'auto' : 'smooth' }); }, 60);
}
var _orNowT=null;
function orNowTick_(){
  if(_orNowT || !document.querySelector('.orNowLine, .orNowRow')) return;
  _orNowT=setInterval(function(){
    var hm=orNowHm_(), L=document.querySelectorAll('.orNowLine'), R=document.querySelectorAll('.orNowRow b');
    L.forEach(function(el){ var h0=Number(el.getAttribute('data-orh0'))||0; el.style.top=orZpx_((orMin_(hm)-h0)/60*OR_HOUR_PX); var sp=el.querySelector('span'); if(sp) sp.textContent=orTime_(hm); });
    R.forEach(function(b){ b.textContent=gpT('Now · {time}',{time:orTime_(hm)}); });
    if(!L.length && !R.length){ clearInterval(_orNowT); _orNowT=null; }
  }, 60000);
}
/* the shown teams' visits on a day, by time — ministry visits and our own (✨) both; drafts marked */
function orCalDayItems_(d, shown){
  var out=[], evOnly=!!(S.orEv && S.or.evOnly);
  shown.forEach(function(tr){ if(d<tr.from || d>tr.to) return; var sc=orSched_(tr.id); if(!sc) return;
    (sc.items||[]).forEach(function(it){ if(evOnly && !orIsEv_(it)) return; if(orOccur_(it, d, d).length) out.push({ tr:tr, it:it, draft:!sc.pub }); }); });
  return out.sort(function(a,b){ var A=a.it.allDay?'':a.it.from, B=b.it.allDay?'':b.it.from; return A<B?-1:A>B?1:0; });
}
/* each team a lane, like a calendar's bars: a team takes the first lane free by its first day */
var OR_CAL_LANES=4;
function orCalLanes_(shown){
  var ends=[], lane={};
  shown.forEach(function(x){ for(var i=0;i<OR_CAL_LANES;i++){ if(!ends[i] || ends[i]<x.from){ ends[i]=x.to; lane[x.id]=i; return; } } });
  return lane;
}
/* a team's schedule status as one small sign, for the calendar's team chips */
function orStatusIcon_(id){
  var st=orStatusOf_(id), ic=st==='none' ? '📅' : st==='draft' ? '✏️' : st==='changed' ? '⚠️' : '✓', w=st==='none' ? t('No schedule yet') : st==='draft' ? t('Draft') : st==='changed' ? t('Changes to publish') : t('Published');
  return '<span class="orSt orStIc '+st+'" data-orst="'+st+'" title="'+esc(w)+'" aria-label="'+esc(w)+'">'+ic+'</span>';
}
function orCalHtml_(){
  var trips=orCalTrips_(), hide=orHideGet_(), shown=trips.filter(function(x){ return hide.indexOf(x.id)<0; }), today=todayStr();
  var noDates=((S.or.data.trips)||[]).filter(function(x){ return x.status!=='cancelled' && (!x.from || !x.to); }).length;
  var h='<div id="orCal">';
  /* Month | Week, and the teams as a drop-down of tick boxes beside it (Dec 2026, Andrew: "instead of the sliding thing with your fingers,
     can you do like a drop down … check off which ones you want to view … easier, especially on the mobile") */
  var cv=S.or.cview==='week' || S.or.cview==='list' ? S.or.cview : 'month', open=!!S.or.teamsOpen;
  h+='<div class="orCalTop"><div class="campusSeg orCalView" id="orCalView" role="tablist">'+[['month','🗓️','Month'],['week','📅','Week'],['list','☰','Coming up']].map(function(v){
    return '<button class="campusBtn'+(cv===v[0]?' on':'')+'" data-orcview="'+v[0]+'" role="tab" aria-selected="'+(cv===v[0])+'">'+v[1]+' '+esc(t(v[2]))+'</button>'; }).join('')+'</div>';
  if(trips.length) h+='<button type="button" class="orTeamsBtn'+(open?' on':'')+'" id="orCalTeamsBtn" aria-expanded="'+open+'" aria-controls="orCalTeams">👥 <span><b>'+esc(t('Teams'))+'</b>'+
    '<small id="orCalCount">'+esc(gpT('{n} of {m} shown',{n:shown.length, m:trips.length}))+'</small></span><i aria-hidden="true">'+(open?'▴':'▾')+'</i></button>';
  h+='</div>';
  if(!trips.length) h+='<p class="sub" style="margin:4px 0 10px">'+esc(t('No teams coming yet.'))+'</p>';
  else if(open) h+='<section class="orCalTeams orTeamsDrop" id="orCalTeams" aria-label="'+esc(t('Teams'))+'"><div class="orCalTeamsHead"><b>'+esc(t('Teams here or coming'))+'</b>'+
      '<button type="button" class="linkbtn" id="orCalAll">'+esc(shown.length===trips.length ? t('Hide all') : t('Show all'))+'</button></div>'+
      trips.map(function(x){ var off=hide.indexOf(x.id)>-1, here=x.from<=today;
        return '<div class="orCalTeam cal-'+orTeamColor_(x.id)+(off?' off':'')+'" data-orcalteam="'+esc(x.id)+'">'+
          '<button type="button" class="orCalTick" role="checkbox" aria-checked="'+!off+'" data-orcaltick="'+esc(x.id)+'" aria-label="'+esc(gpT('Show {team} on the calendar',{team:x.name||t('Team')}))+'">'+
          '<span class="orCalBox" aria-hidden="true">'+(off?'':'✓')+'</span><i class="calDot" aria-hidden="true"></i><span class="orCalTickTxt"><b>'+esc(x.name||t('Team'))+'</b>'+
          '<small>'+esc(orRange_(x.from, x.to))+(here ? ' · '+esc(t('Here now')) : '')+'</small></span></button>'+
          orStatusIcon_(x.id)+'<button type="button" class="linkbtn orCalOpen" data-ortrip="'+esc(x.id)+'" aria-label="'+esc(gpT('Open {team}’s schedule',{team:x.name||t('Team')}))+'">'+esc(t('Open'))+' ›</button></div>'; }).join('')+
      (noDates ? '<p class="hint" style="margin:6px 0 0" id="orCalNoDates">'+esc(gpT('{n} more without dates yet — they are on Teams.',{n:noDates}))+'</p>' : '')+
      '<button type="button" class="btn small" id="orCalTeamsDone">'+esc(t('Done'))+'</button></section>';
  else if(shown.length) h+='<div class="orCalLegend" id="orCalLegend">'+shown.map(function(x){ return '<span class="orLegend cal-'+orTeamColor_(x.id)+'"><i class="calDot" aria-hidden="true"></i>'+esc(x.name||t('Team'))+'</span>'; }).join('')+'</div>';
  else h+='<p class="hint" id="orCalNone" style="margin:0 0 10px">'+esc(t('No teams ticked — open Teams to choose which to show.'))+'</p>';
  if(S.orEv && trips.length) h+=orEvBarHtml_(shown);
  if(cv==='week') return h+orCalWeekHtml_(shown)+'</div>';
  if(cv==='list') return h+orCalListHtml_(shown, S.or.listN||OR_LIST_DAYS)+'</div>';
  /* the month */
  var ym=orCalMonth_(), first=ym+'-01', start=orMonday_(first), lane=orCalLanes_(shown);
  var sel=S.or.cday && S.or.cday.slice(0,7)===ym ? S.or.cday : (today.slice(0,7)===ym ? today : ((shown.filter(function(x){ return x.to>=first && x.from.slice(0,7)<=ym; })[0]||{}).from||first));
  if(sel.slice(0,7)!==ym) sel=first;
  h+='<div class="orWeekNav orCalNav"><button class="weekArrow" id="orCalPrev" aria-label="'+esc(t('Previous month'))+'">‹</button>'+
    '<div class="calTitle" id="orCalTitle">'+esc(orMonthName_(ym))+'</div><button class="weekArrow" id="orCalNext" aria-label="'+esc(t('Next month'))+'">›</button></div>'+
    (ym!==today.slice(0,7) ? '<div style="text-align:center;margin:-4px 0 8px"><button class="linkbtn" id="orCalToday">'+esc(t('Today'))+'</button></div>' : '');
  h+='<div class="orCalGrid" id="orCalGrid"><div class="orCalDow">'+[1,2,3,4,5,6,0].map(function(w){ return '<span>'+esc(t(OR_DOW[w]))+'</span>'; }).join('')+'</div>';
  for(var w=0; w<6; w++){
    var wk0=orAddDays_(start, w*7); if(w>3 && wk0.slice(0,7)!==ym) break;
    h+='<div class="orCalWk">';
    for(var i=0;i<7;i++){
      var d=orAddDays_(wk0,i), here=shown.filter(function(x){ return x.from<=d && x.to>=d; }), n=orCalDayItems_(d, shown).length, more=here.filter(function(x){ return !(x.id in lane); }).length;
      var bars=[]; for(var k=0;k<OR_CAL_LANES;k++) bars.push('<i class="no"></i>');
      here.forEach(function(x){ if(x.id in lane) bars[lane[x.id]]='<i class="cal-'+orTeamColor_(x.id)+(x.from===d?' s':'')+(x.to===d?' e':'')+'"></i>'; });
      h+='<button type="button" class="orCalDay'+(d.slice(0,7)!==ym?' out':'')+(d===today?' today':'')+(d===sel?' on':'')+'" data-orcalday="'+d+'" aria-pressed="'+(d===sel)+'" aria-label="'+esc(orDay_(d, true)+': '+(here.length ? here.map(function(x){ return x.name||t('Team'); }).join(', ') : t('No teams'))+(n ? ' · '+gpT('{n} visits',{n:n}) : ''))+'">'+
        '<span class="orCalNum">'+Number(d.slice(8))+'</span><span class="orCalLanes" aria-hidden="true">'+bars.join('')+'</span>'+
        '<span class="orCalFoot" aria-hidden="true">'+(orCalBdays_(d, shown).length ? '<small class="orCalCake">🎂</small>' : '')+(n ? '<small class="orCalN">'+n+'</small>' : '')+(more ? '<small class="orCalMore">+'+more+'</small>' : '')+'</span></button>';
    }
    h+='</div>';
  }
  h+='</div>';
  return h+orCalDayHtml_(sel, shown)+'</div>';
}
/* the birthdays of the shown teams' people on a day (the board sends them to those who plan, read from the passports) */
function orCalBdays_(d, shown){ var out=[]; shown.forEach(function(x){ (x.bdays||[]).forEach(function(b){ if(b.date===d) out.push({ name:b.name, team:x.name||t('Team') }); }); }); return out; }
function orCalDayHtml_(d, shown){
  var items=orCalDayItems_(d, shown), here=shown.filter(function(x){ return x.from<=d && x.to>=d; });
  var come=here.filter(function(x){ return x.from===d; }), go=here.filter(function(x){ return x.to===d; });
  var h='<section class="orCalSel" id="orCalSel" data-orcalsel="'+d+'"><h4>'+esc(orDay_(d, true))+'</h4>';
  if(come.length) h+='<p class="orCalCome">🛬 '+esc(gpT('Arriving: {names}',{names:come.map(function(x){ return x.name; }).join(', ')}))+'</p>';
  orCalBdays_(d, shown).forEach(function(b){ h+='<p class="orCalCome orCalBday" data-orcalbday="1">🎂 '+esc(gpT('{name}’s birthday ({team})',{name:b.name, team:b.team}))+'</p>'; });
  if(go.length) h+='<p class="orCalCome">🛫 '+esc(gpT('Leaving: {names}',{names:go.map(function(x){ return x.name; }).join(', ')}))+'</p>';
  var rh=orCwRhyOn_() ? orRhythmOn_(d) : [];
  if(rh.length) h+='<div class="orRhyLine orCalRhy" data-orcalrhy="'+d+'"><b>🔁 '+esc(t('Every week at the base'))+'</b>'+rh.map(function(r){ return '<span'+(r.allDay ? ' class="orRhyAll"' : '')+'>'+esc((r.icon||'')+' '+(r.allDay ? t(r.name)+' · '+t('All day') : orTime_(r.from)+' '+t(r.name)))+'</span>'; }).join('')+'</div>';
  if(!here.length) return h+'<p class="sub" style="margin:4px 0 0">'+esc(shown.length ? t('None of the teams you’re showing are here this day.') : t('Choose a team under Teams to see its days here.'))+'</p></section>';
  if(!items.length) h+='<p class="sub" style="margin:4px 0 8px">'+esc(t('Nothing planned yet for the teams here.'))+'</p>';
  h+=items.map(function(r){ var it=r.it;
    return '<button type="button" class="orCalItem cal-'+orTeamColor_(r.tr.id)+(orEvHi_(it)?' evHi':'')+'" data-orcalgo="'+esc(r.tr.id+'|'+it.id+'|'+d)+'"><span class="orCalT">'+esc(orWhen_(it))+'</span>'+
      '<span class="orCalWhat"><b>'+orEvTag_(it)+esc(orItemName_(it))+'</b><small>'+esc((r.tr.name||t('Team'))+(orGroupOf_(r.tr.id, it.group) ? ' · '+orGroupOf_(r.tr.id, it.group).name : '')+(it.people ? ' · '+gpT('{n} people',{n:it.people}) : ''))+'</small></span>'+
      (r.draft ? '<span class="orDraftTag">'+esc(t('Draft'))+'</span>' : '')+'</button>'; }).join('');
  if(S.or.data.canEdit) h+='<button type="button" class="btn small orCalAdd" data-orcaladd="'+d+'">＋ '+esc(t('Add a visit this day'))+'</button>';
  h+='<div class="orCalHere"><span class="hint">'+esc(t('Open a team’s schedule:'))+'</span>'+here.map(function(x){ return '<button type="button" class="orCalHereBtn cal-'+orTeamColor_(x.id)+'" data-ortrip="'+esc(x.id)+'" data-oradday="'+d+'">'+esc(x.name||t('Team'))+' ›</button>'; }).join('')+'</div>';
  return h+'</section>';
}
/* the week of every shown team (Dec 2026, Andrew: "in the week view the texts are squished and i can only see like 3-4 letters … show
   what team that schedule is for … different colors for each team"): the hours down the side, each team's visits as blocks in its own
   colour with the team's name on top; a day is as wide as the visits side by side in it need, and the week slides sideways. Hover with a
   mouse, or press and hold on a phone: the visit's details. A tap opens it over the calendar; a tap on an empty time adds one there. */
var OR_CW_LANE=130, OR_CW_MIN=112;
function orCalWeek_(){ return S.or.cwk || orMonday_(S.or.cday || todayStr()); }
function orVisitPlace_(it){ if(!it.min) return it.place||''; var sb=orSubOf_(it.min, it.sub); if(sb && sb.location) return sb.location; var m=((S.or.data.mins||{})[it.min])||{}; return m.location||''; }
function orTipTxt_(tr, it, d, draft){
  var g=orGroupOf_(tr.id, it.group), place=orVisitPlace_(it);
  return [orItemName_(it), '👥 '+(tr.name||t('Team'))+(g ? ' · '+g.name : '')+' · '+gpT('{n} people',{n:orItemPeople_(it, tr)}), '🕒 '+orDay_(d)+' · '+orWhen_(it)+(it.freq!=='none' ? ' 🔁' : ''),
    place ? '📍 '+place : '', it.note ? '📝 '+it.note : '', draft ? '✏️ '+t('Draft — not published yet') : ''].filter(Boolean).join('\n');
}
function orCalWeekHtml_(shown){
  var w0=orCalWeek_(), days=[0,1,2,3,4,5,6].map(function(i){ return orAddDays_(w0, i); }), today=todayStr(), h0=7*60, h1=21*60, can=S.or.data.canEdit;
  var occ={}, all={}, lanesOf={}, atOf={};
  var rhyOn=orCwRhyOn_(), rhy={}, rhyAll={};
  days.forEach(function(d){ var L=orCalDayItems_(d, shown); occ[d]=L.filter(function(r){ return !r.it.allDay; }); all[d]=L.filter(function(r){ return r.it.allDay; });
    rhy[d]=rhyOn ? orRhythmOn_(d).filter(function(r){ return !r.allDay; }) : []; rhyAll[d]=rhyOn ? orRhythmOn_(d).filter(function(r){ return r.allDay; }) : [];
    rhy[d].forEach(function(r){ h0=Math.min(h0, Math.floor(orMin_(r.from)/60)*60); h1=Math.max(h1, Math.ceil(orMin_(r.to)/60)*60); });
    occ[d].forEach(function(r){ h0=Math.min(h0, Math.floor(orMin_(r.it.from)/60)*60); h1=Math.max(h1, Math.ceil(orMin_(r.it.to)/60)*60); });
    var lanes=[], at=[]; occ[d].forEach(function(r){ var a=orMin_(r.it.from), b=orMin_(r.it.to), L2=0; while(lanes[L2]!=null && lanes[L2]>a) L2++; lanes[L2]=b; at.push(L2); });
    lanesOf[d]=Math.max(1, lanes.length); atOf[d]=at; });
  var hours=[]; for(var m=h0; m<h1; m+=60) hours.push(m);
  /* the same tracks for the head, the all-day row and the hours, in a box at least as wide as they need: so they line up, and fill a wide screen */
  var W=days.map(function(d){ return Math.max(OR_CW_MIN, lanesOf[d]*OR_CW_LANE); }), minW=54+W.reduce(function(a, b){ return a+b; }, 0);
  var H=hours.length*OR_HOUR_PX, cols='54px '+W.map(function(w){ return 'minmax('+orZwpx_(w)+',1fr)'; }).join(' ');
  var addDay=days.indexOf(today)>-1 ? today : days[0];
  var h='<div class="orWeekNav orCalNav"><button class="weekArrow" id="orCwPrev" aria-label="'+esc(t('Previous week'))+'">‹</button>'+
    '<div class="calTitle" id="orCwTitle">'+esc(orDay_(days[0])+' – '+orDay_(days[6]))+'</div><button class="weekArrow" id="orCwNext" aria-label="'+esc(t('Next week'))+'">›</button></div>'+
    '<div class="orCwBar">'+(w0!==orMonday_(today) ? '<button class="linkbtn" id="orCwToday">'+esc(t('This week'))+'</button>' : '')+orCwRhyBtn_()+
    (can && shown.length ? '<button type="button" class="btn small orCalAdd" data-orcaladd="'+addDay+'">＋ '+esc(t('Add a visit'))+'</button>' : '')+'</div>'+
    (can ? orPubAllHtml_() : '');
  if(!shown.length) return h+'<p class="sub">'+esc(t('Choose a team under Teams to see its days here.'))+'</p>';
  h+=orZoomHtml_();
  h+='<div class="orWkScroll orWkBox orZoomable" id="orCwScroll" style="'+orZvars_()+'" data-noptr="1" data-orwkbox="cal:'+w0+'"><div class="orWeek orCalWeek" id="orCalWeek" data-orh0="'+h0+'" data-orw="'+minW+'" data-orhrs="'+hours.length+'" style="min-width:'+orZwpx_(minW)+'"><div class="orWkHead" style="grid-template-columns:'+cols+'"><span></span>'+days.map(function(d){
    var here=shown.filter(function(x){ return x.from<=d && x.to>=d; });
    return '<span class="'+(here.length?'':'out ')+(d===today?'today':'')+'"><span class="orCwDay">'+esc(t(OR_DOW[orWd_(d)]))+'<b>'+Number(d.slice(8))+'</b>'+
      (here.length ? '<span class="orCwDots" aria-hidden="true">'+here.map(function(x){ return '<i class="calDot cal-'+orTeamColor_(x.id)+'"></i>'; }).join('')+'</span>' : '')+'</span></span>'; }).join('')+'</div>';
  if(days.some(function(d){ return all[d].length || rhyAll[d].length; })) h+='<div class="orWkAll" style="grid-template-columns:'+cols+'"><span class="orWkAllLbl">'+esc(t('All day'))+'</span>'+days.map(function(d){
    return '<div class="orWkAllCell">'+rhyAll[d].map(function(r){ return '<span class="orAllChip orBaseAll" data-orbase="'+esc(r.id)+'">'+esc((r.icon||'')+' '+t(r.name))+'</span>'; }).join('')+all[d].map(function(r){ return '<button type="button" class="orAllChip orCwAll cal-'+orTeamColor_(r.tr.id)+(orEvHi_(r.it)?' evHi':'')+'" data-orcalgo="'+esc(r.tr.id+'|'+r.it.id+'|'+d)+'" data-ortip="'+esc(orTipTxt_(r.tr, r.it, d, r.draft))+'">'+
      '<small>'+esc(r.tr.name||t('Team'))+'</small>'+esc(orItemName_(r.it))+'</button>'; }).join('')+'</div>'; }).join('')+'</div>';
  h+='<div class="orWkBody" style="grid-template-columns:'+cols+'"><div class="orWkHours">'+hours.map(function(m){ return '<span style="height:'+orZpx_(OR_HOUR_PX)+'">'+esc(orTime_(orHm_(m)))+'</span>'; }).join('')+'</div>';
  days.forEach(function(d){
    var list=occ[d], at=atOf[d], nL=lanesOf[d], here=shown.some(function(x){ return x.from<=d && x.to>=d; });
    h+='<div class="orWkCol'+(here?'':' out')+(d===today?' today':'')+'" data-orcwcol="'+d+'"'+(here && can ? ' data-orcwcan="1"' : '')+' style="height:'+orZpx_(H)+'">'+(d===today ? orNowLineHtml_(h0, h1) : '');
    rhy[d].forEach(function(r){
      var top=(orMin_(r.from)-h0)/60*OR_HOUR_PX, ht=Math.max(14, (orMin_(r.to)-orMin_(r.from))/60*OR_HOUR_PX-1);
      h+='<div class="orBase" data-orbase="'+esc(r.id)+'" style="top:'+orZpx_(top)+';height:'+orZpx_(ht)+'" title="'+esc(t(r.name)+' '+orTimes_(r.from, r.to))+'"><span>'+esc((r.icon||'')+' '+t(r.name))+'</span></div>';
    });
    list.forEach(function(r, i){ var it=r.it, g=orGroupOf_(r.tr.id, it.group);
      var top=(orMin_(it.from)-h0)/60*OR_HOUR_PX, ht=Math.max(30, (orMin_(it.to)-orMin_(it.from))/60*OR_HOUR_PX-2);
      h+='<button type="button" class="orBlock orCwBlock cal-'+orTeamColor_(r.tr.id)+(r.draft?' draft':'')+(it.min?'':' own')+(orEvHi_(it)?' evHi':'')+'" data-orcalgo="'+esc(r.tr.id+'|'+it.id+'|'+d)+'" data-ortip="'+esc(orTipTxt_(r.tr, it, d, r.draft))+'"'+
        ' style="top:'+orZpx_(top)+';height:'+orZpx_(ht)+';left:calc('+(at[i]*100/nL)+'% + 2px);width:calc('+(100/nL)+'% - 4px)">'+
        '<small class="orCwTeam">'+esc((r.tr.name||t('Team'))+(g ? ' · '+g.name : ''))+'</small><b>'+orEvTag_(it)+esc(orItemName_(it))+'</b><span>'+esc(orTimes_(it.from, it.to))+(r.draft ? ' · '+esc(t('Draft')) : '')+'</span></button>';
    });
    h+='</div>';
  });
  return h+'</div></div></div><p class="hint" style="margin:6px 0 0">'+esc(t('Each team in its own colour. Tap a visit to change it; tap an empty time to add one. Hover, or press and hold, to see its details.'))+
    (rhyOn ? ' '+esc(t('In grey: what happens at the base every week — meals, chores, worship, intercession, Community Night.')) : '')+'</p>';
}
/* every week at the base on the all-teams calendar (Dec 2026, Andrew: "in the view of all of the outreach teams schedules, can you also show
   the things that aren't changing like meals and the other things like worship and intercession"): on unless hidden on this phone */
function orCwRhyOn_(){ return orRhythm_().length>0 && lsGet('gp-or-cwrhy')!=='off'; }
function orCwRhyBtn_(){
  if(!orRhythm_().length) return '';
  var on=orCwRhyOn_();
  return '<button type="button" class="chip orCwRhy'+(on?' on':'')+'" id="orCwRhy" aria-pressed="'+on+'">🔁 '+esc(t('Every week at the base'))+'</button>';
}
/* Evangelism's line on its calendar: what is highlighted, how many this week, and "📣 Evangelism only" */
function orEvBarHtml_(shown){
  var today=todayStr(), n=0;
  for(var i=0;i<7;i++){ var d=orAddDays_(today, i); shown.forEach(function(tr){ if(d<tr.from || d>tr.to) return; var sc=orSched_(tr.id); if(!sc) return;
    (sc.items||[]).forEach(function(it){ if(orIsEv_(it) && orOccur_(it, d, d).length) n++; }); }); }
  var on=!!S.or.evOnly;
  return '<div class="orEvBar" id="orEvBar"><span class="orEvTxt"><span class="evHiTag" aria-hidden="true">📣</span> '+esc(t('Evangelism is highlighted'))+
    ' · <b id="orEvN">'+esc(n===1 ? t('1 in the next 7 days') : gpT('{n} in the next 7 days',{n:n}))+'</b></span>'+
    '<button type="button" class="chip orEvOnly'+(on?' on':'')+'" id="orEvOnly" aria-pressed="'+on+'">📣 '+esc(t('Evangelism only'))+'</button></div>';
}
/* ☰ Coming up (Dec 2026, Andrew: "a list of what's coming as well with different color coordination with the different teams, and show a line
   in where it's at in the time of day"): the shown teams' visits from today, day by day, each in its team's colour; today has the red "Now"
   line between what is over (greyed) and what is next. `compact` (Outreach Teams' Today): just today and tomorrow, every team. */
var OR_LIST_DAYS=14;
function orCalListHtml_(shown, n, compact){
  var today=todayStr(), now=orNowHm_(), h='<div class="orCalList" id="'+(compact ? 'orTodayList' : 'orCalList')+'">', any=false;
  for(var i=0;i<n;i++){
    var d=orAddDays_(today, i), items=orCalDayItems_(d, shown), here=shown.filter(function(x){ return x.from<=d && x.to>=d; });
    var come=here.filter(function(x){ return x.from===d; }), go=here.filter(function(x){ return x.to===d; });
    if(d!==today && !items.length && !come.length && !go.length) continue;
    any=any || items.length>0;
    h+='<section class="orListDay'+(d===today?' today':'')+'" data-orlistday="'+d+'"><h4>'+esc(d===today ? t('Today')+' · '+orDay_(d) : i===1 ? t('Tomorrow')+' · '+orDay_(d) : orDay_(d, true))+'</h4>';
    if(come.length) h+='<p class="orCalCome">🛬 '+esc(gpT('Arriving: {names}',{names:come.map(function(x){ return x.name; }).join(', ')}))+'</p>';
    if(go.length) h+='<p class="orCalCome">🛫 '+esc(gpT('Leaving: {names}',{names:go.map(function(x){ return x.name; }).join(', ')}))+'</p>';
    var nowDone=d!==today;
    items.forEach(function(r){ var it=r.it, g=orGroupOf_(r.tr.id, it.group), past=d===today && !it.allDay && it.to && it.to<=now;
      if(!nowDone && !it.allDay && it.from && it.from>now){ nowDone=true; h+=orNowRowHtml_(); }
      h+='<button type="button" class="orCalItem cal-'+orTeamColor_(r.tr.id)+(past?' past':'')+(orEvHi_(it)?' evHi':'')+'" data-orcalgo="'+esc(r.tr.id+'|'+it.id+'|'+d)+'"><span class="orCalT">'+esc(orWhen_(it))+'</span>'+
        '<span class="orCalWhat"><b>'+orEvTag_(it)+esc(orItemName_(it))+'</b><small><i class="calDot" aria-hidden="true"></i>'+esc((r.tr.name||t('Team'))+(g ? ' · '+g.name : '')+(orVisitPlace_(it) ? ' · 📍 '+orVisitPlace_(it) : ''))+'</small></span>'+
        (r.draft ? '<span class="orDraftTag">'+esc(t('Draft'))+'</span>' : '')+'</button>'; });
    if(d===today && !items.length) h+='<p class="sub orListNone" style="margin:4px 0 6px">'+esc(t('Nothing more planned today.'))+'</p>';
    if(!nowDone) h+=orNowRowHtml_();
    h+='</section>';
  }
  if(!any && !compact) h+='<p class="sub" style="margin:8px 0 0">'+esc(shown.length ? t('Nothing planned in these days for the teams you’re showing.') : t('Choose a team under Teams to see its days here.'))+'</p>';
  if(!compact) h+='<button type="button" class="btn ghost small" id="orListMore">'+esc(t('Show more days'))+'</button>';
  return h+'</div>';
}
/* Outreach Teams' Dashboard (82-teamhub.js): what is coming today and tomorrow, every team, in its colour */
function orTodayComingHtml_(){
  var trips=orCalTrips_(), h='<div class="card orTodayComing" id="orTodayComing"><h3 style="margin-top:0">🗓️ '+esc(t('Coming up'))+' <small>· '+esc(t('today and tomorrow'))+'</small></h3>';
  if(!trips.length) return h+'<p class="sub" style="margin:0">'+esc(t('No teams here or coming.'))+'</p></div>';
  if(trips.some(function(x){ return x.from<=orAddDays_(todayStr(), 1); })) h+='<div class="orCalLegend">'+trips.filter(function(x){ return x.from<=orAddDays_(todayStr(), 1); }).map(function(x){ return '<span class="orLegend cal-'+orTeamColor_(x.id)+'"><i class="calDot" aria-hidden="true"></i>'+esc(x.name||t('Team'))+'</span>'; }).join('')+'</div>';
  return h+orCalListHtml_(trips, 2, true)+'<button type="button" class="btn ghost small" id="orTodayAll">☰ '+esc(t('See everything coming'))+'</button></div>';
}
/* the details of a visit, on hover (a mouse) or a long press (a finger) — one floating box, outside the page's own drawing */
function orTipEl_(){ var el=document.getElementById('orTip'); if(!el){ el=document.createElement('div'); el.id='orTip'; el.className='orTip'; el.setAttribute('role','tooltip'); el.hidden=true; document.body.appendChild(el); } return el; }
function orTipShow_(b, x, y){
  var el=orTipEl_(); el.textContent=b.getAttribute('data-ortip')||''; el.hidden=false;
  var w=el.offsetWidth, hh=el.offsetHeight, vw=window.innerWidth, vh=window.innerHeight;
  var left=Math.min(Math.max(8, x+12), vw-w-8), top=y+14; if(top+hh>vh-8) top=Math.max(8, y-hh-14);
  el.style.left=left+'px'; el.style.top=top+'px';
}
function orTipHide_(){ var el=document.getElementById('orTip'); if(el) el.hidden=true; }
function orBindTips_(root){
  (root||document).querySelectorAll('[data-ortip]').forEach(function(b){
    var tm=null, sx=0, sy=0;
    b.addEventListener('pointerenter', function(e){ if(e.pointerType==='mouse') orTipShow_(b, e.clientX, e.clientY); });
    b.addEventListener('pointermove', function(e){ if(e.pointerType==='mouse'){ orTipShow_(b, e.clientX, e.clientY); return; }
      if(tm && Math.abs(e.clientX-sx)+Math.abs(e.clientY-sy)>10){ clearTimeout(tm); tm=null; } });
    b.addEventListener('pointerleave', function(e){ if(e.pointerType==='mouse') orTipHide_(); });
    b.addEventListener('pointerdown', function(e){ if(e.pointerType==='mouse') return; sx=e.clientX; sy=e.clientY; clearTimeout(tm);
      tm=setTimeout(function(){ tm=null; b._orHeld=Date.now(); gpTap(); orTipShow_(b, sx, sy); }, 450); });
    var stop=function(){ if(tm){ clearTimeout(tm); tm=null; } if(b._orHeld) setTimeout(orTipHide_, 2600); };
    b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop);
    b.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    b.addEventListener('click', function(e){ if(b._orHeld && Date.now()-b._orHeld<3000){ b._orHeld=0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  });
}
/* ---- a visit opened from the calendar: a sheet over it, the calendar still there behind; saving or cancelling comes back to it ---- */
function orSheetGo_(tid, itemId, date, from){
  var tr=orTrip_(tid); if(!tr) return;
  if(!S.or.data.canEdit){ orPlGo_(tid, itemId, date); return; }
  var it=itemId ? (((orSched_(tid)||{}).items)||[]).filter(function(x){ return x.id===itemId; })[0] : null;
  S.or.trip=tid; S.or.sheet=true; S.or.form=it ? orFormFrom_(it, tr, date) : orFormNew_(tr, date && date>=tr.from && date<=tr.to ? date : tr.from);
  if(!it && from){ S.or.form.from=from; S.or.form.to=orHm_(orMin_(from)+60); }
  S.or.form.also=[]; render(); orToForm_();
}
function orSheetNew_(date, from){
  var here=orCalShown_().filter(function(x){ return x.from<=date && x.to>=date; });
  if(!here.length) here=orCalTrips_().filter(function(x){ return x.from<=date && x.to>=date; });
  if(!here.length){ showMsg(t('No team is here that day.')); return; }
  gpTap(); orSheetGo_(here[0].id, null, date, from);
}
function orSheetHtml_(tr){
  var f=S.or.form, isNew=!f.id, here=orCalTrips_().filter(function(x){ return x.from<=f.date && x.to>=f.date; });
  var h='<div class="orSheetScrim" id="orSheetScrim"></div><div class="orSheet" id="orSheet" role="dialog" aria-modal="true" aria-label="'+esc(gpT('{team}’s schedule',{team:tr.name||t('Team')}))+'">'+
    '<div class="orSheetHead"><span class="orSheetTeam cal-'+orTeamColor_(tr.id)+'"><i class="calDot" aria-hidden="true"></i><b>'+esc(tr.name||t('Team'))+'</b><small>'+esc(orRange_(tr.from, tr.to))+'</small></span>'+
    '<button type="button" class="orSheetX" id="orSheetX" aria-label="'+esc(t('Close'))+'">✕</button></div>';
  return h+orFormHtml_(tr)+'</div>';
}
function bindOrSheet_(){
  var on=!!document.getElementById('orSheet'); document.body.classList.toggle('orSheetOn', on); if(!on) return;
  var close=function(){ orFormClose_(); render(); };
  var x=document.getElementById('orSheetX'); if(x) x.onclick=close;
  var sc=document.getElementById('orSheetScrim'); if(sc) sc.onclick=close;
  if(!bindOrSheet_.esc){ bindOrSheet_.esc=true; document.addEventListener('keydown', function(e){ if(e.key==='Escape' && document.getElementById('orSheet')){ orFormClose_(); render(); } }); }
}
function bindOrCal_(){
  bindOrPubAll_();
  var rb=document.getElementById('orCwRhy'); if(rb) rb.onclick=function(){
    var bx=document.getElementById('orCwScroll'), st=bx ? bx.scrollTop : 0, sl=bx ? bx.scrollLeft : 0;
    lsSet('gp-or-cwrhy', orCwRhyOn_() ? 'off' : 'on'); gpTap(); render();
    var nb=document.getElementById('orCwScroll'); if(nb){ nb.scrollTop=st; nb.scrollLeft=sl; }   // the same place in the week, not back to 7:00
  };
  orListToNow_('cal', document.getElementById('orCalList'), '[data-ornow]', 'data-orlistday');
  if(!document.getElementById('orCal')) return;
  var ym=orCalMonth_(), set=function(m){ gpTap(); S.or.cmon=m; S.or.cday=''; render(); };
  document.querySelectorAll('[data-orcview]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.cview=b.getAttribute('data-orcview'); render(); }; });
  var cwp=document.getElementById('orCwPrev'), cwn=document.getElementById('orCwNext'), cwt=document.getElementById('orCwToday');
  if(cwp) cwp.onclick=function(){ gpTap(); S.or.cwk=orAddDays_(orCalWeek_(), -7); render(); };
  if(cwn) cwn.onclick=function(){ gpTap(); S.or.cwk=orAddDays_(orCalWeek_(), 7); render(); };
  if(cwt) cwt.onclick=function(){ gpTap(); S.or.cwk=''; S.or.cday=''; render(); };
  var pv=document.getElementById('orCalPrev'), nx=document.getElementById('orCalNext'), td=document.getElementById('orCalToday');
  if(pv) pv.onclick=function(){ set(orMonthAdd_(ym, -1)); };
  if(nx) nx.onclick=function(){ set(orMonthAdd_(ym, 1)); };
  if(td) td.onclick=function(){ set(''); };
  document.querySelectorAll('[data-orcaltick]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-orcaltick'), h=orHideGet_(), i=h.indexOf(id);
    if(i>-1) h.splice(i,1); else h.push(id); orHideSet_(h); render(); }; });
  var all=document.getElementById('orCalAll'); if(all) all.onclick=function(){ gpTap(); var trips=orCalTrips_(), h=orHideGet_(), anyOff=trips.some(function(x){ return h.indexOf(x.id)>-1; });
    var ids=trips.map(function(x){ return x.id; }); orHideSet_(anyOff ? h.filter(function(id){ return ids.indexOf(id)<0; }) : h.concat(ids)); render(); };
  document.querySelectorAll('[data-orcalday]').forEach(function(b){ b.onclick=function(){ gpTap(); S.or.cday=b.getAttribute('data-orcalday'); render();
    setTimeout(function(){ var el=document.getElementById('orCalSel'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'nearest', behavior:'smooth' }); }, 30); }; });
  document.querySelectorAll('#orCal [data-orcalgo]').forEach(function(b){ b.onclick=function(){ gpTap(); orTipHide_(); var p=b.getAttribute('data-orcalgo').split('|'); S.or.cday=p[2]; orSheetGo_(p[0], p[1], p[2]); }; });
  document.querySelectorAll('[data-orcaladd]').forEach(function(b){ b.onclick=function(){ orSheetNew_(b.getAttribute('data-orcaladd')); }; });
  var wk=document.getElementById('orCalWeek');
  if(wk){ var h0=Number(wk.getAttribute('data-orh0'))||420;
    wk.querySelectorAll('[data-orcwcan]').forEach(function(col){ col.onclick=function(e){ if(e.target.closest('.orBlock')) return;
      var r=col.getBoundingClientRect(), m=h0+Math.floor((e.clientY-r.top)/orHp_()*2)*30; orSheetNew_(col.getAttribute('data-orcwcol'), orHm_(m)); }; });
    orBindTips_(document.getElementById('orCal')); }
  var tb=document.getElementById('orCalTeamsBtn'); if(tb) tb.onclick=function(){ gpTap(); S.or.teamsOpen=!S.or.teamsOpen; render(); };
  var eo=document.getElementById('orEvOnly'); if(eo) eo.onclick=function(){ gpTap(); S.or.evOnly=!S.or.evOnly; render(); };
  var lm=document.getElementById('orListMore'); if(lm) lm.onclick=function(){ gpTap(); S.or.listN=(S.or.listN||OR_LIST_DAYS)+OR_LIST_DAYS; render(); };
  orNowTick_();
  var td2=document.getElementById('orCalTeamsDone'); if(td2) td2.onclick=function(){ gpTap(); S.or.teamsOpen=false; render(); };
}
/* the team page: ‹ a drop-down of every team › (Dec 2026, Andrew: "navigating through each team, instead of the sliding thing with your
   fingers … a drop down"); switching keeps the same week, so two teams' days can be compared */
function orTeamNavHtml_(tr){
  var trips=orTeamOrder_(tr);
  if(trips.length<2) return '';
  var i=trips.map(function(x){ return x.id; }).indexOf(tr.id), prev=trips[i-1], next=trips[i+1];
  return '<div class="orTeamNav" id="orTeamNav"><button type="button" class="weekArrow" id="orTeamPrev"'+(prev ? ' data-orteamto="'+esc(prev.id)+'"' : ' disabled')+' aria-label="'+esc(t('The team before'))+'">‹</button>'+
    '<span class="orTeamPickWrap cal-'+orTeamColor_(tr.id)+'"><i class="calDot" aria-hidden="true"></i><select id="orTeamPick" aria-label="'+esc(t('Switch team'))+'">'+trips.map(function(x){
      return '<option value="'+esc(x.id)+'"'+(x.id===tr.id?' selected':'')+'>'+esc((x.name||t('Team'))+' · '+orRange_(x.from, x.to))+'</option>'; }).join('')+'</select></span>'+
    '<button type="button" class="weekArrow" id="orTeamNext"'+(next ? ' data-orteamto="'+esc(next.id)+'"' : ' disabled')+' aria-label="'+esc(t('The next team'))+'">›</button></div>';
}
/* the teams in the order the picker shows them, and a step to the one before or after (‹ ›) */
function orTeamOrder_(cur){ var trips=orCalTrips_(); if(cur && trips.every(function(x){ return x.id!==cur.id; })) trips=trips.concat([cur]).sort(function(a,b){ return (a.from||'9')<(b.from||'9')?-1:1; }); return trips; }
/* a week's box opens on the hours that matter — the first visit (else 8:00) — and today's day; after that it stays where it was left */
function orWkBoxInit_(){
  S.or.wkSeen=S.or.wkSeen||{};
  document.querySelectorAll('[data-orwkbox]').forEach(function(box){
    var key=box.getAttribute('data-orwkbox'), wk=box.querySelector('.orWeek'); if(!wk || S.or.wkSeen[key]) return; S.or.wkSeen[key]=1;
    var h0=Number(wk.getAttribute('data-orh0'))||420, tops=[];
    var col=box.querySelector('.orWkCol'), b0=box.getBoundingClientRect().top-box.scrollTop, head=box.querySelector('.orWkHead');
    box.querySelectorAll('.orBlock').forEach(function(b){ tops.push(b.getBoundingClientRect().top-b0); });
    var y=tops.length ? Math.min.apply(null, tops) : (col ? col.getBoundingClientRect().top-b0 : 0)+Math.max(0, (8*60-h0)/60*orHp_());
    box.scrollTop=Math.max(0, y-(head ? head.offsetHeight : 0)-8);
    var td=box.querySelector('.orWkHead .today'); if(td && td.offsetLeft+td.offsetWidth>box.clientWidth) box.scrollLeft=Math.max(0, td.offsetLeft-60);
  });
}
function bindOrTeamNav_(){
  var go=function(id){ if(!id || !orTrip_(id) || id===S.or.trip) return; gpTap(); var ids=orTeamOrder_(orTrip_(S.or.trip)).map(function(x){ return x.id; });
    S.or.slide=ids.indexOf(id)>ids.indexOf(S.or.trip) ? 'L' : 'R'; S.or.trip=id; S.or.form=null; S.or.grp=null; render(); };
  document.querySelectorAll('[data-orteamto]').forEach(function(b){ b.onclick=function(){ go(b.getAttribute('data-orteamto')); }; });
  var pk=document.getElementById('orTeamPick'); if(pk) pk.onchange=function(){ go(pk.value); };
  var tp=document.getElementById('orTeam');
  if(tp && S.or.slide){ tp.classList.add(S.or.slide==='L' ? 'orSlideL' : 'orSlideR'); S.or.slide=''; }
  orWkBoxInit_(); orZoomBind_();
  orListToNow_('ag:'+(S.or.trip||''), document.getElementById('orAgenda'), '[data-ornow]', 'data-orday'); orNowTick_();
}
/* a visit as the form holds it — one place, for a tap on it anywhere */
function orFormFrom_(it, tr, occ){
  var f=Object.assign({ q:'', occ:occ||it.date, kind:orKindOf_(it), title:'', place:'', sub:'', group:'', allDay:false }, JSON.parse(JSON.stringify(it)));
  if(!f.people) f.people=''; if(!f.days || !f.days.length) f.days=[orWd_(it.date)]; if(!f.until) f.until=tr.to; if(!f.skip) f.skip=[];
  if(!f.end || f.end<f.date) f.end=f.date;
  if(f.allDay){ f.from='09:00'; f.to='11:00'; }
  return f;
}

/* ---------- 📣 Tell the ministries (Dec 2026, Andrew: "notifying … the base ministries … that teams are assigned to work duties … the
   kitchen, hospitality, media … these are the dates … can these dates work for you … make that more clear, easy to communicate") ----------
   Each ministry with teams booked in the next eight weeks (drafts too — the point is to ask before publishing): its leaders, each day
   and time with the team and how many, and a message ready to send — Copy, Share, Telegram — that asks whether the days work. Most of it
   is a conversation in person; this makes the dates easy to hand over. The ministry's own page shows the published ones (orComingHtml_). */
var OR_TELL_DAYS=56;
function orTellModel_(){
  var today=todayStr(), by={};
  for(var i=0;i<OR_TELL_DAYS;i++){
    var d=orAddDays_(today, i), occ=orDayOcc_(d);
    Object.keys(occ).forEach(function(k){ if(!k || String(k).split('|')[0]==='c' && !orEntry_(k)) return;
      occ[k].forEach(function(o){ (by[k]=by[k]||[]).push({ date:d, from:o.from, to:o.to, allDay:!!o.it.allDay, team:o.name, people:o.people, pub:!!((orSched_(o.tid)||{}).pub), sub:o.it.sub||'' }); }); });
  }
  return orMinList_(true).filter(function(x){ return by[x.key]; }).map(function(x){ return { x:x, rows:by[x.key] }; });
}
function orTellText_(m){
  var name=(m.x.cat==='work' ? t('Work duties')+' · ' : '')+orMinLabel_(m.x.key);
  var lines=m.rows.map(function(r){ var sb=orSubOf_(m.x.key, r.sub); return '• '+orDay_(r.date)+', '+(r.allDay ? t('All day') : orTimes_(r.from, r.to))+' — '+r.team+(sb ? ' ('+sb.name+')' : '')+' · '+gpT('{n} people',{n:r.people}); });
  return gpT('Hi {ministry} team! 🙌',{ministry:name})+'\n'+gpT('Outreach teams are planned to serve with {ministry} on these days:',{ministry:name})+'\n'+lines.join('\n')+'\n\n'+
    t('Do these days and times work for you? Let us know if anything needs to change.')+'\n— '+t('Outreach Teams');
}
function orTellHtml_(){
  var M=orTellModel_();
  var h='<p class="sub" style="margin:0 0 10px" id="orTellIntro">'+esc(t('The ministries teams are booked with in the next eight weeks — drafts too, so you can ask before you publish. Send each one its days and ask if they work.'))+'</p>';
  if(!M.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('No teams are booked with a ministry in the next eight weeks.'))+'</p></div>';
  return h+'<div id="orTell">'+M.map(function(m){
    var x=m.x, leaders=x.own ? [] : ministryLeaders_(orCampus_(), x.dept, x.min), txt=orTellText_(m), drafts=m.rows.filter(function(r){ return !r.pub; }).length;
    return '<article class="orDirCard orTellCard" data-ortell="'+esc(x.key)+'"><div class="orDirTop"><span class="orDirIc" aria-hidden="true">'+esc(orMinIcon_(x.key))+'</span>'+
      '<span class="orDirName"><b>'+esc(orMinLabel_(x.key))+'</b><small>'+esc(orKindWords_(x))+(leaders.length ? ' · 👑 '+leaders.map(function(p){ return p.name; }).join(', ') : '')+'</small></span></div>'+
      '<div class="orTellRows">'+m.rows.map(function(r){ var sb=orSubOf_(x.key, r.sub);
        return '<div class="orTellRow"><b>'+esc(orDay_(r.date))+'</b><span>'+esc(r.allDay ? t('All day') : orTimes_(r.from, r.to))+'</span><span>'+esc(r.team+(sb ? ' · '+sb.name : ''))+' · '+esc(gpT('{n} people',{n:r.people}))+(r.pub ? '' : ' <span class="orDraftTag">'+esc(t('Draft'))+'</span>')+'</span></div>'; }).join('')+'</div>'+
      (drafts ? '<p class="hint" style="margin:6px 0 0">'+esc(gpT('{n} not published yet — ask them before you publish.',{n:drafts}))+'</p>' : '')+
      '<details class="orTellMsg"><summary>✉️ '+esc(t('The message'))+'</summary><textarea class="orTellText" readonly rows="6">'+esc(txt)+'</textarea></details>'+
      '<div class="orBtns"><button type="button" class="btn small" data-ortellcopy="'+esc(x.key)+'">📋 '+esc(t('Copy the message'))+'</button>'+
      '<a class="btn ghost small" data-orteltg="'+esc(x.key)+'" href="https://t.me/share/url?url=&text='+encodeURIComponent(txt)+'" target="_blank" rel="noopener">✈️ Telegram</a>'+
      (navigator.share ? '<button type="button" class="btn ghost small" data-ortellshare="'+esc(x.key)+'">📤 '+esc(t('Share'))+'</button>' : '')+'</div></article>';
  }).join('')+'</div>';
}
function bindOrTell_(){
  if(!document.getElementById('orTell')) return;
  var M={}; orTellModel_().forEach(function(m){ M[m.x.key]=m; });
  document.querySelectorAll('[data-ortellcopy]').forEach(function(b){ b.onclick=function(){ var m=M[b.getAttribute('data-ortellcopy')]; if(!m) return; gpTap(); gpCopyText_(orTellText_(m)); showMsg(t('Copied — paste it to them')); }; });
  document.querySelectorAll('[data-ortellshare]').forEach(function(b){ b.onclick=function(){ var m=M[b.getAttribute('data-ortellshare')]; if(!m) return; try { navigator.share({ text:orTellText_(m) }).catch(function(){}); } catch(e){} }; });
}
/* A ministry's own page: the teams coming to help in the next four weeks — published visits only (the boot's `outreach`, orGlance_:
   what is booked with the ministries this person is in, leads or directs). Shown on top of every ministry's page but Outreach Teams. */
function orComingHtml_(sel){
  var O=S.outreach; if(!O || !O.visits || !sel || sel.min==='Outreach Teams') return '';
  var key=sel.dept+'|'+sel.min, today=todayStr(), end=orAddDays_(today, 28);
  var rows=O.visits.filter(function(v){ return v.key===key && !v.base && v.date>=today && v.date<=end; }).sort(function(a,b){ return a.date<b.date?-1:a.date>b.date?1:a.from<b.from?-1:1; });
  if(!rows.length) return '';
  var show=rows.slice(0,6);
  return '<div class="card orComing" id="orComing"><b>🙌 '+esc(t('Teams coming to help'))+'</b><span class="hint"> · '+esc(t('the next four weeks'))+'</span>'+
    show.map(function(v){ return '<div class="orTellRow"><b>'+esc(orDay_(v.date))+'</b><span>'+esc(v.allDay ? t('All day') : orTimes_(v.from, v.to))+'</span><span>'+esc(v.team||'')+(v.size ? ' · '+esc(gpT('{n} people',{n:v.people||v.size})) : '')+'</span></div>'; }).join('')+
    (rows.length>show.length ? '<p class="hint" style="margin:6px 0 0">'+esc(gpT('{n} more on the Calendar',{n:rows.length-show.length}))+'</p>' : '')+
    '<p class="hint" style="margin:6px 0 0">'+esc(t('Planned by Outreach Teams. Something doesn’t work? Talk to them.'))+'</p></div>';
}

/* ---------- 🗺️ The teams' scavenger hunt (Dec 2026, Andrew; the team's side is at the end of teams/43-teamapp.js) ----------
   Outreach Teams' tool: each team here, coming or just gone, with how much of the hunt it has found (a tap: what, who found it, the
   photos); and the list itself — the base's sheet until changed here: each thing a place to find or something to try in Khmer, its
   Khmer and a tip (the words to say). One list for the campus; a team's ticks stay with the item even when the list changes. */
function hbLoad_(){
  S.hb=S.hb||{}; if(S.hb.busy) return; S.hb.busy=true; S.hb.err='';
  run('huntBoard',[S.auth.user, S.auth.pin, orCampus_()], function(d){ S.hb.busy=false; if(d && d.ok) S.hb.data=d; else S.hb.err=(d && d.err) || 'x'; if(document.getElementById('hbPage')) render(); },
    function(){ S.hb.busy=false; S.hb.err='x'; if(document.getElementById('hbPage')) render(); });
}
function hbHtml_(){
  S.hb=S.hb||{}; var D=S.hb.data;
  var h='<div class="orPage" id="hbPage">';
  if(!D || D.campus!==orCampus_()){ if(!S.hb.busy && !S.hb.err) setTimeout(hbLoad_, 0);
    return h+'<div class="card"><p class="sub" style="margin:0 0 8px">'+esc(S.hb.err ? t('Could not load') : t('Loading…'))+'</p>'+(S.hb.err ? '<button class="btn ghost" id="hbRetry">'+esc(t('Try again'))+'</button>' : '')+'</div></div>'; }
  if(S.hb.edit) return h+hbEditHtml_()+'</div>';
  var N=D.list.length;
  h+='<p class="sub" style="margin:0 0 10px">'+esc(t('The scavenger hunt in each team’s app: places in town to find and things to try in Khmer. Here is how far each team has got.'))+'</p>';
  if(!D.teams.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('No teams here or coming yet.'))+'</p></div>';
  h+='<div id="hbTeams">'+D.teams.map(function(tm){ var n=Object.keys(tm.done||{}).length, open=S.hb.open===tm.id, pct=N ? Math.round(n/N*100) : 0;
    var r='<div class="card hbTeam'+(open?' open':'')+'" data-hbteam="'+esc(tm.id)+'"><button type="button" class="hbTeamHead" data-hbopen="'+esc(tm.id)+'" aria-expanded="'+open+'">'+
      '<span><b>'+esc(tm.name||t('Team'))+'</b><small>'+esc(orRange_(tm.from, tm.to))+'</small>'+hbGameLine_(tm.game)+'</span><span class="hbBar"><i style="width:'+pct+'%"></i></span><span class="hbN">'+(n===N && N ? '🏆 ' : '')+n+'/'+N+'</span></button>';
    if(open) r+='<div class="hbItems">'+D.list.map(function(x){ var d=(tm.done||{})[x.id];
      return '<div class="hbItem'+(d?' done':'')+'" data-hbitem="'+esc(x.id)+'"><span class="hbMark" aria-hidden="true">'+(d?'✓':'○')+'</span><span class="hbName">'+esc(x.en)+(d ? '<small>'+esc(gpT('Found by {name}',{name:d.byName||'?'}))+(d.at ? ' · '+esc(orDay_(String(d.at).slice(0,10))) : '')+'</small>' : '')+'</span>'+
        (d && d.photo ? '<button type="button" class="huntThumb" data-hbphoto="'+esc(tm.id+'|'+x.id)+'" aria-label="'+esc(t('See the photo'))+'">🖼️</button>' : '')+'</div>'; }).join('')+'</div>';
    return r+'</div>'; }).join('')+'</div>';
  h+='<h3 style="margin-top:18px">📝 '+esc(t('The list'))+' <small>· '+N+(D.isDefault ? ' · '+esc(t('the base’s sheet')) : '')+'</small></h3>'+
    '<div class="card">'+D.list.map(function(x){ return '<div class="hbListRow"><span>'+(x.kind==='do' ? '🇰🇭' : '📍')+'</span><span><b>'+esc(x.en)+'</b>'+(x.km ? ' <small>'+esc(x.km)+'</small>' : '')+(x.tip ? '<small class="huntTip">💬 '+esc(x.tip)+'</small>' : '')+'</span></div>'; }).join('')+
    (D.canEdit ? '<button type="button" class="btn ghost small" id="hbEdit" style="margin-top:8px">✏️ '+esc(t('Change the list'))+'</button>' : '')+'</div>';
  if(S.hb.view) h+='<div class="huntShowScrim" id="hbShowScrim"></div><div class="huntShow" id="hbShow" role="dialog" aria-modal="true">'+
    (S.hb.view.data ? '<img src="data:image/jpeg;base64,'+S.hb.view.data+'" alt="">' : '<p class="sub">'+esc(S.hb.view.err ? t('Could not load') : t('Loading…'))+'</p>')+
    '<div class="huntShowBar"><b>'+esc(S.hb.view.name||'')+'</b><button type="button" class="btn small" id="hbShowX">'+esc(t('Close'))+'</button></div></div>';
  return h+'</div>';
}
/* a team's race (the groups' leaderboard), when its leader has run one */
function hbGameLine_(g){
  if(!g || !g.groups || !g.groups.length) return '';
  var top=g.groups[0], win=g.winner ? g.groups.filter(function(x){ return x.id===g.winner; })[0] : null;
  var txt=g.status==='live' ? '🏁 '+t('Race on')+' · '+gpT('{name} leads with {n}',{name:top.emoji+' '+t(top.name), n:top.pts})
    : g.status==='done' ? (win ? '🏆 '+gpT('{name} won',{name:win.emoji+' '+t(win.name)}) : '🏁 '+t('Race over')) : '🏁 '+gpT('{n} groups ready',{n:g.groups.length});
  return '<small class="hbGame" data-hbgame="'+esc(g.status)+'">'+esc(txt)+'</small>';
}
function hbEditHtml_(){
  var E=S.hb.edit;
  var h='<div class="card orForm" id="hbEditForm"><h4 style="margin:0 0 6px">✏️ '+esc(t('Change the scavenger hunt'))+'</h4><p class="hint" style="margin:0 0 8px">'+esc(t('Each thing: what to find or do, its Khmer, and a tip (the words to say). Every team’s app follows at once.'))+'</p>';
  E.forEach(function(x, i){
    h+='<div class="orEdCard orEdRel hbEd" data-hbed="'+i+'"><button type="button" class="orEdX" data-hbx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button>'+
      '<div class="chips"><button type="button" class="chip'+(x.kind!=='do'?' on':'')+'" data-hbkind="'+i+'|place">📍 '+esc(t('A place to find'))+'</button><button type="button" class="chip'+(x.kind==='do'?' on':'')+'" data-hbkind="'+i+'|do">🇰🇭 '+esc(t('Try it in Khmer'))+'</button></div>'+
      '<input data-hbf="'+i+'|en" maxlength="80" value="'+esc(x.en||'')+'" placeholder="'+esc(t('e.g. A fruit vendor'))+'" aria-label="'+esc(t('What'))+'">'+
      '<input data-hbf="'+i+'|km" maxlength="120" value="'+esc(x.km||'')+'" placeholder="'+esc(t('In Khmer (optional)'))+'" aria-label="'+esc(t('In Khmer (optional)'))+'">'+
      '<input data-hbf="'+i+'|tip" maxlength="160" value="'+esc(x.tip||'')+'" placeholder="'+esc(t('A tip, e.g. the words to say (optional)'))+'" aria-label="'+esc(t('A tip (optional)'))+'"></div>';
  });
  h+='<button type="button" class="btn ghost small orAddBtn" id="hbAdd">＋ '+esc(t('Add one'))+'</button>';
  h+='<div class="orBtns"><button class="btn" id="hbSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="hbCancel">'+esc(t('Cancel'))+'</button></div>';
  if(!S.hb.data.isDefault) h+='<div class="orBtns"><button type="button" class="linkbtn teamDelete" id="hbReset">'+esc(t('Back to the base’s sheet'))+'</button></div>';
  return h+'</div>';
}
function bindHuntStaff_(){
  if(!document.getElementById('hbPage')) return;
  var rt=document.getElementById('hbRetry'); if(rt) rt.onclick=function(){ S.hb.err=''; hbLoad_(); render(); };
  document.querySelectorAll('[data-hbopen]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-hbopen'); S.hb.open=S.hb.open===id ? '' : id; render(); }; });
  document.querySelectorAll('[data-hbphoto]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-hbphoto').split('|'), x=(S.hb.data.list||[]).filter(function(y){ return y.id===p[1]; })[0];
    S.hb.view={ name:x ? x.en : '', data:'' }; render(); var v=S.hb.view;
    run('huntPhotoFor',[S.auth.user, S.auth.pin, orCampus_(), p[0], p[1]], function(d){ if(S.hb.view!==v) return; if(d && d.ok && d.data) v.data=d.data; else v.err=true; render(); }, function(){ v.err=true; render(); }); }; });
  var close=function(){ S.hb.view=null; render(); };
  var sx=document.getElementById('hbShowX'); if(sx) sx.onclick=close; var ss=document.getElementById('hbShowScrim'); if(ss) ss.onclick=close;
  var ed=document.getElementById('hbEdit'); if(ed) ed.onclick=function(){ gpTap(); S.hb.edit=JSON.parse(JSON.stringify(S.hb.data.list)); render(); };
  var E=S.hb.edit; if(!E) return;
  document.querySelectorAll('[data-hbf]').forEach(function(inp){ inp.oninput=function(){ var p=inp.getAttribute('data-hbf').split('|'); if(E[+p[0]]) E[+p[0]][p[1]]=inp.value; }; });
  document.querySelectorAll('[data-hbkind]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-hbkind').split('|'); if(E[+p[0]]){ E[+p[0]].kind=p[1]; render(); } }; });
  document.querySelectorAll('[data-hbx]').forEach(function(b){ b.onclick=function(){ E.splice(+b.getAttribute('data-hbx'), 1); render(); }; });
  var ad=document.getElementById('hbAdd'); if(ad) ad.onclick=function(){ E.push({ id:'', kind:'place', en:'', km:'', tip:'' }); render();
    setTimeout(function(){ var el=document.querySelector('[data-hbf="'+(E.length-1)+'|en"]'); if(el){ el.focus(); if(el.scrollIntoView) el.scrollIntoView({ block:'center' }); } }, 30); };
  var cn=document.getElementById('hbCancel'); if(cn) cn.onclick=function(){ S.hb.edit=null; render(); };
  var save=function(list, msg){ if(S.busy) return; S.busy=true;
    run('huntSaveList',[S.auth.user, S.auth.pin, orCampus_(), list], function(d){ S.busy=false; if(d && d.ok){ S.hb.data=d; S.hb.edit=null; showMsg(msg); render(); } else showMsg(d && d.err==='empty_list' ? t('Keep at least one thing on the list.') : t('Could not save — try again.')); },
      function(){ S.busy=false; showMsg(t('Could not save — try again.')); }); };
  var sv=document.getElementById('hbSave'); if(sv) sv.onclick=function(){ var list=E.filter(function(x){ return String(x.en||'').trim(); });
    if(!list.length){ showMsg(t('Keep at least one thing on the list.')); return; } save(list, t('Saved')); };
  var rs=document.getElementById('hbReset'); if(rs) rs.onclick=function(){ if(!gpAsk_(t('Go back to the base’s own sheet? The changes here go.'))) return; save(null, t('Back to the base’s sheet')); };
}
