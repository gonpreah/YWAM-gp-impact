/* ==================== Adding people by hand: Admin → Add people (Staff · Students · Teams), the class link, a school's staff, their class ====================
   Dec 2026, Andrew: "make it so that it's all just in the admin section instead of the HR … add people … separated to categories like staff,
   students, teams … for students … categorized by school … Siem Reap January DTS … invite to app … a one-time link … they click on their
   name and then sign with Google … Siem Reap and Poipet like a tab … manually add … make a link for 10 people … if it's made with Poipet,
   it sticks with Poipet." (Students left HR for this.)
   - **Admin → Add people** has three tabs (`addCatHtml_`, `[data-addcat]`, `S.addCat`): 👤 Staff (the form as it was, 05-admin-hr.js), 🎓
     Students, 🧭 Teams.
   - **🎓 Students** (`stuAdminHtml_` / `bindStuAdmin_`, `#stuAdmin`): Siem Reap | Poipet (`[data-stucampus]`, `S.stuAdd.campus`); each school
     of that campus as a card (`[data-stuschool]`, from `schoolGroups` — the portal's accepted students, e.g. "DTS · Jan 2027" — and the
     names added by hand; a school with nobody yet still has its card): who is on the list, accepted, in the app; **📲 Invite to app**
     (`[data-stuinvite]`) → how many people NOT on the list may also join by typing their name (`[data-stuseats]` 0 · 5 · 10 · 20 · 30) →
     **Make the link** (`schoolAppLink(…, seats)`, `teams.html?school=…`): each student taps their name, or types it, and signs in with
     Google. **✍️ Add names by hand** (`#stuAddHand`: a school, names one a line → `adminAddStudents`, on the campus of the tab). **Every
     student profile** folded (the profiles, See their app, archive a finished school — what HR → Students was). A link is the campus's;
     everyone who joins from it is made on that campus and school, and stays there.
   - **🧭 Teams** (`teamsAddHtml_`): Siem Reap | Poipet, the Teams Database's teams that came from the portal, each with its app link
     (`teamAppLinkHtml_`, 43-teamapp.js).
   - My Ministry → Our tools → 🎓 Our students for a school's own staff (`stuMinFor_`; stuMinHtml_ / bindStuMin_, #stuMin).
   - The student app's 👥 My class (stuClassHtml_, #stuClass). */
var STU_SCHOOLS={ poipet:['dts','dbs'], siemreap:['dts','dbs','bcs','sms'] };   // = PORTAL_CAMPUSES in api.js
var STU_SEATS=[0,5,10,20,30];
function stuSchoolName_(k){ return String(k||'').toUpperCase(); }
function stuJoinUrl_(token){ return location.origin+location.pathname.replace(/[^\/]*$/, '')+'portal.html?join='+token; }
function stuClassUrl_(token){ return location.origin+location.pathname.replace(/[^\/]*$/, '')+'teams.html?school='+token; }
function stuClassMsg_(url, label, open){
  return gpT('Hi! Here is the link for {school} in the YWAM GP app.',{school:label})+'\n'+
    t('1. Open it on your phone.')+'\n'+(open ? t('2. Tap your name — or type it if it isn’t on the list.') : t('2. Tap your name.'))+'\n'+t('3. Sign in with your Google (Gmail) account.')+'\n'+url;
}
function stuOneMsg_(name, url){ var first=String(name||'').split(' ')[0]||name;
  return gpT('Hi {name}! Here is your link to the YWAM GP app.',{name:first})+'\n'+t('Open it on your phone and sign in with your Google (Gmail) account.')+'\n'+url; }
/* the class link: how many may type their name, make (or make again) and show it, with the message — the admin's cards and a school's staff */
function stuLinkBoxHtml_(id, g, url){
  if(!g) return '';
  var L=g.link||{}, seats=(S.stuSeats||{})[id]; if(seats===undefined) seats=g.members && g.members.length ? 0 : 10;
  var h='<div class="stuLink" id="'+id+'" data-stulinkkey="'+esc(g.key)+'"><div class="goalCardTitle">📲 '+esc(gpT('One link for the whole class · {school}',{school:g.label}))+'</div>'+
    '<p class="sub" style="margin:2px 0 8px">'+esc(t('Send it to the class: each student opens it, taps their name and signs in with Google. Then they are in the student app.'))+'</p>';
  if(url){ var open=(S.stuLinkOpen||{})[id], msg=stuClassMsg_(url, g.label, open);
    h+='<input type="text" readonly class="stuLinkUrl" value="'+esc(url)+'" aria-label="'+esc(t('The class link'))+'">'+
      '<textarea readonly rows="5" class="stuLinkMsg">'+esc(msg)+'</textarea>'+
      '<div class="btnRow"><button class="btn" data-stulinkcopy="'+esc(id)+'">'+esc(t('Copy the message'))+'</button>'+
      (navigator.share ? '<button class="btn ghost" data-stulinkshare="'+esc(id)+'">'+esc(t('Share'))+'</button>' : '')+
      '<a class="btn ghost" href="https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Telegram</a></div>'+
      '<p class="hint">'+esc(t('Keep this link — the app keeps only a lock for it, so it can’t show it again. Making a new one turns this one off.'))+'</p>';
  } else {
    h+='<label class="f">'+esc(t('Also let people not on the list join by typing their name'))+'</label><div class="stuSeats" data-stuseatsfor="'+esc(id)+'">'+STU_SEATS.map(function(n){
      return '<button class="chip'+(n===seats?' on':'')+'" data-stuseats="'+esc(id)+'|'+n+'" aria-pressed="'+(n===seats)+'">'+esc(n ? gpT('{n} more',{n:n}) : t('Only the list'))+'</button>'; }).join('')+'</div>'+
      '<button class="btn" data-stulinkmake="'+esc(id)+'">'+esc(L.has ? t('Make a new class link (the old one stops working)') : t('Make the class link'))+'</button>'+
      (L.has ? '<p class="hint">'+esc(gpT('This class already has a link (made {date}).',{date:L.at ? fmtD(new Date(L.at)) : '—'})+(L.seats ? ' '+gpT('{n} of {m} extra places used.',{n:L.taken||0, m:L.seats}) : '')+' '+t('If you still have it, send that one.'))+'</p>' : '');
  }
  return h+'</div>';
}
function stuLinkBind_(get, campus, done){
  var SE=S.stuSeats=S.stuSeats||{};
  document.querySelectorAll('[data-stuseats]').forEach(function(b){ b.onclick=function(){ gpTap(); var p=b.getAttribute('data-stuseats').split('|'); SE[p[0]]=+p[1]; render(); }; });
  document.querySelectorAll('[data-stulinkmake]').forEach(function(b){ b.onclick=function(){
    var id=b.getAttribute('data-stulinkmake'), box=document.getElementById(id), key=box && box.getAttribute('data-stulinkkey'); if(!key) return;
    var g=get(id); if(g && g.link && g.link.has && !gpAsk_(t('Make a new class link? The old one stops working.'))) return;
    var seats=SE[id]; if(seats===undefined) seats=g && g.members && g.members.length ? 0 : 10;
    b.disabled=true;
    run('schoolAppLink',[S.auth.user,S.auth.pin,campus(id),key,true,seats],function(d){ b.disabled=false;
      if(d && d.ok && d.token){ (S.stuLinkOpen=S.stuLinkOpen||{})[id]=seats>0; if(g) g.link={ has:true, at:d.at, seats:d.seats, taken:0 }; done(id, stuClassUrl_(d.token)); render(); } else showMsg(t('Could not make the link')); },
      function(){ b.disabled=false; showMsg(t('Could not make the link')); }); }; });
  var msgOf=function(id){ var box=document.getElementById(id), m=box && box.querySelector('.stuLinkMsg'); return m ? m.value : ''; };
  document.querySelectorAll('[data-stulinkcopy]').forEach(function(b){ b.onclick=function(){ gpCopyText_(msgOf(b.getAttribute('data-stulinkcopy'))); }; });
  document.querySelectorAll('[data-stulinkshare]').forEach(function(b){ b.onclick=function(){ try { navigator.share({ text:msgOf(b.getAttribute('data-stulinkshare')) }); } catch(e){} }; });
}

