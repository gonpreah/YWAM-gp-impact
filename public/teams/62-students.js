/* ==================== Students: added by an admin, a class link, their school's staff, their class (Dec 2026, Andrew) ====================
   "In admin under add people, there's an add students feature and can choose the location, the school and add the person. Admin can do
   for both locations … send a link to multiple people and they can login using the link and using the Google sign in and they will have
   access to the student view of the app … the poipet DTS staff has access as well to the students. And the students can see their
   classmates and their strengths."
   - Admin → Add people → 🎓 Add students (stuAddHtml_ / bindStuAdd_, #stuAdd): the campus, the school (that campus's schools), the
     names (one a line) → adminAddStudents → each is a student profile on that campus; then **one link for the whole class**
     (schoolAppLink → teams.html?school=…, #stuAddLink: Copy / Share / Telegram, with the message to send) — each student taps their name
     and signs in with Google — and, folded, each one's own link (portal.html?join=…).
   - My Ministry → Our tools → 🎓 Our students for a school's own staff (DTS, DBS, BCS, SMS — `stuMinFor_`; stuMinHtml_ / bindStuMin_,
     #stuMin): every student, joined or not, their mentor, their type and Top 5, this week's goals; the class link to make and send; See
     their app (studentAdminView, read only; back comes to this page, gp-stu-back-mm).
   - The student app's My Home: 👥 My class (stuClassHtml_, #stuClass) — each classmate with the type and Top 5 they chose to share, and
     the class together (personality groups, the strengths most of the class has). Admin → User view → What they can see → "My class". */
var STU_SCHOOLS={ poipet:['dts','dbs'], siemreap:['dts','dbs','bcs','sms'] };   // = PORTAL_CAMPUSES in api.js
function stuSchoolName_(k){ return String(k||'').toUpperCase(); }
function stuJoinUrl_(token){ return location.origin+location.pathname.replace(/[^\/]*$/, '')+'portal.html?join='+token; }
function stuClassUrl_(token){ return location.origin+location.pathname.replace(/[^\/]*$/, '')+'teams.html?school='+token; }
function stuClassMsg_(url, label){
  return gpT('Hi! Here is the link for {school} in the YWAM GP app.',{school:label})+'\n'+
    t('1. Open it on your phone.')+'\n'+t('2. Tap your name.')+'\n'+t('3. Sign in with your Google (Gmail) account.')+'\n'+url;
}
function stuOneMsg_(name, url){ var first=String(name||'').split(' ')[0]||name;
  return gpT('Hi {name}! Here is your link to the YWAM GP app.',{name:first})+'\n'+t('Open it on your phone and sign in with your Google (Gmail) account.')+'\n'+url; }
