/* My YWAM GP — teams.html, part 8 of 11: the org chart, the team directory, mentor, profile.
   Plain script, loaded in order by teams.html; the parts share one global
   scope, exactly as when this was one inline script. A function may call any
   function in any part. Code that RUNS while a part loads (not inside a
   function) can only use what this or an earlier part has defined. */
/* ---------- team structure (the org chart) ----------
   The campus as levels, the way the Canva chart reads: Campus Leadership
   at the top (the directors, then the department overseers), a connector,
   then one box per department with its overseer and its ministries — each
   ministry naming its leader (crown) and its people. Departments and
   ministries only: the boxes are the taxonomy's, the people come from
   their profiles (department, ministry, ministry leads), so moving someone
   is editing their profile in Admin — one source of truth, nothing to
   hand-draw and nothing to fall out of date. Tap anyone to open them. */
function orgPersonChip_(p, lead, also){
  var title=orgTitleOf_(p);
  /* also: this is their second ministry (Nov 2026) — marked, so nobody counts them twice */
  var tag=also ? ' <small class="orgAlsoTag">'+esc(t('also'))+'</small>' : '';
  if(p.extra) return '<span class="orgPerson extra'+(lead?' lead':'')+(also?' also':'')+'">'+avatarHtml(p,'sm')+'<span>'+(lead?'👑 ':'')+esc(p.name)+tag+'</span></span>';   // a name typed in on the structure whiteboard
  return '<button class="orgPerson'+(lead?' lead':'')+(also?' also':'')+'" '+(S.orgArranging ? 'data-arrange' : 'data-person')+'="'+esc(p.id)+'">'+avatarHtml(p,'sm')+
    '<span>'+(lead?'👑 ':'')+esc(p.name)+tag+(title && !also ? '<small class="orgChipTitle">'+esc(orgTitleText_(title))+'</small>' : '')+'</span></button>';
}
/* A department's Director (main place 'Campus Leadership|<dept>') already oversees every ministry of that department:
   they are never drawn in one of them as well (Nov 2026, Uriah: "the director of one department is in every single
   ministry. I don't want that"). Shared by Team → Structure's list and the whiteboard. */
function structOversees_(mainDept, mainMin, key){
  return mainDept===BL_DEPT && !!mainMin && mainMin!=='Campus Director' && String(key).indexOf(mainMin+'|')===0;
}
function orgPeople_(list, leads, also){
  return '<div class="orgPeople">'+list.map(function(p){ return orgPersonChip_(p, leads.indexOf(p)>-1, !!also && also.indexOf(p)>-1); }).join('')+'</div>';
}
/* Which quarter is on screen, and what the chart is drawn from: the live
   roster for the current quarter, a saved snapshot for any other (or the
   latest earlier one, marked copied; or nothing). An admin saves the
   current quarter's snapshot from here. */
function structKey_(campus, year, q){ return campus+'|'+year+'|'+q; }
function currentQuarter_(){ return Math.floor(new Date().getMonth()/3)+1; }
function structYear_(){ return S.structYear || new Date().getFullYear(); }
function structQ_(){ return S.structQ || currentQuarter_(); }
function structIsCurrent_(){ return structYear_()===new Date().getFullYear() && structQ_()===currentQuarter_(); }
/* The quarter after this one can be set up early: it shows the live chart
   like the current quarter, and an admin may save it before it starts (then
   save again later if people move). Q4's next is Q1 of next year. */
