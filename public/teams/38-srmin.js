/* ==================== SR Ministries: each school, quarter by quarter (Dec 2026, Andrew) ====================
   "Simplify the user experience for the ministry leaders … start fresh … a tab for dashboard that shows the metrics …
   how many students are in their schools with breakdowns of age and male or female, how many schools they are running
   with the name of the school, broken down by quarter and at the end of the year getting an average … salvations and
   healing … input the metrics from the past year … staff and volunteers … don't do the scorecard or rocks."
   Sry Noi, LTN and Ponlork School on My Ministry have three tabs, nothing else (mmTabsFor_ → SRQ_TABS):
   - 📊 Dashboard (srqdash): a year at a time (chips), the four quarters side by side, the year (average students a quarter,
     schools running, salvations and healings, average staff and volunteers), each school quarter by quarter with its
     average, and students by age group, boys and girls — for the year (average) or one quarter.
   - ✏️ Enter a quarter (srqin): pick the year and quarter; each school (ticked when it ran that quarter) with a box for
     boys and girls in each age group, the totals adding up as you type; staff, volunteers, salvations, healings, a note.
     "Copy last quarter's students" fills the boxes from the quarter before. Past years can be entered too.
   - 🏫 Schools & ages (srqset): the ministry's schools (name, place, no longer running) and its own age groups — add,
     rename, move, take off (one with numbers in it can't go).
   Server: srqGet / srqSave (api.js "SR Ministries"); one srqGet when the page opens (S.srq). Their old weekly numbers are
   left where they were and no longer shown here. */
