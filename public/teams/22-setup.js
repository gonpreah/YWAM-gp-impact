/* My YWAM GP — teams.html: "Set up my profile", the steps after sign-up (Nov 2026, Andrew).
   Plain script, loaded in order by teams.html; the parts share one global scope.

   "When you make a new account, make it simple, just … your Gmail and … your name. And then once you make the
   account and once it's been approved by the admin, then it'll go over the steps of the information that it asks
   for … what ministry are you in and what kind of campus staff are you and did you fill out your staff contract."

   Then (Andrew, the same day): "when a new person creates an account and they sign in using their Gmail, it will log
   them into the app … you put in all the information … but you still can't access the other parts of the app until
   the admin approves the account". So a new account is signed in at once (S.awaiting, from the boot), answers these
   steps, then sees the waiting page (awaitingHtml_) until an admin's yes opens the whole app.

   A new account carries setupTodo (staffRegister) until these steps are done. One question a screen, a Back
   button, a bar showing how far along; nothing is saved until the last step, which sends it all in one
   updateProfile with setupDone — so leaving half-way just starts the steps again next time. The steps start from
   what the profile already has (an invite link's campus / department / ministry). Moving into Campus Leadership
   still waits for an admin (updateProfile keeps it as a request) and the last screen says so. */
/* Dec 2026 (Andrew: "more interactive like filling out a jotform form … separate things or categorize … next button"):
   four parts, one question a screen — About you (name, birthday, home country), Where you serve (campus, ministry, kind of
   staff), Your mentor, Papers — with the parts named on top, a bar, a slide between screens and Enter for Next. */
var SU_STEPS=['hello','name','birthday','country','campus','ministry','kind','mentor','papers'];
var SU_PARTS=[{ id:'about', icon:'🙂', label:'About you', steps:['name','birthday','country'] },
  { id:'serve', icon:'🏠', label:'Where you serve', steps:['campus','ministry','kind'] },
  { id:'mentor', icon:'🤝', label:'Your mentor', steps:['mentor'] },
  { id:'papers', icon:'📝', label:'Papers', steps:['papers'] }];