/* ---------- Admin → Add people: the three tabs ---------- */
function addCatHtml_(){
  var c=S.addCat||'staff';
  return '<div class="campusSeg addCats" id="addCats" style="max-width:none">'+[['staff','👤','Staff'],['stu','🎓','Students'],['team','🧭','Teams']].map(function(x){
    return '<button class="campusBtn'+(c===x[0]?' on':'')+'" data-addcat="'+x[0]+'" aria-pressed="'+(c===x[0])+'">'+x[1]+' '+esc(t(x[2]))+'</button>'; }).join('')+'</div>';
}
function addCampusTabsHtml_(attr, cur){
  return '<div class="campusSeg addCampus" style="max-width:none">'+CAMPUSES.map(function(c){ return '<button class="campusBtn'+(c.id===cur?' on':'')+'" '+attr+'="'+c.id+'" aria-pressed="'+(c.id===cur)+'">'+esc(c.name)+'</button>'; }).join('')+'</div>';
}
function bindAddCats_(){
  document.querySelectorAll('[data-addcat]').forEach(function(b){ b.onclick=function(){ gpTap(); S.addCat=b.getAttribute('data-addcat'); render(); }; });
}

/* ---------- 🎓 Students ---------- */
function stuAddState_(){
  var D={ campus:'', school:'', text:'', saving:false, result:null, hand:false, urls:{}, inv:{}, all:false }, A=S.stuAdd=S.stuAdd||{};   // filled in place: handlers hold this same object
  Object.keys(D).forEach(function(k){ if(A[k]===undefined) A[k]=D[k]; });
  if(!A.campus) A.campus=(S.me && S.me.campus)||'siemreap';
  var ok=stuAddKeys_(A.campus).map(function(x){ return x.key; }); if(ok.indexOf(A.school)===-1) A.school=ok[0];
  return A;
}
/* the schools names can be added to: each DTS school by its key (dts:<id> — "DTS · October 2026") once one is set up, else plain DTS;
   then the campus's other schools (Dec 2026, Andrew: "the invite link for the school for DTS … the 2026 October DTS") */