/* the class link: make (or make again) and show it, with the message — shared by the admin's card and the staff's tool */
function stuLinkBoxHtml_(id, g, url){
  if(!g) return '';
  var h='<div class="stuLink" id="'+id+'" data-stulinkkey="'+esc(g.key)+'"><div class="goalCardTitle">📲 '+esc(gpT('One link for the whole class · {school}',{school:g.label}))+'</div>'+
    '<p class="sub" style="margin:2px 0 8px">'+esc(t('Send it to the class: each student opens it, taps their name and signs in with Google. Then they are in the student app.'))+'</p>';
  if(url){ var msg=stuClassMsg_(url, g.label);
    h+='<input type="text" readonly class="stuLinkUrl" value="'+esc(url)+'" aria-label="'+esc(t('The class link'))+'">'+
      '<textarea readonly rows="5" class="stuLinkMsg">'+esc(msg)+'</textarea>'+
      '<div class="btnRow"><button class="btn" data-stulinkcopy="'+esc(id)+'">'+esc(t('Copy the message'))+'</button>'+
      (navigator.share ? '<button class="btn ghost" data-stulinkshare="'+esc(id)+'">'+esc(t('Share'))+'</button>' : '')+
      '<a class="btn ghost" href="https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Telegram</a></div>'+
      '<p class="hint">'+esc(t('Keep this link — the app keeps only a lock for it, so it can’t show it again. Making a new one turns this one off.'))+'</p>';
  } else {
    h+='<button class="btn" data-stulinkmake="'+esc(id)+'">'+esc(g.has ? t('Make a new class link (the old one stops working)') : t('Make the class link'))+'</button>'+
      (g.has ? '<p class="hint">'+esc(t('This class already has a link. If you still have it, send that one.'))+'</p>' : '');
  }
  return h+'</div>';
}
function stuLinkBind_(get, campus, done){
  document.querySelectorAll('[data-stulinkmake]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-stulinkmake'), box=document.getElementById(id), key=box && box.getAttribute('data-stulinkkey'); if(!key) return;
    var g=get(id); if(g && g.has && !gpAsk_(t('Make a new class link? The old one stops working.'))) return;
    b.disabled=true;
    run('schoolAppLink',[S.auth.user,S.auth.pin,campus(),key,true],function(d){ b.disabled=false;
      if(d && d.ok && d.token){ done(id, stuClassUrl_(d.token)); render(); } else showMsg(t('Could not make the link')); },
      function(){ b.disabled=false; showMsg(t('Could not make the link')); }); }; });
  var msgOf=function(id){ var box=document.getElementById(id), m=box && box.querySelector('.stuLinkMsg'); return m ? m.value : ''; };
  document.querySelectorAll('[data-stulinkcopy]').forEach(function(b){ b.onclick=function(){ gpCopyText_(msgOf(b.getAttribute('data-stulinkcopy'))); }; });
  document.querySelectorAll('[data-stulinkshare]').forEach(function(b){ b.onclick=function(){ try { navigator.share({ text:msgOf(b.getAttribute('data-stulinkshare')) }); } catch(e){} }; });
}