/* what waits for an admin when someone picks it for themself (heldMove_ in api.js): Campus Leadership, Finances, any school */
function suHeld_(dept, min){ return dept===BL_DEPT || dept+'|'+min==='Skills Training|Finances' || !!SCHOOL_TOOL[dept+'|'+min] || (dept==='Leadership Development' && LD_SCHOOL_MINISTRIES.indexOf(min)>-1); }
function suHeldNote_(){ var n=document.getElementById('suCltNote'), d=(document.getElementById('su_dept')||{}).value, m=(document.getElementById('su_ministry')||{}).value; if(!n) return; n.style.display=suHeld_(d, m) ? '' : 'none'; n.textContent='🧭 '+(d===BL_DEPT ? t('A Campus Leadership role waits for an admin to approve it.') : t('This ministry waits for an admin’s yes.')); }
function suWaitHtml_(on){ var q=S.profile && S.profile.cltRequest; if(!on && !q) return ''; return '<div class="banner">🧭 '+esc(q && q.dept ? gpT('Your move to {title} is waiting for an admin to approve it.',{title:cltRequestTitle_(q)}) : t('Your Campus Leadership role is waiting for an admin to approve it.'))+'</div>'; }
function suPartOf_(step){ for(var i=0;i<SU_PARTS.length;i++) if(SU_PARTS[i].steps.indexOf(step)>-1) return i; return -1; }
function setupWanted_(){
  if(!S.me || S.guest || S.board || S.student || S.stuPreview || gpTasksApp_()) return false;
  return !!(S.me.setupTodo || (S.setup && (S.setup.step==='done' || S.setup.editing)));
}
function setupDraft_(){
  if(S.setup && S.setup.d) return S.setup;
  var m=S.me||{};
  S.setup={ step:'hello', dir:1, d:{ name:m.name||'', birthday:m.birthday||'', campus:m.campus||'', dept:m.dept||'', ministry:m.ministry||'', cdKind:'', role:m.role||'',
    staffType:m.staffType||'', country:m.country||'', mentorId:m.mentorId||'', contract:'' } };
  return S.setup;
}
function suHead_(step){
  var i=SU_STEPS.indexOf(step), n=SU_STEPS.length-1, part=suPartOf_(step);
  if(i<=0) return '';
  return '<div class="suParts" id="suParts">'+SU_PARTS.map(function(pt, k){
      return '<span class="suPart'+(k<part?' done':'')+(k===part?' on':'')+'" data-supart="'+pt.id+'">'+(k<part?'✓':pt.icon)+' <b>'+esc(t(pt.label))+'</b></span>'; }).join('')+'</div>'+
    '<div class="suBar" aria-hidden="true"><span style="width:'+Math.round(i/n*100)+'%"></span></div>'+
    '<div class="suCount">'+esc(gpT('Question {n} of {total}',{n:i, total:n}))+'</div>';
}
function suNav_(nextLabel){
  return '<div class="suNav"><button class="btn ghost" id="suBack">← '+esc(t('Back'))+'</button>'+
    '<button class="btn" id="suNext">'+esc(nextLabel||t('Next'))+'</button></div>';
}
function setupHtml_(){
  var su=setupDraft_(), d=su.d, step=su.step, first=String((S.me && S.me.name)||'').split(' ')[0];
  var h='<div class="suWrap" id="setup" data-sustep="'+esc(step)+'">'+suHead_(step)+'<div class="suCard '+(su.dir<0?'suBackIn':'suIn')+'" id="suCard">';
  if(step==='hello'){
    h+='<div class="suHello">👋</div><h2>'+esc(gpT('Welcome to YWAM GP, {name}!',{name:first}))+'</h2>'+
      '<p class="sub" id="suHelloNote">'+esc(S.awaiting ? t('A few short questions so the app fits you — about a minute. Then an admin says yes, and the whole app opens up.') : S.me && S.me.fromApp ? t('Your application is done and you’re on staff! We’ve filled in what your application already told us — check each answer, change anything, and add the rest. About a minute.') : t('An admin has said yes to your profile. A few short questions so the app fits you — about a minute.'))+'</p>'+
      '<div class="suPlan">'+SU_PARTS.map(function(pt){ return '<div>'+pt.icon+' '+esc(t(pt.label))+'</div>'; }).join('')+'</div>'+
      '<button class="btn" id="suNext">'+esc(t('Let’s start'))+'</button>';
  } else if(step==='name'){
    h+='<h2>'+esc(t('What’s your full name?'))+'</h2><p class="sub">'+esc(t('As the team will see it — first name and last name.'))+'</p>'+
      '<input type="text" id="su_name" autocomplete="name" maxlength="80" value="'+esc(d.name)+'">'+suNav_();
  } else if(step==='birthday'){
    h+='<h2>'+esc(t('When is your birthday?'))+'</h2><p class="sub">'+esc(t('So the team can celebrate you. Only you and the admins see it.'))+'</p>'+
      '<input type="date" id="su_bday" value="'+esc(d.birthday)+'" max="'+esc(String(new Date().getFullYear()-10)+'-12-31')+'">'+
      '<div class="hint">'+esc(t('You can leave it empty and add it later.'))+'</div>'+suNav_(d.birthday ? t('Next') : t('Skip'));
  } else if(step==='campus'){
    h+='<h2>'+esc(t('Which campus are you at?'))+'</h2><div class="suChoices">'+CAMPUSES.map(function(c){
      return '<button class="suChoice'+(d.campus===c.id?' on':'')+'" data-sucampus="'+esc(c.id)+'">🏠 '+esc(c.name)+'</button>'; }).join('')+'</div>'+
      suNav_();
  } else if(step==='ministry'){
    var depts=deptsFor(d.campus||'poipet');
    h+='<h2>'+esc(t('Where do you serve?'))+'</h2><p class="sub">'+esc(t('Your department and your ministry. This puts your team’s numbers and tasks on your page.'))+'</p>'+
      '<input type="hidden" id="su_campus" value="'+esc(d.campus)+'">'+
      '<label class="f">'+esc(t('Department'))+'</label><select id="su_dept"><option value="">'+esc(t('— choose —'))+'</option>'+depts.map(function(x){
        return '<option value="'+esc(x)+'"'+(d.dept===x?' selected':'')+'>'+esc(t(x))+'</option>'; }).join('')+'</select>'+
      '<label class="f">'+esc(t('Ministry'))+'</label><select id="su_ministry"></select>'+
      '<div class="hint">'+esc(t('Not sure of your ministry yet? Pick your department — you can change it any time in Profile & settings.'))+'</div>'+
      '<div class="hint" id="suCltNote"'+(suHeld_(d.dept, d.ministry)?'':' style="display:none"')+'>🧭 '+esc(d.dept===BL_DEPT ? t('A Campus Leadership role waits for an admin to approve it.') : t('This ministry waits for an admin’s yes.'))+'</div>'+
      '<label class="f">'+esc(t('Role / team (optional)'))+'</label><input type="text" id="su_role" value="'+esc(d.role)+'" placeholder="'+esc(t('e.g. Cafe barista, DTS staff'))+'">'+
      suNav_();
  } else if(step==='kind'){
    h+='<h2>'+esc(t('What kind of staff are you?'))+'</h2><div class="suChoices">'+STAFF_TYPES.map(function(ty){
      return '<button class="suChoice'+(d.staffType===ty.id?' on':'')+'" data-sukind="'+esc(ty.id)+'"><b>'+esc(t(ty.label))+'</b><span>'+esc(t(ty.hint))+'</span></button>'; }).join('')+'</div>'+
      suNav_();
  } else if(step==='country'){
    h+='<h2>'+esc(t('Where are you from?'))+'</h2>'+countryFieldHtml('su_country', d.country)+suNav_();
  } else if(step==='mentor'){
    var me=S.me||{}, people=(S.roster||[]).filter(function(p){ return p.id!==me.id && !p.applicant; }).sort(function(a,b){ return a.name<b.name?-1:1; });
    var here=people.filter(function(p){ return p.campus===d.campus; }), there=people.filter(function(p){ return p.campus!==d.campus; });
    var opt=function(p){ return '<option value="'+esc(p.id)+'"'+(d.mentorId===p.id?' selected':'')+'>'+esc(p.name)+(p.dept?' · '+esc(t(p.dept)):'')+'</option>'; };
    h+='<h2>'+esc(t('Who is your mentor?'))+'</h2><p class="sub">'+esc(t('Everyone at YWAM GP has a mentor — someone who meets with you twice a month. They see your private weekly check-ins, so pick someone you trust.'))+'</p>'+
      '<select id="su_mentor"><option value="">'+esc(t('I don’t know yet — choose later'))+'</option>'+
      (here.length ? '<optgroup label="'+esc(campusName(d.campus))+'">'+here.map(opt).join('')+'</optgroup>' : '')+
      (there.length ? '<optgroup label="'+esc(t('Other campus'))+'">'+there.map(opt).join('')+'</optgroup>' : '')+'</select>'+
      '<div class="hint">'+esc(t('They are asked first, and see nothing until they say yes.'))+'</div>'+suNav_();
  } else if(step==='papers'){
    h+='<h2>'+esc(t('Your staff contract'))+'</h2><p class="sub">'+esc(t('HR fills out your staff contract with you, in person, and you both sign it in the app.'))+'</p>'+
      '<p style="margin:12px 0 6px;font-weight:700">'+esc(t('Have you signed your staff contract with HR?'))+'</p><div class="suChoices two">'+
      [['yes','✅ '+t('Yes, I have')],['no','⏳ '+t('Not yet')]].map(function(o){
        return '<button class="suChoice'+(d.contract===o[0]?' on':'')+'" data-sucontract="'+o[0]+'">'+esc(o[1])+'</button>'; }).join('')+'</div>'+
      (d.contract==='no' ? '<div class="banner" id="suContractNo">💬 '+esc(t('No problem — tell HR you’re new, and they will set a time to fill it out with you.'))+'</div>' : '')+
      '<p class="hint" style="margin-top:12px">📝 '+esc(t('The Child Protection Agreement and any other papers everyone signs are in My contract — you can sign them right after this.'))+'</p>'+
      suNav_(su.saving ? t('Saving…') : t('Finish'));
  } else if(step==='done'){
    h+='<div class="suHello">🎉</div><h2>'+esc(t('You’re all set!'))+'</h2><p class="sub">'+esc(t('Your profile is ready. A couple of things to do when you can:'))+'</p>'+
      suWaitHtml_(su.clt)+
      '<button class="suChoice" data-sudone="profile"><b>📷 '+esc(t('Add a photo'))+'</b><span>'+esc(t('So the team knows your face.'))+'</span></button>'+
      '<button class="suChoice" data-sudone="mycontract"><b>📝 '+esc(t('Sign my papers'))+'</b><span>'+esc(t('The Child Protection Agreement and the rest, in My contract.'))+'</span></button>'+
      '<button class="btn" data-sudone="week" id="suHome">'+esc(t('Go to My Home'))+'</button>';
  }
  return h+'</div></div>';
}
/* read what is on the screen into the draft (before Back, Next, or a redraw) */
function suRead_(){
  var su=setupDraft_(), d=su.d, el=function(id){ return document.getElementById(id); };
  if(su.step==='name' && el('su_name')) d.name=String(el('su_name').value||'').replace(/\s+/g,' ').trim();
  if(su.step==='birthday' && el('su_bday')) d.birthday=String(el('su_bday').value||'');
  if(su.step==='ministry' && el('su_dept')){ d.dept=el('su_dept').value; var mv=minSelValue_('su_ministry','su_dept'); d.ministry=mv.ministry||''; d.cdKind=mv.cdKind||''; d.role=String(el('su_role').value||'').trim(); }
  if(su.step==='country' && el('su_country')) d.country=countryValue('su_country');
  if(su.step==='mentor' && el('su_mentor')) d.mentorId=el('su_mentor').value;
}
function suMissing_(){
  var su=setupDraft_(), d=su.d;
  if(su.step==='name' && d.name.length<2) return t('Type your name');
  if(su.step==='campus' && !d.campus) return t('Pick your campus');
  if(su.step==='ministry' && !d.dept) return t('Pick your department');
  if(su.step==='kind' && !d.staffType) return t('Pick one');
  if(su.step==='country' && !d.country) return t('Pick your country');
  if(su.step==='papers' && !d.contract) return t('Pick one');
  return '';
}
function suGo_(dir){
  var su=setupDraft_(), i=SU_STEPS.indexOf(su.step);
  suRead_();
  if(dir>0){
    var miss=suMissing_(); if(miss){ showMsg(miss); return; }
    if(su.step==='papers'){ suSave_(); return; }
  }
  if(dir<0 && su.editing && su.step==='name'){ S.setup=null; render(); return; }   // changing the answers: Back from the first goes back to waiting
  su.dir=dir;
  su.step=SU_STEPS[Math.max(0, Math.min(SU_STEPS.length-1, i+dir))];
  render(); window.scrollTo(0,0); suFocus_();
}
function suSave_(){
  var su=setupDraft_(), d=su.d;
  if(su.saving) return;
  su.saving=true; render();
  run('updateProfile',[S.auth.user, S.auth.pin, { name:d.name||undefined, birthday:d.birthday, campus:d.campus, dept:d.dept, ministry:d.ministry, cdKind:d.cdKind, role:d.role,
    staffType:d.staffType, country:d.country, mentorId:d.mentorId, setupDone:true }], function(r){
    su.saving=false;
    if(r && r.ok){
      if(r.staff) S.me=Object.assign({}, S.me, r.staff); if(S.me) delete S.me.setupTodo;
      if(r.profile) S.profile=Object.assign(S.profile||{}, r.profile);
      if(S.awaiting){ S.setup=null; S.awaitThanks=true; S.awaitClt=!!r.cltPending; }   // still waiting for the admin: the waiting page says thank you
      else if(S.me && S.me.onboardTodo){ S.setup=null; S.obClt=!!r.cltPending; S.view='week'; }   // let in already: Getting set up and the tour (42-tour.js)
      else { su.step='done'; su.clt=!!r.cltPending; }
      render(); window.scrollTo(0,0);
      try { if(typeof gpConfetti==='function') gpConfetti(); } catch(e){}
    } else { showMsg(t('Could not save — try again.')); render(); }
  }, function(){ su.saving=false; showMsg(t('No connection — try again when you are online.')); render(); });
}
function bindSetup_(){
  var root=document.getElementById('setup'); if(!root) return;
  var su=setupDraft_(), d=su.d;
  var nx=document.getElementById('suNext'); if(nx) nx.onclick=function(){ gpTap(); suGo_(1); };
  /* Enter is Next on a typed answer (not on a select, where Enter opens it) */
  root.onkeydown=function(e){ var tg=e.target; if(e.key==='Enter' && tg && tg.tagName==='INPUT' && !su.saving){ e.preventDefault(); suGo_(1); } };
  var bd=document.getElementById('su_bday'); if(bd && nx) bd.oninput=function(){ nx.textContent=bd.value ? t('Next') : t('Skip'); };
  var bk=document.getElementById('suBack'); if(bk) bk.onclick=function(){ gpTap(); suGo_(-1); };
  root.querySelectorAll('[data-sucampus]').forEach(function(b){ b.onclick=function(){
    gpTap(); var c=b.getAttribute('data-sucampus');
    if(c!==d.campus){ d.campus=c; if(deptsFor(c).indexOf(d.dept)===-1){ d.dept=''; d.ministry=''; } }
    su.dir=1; su.step='ministry'; render(); window.scrollTo(0,0); }; });
  root.querySelectorAll('[data-sukind]').forEach(function(b){ b.onclick=function(){ gpTap(); d.staffType=b.getAttribute('data-sukind'); su.dir=1; su.step='mentor'; render(); window.scrollTo(0,0); }; });
  root.querySelectorAll('[data-sucontract]').forEach(function(b){ b.onclick=function(){ gpTap(); d.contract=b.getAttribute('data-sucontract'); render(); }; });
  if(document.getElementById('su_ministry')){
    fillMinistrySelect('su_ministry','su_campus','su_dept', d.ministry, d.cdKind);
    var sd=document.getElementById('su_dept');
    sd.onchange=function(){ document.getElementById('su_ministry').value=''; fillMinistrySelect('su_ministry','su_campus','su_dept',''); suHeldNote_(); };
    document.getElementById('su_ministry').onchange=suHeldNote_; suHeldNote_();
  }
  var cs=document.getElementById('su_country'), cb=document.getElementById('su_country_other');
  if(cs && cb) cs.onchange=function(){ var o=cs.value==='__other'; cb.style.display=o?'':'none'; if(o) cb.focus(); };
  root.querySelectorAll('[data-sudone]').forEach(function(b){ b.onclick=function(){
    gpTap(); var v=b.getAttribute('data-sudone');
    S.setup=null;
    afterLogin();   // a fresh boot: the page is now about their campus and ministry
    if(v!=='week') S.view=v;
  }; });
}
/* the typed answer has the keyboard as a screen opens (not on a phone's first screen, where the keyboard would cover the plan) */
function suFocus_(){
  setTimeout(function(){ var i=document.querySelector('#suCard input[type=text]'); if(i && document.activeElement!==i){ try { i.focus(); var v=i.value; i.value=''; i.value=v; } catch(e){} } }, 60);
}
/* the tasks app (tasks.html) has no steps of its own: it says where to finish them */
function setupTaHtml_(){
  return '<div class="card" id="setupTa"><h2 style="margin-top:0">👋 '+esc(t('Finish setting up your profile'))+'</h2><p class="sub">'+esc(t('A few short questions in the YWAM GP app first — then your tasks are here.'))+'</p>'+
    '<a class="btn" href="teams.html">'+esc(t('Open the YWAM GP app'))+'</a></div>';
}

