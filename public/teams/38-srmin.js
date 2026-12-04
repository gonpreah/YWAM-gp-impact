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
var SRQ_TABS=['srqdash','srqin','srqset'];
function isSrqMinistry_(dept, min){ return dept==='Community Service' && ['Sry Noi','LTN','Ponlork School'].indexOf(min)>-1; }
function srqTabs_(){ return [['srqdash',t('Dashboard')],['srqin',t('Enter a quarter')],['srqset',t('Schools & ages')]]; }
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
  var o={ n:0, b:0, g:0, schools:0, by:{}, age:{}, staff:0, vols:0, salv:0, heal:0, has:!!rec };
  if(!rec) return o;
  book.ages.forEach(function(a){ o.age[a.id]=[0,0]; });
  Object.keys(rec.schools||{}).forEach(function(sid){
    var A=(rec.schools[sid]||{}).a||{}, n=0; o.schools++;
    Object.keys(A).forEach(function(aid){ var v=A[aid]||[0,0]; n+=(v[0]||0)+(v[1]||0); o.b+=v[0]||0; o.g+=v[1]||0; if(o.age[aid]){ o.age[aid][0]+=v[0]||0; o.age[aid][1]+=v[1]||0; } });
    o.by[sid]=n; o.n+=n;
  });
  ['staff','vols','salv','heal'].forEach(function(k){ o[k]=rec[k]||0; });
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
  if(!st.book.schools.length && cur!=='srqset') return '<div class="card srqStart" id="srqStart"><h3 style="margin:0 0 6px">🏫 '+esc(t('First, your schools'))+'</h3>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(t('Add each school you run, then enter each quarter’s numbers: students by age group, boys and girls, your team, salvations and healings.'))+'</p>'+
    (st.can.write ? '<button class="btn" data-mmtab="srqset">'+esc(t('Add our schools'))+'</button>' : '')+'</div>';
  if(cur==='srqin') return srqInHtml_(st);
  if(cur==='srqset') return srqSetHtml_(st);
  return srqDashHtml_(st);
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
      return '<tr data-srqschool="'+esc(S.id)+'"><th scope="row">'+esc(S.name)+(S.place ? '<small>'+esc(S.place)+'</small>' : '')+'</th>'+vals.map(function(v){ return '<td>'+(v===null ? '–' : v)+'</td>'; }).join('')+'<td><b>'+(got.length ? srqAvg_(got) : '–')+'</b></td></tr>'; }).join('')+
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
function srqInHtml_(st){
  var B=st.book, k=srqQk_(st.y, st.q), D=srqDraft_(st), saved=B.q[k], ro=!st.can.write;
  var last=st.now.q===4 ? srqQk_(st.now.y+1,1) : srqQk_(st.now.y, st.now.q+1);
  var h='<div class="srqIn" id="srqIn">'+srqYearsHtml_(st, 'data-srqy', st.y)+
    '<div class="srqChips">'+[1,2,3,4].map(function(q){ var qk=srqQk_(st.y,q), later=qk>last;
      return '<button class="srqChip'+(q===st.q?' on':'')+(B.q[qk]?' done':'')+'" data-srqqin="'+q+'"'+(later?' disabled':'')+'>'+esc(gpT('Q{n}',{n:q}))+(B.q[qk]?' ✓':'')+'</button>'; }).join('')+'</div>'+
    '<p class="hint srqWhen">'+esc(srqQName_(st.y, st.q))+(saved ? ' · '+esc(gpT('Saved by {name}',{name:saved.byName||''})) : ' · '+esc(t('Not entered yet')))+'</p>';
  if(!ro && D.fresh){ var pk=st.q===1 ? srqQk_(st.y-1,4) : srqQk_(st.y, st.q-1); if(B.q[pk]) h+='<button class="btn ghost srqCopy" id="srqCopy" data-srqfrom="'+pk+'">📋 '+esc(t('Copy last quarter’s students'))+'</button>'; }
  B.schools.forEach(function(S){
    var on=!!D.schools[S.id], A=(D.schools[S.id]||{}).a||{};
    if(S.off && !on) return;
    h+='<section class="srqSchIn'+(on?'':' off')+'" data-srqsin="'+esc(S.id)+'"><label class="srqRun"><input type="checkbox" data-srqrun="'+esc(S.id)+'"'+(on?' checked':'')+(ro?' disabled':'')+'><b>'+esc(S.name)+'</b>'+(S.place ? '<small>'+esc(S.place)+'</small>' : '')+
      '<span class="srqSchTot" data-srqstot="'+esc(S.id)+'"></span></label>';
    if(on){ h+='<div class="srqGrid" role="table"><div class="srqGH" role="row"><span role="columnheader">'+esc(t('Age group'))+'</span><span role="columnheader">'+esc(t('Boys'))+'</span><span role="columnheader">'+esc(t('Girls'))+'</span></div>'+
      B.ages.map(function(a){ var v=A[a.id]||['',''];
        return '<div class="srqGR" role="row"><span role="rowheader">'+esc(t(a.label))+'</span>'+[0,1].map(function(i){ return '<input type="number" inputmode="numeric" min="0" max="5000" class="srqNum" data-srqn="'+esc(S.id)+'|'+esc(a.id)+'|'+i+'" value="'+(v[i]===''||v[i]==null||v[i]===0&&D.fresh?'':esc(String(v[i])))+'" aria-label="'+esc(S.name+' · '+a.label+' · '+(i?t('Girls'):t('Boys')))+'"'+(ro?' disabled':'')+'>'; }).join('')+'</div>'; }).join('')+'</div>'; }
    h+='</section>';
  });
  h+='<section class="srqTeam"><h3>'+esc(t('Our team and what God did'))+'</h3><div class="srqTeamGrid">'+
    [['staff','🧑‍🏫',t('Staff')],['vols','🤝',t('Volunteers')],['salv','✝️',t('Salvations')],['heal','🙌',t('Healings')]].map(function(x){
      return '<label class="srqField"><span>'+x[1]+' '+esc(x[2])+'</span><input type="number" inputmode="numeric" min="0" max="5000" class="srqNum" data-srqf="'+x[0]+'" value="'+(D[x[0]]===''||D[x[0]]==null||(D[x[0]]===0&&D.fresh)?'':esc(String(D[x[0]])))+'"'+(ro?' disabled':'')+'></label>'; }).join('')+'</div>'+
    '<label class="f" for="srqNote">'+esc(t('A note (optional)'))+'</label><textarea id="srqNote" rows="2" maxlength="800"'+(ro?' disabled':'')+' placeholder="'+esc(t('Anything to remember about this quarter'))+'">'+esc(D.note||'')+'</textarea></section>';
  h+='<div class="srqTotal" id="srqTotal"></div>';
  if(!ro) h+='<div class="srqSave"><button class="btn" id="srqSave">'+esc(saved ? t('Save changes') : t('Save this quarter'))+'</button>'+(saved ? '<button class="linkbtn" id="srqClear">'+esc(t('Clear this quarter'))+'</button>' : '')+'</div>';
  return h+'</div>';
}
function srqQName_(y, q){ var M=[['January','March'],['April','June'],['July','September'],['October','December']][q-1]; return gpT('Q{q} {year}: {from} – {to}',{q:q, year:y, from:t(M[0]), to:t(M[1])}); }
/* the totals, painted in place as boxes change — never a redraw while typing */
function srqPaint_(){
  var st=srqState_(); if(!st.book || !document.getElementById('srqIn')) return;
  var D=srqDraft_(st), all=0, b=0, g=0, n=0;
  Object.keys(D.schools).forEach(function(sid){ var A=D.schools[sid].a||{}, tot=0;
    Object.keys(A).forEach(function(aid){ var v=A[aid]||[]; tot+=(+v[0]||0)+(+v[1]||0); b+=+v[0]||0; g+=+v[1]||0; });
    all+=tot; n++; var el=document.querySelector('[data-srqstot="'+sid+'"]'); if(el) el.textContent=gpT('{n} students',{n:tot}); });
  var T=document.getElementById('srqTotal'); if(T) T.textContent=gpT('{n} students in {s} schools · {b} boys · {g} girls',{n:all, s:n, b:b, g:g});
}
/* ---------- schools and age groups ---------- */
function srqSetHtml_(st){
  var B=st.book, ro=!st.can.write, E=st.edit||{};
  var h='<div class="srqSet" id="srqSet"><section><h3>🏫 '+esc(t('Our schools'))+'</h3>';
  h+=B.schools.length ? '<div class="srqList">'+B.schools.map(function(S){
    if(E.school===S.id) return srqSchoolFormHtml_(S);
    return '<div class="srqItem'+(S.off?' off':'')+'" data-srqsrow="'+esc(S.id)+'"><div><b>'+esc(S.name)+'</b>'+(S.place ? '<small>📍 '+esc(S.place)+'</small>' : '')+(S.off ? '<small>'+esc(t('Not running any more'))+'</small>' : '')+'</div>'+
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
function srqSchoolFormHtml_(S){
  return '<div class="srqForm" id="srqSForm"><label class="f" for="srqSName">'+esc(t('School name'))+'</label><input id="srqSName" maxlength="60" value="'+esc(S ? S.name : '')+'">'+
    '<label class="f" for="srqSPlace">'+esc(t('Where it is (optional)'))+'</label><input id="srqSPlace" maxlength="60" value="'+esc(S ? S.place||'' : '')+'" placeholder="'+esc(t('A village, an area…'))+'">'+
    (S ? '<label class="srqRun"><input type="checkbox" id="srqSOff"'+(S.off?' checked':'')+'> '+esc(t('Not running any more'))+'</label>' : '')+
    '<div class="srqSave"><button class="btn" id="srqSSave">'+esc(t('Save'))+'</button><button class="linkbtn" id="srqSCancel">'+esc(t('Cancel'))+'</button>'+(S ? '<button class="linkbtn danger" id="srqSDel">'+esc(t('Remove'))+'</button>' : '')+'</div></div>';
}
function srqSave_(kind, x, then){
  var st=srqState_(), sel=srqSel_();
  st.saving=true;
  run('srqSave',[S.auth.user,S.auth.pin,sel.dept,sel.min,kind,x],function(d){
    st.saving=false;
    if(d && d.ok){ srqTake_(st, d); if(then) then(d); render(); return; }
    var e=d && d.err;
    showMsg(e==='in_use' ? (kind==='ages' ? gpT('These age groups have numbers in them, so they can’t be taken off: {list}',{list:(d.ages||[]).join(', ')}) : t('This school has numbers entered, so it can’t be removed. Mark it as not running instead.')) :
      e==='no_name' ? t('Give the school a name.') : e==='too_many' ? t('That is as many as it can hold.') : t('Could not save'));
  }, function(){ st.saving=false; showMsg(t('Could not save')); });
}
function bindSrq_(){
  if(!document.getElementById('srqIn') && !document.getElementById('srqDash') && !document.getElementById('srqSet') && !document.getElementById('srqStart') && !document.getElementById('srqRetry')) return;
  var st=srqState_(), on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('srqRetry', function(){ st.err=''; srqLoad_(); render(); });
  document.querySelectorAll('[data-srqdy]').forEach(function(b){ b.onclick=function(){ st.dy=Number(b.getAttribute('data-srqdy')); st.ageQ=0; render(); }; });
  document.querySelectorAll('[data-srqageq]').forEach(function(b){ b.onclick=function(){ st.ageQ=Number(b.getAttribute('data-srqageq')); render(); }; });
  document.querySelectorAll('[data-srqgoy]').forEach(function(b){ b.onclick=function(){ st.y=Number(b.getAttribute('data-srqgoy')); st.q=st.y<st.now.y ? 1 : st.now.q; S.mmTab='srqin'; render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-srqy]').forEach(function(b){ b.onclick=function(){ st.y=Number(b.getAttribute('data-srqy')); if(st.y>st.now.y) st.q=1; render(); }; });
  document.querySelectorAll('[data-srqqin]').forEach(function(b){ b.onclick=function(){ st.q=Number(b.getAttribute('data-srqqin')); render(); }; });
  /* entering: every box writes the draft; totals repaint in place */
  if(document.getElementById('srqIn')){
    var D=srqDraft_(st);
    document.querySelectorAll('[data-srqn]').forEach(function(i){ i.oninput=function(){ var p=i.getAttribute('data-srqn').split('|'), S=D.schools[p[0]]=D.schools[p[0]]||{ a:{} };
      S.a=S.a||{}; var v=S.a[p[1]]=S.a[p[1]]||['','']; v[Number(p[2])]=i.value==='' ? '' : Math.max(0, Math.round(+i.value)||0); delete D.fresh; srqPaint_(); }; });
    document.querySelectorAll('[data-srqf]').forEach(function(i){ i.oninput=function(){ D[i.getAttribute('data-srqf')]=i.value==='' ? '' : Math.max(0, Math.round(+i.value)||0); delete D.fresh; }; });
    var nt=document.getElementById('srqNote'); if(nt) nt.oninput=function(){ D.note=nt.value; };
    document.querySelectorAll('[data-srqrun]').forEach(function(c){ c.onchange=function(){ var id=c.getAttribute('data-srqrun'); if(c.checked) D.schools[id]=D.schools[id]||{ a:{} }; else delete D.schools[id]; render(); }; });
    on('srqCopy', function(){ var from=st.book.q[document.getElementById('srqCopy').getAttribute('data-srqfrom')]; if(!from) return;
      var k=srqQk_(st.y, st.q); st.draft[k]={ schools:JSON.parse(JSON.stringify(from.schools||{})), staff:from.staff||'', vols:from.vols||'', salv:'', heal:'', note:'' }; render(); showMsg(t('Copied — change anything that moved')); });
    on('srqSave', function(){
      var rec={ schools:{}, staff:+D.staff||0, vols:+D.vols||0, salv:+D.salv||0, heal:+D.heal||0, note:D.note||'' };
      Object.keys(D.schools).forEach(function(sid){ var A=D.schools[sid].a||{}, a={}; Object.keys(A).forEach(function(aid){ a[aid]=[+A[aid][0]||0, +A[aid][1]||0]; }); rec.schools[sid]={ a:a }; });
      var y=st.y, q=st.q;
      srqSave_('quarter', { y:y, q:q, rec:rec }, function(){ delete st.draft[srqQk_(y,q)]; st.dy=y; showMsg(gpT('Q{q} {year} saved',{q:q, year:y})); if(typeof gpConfetti==='function') gpConfetti(); });
    });
    on('srqClear', function(){ if(!gpAsk_(t('Clear this quarter’s numbers?'))) return; var y=st.y, q=st.q; srqSave_('quarter', { y:y, q:q, rec:null }, function(){ delete st.draft[srqQk_(y,q)]; }); });
    srqPaint_();
  }
  /* schools and age groups */
  on('srqSAdd', function(){ st.edit={ school:'new' }; render(); setTimeout(function(){ var n=document.getElementById('srqSName'); if(n) n.focus(); }, 30); });
  document.querySelectorAll('[data-srqsedit]').forEach(function(b){ b.onclick=function(){ st.edit={ school:b.getAttribute('data-srqsedit') }; render(); }; });
  on('srqSCancel', function(){ st.edit={}; render(); });
  on('srqSSave', function(){ var id=st.edit.school==='new' ? '' : st.edit.school, off=document.getElementById('srqSOff');
    srqSave_('school', { id:id, name:document.getElementById('srqSName').value, place:document.getElementById('srqSPlace').value, off:!!(off && off.checked) }, function(){ st.edit={}; }); });
  on('srqSDel', function(){ if(!gpAsk_(t('Remove this school?'))) return; srqSave_('school', { id:st.edit.school, remove:true }, function(){ st.edit={}; }); });
  on('srqAEdit', function(){ st.edit={ ages:st.book.ages.map(function(a){ return { id:a.id, label:a.label }; }) }; render(); });
  on('srqACancel', function(){ st.edit={}; render(); });
  var keepAges=function(){ document.querySelectorAll('[data-srqal]').forEach(function(i){ st.edit.ages[Number(i.getAttribute('data-srqal'))].label=i.value; }); };
  on('srqAAdd', function(){ keepAges(); st.edit.ages.push({ label:'' }); render(); var l=document.querySelectorAll('[data-srqal]'); if(l.length) l[l.length-1].focus(); });
  document.querySelectorAll('[data-srqamv]').forEach(function(b){ b.onclick=function(){ keepAges(); var p=b.getAttribute('data-srqamv').split('|'), i=+p[0], j=i+(+p[1]), A=st.edit.ages; var x=A[i]; A[i]=A[j]; A[j]=x; render(); }; });
  document.querySelectorAll('[data-srqadel]').forEach(function(b){ b.onclick=function(){ keepAges(); st.edit.ages.splice(+b.getAttribute('data-srqadel'),1); render(); }; });
  on('srqASave', function(){ keepAges(); srqSave_('ages', { list:st.edit.ages }, function(){ st.edit={}; showMsg(t('Age groups saved')); }); });
}