/* ---------- Admin → Add people → 🎓 Add students ---------- */
function stuAddState_(){
  var A=S.stuAdd=S.stuAdd||{ campus:'', school:'', text:'', saving:false, result:null, url:'' };
  if(!A.campus) A.campus=(S.me && S.me.campus)||'siemreap';
  var ok=STU_SCHOOLS[A.campus]||['dts']; if(ok.indexOf(A.school)===-1) A.school=ok[0];
  return A;
}
function stuAddNames_(text){ return String(text||'').split(/\r?\n/).map(function(x){ return x.replace(/[\t,;]+/g,' ').replace(/\s+/g,' ').trim(); }).filter(Boolean); }
function stuAddHtml_(){
  if(!(S.me && S.me.isAdmin)) return '';
  var A=stuAddState_(), n=stuAddNames_(A.text).length, h='<div class="card" id="stuAdd"><div class="goalCardTitle">🎓 '+esc(t('Add students'))+'</div>'+
    '<p class="looseWhy">'+esc(t('Pick the campus and the school, type the students’ names, then send the class one link. Each student taps their name and signs in with Google, and has the student app.'))+'</p>';
  if(A.result){ var R=A.result;
    h+='<div class="stuAddDone" id="stuAddDone">'+
      (R.added.length ? '<p><b>✅ '+esc(gpT('{n} students added to {school} · {campus}',{n:R.added.length, school:stuSchoolName_(R.school), campus:campusName(R.campus)}))+'</b></p>' : '')+
      (R.skipped.length ? '<ul class="addpSkip" id="stuAddSkip">'+R.skipped.map(function(x){ return '<li><b>'+esc(x.name)+'</b> — '+esc(x.err==='exists' ? t('already a student on this campus') : x.err==='twice' ? t('typed twice') : t('not added'))+'</li>'; }).join('')+'</ul>' : '')+
      stuLinkBoxHtml_('stuAddLink', R.group, A.url)+
      (R.added.length ? '<details class="stuOne" id="stuAddOne"><summary>'+esc(t('Or send each one their own link'))+'</summary>'+R.added.map(function(x){ var u=stuJoinUrl_(x.invite);
        return '<div class="stuOneRow"><b>'+esc(x.name)+'</b><button class="btn ghost sm" data-stuone="'+esc(x.id)+'">'+esc(t('Copy their link'))+'</button></div>'; }).join('')+'</details>' : '')+
      '<button class="linkbtn" id="stuAddAgain" style="width:auto;margin:8px 0 0;padding:0">'+esc(t('Add more students'))+'</button></div></div>';
    return h;
  }
  h+='<label class="f" for="stuAddCampus">'+esc(t('Campus'))+'</label><select id="stuAddCampus">'+CAMPUSES.map(function(c){ return '<option value="'+c.id+'"'+(c.id===A.campus?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select>'+
    '<label class="f">'+esc(t('School'))+'</label><div class="chipRow" id="stuAddSchools">'+(STU_SCHOOLS[A.campus]||[]).map(function(k){ return '<button class="chip'+(k===A.school?' on':'')+'" data-stuaddschool="'+k+'" aria-pressed="'+(k===A.school)+'">'+esc(stuSchoolName_(k))+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="stuAddNames">'+esc(t('Their names — one a line'))+'</label>'+
    '<textarea id="stuAddNames" rows="6" placeholder="Sokha Chan&#10;Dara Lim">'+esc(A.text)+'</textarea>'+
    '<button class="btn" id="stuAddGo"'+(A.saving || !n ? ' disabled' : '')+'>'+esc(A.saving ? t('Adding…') : n>1 ? gpT('Add {n} students',{n:n}) : t('Add the student'))+'</button>';
  return h+'</div>';
}
function bindStuAdd_(){
  if(!document.getElementById('stuAdd')) return;
  var A=stuAddState_(), on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  var cs=document.getElementById('stuAddCampus'); if(cs) cs.onchange=function(){ A.campus=cs.value; A.school=''; render(); };
  document.querySelectorAll('[data-stuaddschool]').forEach(function(b){ b.onclick=function(){ gpTap(); A.school=b.getAttribute('data-stuaddschool'); render(); }; });
  var ta=document.getElementById('stuAddNames'), paint=function(){ var b=document.getElementById('stuAddGo'); if(!b) return; var n=stuAddNames_(A.text).length;
    b.disabled=A.saving || !n; b.textContent=A.saving ? t('Adding…') : n>1 ? gpT('Add {n} students',{n:n}) : t('Add the student'); };
  if(ta) ta.oninput=function(){ A.text=ta.value; paint(); };
  on('stuAddGo', function(){ var names=stuAddNames_(A.text); if(!names.length || A.saving) return;
    A.saving=true; paint();
    run('adminAddStudents',[S.auth.user,S.auth.pin,{ campus:A.campus, school:A.school, names:names }],function(d){ A.saving=false;
      if(!d || !d.ok){ showMsg(d && d.err==='no_names' ? t('Type at least one name.') : t('Could not add them')); render(); return; }
      A.result={ campus:d.campus, school:d.school, added:d.added||[], skipped:d.skipped||[], group:d.group||null }; A.url=''; A.text='';
      S.adminStu=null;   // HR → Students loads them fresh
      render(); var el=document.getElementById('stuAdd'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'start' });
      if(A.result.added.length && typeof gpConfetti==='function') gpConfetti();
    }, function(){ A.saving=false; showMsg(t('Could not add them')); render(); }); });
  on('stuAddAgain', function(){ A.result=null; A.url=''; render(); });
  document.querySelectorAll('[data-stuone]').forEach(function(b){ b.onclick=function(){ var x=(A.result.added||[]).filter(function(y){ return y.id===b.getAttribute('data-stuone'); })[0];
    if(x) gpCopyText_(stuOneMsg_(x.name, stuJoinUrl_(x.invite))); }; });
  stuLinkBind_(function(){ return A.result && A.result.group; }, function(){ return A.result.campus; }, function(id, url){ A.url=url; if(A.result.group) A.result.group.has=true; });
}

/* ---------- My Ministry → 🎓 Our students, for the school's own staff ---------- */
var STU_MIN_SCHOOL={ 'DTS':'dts', 'DBS':'dbs', 'BCS':'bcs', 'SMS':'sms' };   // Leadership Development's school ministries (GPDTS has its own Database)
function stuMinFor_(sel){ if(!sel || sel.dept!=='Leadership Development' || !STU_MIN_SCHOOL[sel.min]) return ''; var campus=(S.me && S.me.campus)||'';
  return (STU_SCHOOLS[campus]||[]).indexOf(STU_MIN_SCHOOL[sel.min])>-1 ? STU_MIN_SCHOOL[sel.min] : ''; }
function stuMinHtml_(sel){
  var school=stuMinFor_(sel), campus=S.me.campus, key=campus+'|'+school, M=S.stuMin;
  if(!M || M.key!==key){ S.stuMin={ key:key, loading:true, urls:{} }; M=S.stuMin;
    run('schoolStudents',[S.auth.user,S.auth.pin,campus,school],function(d){ if(!S.stuMin || S.stuMin.key!==key) return; S.stuMin=Object.assign({ key:key, urls:{} }, d||{ ok:false }); render(); },
      function(){ if(S.stuMin && S.stuMin.key===key){ S.stuMin={ key:key, ok:false, urls:{} }; render(); } }); }
  var h='<div id="stuMin"><h3 style="margin:0 0 4px">🎓 '+esc(gpT('Our {school} students',{school:stuSchoolName_(school)}))+'</h3>';
  if(M.loading) return h+'<p class="sub">'+esc(t('Loading…'))+'</p></div>';
  if(!M.ok) return h+'<p class="sub">'+esc(M.err==='not_authorized' ? t('Only this school’s staff can see its students.') : t('Could not load'))+'</p></div>';
  var st=M.students||[], joined=st.filter(function(x){ return x.joined; }).length;
  h+='<p class="sub" style="margin:0 0 10px">'+esc(gpT('{n} students · {j} in the app',{n:st.length, j:joined}))+'</p>';
  (M.groups||[]).forEach(function(g, i){ h+=stuLinkBoxHtml_('stuMinLink'+i, g, M.urls['stuMinLink'+i]); });
  if(!st.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('No students yet. An admin adds them in Admin → Add people → Add students.'))+'</p></div>';
  h+=st.map(function(x){
    return '<div class="card stuMinRow" data-stumin="'+esc(x.id)+'"><div class="stuMinTop">'+(x.type && typeof gpPAvatar==='function' ? gpPAvatar(x.type, x.sex||'female', 40) : '<span class="stuMinDot">'+esc(String(x.name||'?').charAt(0))+'</span>')+
      '<div style="flex:1;min-width:0"><b>'+esc(x.name)+'</b><div class="pmeta">'+esc(x.joined ? t('In the app') : t('Not in the app yet'))+
        (x.mentor ? ' · '+esc(gpT('Mentor: {name}',{name:x.mentor.name}))+(x.mentor.ok ? '' : ' ('+t('waiting')+')') : x.joined ? ' · '+esc(t('No mentor yet')) : '')+
        (x.joined && x.goals.n ? ' · '+esc(gpT('Goals {d}/{n}',{d:x.goals.done, n:x.goals.n})) : '')+'</div>'+
        (x.type ? '<div class="pmeta">'+esc(x.type+(typeof pTheName==='function' ? ' · '+pTheName(x.type) : ''))+'</div>' : '')+'</div></div>'+
      (x.top && typeof gsChipHtml==='function' ? '<div class="sChips homeTileChips" style="margin-top:6px">'+x.top.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</div>' : '')+
      '<div class="btnRow" style="margin-top:6px">'+(x.joined ? '<button class="btn ghost sm" data-stuminsee="'+esc(x.id)+'">'+esc(t('See their app'))+'</button>' :
        (x.invite ? '<button class="btn ghost sm" data-stuminone="'+esc(x.id)+'">'+esc(t('Copy their own link'))+'</button>' : ''))+'</div></div>';
  }).join('');
  return h+'</div>';
}
function bindStuMin_(){
  if(!document.getElementById('stuMin') || !S.stuMin || !S.stuMin.ok) return;
  var M=S.stuMin, campus=M.campus;
  stuLinkBind_(function(id){ return (M.groups||[])[+String(id).replace('stuMinLink','')]; }, function(){ return campus; },
    function(id, url){ M.urls[id]=url; var g=(M.groups||[])[+String(id).replace('stuMinLink','')]; if(g) g.has=true; });
  document.querySelectorAll('[data-stuminone]').forEach(function(b){ b.onclick=function(){ var x=(M.students||[]).filter(function(y){ return y.id===b.getAttribute('data-stuminone'); })[0];
    if(x && x.invite) gpCopyText_(stuOneMsg_(x.name, stuJoinUrl_(x.invite))); }; });
  document.querySelectorAll('[data-stuminsee]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-stuminsee'); b.disabled=true;
    run('studentAdminView',[S.auth.user,S.auth.pin,id],function(d){ b.disabled=false;
      if(!d || !d.ok || !d.boot){ showMsg(t('Could not open their app')); return; }
      S.adminStuView=Object.assign({ id:id }, d);
      var sel=typeof mmSelected_==='function' ? mmSelected_() : null;
      stuPreviewEnter_();
      try { sessionStorage.removeItem('gp-stu-back'); sessionStorage.setItem('gp-stu-back-mm', sel ? sel.dept+'|'+sel.min : '1'); } catch(e){}
    }, function(){ b.disabled=false; showMsg(t('Could not open their app')); }); }; });
}

/* ---------- the student app: 👥 My class ---------- */
function stuClassHtml_(){
  var C=S.classmates; if(!C || !C.people || C.people.length<2) return '';
  var ppl=C.people, mine=ppl.filter(function(p){ return p.me; })[0];
  var h='<h3 id="sec-class">👥 '+esc(gpT('My class · {school}',{school:C.label}))+'</h3>'+
    '<p class="sub" style="margin:-4px 0 8px">'+esc(t('Your classmates, and what each has chosen to share from their tests.'))+'</p><div id="stuClass">';
  var gs={};
  ppl.forEach(function(p){ (p.top||[]).forEach(function(id){ gs[id]=(gs[id]||0)+1; }); });
  var topG=Object.keys(gs).sort(function(a,b){ return gs[b]-gs[a]; }).slice(0,3).filter(function(id){ return gs[id]>1; });
  if(topG.length && typeof gsChipHtml==='function') h+='<div class="card stuClassMix" id="stuClassMix"><b>'+esc(t('Together'))+'</b>'+
    '<p class="sub" style="margin:2px 0 6px">'+esc(t('Strengths many of you share'))+'</p><div class="sChips homeTileChips">'+topG.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</div></div>';
  if(mine && !mine.type && !(mine.top||[]).length && sOn_('aboutme')) h+='<p class="hint" id="stuClassTake">'+esc(t('Take the personality and strengths tests under About me, and your classmates will see yours too.'))+'</p>';
  h+=ppl.map(function(r){
    return '<div class="card teamTestRow stuClassRow'+(r.joined ? '' : ' notyet')+'" data-stuclass="'+esc(r.name)+'">'+
      '<div style="display:flex;gap:10px;align-items:center">'+(r.type && typeof pOK==='function' && pOK() ? gpPAvatar(r.type, r.sex||'female', 44) : '<span class="stuMinDot">'+esc(String(r.name||'?').charAt(0))+'</span>')+
      '<div style="flex:1;min-width:0"><b>'+esc(r.name)+(r.me ? ' · '+esc(t('You')) : '')+'</b>'+
      (r.type ? '<div class="pmeta">'+esc(r.type+(typeof pTheName==='function' ? ' · '+pTheName(r.type) : ''))+'</div>' : '<div class="pmeta">'+esc(r.joined ? t('No tests shared yet') : t('Not in the app yet'))+'</div>')+'</div></div>'+
      (r.top && r.top.length && typeof gsChipHtml==='function' ? '<div class="sChips homeTileChips" style="margin-top:6px">'+r.top.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</div>' : '')+'</div>';
  }).join('');
  return h+'</div>';
}