/* The waiting page: a new account, set up, until an admin says yes. What they answered, a way to change it, and a way
   to look again — the app opens on its own the next time it is opened after the yes. */
function awaitingHtml_(){
  var m=S.me||{}, first=String(m.name||'').split(' ')[0];
  var rows=[[t('Birthday'), m.birthday ? fmtDateNice_(m.birthday) : ''], [t('Campus'), m.campus ? campusName(m.campus) : ''], [t('Ministry'), [m.ministry ? t(m.ministry) : '', m.dept ? t(m.dept) : ''].filter(Boolean).join(' · ')],
    [t('Kind of staff'), m.staffType ? t(staffTypeLabel(m.staffType)) : ''], [t('Home country'), m.country||'']];
  var mentor=m.mentorId ? (S.roster||[]).filter(function(p){ return p.id===m.mentorId; })[0] : null;
  if(mentor) rows.push([t('Mentor'), mentor.name]);
  return '<div class="suWrap" id="awaiting"><div class="suHello">'+(S.awaitThanks ? '🙌' : '⏳')+'</div>'+
    '<h2>'+esc(S.awaitThanks ? gpT('Thank you, {name}!',{name:first}) : t('Waiting for an admin'))+'</h2>'+
    '<p class="sub">'+esc(t('Your profile is ready. An admin will look at it soon — once they say yes, the whole app opens up for you.'))+'</p>'+
    suWaitHtml_(S.awaitClt)+
    '<div class="card" id="awaitAnswers">'+rows.filter(function(r){ return r[1]; }).map(function(r){
      return '<div class="row"><span class="sub" style="margin:0">'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'; }).join('')+
    '<button class="linkbtn" id="awaitEdit">'+esc(t('Change my answers'))+'</button></div>'+
    awaitCodeHtml_()+
    '<button class="btn'+(S.joinCodeOn?' ghost':'')+'" id="awaitCheck">'+esc(t('Check again'))+'</button>'+
    '<button class="linkbtn" id="awaitOut">'+esc(t('Log out'))+'</button></div>';
}
/* "Either wait until approved by admin, or enter a code to get access" (Dec 2026, Andrew): only while an admin has set one */
function awaitCodeHtml_(){
  if(!S.joinCodeOn && !S.firstAdmin) return '';
  var c=S.joinTry||{};
  return '<div class="card awaitCode" id="awaitCode"><h3 style="margin:0 0 4px">🔑 '+esc(S.firstAdmin ? t('Setting up this site?') : t('Have an access code?'))+'</h3>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(S.firstAdmin ? t('This site has no admin yet. Type the admin code you set in Netlify (GP_ADMIN_CODE) and you become its first admin.') : t('If someone on staff gave you the code, type it here and the app opens now. If not, there’s nothing to do — an admin will say yes soon.'))+'</p>'+
    '<div class="awaitCodeRow"><input type="text" id="awaitCodeIn" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="'+esc(t('Access code'))+'" value="'+esc(c.v||'')+'">'+
    '<button class="btn" id="awaitCodeGo"'+(c.busy?' disabled':'')+'>'+esc(c.busy ? t('Checking…') : t('Open the app'))+'</button></div>'+
    (c.err ? '<div class="hint warn" id="awaitCodeErr">'+esc(c.err)+'</div>' : '')+'</div>';
}
function awaitCodeTry_(){
  var inp=document.getElementById('awaitCodeIn'); if(!inp) return;
  var c=S.joinTry=S.joinTry||{}; c.v=String(inp.value||'').trim();
  if(!c.v){ c.err=t('Type the code first'); render(); return; }
  if(c.busy) return;
  c.busy=true; c.err=''; render();
  run('staffJoinCode',[S.auth.user, S.auth.pin, c.v], function(r){
    c.busy=false;
    if(r && r.ok){
      S.joinTry=null; S.awaiting=false; S.awaitThanks=false;
      try { if(typeof gpConfetti==='function') gpConfetti(); } catch(e){}
      if(r.firstAdmin) S.firstAdmin=false;
      showMsg(r.firstAdmin ? t('You’re the first admin. Welcome!') : t('You’re in! Welcome to the YWAM GP app.'));
      afterLogin();
      return;
    }
    c.err = r && r.err==='has_admin' ? t('This site has an admin now — wait for them to say yes.') : r && r.err==='off' ? t('Access codes are switched off right now — wait for an admin.') : t('That code isn’t right. Check it with whoever gave it to you.');
    if(r && r.err==='off') S.joinCodeOn=false;
    render();
  }, function(){ c.busy=false; c.err=t('No connection — try again when you are online.'); render(); });
}
function bindAwaiting_(){
  if(!document.getElementById('awaiting')) return;
  var cg=document.getElementById('awaitCodeGo'); if(cg) cg.onclick=function(){ gpTap(); awaitCodeTry_(); };
  var ci=document.getElementById('awaitCodeIn'); if(ci) ci.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); awaitCodeTry_(); } };
  var ck=document.getElementById('awaitCheck'); if(ck) ck.onclick=function(){ gpTap(); S.awaitThanks=false; afterLogin(); };
  var ed=document.getElementById('awaitEdit'); if(ed) ed.onclick=function(){ gpTap(); S.awaitThanks=false; S.setup=null; setupDraft_().step='name'; S.setup.editing=true; render(); window.scrollTo(0,0); };
  var lo=document.getElementById('awaitOut'); if(lo) lo.onclick=function(){ S.awaiting=false; S.awaitThanks=false; S.setup=null; logout(); };
}