function stuAddKeys_(campus){
  var list=stuSchoolsOf_(campus)||[], out=[];
  (STU_SCHOOLS[campus]||[]).forEach(function(k){
    if(k==='dts'){ var ds=list.filter(function(g){ return String(g.key).indexOf('dts:')===0; });
      if(ds.length){ ds.forEach(function(g){ out.push({ key:g.key, label:g.label }); }); return; } }
    out.push({ key:k, label:stuSchoolName_(k) });
  });
  return out;
}
function stuDtsBind_(campus, done){
  var A=stuAddState_(), on_=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on_('stuDtsNewOpen', function(){ gpTap(); A.dts=Object.assign({}, A.dts, { open:true }); render(); var x=document.getElementById('stuDtsName'); if(x) x.focus(); });
  on_('stuDtsCancel', function(){ A.dts=null; render(); });
  [['stuDtsName','name'],['stuDtsFrom','from'],['stuDtsTo','to']].forEach(function(x){ var el=document.getElementById(x[0]); if(el) el.oninput=function(){ A.dts=Object.assign({}, A.dts); A.dts[x[1]]=el.value; }; });
  on_('stuDtsSave', function(){ var F=A.dts=Object.assign({}, A.dts); if(F.saving) return;
    var name=String(F.name||'').trim(), from=F.from||'';
    if(!name){ var n=document.getElementById('stuDtsName'); if(n) n.focus(); showMsg(t('Say which DTS — for example October 2026.')); return; }
    if(!from && !/\b(19|20)\d\d\b/.test(name)){ var f=document.getElementById('stuDtsFrom'); if(f) f.focus(); showMsg(t('Add the day it starts, or the year in its name.')); return; }
    F.saving=true; render();
    run('stuDtsSchool',[S.auth.user,S.auth.pin,campus,{ name:name, from:from, to:F.to||'', year:from ? +from.slice(0,4) : +((name.match(/\b(19|20)\d\d\b/)||[])[0]||0) }],function(d){
      if(!d || !d.ok){ F.saving=false; showMsg(d && d.err==='bad_school' ? t('Check the name and the dates.') : d && d.err==='not_authorized' ? t('Only admins and the DTS staff can do this.') : t('Could not save')); render(); return; }
      A.dts=null; A.school=d.key; showMsg(gpT('{school} is set up — its link is for it alone.',{school:d.label})); if(done) done(); render();
    }, function(){ F.saving=false; showMsg(t('Could not save')); render(); }); });
}
/* "Which DTS is this?" — names the school (the card's own, or a new one) */
function stuDtsFormHtml_(campus, forCard){
  var F=(S.stuAdd && S.stuAdd.dts)||{};
  return '<div class="stuDtsForm" id="stuDtsForm">'+
    '<p class="sub" style="margin:0 0 8px">'+esc(forCard ? t('Say which DTS this is first, so its link is for that school and nobody else.') : t('Set up a DTS school, so its students and its link belong to it.'))+'</p>'+
    '<label class="f" for="stuDtsName">'+esc(t('Which DTS?'))+'</label><input type="text" id="stuDtsName" maxlength="80" value="'+esc(F.name||'')+'" placeholder="'+esc(t('e.g. October 2026'))+'">'+
    '<div class="dateRow"><div><label class="f" for="stuDtsFrom">'+esc(t('Starts'))+'</label><input type="date" id="stuDtsFrom" value="'+esc(F.from||'')+'"></div>'+
    '<div><label class="f" for="stuDtsTo">'+esc(t('Ends (if known)'))+'</label><input type="date" id="stuDtsTo" value="'+esc(F.to||'')+'"></div></div>'+
    '<div class="btnRow"><button class="btn" id="stuDtsSave"'+(F.saving?' disabled':'')+'>'+esc(F.saving ? t('Saving…') : forCard ? t('Make it this school') : t('Set up the school'))+'</button>'+
    (forCard ? '' : '<button class="btn ghost" id="stuDtsCancel">'+esc(t('Cancel'))+'</button>')+'</div></div>';
}
function stuAddNames_(text){ return String(text||'').split(/\r?\n/).map(function(x){ return x.replace(/[\t,;]+/g,' ').replace(/\s+/g,' ').trim(); }).filter(Boolean); }
/* the campus's schools: its groups from the server, and a card for each school it runs with nobody in it yet */
function stuSchoolsOf_(campus){
  var G=(S.stuGroups||{})[campus]; if(!G || !G.ok) return null;
  var list=(G.groups||[]).slice();
  (STU_SCHOOLS[campus]||[]).forEach(function(k){ if(!list.some(function(g){ return g.school===k; })) list.push({ key:k, school:k, label:stuSchoolName_(k), members:[], link:{ has:false } }); });
  var order=STU_SCHOOLS[campus]||[];
  return list.sort(function(a,b){ return order.indexOf(a.school)-order.indexOf(b.school) || String(a.from||'').localeCompare(String(b.from||'')); });
}
function stuAdminHtml_(){
  var A=stuAddState_(), campus=A.campus, h=(S.stuRm && typeof adminStuRemovedHtml_==='function' ? adminStuRemovedHtml_() : '')+addCampusTabsHtml_('data-stucampus', campus)+'<div id="stuAdmin">';
  h+='<p class="looseWhy">'+esc(t('Each school on this campus, with the students accepted through the portal and anyone added by hand. Invite to app makes one link for the school: each student taps their name, signs in with Google, and has the student app.'))+'</p>';
  /* ✍️ by hand */
  if(A.result){ var R=A.result;
    h+='<div class="card stuAddDone" id="stuAddDone">'+(R.added.length ? '<p style="margin:0 0 6px"><b>✅ '+esc(gpT('{n} students added to {school} · {campus}',{n:R.added.length, school:stuSchoolName_(R.school), campus:campusName(R.campus)}))+'</b></p>' : '')+
      (R.skipped.length ? '<ul class="addpSkip" id="stuAddSkip">'+R.skipped.map(function(x){ return '<li><b>'+esc(x.name)+'</b> — '+esc(x.err==='exists' ? t('already a student on this campus') : x.err==='twice' ? t('typed twice') : t('not added'))+'</li>'; }).join('')+'</ul>' : '')+
      (R.added.length ? '<p class="hint" style="margin:4px 0 0">'+esc(t('They are on their school’s card below — Invite to app sends the class its link.'))+'</p><details class="stuOne" id="stuAddOne"><summary>'+esc(t('Or send each one their own link'))+'</summary>'+R.added.map(function(x){
        return '<div class="stuOneRow"><b>'+esc(x.name)+'</b><button class="btn ghost sm" data-stuone="'+esc(x.id)+'">'+esc(t('Copy their link'))+'</button></div>'; }).join('')+'</details>' : '')+
      '<button class="linkbtn" id="stuAddAgain" style="width:auto;margin:8px 0 0;padding:0">'+esc(t('Done'))+'</button></div>';
  } else if(A.hand){
    var n=stuAddNames_(A.text).length;
    h+='<div class="card" id="stuAddHand"><div class="goalCardTitle">✍️ '+esc(gpT('Add names by hand · {campus}',{campus:campusName(campus)}))+'</div>'+
      '<label class="f">'+esc(t('School'))+'</label><div class="stuSeats" id="stuAddSchools">'+stuAddKeys_(campus).map(function(x){ return '<button class="chip'+(x.key===A.school?' on':'')+'" data-stuaddschool="'+esc(x.key)+'" aria-pressed="'+(x.key===A.school)+'">'+esc(x.label)+'</button>'; }).join('')+'</div>'+
      '<label class="f" for="stuAddNames">'+esc(t('Their names — one a line'))+'</label>'+
      '<textarea id="stuAddNames" rows="6" placeholder="Sokha Chan&#10;Dara Lim">'+esc(A.text)+'</textarea>'+
      '<div class="btnRow"><button class="btn" id="stuAddGo"'+(A.saving || !n ? ' disabled' : '')+'>'+esc(A.saving ? t('Adding…') : n>1 ? gpT('Add {n} students',{n:n}) : t('Add the student'))+'</button><button class="btn ghost" id="stuAddCancel">'+esc(t('Cancel'))+'</button></div></div>';
  } else h+='<button class="btn ghost" id="stuAddHandOpen">✍️ '+esc(t('Add names by hand'))+'</button>';
  /* 🏫 the schools */
  var list=stuSchoolsOf_(campus), G=(S.stuGroups||{})[campus];
  h+='<h3 class="adminStuH">🏫 '+esc(gpT('Schools · {campus}',{campus:campusName(campus)}))+'</h3>';
  if((STU_SCHOOLS[campus]||[]).indexOf('dts')>-1 && list && !list.some(function(g){ return g.key==='dts'; }))
    h+=(A.dts && A.dts.open ? '<div class="card">'+stuDtsFormHtml_(campus, false)+'</div>' : '<button class="linkbtn" id="stuDtsNewOpen" style="width:auto;margin:0 0 10px;padding:0">＋ '+esc(t('Set up a DTS school'))+'</button>');
  if(!list) h+='<p class="sub">'+esc(G && G.ok===false ? t('Could not load') : t('Loading…'))+'</p>';
  else h+=list.map(function(g, i){
    /* three plain states (Dec 2026, Andrew): ✓ accepted and in the student app · accepted, not in it yet (send the link) ·
       ⏳ still applying — the portal only; the student app opens once they are accepted */
    var ms=g.members||[], acc=ms.filter(function(m){ return m.ok; }).length, joined=ms.filter(function(m){ return m.ok && m.inApp; }).length,
      toAsk=acc-joined, wait=ms.length-acc, id='stuSchoolLink_'+i, open=!!A.inv[g.key] || !!A.urls[id];
    return '<div class="card stuSchool" data-stuschool="'+esc(g.key)+'"><div class="goalCardTitle">🎓 '+esc(g.label)+'</div>'+
      '<p class="sub" style="margin:2px 0 8px">'+esc(ms.length ? gpT('{n} on the list · {a} accepted · {j} in the student app',{n:ms.length, a:acc, j:joined}) : t('Nobody on the list yet'))+
        (g.link && g.link.has ? ' · 📲 '+esc(t('has a link')) : '')+'</p>'+
      (ms.length ? '<div class="stuNames">'+ms.map(function(m){ var inn=m.ok && m.inApp;
          return '<span class="stuName'+(inn?' in':'')+(m.ok?'':' wait')+'" data-stustate="'+(inn?'in':m.ok?'ask':'wait')+'">'+(inn?'✓ ':m.ok?'':'⏳ ')+esc(m.name)+'</span>'; }).join('')+'</div>'+
        '<div class="stuKey" data-stukey>'+
          (joined ? '<div>✓ '+esc(gpT('In the student app ({n})',{n:joined}))+'</div>' : '')+
          (toAsk ? '<div>'+esc(gpT('Accepted, not in the student app yet ({n}) — send them the link with Invite to app.',{n:toAsk}))+'</div>' : '')+
          (wait ? '<div>⏳ '+esc(gpT('Still applying ({n}) — the portal only for now. The student app opens once they are accepted.',{n:wait}))+'</div>' : '')+
        '</div>' : '')+
      (g.key==='dts' ? stuDtsFormHtml_(campus, true) :   /* plain "DTS": say which school first, then its link */
        open ? stuLinkBoxHtml_(id, g, A.urls[id]) : '<button class="btn" data-stuinvite="'+esc(g.key)+'" style="margin-top:10px">📲 '+esc(t('Invite to app'))+'</button>')+
      '<button class="btn ghost" data-stuschoolsee="'+esc(g.key)+'" style="margin-top:8px">👁 '+esc(t('See the student app'))+(joined ? ' · '+esc(gpT('{n} in it',{n:joined})) : '')+'</button></div>';
  }).join('');
  /* every profile (what HR → Students was): the profiles, See their app, archive a finished school */
  h+='<details class="stuAllFold" id="stuAllFold"'+(A.all?' open':'')+'><summary>📋 '+esc(t('Every student profile — see their app, or archive a finished school'))+'</summary>'+
    (A.all && typeof adminStudentsHtml_==='function' ? adminStudentsHtml_({ admin:true, campus:campus }) : '')+'</details>';
  return h+'</div>';
}
function stuGroupsLoad_(campus, force){
  var G=S.stuGroups=S.stuGroups||{};
  if(G[campus] && !force) return;
  G[campus]={ loading:true };
  run('schoolGroups',[S.auth.user,S.auth.pin,campus],function(d){ G[campus]=d||{ ok:false }; render(); }, function(){ G[campus]={ ok:false }; render(); });
}
function bindStuAdmin_(){
  if(!document.getElementById('stuAdmin')) return;
  var A=stuAddState_(), on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  stuGroupsLoad_(A.campus);
  document.querySelectorAll('[data-stucampus]').forEach(function(b){ b.onclick=function(){ gpTap(); A.campus=b.getAttribute('data-stucampus'); A.school=''; A.result=null; A.hand=false; A.urls={}; A.inv={}; S.adminStu=null; render(); }; });
  on('stuAddHandOpen', function(){ gpTap(); A.hand=true; render(); var ta=document.getElementById('stuAddNames'); if(ta) ta.focus(); });
  on('stuAddCancel', function(){ A.hand=false; render(); });
  document.querySelectorAll('[data-stuaddschool]').forEach(function(b){ b.onclick=function(){ gpTap(); A.school=b.getAttribute('data-stuaddschool'); render(); }; });
  var ta=document.getElementById('stuAddNames'), paint=function(){ var b=document.getElementById('stuAddGo'); if(!b) return; var n=stuAddNames_(A.text).length;
    b.disabled=A.saving || !n; b.textContent=A.saving ? t('Adding…') : n>1 ? gpT('Add {n} students',{n:n}) : t('Add the student'); };
  if(ta) ta.oninput=function(){ A.text=ta.value; paint(); };
  on('stuAddGo', function(){ var names=stuAddNames_(A.text); if(!names.length || A.saving) return;
    A.saving=true; paint();
    run('adminAddStudents',[S.auth.user,S.auth.pin,{ campus:A.campus, school:A.school, names:names }],function(d){ A.saving=false;
      if(!d || !d.ok){ showMsg(d && d.err==='no_names' ? t('Type at least one name.') : t('Could not add them')); render(); return; }
      A.result={ campus:d.campus, school:d.school, added:d.added||[], skipped:d.skipped||[] }; A.text=''; A.hand=false;
      S.adminStu=null; stuGroupsLoad_(A.campus, true);
      render(); if(A.result.added.length && typeof gpConfetti==='function') gpConfetti();
    }, function(){ A.saving=false; showMsg(t('Could not add them')); render(); }); });
  on('stuAddAgain', function(){ A.result=null; render(); });
  document.querySelectorAll('[data-stuone]').forEach(function(b){ b.onclick=function(){ var x=((A.result && A.result.added)||[]).filter(function(y){ return y.id===b.getAttribute('data-stuone'); })[0];
    if(x) gpCopyText_(stuOneMsg_(x.name, stuJoinUrl_(x.invite))); }; });
  document.querySelectorAll('[data-stuinvite]').forEach(function(b){ b.onclick=function(){ gpTap(); A.inv[b.getAttribute('data-stuinvite')]=true; render(); }; });
  stuDtsBind_(A.campus, function(){ stuGroupsLoad_(A.campus, true); });
  document.querySelectorAll('[data-stuschoolsee]').forEach(function(b){ b.onclick=function(){ gpTap(); stuSchoolViewOpen_(A.campus, b.getAttribute('data-stuschoolsee'), b); }; });
  var list=stuSchoolsOf_(A.campus)||[];
  stuLinkBind_(function(id){ return list[+String(id).replace('stuSchoolLink_','')]; }, function(){ return A.campus; }, function(id, url){ A.urls[id]=url; });
  var fold=document.getElementById('stuAllFold'); if(fold) fold.ontoggle=function(){ if(fold.open!==A.all){ A.all=fold.open; render(); } };
  if(A.all && typeof bindStudentsAdmin_==='function') bindStudentsAdmin_();
  else if(typeof bindStuRemove_==='function') bindStuRemove_();
}