function nextQuarter_(){ var q=currentQuarter_(), y=new Date().getFullYear(); return q===4 ? { year:y+1, q:1 } : { year:y, q:q+1 }; }
function structIsNext_(){ var n=nextQuarter_(); return structYear_()===n.year && structQ_()===n.q; }
function structIsLive_(){ return structIsCurrent_() || structIsNext_(); }
function orgQuarterBarHtml_(campus){
  var yNow=new Date().getFullYear(), year=structYear_(), q=structQ_();
  var h='<div class="orgQuarterBar"><label class="pick" style="max-width:130px"><span>'+esc(t('Year'))+'</span><select id="structYearSel">'+
    [yNow-2,yNow-1,yNow].concat(nextQuarter_().year>yNow ? [yNow+1] : []).map(function(y){ return '<option value="'+y+'"'+(y===year?' selected':'')+'>'+y+'</option>'; }).join('')+'</select></label>';
  h+='<div class="deptChips" style="margin:0">'+[1,2,3,4].map(function(n){
    return '<button class="deptChip'+(n===q?' on':'')+'" data-structq="'+n+'">Q'+n+'</button>'; }).join('')+'</div></div>';
  return h;
}
function orgStructureHtml_(campus){
  var year=structYear_(), q=structQ_(), key=structKey_(campus,year,q), c=S.structCache[key];
  var h=orgQuarterBarHtml_(campus);
  h+='<h3 style="margin:8px 0 2px">'+esc(gpT('{campus} · Q{q} {year}',{campus:campusShort(campus), q:q, year:year}))+'</h3>';
  if(structIsLive_()){
    /* Team → Structure only shows, for everyone — admins and Campus Leadership too (Nov 2026, Andrew: "when you go to My Team
       … you can only just view the structure, even as admin or leadership … then in the leadership section in My Ministry,
       there with the structure, being able to edit … and when it's live there, it'll be live in the structure in the team
       section for everybody to see"). So this quarter is what was made live (the plan, once applyStructure marked it
       live), else everyone's profile; the quarter ahead shows only once it is made live. Drafts stay on the leadership tab. */
    var early=structIsNext_(), live=c && c.plan && c.plan.live ? c.plan : null;
    if(!c && S.structError[key]) return h+'<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load this quarter.'))+'</p><button class="btn ghost" id="structRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
    if(early && !c) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
    if(early && !live) return h+'<div class="card" id="structNotLive"><p class="sub" style="margin:0">🕒 '+esc(gpT('Q{q} {year}’s structure isn’t live yet. It shows here once Campus Leadership makes it live.',{q:q, year:year}))+'</p></div>';
    h+='<p class="sub" id="structLiveNote" style="margin:0 0 8px">'+esc(live ? gpT('Made live on {date}.',{date:teamDate_(String(live.live.at||'').slice(0,10))}) : t('From everyone’s profile — this quarter’s structure hasn’t been made live yet.'))+'</p>';
    S.structCtx={ campus:campus, year:year, q:q, key:key };
    if(S.sbTeam && typeof sbTeamHtml_==='function') return h+sbTeamHtml_(campus, year, q, live);
    h+='<div class="sbTeamBtns"><button class="btn ghost" id="sbTeamOpen">🗺️ '+esc(t('See it as a tree'))+'</button></div>';
    if(typeof sbCanEdit_==='function' && sbCanEdit_(campus)) h+='<p class="hint" id="structEditWhere" style="margin:0 0 8px">'+esc(t('To change it: My Ministry → Campus Leadership → Structure.'))+'</p>';
    return h+orgChartHtml_(campus, S.roster, live ? live.students : {}, live ? live.place : null, false, live ? live.leads : null, live ? live.extra : null, live ? live.schools : null, live ? live.also : null);
  }
  if(S.structError[key]) return h+'<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load this quarter.'))+'</p><p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.structError[key])+'</p><button class="btn ghost" id="structRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
  if(!c) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  if(!c.doc) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Nothing saved for this quarter, and nothing earlier to show.'))+'</p></div>';
  var note = c.source==='saved' ? gpT('Q{q} {year} structure saved on {date}',{q:q, year:year, date:teamDate_((c.doc.savedAt||'').slice(0,10))})
    : gpT('Nothing saved for Q{q} {year} — showing the Q{q2} {year2} structure.',{q:q, year:year, q2:c.doc.quarter, year2:c.doc.year});
  h+='<p class="sub" style="margin:0 0 8px">💾 '+esc(note)+'</p>';
  return h+orgChartHtml_(campus, (c.doc.people||[]).map(function(p){ return Object.assign({ campus:campus }, p); }), null, null, false, null, null, c.doc.schools || null);
}
/* Tap someone in Arrange mode: pick where they sit this quarter. */
function structMoveHtml_(campus, id, place, stu){
  var p=null; S.roster.forEach(function(x){ if(x.id===id) p=x; }); if(!p) return '';
  var cur=place[id] || { dept:p.dept, ministry:p.ministry||'' }, curKey=cur.dept+'|'+cur.ministry;
  var deps=getDepartments(campus), opts=[['Campus Leadership|Campus Director', t('Campus Director')]];
  Object.keys(deps).forEach(function(d){ if(d===BL_DEPT) return; opts.push(['Campus Leadership|'+d, gpT('{dept} · overseer',{dept:t(d)})]); });
  var h='<div class="card" id="structMoveCard"><h3 style="margin-top:0">'+esc(gpT('Move {name}',{name:p.name}))+'</h3><select id="structMoveSel">'+
    opts.map(function(o){ return '<option value="'+esc(o[0])+'"'+(o[0]===curKey?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('');
  Object.keys(deps).forEach(function(d){ if(d===BL_DEPT) return;
    h+='<optgroup label="'+esc(t(d))+'">'+Object.keys(deps[d]).map(function(m){ var k=d+'|'+m; return '<option value="'+esc(k)+'"'+(k===curKey?' selected':'')+'>'+esc(t(m))+'</option>'; }).join('')+'</optgroup>'; });
  h+='</select>'+(stu[id] ? '<p class="hint">'+esc(gpT('Moving them takes them out of the {school} students.',{school:String(stu[id]).toUpperCase()}))+'</p>' : '')+
    '<p class="hint">'+esc(gpT('Their profile says {where}.',{where:t(p.ministry||p.dept||'')+(p.ministry?' · '+t(p.dept):'')}))+'</p>'+
    '<button class="btn" id="structMoveGo">'+esc(t('Move'))+'</button><button class="btn ghost" id="structMoveCancel">'+esc(t('Cancel'))+'</button></div>';
  return h;
}
function structMoveTo_(id, target){
  var ctx=S.structCtx; if(!ctx || !target) return;
  var c=S.structCache[ctx.key] || { doc:null, source:'none' };
  var plan=c.plan || { students:{}, place:{} };
  var place=Object.assign({}, plan.place||{}), students=Object.assign({}, plan.students||{});
  var i=target.indexOf('|'), dept=target.slice(0,i), ministry=target.slice(i+1);
  var p=null; S.roster.forEach(function(x){ if(x.id===id) p=x; }); if(!p) return;
  var profDept = p.dept==='Base Director' ? 'Campus Leadership' : p.dept;
  if(dept===profDept && ministry===(p.ministry||'')) delete place[id]; else place[id]={ dept:dept, ministry:ministry };
  var wasStudent=!!students[id]; delete students[id];
  var prev=c.plan; c.plan={ students:students, place:place, inherited:false }; S.structCache[ctx.key]=c; S.structMove=null; render();
  run('saveStructurePlan',[S.auth.user,S.auth.pin,ctx.campus,ctx.year,ctx.q, wasStudent ? students : undefined, place],function(d){
    if(d && d.ok){ c.plan=d.plan; if(d.doc){ c.doc=d.doc; c.source='saved'; } showMsg(gpT('Moved — {name}',{name:p.name})); }
    else { c.plan=prev; showMsg(t('Could not save the move')); }
    render();
  }, function(){ c.plan=prev; showMsg(t('Connection problem — try again.')); render(); });
}
function bindStructArrange_(){
  var ab=document.getElementById('structArrangeBtn');
  if(ab) ab.onclick=function(){ gpTap(); S.structArrange=S.structCtx && S.structCtx.key; S.structMove=null; S.structStudentsEdit=null; render(); };
  var ad=document.getElementById('structArrangeDone');
  if(ad) ad.onclick=function(){ S.structArrange=null; S.structMove=null; render(); };
  var ar=document.getElementById('structArrangeReset');
  if(ar) ar.onclick=function(){
    if(!gpAsk_(t('Put everyone back where their profile says, for this quarter?'))) return;
    var ctx=S.structCtx, c=S.structCache[ctx.key]||{ doc:null, source:'none' };
    run('saveStructurePlan',[S.auth.user,S.auth.pin,ctx.campus,ctx.year,ctx.q, undefined, {}],function(d){ if(d && d.ok){ c.plan=d.plan; if(d.doc){ c.doc=d.doc; c.source='saved'; } S.structCache[ctx.key]=c; showMsg(t('Back to profiles')); } else showMsg(t('Could not save')); render(); });
  };
  var mg=document.getElementById('structMoveGo');
  if(mg) mg.onclick=function(){ var sel=document.getElementById('structMoveSel'); if(sel) structMoveTo_(S.structMove, sel.value); };
  var mc=document.getElementById('structMoveCancel');
  if(mc) mc.onclick=function(){ S.structMove=null; render(); };
  document.body.classList.toggle('arranging', !!document.getElementById('arrangeBar'));
  /* Drag with a mouse or a finger (pointer events; chips don't scroll the page
     while arranging, the gaps between them still do). A tap opens the picker. */
  document.querySelectorAll('[data-arrange]').forEach(function(chip){
    chip.onclick=function(e){ e.preventDefault(); };
    chip.onpointerdown=function(e){
      if(e.button>0) return;
      var id=chip.getAttribute('data-arrange'), sx=e.clientX, sy=e.clientY, ghost=null, over=null;
      try{ chip.setPointerCapture(e.pointerId); }catch(err){}
      var move=function(ev){
        if(!ghost && Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)>6){ ghost=chip.cloneNode(true); ghost.className='orgPerson orgGhost'; ghost.removeAttribute('data-arrange'); document.body.appendChild(ghost); chip.classList.add('dragging'); }
        if(!ghost) return;
        ev.preventDefault();
        ghost.style.left=(ev.clientX+8)+'px'; ghost.style.top=(ev.clientY-14)+'px';
        var el=document.elementFromPoint(ev.clientX, ev.clientY), tg=el && el.closest ? el.closest('[data-drop]') : null;
        if(over!==tg){ if(over) over.classList.remove('dropOver'); over=tg; if(over) over.classList.add('dropOver'); }
        if(ev.clientY<70) window.scrollBy(0,-14); else if(ev.clientY>window.innerHeight-70) window.scrollBy(0,14);
      };
      var end=function(ev){
        chip.removeEventListener('pointermove', move); chip.removeEventListener('pointerup', end); chip.removeEventListener('pointercancel', end);
        if(ghost){ ghost.remove(); chip.classList.remove('dragging'); if(over){ over.classList.remove('dropOver'); if(ev.type==='pointerup') structMoveTo_(id, over.getAttribute('data-drop')); } return; }
        if(ev.type==='pointerup'){ S.structMove=id; render(); var mc2=document.getElementById('structMoveCard'); if(mc2) mc2.scrollIntoView({ behavior:'smooth', block:'center' }); }
      };
      chip.addEventListener('pointermove', move); chip.addEventListener('pointerup', end); chip.addEventListener('pointercancel', end);
    };
  });
}
function structStudentsEditorHtml_(campus, q, year){
  var draft=S.structStudentsDraft||{};
  var people=S.roster.filter(function(p){ return p.campus===campus && p.kind!=='applicant' && !p.gpHome; }).slice().sort(function(a,b){ return a.name<b.name?-1:a.name>b.name?1:0; });
  return '<div class="card" id="structStudentsCard"><h3 style="margin-top:0">🎓 '+esc(gpT('Who is a student in Q{q} {year}?',{q:q, year:year}))+'</h3>'+
    '<p class="sub">'+esc(t('Pick the school for anyone doing one this quarter. It is for this quarter only — their profile stays as it is.'))+'</p>'+
    people.map(function(p){
      return '<div class="stuRow"><span class="stuName">'+esc(p.name)+'<span class="pmeta">'+esc(t(p.ministry||p.dept||''))+'</span></span>'+
        '<select data-stu="'+esc(p.id)+'"><option value="">'+esc(t('Not a student'))+'</option>'+['dts','dbs','bcs','sms'].map(function(sc){ return '<option value="'+sc+'"'+(draft[p.id]===sc?' selected':'')+'>'+sc.toUpperCase()+'</option>'; }).join('')+'</select></div>';
    }).join('')+
    '<button class="btn" id="structStudentsSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="structStudentsCancel">'+esc(t('Cancel'))+'</button></div>';
}
function orgChartHtml_(campus, roster, studentsMap, placeMap, arranging, planLeads, extras, schools, alsoMap){
  /* schools: the Leadership Development schools running that quarter (null = all) — the others have no box (Nov 2026) */
  var runs=function(m){ return !Array.isArray(schools) || LD_SCHOOL_MINISTRIES.indexOf(m)===-1 || schools.indexOf(m)>-1; };
  /* The chart is the base's structure for the quarter, which can differ from
     what a profile says: placeMap (the quarter's arrangement) wins, and so do the quarter's leaders (planLeads) and the
     names typed in on the whiteboard (extras) — Nov 2026. */
  var base=(roster||S.roster).filter(function(p){ return p.campus===campus && p.kind!=='applicant' && !p.gpHome; });   // gpHome: their job is YWAM GP — staff of this campus, on none of its chart
  (extras||[]).forEach(function(x){ base=base.concat([{ id:x.id, name:x.name, campus:campus, dept:'_off', ministry:'', extra:true, leads:[] }]); });
  var everyone=base.map(function(p){
    var pl=placeMap && placeMap[p.id], o=pl ? Object.assign({}, p, { dept:pl.dept, ministry:pl.ministry }) : p;
    if(planLeads) o=Object.assign({}, o, { leads:Object.keys(planLeads).filter(function(k){ return planLeads[k].indexOf(p.id)>-1; }) });
    /* the other ministries they serve in: the quarter's (alsoMap), a snapshot's own (`also`), else their profile's */
    /* someone in Campus Leadership is on the chart once: never in a ministry just because their profile lists it, and a
       department's Director never in that department's ministries (structOversees_) */
    o=Object.assign({}, o, { alsoIn: (alsoMap ? (alsoMap[p.id]||[]) : (p.also || (o.dept===BL_DEPT ? [] : p.ministries) || [])).filter(function(k){ return k!==o.dept+'|'+(o.ministry||'') && String(k).indexOf(BL_DEPT+'|')!==0 && !structOversees_(o.dept, o.ministry, k); }) });
    return o; });
  S.orgArranging = !!arranging;
  /* Staff doing a school this quarter (the quarter's plan, or a snapshot's
     own "student" mark) sit in a Students box, not their ministry. */
  var studentOf=function(p){ return (studentsMap && studentsMap[p.id]) || p.student || ''; };
  var students=everyone.filter(function(p){ return !!studentOf(p); });
  var here=everyone.filter(function(p){ return !studentOf(p); });
  var deps=getDepartments(campus);
  var depts=Object.keys(deps).filter(function(d){ return d!==BL_DEPT; });
  var directors=here.filter(function(p){ return p.dept===BL_DEPT && p.ministry==='Campus Director'; });
  var overseers=here.filter(function(p){ return p.dept===BL_DEPT && p.ministry!=='Campus Director'; });
  var placed={};
  var h='<div class="orgChart">';

  // level 1 — campus leadership
  h+='<div class="orgLevelLabel">'+esc(t('Campus Leadership'))+'</div>';
  h+='<div class="orgBox top" data-orgbox="leadership"'+(arranging?' data-drop="Campus Leadership|Campus Director"':'')+'><div class="orgBoxTitle">🧭 '+esc(t('Campus Directors'))+'</div>';
  if(directors.length) h+=orgPeople_(directors, directors); else h+='<div class="orgEmpty">'+esc(t('Nobody here yet'))+'</div>';
  directors.forEach(function(p){ placed[p.id]=1; });
  if(overseers.length){
    h+='<div class="orgSub">'+esc(t('Department directors'))+'</div>'+orgPeople_(overseers, []);
    overseers.forEach(function(p){ placed[p.id]=1; });
  }
  h+='</div>';
  h+='<div class="orgConnector"></div>';

  // level 2 — departments, each with its ministries
  h+='<div class="orgLevelLabel">'+esc(t('Departments'))+' · '+depts.length+'</div><div class="orgGrid">';
  depts.forEach(function(dept){
    var ov=here.filter(function(p){ return p.dept===BL_DEPT && p.ministry===dept; });
    var staffN=here.filter(function(p){ return p.dept===dept; }).length;
    var allMins=Object.keys(deps[dept]||{}), mins=allMins.filter(runs), off=allMins.filter(function(m){ return !runs(m); });
    h+='<div class="orgBox dept" data-orgbox="'+esc(dept)+'"><div class="orgBoxTitle">'+(MIN_EMOJI[dept]?MIN_EMOJI[dept]+' ':'')+esc(t(dept))+
      '<span class="orgBoxMeta">'+esc(gpT('{n} staff',{n:staffN}))+'</span></div>';
    if(ov.length) h+='<div class="orgSub">'+esc(t('Director'))+'</div>'+orgPeople_(ov, ov);
    if(arranging) h+='<div class="orgDropOverseer" data-drop="Campus Leadership|'+esc(dept)+'">＋ '+esc(t('Director'))+'</div>';
    h+='<div class="orgMins">';
    mins.forEach(function(min){
      var key=dept+'|'+min;
      /* one solid chip where their main job is; a dashed one for a second job here, or for leading this ministry from
         another one; Campus Leadership is never here just for leading or overseeing it */
      var isHere=function(p){ return p.dept===dept && p.ministry===min; };
      var leadsAll=here.filter(function(p){ return (p.leads||[]).indexOf(key)>-1; });
      var all=leadsAll.filter(isHere).concat(here.filter(function(p){ return isHere(p) && leadsAll.indexOf(p)===-1; }));
      all.forEach(function(p){ placed[p.id]=1; });
      var alsoHere=here.filter(function(p){ return p.dept!=='_off' && !isHere(p) && ((p.alsoIn||[]).indexOf(key)>-1 || (leadsAll.indexOf(p)>-1 && p.dept!==BL_DEPT && !!p.dept)); });
      alsoHere.forEach(function(p){ if(leadsAll.indexOf(p)>-1) placed[p.id]=1; });
      var leads=leadsAll.filter(function(p){ return all.indexOf(p)>-1 || alsoHere.indexOf(p)>-1; });
      h+='<div class="orgMin'+(all.length||alsoHere.length?'':' bare')+'" data-orgmin="'+esc(key)+'"'+(arranging?' data-drop="'+esc(key)+'"':'')+'><div class="orgMinHead"><span>'+(MIN_EMOJI[min]?MIN_EMOJI[min]+' ':'')+esc(t(min))+'</span>'+
        '<span class="orgMinN">'+(all.length||(alsoHere.length?'0':'—'))+(alsoHere.length?' +'+alsoHere.length:'')+'</span></div>'+
        (all.length||alsoHere.length ? orgPeople_(all.concat(alsoHere), leads, alsoHere) : '')+'</div>';
    });
    h+='</div>'+(off.length ? '<p class="hint orgNotRun" style="margin:6px 0 0">'+esc(gpT('Not running this quarter: {list}',{list:off.map(function(m){ return t(m); }).join(' · ')}))+'</p>' : '')+'</div>';
  });
  h+='</div>';

  if(students.length){
    h+='<div class="orgLevelLabel">🎓 '+esc(t('Students this quarter'))+' · '+students.length+'</div><div class="orgBox students" data-orgbox="students">';
    ['dts','dbs','bcs','sms'].forEach(function(sc){
      var g=students.filter(function(p){ return studentOf(p)===sc; });
      if(g.length) h+='<div class="orgSub" data-orgschool="'+sc+'">'+esc(sc.toUpperCase())+' · '+g.length+'</div>'+orgPeople_(g, []);
    });
    h+='<p class="hint" style="margin:6px 0 0">'+esc(t('Staff doing a school this quarter. Their profiles are unchanged.'))+'</p></div>';
  }
  // anyone on this campus whose profile points nowhere on the chart
  var unplaced=here.filter(function(p){ return !placed[p.id]; });
  if(unplaced.length){
    h+='<div class="orgLevelLabel">'+esc(t('Not placed yet'))+' · '+unplaced.length+'</div>'+
      '<div class="orgBox loose"><p class="hint" style="margin:0 0 6px">'+esc(t('Their profile names a department or ministry that isn’t on this campus’s chart.'))+'</p>'+orgPeople_(unplaced, [])+'</div>';
  }
  h+=orgGpHereHtml_(campus);
  h+='<p class="hint" style="margin:12px 0 0;text-align:center">'+esc(t('This chart is the base’s structure for the quarter. It can differ from what people have on their profile.'))+'</p>';
  S.orgArranging=false;
  return h+'</div>';
}
/* Under a campus's chart: the people who live here and whose job is YWAM GP itself — counted in this campus's staff,
   on none of its chart. One quiet line, opening the YWAM GP chart. */
function orgGpHereHtml_(campus){
  var who=(S.roster||[]).filter(function(p){ return p.campus===campus && p.gpHome && p.kind!=='applicant'; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
  if(!who.length) return '';
  return '<p class="hint orgGpHere" data-orggphere="'+esc(campus)+'" style="margin:12px 0 0">🌏 '+esc(t('YWAM GP team living here:'))+' '+
    who.map(function(p){ return '<b>'+esc(p.name)+'</b>'; }).join(', ')+' · <button class="linkbtn inline" data-gogpchart style="width:auto;padding:0">'+esc(t('See the YWAM GP chart'))+' ›</button></p>';
}

/* ---------- team directory ---------- */
function teamHtml(){
  if(S.person) return personHtml();

  /* One campus at a time, via the toggle, matching the mockup — the directory
     used to stack both campuses stacked at once, which read as one long list
     rather than "which base am I looking at right now". Defaults to your own
     campus, since that's whose team you open this tab to see. */
  var mode = (S.teamMode==='game' && gameOn_()) ? 'game' : S.teamMode==='org' ? 'org' : (S.teamMode==='str' && gsOK() ? 'str' : (S.teamMode==='pers' && pOK() ? 'pers' : 'dir'));
  /* Besides the two campuses, every view has YWAM GP's leadership team and the
     Advisory Board (teamOrgScope_) — in Structure, YWAM GP is the whole chart. */
  var campus = S.teamCampus || (S.me && S.me.campus) || CAMPUSES[0].id;
  var cInfo = CAMPUSES.filter(function(c){ return c.id===campus; })[0];
  var here = S.roster.filter(function(p){ return p.campus===campus; });

  var h='<h2>'+esc(t('Team'))+' <small>· '+S.roster.length+' '+esc(t('staff'))+'</small></h2>'+
    mentorEntryHtml();
  h+='<div class="campusSeg teamModeSeg">'+
    '<button class="campusBtn'+(mode==='dir'?' on':'')+'" data-teammode="dir">👥 '+esc(t('Directory'))+'</button>'+
    (gameOn_()?'<button class="campusBtn'+(mode==='game'?' on':'')+'" data-teammode="game">🏆 '+esc(t('This week'))+'</button>':'')+
    '<button class="campusBtn'+(mode==='org'?' on':'')+'" data-teammode="org">🧭 '+esc(t('Structure'))+'</button>'+
    (gsOK()?'<button class="campusBtn'+(mode==='str'?' on':'')+'" data-teammode="str">💪 '+esc(t('Strengths'))+'</button>':'')+
    (pOK()?'<button class="campusBtn'+(mode==='pers'?' on':'')+'" data-teammode="pers">🧩 '+esc(t('Personalities'))+'</button>':'')+'</div>';
  if(mode==='game') return h+'<p class="sub">'+esc(t('Who is using the app this week: points for the small daily things, and days in a row.'))+'</p>'+gameTeamHtml_();
  h+='<p class="sub">'+esc(mode==='org' ? t('Departments and ministries, and who is in each this quarter.') :
    mode==='str' ? t('Who on the base has which strengths, from the Top 5s people have shared.') :
    mode==='pers' ? t('The team’s mix of personality types, from the types people have shared.') :
    t('Tap anyone to see their ministry and this week’s goals.'))+'</p>';

  h+='<div class="campusSeg teamScopeSeg">'+
    '<button class="campusBtn'+(campus==='ywamgp'?' on':'')+'" data-teamcampus="ywamgp">🌏 '+esc(t('YWAM GP'))+'</button>'+
    '<button class="campusBtn'+(campus==='board'?' on':'')+'" data-teamcampus="board">🛡️ '+esc(t('Advisory Board'))+'</button>'+
    CAMPUSES.map(function(c){
      return '<button class="campusBtn'+(campus===c.id?' on':'')+'" data-teamcampus="'+esc(c.id)+'">'+esc(t(c.name))+'</button>';
    }).join('')+'</div>';

  if(teamOrgScope_(campus) && !S.org){ orgLoad_(); return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>'; }
  if(campus==='board' && (mode==='org' || mode==='dir')) return h+orgBoardHtml_();
  if(mode==='org' && campus==='ywamgp') return h+ywamGpChartHtml_();
  if(mode==='dir' && campus==='ywamgp') return h+teamGpDirectoryHtml_();
  if(mode==='org') return h+orgStructureHtml_(campus);
  if(mode==='str') return h+teamStrengthsHtml_(campus);
  if(mode==='pers') return h+teamPersonalityHtml_(campus);

  h+='<h3>'+esc(t(cInfo?cInfo.name:campus))+' <small>· '+here.length+'</small></h3>';

  if(here.length){
    // group by department, then ministry inside it
    var byDept={};
    /* someone whose job is YWAM GP itself is on this campus's staff (they live here) under a heading of their own, last */
    var GPH='\uffffYWAM GP';
    here.forEach(function(p){ var k=gpHomeIs_(p) ? GPH : (p.dept||'—'); (byDept[k]=byDept[k]||[]).push(p); });
    Object.keys(byDept).sort().forEach(function(dept){
      var people=byDept[dept];
      if(dept===GPH){
        h+='<div class="deptBlock" id="dirGpHome"><div class="deptHead">🌏 '+esc(t('YWAM GP'))+'<span class="deptN">'+people.length+'</span></div>'+
          '<div class="minLabel">'+esc(t('Their job is YWAM GP itself. They live here, so they count in this campus’s staff.'))+'</div><div class="dir">';
        people.forEach(function(p){
          h+='<div class="dircard" data-person="'+esc(p.id)+'">'+(typeof xmasHat_==='function' ? xmasHat_(avatarHtml(p)) : avatarHtml(p))+'<div class="pname">'+esc(p.name)+'</div>'+
            '<div class="pmeta">'+esc(gpRolesOfPerson_(p.id).join(', '))+'</div>'+ptChipHtml(p)+'</div>';
        });
        h+='</div></div>'; return;
      }
      h+='<div class="deptBlock"><div class="deptHead">'+(MIN_EMOJI[dept]||'')+' '+esc(t(dept))+
         '<span class="deptN">'+people.length+'</span></div>';
      var byMin={};
      people.forEach(function(p){ (byMin[p.ministry||'']=byMin[p.ministry||'']||[]).push(p); });
      // named ministries first, "not set yet" last
      Object.keys(byMin).sort(function(a,b){ return a===''?1:(b===''?-1:(a<b?-1:1)); }).forEach(function(min){
        h+='<div class="minLabel">'+(min? (MIN_EMOJI[min]||'')+' '+esc(t(min)) : esc(t('Ministry not set yet')))+'</div>'+
           '<div class="dir">';
        byMin[min].forEach(function(p){
          h+='<div class="dircard" data-person="'+esc(p.id)+'">'+(typeof xmasHat_==='function' ? xmasHat_(avatarHtml(p)) : avatarHtml(p))+
             '<div class="pname">'+esc(p.name)+'</div>'+skTagHtml_(p, true)+
             (p.role?'<div class="pmeta">'+esc(t(p.role))+'</div>':'')+ptChipHtml(p)+'</div>';
        });
        h+='</div>';
      });
      h+='</div>';
    });
  } else {
    h+='<p class="sub">'+esc(t('No profiles yet.'))+'</p>';
  }
  return h;
}

/* --- one teammate, public view ---
   Deliberately thin: who they are, what they're working on this week, and how
   consistently they show up. Nothing the app treats as private appears here —
   the server sends an allowlist, so this page can't render what it never gets. */
function personHtml(){
  var d=S.person, p=d.staff;
  var h='<button class="linkbtn" id="personBack" style="text-align:left;text-decoration:none">← '+esc(t('Team'))+'</button>';
  h+='<div class="card"><div class="pcard">'+avatarHtml(p,'lg')+
    '<div><div class="pname">'+esc(p.name)+'</div>'+skTagHtml_(personOf(p.id)||p)+
    (orgTitleOf_(p) ? '<div class="pmeta orgPersonTitle">🧭 '+esc(orgTitleText_(orgTitleOf_(p)))+'</div>' : '')+
    ((S.org&&S.org.gp)||[]).filter(function(x){ return x.id===p.id; }).map(function(g){ return '<div class="pmeta orgPersonTitle">🌏 '+esc(gpRoleLabel_(g.gpRole))+'</div>'; }).join('')+   // every YWAM GP place they hold
    (function(){ var b=((S.org&&S.org.board)||[]).filter(function(x){ return x.staffId===p.id; })[0]; return b ? '<div class="pmeta orgPersonTitle">🛡️ '+esc(t(b.role))+' · '+esc(t('YWAM GP Advisory Board'))+'</div>' : ''; })()+
    (p.role?'<div class="pmeta">'+esc(t(p.role))+'</div>':'')+
    (gpHomeIs_(p) ? '<div class="pmeta" id="personGpHome">'+esc(gpHomeLine_(p))+'</div>' : '<div class="pmeta">'+esc(t(p.dept))+(p.ministry?' · '+esc(t(p.ministry)):'')+'</div>')+
    '<div class="pmeta">'+esc(gpHomeIs_(p) ? gpT('lives in {campus}',{campus:t(campusShort(p.campus))}) : t(campusName(p.campus)))+'</div></div></div>';
  var a=d.activity||{};
  if(a.daysLogged){
    h+='<div class="chips" style="margin-top:12px">'+
       '<span class="chip blue">'+a.weeksTracked+' '+esc(t('weeks tracked'))+'</span>'+
       (a.lastLogged?'<span class="chip blue">'+esc(t('last logged'))+' '+esc(a.lastLogged)+'</span>':'')+
       '</div>';
  }
  h+='<button class="libTally" id="personBooks">📚 '+esc(gpT('{n} books read',{n:d.booksRead||0}))+' · '+esc(t('Library'))+' →</button>';
  h+='</div>';
  h+=reqPersonCardHtml_(d);
  h+=personTypeCardHtml(d);
  h+=personGSCardHtml(d);
  if(d && d.apest && d.apest.length && typeof apestName_==='function') h+='<h3>🔥 '+esc(t('Fivefold gifts (APEST)'))+'</h3><div class="card" id="apPerson">'+d.apest.map(apestName_).map(esc).join(' · ')+'</div>';
  if(d && d.ennea && d.ennea.type && typeof enneaLine_==='function') h+='<h3>🔢 '+esc(t('Enneagram'))+'</h3><div class="card" id="enPerson">'+esc(enneaLine_(d.ennea))+'</div>';
  if(d && d.wenergy && d.wenergy.top && typeof weName_==='function') h+='<h3>⚡ '+esc(t('Energy at work'))+'</h3><div class="card" id="wePerson"><div><b>'+esc(t('Energy from'))+':</b> '+esc(d.wenergy.top.map(weName_).join(' · '))+'</div><div class="pmeta">🪫 '+esc(t('Drains'))+': '+esc(d.wenergy.low.map(weName_).join(' · '))+'</div></div>';

  var withGoals=(d.goals||[]).filter(function(g){ return g.items.some(function(i){return i.text;}); });
  h+='<h3>🗒️ '+esc(t('Weekly goals'))+'</h3>';
  if(!withGoals.length){
    h+='<div class="card"><p class="sub" style="margin:6px 0">'+
       esc(t('No goals written yet.'))+'</p></div>';
  } else {
    withGoals.forEach(function(g){
      h+='<div class="card"><div class="row" style="border:0;padding-top:0">'+
        '<span class="rowName">'+esc(t('Week'))+' '+g.week+'</span>'+
        '<span class="pctSm">'+(g.pct===null?'—':g.pct+'%')+'</span></div>';
      g.items.filter(function(i){return i.text;}).forEach(function(i){
        var ip=goalItemPct(i);
        h+='<div class="goalRow'+(ip>=100?' done':'')+'">'+ringHtml(ip)+
          '<div class="goalBody"><span class="goalText">'+esc(i.text)+'</span>'+
          (i.metricKey?'<div class="goalLink">📊 '+esc(t('moves'))+' '+esc(t(i.metricKey.split('|')[2]||''))+'</div>':'')+
          '</div></div>';
      });
      h+='</div>';
    });
  }
  /* Their rocks too — tapping a teammate should answer "what is this person working toward",
     not just "did they tick their boxes": their own rocks and their ministry's (every staff
     member can read every rock, so nothing here is private to them). */
  h+=rocksPersonHtml_(p);

  h+='<p class="hint">🔒 '+esc(t('Daily check-ins, health answers and anything private stay between this person and their mentor.'))+'</p>';
  return h;
}

/* Team's way into Mentorship — for anyone who mentors, has a mentor, or has
   something waiting. */
/* ---------- one relationship's 1-on-1 (Oct 2026, Uriah) ----------
   Each 1-on-1 belongs to one relationship — which of the two is the mentee says which —
   so when two people mentor each other, "You mentor Uriah" and "Your mentor: Uriah" each
   show their own. The line says, in words, who asked and what happens next; the one asked
   sets the day and time (that is the yes), and the other hears of it. */
function ooRelRow_(otherId, menteeId){
  return (S.oneOnOnes||[]).filter(function(o){ return o.otherId===otherId && o.menteeId===menteeId && ooOpen_(o); })[0] || null;
}
function ooPlaced_(o){
  if(o.menteeId===S.me.id) return o.otherId===S.me.mentorId && S.me.mentorStatus==='approved';
  return (S.mentees||[]).some(function(p){ return p.id===o.otherId && o.menteeId===p.id; });
}
function ooWhenNice_(w){
  var m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(w||'')); if(!m) return '';
  var d=new Date(+m[1], +m[2]-1, +m[3], +m[4], +m[5]);
  return d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { weekday:'short', day:'numeric', month:'short' })+', '+
    d.toLocaleTimeString(LANG==='km'?'km-KH':'en-US', { hour:'numeric', minute:'2-digit' });
}
function ooTimePickHtml_(id, accept, cur){
  var d=cur ? cur.slice(0,10) : '', tm=cur ? cur.slice(11,16) : '';
  return '<div class="ooTime"><input type="date" data-oodate="'+esc(id)+'" value="'+esc(d)+'" min="'+esc(todayStr())+'" aria-label="'+esc(t('Day'))+'">'+
    '<input type="time" data-ootime="'+esc(id)+'" value="'+esc(tm)+'" step="900" aria-label="'+esc(t('Time'))+'">'+
    '<button class="btn small" data-ooset="'+esc(id)+'"'+(accept?' data-ooaccept="1"':'')+'>'+esc(accept ? t('Set the time') : t('Save the time'))+'</button></div>';
}
function ooRelHtml_(o, otherId, name, as){
  var first=String(name||'').split(' ')[0], h='<div class="ooRel">';
  if(!o) return h+'<button class="btn ghost small mentorAct" data-request121="'+esc(otherId)+'" data-ooas="'+esc(as||'')+'">☕ '+esc(gpT('Ask {name} for a 1-on-1',{name:first}))+'</button></div>';
  if(o.status==='pending' && o.mine && ooSuggested_(o))
    return h+'<div class="ooLine">⏳ '+esc(gpT('You asked {name} for a 1-on-1 on {when} — waiting for them to say yes.',{name:first, when:ooWhenNice_(o.when)}))+'</div>'+
      '<button class="linkbtn inline" data-ooopen="'+esc(o.id)+'">'+esc(t('Open the 1-on-1'))+' ›</button></div>';
  if(o.status==='pending' && !o.mine && ooSuggested_(o))
    return h+'<div class="ooLine ooAskedLine">🔔 '+esc(gpT('{name} asked you for a 1-on-1.',{name:first}))+(o.note ? '<div class="pmeta">“'+esc(o.note)+'”</div>' : '')+'</div>'+
      ooSuggestTakeHtml_(o, first)+
      '<div class="ooActsRow"><button class="linkbtn inline" data-ooopen="'+esc(o.id)+'">'+esc(o.iMentor ? t('Read their check-in first') : t('Open the 1-on-1'))+' ›</button>'+
      '<button class="linkbtn inline" style="color:var(--faint)" data-121decline="'+esc(o.id)+'">'+esc(t('Can’t right now — decline'))+'</button></div></div>';
  if(o.status==='pending' && o.mine)
    return h+'<div class="ooLine">⏳ '+esc(gpT('You asked {name} for a 1-on-1 — waiting for them to set a time.',{name:first}))+'</div>'+
      '<button class="linkbtn inline" data-ooopen="'+esc(o.id)+'">'+esc(t('Open the 1-on-1'))+' ›</button></div>';
  if(o.status==='pending')
    return h+'<div class="ooLine ooAskedLine">🔔 '+esc(gpT('{name} asked you for a 1-on-1. Pick a day and time:',{name:first}))+(o.note ? '<div class="pmeta">“'+esc(o.note)+'”</div>' : '')+'</div>'+
      ooTimePickHtml_(o.id, true, '')+
      '<div class="ooActsRow"><button class="linkbtn inline" data-ooopen="'+esc(o.id)+'">'+esc(o.iMentor ? t('Read their check-in first') : t('Open the 1-on-1'))+' ›</button>'+
      '<button class="linkbtn inline" style="color:var(--faint)" data-121decline="'+esc(o.id)+'">'+esc(t('Can’t right now — decline'))+'</button></div></div>';
  /* accepted: the time, then the one next step — the check-in before, Begin on the day */
  if(o.when && S.ooTimeEdit!==o.id){
    var iMentor=o.menteeId!==S.me.id, step;
    if(iMentor) step='<div class="ooLine ooState">'+(o.prep ? '✓ '+esc(gpT('{name} answered the check-in',{name:first})) : '⏳ '+esc(gpT('Waiting for {name}’s check-in',{name:first})))+'</div>'+
      '<div class="ooActsRow"><button class="btn small" data-oobegin="'+esc(o.id)+'">▶ '+esc(o.notes || (o.followUps||[]).length ? t('Carry on the 1-on-1') : t('Begin 1-on-1'))+'</button>'+
      '<button class="linkbtn inline" data-ooopen="'+esc(o.id)+'">'+esc(t('Open'))+' ›</button>';
    else if(!o.prep) step='<div class="ooLine ooState">📝 '+esc(t('Answer your check-in before you meet'))+'</div>'+
      '<div class="ooActsRow"><button class="btn small" data-ooopen="'+esc(o.id)+'">📝 '+esc(t('Answer the check-in'))+'</button>';
    else step='<div class="ooLine ooState">✓ '+esc(t('Your check-in is in'))+'</div>'+
      '<div class="ooActsRow"><button class="btn ghost small" data-ooopen="'+esc(o.id)+'">☕ '+esc(t('Open the 1-on-1'))+'</button>';
    return h+'<div class="ooLine ooWhen">📅 <b>'+esc(ooWhenNice_(o.when))+'</b> <span class="pmeta">· '+esc(o.whenByMe ? t('you set it') : gpT('{name} set it',{name:first}))+'</span></div>'+
      step+'<button class="linkbtn inline" data-oochange="'+esc(o.id)+'">'+esc(t('Change the time'))+'</button></div></div>';
  }
  return h+'<div class="ooLine">'+esc(o.when ? t('Pick a new day and time:') : gpT('You and {name} agreed to meet — no time yet:',{name:first}))+'</div>'+ooTimePickHtml_(o.id, false, o.when)+
    '<button class="linkbtn inline" data-ooopen="'+esc(o.id)+'">'+esc(t('Open the 1-on-1'))+' ›</button></div>';
}
function mentorEntryHtml(){
  var waiting=mentorWaitingN_();
  if(!(S.mentees||[]).length && !S.me.mentorId && !waiting && !(S.stuMentor && S.stuMentor.students.length)) return '';
  return '<button class="btn'+(waiting?'':' ghost')+'" id="goMentor">🤝 '+esc(t('Mentorship'))+(waiting ? ' · '+esc(waiting===1 ? t('1 waiting') : gpT('{n} waiting',{n:waiting})) : '')+'</button>';
}

/* ---------- mentor ---------- */
function mentorHtml(){
  if(S.mentee){
    var m=S.mentee, wl=S.menteeLogs;
    var h='<button class="linkbtn" id="menteeBack" style="text-align:left;text-decoration:none">← '+esc(t('Mentorship'))+'</button>';
    h+='<div class="card"><div class="pcard">'+avatarHtml(m,'lg')+'<div><div class="pname">'+esc(m.name)+'</div>'+skTagHtml_(personOf(m.id)||m)+'<div class="pmeta">'+esc(m.dept)+(m.role?' · '+esc(m.role):'')+'</div></div></div></div>';
    h+='<div class="banner">🔒 Shared with you as '+esc(m.name.split(' ')[0])+'\u2019s mentor. Hold it with care and prayer — this is trust, not surveillance.</div>';
    if(S.menteeProfile && S.menteeProfile.debt) h+='<div class="banner">💰 Currently carrying staff debt.</div>';
    h+=supMentorCardHtml_(S.menteeSupport, m);
    h+=libMenteeHtml_(m);
    h+=ooMenteeSectionHtml_(m);
    h+=somdMenteeHtml_(m);   // their first 90 days (74-somd.js)
    h+=pipMenteeCardHtml_(m);   // a performance improvement plan (33-pip.js)

    /* Any week, not just the latest: a picker at the top, and every section
       below — check-in, habits, goals, daily logs — follows it. Opens on the
       newest week they checked in (or this week). */
    var yrNow=thisWeekYear(), wkNow=thisWeek();
    var logWeek=function(l){ return l.week ? Number(l.week) : isoWeekOf(new Date(String(l.date)+'T00:00:00')); };
    wl=(wl||[]).filter(function(l){ return !l.date || weekYearOf(new Date(String(l.date)+'T00:00:00'))===yrNow; });
    var ckWeeks=(S.menteeCheckins||[]).map(function(c){ return Number(c.week); });
    var anyWeeks=ckWeeks.concat(wl.map(logWeek)).concat((S.menteeGoals||[]).map(function(g){ return Number(g.week); })).filter(function(w){ return w>0; });
    var minWk=anyWeeks.length ? Math.min.apply(null, anyWeeks) : wkNow;
    if(!S.menteeWeek) S.menteeWeek = ckWeeks.length ? Math.max.apply(null, ckWeeks) : wkNow;
    S.menteeWeek=Math.max(Math.min(minWk, wkNow), Math.min(wkNow, S.menteeWeek));
    var W=S.menteeWeek;
    h+='<div class="weekNavRow mWeekNav" id="mWeekNav"><button class="weekArrow" id="mWeekPrev" aria-label="'+esc(t('Previous week'))+'"'+(W<=minWk?' disabled':'')+'>‹</button>'+
      '<div class="weekPill" id="mWeekPill">'+esc(t('Week'))+' '+W+(W===wkNow?' · '+esc(t('this week')):'')+'</div>'+
      '<button class="weekArrow" id="mWeekNext" aria-label="'+esc(t('Next week'))+'"'+(W>=wkNow?' disabled':'')+'>›</button></div>'+
      (ckWeeks.length && W!==Math.max.apply(null, ckWeeks) ? '<button class="linkbtn inline" id="mWeekLatest" style="display:block;margin:0 auto 8px">'+esc(t('Back to the latest check-in'))+'</button>' : '');

    /* Their weekly check-ins, by name. This is the one place a survey answer is
       attached to a person: the base average pools tokens and never sees a name,
       and choosing a mentor is what opens this view to that one person. Newest
       first, with the direction of travel — a mentor needs the trend more than
       any single week. */
    var mc=(S.menteeCheckins||[]).slice().sort(function(a,b){ return b.week-a.week; });
    h+='<h3>💚 '+esc(t('Their weekly check-ins'))+'</h3>';
    if(!mc.length){
      h+='<div class="card"><p class="sub" style="margin:6px 0">'+
         esc(t('No check-ins yet.'))+'</p></div>';
    } else {
      var latest=null, prior=null;
      mc.forEach(function(c){ if(Number(c.week)===W) latest=c; });
      mc.forEach(function(c){ if(!prior && Number(c.week)<W) prior=c; });
    }
    if(mc.length && !latest){
      h+='<div class="card"><p class="sub" style="margin:6px 0">'+esc(gpT('No check-in for week {n}.',{n:W}))+'</p></div>';
    }
    if(mc.length && latest){
      var lsc=compositeOf(latest), psc=prior?compositeOf(prior):null;
      h+='<div class="card"><div class="row" style="border:0;padding-top:0">'+
         '<span class="rowName"><strong>'+esc(t('Week'))+' '+latest.week+'</strong>'+
         '<div class="pmeta">'+esc(t(latest.source==='weekly'?'weekly check-in':'from daily logs'))+'</div></span>'+
         '<span class="pctBig">'+lsc.toFixed(1)+
           (psc!==null?trendBadge(pctChange(psc,lsc), true):'')+'</span></div>'+
         '<div class="bar"><div class="barFill'+(lsc>=8?' done':'')+'" style="width:'+Math.round(lsc*10)+'%"></div></div>';
      var yn=function(v){ return v?esc(t('Yes')):esc(t('No')); };
      var mt=function(id, hb, asPct){
        if(!prior) return '';
        var a=Number(prior[id]), b=Number(latest[id]);
        if(isNaN(a)||isNaN(b)) return '';
        if(asPct) return a===b ? trendBadge(0,hb) : trendBadge(b>a?100:-100, hb);
        return trendBadge(pctChange(a,b), hb);
      };
      [['lonely','Loneliness (avg)',false,'/10'],['clarity','Clarity (avg)',true,'/10'],
       ['growth','Growth (avg)',true,'/10'],['langHours','Language hours',true,'']].forEach(function(q){
        var v=latest[q[0]];
        h+='<div class="row"><span class="rowName">'+esc(t(q[1]))+'</span><span class="rowVal">'+
           ((v===null||v===undefined)?'—':v+q[3])+mt(q[0],q[2],false)+'</span></div>';
      });
      [['porn','Looked at porn',false],['oneOnOne','Had a one-on-one',true],
       ['exercise','Exercised 3+ days',true],['quietTime','Regular quiet time',true],
       ['sharedFaith','Shared my faith',true],['sabbath','Sabbath / rest',true],
       ['debt','Have staff debt',false]].forEach(function(q){
        h+='<div class="row"><span class="rowName">'+esc(t(q[1]))+'</span><span class="rowVal">'+
           yn(latest[q[0]])+mt(q[0],q[2],true)+'</span></div>';
      });
      h+='</div>';
    }
    if(mc.length>1){
      h+='<div class="card"><div class="pmeta" style="margin:0 0 4px">'+esc(t('Every week — tap one to look at it'))+'</div>';
      mc.forEach(function(c,i){
        var sc=compositeOf(c), older=mc[i+1]?compositeOf(mc[i+1]):null;
        h+='<button class="row mWeekRow'+(Number(c.week)===W?' on':'')+'" data-mweek="'+c.week+'"><span class="rowName">'+esc(t('Week'))+' '+c.week+'</span>'+
           '<span class="pctSm">'+sc.toFixed(1)+
             (older!==null?trendBadge(pctChange(older,sc), true):'')+'</span></button>';
      });
      h+='</div>';
    }

    // Trajectory beats a compliance grid: last 7 days against the 7 before, so
    // you see direction rather than policing individual days.
    var menteeHabits=S.menteeHabits||[];
    if(menteeHabits.length){
      var recent=wl.filter(function(l){ return logWeek(l)===W; }), prior=wl.filter(function(l){ return logWeek(l)===W-1; });
      var cnt=function(rows,id){ var n=0; rows.forEach(function(l){ if(l.habits&&l.habits[id]) n++; }); return n; };
      h+='<h3>'+esc(gpT('{name}’s habits',{name:m.name.split(' ')[0]}))+' · '+esc(t('Week'))+' '+W+'</h3><div class="card">';
      menteeHabits.forEach(function(hb){
        var meta=habitMeta(hb);
        var a=cnt(recent,hb.id), b=cnt(prior,hb.id), per=(hb.days&&hb.days.length)?hb.days.length:7;
        var arrow = !prior.length ? '' :
          (a>b?' <span class="trend up">▲</span>':(a<b?' <span class="trend down">▼</span>':' <span class="trend flat">–</span>'));
        h+='<div class="row"><span class="rowName">'+meta.icon+' '+esc(t(meta.label))+
          '<div class="pmeta">'+(prior.length?esc(gpT('week {n}',{n:W-1}))+': '+b:esc(t('no data the week before')))+'</div></span>'+
          '<span class="pctSm">'+a+'/'+per+arrow+'</span></div>';
      });
      h+='</div>';
    }

    // weekly goals + how they're tracking against them
    var mg=(S.menteeGoals||[]).filter(function(g){ return g.items.some(function(i){return i.text;}); });
    h+='<h3>🎯 Weekly goals</h3>';
    if(!mg.length){
      h+='<div class="card"><p class="sub" style="margin:6px 0">'+esc(t('No goals written yet.'))+'</p></div>';
    } else {
      var scored=mg.filter(function(g){ return g.pct!==null; });
      var avg=scored.length ? Math.round(scored.reduce(function(a,g){return a+g.pct;},0)/scored.length) : null;
      h+='<div class="card"><div class="row" style="border:0;padding-top:0"><span class="rowName">Goals completed'+
        '<div class="pmeta">across '+mg.length+' week'+(mg.length===1?'':'s')+'</div></span>'+
        '<span class="pctBig">'+(avg===null?'—':avg+'%')+'</span></div>';
      h+='<div class="bar"><div class="barFill'+(avg>=100?' done':'')+'" style="width:'+(avg||0)+'%"></div></div></div>';
      var gw=mg.filter(function(g){ return Number(g.week)===W; });
      if(!gw.length) h+='<div class="card"><p class="sub" style="margin:6px 0">'+esc(gpT('No goals written for week {n}.',{n:W}))+'</p></div>';
      gw.forEach(function(g){
        h+='<div class="card"><div class="row" style="border:0;padding-top:0"><span class="rowName">Week '+g.week+'</span>'+
          '<span class="pctSm">'+(g.pct===null?'—':g.pct+'%')+'</span></div>';
        g.items.filter(function(i){return i.text;}).forEach(function(i){
          var mp=goalItemPct(i);
          h+='<div class="goalRow'+(mp>=100?' done':'')+'">'+ringHtml(mp)+
            '<div class="goalBody"><span class="goalText">'+esc(i.text)+'</span></div></div>';
        });
        h+='</div>';
      });
    }

    var wkLogs=wl.filter(function(l){ return logWeek(l)===W; });
    h+='<h3>'+esc(t('Daily logs'))+' · '+esc(t('Week'))+' '+W+'</h3><div class="card">';
    if(!wkLogs.length) h+='<p class="sub" style="margin:6px 0">'+esc(gpT('No daily logs for week {n}.',{n:W}))+'</p>';
    wkLogs.forEach(function(l){
      var flags=[];
      if(l.lonely!=null) flags.push('lonely '+l.lonely+'/10');
      if(l.porn) flags.push('⚠ porn');
      if(l.quietTime) flags.push('quiet time');
      if(l.workout) flags.push('workout');
      h+='<div class="row"><span class="rowName">'+esc(l.date)+'<div class="pmeta">'+(flags.join(' · ')||'—')+'</div></span></div>';
    });
    h+='</div>';

    /* A mentor relationship is consent to see everything below too — the
       ministry numbers they log, their annual goals, and their leave
       history — read-only, since none of this is the mentor's to edit. */
    var mmin=S.menteeMinistry;
    if(mmin && mmin.ministry){
      var mMetrics=metricsFor(mmin.campus, mmin.dept, mmin.ministry);
      if(mMetrics.length){
        h+='<h3>📊 '+esc(t(mmin.ministry))+'</h3><div class="card">';
        mMetrics.forEach(function(metric){
          var mode=modeOf(metric);
          var wks=mmin.entries[metric]||{};
          var agg=aggregate(wks, mode);
          h+='<div class="row"><span class="rowName">'+esc(t(metric))+'</span>'+
            '<span class="pctSm">'+fmt(agg, metric)+'</span></div>';
        });
        h+='</div>';
      }
    }

    var msmart=(S.menteeSmart||[]).filter(function(g){ return Number(g.year)===new Date().getFullYear(); });
    if(msmart.length){
      h+='<h3>'+esc(t('Annual Goals · SMART'))+'</h3><div class="card">';
      msmart.forEach(function(g){
        h+='<div class="smartGoal"><div class="smartTitle">'+esc(g.title)+'</div>'+
          (g.meta?'<div class="smartMeta">'+esc(g.meta)+'</div>':'')+
          '<div class="bar"><div class="barFill'+(g.pct>=100?' done':'')+'" style="width:'+g.pct+'%"></div></div>'+
          '<div class="smartActions"><span class="smartPct">'+esc(smartProgressLine_(g))+'</span></div></div>';
      });
      h+='</div>';
    }

    var mtrips=S.menteeTrips;
    if(mtrips && mtrips.trips && mtrips.trips.length){
      h+='<h3>'+esc(t('Leave Request'))+'</h3><div class="card">';
      mtrips.trips.slice(0,10).forEach(function(r){
        var pillCls = r.status==='declined'?'denied':(r.status==='approved'||r.status==='noted')?'approved':'pending';
        var pillLabel = r.status==='declined'?t('Denied'):r.status==='approved'?t('Approved'):r.status==='noted'?t('Noted'):t('Pending');
        h+='<div class="histRow"><div class="histTop"><span class="histType">'+esc(t(leaveTypeLabel_(r.type)))+'</span>'+
          '<span class="pill '+pillCls+'">'+esc(pillLabel)+'</span></div>'+
          '<div class="histDates">'+esc(r.from)+(r.to!==r.from?' → '+esc(r.to):'')+' · '+esc(gpT('{n} work days',{n:r.workDays}))+'</div></div>';
      });
      h+='</div>';
    }
    return h;
  }
  /* The Mentorship page (Oct 2026, Uriah): everything about mentoring in one
     place — what is waiting on you, the people you mentor (tap one for their
     page and every 1-on-1 you've had), your own mentor, and what's coming up. */
  var h='<h2>🤝 '+esc(t('Mentorship'))+'</h2><p class="sub" style="margin-bottom:6px">'+esc(t('Who you mentor and who mentors you, each with their next 1-on-1.'))+'</p>'+pipMineTopHtml_()+ooHowHtml_();

  /* 1-on-1 requests sit with their person below (Oct 2026, Uriah: "I'm mentoring Uriah and he's
     mentoring me — I don't know who asked whom"). Only one that has no place there any more
     (the pair has since changed) is listed here. */
  var incoming=(S.oneOnOnes||[]).filter(function(o){ return !o.mine && o.status==='pending' && !ooPlaced_(o); });
  if(incoming.length){
    h+='<h3>🔔 '+esc(t('Asking you for a 1-on-1'))+' <small>· '+incoming.length+'</small></h3><div class="card">';
    incoming.forEach(function(o){
      h+='<div class="row ooAsked"><span class="rowName">'+esc(ooAskedYouText_(o))+(o.note?'<div class="pmeta">“'+esc(o.note)+'”</div>':'')+'</span>'+
        '<span class="chips" style="margin:0"><button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-121accept="'+esc(o.id)+'">'+esc(t('Accept'))+'</button>'+
        '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px;color:var(--faint)" data-121decline="'+esc(o.id)+'">'+esc(t('Decline'))+'</button></span></div>';
    });
    h+='</div>';
  }

  /* Trips waiting on you as mentor. Sits above mentee requests because it's
     time-sensitive — someone is asking about days that are coming up. */
  if(S.tripRequests && S.tripRequests.length){
    h+='<h3>'+esc(t('Away requests'))+' <small>· '+S.tripRequests.length+'</small></h3>'+
       '<p class="sub">'+esc(t('People you mentor letting you know they’ll be off campus.'))+'</p>';
    S.tripRequests.forEach(function(r){
      h+='<div class="card"><div class="row" style="border:0;padding-top:0">'+
        '<span class="rowName"><strong>'+esc(r.name)+'</strong>'+
        '<div class="pmeta">'+esc(r.from)+(r.to!==r.from?' → '+esc(r.to):'')+' · '+
          esc(t(leaveTypeLabel_(r.type)))+(r.reason?' · '+esc(r.reason):'')+'</div>'+
        (r.coverage?'<div class="pmeta">“'+esc(r.coverage)+'”</div>':'')+
        '</span><span class="pctSm">'+esc(gpT('{n} work days',{n:r.workDays}))+'</span></div>'+
        '<div style="display:flex;gap:8px;margin-top:10px">'+
        '<button class="btn" style="margin:0;padding:9px 4px;font-size:13px" data-trok="'+esc(r.id)+'">'+esc(t('Approve'))+'</button>'+
        '<button class="btn ghost" style="margin:0;padding:9px 4px;font-size:13px" data-trno="'+esc(r.id)+'">'+esc(t('Not yet'))+'</button>'+
        '</div></div>';
    });
  }

  if(S.mentorRequests && S.mentorRequests.length){
    h+='<h3>'+esc(t('Asking you to be their mentor'))+' <small>· '+S.mentorRequests.length+'</small></h3>'+
      '<p class="sub">'+esc(t('These people chose you as their mentor. Accepting gives you access to their private check-ins — decline if that’s not a fit.'))+'</p><div class="dir">';
    S.mentorRequests.forEach(function(p){
      h+='<div class="dircard" style="cursor:default">'+avatarHtml(p)+'<div class="pname">'+esc(p.name)+'</div><div class="pmeta">'+esc(t(p.dept))+'</div>'+
        '<div style="display:flex;gap:6px;margin-top:10px"><button class="btn" style="margin:0;padding:8px 4px;font-size:13px" data-accept="'+esc(p.id)+'">'+esc(t('Accept'))+'</button>'+
        '<button class="btn ghost" style="margin:0;padding:8px 4px;font-size:13px" data-decline="'+esc(p.id)+'">'+esc(t('Decline'))+'</button></div></div>';
    });
    h+='</div>';
  }


  /* students who chose them (Leadership Development, Oct 2026): accept or decline; then their names */
  var SM=S.stuMentor;
  if(SM && (SM.requests.length || SM.students.length)){
    h+='<h3>🎓 '+esc(t('Students'))+' <small>· '+SM.students.length+'</small></h3><div class="card" id="stuMentorStaff">';
    SM.requests.forEach(function(x){
      h+='<div class="row"><span class="rowName">'+esc(gpT('{name}, a student, asked you to be their mentor',{name:x.name}))+'</span>'+
        '<span class="chips" style="margin:0"><button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-stuaccept="'+esc(x.id)+'">'+esc(t('Accept'))+'</button>'+
        '<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px;color:var(--faint)" data-studecline="'+esc(x.id)+'">'+esc(t('Decline'))+'</button></span></div>';
    });
    SM.students.forEach(function(x){ h+='<div class="mentorBlock" style="padding:6px 0">'+avatarHtml({name:x.name},'sm')+'<div style="flex:1"><div class="mentorName">'+esc(x.name)+'</div><div class="mentorMeta">'+esc(t('Student'))+'</div></div></div>'; });
    h+='</div>';
  }

  /* the people you mentor — each with their 1-on-1, whoever asked */
  h+='<h3>👥 '+esc(t('You mentor'))+' <small>· '+(S.mentees||[]).length+'</small></h3>';
  if((S.mentees||[]).length){
    h+='<p class="sub">'+esc(t('Tap a name for their page and every 1-on-1 you’ve had. You can see their private check-ins — hold them with care.'))+'</p><div class="card mentorList">';
    S.mentees.forEach(function(p){
      var o=ooRelRow_(p.id, p.id);
      h+='<div class="mentorRow'+(o && o.status==='pending' && !o.mine ? ' ooWaiting' : '')+'" id="mentee-'+esc(p.id)+'"><button class="mentorRowMain" data-mentee="'+esc(p.id)+'">'+avatarHtml(p,'sm')+
        '<span class="mentorRowTxt"><span class="mentorName">'+esc(p.name)+'</span><span class="mentorMeta">'+esc(t(p.ministry||p.dept||''))+'</span>'+ooMonthHtml_(p.id)+ooTheirsLineHtml_(p.id)+'</span><span class="ooChev">›</span></button>'+
        ooRelHtml_(o, p.id, p.name, 'mentor')+'</div>';
    });
    h+='</div>';
  } else h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('Nobody has chosen you as their mentor yet.'))+'</p></div>';
  h+=pipLeadListHtml_();   // improvement plans I lead (33-pip.js)

  /* your own mentor */
  h+='<h3>🧭 '+esc(t('Your mentor'))+'</h3>';
  if(S.me.mentorId){
    var mm=personOf(S.me.mentorId), mName=mm ? mm.name : nameOf(S.me.mentorId), mFirst=String(mName||'').split(' ')[0];
    var mine=ooPairRows_(S.me.id).filter(function(o){ return o.status==='held'; });
    var myO=ooRelRow_(S.me.mentorId, S.me.id);
    h+='<div class="card'+(myO && myO.status==='pending' && !myO.mine ? ' ooWaiting' : '')+'" id="myMentorCard"><div class="mentorBlock" style="padding-bottom:6px">'+avatarHtml(mm||{name:mName},'sm')+
      '<div style="flex:1"><div class="mentorName">'+esc(mName)+'</div><div class="mentorMeta">'+esc(t(mm?(mm.ministry||mm.dept||''):''))+'</div>'+ooMonthHtml_(S.me.id)+'</div></div>'+
      (S.me.mentorStatus && S.me.mentorStatus!=='approved' ? '<p class="sub" style="margin:0 0 8px">⏳ '+esc(gpT('Waiting for {name} to accept being your mentor.',{name:mFirst}))+'</p>'
        : ooRelHtml_(myO, S.me.mentorId, mName, 'mentee'));
    if(mine.length) h+='<div class="mentorLabel" style="margin-top:12px">'+esc(gpT('Your 1-on-1s with {name}',{name:mFirst}))+'</div>'+mine.slice(0,5).map(ooHistRowHtml_).join('');
    h+='</div>';
  } else h+='<div class="card"><p class="sub" style="margin:0 0 8px">'+esc(t('No mentor set yet. Choose one in your profile — they’ll see your private check-ins and meet with you.'))+'</p><button class="btn ghost" style="margin:0" id="mentorPickProfile">'+esc(t('Choose a mentor'))+'</button></div>';
  return h;
}

/* ---------- profile ---------- */
/* '' means auto — no attribute on <html>, so the CSS media query decides. The
   same key is read in <head> on all three pages before anything paints. */
function savedTheme(){
  var v = lsGet('gp-theme');
  return (v === 'light' || v === 'dark') ? v : '';
}
function applyTheme(v){
  if(v === 'light' || v === 'dark'){
    document.documentElement.setAttribute('data-theme', v);
    lsSet('gp-theme', v);
  } else {
    document.documentElement.removeAttribute('data-theme');
    lsDel('gp-theme');
  }
  if(typeof gpThemeColor_==='function') gpThemeColor_(v);
}

/* Every position you hold, together: your campus role, the ministries you lead, your
   YWAM GP places and your seat on the Advisory Board. The campus role is yours to change
   below; the YWAM GP and board places an admin sets, on your account (Admin → Positions). */
/* The main department and ministry are yours to change (Dec 2026, Uriah: "take off the lock"); campus and other ministries an admin or the
   quarter's structure sets, so they show here to read. A move into Campus Leadership waits for an admin (updateProfile). */
function profPlaceLocked_(){ return !(S.me && S.me.setupTodo); }
function profPlaceHtml_(){
  var c=(CAMPUSES.filter(function(x){ return x.id===S.me.campus; })[0]||{}).name||S.me.campus||'—';
  var others=(S.me.ministries||[]).map(function(k){ var p=String(k).split('|'); return t(p[1]||p[0]); });
  var row=function(label, val, id){ return '<div class="profPlaceRow"'+(id?' id="'+id+'"':'')+'><span class="profPlaceK">'+esc(label)+'</span><b>'+esc(val||'—')+'</b></div>'; };
  return '<div class="profPlace" id="profPlace">'+cltRequestBannerHtml_()+
    row(t('Campus'), c, 'profPlaceCampus')+
    (gpHomeIs_(S.me) ? '<p class="hint" id="profGpHome" style="margin:6px 0 0">🌏 '+esc(gpT('{where}. Your job is YWAM GP itself, so there is no campus ministry to choose. An admin sets this on your account.',{where:gpHomeLine_(S.me)}))+'</p>' :
      '<input type="hidden" id="p_campus" value="'+esc(S.me.campus||'')+'"><label class="f">'+esc(t('Main department'))+'</label><select id="p_dept">'+(deptsFor(S.me.campus).indexOf(S.me.dept)>-1 ? '' : '<option value="">'+esc(t('— choose —'))+'</option>')+
        deptsFor(S.me.campus).map(function(d){ return '<option value="'+esc(d)+'"'+(S.me.dept===d?' selected':'')+'>'+esc(t(d))+'</option>'; }).join('')+'</select>'+
      '<label class="f">'+esc(t('Main ministry'))+'</label><select id="p_ministry"></select><div class="hint">'+esc(t('The one My Ministry opens on.'))+'</div>'+
      (others.length ? row(t('Other ministries'), others.join(' · '), 'profPlaceOthers') : ''))+
    '<p class="hint" id="profPlaceHint" style="margin:8px 0 0">'+esc(gpHomeIs_(S.me) ? t('An admin sets your campus.') : t('Moving into Campus Leadership, Finances or a school waits for an admin’s yes. An admin sets your campus and any other ministries.'))+'</p></div>';
}
function myPositionsHtml_(){
  var me=S.me, O=S.org||{}, rows=[];
  var title=orgTitleOf_(me);
  if(gpHomeIs_(me)) rows.push(['🌏', t('YWAM GP'), gpT('Your job is YWAM GP itself. You are on {campus}’s staff, where you live.',{campus:t(campusName(me.campus))}), 'myPosGpHome']);
  else rows.push(['🧭', title ? orgTitleText_(title) : (t(me.ministry||me.dept||'')), t(campusName(me.campus))]);
  /* in more than one ministry: which is the main one, and the others — said plainly (Nov 2026) */
  var others=(me.ministries||[]).map(function(k){ return String(k).split('|'); }).filter(function(x){ return x.length===2 && x[1] && !(x[0]===me.dept && x[1]===me.ministry); });
  if(others.length) rows.push(['🤝', gpT('Main: {main}',{main:title ? orgTitleText_(title) : t(me.ministry||me.dept||'')}), gpT('Also: {list}',{list:others.map(function(x){ return t(x[1]); }).join(' · ')}), 'myPosMin']);
  (me.leads||[]).forEach(function(k){ var x=k.split('|'); rows.push(['👑', gpT('Leads {ministry}',{ministry:t(x[1]||'')}), t(x[0]||'')]); });
  (O.gp||[]).filter(function(g){ return g.id===me.id; }).forEach(function(g){ rows.push(['🌏', gpRoleLabel_(g.gpRole), t('YWAM GP leadership team')]); });
  (O.board||[]).filter(function(b){ return b.staffId===me.id; }).forEach(function(b){ rows.push(['🛡️', t(b.role), t('YWAM GP Advisory Board')]); });
  return '<div class="card"><div class="goalCardTitle" style="margin-bottom:4px">'+esc(t('My positions'))+'</div>'+
    rows.map(function(r){ return '<div class="myPos"'+(r[3]?' id="'+r[3]+'"':'')+'><span>'+r[0]+'</span><span><b>'+esc(r[1])+'</b><small>'+esc(r[2])+'</small></span></div>'; }).join('')+
    '<p class="hint" style="margin:6px 0 0">'+esc(t('Your campus role you change below. YWAM GP places and the Advisory Board are set by an admin, on your account.'))+'</p></div>';
}
/* ---------- Install this app (Profile & settings, Nov 2026) ----------
   Uriah: an "install this app" button here. The bar under the header (gpInstallPrompt in
   rollup.js) goes for good once its ✕ is tapped, and then there was no way back to it; this
   card stays until the app is installed — opened from the Home Screen it isn't shown at all.
   Where the browser offers its own install prompt (Chrome and Edge on Android and computers)
   the button opens that; elsewhere it shows the steps: on an iPhone or iPad, Share → Add to
   Home Screen; anywhere else, the browser's menu → Install app / Add to Home screen. */
var _gpInstallEvt=null, _gpInstalled=false;
window.addEventListener('beforeinstallprompt', function(e){
  if(gpTasksApp_()) return;   // GP Tasks has its own (12-tasks.js)
  e.preventDefault(); _gpInstallEvt=e;
  if(S.me && S.view==='profile') render();
});
window.addEventListener('appinstalled', function(){ _gpInstalled=true; _gpInstallEvt=null; if(S.me && S.view==='profile') render(); });
function gpStandalone_(){ try { return !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone===true); } catch(e){ return false; } }
function gpIOS_(){ var ua=navigator.userAgent||''; return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints>1); }
function gpInstallCardHtml_(){
  if(gpStandalone_() || gpTasksApp_()) return '';
  if(_gpInstalled) return '<div class="card profInstall"><p class="sub" style="margin:0">✓ '+esc(t('Installed — open YWAM GP from your Home Screen.'))+'</p></div>';
  var h='<button class="card profMyc" id="profInstall"><span class="profMycIc">📲</span><span class="profMycTxt"><b>'+esc(t('Install this app'))+'</b>'+
    '<span class="pmeta">'+esc(t('Open YWAM GP from your Home Screen, full screen, like any other app.'))+'</span></span><span class="profMycGo">'+(S.installHelp?'⌄':'›')+'</span></button>';
  if(S.installHelp && !_gpInstallEvt){
    h+='<div class="card profInstallHelp" id="profInstallHelp">'+(gpIOS_() ?
      '<ol class="installSteps"><li>'+esc(t('Tap the Share button — the square with an arrow pointing up (at the bottom of Safari, or by the address bar).'))+'</li>'+
        '<li>'+esc(t('Scroll down and tap “Add to Home Screen”.'))+'</li><li>'+esc(t('Tap “Add”. YWAM GP is now on your Home Screen.'))+'</li></ol>' :
      '<ol class="installSteps"><li>'+esc(t('Open your browser’s menu — the ⋮ at the top right.'))+'</li>'+
        '<li>'+esc(t('Tap “Install app” or “Add to Home screen”.'))+'</li><li>'+esc(t('Tap “Install”. YWAM GP is now on your Home Screen.'))+'</li></ol>')+
      '</div>';
  }
  return h;
}
/* ---------- Connect Claude (Dec 2026, Uriah; the connector, 1 Jan 2027: "how do I have my friends just add the Claude connector") ----------
   One address to paste into Claude (Settings → Connectors → Add custom connector): Claude opens connect.html, they sign in and tap Allow.
   Each Claude let in is a line here with its own Turn off (S.me.mcp, connectOff). Under a fold, the older personal key (claudeKeyMake):
   only for a Claude Code session, which can keep a key in its own secure form. Neither can change a sign-in or anyone's account. */