/* ---------- Look around: the app as it is, on a made-up campus (Nov 2026, Andrew) ----------
   "There's like a little area that says view it as a guest … it shows a view of the app, but none of the real data …
   just kind of a mock-up so that people can get an idea of what it looks like and how it works … the library [real],
   everything else just kind of a mock-up." The whole app, signed in as a made-up person (Dara Sok, the Cafe, Siem Reap):
   every call goes to the server as demoCall, which runs that same handler on a campus made up in memory for that one
   request (api.js) — so nothing real is read, and nothing is kept. The Library is the real one (its books are in the
   page). A bar on top says it's a preview, with Create my profile and Log in. gp-app-guest keeps it on the phone, as
   the guest mode before it did; if the preview can't load, the old guest tour (gpEnterGuestPlain_) takes over. */
var DEMO_QUIET={ markSeen:1, savePhotoThumb:1, libSaveReads:1, libSaveMine:1, saveDashLayout:1, saveQuickApps:1, catchSanta:1, catchFirework:1, fastSwipe:1, catchHoliday:1, staffProfile:1, teamRoster:1,
  cafeGet:1, libNotes:1, myContract:1, mcList:1, leadWeek:1, whosHereTeamPhotos:1, dtsBoard:1, hrList:1, libAudioIndex:1 };   // reads, and what the page saves on its own