var SRQ_TABS=['srqdash','srqin','srqweek','srqset'];
function isSrqMinistry_(dept, min){ return dept==='Community Service' && ['Sry Noi','LTN','Ponlork School'].indexOf(min)>-1; }
function srqTabs_(){ return [['srqdash',t('Dashboard')],['srqin',t('Enter a quarter')],['srqweek',t('Weekly schedule')],['srqset',t('Schools & ages')]]; }
function srqSel_(){ return { dept:S.mmBrowseDept, min:S.mmBrowseMinistry }; }
function srqKey_(sel){ return (S.me && S.me.campus)+'|'+sel.dept+'|'+sel.min; }
function srqState_(){ S.srq=S.srq||{}; var k=srqKey_(srqSel_()); S.srq[k]=S.srq[k]||{ draft:{} }; return S.srq[k]; }
function srqLoad_(){
  var st=srqState_(), sel=srqSel_();
  if(st.loading || st.book || st.err) return;   // a failed load waits for Try again — never asked again on every redraw
  st.loading=true; st.err='';
  run('srqGet',[S.auth.user,S.auth.pin,sel.dept,sel.min],function(d){ st.loading=false; if(d && d.ok && d.book) srqTake_(st, d); else st.err=(d && d.err)||'load'; if(S.view==='ministry') render(); },
    function(){ st.loading=false; st.err='load'; if(S.view==='ministry') render(); });
}
function srqTake_(st, d){
  st.book=d.book; st.can=d.can||{}; st.now=d.now; st.from=d.from||2024;
  if(!st.y){ st.y=d.now.y; st.q=d.now.q; st.dy=d.now.y; }
}
function srqQk_(y, q){ return y+'-Q'+q; }
/* one quarter's figures: students (boys, girls, by school, by age), schools running, and the team and fruit */
function srqSum_(book, rec){
  var o={ n:0, b:0, g:0, schools:0, by:{}, team:{}, age:{}, cls:{}, staff:0, vols:0, salv:0, heal:0, has:!!rec };
  if(!rec) return o;
  book.ages.forEach(function(a){ o.age[a.id]=[0,0]; });
  Object.keys(rec.schools||{}).forEach(function(sid){
    var A=(rec.schools[sid]||{}).a||{}, n=0; o.schools++;
    Object.keys(A).forEach(function(aid){ var v=A[aid]||[0,0]; n+=(v[0]||0)+(v[1]||0); o.b+=v[0]||0; o.g+=v[1]||0; if(o.age[aid]){ o.age[aid][0]+=v[0]||0; o.age[aid][1]+=v[1]||0; } });
    o.by[sid]=n; o.n+=n; if((rec.schools[sid]||{}).c) o.cls[sid]=rec.schools[sid].c;
    var R=rec.schools[sid]||{}; o.team[sid]=[R.staff||0, R.vols||0]; o.staff+=R.staff||0; o.vols+=R.vols||0;
  });
  o.staff+=rec.staff||0; o.vols+=rec.vols||0; o.salv=rec.salv||0; o.heal=rec.heal||0; o.note=rec.note||'';
  return o;
}
function srqAvg_(l){ return l.length ? Math.round(l.reduce(function(a,b){ return a+b; },0)/l.length) : 0; }
function srqPaneHtml_(cur){
  var st=srqState_();
  srqLoad_();
  if(!st.book){
    if(st.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load the schools.'))+'</p><button class="btn ghost" id="srqRetry">'+esc(t('Try again'))+'</button></div>';
    return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  if(st.imp && st.can.write) return srqImpHtml_(st);
  if(!st.book.schools.length && cur!=='srqset') return '<div class="card srqStart" id="srqStart"><h3 style="margin:0 0 6px">🏫 '+esc(t('First, your schools'))+'</h3>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(t('Add each school you run, then enter each quarter’s numbers: students by age group, boys and girls, your team, salvations and healings.'))+'</p>'+
    (st.can.write ? '<div class="srqSave"><button class="btn" data-mmtab="srqset">'+esc(t('Add our schools'))+'</button><button class="btn ghost" data-srqimp="1">📥 '+esc(t('Bring in from a spreadsheet'))+'</button></div>' : '')+'</div>';
  if(cur==='srqin') return srqInHtml_(st);
  if(cur==='srqset') return srqSetHtml_(st);
  if(cur==='srqweek') return srqWeekHtml_(st);
  return srqDashHtml_(st);
}
/* ---------- 🗓️ Weekly schedule (Dec 2026, Andrew: "for each of the school locations what days and times they run, along with like the
   Friday Christian values or like church service … a schedule for us to see … linked into our outreach ministry for the teams") ----------
   Each school's weekly times (school.times = [{id, days 0 Sun … 6 Sat, from, to, what}], kept by srqSave 'school'), drawn as the week
   Monday to Sunday; Outreach Teams' directory takes them as this ministry's schools (orMinsLinked_ in api.js), so a team's visit is
   planned round them. The teams coming in the next four weeks (orComingHtml_) are under the week. */
var SRQ_DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], SRQ_DOW_SHORT=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var SRQ_WHAT=['Classes','Friday Christian values','Church service','Kids club','Bible study','Sports','Feeding program'];
function srqTm_(v){ return typeof calTime_==='function' ? calTime_(v) : v; }
function srqWeekHtml_(st){
  var B=st.book, ro=!st.can.write, E=st.tedit, live=B.schools.filter(function(S){ return !S.off; });
  var h='<div class="srqWeek" id="srqWeek"><h3 style="margin:0 0 4px">🗓️ '+esc(t('Our week'))+'</h3>'+
    '<p class="hint" style="margin:0 0 10px">'+esc(t('When each school runs and what happens. Outreach Teams see these times when they plan a team’s visit.'))+'</p>';
  var any=false;
  h+='<div class="srqDays" id="srqDays">'+[1,2,3,4,5,6,0].map(function(d){
    var rows=[]; live.forEach(function(S){ (S.times||[]).forEach(function(x){ if((x.days||[]).indexOf(d)>-1) rows.push({ S:S, x:x }); }); });
    rows.sort(function(a,b){ return a.x.from<b.x.from ? -1 : a.x.from>b.x.from ? 1 : 0; });
    if(rows.length) any=true;
    return '<div class="srqDay'+(rows.length?'':' none')+'" data-srqday="'+d+'"><b class="srqDayN">'+esc(t(SRQ_DOW[d]))+'</b>'+(rows.length ? rows.map(function(r){
      return '<div class="srqSlot" data-srqslot="'+esc(r.S.id+'|'+r.x.id)+'"><span class="srqSlotT">'+esc(srqTm_(r.x.from)+' – '+srqTm_(r.x.to))+'</span><span><b>'+esc(r.S.name)+'</b>'+(r.x.what ? ' · '+esc(r.x.what) : '')+(r.S.place ? '<small>📍 '+esc(r.S.place)+'</small>' : '')+'</span></div>'; }).join('')
      : '<span class="srqNone">'+esc(t('Nothing'))+'</span>')+'</div>'; }).join('')+'</div>';
  if(!any) h+='<p class="hint" id="srqWeekEmpty">'+esc(ro ? t('No times yet.') : t('No times yet — add each school’s days and times below.'))+'</p>';
  if(typeof orComingHtml_==='function') h+=orComingHtml_(srqSel_());
  h+='<h3 style="margin:16px 0 6px">🏫 '+esc(t('Each school’s times'))+'</h3><div class="srqList">'+live.map(function(S){
    if(E && E.id===S.id) return srqTimesFormHtml_(S, E);
    var sum=(S.times||[]).map(function(x){ return x.days.map(function(d){ return t(SRQ_DOW_SHORT[d]); }).join(', ')+' '+srqTm_(x.from)+'–'+srqTm_(x.to)+(x.what?' ('+x.what+')':''); }).join(' · ');
    return '<div class="srqItem" data-srqtrow="'+esc(S.id)+'"><div><b>'+esc(S.name)+'</b><small>'+esc(sum || t('No times yet'))+'</small></div>'+(ro ? '' : '<button class="linkbtn" data-srqtedit="'+esc(S.id)+'">'+esc((S.times||[]).length ? t('Edit') : t('Add times'))+'</button>')+'</div>'; }).join('')+'</div>';
  return h+'</div>';
}
function srqTimesFormHtml_(S, E){
  var h='<div class="srqForm" id="srqTForm"><b>'+esc(S.name)+'</b><datalist id="srqWhatList">'+SRQ_WHAT.map(function(w){ return '<option value="'+esc(t(w))+'">'; }).join('')+'</datalist>';
  E.times.forEach(function(x, i){
    h+='<div class="srqTime" data-srqtime="'+i+'"><div class="chips srqTDays">'+[1,2,3,4,5,6,0].map(function(d){ var on=x.days.indexOf(d)>-1;
      return '<button type="button" class="chip'+(on?' on':'')+'" data-srqtd="'+i+'|'+d+'" aria-pressed="'+on+'">'+esc(t(SRQ_DOW_SHORT[d]))+'</button>'; }).join('')+'</div>'+
      '<div class="srqTRow"><label>'+esc(t('From'))+' <input type="time" data-srqtt="'+i+'|from" value="'+esc(x.from||'')+'"></label><label>'+esc(t('To'))+' <input type="time" data-srqtt="'+i+'|to" value="'+esc(x.to||'')+'"></label>'+
      '<button type="button" class="iconbtn" data-srqtx="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'+
      '<input type="text" list="srqWhatList" maxlength="60" data-srqtw="'+i+'" value="'+esc(x.what||'')+'" placeholder="'+esc(t('What it is — e.g. Classes, Friday Christian values, Church service'))+'"></div>';
  });
  if(E.times.length<14) h+='<button type="button" class="linkbtn" id="srqTAdd">＋ '+esc(t('Add a time'))+'</button>';
  return h+'<div class="srqSave"><button class="btn" id="srqTSave">'+esc(t('Save the times'))+'</button><button class="linkbtn" id="srqTCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
function bindSrqWeek_(st){
  if(!document.getElementById('srqWeek')) return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  var keep=function(){ if(!st.tedit) return;
    document.querySelectorAll('[data-srqtt]').forEach(function(i){ var p=i.getAttribute('data-srqtt').split('|'); st.tedit.times[+p[0]][p[1]]=i.value; });
    document.querySelectorAll('[data-srqtw]').forEach(function(i){ st.tedit.times[+i.getAttribute('data-srqtw')].what=i.value; }); };
  document.querySelectorAll('[data-srqtedit]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-srqtedit'), S0=st.book.schools.filter(function(x){ return x.id===id; })[0]; if(!S0) return;
    st.tedit={ id:id, times:(S0.times||[]).length ? JSON.parse(JSON.stringify(S0.times)) : [{ days:[], from:'08:00', to:'11:00', what:'' }] }; render(); }; });
  on('srqTCancel', function(){ st.tedit=null; render(); });
  on('srqTAdd', function(){ keep(); st.tedit.times.push({ days:[], from:'08:00', to:'11:00', what:'' }); render(); });
  document.querySelectorAll('[data-srqtd]').forEach(function(b){ b.onclick=function(){ keep(); var p=b.getAttribute('data-srqtd').split('|'), x=st.tedit.times[+p[0]], d=+p[1], i=x.days.indexOf(d); if(i>-1) x.days.splice(i,1); else x.days.push(d); render(); }; });
  document.querySelectorAll('[data-srqtx]').forEach(function(b){ b.onclick=function(){ keep(); st.tedit.times.splice(+b.getAttribute('data-srqtx'),1); render(); }; });
  on('srqTSave', function(){ keep();
    var times=st.tedit.times.filter(function(x){ return x.days.length; });
    if(times.some(function(x){ return !x.from || !x.to || x.to<=x.from; })){ showMsg(t('Each time needs an end after its start.')); return; }
    var S0=st.book.schools.filter(function(x){ return x.id===st.tedit.id; })[0]; if(!S0) return;
    srqSave_('school', { id:S0.id, name:S0.name, place:S0.place||'', lead:S0.lead||'', classes:S0.classes||'', off:!!S0.off, times:times }, function(){ st.tedit=null; showMsg(t('Times saved')); });
  });
}
function srqYearsHtml_(st, attr, cur){
  var ys=[]; for(var y=st.from; y<=st.now.y+(st.now.q===4?1:0); y++) ys.push(y);
  var used=Object.keys(st.book.q).map(function(k){ return Number(k.slice(0,4)); });
  ys=ys.filter(function(y){ return y>=st.now.y-1 || used.indexOf(y)>-1; });
  return '<div class="srqChips">'+ys.map(function(y){ return '<button class="srqChip'+(y===cur?' on':'')+'" '+attr+'="'+y+'">'+y+'</button>'; }).join('')+'</div>';
}
/* ---------- the dashboard ---------- */
function srqDashHtml_(st){
  var B=st.book, y=st.dy, sums=[1,2,3,4].map(function(q){ return srqSum_(B, B.q[srqQk_(y,q)]); }), have=sums.filter(function(s){ return s.has; });
  var h='<div class="srqDash" id="srqDash">'+srqYearsHtml_(st, 'data-srqdy', y);
  if(st.can.write) h+='<div class="srqTools"><button class="btn ghost small" data-srqimp="1">📥 '+esc(t('Bring in from a spreadsheet'))+'</button>'+(Object.keys(B.q).some(function(k){ return k.indexOf(y+'-')===0; }) ? '<button class="btn ghost small" id="srqCsv">⬇ '+esc(gpT('Download {year} as a spreadsheet',{year:y}))+'</button>' : '')+'</div>';
  if(!have.length) h+='<div class="card"><p class="sub" style="margin:0 0 10px">'+esc(gpT('Nothing entered for {year} yet.',{year:y}))+'</p>'+(st.can.write ? '<button class="btn" data-srqgoy="'+y+'">'+esc(t('Enter a quarter'))+'</button>' : '')+'</div></div>';
  if(!have.length) return h;
  /* the year */
  var avgN=srqAvg_(have.map(function(s){ return s.n; })), avgB=srqAvg_(have.map(function(s){ return s.b; })), avgG=srqAvg_(have.map(function(s){ return s.g; }));
  var running={}; have.forEach(function(s){ Object.keys(s.by).forEach(function(k){ running[k]=1; }); });
  var salv=have.reduce(function(a,s){ return a+s.salv; },0), heal=have.reduce(function(a,s){ return a+s.heal; },0);
  h+='<section class="srqYear" id="srqYear"><h3>'+esc(gpT('{year} at a glance',{year:y}))+'</h3><p class="hint" style="margin:-4px 0 10px">'+esc(have.length===1 ? t('From the one quarter entered so far') : gpT('Averages over the {n} quarters entered',{n:have.length}))+'</p><div class="srqTiles">'+
    srqTile_('🎒', avgN, t('Students on average'), gpT('{b} boys · {g} girls',{b:avgB, g:avgG}))+
    srqTile_('🏫', Object.keys(running).length, t('Schools running'), '')+
    srqTile_('✝️', salv, t('Salvations'), t('this year'))+
    srqTile_('🙌', heal, t('Healings'), t('this year'))+
    srqTile_('🧑‍🏫', srqAvg_(have.map(function(s){ return s.staff; })), t('Staff on average'), '')+
    srqTile_('🤝', srqAvg_(have.map(function(s){ return s.vols; })), t('Volunteers on average'), '')+'</div></section>';
  /* the quarters side by side */
  var maxN=Math.max.apply(null, sums.map(function(s){ return s.n; }).concat([1]));
  h+='<section class="srqQs" id="srqQs"><h3>'+esc(t('Quarter by quarter'))+'</h3><div class="srqQRow">'+sums.map(function(s,i){
    return '<div class="srqQ'+(s.has?'':' empty')+'" data-srqq="'+(i+1)+'"><b>'+esc(gpT('Q{n}',{n:i+1}))+'</b>'+(s.has ?
      '<div class="srqQBar"><i style="height:'+Math.max(6, Math.round(s.n/maxN*100))+'%"></i></div><span class="srqQN">'+s.n+'</span><small>'+esc(t('students'))+'</small>'+
      '<small>'+esc(gpT('{n} schools',{n:s.schools}))+'</small><small>✝️ '+s.salv+' · 🙌 '+s.heal+'</small>' : '<small class="srqQNone">'+esc(t('Not entered'))+'</small>')+'</div>'; }).join('')+'</div></section>';
  /* each school */
  h+='<section class="srqSch" id="srqSchools"><h3>'+esc(t('Each school'))+'</h3><div class="srqTblWrap"><table class="srqTbl"><thead><tr><th>'+esc(t('School'))+'</th>'+
    [1,2,3,4].map(function(q){ return '<th>'+esc(gpT('Q{n}',{n:q}))+'</th>'; }).join('')+'<th>'+esc(t('Average'))+'</th></tr></thead><tbody>'+
    B.schools.filter(function(S){ return running[S.id] || !S.off; }).map(function(S){
      var vals=sums.map(function(s){ return s.has && s.by[S.id]!==undefined ? s.by[S.id] : null; }), got=vals.filter(function(v){ return v!==null; });
      var tm=sums.filter(function(s){ return s.has && s.team[S.id]; }).pop(), tmL=tm && (tm.team[S.id][0] || tm.team[S.id][1]) ? '🧑‍🏫 '+tm.team[S.id][0]+' · 🤝 '+tm.team[S.id][1] : '';
      return '<tr data-srqschool="'+esc(S.id)+'"><th scope="row">'+esc(S.name)+(S.place ? '<small>📍 '+esc(S.place)+'</small>' : '')+(S.lead ? '<small>👑 '+esc(S.lead)+'</small>' : '')+((S.cls||[]).length ? '<small>📚 '+esc(gpT('{n} classes',{n:S.cls.length}))+'</small>' : S.classes ? '<small>📚 '+esc(S.classes)+'</small>' : '')+(tmL ? '<small data-srqteam="'+esc(S.id)+'">'+esc(tmL)+'</small>' : '')+'</th>'+vals.map(function(v){ return '<td>'+(v===null ? '–' : v)+'</td>'; }).join('')+'<td><b>'+(got.length ? srqAvg_(got) : '–')+'</b></td></tr>'; }).join('')+
    '</tbody></table></div></section>';
  /* by age group, boys and girls */
  var pick=st.ageQ||0, A=pick ? sums[pick-1] : null, ageRows=B.ages.map(function(a){
    if(A) return [a, (A.age[a.id]||[0,0])[0], (A.age[a.id]||[0,0])[1]];
    return [a, srqAvg_(have.map(function(s){ return (s.age[a.id]||[0,0])[0]; })), srqAvg_(have.map(function(s){ return (s.age[a.id]||[0,0])[1]; }))]; });
  var maxA=Math.max.apply(null, ageRows.map(function(r){ return r[1]+r[2]; }).concat([1]));
  h+='<section class="srqAges" id="srqAges"><h3>'+esc(t('By age group'))+'</h3><div class="srqChips">'+[[0,t('The year (average)')]].concat([1,2,3,4].filter(function(q){ return sums[q-1].has; }).map(function(q){ return [q, gpT('Q{n}',{n:q})]; })).map(function(x){
      return '<button class="srqChip'+(pick===x[0]?' on':'')+'" data-srqageq="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'+
    '<div class="srqKey"><span class="srqSw boy"></span>'+esc(t('Boys'))+' <span class="srqSw girl"></span>'+esc(t('Girls'))+'</div>'+
    ageRows.map(function(r){ return '<div class="srqAgeRow" data-srqage="'+esc(r[0].id)+'"><span class="srqAgeL">'+esc(t(r[0].label))+'</span><span class="srqAgeBar"><i class="boy" style="width:'+(r[1]/maxA*100)+'%"></i><i class="girl" style="width:'+(r[2]/maxA*100)+'%"></i></span>'+
      '<span class="srqAgeN">'+r[1]+' · '+r[2]+'</span></div>'; }).join('')+'</section>';
  /* by class (Dec 2026): each school counted class by class, for the same quarter (or the year's average) as the age groups */
  var clsSch=B.schools.filter(function(S){ return (S.cls||[]).length && sums.some(function(s){ return s.has && s.cls[S.id]; }); });
  if(clsSch.length){
    h+='<section class="srqClsDash" id="srqClsDash"><h3>📚 '+esc(t('By class'))+'</h3><p class="hint" style="margin:-4px 0 8px">'+esc(pick ? gpT('Q{n}',{n:pick}) : t('The year (average)'))+' · '+esc(t('boys · girls'))+'</p>'+
      clsSch.map(function(S){
        var qs=pick ? [sums[pick-1]].filter(function(s){ return s.has && s.cls[S.id]; }) : sums.filter(function(s){ return s.has && s.cls[S.id]; });
        return '<div class="srqClsSch" data-srqclssch="'+esc(S.id)+'"><b>'+esc(S.name)+'</b>'+S.cls.map(function(c){
          var bs=qs.map(function(s){ return ((s.cls[S.id]||{})[c.id]||[0,0])[0]; }), gs=qs.map(function(s){ return ((s.cls[S.id]||{})[c.id]||[0,0])[1]; });
          var b=srqAvg_(bs), g=srqAvg_(gs);
          return '<div class="srqClsLine" data-srqclsline="'+esc(c.id)+'"><span>'+esc(c.name)+(c.teacher ? '<small>'+esc(c.teacher)+'</small>' : '')+'</span><span class="srqClsN">'+(qs.length ? (b+g)+' <small>'+b+' · '+g+'</small>' : '–')+'</span></div>'; }).join('')+'</div>'; }).join('')+'</section>';
  }
  var notes=sums.map(function(s,i){ return [i+1, s]; }).filter(function(x){ return x[1].has && x[1].note; });
  if(notes.length) h+='<section class="srqNotes" id="srqNotes"><h3>'+esc(t('What happened'))+'</h3>'+notes.map(function(x){ return '<div class="srqNoteQ" data-srqnote="'+x[0]+'"><b>'+esc(gpT('Q{n}',{n:x[0]}))+'</b><p>'+esc(x[1].note)+'</p></div>'; }).join('')+'</section>';
  return h+'</div>';
}
function srqTile_(ic, n, label, sub){ return '<div class="srqTile"><span aria-hidden="true">'+ic+'</span><b>'+n+'</b><span>'+esc(label)+'</span>'+(sub ? '<small>'+esc(sub)+'</small>' : '')+'</div>'; }
/* ---------- entering a quarter ---------- */
function srqDraft_(st){
  var k=srqQk_(st.y, st.q);
  if(!st.draft[k]){ var r=st.book.q[k];
    st.draft[k]=r ? JSON.parse(JSON.stringify(r)) : { schools:{}, staff:'', vols:'', salv:'', heal:'', note:'', fresh:true };
    if(!r) st.book.schools.forEach(function(S){ if(!S.off) st.draft[k].schools[S.id]={ a:{} }; });
  }
  return st.draft[k];
}
/* one school a screen (Dec 2026, Andrew), then the team and what God did; Save is on every screen. A school with its own classes is
   counted class by class (D.schools[sid].c = {classId: [boys, girls]}), one without by age group as before. */
function srqSteps_(st, D){
  return st.book.schools.filter(function(S){ return !S.off || D.schools[S.id]; }).map(function(S){ return S.id; }).concat(['team']);
}
/* counted by class: the school has classes, unless this quarter was saved by age group and no class has been typed yet */
function srqUsesCls_(S, R){ return !!(S.cls && S.cls.length) && !(R && !R.bycls && R.a && Object.keys(R.a).length && !(R.c && Object.keys(R.c).length)); }
function srqSchoolN_(S, R){
  if(!R) return 0; var n=0, src=srqUsesCls_(S, R) ? (R.c||{}) : (R.a||{});
  Object.keys(src).forEach(function(k){ var v=src[k]||[]; n+=(+v[0]||0)+(+v[1]||0); }); return n;
}
function srqInHtml_(st){
  if(st.imp) return srqImpHtml_(st);
  var B=st.book, k=srqQk_(st.y, st.q), D=srqDraft_(st), saved=B.q[k], ro=!st.can.write;
  var last=st.now.q===4 ? srqQk_(st.now.y+1,1) : srqQk_(st.now.y, st.now.q+1);
  var steps=srqSteps_(st, D), at=Math.max(0, Math.min(st.step||0, steps.length-1)), cur=steps[at];
  var h='<div class="srqIn" id="srqIn">'+srqYearsHtml_(st, 'data-srqy', st.y)+
    '<div class="srqChips">'+[1,2,3,4].map(function(q){ var qk=srqQk_(st.y,q), later=qk>last;
      return '<button class="srqChip'+(q===st.q?' on':'')+(B.q[qk]?' done':'')+'" data-srqqin="'+q+'"'+(later?' disabled':'')+'>'+esc(gpT('Q{n}',{n:q}))+(B.q[qk]?' ✓':'')+'</button>'; }).join('')+'</div>'+
    (ro ? '' : '<div class="srqTools"><button class="btn ghost small" data-srqimp="1">📥 '+esc(t('Bring in from a spreadsheet'))+'</button></div>')+
    '<p class="hint srqWhen">'+esc(srqQName_(st.y, st.q))+(saved ? ' · '+esc(gpT('Saved by {name}',{name:saved.byName||''})) : ' · '+esc(t('Not entered yet')))+'</p>';
  if(!ro && D.fresh){ var pk=st.q===1 ? srqQk_(st.y-1,4) : srqQk_(st.y, st.q-1); if(B.q[pk]) h+='<button class="btn ghost srqCopy" id="srqCopy" data-srqfrom="'+pk+'">📋 '+esc(t('Copy last quarter’s students'))+'</button>'; }
  /* the steps: each school, then the team */
  h+='<div class="srqSteps" id="srqSteps">'+steps.map(function(id, i){
    var S=id==='team' ? null : B.schools.filter(function(x){ return x.id===id; })[0], R=S && D.schools[id], n=S ? srqSchoolN_(S, R) : 0;
    return '<button class="srqStep'+(i===at?' on':'')+(S && R && n ? ' done' : '')+(S && !R ? ' off' : '')+'" aria-current="'+(i===at ? 'step' : 'false')+'" data-srqstep="'+i+'"'+(S ? ' data-srqsid="'+esc(S.id)+'"' : '')+'>'+
      (S ? '🏫 '+esc(S.name) : '🙌 '+esc(t('Team & fruit')))+'<small>'+esc(S ? (!R ? ' · '+t('not running') : n ? ' · '+n : '') : '')+'</small></button>'; }).join('')+'</div>';
  if(cur!=='team'){
    var S=B.schools.filter(function(x){ return x.id===cur; })[0], R=D.schools[S.id], on=!!R, A=(R||{}).a||{}, C=(R||{}).c||{}, byC=srqUsesCls_(S, R);
    var num=function(attr, v, label){ return '<input type="number" inputmode="numeric" min="0" max="5000" class="srqNum" '+attr+' value="'+(v===''||v==null||v===0&&D.fresh?'':esc(String(v)))+'" aria-label="'+esc(label)+'"'+(ro?' disabled':'')+'>'; };
    h+='<section class="srqSchIn'+(on?'':' off')+'" data-srqsin="'+esc(S.id)+'"><p class="srqStepN">'+esc(gpT('School {n} of {m}',{n:at+1, m:steps.length-1}))+'</p>'+
      '<label class="srqRun"><input type="checkbox" data-srqrun="'+esc(S.id)+'"'+(on?' checked':'')+(ro?' disabled':'')+'><b>'+esc(S.name)+'</b>'+(S.place ? '<small>'+esc(S.place)+'</small>' : '')+
      '<span class="srqSchTot" data-srqstot="'+esc(S.id)+'"></span></label>';
    if(on){
      h+='<div class="srqSchTeam">'+[['staff','🧑‍🏫',t('Teachers & staff')],['vols','🤝',t('Volunteers')]].map(function(x){ var v=R[x[0]];
        return '<label class="srqField"><span>'+x[1]+' '+esc(x[2])+'</span><input type="number" inputmode="numeric" min="0" max="5000" class="srqNum" data-srqst="'+esc(S.id)+'|'+x[0]+'" value="'+(v ? esc(String(v)) : '')+'"'+(ro?' disabled':'')+'></label>'; }).join('')+'</div>';
      if(byC){
        h+='<div class="srqGrid srqClsGrid" role="table"><div class="srqGH" role="row"><span role="columnheader">'+esc(t('Class'))+'</span><span role="columnheader">'+esc(t('Boys'))+'</span><span role="columnheader">'+esc(t('Girls'))+'</span></div>'+
          S.cls.map(function(c){ var v=C[c.id]||['',''], ag=B.ages.filter(function(a){ return a.id===c.age; })[0];
            return '<div class="srqGR" role="row" data-srqcrow="'+esc(c.id)+'"><span role="rowheader">'+esc(c.name)+'<small>'+esc([c.teacher, ag ? t(ag.label) : ''].filter(Boolean).join(' · '))+'</small></span>'+
              [0,1].map(function(i){ return num('data-srqc="'+esc(S.id+'|'+c.id+'|'+i)+'"', v[i], S.name+' · '+c.name+' · '+(i?t('Girls'):t('Boys'))); }).join('')+'</div>'; }).join('')+'</div>';
      } else {
        if(S.cls && S.cls.length && !ro) h+='<p class="hint srqOldAge" id="srqOldAge">'+esc(t('This quarter was entered by age group.'))+' <button type="button" class="linkbtn" data-srqbycls="'+esc(S.id)+'">'+esc(t('Count it by class instead'))+'</button></p>';
        h+='<div class="srqGrid" role="table"><div class="srqGH" role="row"><span role="columnheader">'+esc(t('Age group'))+'</span><span role="columnheader">'+esc(t('Boys'))+'</span><span role="columnheader">'+esc(t('Girls'))+'</span></div>'+
          B.ages.map(function(a){ var v=A[a.id]||['',''];
            return '<div class="srqGR" role="row"><span role="rowheader">'+esc(t(a.label))+'</span>'+[0,1].map(function(i){ return num('data-srqn="'+esc(S.id)+'|'+esc(a.id)+'|'+i+'"', v[i], S.name+' · '+a.label+' · '+(i?t('Girls'):t('Boys'))); }).join('')+'</div>'; }).join('')+'</div>';
        if(!ro && !(S.cls && S.cls.length)) h+='<p class="hint srqClsHint">💡 '+esc(t('Count this school class by class: add its classes on Schools & ages.'))+' <button type="button" class="linkbtn" data-srqclsgo="'+esc(S.id)+'">'+esc(t('Add its classes'))+'</button></p>';
      }
    } else h+='<p class="hint">'+esc(t('Not running this quarter — tick it if it ran.'))+'</p>';
    h+='</section>';
  } else {
    h+='<section class="srqTeam"><h3>'+esc(t('Our team and what God did'))+'</h3><p class="hint" style="margin:-4px 0 8px">'+esc(t('Count each teacher or volunteer once — at their school above, or here if they serve across the whole ministry.'))+'</p><div class="srqTeamGrid">'+
      [['staff','🧑‍🏫',t('Staff (whole ministry)')],['vols','🤝',t('Volunteers (whole ministry)')],['salv','✝️',t('Salvations')],['heal','🙌',t('Healings')]].map(function(x){
        return '<label class="srqField"><span>'+x[1]+' '+esc(x[2])+'</span><input type="number" inputmode="numeric" min="0" max="5000" class="srqNum" data-srqf="'+x[0]+'" value="'+(D[x[0]]===''||D[x[0]]==null||(D[x[0]]===0&&D.fresh)?'':esc(String(D[x[0]])))+'"'+(ro?' disabled':'')+'></label>'; }).join('')+'</div>'+
      '<label class="f" for="srqNote">'+esc(t('What happened this quarter (optional)'))+'</label><textarea id="srqNote" rows="3" maxlength="800"'+(ro?' disabled':'')+' placeholder="'+esc(t('Events, stories, answers to prayer…'))+'">'+esc(D.note||'')+'</textarea></section>';
  }
  h+='<div class="srqTotal" id="srqTotal"></div>';
  h+='<div class="srqNav"><button class="btn ghost" id="srqPrev"'+(at===0?' disabled':'')+'>‹ '+esc(t('Back'))+'</button>'+
    (at<steps.length-1 ? '<button class="btn" id="srqNext">'+esc(t('Next'))+' ›</button>' : '')+'</div>';
  if(!ro) h+='<div class="srqSave"><button class="btn'+(at<steps.length-1 ? ' ghost' : '')+'" id="srqSave">'+esc(saved ? t('Save changes') : t('Save this quarter'))+'</button>'+(saved ? '<button class="linkbtn" id="srqClear">'+esc(t('Clear this quarter'))+'</button>' : '')+'</div>';
  return h+'</div>';
}
function srqQName_(y, q){ var M=[['January','March'],['April','June'],['July','September'],['October','December']][q-1]; return gpT('Q{q} {year}: {from} – {to}',{q:q, year:y, from:t(M[0]), to:t(M[1])}); }
/* the totals, painted in place as boxes change — never a redraw while typing */
function srqPaint_(){
  var st=srqState_(); if(!st.book || !document.getElementById('srqIn')) return;
  var D=srqDraft_(st), all=0, b=0, g=0, n=0, tm=(+D.staff||0), vo=(+D.vols||0);
  Object.keys(D.schools).forEach(function(sid){ var Sc=st.book.schools.filter(function(x){ return x.id===sid; })[0]||{}, A=srqUsesCls_(Sc, D.schools[sid]) ? (D.schools[sid].c||{}) : (D.schools[sid].a||{}), tot=0;
    Object.keys(A).forEach(function(aid){ var v=A[aid]||[]; tot+=(+v[0]||0)+(+v[1]||0); b+=+v[0]||0; g+=+v[1]||0; });
    tm+=+D.schools[sid].staff||0; vo+=+D.schools[sid].vols||0; all+=tot; n++; var el=document.querySelector('[data-srqstot="'+sid+'"]'); if(el) el.textContent=gpT('{n} students',{n:tot});
    var sm=document.querySelector('[data-srqsid="'+sid+'"] small'); if(sm){ sm.textContent=tot ? ' · '+tot : ''; sm.parentNode.classList.toggle('done', tot>0); } });
  var T=document.getElementById('srqTotal'); if(T) T.textContent=gpT('{n} students in {s} schools · {b} boys · {g} girls',{n:all, s:n, b:b, g:g})+' · '+gpT('{t} teachers & staff · {v} volunteers',{t:tm, v:vo});
}
/* ---------- schools and age groups ---------- */
function srqSetHtml_(st){
  var B=st.book, ro=!st.can.write, E=st.edit||{};
  var h='<div class="srqSet" id="srqSet"><section><h3>🏫 '+esc(t('Our schools'))+'</h3><p class="hint" style="margin-top:-4px">'+esc(t('Each school, and each place you serve like a village children’s ministry.'))+'</p>';
  h+=B.schools.length ? '<div class="srqList">'+B.schools.map(function(S){
    if(E.school===S.id) return srqSchoolFormHtml_(S);
    return '<div class="srqItem'+(S.off?' off':'')+'" data-srqsrow="'+esc(S.id)+'"><div><b>'+esc(S.name)+'</b>'+(S.place ? '<small>📍 '+esc(S.place)+'</small>' : '')+(S.lead ? '<small>👑 '+esc(S.lead)+'</small>' : '')+((S.cls||[]).length ? '<small data-srqclslist="'+esc(S.id)+'">📚 '+esc(S.cls.map(function(c){ return c.name; }).join(' · '))+'</small>' : S.classes ? '<small>📚 '+esc(S.classes)+'</small>' : '')+(S.off ? '<small>'+esc(t('Not running any more'))+'</small>' : '')+'</div>'+
      (ro ? '' : '<button class="linkbtn" data-srqsedit="'+esc(S.id)+'">'+esc(t('Edit'))+'</button>')+'</div>'; }).join('')+'</div>' : '<p class="hint">'+esc(t('No schools yet.'))+'</p>';
  if(!ro) h+=E.school==='new' ? srqSchoolFormHtml_(null) : '<button class="btn ghost" id="srqSAdd">＋ '+esc(t('Add a school'))+'</button>';
  h+='</section><section><h3>👶 '+esc(t('Age groups'))+'</h3><p class="hint" style="margin-top:-4px">'+esc(t('Your own groups, in the order you want them. Students are counted boys and girls in each.'))+'</p>';
  if(E.ages){
    h+='<div class="srqAgeEdit" id="srqAgeEdit">'+E.ages.map(function(a,i){ return '<div class="srqAgeE"><input type="text" maxlength="30" data-srqal="'+i+'" value="'+esc(a.label)+'" aria-label="'+esc(t('Age group'))+'">'+
      '<button class="iconbtn" data-srqamv="'+i+'|-1" aria-label="'+esc(t('Move up'))+'"'+(i===0?' disabled':'')+'>▲</button><button class="iconbtn" data-srqamv="'+i+'|1" aria-label="'+esc(t('Move down'))+'"'+(i===E.ages.length-1?' disabled':'')+'>▼</button>'+
      '<button class="iconbtn" data-srqadel="'+i+'" aria-label="'+esc(t('Take off'))+'">✕</button></div>'; }).join('')+
      (E.ages.length<10 ? '<button class="linkbtn" id="srqAAdd">＋ '+esc(t('Add an age group'))+'</button>' : '')+
      '<div class="srqSave"><button class="btn" id="srqASave">'+esc(t('Save the age groups'))+'</button><button class="linkbtn" id="srqACancel">'+esc(t('Cancel'))+'</button></div></div>';
  } else {
    h+='<div class="srqAgeList">'+B.ages.map(function(a){ return '<span class="srqAgeTag">'+esc(t(a.label))+'</span>'; }).join('')+'</div>'+(ro ? '' : '<button class="btn ghost" id="srqAEdit">'+esc(t('Change the age groups'))+'</button>');
  }
  return h+'</section></div>';
}
function srqEditSchool_(st, id, back){
  var S0=id==='new' ? null : st.book.schools.filter(function(x){ return x.id===id; })[0];
  st.edit={ school:id, back:!!back, f:{ name:S0 ? S0.name : '', place:S0 ? S0.place||'' : '', lead:S0 ? S0.lead||'' : '', off:!!(S0 && S0.off) },
    cls:S0 && S0.cls ? JSON.parse(JSON.stringify(S0.cls)) : [] };
}
function srqSchoolFormHtml_(S){
  var st=srqState_(), E=st.edit, F=E.f||{}, ages=st.book.ages;
  var h='<div class="srqForm" id="srqSForm"><label class="f" for="srqSName">'+esc(t('School name'))+'</label><input id="srqSName" maxlength="60" value="'+esc(F.name||'')+'">'+
    '<label class="f" for="srqSPlace">'+esc(t('Where it is (optional)'))+'</label><input id="srqSPlace" maxlength="60" value="'+esc(F.place||'')+'" placeholder="'+esc(t('A village, an area…'))+'">'+
    '<label class="f" for="srqSLead">'+esc(t('Who leads it (optional)'))+'</label><input id="srqSLead" maxlength="80" value="'+esc(F.lead||'')+'">';
  /* its classes (Dec 2026): each with the age group it counts in and its teacher */
  h+='<div class="srqClsEd" id="srqClsEd"><b>📚 '+esc(t('Classes and levels'))+'</b><p class="hint" style="margin:2px 0 6px">'+esc(t('Each quarter you’ll enter boys and girls in each class. The age group says where its students count on the dashboard.'))+'</p>'+
    (S && S.classes && !E.cls.length ? '<p class="hint" id="srqClsOld">'+esc(gpT('Written before: {text}',{text:S.classes}))+'</p>' : '');
  h+=E.cls.map(function(c, i){
    return '<div class="srqClsRow" data-srqcls="'+i+'"><input type="text" maxlength="40" data-srqcn="'+i+'" value="'+esc(c.name||'')+'" placeholder="'+esc(t('Class, e.g. Level 1'))+'" aria-label="'+esc(t('Class'))+'">'+
      '<select data-srqca="'+i+'" aria-label="'+esc(t('Age group'))+'">'+ages.map(function(a){ return '<option value="'+esc(a.id)+'"'+(a.id===c.age?' selected':'')+'>'+esc(t(a.label))+'</option>'; }).join('')+'</select>'+
      '<input type="text" maxlength="80" data-srqct="'+i+'" value="'+esc(c.teacher||'')+'" placeholder="'+esc(t('Teacher (optional)'))+'" aria-label="'+esc(t('Teacher'))+'">'+
      '<span class="srqClsBtns"><button type="button" class="iconbtn" data-srqcmv="'+i+'|-1" aria-label="'+esc(t('Move up'))+'"'+(i===0?' disabled':'')+'>▲</button><button type="button" class="iconbtn" data-srqcmv="'+i+'|1" aria-label="'+esc(t('Move down'))+'"'+(i===E.cls.length-1?' disabled':'')+'>▼</button>'+
      '<button type="button" class="iconbtn" data-srqcx="'+i+'" aria-label="'+esc(t('Take off'))+'">✕</button></span></div>'; }).join('');
  if(E.cls.length<20) h+='<div class="srqClsAdd"><button type="button" class="linkbtn" id="srqCAdd">＋ '+esc(t('Add a class'))+'</button>'+
    (!E.cls.length ? '<span class="hint">'+esc(t('or'))+'</span><button type="button" class="linkbtn" id="srqCLevels">'+esc(t('Preschool + levels 1 to'))+'</button><select id="srqCLevelsN" aria-label="'+esc(t('How many levels'))+'">'+[3,4,5,6,7,8,9,10,11,12].map(function(n){ return '<option'+(n===6?' selected':'')+'>'+n+'</option>'; }).join('')+'</select>' : '')+'</div>';
  h+='</div>'+(S ? '<label class="srqRun"><input type="checkbox" id="srqSOff"'+(F.off?' checked':'')+'> '+esc(t('Not running any more'))+'</label>' : '')+
    '<div class="srqSave"><button class="btn" id="srqSSave">'+esc(t('Save'))+'</button><button class="linkbtn" id="srqSCancel">'+esc(t('Cancel'))+'</button>'+(S ? '<button class="linkbtn danger" id="srqSDel">'+esc(t('Remove'))+'</button>' : '')+'</div></div>';
  return h;
}
function srqSave_(kind, x, then){
  var st=srqState_(), sel=srqSel_();
  st.saving=true;
  run('srqSave',[S.auth.user,S.auth.pin,sel.dept,sel.min,kind,x],function(d){
    st.saving=false;
    if(d && d.ok){ srqTake_(st, d); if(then) then(d); render(); return; }
    var e=d && d.err;
    showMsg(e==='in_use' && d.classes ? gpT('These classes have numbers in a quarter, so they can’t be taken off: {list}',{list:d.classes.join(', ')}) : e==='in_use' ? (kind==='ages' ? gpT('These age groups have numbers in them, so they can’t be taken off: {list}',{list:(d.ages||[]).join(', ')}) : t('This school has numbers entered, so it can’t be removed. Mark it as not running instead.')) :
      e==='no_name' ? t('Give the school a name.') : e==='too_many' || e==='too_many_schools' ? t('That is as many as it can hold.') :
      e==='too_many_ages' ? t('That would be more than 10 age groups — match the spreadsheet’s age groups to ours first.') : e==='too_many_classes' ? gpT('{school} would have more than 20 classes.',{school:d.school||''}) : e==='bad_quarter' ? t('One of those quarters can’t be entered yet.') : t('Could not save'));
  }, function(){ st.saving=false; showMsg(t('Could not save')); });
}
function bindSrq_(){
  if(!document.getElementById('srqIn') && !document.getElementById('srqDash') && !document.getElementById('srqSet') && !document.getElementById('srqStart') && !document.getElementById('srqRetry') && !document.getElementById('srqImp') && !document.getElementById('srqWeek')) return;
  var st=srqState_(), on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  bindSrqWeek_(st);
  on('srqRetry', function(){ st.err=''; srqLoad_(); render(); });
  document.querySelectorAll('[data-srqimp]').forEach(function(b){ b.onclick=function(){ st.imp={ text:'' }; S.mmTab='srqin'; render(); window.scrollTo(0,0); }; });
  on('srqCsv', function(){ srqDownload_(srqCsvOut_(st, st.dy), srqSel_().min+' '+st.dy+'.csv'); });
  if(document.getElementById('srqImp')){ bindSrqImp_(st); return; }
  document.querySelectorAll('[data-srqdy]').forEach(function(b){ b.onclick=function(){ st.dy=Number(b.getAttribute('data-srqdy')); st.ageQ=0; render(); }; });
  document.querySelectorAll('[data-srqageq]').forEach(function(b){ b.onclick=function(){ st.ageQ=Number(b.getAttribute('data-srqageq')); render(); }; });
  document.querySelectorAll('[data-srqgoy]').forEach(function(b){ b.onclick=function(){ st.y=Number(b.getAttribute('data-srqgoy')); st.q=st.y<st.now.y ? 1 : st.now.q; S.mmTab='srqin'; render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-srqy]').forEach(function(b){ b.onclick=function(){ st.y=Number(b.getAttribute('data-srqy')); if(st.y>st.now.y) st.q=1; st.step=0; render(); }; });
  document.querySelectorAll('[data-srqqin]').forEach(function(b){ b.onclick=function(){ st.q=Number(b.getAttribute('data-srqqin')); st.step=0; render(); }; });
  /* entering: every box writes the draft; totals repaint in place */
  if(document.getElementById('srqIn')){
    var D=srqDraft_(st);
    document.querySelectorAll('[data-srqn]').forEach(function(i){ i.oninput=function(){ var p=i.getAttribute('data-srqn').split('|'), S=D.schools[p[0]]=D.schools[p[0]]||{ a:{} };
      S.a=S.a||{}; var v=S.a[p[1]]=S.a[p[1]]||['','']; v[Number(p[2])]=i.value==='' ? '' : Math.max(0, Math.round(+i.value)||0); delete D.fresh; srqPaint_(); }; });
    document.querySelectorAll('[data-srqc]').forEach(function(i){ i.oninput=function(){ var p=i.getAttribute('data-srqc').split('|'), S=D.schools[p[0]]=D.schools[p[0]]||{ a:{} };
      S.c=S.c||{}; var v=S.c[p[1]]=S.c[p[1]]||['','']; v[Number(p[2])]=i.value==='' ? '' : Math.max(0, Math.round(+i.value)||0); delete D.fresh; srqPaint_(); }; });
    var go=function(i){ st.step=i; render(); var el=document.getElementById('srqSteps'); if(el) el.scrollIntoView({ block:'nearest' }); var f=document.querySelector('#srqIn .srqNum:not([disabled])'); if(f && f.closest('.srqSchIn')) f.focus(); };
    document.querySelectorAll('[data-srqstep]').forEach(function(b){ b.onclick=function(){ go(Number(b.getAttribute('data-srqstep'))); }; });
    on('srqPrev', function(){ go(Math.max(0, (st.step||0)-1)); });
    on('srqNext', function(){ go((st.step||0)+1); });
    document.querySelectorAll('[data-srqbycls]').forEach(function(b){ b.onclick=function(){ var R=D.schools[b.getAttribute('data-srqbycls')]; if(R){ R.bycls=true; R.c=R.c||{}; } render(); }; });
    document.querySelectorAll('[data-srqclsgo]').forEach(function(b){ b.onclick=function(){ srqEditSchool_(st, b.getAttribute('data-srqclsgo'), true); S.mmTab='srqset'; render(); window.scrollTo(0,0); }; });
    document.querySelectorAll('[data-srqst]').forEach(function(i){ i.oninput=function(){ var p=i.getAttribute('data-srqst').split('|'), S=D.schools[p[0]]=D.schools[p[0]]||{ a:{} };
      S[p[1]]=i.value==='' ? '' : Math.max(0, Math.round(+i.value)||0); delete D.fresh; srqPaint_(); }; });
    document.querySelectorAll('[data-srqf]').forEach(function(i){ i.oninput=function(){ D[i.getAttribute('data-srqf')]=i.value==='' ? '' : Math.max(0, Math.round(+i.value)||0); delete D.fresh; }; });
    var nt=document.getElementById('srqNote'); if(nt) nt.oninput=function(){ D.note=nt.value; };
    document.querySelectorAll('[data-srqrun]').forEach(function(c){ c.onchange=function(){ var id=c.getAttribute('data-srqrun'); if(c.checked) D.schools[id]=D.schools[id]||{ a:{} }; else delete D.schools[id]; render(); }; });
    on('srqCopy', function(){ var from=st.book.q[document.getElementById('srqCopy').getAttribute('data-srqfrom')]; if(!from) return;
      var k=srqQk_(st.y, st.q); st.draft[k]={ schools:JSON.parse(JSON.stringify(from.schools||{})), staff:from.staff||'', vols:from.vols||'', salv:'', heal:'', note:'' }; render(); showMsg(t('Copied — change anything that moved')); });
    on('srqSave', function(){
      var rec={ schools:{}, staff:+D.staff||0, vols:+D.vols||0, salv:+D.salv||0, heal:+D.heal||0, note:D.note||'' };
      Object.keys(D.schools).forEach(function(sid){ var R=D.schools[sid], Sc=st.book.schools.filter(function(x){ return x.id===sid; })[0]||{}, A=R.a||{}, a={}, c={};
        Object.keys(A).forEach(function(aid){ a[aid]=[+A[aid][0]||0, +A[aid][1]||0]; });
        if(srqUsesCls_(Sc, R)) Object.keys(R.c||{}).forEach(function(cid){ c[cid]=[+R.c[cid][0]||0, +R.c[cid][1]||0]; });
        rec.schools[sid]={ a:a, c:c, staff:+R.staff||0, vols:+R.vols||0 }; });
      var y=st.y, q=st.q;
      srqSave_('quarter', { y:y, q:q, rec:rec }, function(){ delete st.draft[srqQk_(y,q)]; st.dy=y; showMsg(gpT('Q{q} {year} saved',{q:q, year:y})); if(typeof gpConfetti==='function') gpConfetti(); });
    });
    on('srqClear', function(){ if(!gpAsk_(t('Clear this quarter’s numbers?'))) return; var y=st.y, q=st.q; srqSave_('quarter', { y:y, q:q, rec:null }, function(){ delete st.draft[srqQk_(y,q)]; }); });
    srqPaint_();
  }
  /* schools and age groups */
  on('srqSAdd', function(){ srqEditSchool_(st, 'new'); render(); setTimeout(function(){ var n=document.getElementById('srqSName'), a=document.activeElement; if(n && !(a && a.closest && a.closest('#srqSForm'))) n.focus(); }, 30); });   // never out of a box someone is already typing in
  document.querySelectorAll('[data-srqsedit]').forEach(function(b){ b.onclick=function(){ srqEditSchool_(st, b.getAttribute('data-srqsedit')); render(); }; });
  on('srqSCancel', function(){ st.edit={}; render(); });
  /* the form keeps what is typed in st.edit, so adding or moving a class never loses it */
  var keepS=function(){ var E=st.edit; if(!E || !E.f) return; ['name','place','lead'].forEach(function(k){ var el=document.getElementById('srqS'+k.charAt(0).toUpperCase()+k.slice(1)); if(el) E.f[k]=el.value; });
    var off=document.getElementById('srqSOff'); if(off) E.f.off=off.checked;
    document.querySelectorAll('[data-srqcn]').forEach(function(i){ E.cls[+i.getAttribute('data-srqcn')].name=i.value; });
    document.querySelectorAll('[data-srqca]').forEach(function(i){ E.cls[+i.getAttribute('data-srqca')].age=i.value; });
    document.querySelectorAll('[data-srqct]').forEach(function(i){ E.cls[+i.getAttribute('data-srqct')].teacher=i.value; }); };
  on('srqCAdd', function(){ keepS(); var E=st.edit, prev=E.cls[E.cls.length-1]; E.cls.push({ name:'', age:prev ? prev.age : ((st.book.ages[0]||{}).id||''), teacher:'' }); render();
    var l=document.querySelectorAll('[data-srqcn]'); if(l.length) l[l.length-1].focus(); });
  on('srqCLevels', function(){ keepS(); var E=st.edit, n=Number((document.getElementById('srqCLevelsN')||{}).value)||6, a0=(st.book.ages[0]||{}).id||'', a1=(st.book.ages[1]||st.book.ages[0]||{}).id||'';
    E.cls.push({ name:t('Preschool'), age:a0, teacher:'' }); for(var i=1;i<=n;i++) E.cls.push({ name:gpT('Level {n}',{n:i}), age:a1, teacher:'' }); E.cls=E.cls.slice(0,20); render(); });
  document.querySelectorAll('[data-srqcmv]').forEach(function(b){ b.onclick=function(){ keepS(); var p=b.getAttribute('data-srqcmv').split('|'), i=+p[0], j=i+(+p[1]), L=st.edit.cls; var x=L[i]; L[i]=L[j]; L[j]=x; render(); }; });
  document.querySelectorAll('[data-srqcx]').forEach(function(b){ b.onclick=function(){ keepS(); st.edit.cls.splice(+b.getAttribute('data-srqcx'),1); render(); }; });
  on('srqSSave', function(){ keepS(); var E=st.edit, id=E.school==='new' ? '' : E.school, S0=st.book.schools.filter(function(x){ return x.id===id; })[0];
    var cls=E.cls.filter(function(c){ return String(c.name||'').trim(); }).map(function(c){ return { id:c.id, name:String(c.name).trim(), age:c.age, teacher:String(c.teacher||'').trim() }; });
    srqSave_('school', { id:id, name:E.f.name, place:E.f.place, lead:E.f.lead, classes:S0 ? S0.classes||'' : '', off:!!E.f.off, cls:cls }, function(){ var back=E.back; st.edit={}; if(back){ S.mmTab='srqin'; render(); } }); });
  on('srqSDel', function(){ if(!gpAsk_(t('Remove this school?'))) return; srqSave_('school', { id:st.edit.school, remove:true }, function(){ st.edit={}; }); });
  on('srqAEdit', function(){ st.edit={ ages:st.book.ages.map(function(a){ return { id:a.id, label:a.label }; }) }; render(); });
  on('srqACancel', function(){ st.edit={}; render(); });
  var keepAges=function(){ document.querySelectorAll('[data-srqal]').forEach(function(i){ st.edit.ages[Number(i.getAttribute('data-srqal'))].label=i.value; }); };
  on('srqAAdd', function(){ keepAges(); st.edit.ages.push({ label:'' }); render(); var l=document.querySelectorAll('[data-srqal]'); if(l.length) l[l.length-1].focus(); });
  document.querySelectorAll('[data-srqamv]').forEach(function(b){ b.onclick=function(){ keepAges(); var p=b.getAttribute('data-srqamv').split('|'), i=+p[0], j=i+(+p[1]), A=st.edit.ages; var x=A[i]; A[i]=A[j]; A[j]=x; render(); }; });
  document.querySelectorAll('[data-srqadel]').forEach(function(b){ b.onclick=function(){ keepAges(); st.edit.ages.splice(+b.getAttribute('data-srqadel'),1); render(); }; });
  on('srqASave', function(){ keepAges(); srqSave_('ages', { list:st.edit.ages }, function(){ st.edit={}; showMsg(t('Age groups saved')); }); });
}

/* ---------- bringing numbers in from a spreadsheet (Dec 2026, Andrew: "they have all the data for their schools … I just need to
   export it … input the data for 2026 quarter 1, 2, 3, and 4") ----------
   One row a school's age group in a quarter. Columns, any order, matched by their heading (srqCol_):
   Year · Quarter · School · Age group · Boys · Girls · Teachers · Volunteers · Salvations · Healings · What happened
   A school's teachers and volunteers may be on each of its rows or only one (the largest counts); salvations and healings
   add up over the quarter's rows; a row with no school carries what is for the whole ministry. Nothing is saved until
   "Bring in …" — a quarter brought in replaces what was entered for it. */
var SRQ_COLS=[['y',/^(year|ឆ្នាំ)/],['q',/^(quarter|qtr|q$|ត្រីមាស)/],['school',/(school|location|place|village|សាលា|ទីតាំង|ភូមិ)/],['cls',/^(class|ថ្នាក់)/],['age',/(age|អាយុ)/],['b',/(boy|male|ប្រុស)/],['g',/(girl|female|ស្រី)/],
  ['staff',/(teacher|staff|គ្រូ|បុគ្គលិក)/],['vols',/(volunteer|អ្នកស្ម័គ្រចិត្ត)/],['salv',/(salvation|saved|សង្គ្រោះ)/],['heal',/(heal|ព្យាបាល)/],['note',/(happen|note|stor|ចំណាំ)/]];
var SRQ_CSV_HEAD=['Year','Quarter','School','Age group','Boys','Girls','Teachers','Volunteers','Salvations','Healings','What happened'];
function srqCsvRows_(text){
  text=String(text||'').replace(/^﻿/,'');
  var first=(text.split(/\r?\n/)[0]||''), sep=first.indexOf('\t')>-1 ? '\t' : (first.split(';').length>first.split(',').length ? ';' : ',');
  var rows=[], row=[], cell='', q=false;
  for(var i=0;i<text.length;i++){ var c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){ cell+='"'; i++; } else q=false; } else cell+=c; continue; }
    if(c==='"' && cell===''){ q=true; continue; }
    if(c===sep){ row.push(cell); cell=''; continue; }
    if(c==='\n' || c==='\r'){ if(c==='\r' && text[i+1]==='\n') i++; row.push(cell); rows.push(row); row=[]; cell=''; continue; }
    cell+=c; }
  if(cell!=='' || row.length){ row.push(cell); rows.push(row); }
  return rows.filter(function(r){ return r.some(function(c){ return String(c).trim()!==''; }); });
}
function srqCol_(head){
  var map={}; head.forEach(function(h, i){ var x=String(h||'').trim().toLowerCase(); if(!x) return;
    for(var j=0;j<SRQ_COLS.length;j++){ var k=SRQ_COLS[j][0]; if(map[k]===undefined && SRQ_COLS[j][1].test(x)){ map[k]=i; return; } } });
  return map;
}
function srqNumIn_(v){ v=String(v==null?'':v).replace(/[,\s]/g,'').replace(/[០-៩]/g, function(d){ return String('០១២៣៤៥៦៧៨៩'.indexOf(d)); }); if(v==='') return null; var n=Number(v); return isFinite(n) && n>=0 ? Math.round(n) : NaN; }
/* the rows → quarters, the schools and age groups the book doesn't have yet, and what can't be read */
function srqImpPlan_(st, text){
  var rows=srqCsvRows_(text), P={ quarters:{}, order:[], bad:[], newSchools:[], newAges:[], cols:{} };
  if(rows.length<2){ P.empty=true; return P; }
  var C=srqCol_(rows[0]); P.cols=C;
  if(C.y===undefined && C.q===undefined){ P.noHead=true; return P; }
  var last=st.now.q===4 ? srqQk_(st.now.y+1,1) : srqQk_(st.now.y, st.now.q+1);
  var norm=function(v){ return String(v||'').trim().toLowerCase().replace(/\s+/g,' '); };
  var haveS={}, haveA={}; st.book.schools.forEach(function(S){ haveS[norm(S.name)]=1; }); st.book.ages.forEach(function(a){ haveA[norm(a.label)]=1; haveA[norm(t(a.label))]=a.label; });
  var get=function(r, k){ return C[k]===undefined ? '' : String(r[C[k]]==null ? '' : r[C[k]]).trim(); };
  rows.slice(1).forEach(function(r, i){
    var line=i+2, qs=get(r,'q'), ys=get(r,'y'), m=/(\d{4})\D*q?\s*([1-4])\b/i.exec(qs) || null, y=Number(ys) || (m ? Number(m[1]) : 0), q=m ? Number(m[2]) : Number((/([1-4])/.exec(qs)||[])[1]||0);
    if(!y || !q || y<st.from || y>2100){ P.bad.push(gpT('Row {n}: no year or quarter',{n:line})); return; }
    var k=srqQk_(y, q); if(k>last){ P.bad.push(gpT('Row {n}: {q} hasn’t come yet',{n:line, q:gpT('Q{q} {year}',{q:q, year:y})})); return; }
    var Q=P.quarters[k]; if(!Q){ Q=P.quarters[k]={ y:y, q:q, schools:{}, staff:0, vols:0, salv:0, heal:0, note:[] }; P.order.push(k); }
    var nums={}, badNum=false; ['b','g','staff','vols','salv','heal'].forEach(function(f){ var v=srqNumIn_(get(r,f)); if(v!==v) badNum=true; nums[f]=v||0; });
    if(badNum) P.bad.push(gpT('Row {n}: a number that isn’t one was left as 0',{n:line}));
    Q.salv+=nums.salv; Q.heal+=nums.heal;
    var note=get(r,'note'); if(note && Q.note.indexOf(note)<0) Q.note.push(note);
    var sn=get(r,'school');
    if(!sn){ Q.staff=Math.max(Q.staff, nums.staff); Q.vols=Math.max(Q.vols, nums.vols); return; }
    var Sc=Q.schools[norm(sn)]=Q.schools[norm(sn)]||{ name:sn, a:{}, c:{}, cn:{}, staff:0, vols:0 };
    Sc.staff=Math.max(Sc.staff, nums.staff); Sc.vols=Math.max(Sc.vols, nums.vols);
    if(!haveS[norm(sn)] && P.newSchools.indexOf(sn)<0){ P.newSchools.push(sn); haveS[norm(sn)]=1; }
    var al=get(r,'age'), cl=get(r,'cls');
    if(cl){ var cv=Sc.c[cl]||[0,0]; Sc.c[cl]=[cv[0]+nums.b, cv[1]+nums.g]; var ca=Sc.cn[cl]=Sc.cn[cl]||{}; if(al) ca[al]=(ca[al]||0)+nums.b+nums.g; P.hasCls=true; }
    if(al){ if(typeof haveA[norm(al)]==='string') al=haveA[norm(al)];
      if(!haveA[norm(al)] && P.newAges.indexOf(al)<0){ P.newAges.push(al); haveA[norm(al)]=1; }
      var v=Sc.a[al]||[0,0]; Sc.a[al]=[v[0]+nums.b, v[1]+nums.g]; }
    else if(nums.b || nums.g){ var u='All ages', w=Sc.a[u]||[0,0]; if(!haveA[norm(u)] && P.newAges.indexOf(u)<0){ P.newAges.push(u); haveA[norm(u)]=1; } Sc.a[u]=[w[0]+nums.b, w[1]+nums.g]; }
  });
  P.order.sort();
  return P;
}
function srqImpHtml_(st){
  var I=st.imp, P=I.plan;
  var h='<div class="srqImp card" id="srqImp"><h3 style="margin:0 0 6px">📥 '+esc(t('Bring in from a spreadsheet'))+'</h3>'+
    '<p class="hint" style="margin:0 0 8px">'+esc(t('Copy the rows from your spreadsheet (or open a CSV and copy all of it) and paste them here. The first row must be the headings: Year, Quarter, School, Age group, Boys, Girls — and if you have them, Teachers, Volunteers, Salvations, Healings, What happened.'))+' '+esc(t('Add a Class column to count each school class by class.'))+'</p>'+
    '<button class="linkbtn" id="srqTpl">⬇ '+esc(t('Download a template with our schools and age groups'))+'</button>'+
    '<textarea id="srqImpText" rows="7" spellcheck="false" placeholder="Year,Quarter,School,Age group,Boys,Girls">'+esc(I.text||'')+'</textarea>'+
    '<div class="srqSave"><button class="btn" id="srqImpCheck">'+esc(t('Check it'))+'</button><button class="linkbtn" id="srqImpCancel">'+esc(t('Cancel'))+'</button></div>';
  if(P){
    if(P.empty || P.noHead) h+='<p class="sub srqImpBad" id="srqImpNone">⚠️ '+esc(P.empty ? t('Nothing to read yet — paste the headings and at least one row.') : t('The first row needs the headings, with Year and Quarter.'))+'</p>';
    else {
      h+='<div class="srqImpPrev" id="srqImpPrev"><h4>'+esc(gpT('{n} quarters found',{n:P.order.length}))+'</h4>'+P.order.map(function(k){ var Q=P.quarters[k], n=0, b=0, g=0, tm=Q.staff, vo=Q.vols;
        Object.keys(Q.schools).forEach(function(sk){ var Sc=Q.schools[sk]; tm+=Sc.staff; vo+=Sc.vols; Object.keys(Sc.a).forEach(function(al){ b+=Sc.a[al][0]; g+=Sc.a[al][1]; }); }); n=b+g;
        return '<div class="srqImpQ" data-srqimpq="'+esc(k)+'"><b>'+esc(gpT('Q{q} {year}',{q:Q.q, year:Q.y}))+'</b>'+(st.book.q[k] ? ' <span class="srqImpRep">'+esc(t('replaces what is there'))+'</span>' : '')+
          '<small>'+esc(gpT('{n} students in {s} schools · {b} boys · {g} girls',{n:n, s:Object.keys(Q.schools).length, b:b, g:g}))+'</small>'+
          '<small>🧑‍🏫 '+tm+' · 🤝 '+vo+' · ✝️ '+Q.salv+' · 🙌 '+Q.heal+'</small>'+
          (P.hasCls ? '<small data-srqimpcls="'+esc(k)+'">📚 '+esc(Object.keys(Q.schools).map(function(sk){ var Sc=Q.schools[sk]; return Sc.name+': '+gpT('{n} classes',{n:Object.keys(Sc.c).length}); }).join(' · '))+'</small>' : '')+'</div>'; }).join('');
      if(P.newSchools.length) h+='<p class="hint" id="srqImpNewS">🏫 '+esc(t('New schools to add:'))+' '+esc(P.newSchools.join(', '))+'</p>';
      if(P.newAges.length) h+='<p class="hint" id="srqImpNewA">👶 '+esc(t('New age groups to add:'))+' '+esc(P.newAges.join(', '))+'</p>';
      if(P.bad.length) h+='<details class="srqImpBad" id="srqImpBad"><summary>⚠️ '+esc(gpT('{n} rows to look at',{n:P.bad.length}))+'</summary>'+P.bad.slice(0,30).map(function(x){ return '<div>'+esc(x)+'</div>'; }).join('')+'</details>';
      if(P.order.length) h+='<div class="srqSave"><button class="btn" id="srqImpGo">'+esc(gpT('Bring in {n} quarters',{n:P.order.length}))+'</button></div>';
      h+='</div>';
    }
  }
  return h+'</div>';
}
function srqCsvCell_(v){ v=String(v==null?'':v); return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; }
function srqCsvOut_(st, y, blank){
  var B=st.book, lines=[SRQ_CSV_HEAD], last=st.now.q===4 ? srqQk_(st.now.y+1,1) : srqQk_(st.now.y, st.now.q+1);
  [1,2,3,4].forEach(function(q){ var k=srqQk_(y,q), rec=B.q[k]; if(k>last || (!blank && !rec)) return;
    var first=true;
    B.schools.filter(function(S){ return blank ? !S.off : rec.schools && rec.schools[S.id]; }).forEach(function(S){ var R=(rec && rec.schools && rec.schools[S.id])||{}, A=R.a||{}, sf=true;
      B.ages.forEach(function(a){ var v=blank ? ['',''] : (A[a.id]||[0,0]);
        lines.push([y, 'Q'+q, S.name, a.label, v[0], v[1], sf && !blank ? (R.staff||'') : '', sf && !blank ? (R.vols||'') : '', first && !blank ? (rec.salv||'') : '', first && !blank ? (rec.heal||'') : '', first && !blank ? (rec.note||'') : '']); sf=false; first=false; }); });
    if(!blank && (rec.staff || rec.vols)) lines.push([y, 'Q'+q, '', '', '', '', rec.staff||'', rec.vols||'', '', '', '']);
  });
  return lines.map(function(r){ return r.map(srqCsvCell_).join(','); }).join('\n')+'\n';
}
function srqDownload_(text, name){
  try{ var b=new Blob(['﻿'+text], { type:'text/csv;charset=utf-8' }), u=URL.createObjectURL(b), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(u); a.remove(); }, 500); }
  catch(e){ showMsg(t('Could not download')); }
}
function bindSrqImp_(st){
  var I=st.imp, on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; }, tx=document.getElementById('srqImpText');
  if(tx) tx.oninput=function(){ I.text=tx.value; if(I.plan){ I.plan=null; var pv=document.getElementById('srqImpPrev'), nn=document.getElementById('srqImpNone'); if(pv) pv.remove(); if(nn) nn.remove(); } };
  on('srqImpCancel', function(){ st.imp=null; render(); });
  on('srqTpl', function(){ srqDownload_(srqCsvOut_(st, st.y || st.now.y, true), srqSel_().min+' template.csv'); });
  on('srqImpCheck', function(){ I.text=tx ? tx.value : I.text; I.plan=srqImpPlan_(st, I.text); render(); });
  on('srqImpGo', function(){ var P=I.plan; if(!P || !P.order.length || st.saving) return;
    var reps=P.order.filter(function(k){ return st.book.q[k]; });
    if(reps.length && !gpAsk_(gpT('This replaces what was entered for {list}. Bring it in?',{list:reps.map(function(k){ return k.replace('-',' '); }).join(', ')}))) return;
    var qs=P.order.map(function(k){ var Q=P.quarters[k]; return { y:Q.y, q:Q.q, staff:Q.staff, vols:Q.vols, salv:Q.salv, heal:Q.heal, note:Q.note.join(' · ').slice(0,800),
      schools:Object.keys(Q.schools).map(function(sk){ var Sc=Q.schools[sk], cage={};
        /* each class counts in the age group most of its students are in */
        Object.keys(Sc.cn||{}).forEach(function(cl){ var best='', n=-1; Object.keys(Sc.cn[cl]).forEach(function(al){ if(Sc.cn[cl][al]>n){ n=Sc.cn[cl][al]; best=al; } }); if(best) cage[cl]=best; });
        return { name:Sc.name, a:Sc.a, c:Sc.c||{}, cage:cage, staff:Sc.staff, vols:Sc.vols }; }) }; });
    srqSave_('import', { quarters:qs }, function(d){ var n=(d.quarters||[]).length, last=P.order[P.order.length-1];
      st.imp=null; st.draft={}; st.dy=Number(last.slice(0,4)); S.mmTab='srqdash'; showMsg(gpT('{n} quarters brought in',{n:n})); if(typeof gpConfetti==='function') gpConfetti(); });
  });
}