function claudeUrl_(){ return location.origin+'/mcp'; }
function claudeCardHtml_(){
  if(!S.me || S.student || S.guest || S.board || S.demo || (typeof gpTasksApp_==='function' && gpTasksApp_())) return '';
  var C=S.me.claude||{ on:false }, M=S.me.mcp||[], h='<div class="card" id="claudeCard"><h3 style="margin-top:0">🤖 '+esc(t('Connect Claude'))+'</h3>';
  h+='<p class="sub" style="margin:0 0 8px">'+esc(t('Work in the app by talking to Claude: see and change projects, tasks and rocks. It can do only what you can do, it deletes nothing, and it can’t change your sign-in.'))+'</p>';
  M.forEach(function(x){ h+='<div class="claudeOn" data-claudeconn="'+esc(x.id)+'"><span>✅ '+esc(gpT('{app} · connected {date}',{ app:x.client||'', date:String(x.at||'').slice(0,10) }))+'</span><button class="btn ghost" data-claudeconnoff="'+esc(x.id)+'">'+esc(t('Turn it off'))+'</button></div>'; });
  h+='<details id="claudeHow"'+(M.length?'':' open')+'><summary>'+esc(M.length?t('Connect another Claude'):t('How to connect'))+'</summary>'+
    '<label class="f">'+esc(t('1. Copy this address'))+'</label><input type="text" id="claudeUrl" readonly value="'+esc(claudeUrl_())+'"><button class="btn" id="claudeUrlCopy">'+esc(t('Copy the address'))+'</button>'+
    '<p>'+esc(t('2. Open claude.ai in a browser and sign in to Claude. Go to Settings → Connectors → Add custom connector.'))+'</p><a class="btn ghost" id="claudeOpen" href="https://claude.ai/customize/connectors" target="_blank" rel="noopener">'+esc(t('Open Claude’s connectors'))+'</a>'+
    '<p>'+esc(t('3. Name it YWAM GP, paste the address, and tap Add. Then tap Connect.'))+'</p>'+
    '<p>'+esc(t('4. Sign in to the app and tap Allow. Now ask Claude, for example: “What are my tasks this week?”'))+'</p><button class="btn ghost" id="claudeSend">'+esc(t('Send these steps to a teammate'))+'</button></details>';
  h+='<details id="claudeKeyFold"'+(S.claudeNewKey?' open':'')+'><summary>'+esc(t('For Claude Code: a key instead'))+'</summary>';
  if(S.claudeNewKey){
    h+='<p><b>'+esc(t('Your key — copy it now, it won’t be shown again:'))+'</b></p><input type="text" id="claudeKeyOut" readonly value="'+esc(S.claudeNewKey)+'" style="font-family:monospace">'+
      '<div class="btnRow"><button class="btn" id="claudeCopy">'+esc(t('Copy'))+'</button><button class="btn ghost" id="claudeDone">'+esc(t('Done'))+'</button></div>'+
      '<p class="hint">'+esc(t('The key is like a password. Put it only in Claude Code’s own secure form for this site, never in a chat or a message.'))+'</p>';
  } else if(C.on){
    h+='<p id="claudeOn">✅ '+esc(gpT('Connected since {date}',{ date:String(C.at||'').slice(0,10) }))+'</p>'+
      '<div class="btnRow"><button class="btn ghost" id="claudeOff">'+esc(t('Turn it off'))+'</button><button class="btn ghost" id="claudeMake">'+esc(t('Make a new key'))+'</button></div>';
  } else h+='<p class="hint">'+esc(t('Most people don’t need this. It is for people who write code with Claude.'))+'</p><button class="btn ghost" id="claudeMake">'+esc(t('Make my key'))+'</button>';
  return h+'</details></div>';
}
function bindClaudeCard_(){
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('claudeUrlCopy', function(){ gpCopyText_(claudeUrl_()); showMsg(t('Copied')); });
  on('claudeUrl', function(){ this.select(); });
  on('claudeSend', function(){   // the same four steps as words: nothing of mine is in them, each person signs in as themselves
    var x=t('Connect Claude to the YWAM GP app')+'\n\n'+t('1. Copy this address')+': '+claudeUrl_()+'\n'+t('2. Open claude.ai in a browser and sign in to Claude. Go to Settings → Connectors → Add custom connector.')+'\n'+
      t('3. Name it YWAM GP, paste the address, and tap Add. Then tap Connect.')+'\n'+t('4. Sign in to the app and tap Allow. Now ask Claude, for example: “What are my tasks this week?”');
    if(navigator.share) navigator.share({ text:x }).catch(function(){}); else { gpCopyText_(x); showMsg(t('Copied')); }
  });
  document.querySelectorAll('[data-claudeconnoff]').forEach(function(b){ b.onclick=function(){ if(S.busy) return; if(!gpAsk_(t('Turn off Connect Claude? Claude stops being able to work in the app for you straight away.'))) return;
    S.busy=true; run('connectOff',[S.auth.user,S.auth.pin,b.getAttribute('data-claudeconnoff')], function(r){ S.busy=false; if(r && r.ok){ S.me.mcp=r.mcp; showMsg(t('Turned off')); } else showMsg(t('Could not save')); render(); },
      function(){ S.busy=false; showMsg(t('No connection — try again when you are online.')); }); }; });
  on('claudeMake', function(){ if(S.busy) return;
    if(S.me.claude && S.me.claude.on && !gpAsk_(t('Make a new key? The old one stops working.'))) return;
    S.busy=true; run('claudeKeyMake',[S.auth.user,S.auth.pin], function(r){ S.busy=false; if(r && r.ok){ S.claudeNewKey=r.key; S.me.claude=r.claude; } else showMsg(t('Could not save')); render(); },
      function(){ S.busy=false; showMsg(t('No connection — try again when you are online.')); }); });
  on('claudeCopy', function(){ gpCopyText_(S.claudeNewKey||''); showMsg(t('Copied')); });
  on('claudeDone', function(){ S.claudeNewKey=null; render(); });
  on('claudeOff', function(){ if(S.busy) return; if(!gpAsk_(t('Turn off Connect Claude? Claude stops being able to work in the app for you straight away.'))) return;
    S.busy=true; run('claudeKeyOff',[S.auth.user,S.auth.pin], function(r){ S.busy=false; if(r && r.ok){ S.me.claude=r.claude; showMsg(t('Turned off')); } else showMsg(t('Could not save')); render(); },
      function(){ S.busy=false; showMsg(t('No connection — try again when you are online.')); }); });
}
function bindInstallCard_(){
  var b=document.getElementById('profInstall'); if(!b) return;
  b.onclick=function(){
    gpTap();
    if(_gpInstallEvt){
      var ev=_gpInstallEvt;
      try {
        ev.prompt();
        ev.userChoice.then(function(c){ _gpInstallEvt=null; if(c && c.outcome==='accepted'){ _gpInstalled=true; showMsg(t('Installed')); } render(); }, function(){});
      } catch(e){ _gpInstallEvt=null; S.installHelp=true; render(); }
      return;
    }
    S.installHelp=!S.installHelp; render();
  };
}
function profileHtml(){
  var p=S.profile||{};
  var opts=S.roster.filter(function(x){return x.id!==S.me.id;}).map(function(x){
    return '<option value="'+esc(x.id)+'"'+(S.me.mentorId===x.id?' selected':'')+'>'+esc(x.name)+' · '+esc(x.dept)+'</option>';
  }).join('');
  var h='<h2>'+esc(t('Profile & settings'))+'</h2>';
  /* your photo leads the page */
  h+='<div class="card"><div class="pcard">'+avatarHtml(S.me,'lg')+
     '<div><button class="btn ghost" id="photoBtn" style="width:auto;margin:0;padding:9px 14px">'+esc(S.me.photo?t('Change photo'):t('Add photo'))+'</button>'+
     '<input type="file" accept="image/*" id="photoInput" style="display:none"></div></div>'+
     '<button class="libTally" id="profBooks">📚 '+esc(gpT('{n} books read',{n:libBooksRead_()}))+' · '+esc(t('Library'))+' →</button></div>';
  /* My contract lives here now (Oct 2026, Uriah) — the contract, start dates and the papers to sign */
  h+='<button class="card profMyc" id="profMyContract"><span class="profMycIc">📄</span><span class="profMycTxt"><b>'+esc(t('My contract'))+'</b>'+
    '<span class="pmeta">'+esc(t('Your contract, when you started, and the papers every staff member signs'))+'</span></span><span class="profMycGo">›</span></button>';
  h+=mfDebtCardHtml_();   // what I owe the base, from the finance office's report
  h+=gpInstallCardHtml_();   // until the app is installed
  h+=tourAgainHtml_();   // the hands-on tour, again (42-tour.js)
  h+=claudeCardHtml_();   // Connect Claude: a personal key so Claude can work in the app as you
  h+=skCardHtml_();   // the skill I'm growing (74-somd.js)
  h+=reqProfileCardHtml_();
  h+=myPositionsHtml_();
  h+='<div class="card">'+
    '<label class="f">'+esc(t('Full name'))+'</label><input type="text" id="p_name" value="'+esc(S.me.name)+'">'+
    '<label class="f">'+esc(t('Email'))+'</label><input type="email" id="p_email" value="'+esc(p.email||'')+'" placeholder="you@example.com">'+
    '<div class="hint">'+esc(t('One profile per email — this is what stops a duplicate sign-up.'))+'</div>'+
    (profPlaceLocked_() ? profPlaceHtml_() : (
    '<label class="f">'+esc(t('Campus'))+'</label><select id="p_campus">'+CAMPUSES.map(function(c){return '<option value="'+c.id+'"'+(S.me.campus===c.id?' selected':'')+'>'+c.name+'</option>';}).join('')+'</select>'+
    (gpHomeIs_(S.me) ? '<p class="hint" id="profGpHome" style="margin:10px 0 0">🌏 '+esc(gpT('{where}. Your job is YWAM GP itself, so there is no campus ministry to choose. An admin sets this on your account.',{where:gpHomeLine_(S.me)}))+'</p><div hidden>' : '<div>')+
    cltRequestBannerHtml_()+
    '<label class="f">'+esc(t('Main department'))+'</label><select id="p_dept">'+deptsFor(S.me.campus).map(function(d){return '<option value="'+esc(d)+'"'+(S.me.dept===d?' selected':'')+'>'+esc(t(d))+'</option>';}).join('')+'</select>'+
    '<label class="f">'+esc(t('Main ministry'))+'</label><select id="p_ministry"></select><div class="hint">'+esc(t('The one My Ministry opens on.'))+'</div>'+
    '<label class="f">'+esc(t('Other ministries I’m part of'))+'</label>'+
    '<div class="hint" style="margin:0 0 6px">'+esc(t('Tick every other ministry you serve in. You see and enter numbers for your main ministry and these.'))+'</div>'+
    '<div class="leadsPick" id="p_ministries">'+leadsPickHtml_(S.me.campus, S.me.ministries||[], 'data-pmin', S.me.dept+'|'+(S.me.ministry||''))+'</div></div>'))+
    '<label class="f">'+esc(t('Role / team'))+'</label><input type="text" id="p_role" value="'+esc(S.me.role)+'">'+
    staffTypeFieldHtml('p_type', S.me.staffType||'')+
    '<label class="f">'+esc(t('Male or female'))+'</label><select id="p_sex">'+
      '<option value="">'+esc(t('— choose —'))+'</option>'+
      '<option value="female"'+((p.sex||'')==='female'?' selected':'')+'>'+esc(t('Female'))+'</option>'+
      '<option value="male"'+((p.sex||'')==='male'?' selected':'')+'>'+esc(t('Male'))+'</option></select>'+
      '<div class="hint">'+esc(t('Used for your personality character.'))+'</div>'+
    countryFieldHtml('p_country', S.me.country||'')+
    '<label class="f">'+esc(t('My mentor'))+' <span class="lock">🔒 '+esc(t('sees my private check-ins'))+'</span></label><select id="p_mentor"><option value="">'+esc(t('— none —'))+'</option>'+opts+'</select>'+
    (p.mentorStatus==='pending' ? '<div class="hint">⏳ '+esc(t('Waiting for them to accept'))+'</div>' : p.mentorStatus==='approved' ? '<div class="hint">✓ '+esc(t('Accepted — they can see your private check-ins'))+'</div>' : '')+
    '<label class="f">'+esc(t('Phone'))+'</label><input type="tel" id="p_phone" value="'+esc(p.phone||'')+'">'+
    '<label class="f">'+esc(t('Year I started with YWAM GP'))+' <span class="hint" style="display:inline">'+esc(t('(not your DTS year)'))+'</span></label><input type="number" id="p_joined" value="'+esc(p.joined||'')+'">'+
    '<label class="f">'+esc(t('Staff debt'))+' <span class="lock">🔒 '+esc(t('private'))+'</span></label><div class="seg" style="max-width:220px">'+
      '<button id="debtY" class="'+(p.debt?'on bad':'')+'">'+esc(t('Yes'))+'</button><button id="debtN" class="'+(!p.debt?'on':'')+'">'+esc(t('No'))+'</button></div>'+
    '<button class="btn" id="saveProfBtn">'+esc(t('Save profile'))+'</button></div>';
  gglCfg_();
  var sk=S.me && S.me.signIn, gOn=!!(S.me && S.me.google);
  h+='<div class="card" id="signInCard"><label class="f">'+esc(t('How you sign in'))+'</label>'+
    (gOn ? '<p class="sub" style="margin:0">🔐 '+esc(gpT('With Google ({email}).',{email:(S.profile && S.profile.email) || ''}))+'</p>'
      : '<p class="sub" style="margin:0 0 8px">'+esc(sk==='password' ? t('With your email and password.') : t('With your username and PIN.'))+'</p>'+
        (gglOn_() ? '<p class="hint" style="margin:0 0 8px">'+esc(t('Sign in with Google from now on — quicker, and nothing to remember. The Google account you connect becomes this profile’s.'))+'</p>'+gglBtnHtml_('linkGoogle', t('Sign in with Google from now on')) : ''))+
    '</div>';
  if(sk!=='password') h+='<div class="card"><label class="f">'+esc(t('Change PIN'))+'</label><input type="password" id="p_newpin" inputmode="numeric" maxlength="4" placeholder="'+esc(t('new 4-digit PIN'))+'">'+
     '<button class="btn ghost" id="pinBtn">'+esc(t('Update PIN'))+'</button></div>';
  h+=remindersCardHtml_();
  /* Three states, not a switch: "Auto" is the default and the one most people
     want, because it follows what their phone already does at night. */
  var th=savedTheme();
  if(typeof betaSwitchHtml_==='function') h+=betaSwitchHtml_();   // the beta view switch, for beta testers (59-beta.js)
  h+='<div class="card"><label class="f">'+esc(t('Appearance'))+'</label>'+
     '<div class="seg">'+
       '<button data-theme-set="" class="'+(th===''?'on':'')+'">'+esc(t('Auto'))+'</button>'+
       '<button data-theme-set="light" class="'+(th==='light'?'on':'')+'">'+esc(t('Light'))+'</button>'+
       '<button data-theme-set="dark" class="'+(th==='dark'?'on':'')+'">'+esc(t('Dark'))+'</button>'+
     '</div><div class="hint">'+esc(t('Auto follows your phone.'))+'</div>'+xmasSwitchHtml_()+'</div>';
  /* Bootstrap for the Admin screen: grantAdmin only needs the admin code
     (GP_ADMIN_CODE — separate from the dashboard's leader code on purpose),
     not an admin session, otherwise nobody could ever become the first
     admin. This is the one place that spends the code for yourself; the
     Admin screen itself spends it on someone else. */
  if(S.me.isAdmin){
    h+='<div class="card"><label class="f">'+esc(t('Admin access'))+'</label>'+
      '<p class="hint" style="margin:0">'+esc(t('You have admin access — find it in the menu.'))+'</p></div>';
  } else if(S.me.dept==='Campus Leadership'){
    h+='<div class="card"><label class="f">'+esc(t('Admin access'))+'</label>'+
      '<p class="hint" style="margin:0 0 8px">'+esc(t('Enter the admin code to unlock the Admin screen for this account.'))+'</p>'+
      '<div class="numIn"><input type="password" id="p_admincode" placeholder="'+esc(t('Admin code'))+'">'+
      '<button class="btn ghost" style="margin:0;width:auto;padding:9px 14px" id="p_adminunlock">'+esc(t('Unlock'))+'</button></div></div>';
  }
  h+='<button class="danger" id="logoutBtn" style="width:100%">'+esc(t('Log out'))+'</button>';
  h+='<footer>✦ Every number is a person.</footer>';
  return h;
}