var _demoNoteAt=0;
function gpDemoNote_(){
  if(Date.now()-_demoNoteAt<15000) return; _demoNoteAt=Date.now();
  setTimeout(function(){ showMsg(t('This is a preview — what you change here isn’t kept. Make a profile to use it for real.')); }, 350);
}
function gpEnterDemo_(view, as){
  if(!S.uview) lsSet(GUEST_KEY, '1');   // Admin → User view keeps the admin's own sign-in on the phone
  S.demo=true; S.guest=false; S.demoLoading=true; S.regMode=false; S.me=null; S.view=view||'week';
  S.auth={ user:as||'demo', pin:'0000' };
  render();
  run('getMyBoot',[S.auth.user, S.auth.pin],function(d){
    S.demoLoading=false;
    if(!(d && d.ok)){ gpDemoFallback_(); return; }
    S.me=d.staff; S.profile=d.profile; applyBoot(d); S.voiceOn=false; S.voiceHear=false;
    render(); window.scrollTo(0,0);
  }, function(){ S.demoLoading=false; gpDemoFallback_(); });
}
/* the preview couldn't load: the plain guest tour, on the page that was asked for (Base, from an old dashboard link) */
function gpDemoFallback_(){
  var want=S.view; S.demo=false; S.auth={ user:'', pin:'' };
  gpEnterGuestPlain_();
  if(want==='base' && S.view!=='base'){ S.view='base'; render(); }
}
function gpLeaveDemo_(toRegister){
  lsDel(GUEST_KEY); S.demo=false;
  logout();
  S.regMode=!!toRegister; S.view='week'; render(); window.scrollTo(0,0);
}
function gpDemoBarHtml_(){
  if(S.uview) return '<div class="banner demoBar" id="demoBar"><span>👁 '+esc(gpT('You’re seeing the app as {who} — made-up people and numbers. Nothing you change is kept.',{who:t(S.uview)}))+'</span>'+
    '<span class="demoBarBtns"><button class="btn small" id="uvBack">'+esc(t('Back to Admin'))+'</button></span></div>';
  return '<div class="banner demoBar" id="demoBar"><span>👀 '+esc(t('A preview of the app — the people and numbers are made up. The Library is real.'))+'</span>'+
    '<span class="demoBarBtns"><button class="btn small" id="demoReg">'+esc(t('Create my profile'))+'</button>'+
    '<button class="btn small ghost" id="demoLogin">'+esc(t('Log in'))+'</button></span></div>';
}
function bindDemo_(){
  var r=document.getElementById('demoReg'); if(r) r.onclick=function(){ gpTap(); gpLeaveDemo_(true); };
  var l=document.getElementById('demoLogin'); if(l) l.onclick=function(){ gpTap(); gpLeaveDemo_(false); };
  var g=document.getElementById('toGuest'); if(g) g.onclick=function(){ gpTap(); gpEnterDemo_(); };
  var ub=document.getElementById('uvBack'); if(ub) ub.onclick=function(){ gpTap(); uviewBack_(); };
}