/* ---------- 🧭 Teams ---------- */
function teamsAddHtml_(){
  var c=S.addTeamCampus=S.addTeamCampus||(S.me && S.me.campus)||'siemreap', T=(S.addTeams||{})[c];
  var h=addCampusTabsHtml_('data-addteamcampus', c)+'<div id="teamsAdd"><p class="looseWhy">'+esc(t('Each team that applied through the portal. Make its app link and send it to the team: each person taps their name and signs in with Google, and has the team’s view of the app.'))+'</p>';
  if(!T || T.loading) return h+'<p class="sub">'+esc(t('Loading…'))+'</p></div>';
  if(!T.ok) return h+'<p class="sub">'+esc(t('Could not load'))+'</p></div>';
  var today=todayStr(), list=(T.trips||[]).filter(function(tr){ return tr.candidateId && tr.status!=='cancelled' && (!tr.to || tr.to>=addDaysStr_(today, -30)); });
  list.sort(function(a,b){ return String(a.from||'9999').localeCompare(String(b.from||'9999')); });
  if(!list.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('No teams from the portal here or coming. A team gets its link once it applies through the portal.'))+'</p></div></div>';
  return h+list.map(function(tr){
    return '<div class="card teamAddRow" data-teamadd="'+esc(tr.candidateId)+'"><div class="goalCardTitle">🧭 '+esc(tr.name||t('A team'))+'</div>'+
      '<p class="sub" style="margin:2px 0 6px">'+esc([tr.from && tr.to ? fmtD(new Date(tr.from+'T00:00:00'))+' – '+fmtD(new Date(tr.to+'T00:00:00')) : t('Dates not set yet'), tr.size ? gpT('{n} people',{n:tr.size}) : ''].filter(Boolean).join(' · '))+'</p>'+
      (typeof teamAppLinkHtml_==='function' ? teamAppLinkHtml_(tr) : '')+'</div>';
  }).join('')+'</div>';
}
function addDaysStr_(d, n){ var x=new Date(d+'T00:00:00'); x.setDate(x.getDate()+n); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); }
function bindTeamsAdd_(){
  if(!document.getElementById('teamsAdd')) return;
  var c=S.addTeamCampus, T=S.addTeams=S.addTeams||{};
  document.querySelectorAll('[data-addteamcampus]').forEach(function(b){ b.onclick=function(){ gpTap(); S.addTeamCampus=b.getAttribute('data-addteamcampus'); render(); }; });
  if(!T[c]){ T[c]={ loading:true }; run('getTeamTrips',[S.auth.user,S.auth.pin,c],function(d){ T[c]=d||{ ok:false }; render(); }, function(){ T[c]={ ok:false }; render(); }); }
  if(typeof bindTeamAppLink_==='function') bindTeamAppLink_();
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
  var st=M.students||[], joined=st.filter(function(x){ return x.inApp; }).length;
  h+='<p class="sub" style="margin:0 0 10px">'+esc(gpT('{n} students · {j} in the student app',{n:st.length, j:joined}))+'</p>';
  (M.groups||[]).forEach(function(g, i){ h+=(g.key==='dts' ? '<div class="card">'+stuDtsFormHtml_(campus, true)+'</div>' : stuLinkBoxHtml_('stuMinLink'+i, g, M.urls['stuMinLink'+i]))+
    '<button class="btn ghost" data-stuminschool="'+esc(g.key)+'" style="margin:-4px 0 12px">👁 '+esc(gpT('See {school}’s student app',{school:g.label}))+'</button>'; });
  if(!st.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('No students yet. An admin adds them in Admin → Add people → Add students.'))+'</p></div>';
  st.forEach(stuRowReg_);
  h+=stuDupesHtml_(M.dupes, 'min');
  h+=st.map(function(x){
    return '<div class="card stuMinRow" data-stumin="'+esc(x.id)+'"><div class="stuMinTop">'+(x.type && typeof gpPAvatar==='function' ? gpPAvatar(x.type, x.sex||'female', 40) : '<span class="stuMinDot">'+esc(String(x.name||'?').charAt(0))+'</span>')+
      '<div style="flex:1;min-width:0"><b>'+esc(x.name)+'</b><div class="pmeta">'+esc(x.inApp ? t('In the student app') : x.joined ? t('Has an account — hasn’t opened the student app yet') : t('Not in the app yet'))+
        (x.mentor ? ' · '+esc(gpT('Mentor: {name}',{name:x.mentor.name}))+(x.mentor.ok ? '' : ' ('+t('waiting')+')') : x.joined ? ' · '+esc(t('No mentor yet')) : '')+
        (x.joined && x.goals.n ? ' · '+esc(gpT('Goals {d}/{n}',{d:x.goals.done, n:x.goals.n})) : '')+'</div>'+
        (x.type ? '<div class="pmeta">'+esc(x.type+(typeof pTheName==='function' ? ' · '+pTheName(x.type) : ''))+'</div>' : '')+'</div></div>'+
      (x.top && typeof gsChipHtml==='function' ? '<div class="sChips homeTileChips" style="margin-top:6px">'+x.top.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</div>' : '')+
      '<div class="pmeta">🔑 '+esc(stuLoginLine_(x))+'</div>'+
      '<div class="btnRow" style="margin-top:6px">'+(x.joined ? '<button class="btn ghost sm" data-stuminsee="'+esc(x.id)+'">'+esc(t('See their app'))+'</button>' :
        (x.invite ? '<button class="btn ghost sm" data-stuminone="'+esc(x.id)+'">'+esc(t('Copy their own link'))+'</button>' : ''))+stuLoginBtnHtml_(x)+'</div></div>';
  }).join('');
  return h+'</div>';
}
function bindStuMin_(){
  if(!document.getElementById('stuMin') || !S.stuMin || !S.stuMin.ok) return;
  var M=S.stuMin, campus=M.campus;
  stuDtsBind_(campus, function(){ S.stuMin=null; });
  stuLinkBind_(function(id){ return (M.groups||[])[+String(id).replace('stuMinLink','')]; }, function(){ return campus; },
    function(id, url){ M.urls[id]=url; var g=(M.groups||[])[+String(id).replace('stuMinLink','')]; if(g) g.has=true; });
  document.querySelectorAll('[data-stuminone]').forEach(function(b){ b.onclick=function(){ var x=(M.students||[]).filter(function(y){ return y.id===b.getAttribute('data-stuminone'); })[0];
    if(x && x.invite) gpCopyText_(stuOneMsg_(x.name, stuJoinUrl_(x.invite))); }; });
  document.querySelectorAll('[data-stuminschool]').forEach(function(b){ b.onclick=function(){ gpTap(); var sel=typeof mmSelected_==='function' ? mmSelected_() : null;
    stuSchoolViewOpen_(campus, b.getAttribute('data-stuminschool'), b, sel ? sel.dept+'|'+sel.min : '1'); }; });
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

/* ---------- Student sign-in, set up by their staff; one profile per student (Dec 2026, Uriah) ----------
   "Increase the ease of login for DTS students … manually logging them in, not through the portal … people are having a hard time
   creating multiple accounts, and then so I'm not able to merge them or manage them."
   - 🔑 Set up their sign-in (`[data-stulogin]`, on a student's page in Admin / HR and on My Ministry → Our students): their Gmail (the
     first Continue with Google opens their student app), a username and PIN, or a one-time link — then a message to send them.
     adminStudentLogin. Signing in on the GP app now opens the student app (gpStudentEnter_, 01-core.js), not the portal.
   - 👥 Might be the same person (`stuDupesHtml_`, from the server's `dupes`) and "Same person as…" on a student's page: pick the profile
     to keep (and, when both have a sign-in, which sign-in) → adminMergeStudents. All clicks are one document listener (stuLogClick_). */
var _stuRows={};
function stuRowReg_(r){ if(r && r.candId) _stuRows[r.candId]=r; return r; }
function stuLoginLine_(r){
  var L=r && r.login;
  if(!L) return t('No sign-in yet');
  var bits=[];
  if(L.email) bits.push(L.google ? gpT('Google: {email}',{email:L.email}) : gpT('Gmail: {email} (not used yet)',{email:L.email}));
  if(L.username && L.username!==L.email) bits.push(gpT('Username: {u}',{u:L.username}));
  if(L.link) bits.push(t('a sign-in link is waiting'));
  return bits.join(' · ') || t('Signed in on a phone');
}
function stuLoginBtnHtml_(r){
  stuRowReg_(r);
  return '<button type="button" class="btn small ghost" data-stulogin="'+esc(r.candId)+'">🔑 '+esc(r.login ? t('Change their sign-in') : t('Set up their sign-in'))+'</button>';
}
function stuLoginCardHtml_(r){
  stuRowReg_(r);
  return '<div class="card adminStuCard" id="stuLoginCard"><div class="goalCardTitle">🔑 '+esc(gpT('How {name} signs in',{name:firstName_(r.name)}))+'</div>'+
    '<p class="sub" style="margin:0 0 8px" id="stuLoginNow">'+esc(stuLoginLine_(r))+'</p>'+
    '<p class="hint" style="margin:0 0 8px">'+esc(t('Set it up for them — their Gmail, a username and PIN, or a one-time link — and send them the message. They sign in on the YWAM GP app itself, not the portal.'))+'</p>'+
    stuLoginBtnHtml_(r)+'</div>';
}
function stuSuggestUser_(name){ var w=String(name||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]+/g,' ').trim().split(/\s+/).filter(Boolean);
  return (w.length>1 ? w[0]+'.'+w[w.length-1] : (w[0]||'student')).slice(0,20); }
function stuLogOpen_(id){
  var r=_stuRows[id]; if(!r) return;
  var L=r.login||{};
  S.stuLog={ id:id, name:r.name, tab:'gmail', email:L.email||'', user:L.username && L.username.indexOf('@')<0 ? L.username : stuSuggestUser_(r.name),
    pin:String(Math.floor(1000+Math.random()*9000)), busy:false, err:'', msg:'' };
  stuLogDraw_();
}
function stuLogClose_(){ S.stuLog=null; var root=document.getElementById('stuLogRoot'); if(root) root.remove(); render(); }
function stuLogMsg_(kind, L, tok){
  var X=S.stuLog, first=String(X.name||'').split(' ')[0]||X.name, url=addpAppUrl_();
  if(kind==='link') return gpT('Hi {name}! Tap this link on your phone to open your student app (it works once, for 3 days):',{name:first})+'\n'+url+'?signin='+tok;
  if(kind==='pin') return gpT('Hi {name}! Your student app is ready. On your phone, open {url}, tap “A student with a username and PIN? Sign in here” and sign in with:',{name:first, url:url})+'\n'+
    gpT('Username: {u}',{u:L.username})+'\n'+gpT('PIN: {pin}',{pin:X.pin});
  return gpT('Hi {name}! Your student app is ready. On your phone, open {url} and tap Continue with Google — choose {email}.',{name:first, url:url, email:L.email});
}
function stuLogDraw_(){
  var X=S.stuLog, root=document.getElementById('stuLogRoot');
  if(!X){ if(root) root.remove(); return; }
  if(!root){ root=document.createElement('div'); root.id='stuLogRoot'; document.body.appendChild(root); }
  var tab=function(k, lbl){ return '<button type="button" class="chip'+(X.tab===k?' on':'')+'" data-stulogtab="'+k+'">'+esc(lbl)+'</button>'; };
  var ERR={ bad_email:t('That doesn’t look like an email address.'), email_taken:t('That Gmail is already on another profile — merge the two, or use another.'),
    bad_username:t('A username is 2 to 20 letters or numbers (a dot, dash or _ is fine too), no spaces.'), bad_pin:t('The PIN is 4 numbers.'),
    username_taken:t('That username is taken — choose another.'), not_authorized:t('Only this school’s staff, HR and admins can do this.'),
    not_student_account:t('That account is not a student account — nothing was changed') };
  var body;
  if(X.msg) body='<p class="sub" style="margin:0 0 6px">✅ '+esc(t('Done. Send them this:'))+'</p><textarea id="stuLogMsg" rows="5" readonly style="width:100%">'+esc(X.msg)+'</textarea>'+
    '<div class="btnRow"><button type="button" class="btn small" id="stuLogCopy">'+esc(t('Copy'))+'</button>'+
    (navigator.share ? '<button type="button" class="btn small ghost" id="stuLogShare">'+esc(t('Share'))+'</button>' : '')+
    '<a class="btn small ghost" target="_blank" rel="noopener" href="https://t.me/share/url?url=&text='+encodeURIComponent(X.msg)+'">Telegram</a></div>';
  else if(X.tab==='pin') body='<p class="hint" style="margin:0 0 6px">'+esc(t('For a student with no Gmail. A new PIN signs them out on every other phone.'))+'</p>'+
    '<label class="f" for="stuLogUser">'+esc(t('Username'))+'</label><input type="text" id="stuLogUser" maxlength="20" autocapitalize="none" spellcheck="false" value="'+esc(X.user)+'">'+
    '<label class="f" for="stuLogPin">'+esc(t('PIN (4 numbers)'))+'</label><input type="text" id="stuLogPin" inputmode="numeric" maxlength="4" value="'+esc(X.pin)+'">'+
    '<button type="button" class="btn" id="stuLogSave"'+(X.busy?' disabled':'')+'>'+esc(X.busy ? t('Saving…') : t('Save the username and PIN'))+'</button>';
  else if(X.tab==='link') body='<p class="hint" style="margin:0 0 6px">'+esc(t('A link that signs them in on the phone they open it on. It works once, for 3 days.'))+'</p>'+
    '<button type="button" class="btn" id="stuLogSave"'+(X.busy?' disabled':'')+'>'+esc(X.busy ? t('Making…') : t('Make the sign-in link'))+'</button>';
  else body='<p class="hint" style="margin:0 0 6px">'+esc(t('The Gmail they use on their phone. The first time they tap Continue with Google, their student app opens — nothing to make.'))+'</p>'+
    '<label class="f" for="stuLogEmail">'+esc(t('Their Gmail'))+'</label><input type="email" id="stuLogEmail" maxlength="120" autocapitalize="none" spellcheck="false" placeholder="name@gmail.com" value="'+esc(X.email)+'">'+
    '<button type="button" class="btn" id="stuLogSave"'+(X.busy?' disabled':'')+'>'+esc(X.busy ? t('Saving…') : t('Save their Gmail'))+'</button>';
  root.innerHTML='<div class="scrim" id="stuLogScrim"></div><div class="gtSheet" id="stuLogSheet" role="dialog" aria-modal="true">'+
    '<div class="goalCardTitle">🔑 '+esc(gpT('{name}’s sign-in',{name:X.name}))+'</div>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(stuLoginLine_(_stuRows[X.id]))+'</p>'+
    (X.msg ? '' : '<div class="chips" style="margin:0 0 10px">'+tab('gmail','📧 '+t('Their Gmail'))+tab('pin','🔢 '+t('Username + PIN'))+tab('link','🔗 '+t('One-time link'))+'</div>')+
    (X.err ? '<div class="banner" id="stuLogErr">⚠️ '+esc(ERR[X.err]||t('Could not save'))+'</div>' : '')+body+
    '<div class="btnRow" style="margin-top:10px"><button type="button" class="btn ghost" id="stuLogClose">'+esc(X.msg ? t('Done') : t('Cancel'))+'</button></div></div>';
  var $=function(id){ return document.getElementById(id); };
  root.querySelectorAll('[data-stulogtab]').forEach(function(b){ b.onclick=function(){ X.tab=b.getAttribute('data-stulogtab'); X.err=''; stuLogDraw_(); }; });
  [['stuLogEmail','email'],['stuLogUser','user'],['stuLogPin','pin']].forEach(function(x){ var el=$(x[0]); if(el) el.oninput=function(){ X[x[1]]=el.value; }; });
  $('stuLogClose').onclick=stuLogClose_; $('stuLogScrim').onclick=stuLogClose_;
  var cp=$('stuLogCopy'); if(cp) cp.onclick=function(){ gpCopyText_(X.msg); showMsg(t('Copied')); };
  var sh=$('stuLogShare'); if(sh) sh.onclick=function(){ try { navigator.share({ text:X.msg }); } catch(e){} };
  var sv=$('stuLogSave'); if(sv) sv.onclick=function(){
    if(X.busy) return;
    var kind=X.tab, p;
    if(kind==='gmail'){ var em=String(X.email||'').trim().toLowerCase(); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){ X.err='bad_email'; stuLogDraw_(); return; } p={ email:em }; }
    else if(kind==='pin'){ var u=String(X.user||'').trim().toLowerCase(); if(!/^[a-z0-9._-]{2,20}$/.test(u)){ X.err='bad_username'; stuLogDraw_(); return; }
      if(!/^\d{4}$/.test(String(X.pin||''))){ X.err='bad_pin'; stuLogDraw_(); return; } p={ username:u, pin:String(X.pin) }; }
    else p={ link:true };
    X.busy=true; X.err=''; stuLogDraw_();
    run('adminStudentLogin',[S.auth.user,S.auth.pin,X.id,p],function(d){
      X.busy=false;
      if(!d || !d.ok){ X.err=(d && d.err) || 'x'; stuLogDraw_(); return; }
      var r=_stuRows[X.id]; if(r){ r.login=d.login; r.linked=true; r.joined=true; }
      X.msg=stuLogMsg_(kind, d.login||{}, d.token); stuLogDraw_();
    }, function(){ X.busy=false; X.err='x'; stuLogDraw_(); });
  };
}