/* ---------- photo resize + upload ---------- */
function handlePhoto(file){
  var reader=new FileReader();
  reader.onload=function(e){
    var img=new Image();
    img.onload=function(){
      var max=300, w=img.width, h=img.height;
      if(w>h && w>max){ h=Math.round(h*max/w); w=max; } else if(h>max){ w=Math.round(w*max/h); h=max; }
      var cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      var data=cv.toDataURL('image/jpeg',0.7).split(',')[1];
      showMsg('Uploading photo…');
      var small=photoThumbOf_(img);
      run('uploadPhoto',[S.auth.user,S.auth.pin,data,'image/jpeg',small],function(d){
        if(d.ok){
          S.me.photo=d.photo; S.me.hasThumb=!!d.hasThumb; saveStaffCard();
          /* my own row in the lists shows the new face now, not after the next open */
          var inList = d.hasThumb ? 'data:image/jpeg;base64,'+small : d.photo;
          (S.roster||[]).forEach(function(r){ if(r.id===S.me.id) r.photo=inList; });
          showMsg('Photo updated'); render();
        }
        else showMsg(d && d.err==='bad_type' ? 'That image type isn\u2019t supported' : (d && d.err==='too_large' ? 'Photo too large \u2014 try a smaller one' : 'Upload failed'));
      });
    };
    img.src=e.target.result;
  };
  reader.readAsDataURL(file);
}