/* ---------- two things missing from a profile, asked for right on My Home (Dec 2026, Uriah: the board's staff count said "not said yet") ----------
   Someone whose kind of staff or home country isn't on their profile is asked for just that, here, with nothing to go and find. "Later" hides it for a
   week on this phone. Not while the first-30-days card asks the same, nor in the preview; under a test browser only with gp-pgap-test set. */
function pgapNeeds_(){
  if(!S.me || S.demo || S.guest || S.board || S.awaiting) return [];
  try { if(navigator.webdriver && lsGet('gp-pgap-test')!=='1') return []; } catch(e){}
  var n=[]; if(!String(S.me.staffType||'').trim()) n.push('type'); if(!String(S.me.country||'').trim()) n.push('country');
  if(!n.length || Number(lsGet('gp-pgap-later')||0)>Date.now()) return [];
  return f30CardHtml_() ? [] : n;
}
function pgapHtml_(){
  var n=pgapNeeds_(); if(!n.length) return ''; var d=S.pgap||(S.pgap={ type:'' });
  return '<div class="card" id="pgap"><div class="goalCardTitle">👋 '+esc(n.length>1 ? t('Two quick things about you') : t('One quick thing about you'))+'</div><p class="hint" style="margin:2px 0 6px">'+esc(t('So the base knows who is here. You can change it any time in your profile.'))+'</p>'+
    (n.indexOf('type')>-1 ? '<label class="f">'+esc(t('What kind of staff are you?'))+'</label><div class="leadFilters" id="pgapType">'+STAFF_TYPES.map(function(ty){ return '<button class="leadSeg'+(d.type===ty.id?' on':'')+'" data-pgaptype="'+esc(ty.id)+'" aria-pressed="'+(d.type===ty.id)+'">'+esc(t(ty.label))+'</button>'; }).join('')+'</div>' : '')+
    (n.indexOf('country')>-1 ? countryFieldHtml('pgap_country', d.country||'') : '')+
    '<div class="btnRow" style="margin-top:10px"><button class="btn" id="pgapSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="pgapLater">'+esc(t('Later'))+'</button></div></div>';
}
function pgapKeep_(){ if(S.pgap && document.getElementById('pgap_country')) S.pgap.country=countryValue('pgap_country'); }
document.addEventListener('change', function(e){ if(!e.target || e.target.id!=='pgap_country') return; var o=document.getElementById('pgap_country_other'); if(o) o.style.display=e.target.value==='__other' ? '' : 'none'; });
document.addEventListener('click', function(e){
  var b=e.target && e.target.closest && e.target.closest('[data-pgaptype],#pgapSave,#pgapLater'); if(!b) return; gpTap();
  if(b.id==='pgapLater'){ lsSet('gp-pgap-later', String(Date.now()+7*864e5)); render(); return; }
  pgapKeep_(); var ty=b.getAttribute('data-pgaptype'); if(ty){ S.pgap.type=ty; render(); return; }
  var p={}, n=pgapNeeds_(); if(n.indexOf('type')>-1 && S.pgap.type) p.staffType=S.pgap.type; if(n.indexOf('country')>-1 && S.pgap.country) p.country=S.pgap.country;
  if(!Object.keys(p).length){ showMsg(t('Pick one first.')); return; }
  b.disabled=true;
  run('updateProfile',[S.auth.user, S.auth.pin, p], function(d){
    if(!d || !d.ok){ b.disabled=false; showMsg(t('Could not save')); return; }
    S.me=Object.assign({}, S.me, d.staff); S.profile=d.profile; saveStaffCard();
    (S.roster||[]).forEach(function(r){ if(r.id===S.me.id){ r.staffType=S.me.staffType; r.country=S.me.country; } });
    showMsg(t('Saved')); render(); }, function(){ b.disabled=false; showMsg(t('Could not save')); });
});