/* 👥 Might be the same person — pairs from the server's `dupes`; ctx 'admin' (Admin / HR) or 'min' (My Ministry → Our students) */
function stuNotDupe_(){ try { return JSON.parse(lsGet('gp-stu-notdupe')||'[]')||[]; } catch(e){ return []; } }
function stuDupesHtml_(dupes, ctx){
  var hide=stuNotDupe_();
  var list=(dupes||[]).filter(function(p){ return _stuRows[p.a] && _stuRows[p.b] && hide.indexOf(p.a+'|'+p.b)<0; });
  if(!list.length) return '';
  return '<div class="card" id="stuDupes" data-stuctx="'+esc(ctx)+'"><div class="goalCardTitle">👥 '+esc(gpT('Might be the same person · {n}',{n:list.length}))+'</div>'+
    '<p class="hint" style="margin:0 0 8px">'+esc(t('Two profiles with names that look alike (or the same Gmail). If it’s one person, merge them so they have one profile and one sign-in.'))+'</p>'+
    list.map(function(p){ var A=_stuRows[p.a], B=_stuRows[p.b], open=S.stuMerge && S.stuMerge.a===p.a && S.stuMerge.b===p.b;
      return '<div class="stuDupe" data-studupe="'+esc(p.a+'|'+p.b)+'"><div><b>'+esc(A.name)+'</b> <span class="rowSub">'+esc(String(A.school||'').toUpperCase())+'</span> &nbsp;·&nbsp; <b>'+esc(B.name)+'</b> <span class="rowSub">'+esc(String(B.school||'').toUpperCase())+'</span>'+
        (p.why==='email' ? ' <span class="rowSub">· '+esc(t('same Gmail'))+'</span>' : '')+'</div>'+
        (open ? stuMergePanelHtml_(A, B, ctx) : '<div class="btnRow"><button type="button" class="btn small" data-stumergeopen="'+esc(p.a+'|'+p.b)+'">'+esc(t('Merge…'))+'</button>'+
          '<button type="button" class="btn small ghost" data-stunotdupe="'+esc(p.a+'|'+p.b)+'">'+esc(t('Not the same person'))+'</button></div>')+'</div>'; }).join('')+'</div>';
}
function stuMergePanelHtml_(A, B, ctx){
  var M=S.stuMerge, keep=M.keep, both=A.linked && B.linked;
  var who=function(r, attr, on){ return '<button type="button" class="suChoice'+(on?' on':'')+'" '+attr+'="'+esc(r.candId)+'"><b>'+esc(r.name)+'</b><span>'+esc(stuLoginLine_(r))+'</span></button>'; };
  return '<div class="stuMergePanel" id="stuMergePanel" data-stuctx="'+esc(ctx)+'"><p class="sub" style="margin:6px 0 4px">'+esc(t('Which profile do we keep? The other one comes off the list.'))+'</p>'+
    '<div class="suChoices">'+who(A,'data-stumkeep',keep===A.candId)+who(B,'data-stumkeep',keep===B.candId)+'</div>'+
    (both ? '<p class="sub" style="margin:8px 0 4px">'+esc(t('Both have a sign-in. Which one do they keep using? The other is deleted.'))+'</p>'+
      '<div class="suChoices">'+who(A,'data-stumacct',M.acct===A.candId)+who(B,'data-stumacct',M.acct===B.candId)+'</div>' : '')+
    '<div class="btnRow"><button type="button" class="btn" id="stuMergeGo"'+(!keep || (both && !M.acct) || M.busy ? ' disabled' : '')+'>'+esc(M.busy ? t('Merging…') : t('Merge them'))+'</button>'+
    '<button type="button" class="btn ghost" id="stuMergeCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
function stuMergeWithHtml_(r){
  var L=S.adminStu; if(!L || !L.ok) return '';
  var others=[]; Object.keys(L.schools||{}).forEach(function(k){ (L.schools[k]||[]).forEach(function(x){ if(x.candId!==r.candId && (x.campus||'siemreap')===(r.campus||'siemreap')){ stuRowReg_(x); others.push(x); } }); });
  if(!others.length) return '';
  others.sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
  var M=S.stuMerge, open=M && M.a===r.candId && M.with;
  return '<div class="card adminStuCard" id="stuMergeCard"><div class="goalCardTitle">👥 '+esc(t('Same person as another profile?'))+'</div>'+
    '<select id="stuMergeWith" aria-label="'+esc(t('The other profile'))+'"><option value="">'+esc(t('Choose the other profile…'))+'</option>'+
    others.map(function(x){ return '<option value="'+esc(x.candId)+'"'+(open && M.b===x.candId?' selected':'')+'>'+esc(x.name+(x.school ? ' · '+String(x.school).toUpperCase() : ''))+'</option>'; }).join('')+'</select>'+
    (open && _stuRows[M.b] ? stuMergePanelHtml_(r, _stuRows[M.b], 'admin') : '')+'</div>';
}
function stuLogClick_(e){
  var el=e.target && e.target.closest ? e.target.closest('[data-stulogin],[data-stumergeopen],[data-stunotdupe],[data-stumkeep],[data-stumacct],#stuMergeGo,#stuMergeCancel') : null;
  if(!el) return;
  if(el.hasAttribute('data-stulogin')){ gpTap(); stuLogOpen_(el.getAttribute('data-stulogin')); return; }
  if(el.hasAttribute('data-stumergeopen')){ var ab=el.getAttribute('data-stumergeopen').split('|'); S.stuMerge={ a:ab[0], b:ab[1], keep:'', acct:'' }; render(); return; }
  if(el.hasAttribute('data-stunotdupe')){ var h=stuNotDupe_(); h.push(el.getAttribute('data-stunotdupe')); lsSet('gp-stu-notdupe', JSON.stringify(h.slice(-300))); render(); return; }
  var M=S.stuMerge; if(!M) return;
  if(el.hasAttribute('data-stumkeep')){ M.keep=el.getAttribute('data-stumkeep'); render(); return; }
  if(el.hasAttribute('data-stumacct')){ M.acct=el.getAttribute('data-stumacct'); render(); return; }
  if(el.id==='stuMergeCancel'){ S.stuMerge=null; render(); return; }
  if(el.id==='stuMergeGo'){
    var keep=M.keep, drop=keep===M.a ? M.b : M.a, K=_stuRows[keep], D=_stuRows[drop];
    if(!keep || !K || !D || M.busy) return;
    if(!gpAsk_(gpT('Merge {drop} into {keep}? {drop} comes off the list; one profile and one sign-in stay.',{drop:D.name, keep:K.name}))) return;
    var ctx=(el.closest('[data-stuctx]')||{}).getAttribute ? el.closest('[data-stuctx]').getAttribute('data-stuctx') : 'admin';
    M.busy=true; render();
    run('adminMergeStudents',[S.auth.user,S.auth.pin,keep,drop,M.acct||''],function(d){
      if(!d || !d.ok){ M.busy=false; showMsg(d && d.err==='campus' ? t('They are on different campuses — they can’t be merged.') : t('Could not merge')); render(); return; }
      S.stuMerge=null;
      if(d.schools) S.adminStu=d; else S.adminStu=null;
      if(ctx==='min') S.stuMin=null;
      if(S.adminStuId===drop){ S.adminStuId=keep; }
      S.adminStuView=null;
      showMsg(gpT('Merged — {name} has one profile now.',{name:K.name})); render();
    }, function(){ M.busy=false; showMsg(t('Connection problem — try again.')); render(); });
  }
}
document.addEventListener('click', stuLogClick_);
document.addEventListener('change', function(e){
  var el=e.target; if(!el || el.id!=='stuMergeWith') return;
  var V=S.adminStuView; if(!V || !V.student) return;
  S.stuMerge=el.value ? { a:V.student.candId, b:el.value, keep:V.student.candId, acct:'', with:true } : null; render();
});
/* the server's stuNameSim_ (api.js), so the school link asks "Is this you?" before anything is sent */
function stuNameWordsC_(n){ return String(n||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^\p{L}\p{N}\s]+/gu,' ').split(/\s+/).filter(Boolean); }
function stuLevC_(a, b){ if(Math.abs(a.length-b.length)>2) return 9; var prev=[], j, i; for(j=0;j<=b.length;j++) prev[j]=j;
  for(i=1;i<=a.length;i++){ var cur=[i]; for(j=1;j<=b.length;j++) cur[j]=Math.min(prev[j]+1, cur[j-1]+1, prev[j-1]+(a[i-1]===b[j-1]?0:1)); prev=cur; } return prev[b.length]; }
function stuNameSimC_(a, b){
  var A=stuNameWordsC_(a), B=stuNameWordsC_(b); if(!A.length || !B.length) return false;
  var ja=A.join(''), jb=B.join(''); if(ja===jb) return true;
  if(A.slice().sort().join(' ')===B.slice().sort().join(' ')) return true;
  var near=function(x, y){ return x.length>=6 && y.length>=6 && stuLevC_(x, y)<=(Math.min(x.length, y.length)>=10 ? 2 : 1); };
  if(near(ja, jb) || near(A.slice().sort().join(''), B.slice().sort().join(''))) return true;
  var sh=A.length<=B.length ? A : B, lo=sh===A ? B : A;
  return sh.join('').length>=4 && lo.length>sh.length && sh.every(function(w){ return w.length>=2 && lo.indexOf(w)>-1; });
}