/* The small copy the lists carry (Nov 2026): 160px square from the middle of the
   photo, JPEG. Avatars are drawn 96px at most, so this is sharp on a phone and a
   fraction of the size — see photoOf_ in api.js. '' if the browser can't. */
var PHOTO_THUMB_PX = 160;
function photoThumbOf_(img){
  try {
    var k=Math.min(img.width, img.height); if(!k) return '';
    var cv=document.createElement('canvas'); cv.width=PHOTO_THUMB_PX; cv.height=PHOTO_THUMB_PX;
    cv.getContext('2d').drawImage(img, (img.width-k)/2, (img.height-k)/2, k, k, 0, 0, PHOTO_THUMB_PX, PHOTO_THUMB_PX);
    return cv.toDataURL('image/jpeg', 0.8).split(',')[1] || '';
  } catch(e){ return ''; }
}
/* A photo saved before small copies existed: this phone makes one from it, once,
   after a good boot. Quietly — it changes nothing on screen. */
var _gpThumbTried = false;
function gpThumbBackfill_(){
  if(_gpThumbTried || !S.me || !S.me.photo || S.me.hasThumb || S.guest || S.student || S.board || !S.auth || !S.auth.user) return;
  _gpThumbTried = true;
  var img=new Image();
  img.onload=function(){
    var small=photoThumbOf_(img); if(!small) return;
    run('savePhotoThumb',[S.auth.user,S.auth.pin,small],function(d){ if(d && d.ok && S.me) S.me.hasThumb=true; }, function(){});
  };
  img.src=S.me.photo;
}

/* Same resize-then-upload shape as handlePhoto, just a wider frame since this
   sits behind a whole card rather than a small avatar circle. */
function handleDashboardBg(file){
  var reader=new FileReader();
  reader.onload=function(e){
    var img=new Image();
    img.onload=function(){
      var max=800, w=img.width, h=img.height;
      if(w>h && w>max){ h=Math.round(h*max/w); w=max; } else if(h>max){ w=Math.round(w*max/h); h=max; }
      var cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      var data=cv.toDataURL('image/jpeg',0.6).split(',')[1];
      showMsg(t('Uploading image…'));
      run('uploadDashboardBg',[S.auth.user,S.auth.pin,data,'image/jpeg'],function(d){
        if(d.ok){ S.profile=S.profile||{}; S.profile.dashboardBg=d.dashboardBg; showMsg(t('Dashboard updated')); render(); }
        else showMsg(d && d.err==='bad_type' ? t('That image type isn’t supported') : (d && d.err==='too_large' ? t('Image too large — try a smaller one') : t('Upload failed')));
      });
    };
    img.src=e.target.result;
  };
  reader.readAsDataURL(file);
}

