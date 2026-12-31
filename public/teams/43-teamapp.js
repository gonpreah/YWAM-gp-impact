/* My YWAM GP — teams.html: a short-term team in the app (Dec 2026, Andrew).
   Plain script, loaded in order by teams.html; the parts share one global scope.

   "Move the teams into the impact app … share that same account in a link … team members click their name and sign in
   using google … a limited view customized for teams only … they will not see our base things … only the metrics that they
   input … the weekly morning chores and kitchen schedule … their outreach schedule … also the resources."

   - Joining (teams.html?team=<token>, teamJoinHtml_): the team's name and its people; tap your name, then Continue with
     Google (gglGo_('team') → teamAppJoin). The phone keeps the sign-in as gp-team, apart from a staff sign-in (gp-staff).
   - The team view (S.teamApp, teamAppRender_): its own bottom bar — Our team · Numbers · Outreach · Chores & meals ·
     Resources — and nothing of the base: every call goes through teamCall (the server's TEAM_APP_FNS), anything else is
     answered "no" right here, as the student app's door does.
   - Making the link: the team's leader (in the portal), the portal and HR staff who work the team, Outreach Teams' people
     (the Teams Database card here, teamAppLinkHtml_) and admins — teamAppLink. */
var TEAM_FNS_C={ getMyBoot:1, getDuty:1, teamSaveWeek:1, getVerseOfDay:1, getBible:1, bibleSave:1, bibleText:1, bibleAudio:1, evMyRef:1,
  saveMyPersonality:1, saveMyGStrengths:1, saveMyApest:1, saveMyWEnergy:1, teamTests:1, teamHuntTick:1, teamHuntPhoto:1, teamHuntPhotoGet:1,
  teamHuntGame:1, teamHuntGroups:1, teamHuntStart:1, teamHuntStop:1, teamHuntGameTick:1, teamHuntGamePhoto:1, teamHuntGamePhotoGet:1, cafeEventRsvp:1 };
var TEAM_VIEWS=['week','tnums','tout','sched','tres','khmer','bible','tests','ptest','ptype','gtest','gstr','thunt','tchurch'];
/* what an admin has switched off for teams (Admin → User view → What they can see; the server's viewAccess) */
function tOn_(f){ return !f || ((S.tappOff||[]).indexOf(f)===-1); }
var TEAM_VIEW_FEATURE={ thunt:'hunt', tchurch:'churches', tout:'outreach', tnums:'numbers', sched:'sched', tres:'resources', khmer:'khmer', bible:'bible', tests:'tests', ptest:'tests', ptype:'tests', gtest:'tests', gstr:'tests' };
var TEAM_KEY='gp-team';
/* drawn like the staff app's bar (Dec 2026, Andrew: "make the outreach team app view more like our impact app view"):
   the same line icons, not emoji */
var TEAM_SVG={
  invite:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>',
  week:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
  tout:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/></svg>',
  tnums:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M21 20H3"/></svg>',
  sched:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3"/><path d="M9 13v8"/><path d="M17 3c-1.7 0-3 2-3 5s1.3 4 3 4v9"/></svg>',
  tests:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
  tres:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></svg>',
  khmer:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/></svg>',
  soc:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 18h4"/></svg>',
  bible:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5 7.8 4.5 4 4.5v13c3.8 0 6.3.5 8 2 1.7-1.5 4.2-2 8-2v-13c-3.8 0-6.3.5-8 2z"/><path d="M12 6.5v13"/></svg>',
  cal:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M12 12.5v5M9.5 15h5"/></svg>',
  hunt:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>'
};
var TEAM_ICONS={}; ['week','tnums','tout','sched','tres'].forEach(function(k){ TEAM_ICONS[k]='<span class="ic">'+TEAM_SVG[k]+'</span>'; });

/* ---------- the link: taken out of the address before boot ---------- */
/* a school's link (teams.html?school=…, Dec 2026) joins the same way, into the student app (S.tjoin.kind 'school') */
function teamJoinTake_(){
  var tok='', kind='team';
  try { var q=new URLSearchParams(location.search||''); tok=q.get('team')||''; if(!tok && q.get('school')){ tok=q.get('school'); kind='school'; }
    if(tok){ q.delete('team'); q.delete('school'); var qs=q.toString(); history.replaceState(null, '', location.pathname+(qs?'?'+qs:'')+location.hash); } } catch(e){}
  try { if(tok) sessionStorage.setItem('gp-team-join', kind+':'+tok); else { var kept=sessionStorage.getItem('gp-team-join')||''; kind=kept.split(':')[0]==='school' ? 'school' : 'team'; tok=kept.split(':').pop(); } } catch(e){}
  if(!/^[a-f0-9]{48}$/.test(tok)) return false;
  lsSet('gp-team-was', String(Date.now()));   // this phone came from a team's (or school's) link: the staff sign-up says so (07-health-leave.js)
  S.tjoin={ token:tok, kind:kind, info:null, err:'', key:'', busy:false };
  run(kind==='school' ? 'schoolAppInfo' : 'teamAppInfo',[tok],function(d){
    if(!S.tjoin) return;
    if(d && d.ok){ S.tjoin.info=d; if(d.googleId){ _ggl.cfg={ google:d.googleId, redirect:false }; _ggl.asked=true; } }
    else { S.tjoin.err=(d && d.err) || 'gone'; try { sessionStorage.removeItem('gp-team-join'); } catch(e){} }
    render();
  }, function(){ if(S.tjoin){ S.tjoin.err='offline'; render(); } });
  return true;
}
var TJ_ERR={ gone:'This link has been replaced or doesn’t work any more — ask your team leader for the new one.',
  closed:'This team’s application is closed.', offline:'No connection — try again when you are online.',
  staff:'That Google account belongs to someone on staff — open the YWAM GP app and sign in as staff instead.',
  taken:'Someone already joined with that name. If it’s you, use the same Google account as before — or ask your team leader.',
  other_account:'That Google account already has a portal account of its own — choose another Google account.',
  other_team:'That Google account is already on another team — choose another Google account.',
  bad_person:'Pick your name first.', google:'Google didn’t confirm the sign-in — try again.',
  not_you:'That isn’t the Google account on your application — choose the one you applied with.',
  not_yet:'The app opens once you are accepted.',
  full:'Every place on this link is taken — ask the school’s staff for a new link.',
  on_list:'That name is already on the list — tap it above instead.',
  bad_username:'A username is 2 to 20 letters or numbers (a dot, dash or _ is fine too), no spaces.',
  bad_pin:'The PIN is 4 numbers.', pin_match:'The two PINs aren’t the same — type them again.',
  username_taken:'That username is taken — choose another.',
  already:'You’ve already joined — sign in with the Google account or username you used before.',
  maybe:'Is one of these you? Tap your name — or say you’re new.' };
function tjAsking_(J){ return !!(J && J.maybe && J.maybe.length && J.key==='new' && !J.sure); }
function teamJoinHtml_(){
  var J=S.tjoin, h='<div class="suWrap" id="teamJoin"><div class="suHello">👋</div>';
  /* A link that's gone (Dec 2026: a student from a team reached the STAFF sign-up from here — this page's one button was "Go to the
     sign-in page", and Continue with Google there offered "I'm new"): someone already in their team's app signs in to it with Google
     (mode 'teamlogin' — never a staff sign-up); staff have a small way to their own sign-in. */
  if(J.err && !J.info && typeof gglCfg_==='function') gglCfg_();   // is Google on? (the link's own answer, which says so, never came)
  if(J.err && !J.info) return h+'<h2>'+esc(t('This link doesn’t work'))+'</h2><p class="sub" id="tjErr">'+esc(t(TJ_ERR[J.err]||TJ_ERR.gone))+'</p>'+
    (J.notFound ? '<div class="banner" id="tjNotFound">⚠️ '+esc(t('We didn’t find that Google account on a team. Ask your team leader for your team’s link, then tap your name on it.'))+'</div>' : '')+
    (gglOn_() ? gglBtnHtml_('tjSignIn', t('Already joined? Sign in to my team’s app')) : '')+
    '<button class="btn ghost" id="tjLeave" style="margin-top:14px">'+esc(t('I’m on the YWAM GP staff — staff sign-in'))+'</button></div>';
  if(!J.info) return h+'<p class="sub">'+esc(t('Loading…'))+'</p></div>';
  var I=J.info, school=J.kind==='school';
  h+='<h2>'+esc(gpT('Join {team} in the YWAM GP app',{team:school ? I.school : I.team}))+'</h2>'+
    '<p class="sub">'+esc(school ? t('Your weekly goals and habits, your mentor, the weekly cooking and chores, and the Library — on your phone.') : t('Your team’s numbers, your outreach schedule, the chores and meals while you are here, and everything you need to know — on your phone.'))+'</p>'+
    '<h3 style="margin:14px 0 6px">'+esc(t('Who are you?'))+'</h3><div class="suChoices" id="tjPeople">'+(I.people||[]).map(function(p){
      return '<button class="suChoice'+(J.key===p.key?' on':'')+'" data-tjkey="'+esc(p.key)+'"><b>'+(p.role==='leader'||p.role==='co'?'👑 ':'')+esc(p.name)+'</b>'+
        (p.joined ? '<span>✓ '+esc(t('Already joined'))+'</span>' : p.role==='leader'||p.role==='co' ? '<span>'+esc(t('Team leader'))+'</span>' : '')+'</button>'; }).join('')+'</div>'+
    (school && I.open ? '<div class="tjNew" id="tjNewBox"><h3 style="margin:14px 0 6px">'+esc((I.people||[]).length ? t('Not on the list? Type your full name') : t('Type your full name'))+'</h3>'+
      '<input type="text" id="tjNewName" maxlength="80" autocomplete="name" value="'+esc(J.newName||'')+'" placeholder="'+esc(t('Your full name'))+'">'+
      '<button class="btn ghost" id="tjNewUse"'+(J.key==='new'?' disabled':'')+' style="margin-top:8px">'+esc(J.key==='new' ? t('✓ That’s me') : t('Use this name'))+'</button></div>' :
      '<p class="hint">'+esc(school ? t('Not on the list? The app opens once you are accepted — ask the school’s staff.') : t('Not on the list? Ask your team leader to add you to the team in the portal.'))+'</p>')+
    (J.err ? '<div class="banner" id="tjErr">⚠️ '+esc(t(TJ_ERR[J.err]||TJ_ERR.google))+'</div>' : '')+
    (tjAsking_(J) ? '<div class="card" id="tjMaybe"><b>'+esc(t('Is this you? Someone with a name like this is already on the list:'))+'</b><div class="suChoices" style="margin-top:6px">'+
      J.maybe.map(function(p){ return '<button class="suChoice" data-tjmaybe="'+esc(p.key)+'"><b>'+esc(p.name)+'</b>'+(p.joined ? '<span>✓ '+esc(t('Already joined'))+'</span>' : '')+'</button>'; }).join('')+'</div>'+
      '<button class="btn ghost" id="tjMaybeNo" style="margin-top:8px">'+esc(gpT('No — I’m new: {name}',{name:J.newName||''}))+'</button></div>' : '')+
    (J.key && !tjAsking_(J) ? (gglOn_() ? gglBtnHtml_('tjGoogle', t('Continue with Google')) : '<p class="sub" id="tjNoGoogle">'+esc(t('Signing in with Google isn’t set up on this site yet — ask the team at the base.'))+'</p>') : '')+
    (school && J.key && !tjAsking_(J) ? tjPinHtml_(J) : '')+
    (J.busy ? '<p class="sub">'+esc(t('Signing you in…'))+'</p>' : '')+'</div>';
  return h;
}
function bindTeamJoin_(){
  var root=document.getElementById('teamJoin'); if(!root) return;
  root.querySelectorAll('[data-tjkey]').forEach(function(b){ b.onclick=function(){ gpTap(); S.tjoin.key=b.getAttribute('data-tjkey'); S.tjoin.err=''; render(); }; });
  /* a school's link with places for people not on its list: they type their name (Dec 2026, Andrew: "make a link for 10 people") */
  var nn=document.getElementById('tjNewName'); if(nn) nn.oninput=function(){ S.tjoin.newName=nn.value; if(S.tjoin.key==='new'){ S.tjoin.key=''; render(); var x=document.getElementById('tjNewName'); if(x){ x.focus(); x.setSelectionRange(x.value.length, x.value.length); } } };
  var nu=document.getElementById('tjNewUse'); if(nu) nu.onclick=function(){ var v=String(S.tjoin.newName||'').replace(/\s+/g,' ').trim(); if(v.length<2){ var x=document.getElementById('tjNewName'); if(x) x.focus(); return; } gpTap(); S.tjoin.newName=v; S.tjoin.key='new'; S.tjoin.err=''; S.tjoin.sure=false;
    var near=((S.tjoin.info && S.tjoin.info.people)||[]).filter(function(p){ return typeof stuNameSimC_==='function' && stuNameSimC_(p.name, v); });
    S.tjoin.maybe=near.length ? near.slice(0,5) : null; render(); };
  var g=document.getElementById('tjGoogle'); if(g) g.onclick=function(){ gpTap(); gglGo_('team'); };
  root.querySelectorAll('[data-tjmaybe]').forEach(function(b){ b.onclick=function(){ gpTap(); S.tjoin.key=b.getAttribute('data-tjmaybe'); S.tjoin.maybe=null; S.tjoin.err=''; render(); }; });
  var mn=document.getElementById('tjMaybeNo'); if(mn) mn.onclick=function(){ gpTap(); S.tjoin.sure=true; S.tjoin.maybe=null; S.tjoin.err=''; render(); };
  bindTjPin_();
  var si=document.getElementById('tjSignIn'); if(si) si.onclick=function(){ gpTap(); gglGo_('teamlogin'); };
  var l=document.getElementById('tjLeave'); if(l) l.onclick=function(){ S.tjoin=null; try { sessionStorage.removeItem('gp-team-join'); } catch(e){} render(); };
}
/* No Gmail? A student makes a username and a 4-digit PIN on the school's link (Dec 2026, Andrew: "if a student doesnt have a gmail, can
   they make an account with user and pin?"). Next time they sign in on the portal with them, then Go to GP app. */
function tjPinHtml_(J){
  var P=J.pin||{};
  if(!J.pinOpen) return '<button class="linkbtn" id="tjPinOpen" style="margin-top:12px">'+esc(t('No Gmail? Make a username and PIN instead'))+'</button>';
  return '<div class="tjPin" id="tjPin"><h3 style="margin:16px 0 6px">'+esc(t('Make a username and PIN'))+'</h3>'+
    '<label class="f" for="tjPinUser">'+esc(t('Username'))+'</label><input type="text" id="tjPinUser" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" value="'+esc(P.user||'')+'" placeholder="'+esc(t('e.g. sokha.dts'))+'">'+
    '<label class="f" for="tjPinPin">'+esc(t('PIN (4 numbers)'))+'</label><input type="password" id="tjPinPin" inputmode="numeric" maxlength="4" autocomplete="new-password" value="'+esc(P.pin||'')+'">'+
    '<label class="f" for="tjPinPin2">'+esc(t('The same PIN again'))+'</label><input type="password" id="tjPinPin2" inputmode="numeric" maxlength="4" autocomplete="new-password" value="'+esc(P.pin2||'')+'">'+
    '<p class="hint" id="tjPinHint">'+esc(t('Write them down. Next time, open the YWAM GP app and sign in with this username and PIN — your student app opens.'))+'</p>'+
    '<button class="btn" id="tjPinGo"'+(J.busy?' disabled':'')+'>'+esc(J.busy ? t('Signing you in…') : t('Make my account'))+'</button></div>';
}
function bindTjPin_(){
  var o=document.getElementById('tjPinOpen'); if(o) o.onclick=function(){ gpTap(); S.tjoin.pinOpen=true; S.tjoin.err=''; render(); var u=document.getElementById('tjPinUser'); if(u) u.focus(); };
  var J=S.tjoin; if(!J || !document.getElementById('tjPin')) return;
  J.pin=J.pin||{};
  [['tjPinUser','user'],['tjPinPin','pin'],['tjPinPin2','pin2']].forEach(function(x){ var el=document.getElementById(x[0]); if(el) el.oninput=function(){ J.pin[x[1]]=el.value; }; });
  var g=document.getElementById('tjPinGo'); if(g) g.onclick=function(){
    if(J.busy) return;
    var u=String(J.pin.user||'').trim().toLowerCase(), pin=String(J.pin.pin||''), pin2=String(J.pin.pin2||'');
    if(!/^[a-z0-9._-]{2,20}$/.test(u)){ J.err='bad_username'; render(); return; }
    if(!/^\d{4}$/.test(pin)){ J.err='bad_pin'; render(); return; }
    if(pin!==pin2){ J.err='pin_match'; render(); return; }
    gpTap(); J.busy=true; J.err=''; render();
    run('schoolAppJoin', [J.token, J.key==='new' ? '' : J.key, '', J.key==='new' ? J.newName : '', { username:u, pin:pin }, !!J.sure], function(d){
      J.busy=false;
      if(d && d.ok){
        var cred={ user:d.user, pin:d.token };
        try { sessionStorage.removeItem('gp-team-join'); } catch(e){}
        S.tjoin=null;
        try { if(typeof gpConfetti==='function') gpConfetti(); } catch(e){}
        lsSet('gp-student', JSON.stringify(cred)); gpStudentBoot_(cred); return;
      }
      if(d && d.err==='maybe'){ J.maybe=d.maybe||[]; J.err=''; render(); return; }
      J.err=(d && d.err) || 'offline'; render();
    }, function(){ J.busy=false; J.err='offline'; render(); });
  };
}
/* Google answered: join with the name picked */
function teamJoinGoogle_(tok){
  var J=S.tjoin; if(!J || !J.key){ render(); return; }
  J.busy=true; J.err=''; render();
  var school=J.kind==='school';
  run(school ? 'schoolAppJoin' : 'teamAppJoin', school ? [J.token, J.key==='new' ? '' : J.key, tok, J.key==='new' ? J.newName : '', null, !!J.sure] : [J.token, J.key, tok], function(d){
    J.busy=false;
    if(d && d.ok){
      var cred={ user:d.user, pin:d.token };
      try { sessionStorage.removeItem('gp-team-join'); } catch(e){}
      S.tjoin=null;
      try { if(typeof gpConfetti==='function') gpConfetti(); } catch(e){}
      if(school){ lsSet('gp-student', JSON.stringify(cred)); gpStudentBoot_(cred); return; }   // the student app (gpStudentBoot_, 01-core.js)
      lsSet(TEAM_KEY, JSON.stringify(cred));
      teamAppBoot_(cred);
      return;
    }
    if(d && d.err==='maybe'){ J.maybe=d.maybe||[]; J.err=''; render(); return; }
    J.err=(d && d.err) || 'google'; render();
  }, function(){ J.busy=false; J.err='offline'; render(); });
}

/* ---------- the team view ---------- */
function teamAppBoot_(cred){
  S.teamApp=true; S.auth=cred; S.view='week'; S.me={ id:'', name:'', team:true };
  try { document.body.classList.add('teamAppMode'); } catch(e){}
  render();
  run('getMyBoot',[cred.user, cred.pin], function(d){
    if(d && d.ok && d.teamApp){ teamAppApply_(d); render(); return; }
    if(d && (d.err==='auth' || d.err==='not_team' || d.err==='closed')){ teamAppLeave_(); if(d.err==='closed') showMsg(t('This team’s application is closed.')); return; }
    showMsg(t('Couldn’t load your page — pull down to try again.')); render();
  }, function(){ showMsg(t('No connection — your page will load once you’re back online.')); render(); });
}
function teamAppApply_(d){
  S.me=d.staff; S.profile=d.profile||{}; S.tapp=d;
  S.tappOff=(d.access && d.access.off)||[]; S.votd=d.votd||null; S.bible=d.bible||null;
  S.base={ metricOverrides:d.metricOverrides||[] };
  S.sched=d.schedules||null;
  S.roster=[];
}
function teamAppLeave_(){
  lsDel(TEAM_KEY); S.teamApp=false; S.tapp=null; S.me=null; S.auth={ user:'', pin:'' }; S.base=null; S.view='week';
  try { document.body.classList.remove('teamAppMode'); } catch(e){}
  render();
}
function teamAppRender_(hb, nav){
  if(TEAM_VIEWS.indexOf(S.view)===-1 || !tOn_(TEAM_VIEW_FEATURE[S.view])) S.view='week';
  /* the staff app's header: the language and ☰ (Learn Khmer, Stay connected, Resources, Log out are in it) */
  hb.innerHTML='<button class="hbtn" id="langBtn">'+(LANG==='km'?'EN':'ខ្មែរ')+'</button><button class="hbtn icon" id="menuBtn" aria-label="'+esc(t('Menu'))+'">'+HAMBURGER_SVG+'</button>';
  var tabs=[['week','Home'],['tout','Outreach'],['tnums','Numbers'],['sched','Chores & meals'],['tres','Resources']].filter(function(x){ return tOn_(TEAM_VIEW_FEATURE[x[0]]); });
  nav.classList.remove('hidden');
  nav.innerHTML=tabs.map(function(tab){
    return '<button class="'+(S.view===tab[0] || (S.view==='khmer' && tab[0]==='tres')?'on':'')+'" data-tab="'+tab[0]+'">'+(TEAM_ICONS[tab[0]] || '')+navLabel_(tab[1])+'</button>'; }).join('');
  var m=document.getElementById('main');
  m.innerHTML = !S.tapp ? '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>' :
    S.view==='tnums' ? teamNumsHtml_() : S.view==='tout' ? teamOutHtml_() : S.view==='sched' ? (S.sched && S.sched.here===false ? teamNotHereHtml_() : tStopSchedHtml_()+schedHtml()) :
    S.view==='tres' ? teamResHtml_() : S.view==='khmer' ? khmerHtml_() : S.view==='bible' ? bibleHtml_() :
    S.view==='thunt' ? huntHtml_() : S.view==='tchurch' ? teamChurchHtml_() : S.view==='tests' ? teamTestsHtml_() : S.view==='ptest' ? ptestHtml() : S.view==='ptype' ? ptypeHtml() : S.view==='gtest' ? gtestHtml() : S.view==='gstr' ? gstrHtml() : teamHomeHtml_();
  if(S.tappView && S.tapp) m.insertAdjacentHTML('afterbegin', teamViewBarHtml_());
  m.insertAdjacentHTML('beforeend', teamQrSheetHtml_());
  bind();
}
/* the team's ☰ (renderMenu, 01-core.js): a few things, then Log out */
function teamMenuSections_(){
  var it=function(id, icon, label, domId){ return { id:id, icon:icon, label:label, domId:domId }; };
  return [{ title:'', items:[].concat(huntOn_() ? [it('thunt', TEAM_SVG.hunt, t('Scavenger hunt'))] : [], tOn_('invite') ? [it('tinvite', TEAM_SVG.invite, t('Our invite QR'))] : [], teamChurchesOn_() ? [it('tchurch', '<span class="teamEmoIc" aria-hidden="true">⛪</span>', t('Churches'))] : [], tOn_('tests') ? [it('ttests', TEAM_SVG.tests, t('Our strengths'))] : [], tOn_('bible') ? [it('tbible', TEAM_SVG.bible, t('Bible'))] : [], tOn_('khmer') ? [it('tkhmer', TEAM_SVG.khmer, t('Learn Khmer'))] : [],
      tOn_('socials') && tOn_('resources') && teamSocials_().length ? [it('tsoc', TEAM_SVG.soc, t('Stay connected'))] : [],
      tOn_('resources') ? [it('tres', TEAM_SVG.tres, t('Resources'))] : [], tOn_('outreach') && teamVisits_().length ? [it('tcal', TEAM_SVG.cal, t('Add the outreach to my calendar'))] : []) },
    { title:'', items:[it('teamout', TEAM_SVG.week, S.tappView ? t('Back to the portal') : S.tappPreview ? t('Back to Admin') : t('Log out'), 'teamOut')] }];
}
function teamMenuGo_(id){
  if(id==='thunt' || id==='tchurch'){ S.view=id; render(); window.scrollTo(0,0); return; }
  if(id==='tinvite'){ evOpenMine_(); return; }   // their invite QR (47-invite.js)
  if(id==='ttests'){ teamTestsOpen_(); return; }
  if(id==='tbible'){ S.view='bible'; S.bib={ tab:'today' }; render(); window.scrollTo(0,0); return; }
  if(id==='tkhmer'){ S.khFrom=S.view; khOpen_(); return; }
  if(id==='tsoc' || id==='tres'){ S.view='tres'; render(); window.scrollTo(0,0); return; }
  if(id==='tcal'){ teamIcsSave_(); render(); return; }
  if(id==='teamout'){ if(S.tappView){ teamViewBack_(); return; } if(S.tappPreview){ uviewBack_(); return; } if(!gpAsk_(t('Log out of the team app on this phone?'))){ S.menuOpen=true; renderMenu(); return; } teamAppLeave_(); }
}
function teamIcsSave_(){
  var blob=new Blob([teamIcs_()], { type:'text/calendar' }), url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download='ywam-gp-outreach.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
}
function bindTeamApp_(){
  if(!S.teamApp) return;
  var mb=document.getElementById('menuBtn'); if(mb) mb.onclick=function(){ gpTap(); S.menuOpen=true; renderMenu(); };
  document.querySelectorAll('[data-tgo]').forEach(function(b){ b.onclick=function(){ gpTap(); S.view=b.getAttribute('data-tgo'); render(); window.scrollTo(0,0); }; });
  bindTeamNums_(); bindTeamRes_();
  document.querySelectorAll('#teamHero [data-schedopen]').forEach(function(b){ b.onclick=function(){ gpTap(); schedOpen_(b.getAttribute('data-schedopen'), false, 'home'); window.scrollTo(0,0); }; });
  var ig=document.getElementById('teamIcsGo'); if(ig) ig.onclick=function(){ gpTap(); teamIcsSave_(); };
  document.querySelectorAll('[data-tbible]').forEach(function(b){ b.onclick=function(){ gpTap(); teamMenuGo_('tbible'); }; });
  document.querySelectorAll('[data-tinvite]').forEach(function(b){ b.onclick=function(){ gpTap(); evOpenMine_(); }; });
  document.querySelectorAll('[data-ttests]').forEach(function(b){ b.onclick=function(){ gpTap(); teamTestsOpen_(); }; });
  var ic=document.getElementById('toIcs'); if(ic) ic.onclick=function(){ gpTap(); teamIcsSave_(); };
  bindHunt_();
  bindTeamOut_();
  bindCafeEv_();   // the Cafe's events (50-cafeev.js)
  var tb=document.getElementById('tvBack'); if(tb) tb.onclick=function(){ gpTap(); teamViewBack_(); };
  var tr=document.getElementById('tvRefresh'); if(tr) tr.onclick=function(){ gpTap(); teamViewRefresh_(false); };
  var tw=document.getElementById('tvWhoBtn'); if(tw) tw.onclick=function(){ gpTap(); S.tappView.open=!S.tappView.open; render(); };
}
/* ---------- A real team's app, seen by staff from the portal (Dec 2026, Andrew: "see the view of each of the teams, with their real
   data, as well as who's on it and who's not on it yet") ----------
   The portal's team record → "👁 See their team app" keeps who is looking and where to go back to (sessionStorage gp-teamview) and
   opens teams.html?teamview=1. teamAppView (api.js) answers with what the team's leader opens with; the page draws it as the team
   sees it, read only (S.tappPreview: run() sends nothing — the week's chores and meals come from the boot), under a bar saying
   whose app it is, with everyone on the team ✓ in the app or not yet. Nothing of the staff member's own sign-in changes. */
function teamViewTake_(){
  var on=false, v=null;
  try { on=new URLSearchParams(location.search||'').get('teamview')==='1'; } catch(e){}
  if(!on) return false;
  try { v=JSON.parse(sessionStorage.getItem('gp-teamview')||'null'); } catch(e){}
  if(!v || !v.user || !v.pin || !v.cand){ location.replace('portal.html'); return true; }
  S.teamApp=true; S.tappPreview=true; S.tappView={ back:v.back||'portal.html', open:false }; S.auth={ user:'', pin:'' }; S.view='week';
  try { document.body.classList.add('teamAppMode'); } catch(e){}
  render();
  var fail=function(msg){ var m=document.getElementById('main'); if(m) m.innerHTML='<div class="card" id="tvErr"><p style="margin:0 0 10px">'+esc(msg)+'</p><button class="btn" id="tvBack">← '+esc(t('Back to the portal'))+'</button></div>';
    var b=document.getElementById('tvBack'); if(b) b.onclick=teamViewBack_; try { gpSplashDone(); } catch(e){} };
  S.tappView.cred=v;
  run('teamAppView', [v.user, v.pin, v.cand], function(d){   // the one call that goes out (run() lets it past the preview)
    if(!(d && d.ok)){ fail(d && d.err==='not_authorized' ? t('You don’t work with this team’s application, so you can’t open its app.') : t('Could not open the team’s app — try again.')); return; }
    teamViewTake2_(d); render(); window.scrollTo(0,0); teamViewLive_();
  }, function(){ fail(t('No connection — try again when you are online.')); });
  return true;
}
function teamViewTake2_(d){ teamAppApply_(d); S.tappView.joined=(d.view && d.view.joined)||[]; S.tappView.team=(d.team && d.team.name)||''; S.tappView.at=Date.now(); S.tteam=null; }
/* live (Dec 2026, Andrew: "if the team enters metrics or if they do the strengths finders, it shows it"): ↻ Refresh, the app coming back
   to the front, and every minute while it is open, ask teamAppView again and redraw in place */
function teamViewRefresh_(quiet){
  var V=S.tappView; if(!V || !V.cred || V.busy) return;
  V.busy=true; if(!quiet){ var b=document.getElementById('tvRefresh'); if(b){ b.disabled=true; b.textContent=t('Updating…'); } }
  run('teamAppView', [V.cred.user, V.cred.pin, V.cred.cand], function(d){ V.busy=false; if(d && d.ok){ var open=V.open; teamViewTake2_(d); V.open=open; } render(); },
    function(){ V.busy=false; if(!quiet) render(); });
}
function teamViewLive_(){
  if(window._tvLive) return;
  window._tvLive=setInterval(function(){ if(S.tappView && !document.hidden) teamViewRefresh_(true); }, 60000);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden && S.tappView) teamViewRefresh_(true); });
}
function teamViewBack_(){ var b=(S.tappView && S.tappView.back) || 'portal.html'; try { sessionStorage.removeItem('gp-teamview'); } catch(e){} location.href=b; }
function teamViewBarHtml_(){
  var V=S.tappView, J=V.joined||[], inN=J.filter(function(p){ return p.joined; }).length;
  var h='<div class="banner demoBar tvBar" id="tvBar"><span>👁 '+esc(gpT('You’re seeing {team}’s app as they see it — live: their dates, numbers, strengths and schedule. Nothing you change here is kept.',{team:V.team||t('the team')}))+'</span>'+
    '<span class="demoBarBtns"><button class="btn small ghost" id="tvRefresh">↻ '+esc(t('Refresh'))+'</button><button class="btn small" id="tvBack">'+esc(t('Back to the portal'))+'</button></span></div>';
  if(!J.length) return h;
  h+='<div class="card tvWho" id="tvWho"><button type="button" class="tvWhoHead" id="tvWhoBtn" aria-expanded="'+(V.open?'true':'false')+'"><b>📲 '+esc(gpT('{n} of {m} have joined the app',{n:inN, m:J.length}))+'</b><span aria-hidden="true">'+(V.open?'▴':'▾')+'</span></button>';
  if(V.open){
    var row=function(p){ return '<div class="tvWhoRow'+(p.joined?' in':'')+'" data-tvwho="'+esc(p.key)+'"><span>'+(p.joined?'✓':'○')+'</span><b>'+esc(p.name)+'</b>'+
      '<span class="hint">'+esc(p.role==='leader' ? t('Team leader') : /^co\|/.test(p.key) ? t('Co-leader') : t('Team member'))+'</span><span class="tvWhoSt">'+esc(p.joined ? t('In the app') : t('Not yet'))+'</span></div>'; };
    var yes=J.filter(function(p){ return p.joined; }), no=J.filter(function(p){ return !p.joined; });
    h+=(no.length ? '<p class="hint" style="margin:8px 0 2px">'+esc(t('Not in the app yet'))+' · '+no.length+'</p>'+no.map(row).join('') : '')+
      (yes.length ? '<p class="hint" style="margin:8px 0 2px">'+esc(t('In the app'))+' · '+yes.length+'</p>'+yes.map(row).join('') : '');
  }
  return h+'</div>';
}
function teamDays_(from, to){ if(!from || !to) return 0; return Math.round((new Date(to+'T00:00:00')-new Date(from+'T00:00:00'))/864e5)+1; }
/* Home, like the staff app's My Home (Dec 2026, Andrew): the dark card — who and where they are, four widgets (the stay, the
   outreach today, the numbers, chores & meals) and the quick apps — then what's coming up, then the team. */
function teamHomeHtml_(){
  var A=S.tapp, T=A.team||{}, first=String((S.me && S.me.name)||'').split(' ')[0], today=todayStr();
  var total=teamDays_(T.from, T.to), here=T.from && T.from<=today && T.to>=today, before=T.from && today<T.from, after=T.to && today>T.to;
  var vs=teamVisits_(), todayN=vs.filter(function(v){ return v.date===today && !v.base; }).length;
  var open=(A.weeks||[]).filter(function(w){ return w.open; }), wk=A.trip && A.trip.weeks || {};
  var inN=open.filter(function(w){ return wk[String(w.n)]; }).length;
  var ring=function(p, fig, label){ return '<span class="gRing heroWRing" style="'+gpRingVars(Math.max(0, Math.min(100, Math.round(p))))+'" role="img" aria-label="'+esc(label)+'"><span>'+esc(fig)+'</span></span>'; };
  var icon=function(svg, badge){ return '<span class="heroWRing heroWIcon">'+svg+(badge ? '<span class="gtBadge heroWBadge">'+badge+'</span>' : '')+'</span>'; };
  var w=function(attrs, inner, label, id){ return '<div class="dashItem"><button class="heroW" '+attrs+(id?' id="'+id+'"':'')+' aria-label="'+esc(label)+'">'+inner+'<span class="heroWLabel">'+esc(label)+'</span></button></div>'; };
  var stay = here ? ring(teamDays_(T.from, today)/Math.max(1,total)*100, teamDays_(T.from, today)+'/'+total, t('Our stay'))
    : before ? ring(0, String(teamDays_(today, T.from)-1), t('Days to go')) : after ? ring(100, '✓', t('Our stay')) : ring(0, '—', t('Our stay'));
  var h=tOn_('bible') && typeof votdStripHtml_==='function' ? votdStripHtml_() : '';
  h+='<div class="hero myHero teamHero" id="teamHero"><div class="heroLabel">'+esc(t(T.leader ? 'Team leader' : 'Team member'))+' · '+esc(T.name||'')+'</div>'+
    '<h2 class="teamHi">'+esc(gpT('Hi {name}!',{name:first}))+'</h2>'+
    (T.from && T.to ? '<div class="teamHeroDates">📅 '+esc(fmtDateNice_(T.from))+' → '+esc(fmtDateNice_(T.to))+' · '+esc(gpT('{n} days',{n:total}))+'</div>' : '<div class="teamHeroDates">'+esc(t('Dates not set yet'))+'</div>')+
    (here ? '<div class="teamHeroHere">'+esc(gpT('Day {n} of {m}',{n:teamDays_(T.from, today), m:total}))+'</div>' : '')+
    '<div class="heroWidgets" id="teamWidgets" style="grid-template-columns:repeat('+(1+(tOn_('outreach')?1:0)+(tOn_('numbers')?1:0)+(tOn_('sched')?1:0)+(tOn_('bible')?1:0))+',minmax(0,1fr))">'+
      w(tOn_('outreach') ? 'data-tgo="tout"' : 'disabled', stay, before ? t('Days to go') : t('Our stay'), 'teamWStay')+
      (tOn_('outreach') ? w('data-tgo="tout"', icon(TEAM_SVG.tout, todayN || ''), t('Outreach'), 'teamWOut') : '')+
      (tOn_('numbers') ? w('data-tgo="tnums"', T.arrived && open.length ? ring(inN/open.length*100, inN+'/'+open.length, t('Our numbers')) : icon(TEAM_SVG.tnums, ''), t('Our numbers'), 'teamWNums') : '')+
      (tOn_('sched') ? w('data-tgo="sched"', icon(TEAM_SVG.sched, ''), t('Chores'), 'teamWSched') : '')+
      (tOn_('bible') ? w('id="teamBibleW" data-tbible="1"', icon(TEAM_SVG.bible, ''), t('Bible')) : '')+'</div>'+
    (tOn_('sched') && S.sched && S.sched.now ? schedHomeHtml_().replace(/<span id="schedHome" hidden><\/span>/, '') : '')+   // 🧹 / 🍲 this week, by their name (07-health-leave.js)
    '<div class="heroDivider"></div><div class="qaBar teamQa" role="toolbar" aria-label="'+esc(t('Quick apps'))+'">'+
      (huntOn_() ? '<div class="qaItem"><button class="qaBtn" data-tgo="thunt" id="teamHuntGo" aria-label="'+esc(t('Scavenger hunt'))+'"><span class="qaIc">🗺️</span><span class="qaLabel">'+esc(t('Hunt'))+'</span>'+
        (huntCount_().n ? '<span class="gtBadge qaBadge">'+huntCount_().n+'/'+huntCount_().of+'</span>' : '')+'</button></div>' : '')+
      (teamChurchesOn_() ? '<div class="qaItem"><button class="qaBtn" data-tgo="tchurch" id="teamChurchGo" aria-label="'+esc(t('Churches'))+'"><span class="qaIc">⛪</span><span class="qaLabel">'+esc(t('Churches'))+'</span></button></div>' : '')+
      (tOn_('invite') ? '<div class="qaItem"><button class="qaBtn" data-tinvite="1" id="teamInviteGo" aria-label="'+esc(t('Our invite QR'))+'"><span class="qaIc">'+TEAM_SVG.invite+'</span><span class="qaLabel">'+esc(t('Invite'))+'</span></button></div>' : '')+
      (tOn_('tests') ? '<div class="qaItem"><button class="qaBtn" data-ttests="1" id="teamTestsGo" aria-label="'+esc(t('Our strengths'))+'"><span class="qaIc">'+TEAM_SVG.tests+'</span><span class="qaLabel">'+esc(t('Strengths'))+'</span></button></div>' : '')+
      (tOn_('khmer') ? '<div class="qaItem"><button class="qaBtn" data-tkhmer="1" id="teamKhmerGo" aria-label="'+esc(t('Learn Khmer'))+'"><span class="qaIc">🇰🇭</span><span class="qaLabel">'+esc(t('Khmer'))+'</span></button></div>' : '')+
      (tOn_('socials') && tOn_('resources') && teamSocials_().length ? '<div class="qaItem"><button class="qaBtn" data-tgo="tres" id="teamSocGo" aria-label="'+esc(t('Stay connected'))+'"><span class="qaIc">'+TEAM_SVG.soc+'</span><span class="qaLabel">'+esc(t('Socials'))+'</span></button></div>' : '')+
      (tOn_('resources') ? '<div class="qaItem"><button class="qaBtn" data-tgo="tres" aria-label="'+esc(t('Resources'))+'"><span class="qaIc">'+TEAM_SVG.tres+'</span><span class="qaLabel">'+esc(t('Resources'))+'</span></button></div>' : '')+
      (tOn_('outreach') && vs.length ? '<div class="qaItem"><button class="qaBtn" id="teamIcsGo" aria-label="'+esc(t('Add the outreach to my calendar'))+'"><span class="qaIc">'+TEAM_SVG.cal+'</span><span class="qaLabel">'+esc(t('Calendar'))+'</span></button></div>' : '')+
    '</div></div>';
  h+=tStopsHtml_()+cevCardHtml_('team');   // ☕ the Cafe's events: I'll join / not this time (50-cafeev.js)
  /* coming up: the next things on the schedule, from today */
  var next=vs.filter(function(v){ return v.date>today || (v.date===today && (v.to||'99')>nowHm_()); }).slice(0, 5);
  if(tOn_('outreach')) h+='<h3 id="teamNextHead">'+gptIc_('calendar')+' '+esc(t('Coming up'))+'</h3><div class="card calHome" id="teamNext">'+(next.length ? next.map(function(v){
    return '<div class="teamNextRow'+(v.base?' base':'')+'"><span class="teamNextWhen">'+esc(v.date===today ? t('Today') : fmtDateNice_(v.date))+'<br><b>'+esc(v.allDay ? t('All day') : orTime_(v.from||''))+'</b></span>'+
      '<span><b>'+esc((v.base && v.icon ? v.icon+' ' : '')+t(v.ministry||''))+'</b>'+(v.group ? ' <span class="toGroup">· 👥 '+esc(v.group)+'</span>' : '')+(v.location ? '<span class="sub teamNextWhere">📍 '+esc(v.location)+'</span>' : '')+'</span></div>'; }).join('')
    : '<p class="sub" style="margin:0">'+esc(t('Your outreach schedule will be here once it’s made.'))+'</p>')+
    (vs.length ? '<button class="btn ghost" data-tgo="tout" style="margin:8px 0 0">'+esc(t('See the whole schedule'))+' ›</button>' : '')+'</div>';
  if(tOn_('numbers') && T.arrived && open.length>inN) h+='<button class="card teamGo" data-tgo="tnums" id="teamNumsDue"><b>📊 '+esc(open.length-inN===1 ? t('1 week to fill in') : gpT('{n} weeks to fill in',{n:open.length-inN}))+'</b><span>'+esc(t('Tap to enter your team’s numbers.'))+'</span></button>';
  h+='<h3>'+esc(t('Our team'))+' <small>· '+(T.people||[]).length+'</small></h3><div class="card" id="teamPeople">'+(T.people||[]).map(function(p){
    var ini=String(p.name||'?').trim().split(/\s+/).map(function(x){ return x[0]; }).slice(0,2).join('').toUpperCase();
    return '<div class="row teamPerson"><span class="teamAv" aria-hidden="true">'+esc(ini)+'</span><span class="teamPName">'+(p.role==='leader'||p.role==='co'?'👑 ':'')+esc(p.name)+(p.key===T.me?' <small>('+esc(t('you'))+')</small>':'')+'</span><span class="sub" style="margin:0">'+esc(p.role==='leader'||p.role==='co' ? t('Leader') : t('Member'))+'</span></div>'; }).join('')+'</div>';
  return h;
}
function nowHm_(){ var d=new Date(Date.now()+7*3600e3); return d.toISOString().slice(11,16); }
function teamNotHereHtml_(){
  return '<h2>🍽️ '+esc(t('Chores & meals'))+'</h2><div class="card" id="teamSchedLater"><p class="sub" style="margin:0">'+esc(t('The cooking schedule and the morning chores show here from the week you arrive.'))+'</p></div>';
}
/* ---------- a team that visits both campuses (Dec 2026, api.js "One team, two campuses"): where it is when ---------- */
function tStopName_(c){ var x=CAMPUSES.filter(function(p){ return p.id===c; })[0]; return x ? t(x.short) : ''; }
function tStopsHtml_(){
  var T=S.tapp.team||{}, L=T.stops, sh=T.share||{}, today=todayStr(); if(!L || L.length<2) return '';
  return '<div class="card tStops" id="teamStops">'+L.map(function(x, i){ var here=x.from<=today && (x.to>today || i===L.length-1 && x.to===today);
    return '<div class="tStop'+(here?' here':'')+' '+(x.campus==='poipet'?'pp':'sr')+'"><b>'+esc(tStopName_(x.campus))+'</b><span>'+esc(fmtDateNice_(x.from))+' – '+esc(fmtDateNice_(x.to))+'</span></div>'; }).join('')+
    (sh.travel ? '<p class="sub">🚐 '+esc([sh.travel.date ? fmtDateNice_(sh.travel.date) : '', sh.travel.time ? orTime_(sh.travel.time) : '', sh.travel.how||''].filter(Boolean).join(' · '))+'</p>' : '')+'</div>';
}
/* chores & meals: which campus's, while the week has both */
function tStopSchedHtml_(){
  var d=S.schedData, L=d && d.campuses; if(!L || L.length<2) return '';
  return '<div class="campusSeg" id="teamSchedAt" role="tablist" style="margin-bottom:10px">'+L.map(function(c){ var on=d.campus===c; return '<button class="campusBtn'+(on?' on':'')+'" role="tab" aria-selected="'+on+'" data-tschedat="'+esc(c)+'">'+esc(tStopName_(c))+'</button>'; }).join('')+'</div>';
}
/* ---------- the team's numbers, week by week (the portal's own weeks: week 1 is the day they arrive) ---------- */
function teamNumsHtml_(){
  var A=S.tapp, T=A.team||{}, campus=T.campus||'siemreap', W=(A.trip && A.trip.weeks)||{};
  var h='<h2>📊 '+esc(t('Our numbers'))+'</h2><p class="sub">'+esc(t('What God did through your team this week — the Outreach Teams staff see it too. Fill in each week once it is over.'))+'</p>';
  if(!T.arrived) return h+'<div class="card" id="tnLater"><p class="sub" style="margin:0">'+esc(t('Your numbers open once the base has marked your team as arrived.'))+'</p></div>';
  var weeks=A.weeks||[];
  if(!weeks.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('Your dates aren’t set yet.'))+'</p></div>';
  var mets=teamInputMetrics_(campus), open=S.tnOpen;
  if(open==null){ var last=weeks.filter(function(w){ return w.open && !W[String(w.n)]; })[0] || weeks.filter(function(w){ return w.open; }).slice(-1)[0]; open=last ? last.n : null; }
  var tot=(A.trip && A.trip.metrics) || {};
  var any=mets.concat([KIDS_TOTAL]).filter(function(m){ return Number(tot[m]); });
  if(any.length) h+='<div class="card" id="tnTotals"><b>'+esc(t('The visit so far'))+'</b>'+any.map(function(m){ return '<div class="row"><span>'+esc(t(m))+'</span><b>'+esc(String(tot[m]))+'</b></div>'; }).join('')+'</div>';
  h+=weeks.map(function(w){
    var d=W[String(w.n)], isOpen=open===w.n;
    var st=!w.open ? gpT('Opens {date}',{date:fmtDateNice_(w.from)}) : d ? '✓ '+t('In') : t('Not in yet');
    var x='<div class="card tnWeek'+(d?' in':'')+'" data-tnweek="'+w.n+'"><button class="tnHead" data-tnopen="'+w.n+'"'+(w.open?'':' disabled')+'><b>'+esc(gpT('Week {n}',{n:w.num||w.n})+(w.campus ? ' · '+tStopName_(w.campus) : ''))+'</b> <span class="sub" style="margin:0">'+esc(fmtDateNice_(w.from))+' – '+esc(fmtDateNice_(w.to))+'</span><span class="tnSt">'+esc(st)+'</span></button>';
    if(isOpen && w.open){
      var mv=(d && d.metrics)||{};
      /* Dec 2026 (Andrew): fewer boxes — no gospel presentations (it is "heard the gospel"), the hours are worked out by the
         base, kids are boys and girls with their total, and men / women reached are no longer asked */
      x+=mets.map(function(m){
        if(m===KIDS_GIRLS) return '';
        if(m===KIDS_BOYS) return kidsGroupHtml_('data-tmv', function(k){ return w.n+'|'+k; }, function(k){ return mv[k]==null?'':mv[k]; });
        return '<label class="f">'+esc(t(m))+'</label><input type="number" inputmode="numeric" min="0" data-tmv="'+w.n+'|'+esc(m)+'" value="'+esc(mv[m]==null?'':String(mv[m]))+'">'; }).join('')+
        (d && d.by && A.byName && A.byName[d.by] ? '<p class="hint">'+esc(gpT('Last saved by {name}',{name:A.byName[d.by]}))+'</p>' : '')+
        '<button class="btn" data-tmsave="'+w.n+'"'+(S.tnBusy?' disabled':'')+'>'+esc(S.tnBusy ? t('Saving…') : gpT('Save week {n}',{n:w.num||w.n}))+'</button>';
    }
    return x+'</div>';
  }).join('');
  return h;
}
function bindTeamNums_(){
  document.querySelectorAll('[data-tschedat]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schedAt=b.getAttribute('data-tschedat'); S.schedData=null; render(); }; });
  bindKidsGroups_();
  document.querySelectorAll('[data-tnopen]').forEach(function(b){ b.onclick=function(){ gpTap(); var n=b.getAttribute('data-tnopen'); if(/^\d+$/.test(n)) n=+n;   // 's1': week 1 at the other campus
    S.tnOpen = S.tnOpen===n ? -1 : n; render(); }; });
  document.querySelectorAll('[data-tmsave]').forEach(function(b){ b.onclick=function(){
    gpTap(); var n=b.getAttribute('data-tmsave'), mets={}, reached=null;   // men / women reached: not asked, so the week keeps what it had
    document.querySelectorAll('[data-tmv^="'+n+'|"]').forEach(function(i){ var k=i.getAttribute('data-tmv').slice(n.length+1); if(i.value!=='') mets[k]=Number(i.value); });
    S.tnBusy=true; render();
    run('teamSaveWeek',[S.auth.user, S.auth.pin, /^\d+$/.test(n) ? +n : n, mets, reached], function(d){
      S.tnBusy=false;
      if(d && d.ok && d.teamApp){ teamAppApply_(d); S.tnOpen=-1; showMsg(gpT('Week {n} saved — thank you!',{n:String(n).replace(/^s/,'')})); try { if(typeof gpConfetti==='function') gpConfetti(); } catch(e){} }
      else showMsg(d && d.err==='not_yet' ? t('That week hasn’t started yet.') : t('Could not save — try again.'));
      render();
    }, function(){ S.tnBusy=false; showMsg(t('No connection — try again when you are online.')); render(); });
  }; });
}
/* ---------- the outreach schedule the base published for them ---------- */
function teamVisits_(){ var o=S.tapp && S.tapp.outreach; return ((o && o.visits) || []).slice().sort(function(a,b){ return (a.date+(a.from||''))<(b.date+(b.from||''))?-1:1; }); }
function teamOutHtml_(){
  var o=S.tapp.outreach, vs=teamVisits_(), today=todayStr();
  var h='<h2>📅 '+esc(t('Outreach'))+'</h2>';
  if(!vs.length) return h+'<div class="card" id="toNone"><p class="sub" style="margin:0">'+esc(t('Your outreach schedule isn’t ready yet. The Outreach Teams staff make it with you — it shows here as soon as it’s published.'))+'</p></div>';
  if(o && o.note) h+='<div class="banner">'+esc(o.note)+'</div>';
  /* List | Week | Month (Dec 2026, Andrew: "for the team app view, for the outreach schedule … a calendar view with the month and week view") */
  var look=toLook_();
  h+='<div class="campusSeg toLook" id="toLook" role="tablist">'+[['list','☰','List'],['week','📅','Week'],['month','🗓️','Month']].map(function(v){ var on=look===v[0];
    return '<button class="campusBtn'+(on?' on':'')+'" data-tolook="'+v[0]+'" role="tab" aria-selected="'+on+'">'+v[1]+' '+esc(t(v[2]))+'</button>'; }).join('')+'</div>';
  if(look==='week') return h+toWeekHtml_(vs)+toIcsBtn_();
  if(look==='month') return h+toMonthHtml_(vs)+toIcsBtn_();
  var days={}, nowDone=false; vs.forEach(function(v){ (days[v.date]=days[v.date]||[]).push(v); });
  h+=Object.keys(days).sort().map(function(d){
    return '<div class="card toDay'+(d<today?' past':'')+(d===today?' today':'')+'" data-today="'+esc(d)+'"><b>'+esc(fmtDateNice_(d))+(d===today?' · '+esc(t('Today')):'')+(days[d][0].campus ? ' <span class="toCampus '+(days[d][0].campus==='poipet'?'pp':'sr')+'">'+esc(tStopName_(days[d][0].campus))+'</span>' : '')+'</b>'+days[d].map(function(v){
      var past=d===today && !v.allDay && (v.to||'') && v.to<=nowHm_(), nowRow='';
      if(d===today && !v.allDay && !nowDone && v.from && v.from>nowHm_()){ nowDone=true; nowRow=toNowRowHtml_(); }
      return nowRow+'<div class="toVisit'+(v.base?' base':'')+(past?' past':'')+'"><div class="toTime">'+(v.allDay ? esc(t('All day')) : esc(toTimeTxt_(v)))+'</div><div><b>'+esc((v.base && v.icon ? v.icon+' ' : '')+t(v.ministry||''))+'</b>'+(v.group ? ' <span class="toGroup">· 👥 '+esc(v.group)+'</span>' : '')+
        (v.location?'<div class="sub" style="margin:0">📍 '+esc(v.location)+'</div>':'')+(v.ride?'<div class="sub toRide" style="margin:0">🚐 '+esc(v.ride==='booked' ? t('Transport arranged') : v.ride)+'</div>':'')+(v.note?'<div class="sub" style="margin:0">'+esc(v.note)+'</div>':'')+'</div></div>'; }).join('')+
      (d===today && !nowDone ? (nowDone=true, toNowRowHtml_()) : '')+'</div>';
  }).join('');
  return h+toIcsBtn_();
}
function toIcsBtn_(){ return '<button class="btn ghost small" id="toIcs" style="margin-top:8px">📲 '+esc(t('Add to my calendar'))+'</button>'; }
function toLook_(){ var v=S.tapp.toLook; if(!v){ try { v=localStorage.getItem('gp-to-look')||''; } catch(e){} } return v==='week' || v==='month' ? v : 'list'; }
/* one visit's lines, as the list shows them — the week and the month show it under them when it is tapped */
function toVisitHtml_(v){
  return '<div class="toVisit'+(v.base?' base':'')+'"><div class="toTime">'+(v.allDay ? esc(t('All day')) : esc(toTimeTxt_(v)))+'</div><div><b>'+esc((v.base && v.icon ? v.icon+' ' : '')+t(v.ministry||''))+'</b>'+(v.group ? ' <span class="toGroup">· 👥 '+esc(v.group)+'</span>' : '')+
    (v.location?'<div class="sub" style="margin:0">📍 '+esc(v.location)+'</div>':'')+(v.ride?'<div class="sub toRide" style="margin:0">🚐 '+esc(v.ride==='booked' ? t('Transport arranged') : v.ride)+'</div>':'')+(v.note?'<div class="sub" style="margin:0">'+esc(v.note)+'</div>':'')+'</div></div>';
}
function toStay_(vs){ var tm=S.tapp.team||{}, tr=tm.stops ? tm : (S.tapp.trip)||{}, a=tr.from || (vs[0]||{}).date || todayStr(), b=tr.to || (vs[vs.length-1]||{}).date || a; return { from:a, to:b }; }
function toDayCardHtml_(d, vs){
  var list=vs.filter(function(v){ return v.date===d; });
  return '<div class="card toDay toSelDay" id="toSelDay" data-today="'+esc(d)+'"><b>'+esc(fmtDateNice_(d))+(d===todayStr()?' · '+esc(t('Today')):'')+'</b>'+
    (list.length ? list.map(toVisitHtml_).join('') : '<p class="sub" style="margin:6px 0 0">'+esc(t('Nothing planned'))+'</p>')+'</div>';
}
/* the week: Monday to Sunday, the hours down the side, each thing a block at its time (the base's own week greyed) — a box that scrolls both
   ways with the days and hours kept in view; a tap on a block shows it under the week */
function toWeekHtml_(vs){
  var st=toStay_(vs), today=todayStr(), w0=S.tapp.toWk || orMonday_(today>=st.from && today<=st.to ? today : st.from);
  var days=[0,1,2,3,4,5,6].map(function(i){ return orAddDays_(w0, i); }), h0=7*60, h1=21*60, occ={}, all={};
  days.forEach(function(d){ var L=vs.filter(function(v){ return v.date===d; }); occ[d]=L.filter(function(v){ return !v.allDay && v.from && v.to; }); all[d]=L.filter(function(v){ return v.allDay; });
    occ[d].forEach(function(v){ h0=Math.min(h0, Math.floor(orMin_(v.from)/60)*60); h1=Math.max(h1, Math.ceil(orMin_(v.to)/60)*60); }); });
  var hours=[]; for(var m=h0; m<h1; m+=60) hours.push(m);
  var H=hours.length*OR_HOUR_PX, sel=S.tapp.toSel || '';
  var h='<div class="orWeekNav"><button class="weekArrow" id="toWkPrev" aria-label="'+esc(t('Previous week'))+'"'+(w0<=orMonday_(st.from)?' disabled':'')+'>‹</button>'+
    '<div class="calTitle" id="toWkTitle">'+esc(orDay_(days[0])+' – '+orDay_(days[6]))+'</div><button class="weekArrow" id="toWkNext" aria-label="'+esc(t('Next week'))+'"'+(w0>=orMonday_(st.to)?' disabled':'')+'>›</button></div>';
  h+=orZoomHtml_()+'<div class="orWkScroll orWkBox toWkBox orZoomable" id="toWkBox" style="'+orZvars_()+'" data-noptr="1" data-towk="'+w0+'"><div class="orWeek" id="toWeek" data-orh0="'+h0+'" data-orw="740" data-orhrs="'+hours.length+'" style="min-width:'+orZwpx_(740)+'"><div class="orWkHead"><span></span>'+days.map(function(d){
    var inS=d>=st.from && d<=st.to; return '<span class="'+(inS?'':'out ')+(d===today?'today':'')+'">'+esc(t(OR_DOW[orWd_(d)]))+'<b>'+Number(d.slice(8))+'</b></span>'; }).join('')+'</div>';
  if(days.some(function(d){ return all[d].length; })) h+='<div class="orWkAll"><span class="orWkAllLbl">'+esc(t('All day'))+'</span>'+days.map(function(d){
    return '<div class="orWkAllCell">'+all[d].map(function(v){ var k=v.date+'|'+vs.indexOf(v); return '<button type="button" class="orAllChip'+(v.base?' toBase':'')+'" data-tovisit="'+esc(k)+'">'+esc((v.icon ? v.icon+' ' : '')+t(v.ministry||''))+'</button>'; }).join('')+'</div>'; }).join('')+'</div>';
  h+='<div class="orWkBody"><div class="orWkHours">'+hours.map(function(m){ return '<span style="height:'+orZpx_(OR_HOUR_PX)+'">'+esc(orTime_(orHm_(m)))+'</span>'; }).join('')+'</div>';
  days.forEach(function(d){
    var inS=d>=st.from && d<=st.to, list=occ[d].slice().sort(function(a,b){ return a.from<b.from?-1:1; }), lanes=[], at=[];
    list.forEach(function(v){ var a=orMin_(v.from), b=orMin_(v.to), L=0; while(lanes[L]!=null && lanes[L]>a) L++; lanes[L]=b; at.push(L); });
    var nL=Math.max(1, lanes.length);
    h+='<div class="orWkCol'+(inS?'':' out')+(d===today?' today':'')+'" style="height:'+orZpx_(H)+';cursor:default">';
    if(d===today){ var nm=orMin_(nowHm_()); if(nm>=h0 && nm<=h1) h+='<div class="toNowLine" id="toNowLine" data-toh0="'+h0+'" style="top:'+orZpx_((nm-h0)/60*OR_HOUR_PX)+'" aria-label="'+esc(gpT('Now · {time}',{time:orTime_(nowHm_())}))+'"><span>'+esc(orTime_(nowHm_()))+'</span></div>'; }
    list.forEach(function(v, i){ var k=v.date+'|'+vs.indexOf(v), top=(orMin_(v.from)-h0)/60*OR_HOUR_PX, ht=Math.max(26, (orMin_(v.to)-orMin_(v.from))/60*OR_HOUR_PX-2);
      h+='<button type="button" class="orBlock toBlock'+(v.base?' toBase':'')+(k===sel?' on':'')+'" data-tovisit="'+esc(k)+'" style="top:'+orZpx_(top)+';height:'+orZpx_(ht)+';left:calc('+(at[i]*100/nL)+'% + 1px);width:calc('+(100/nL)+'% - 2px)">'+
        '<b>'+esc((v.icon ? v.icon+' ' : '')+t(v.ministry||''))+'</b><span>'+esc(orTime_(v.from))+(v.group ? ' · '+esc(v.group) : '')+'</span></button>';
    });
    h+='</div>';
  });
  h+='</div></div></div>';
  var sv=sel ? vs[Number(sel.split('|')[1])] : null;
  h+=sv ? '<div class="card toDay toSelDay" id="toSel"><b>'+esc(fmtDateNice_(sv.date))+'</b>'+toVisitHtml_(sv)+'</div>' : '<p class="hint" style="margin:6px 0 0">'+esc(t('Tap something on the week to see it here.'))+'</p>';
  return h;
}
/* the month: each day of the stay marked, how many things that day; a tap on a day lists it underneath */
function toMonthHtml_(vs){
  var st=toStay_(vs), today=todayStr(), ym=S.tapp.toMon || ((today>=st.from && today<=st.to) ? today : st.from).slice(0,7), first=ym+'-01', start=orMonday_(first);
  var sel=S.tapp.toDay && S.tapp.toDay.slice(0,7)===ym ? S.tapp.toDay : (today.slice(0,7)===ym && today>=st.from && today<=st.to ? today : (st.from.slice(0,7)===ym ? st.from : first));
  var n={}; vs.forEach(function(v){ if(!v.base) n[v.date]=(n[v.date]||0)+1; });
  var h='<div class="orWeekNav"><button class="weekArrow" id="toMonPrev" aria-label="'+esc(t('Previous month'))+'"'+(ym<=st.from.slice(0,7)?' disabled':'')+'>‹</button>'+
    '<div class="calTitle" id="toMonTitle">'+esc(orMonthName_(ym))+'</div><button class="weekArrow" id="toMonNext" aria-label="'+esc(t('Next month'))+'"'+(ym>=st.to.slice(0,7)?' disabled':'')+'>›</button></div>';
  h+='<div class="orCalGrid toMonth" id="toMonth"><div class="orCalDow">'+[1,2,3,4,5,6,0].map(function(w){ return '<span>'+esc(t(OR_DOW[w]))+'</span>'; }).join('')+'</div>';
  for(var w=0; w<6; w++){
    var wk0=orAddDays_(start, w*7); if(w>3 && wk0.slice(0,7)!==ym) break;
    h+='<div class="orCalWk">';
    for(var i=0;i<7;i++){ var d=orAddDays_(wk0, i), inS=d>=st.from && d<=st.to;
      h+='<button type="button" class="orCalDay toMDay'+(d.slice(0,7)!==ym?' out':'')+(inS?' stay':'')+(d===today?' today':'')+(d===sel?' on':'')+'" data-tomday="'+d+'" aria-pressed="'+(d===sel)+'">'+
        '<span class="orCalNum">'+Number(d.slice(8))+'</span>'+(inS ? '<span class="toStayBar" aria-hidden="true"></span>' : '')+(n[d] ? '<small class="orCalN">'+n[d]+'</small>' : '')+'</button>'; }
    h+='</div>';
  }
  return h+'</div>'+toDayCardHtml_(sel, vs);
}
function bindTeamOut_(){
  document.querySelectorAll('[data-tolook]').forEach(function(b){ b.onclick=function(){ gpTap(); S.tapp.toLook=b.getAttribute('data-tolook'); try { localStorage.setItem('gp-to-look', S.tapp.toLook); } catch(e){} S.tapp.toSel=''; render(); }; });
  var vs=teamVisits_(), wk=function(n){ var cur=document.getElementById('toWkBox'); S.tapp.toWk=orAddDays_(cur ? cur.getAttribute('data-towk') : orMonday_(todayStr()), n); S.tapp.toSel=''; gpTap(); render(); };
  var p=document.getElementById('toWkPrev'), nx=document.getElementById('toWkNext'); if(p) p.onclick=function(){ wk(-7); }; if(nx) nx.onclick=function(){ wk(7); };
  document.querySelectorAll('[data-tovisit]').forEach(function(b){ b.onclick=function(){ gpTap(); S.tapp.toSel=b.getAttribute('data-tovisit'); render();
    setTimeout(function(){ var el=document.getElementById('toSel'); if(el && el.scrollIntoView) el.scrollIntoView({ block:'nearest', behavior:'smooth' }); }, 30); }; });
  var mon=function(n){ var y=S.tapp.toMon || (document.getElementById('toMonTitle') && document.querySelector('[data-tomday].on') ? document.querySelector('[data-tomday].on').getAttribute('data-tomday').slice(0,7) : todayStr().slice(0,7));
    S.tapp.toMon=orMonthAdd_(y, n); S.tapp.toDay=''; gpTap(); render(); };
  var mp=document.getElementById('toMonPrev'), mn=document.getElementById('toMonNext'); if(mp) mp.onclick=function(){ mon(-1); }; if(mn) mn.onclick=function(){ mon(1); };
  document.querySelectorAll('[data-tomday]').forEach(function(b){ b.onclick=function(){ gpTap(); S.tapp.toDay=b.getAttribute('data-tomday'); render(); }; });
  /* the week opens on the first thing's hour and today's day; after that it stays where it was left */
  var box=document.getElementById('toWkBox');
  if(box){ S.tapp.toSeen=S.tapp.toSeen||{}; var key=box.getAttribute('data-towk');
    if(!S.tapp.toSeen[key]){ S.tapp.toSeen[key]=1; var tops=[], br=box.getBoundingClientRect(), hd=box.querySelector('.orWkHead'), hh=hd ? hd.offsetHeight : 0;
      box.querySelectorAll('.orBlock').forEach(function(b){ tops.push(b.getBoundingClientRect().top-br.top+box.scrollTop-hh); });
      box.scrollTop=Math.max(0, (tops.length ? Math.min.apply(null, tops) : 0)-8); var td=box.querySelector('.orWkHead .today'); if(td && td.offsetLeft+td.offsetWidth>box.clientWidth) box.scrollLeft=Math.max(0, td.offsetLeft-50); }
    if(typeof orZoomBind_==='function') orZoomBind_();
  }
  toNowTick_();
  orListToNow_('to', document.querySelector('.toDay') ? document.getElementById('main') : null, '#toNowRow', 'data-today');
  void vs;
}
/* the line follows the clock, once a minute, without a redraw; past things on today's list fade as they end */
var _toNowT=null;
function toNowTick_(){
  if(_toNowT) return;
  _toNowT=setInterval(function(){
    var L=document.getElementById('toNowLine'), hm=nowHm_();
    if(L){ var h0=Number(L.getAttribute('data-toh0'))||0; L.style.top=orZpx_((orMin_(hm)-h0)/60*OR_HOUR_PX); var sp=L.querySelector('span'); if(sp) sp.textContent=orTime_(hm); }
    var R=document.getElementById('toNowRow'); if(R){ var sp2=R.querySelector('b'); if(sp2) sp2.textContent=gpT('Now · {time}',{time:orTime_(hm)}); }
    if(!document.getElementById('toNowLine') && !document.getElementById('toNowRow')){ clearInterval(_toNowT); _toNowT=null; }
  }, 60000);
}
/* every visit as a calendar file (moved here from the portal, Dec 2026): Cambodia's clock */
function teamIcs_(){
  var e2=function(x){ return String(x||'').replace(/[\\;,]/g, function(c){ return '\\'+c; }).replace(/\n/g,'\\n'); };
  var stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z', L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//YWAM GP//Outreach schedule//EN','CALSCALE:GREGORIAN'];
  teamVisits_().forEach(function(v, i){
    if(!v.date || !v.from || !v.to) return;
    var d=v.date.replace(/-/g,''), nx=new Date(v.date+'T00:00:00Z'); nx.setUTCDate(nx.getUTCDate()+1); nx=nx.toISOString().slice(0,10).replace(/-/g,'');
    L.push('BEGIN:VEVENT','UID:'+e2(v.date+'-'+i)+'@ywamgp','DTSTAMP:'+stamp, v.allDay ? 'DTSTART;VALUE=DATE:'+d : 'DTSTART;TZID=Asia/Phnom_Penh:'+d+'T'+v.from.replace(':','')+'00', v.allDay ? 'DTEND;VALUE=DATE:'+nx : 'DTEND;TZID=Asia/Phnom_Penh:'+d+'T'+v.to.replace(':','')+'00',
      'SUMMARY:'+e2(t(v.ministry||'')+(v.group ? ' ('+v.group+')' : '')+' — YWAM GP'), v.location ? 'LOCATION:'+e2(v.location) : '', v.note ? 'DESCRIPTION:'+e2(v.note) : '', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.filter(Boolean).join('\r\n');
}
/* ---------- resources (the portal's list, kept by a portal admin) ---------- */
function teamResHtml_(){
  var items=S.tapp.resources||[];
  if(S.tGuide) return '<button class="linkbtn" id="tGuideBack" style="text-align:left;padding-left:0">← '+esc(t('Resources'))+'</button><div class="card teamGuide" id="tGuide">'+
    (typeof outreachGuideHtml==='function' ? outreachGuideHtml(esc) : esc(t('Loading…')))+'</div>';
  var socs=teamSocials_(); items=items.filter(function(r){ return r.kind!=='social'; });
  var row=function(r){
    var link = r.kind==='phone' ? '<a class="btn small" href="tel:'+esc(String(r.value||'').replace(/[^0-9+]/g,''))+'">📞 '+esc(r.value)+'</a>' :
      (r.kind==='link' || r.kind==='app') && /^https:\/\//.test(r.value||'') ? '<a class="btn small ghost" href="'+esc(r.value)+'" target="_blank" rel="noopener">'+esc(r.kind==='app' ? t('Get it') : t('Open'))+'</a>' :
      r.kind==='guide' ? '<button class="btn small" data-tguide="1">'+esc(t('Open'))+'</button>' : '';
    var ic={ guide:'📘', link:'🔗', phone:'☎️', note:'📝', app:'📱' }[r.kind]||'•';
    return '<div class="resRow" data-tres="'+esc(r.id)+'"><span class="resIcon">'+ic+'</span><div class="resBody"><b>'+esc(r.title)+'</b>'+(r.note?'<span class="hint">'+esc(r.note)+'</span>':'')+
      (r.kind==='note' && r.value?'<span class="hint">'+esc(r.value)+'</span>':'')+'</div>'+link+'</div>';
  };
  return '<h2>🧰 '+esc(t('Resources'))+'</h2>'+teamSocHtml_(socs)+
    '<button class="card teamGo" data-tkhmer="1" id="tResKhmer"><b>🇰🇭 '+esc(t('Learn Khmer'))+'</b><span>'+esc(t('Flashcards, quick games and how a sentence works — a few words a day goes a long way with the people you meet.'))+'</span></button>'+
    '<div class="card" id="tRes">'+(items.length ? items.map(row).join('') : '<p class="sub" style="margin:0">'+esc(t('Nothing here yet.'))+'</p>')+'</div>';
}
function bindTeamRes_(){
  var g=document.querySelector('[data-tguide]'); if(g) g.onclick=function(){ gpTap(); S.tGuide=true;
    if(typeof outreachGuideHtml!=='function'){ var sc=document.createElement('script'); sc.src='outreach-guide.js'; sc.setAttribute('data-optional','1'); sc.onload=function(){ render(); }; document.head.appendChild(sc); }
    render(); window.scrollTo(0,0); };
  var b=document.getElementById('tGuideBack'); if(b) b.onclick=function(){ gpTap(); S.tGuide=false; render(); };
  document.querySelectorAll('[data-tkhmer]').forEach(function(x){ x.onclick=function(){ gpTap(); S.khFrom=S.view; khOpen_(); }; });
  document.querySelectorAll('[data-tqr]').forEach(function(x){ x.onclick=function(){ gpTap(); S.tQr=x.getAttribute('data-tqr'); render(); }; });
  var qc=document.getElementById('tQrClose'), qs=document.getElementById('tQrScrim');
  [qc, qs].forEach(function(x){ if(x) x.onclick=function(){ gpTap(); S.tQr=null; render(); }; });
  document.querySelectorAll('[data-tqrcopy]').forEach(function(x){ x.onclick=function(){ gpTap(); var u=x.getAttribute('data-tqrcopy');
    try { navigator.clipboard.writeText(u).then(function(){ showMsg(t('Link copied')); }, function(){ showMsg(u); }); } catch(e){ showMsg(u); } }; });
  if(teamSocials_().length && typeof gpQrReady==='function' && !gpQrReady() && (S.view==='tres' || S.tQr)) gpQrLoad(function(){ if(S.teamApp) render(); });
}
/* ---------- our socials and Telegram, each with a QR code (socials.js; Dec 2026, Uriah) ---------- */
function teamSocials_(){ return ((S.tapp && S.tapp.resources) || []).filter(function(r){ return r.kind==='social' && /^https:\/\//.test(r.value||''); }); }
function teamSocHtml_(socs){
  if(!socs.length) return '';
  var ready=typeof gpQrReady==='function' && gpQrReady();
  return '<h3 id="tSocHead">📲 '+esc(t('Stay connected'))+'</h3><p class="sub">'+esc(t('Show a QR code to the people you meet — they point their phone’s camera at it and it opens. Tap a code to make it big.'))+'</p>'+
    '<div class="tSocGrid" id="tSoc">'+socs.map(function(r){
      var k=gpSocKind(r.value);
      return '<div class="card tSoc" data-tsoc="'+esc(r.id)+'" data-tsockind="'+esc(k.id)+'"><button class="tSocQr" data-tqr="'+esc(r.id)+'" aria-label="'+esc(gpT('Show the QR code for {name}',{name:r.title}))+'">'+
        (ready ? gpQrSvg(r.value, r.title) : '<span class="hint">'+esc(t('Loading…'))+'</span>')+'</button>'+
        '<b>'+k.icon+' '+esc(r.title)+'</b>'+(r.note?'<span class="hint">'+esc(r.note)+'</span>':'')+
        '<div class="tSocBtns"><a class="btn small ghost" href="'+esc(r.value)+'" target="_blank" rel="noopener">'+esc(t('Open'))+' ↗</a><button class="btn small ghost" data-tqrcopy="'+esc(r.value)+'">'+esc(t('Copy'))+'</button></div></div>';
    }).join('')+'</div>';
}
/* one code, as big as the screen allows, to hold up to someone */
function teamQrSheetHtml_(){
  if(!S.tQr) return '';
  var r=teamSocials_().filter(function(x){ return x.id===S.tQr; })[0];
  if(!r){ S.tQr=null; return ''; }
  var k=gpSocKind(r.value), svg=gpQrSvg(r.value, r.title);
  return '<div class="tQrScrim" id="tQrScrim"></div><div class="tQrSheet" id="tQrSheet" role="dialog" aria-label="'+esc(r.title)+'">'+
    '<b class="tQrTitle">'+k.icon+' '+esc(r.title)+'</b><div class="tQrBig">'+(svg || '<span class="hint">'+esc(t('Loading…'))+'</span>')+'</div>'+
    '<p class="hint">'+esc(t('Point your phone’s camera at the code.'))+'</p><div class="tQrUrl">'+esc(r.value.replace(/^https:\/\//,''))+'</div>'+
    '<button class="btn" id="tQrClose">'+esc(t('Done'))+'</button></div>';
}

/* ---------- making the link: the Teams Database card (Outreach Teams' people) ---------- */
function teamAppLinkHtml_(tr){
  if(!tr.candidateId) return '';
  var L=(S.tAppLink||{})[tr.candidateId];
  var h='<div class="tAppLink" data-tapplink="'+esc(tr.candidateId)+'">';
  if(!L || !L.open) return h+'<button class="btn ghost small" data-tappopen="'+esc(tr.candidateId)+'">📲 '+esc(t('Team app link'))+'</button></div>';
  if(L.busy) return h+'<p class="sub">'+esc(t('Loading…'))+'</p></div>';
  var joined=(L.people||[]).filter(function(p){ return p.joined; }).length;
  h+='<p class="sub" style="margin:6px 0">'+esc(t('Everyone on the team opens it, taps their name and signs in with Google — then they have the team’s view of the app.'))+'</p>';
  if(L.url) h+='<input type="text" readonly class="tAppUrl" value="'+esc(L.url)+'"><div class="row" style="gap:6px;justify-content:flex-start"><button class="btn small" data-tappcopy="'+esc(tr.candidateId)+'">'+esc(t('Copy'))+'</button>'+
    (navigator.share ? '<button class="btn small ghost" data-tappshare="'+esc(tr.candidateId)+'">'+esc(t('Share'))+'</button>' : '')+'</div>';
  h+='<button class="linkbtn" data-tappmake="'+esc(tr.candidateId)+'">'+esc(L.has ? (L.url ? t('Make a new link (the old one stops working)') : t('Make a new link — the one already sent stops working')) : t('Make the link'))+'</button>';
  h+='<p class="hint">'+esc(gpT('{n} of {m} have joined',{n:joined, m:(L.people||[]).length}))+'</p>'+
    /* who, by name: those in first, then who still has to open the link (Dec 2026, Andrew: "it says 0/15") */
    '<div class="tAppWho" data-tappwho="'+esc(tr.candidateId)+'">'+(L.people||[]).slice().sort(function(x,y){ return (y.joined?1:0)-(x.joined?1:0); }).map(function(p){
      return '<span class="tAppP'+(p.joined?' in':'')+'">'+(p.joined?'✓ ':'')+esc(p.name)+(p.role==='leader' || p.role==='co' ? ' · '+esc(t('Leader')) : '')+'</span>'; }).join('')+'</div>'+(typeof teamFixHtml_==='function' ? teamFixHtml_(tr.candidateId, L) : '')+'</div>';
  return h;
}
function bindTeamAppLink_(){
  bindTeamTestsStaff_();
  var map=S.tAppLink=S.tAppLink||{};
  var load=function(id, make){
    var L=map[id]=Object.assign(map[id]||{}, { open:true, busy:!map[id] || make });
    render();
    run('teamAppLink',[S.auth.user, S.auth.pin, id, !!make], function(d){
      L.busy=false;
      if(d && d.ok){ L.has=d.has; L.people=d.people; L.accounts=d.accounts||[]; if(d.token) L.url=location.origin+location.pathname.replace(/[^/]*$/,'')+'teams.html?team='+d.token; }
      else showMsg(t('Could not make the link — try again.'));
      render();
    }, function(){ L.busy=false; showMsg(t('No connection — try again when you are online.')); render(); });
  };
  if(typeof bindTeamFix_==='function') bindTeamFix_(function(id){ return map[id]; }, S.auth);
  document.querySelectorAll('[data-tappopen]').forEach(function(b){ b.onclick=function(){ gpTap(); load(b.getAttribute('data-tappopen'), false); }; });
  document.querySelectorAll('[data-tappmake]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-tappmake'); if(map[id] && map[id].has && !gpAsk_(t('Make a new link? The one already sent stops working.'))) return; load(id, true); }; });
  document.querySelectorAll('[data-tappcopy]').forEach(function(b){ b.onclick=function(){ gpTap(); var L=map[b.getAttribute('data-tappcopy')]; if(L && L.url) gpCopyText_(L.url); }; });
  document.querySelectorAll('[data-tappshare]').forEach(function(b){ b.onclick=function(){ gpTap(); var L=map[b.getAttribute('data-tappshare')]; if(L && L.url) try { navigator.share({ title:t('Our team in the YWAM GP app'), text:t('Open this, tap your name and sign in with Google:'), url:L.url }); } catch(e){} }; });
}
/* the Teams Database card: each team's numbers week by week, for Outreach Teams' people */
function teamWeeksStaffHtml_(tr){
  var W=tr.weeks||{}, ks=Object.keys(W).filter(function(k){ return W[k] && k!=='0'; }).sort(function(a,b){ return a-b; });
  if(!ks.length) return '';
  var mets={}; ks.forEach(function(k){ Object.keys(W[k].metrics||{}).forEach(function(m){ mets[m]=1; }); });
  var ml=Object.keys(mets), mw=ks.some(function(k){ var r=W[k].reached||{}; return r.male!=null || r.female!=null; });
  return '<details class="tWeeksStaff" data-tweeks="'+esc(tr.id)+'"><summary>📊 '+esc(gpT('Their numbers, week by week ({n})',{n:ks.length}))+'</summary>'+
    '<div class="tableWrap"><table class="tWeeksTbl"><thead><tr><th>'+esc(t('Week'))+'</th>'+ml.map(function(m){ return '<th>'+esc(t(m))+'</th>'; }).join('')+(mw ? '<th>'+esc(t('Men reached'))+'</th><th>'+esc(t('Women reached'))+'</th>' : '')+'</tr></thead><tbody>'+
    ks.map(function(k){ var w=W[k], r=w.reached||{}; return '<tr><td>'+esc(k)+'</td>'+ml.map(function(m){ var v=(w.metrics||{})[m]; return '<td>'+esc(v==null?'':String(v))+'</td>'; }).join('')+(mw ? '<td>'+esc(r.male==null?'':String(r.male))+'</td><td>'+esc(r.female==null?'':String(r.female))+'</td>' : '')+'</tr>'; }).join('')+
    '</tbody></table></div></details>';
}

/* ---------- Admin → User view (Dec 2026, Andrew: "in admin … a 'user view' … student, team, guest, staff, ministry leader,
   campus leadership, admin") ----------
   See the app as each kind of person sees it — on the made-up preview campus (Look around's), never as a real person, so
   nobody's private check-ins or notes are opened. Staff, a ministry leader and Campus Leadership sign in there as its made-up
   Dara (Cafe), Sophea (who leads the Cafe) and Vuthy (Campus Director); a guest sees Look around itself; a student the made-up
   student (stuPreviewEnter_); a team a made-up team in its own view. The admin's own sign-in stays on the phone: Back to Admin
   reloads the page onto this page (gp-uv-back). */
var UV_ROLES=[
  { id:'guest', icon:'👀', label:'Guest', sub:'Someone looking around before they have a profile' },
  { id:'staff', icon:'🙂', label:'Staff', sub:'Dara — on staff at the Cafe', as:'demo' },
  { id:'leader', icon:'👑', label:'Ministry leader', sub:'Sophea — leads the Cafe', as:'demo-sophea' },
  { id:'cl', icon:'🧭', label:'Campus leadership', sub:'Vuthy — National Campus Director', as:'demo-vuthy' },
  { id:'student', icon:'🎓', label:'Student', sub:'A DTS student, once accepted' },
  { id:'team', icon:'🌏', label:'Team', sub:'Someone on a short-term outreach team' },
  { id:'admin', icon:'🛡️', label:'Admin', sub:'This is your own view' }
];
function uviewHtml_(){
  return '<h2>👁 '+esc(t('User view'))+'</h2><p class="sub">'+esc(t('See the app as each kind of person sees it. It opens on a made-up campus — made-up people and numbers — so nobody’s private things are opened, and nothing you change is kept.'))+'</p>'+
    '<div class="suChoices" id="uvList">'+UV_ROLES.map(function(r){
      return '<button class="suChoice" data-uv="'+r.id+'"'+(r.id==='admin'?' disabled':'')+'><b>'+r.icon+' '+esc(t(r.label))+'</b><span>'+esc(t(r.sub))+'</span></button>'; }).join('')+'</div>'+
    uvAccessHtml_();
}
/* What they can see (Dec 2026, Andrew: "in the admin setting under view, can manually check off what they are able to view and
   access so that we can just do it ourselves"): each part of the team app and of the student app, on or off for everyone of
   that kind. Saved at once (adminViewAccess); the server refuses what is off. */
var UV_ACCESS=[
  { kind:'team', icon:'🧭', title:'Short-term teams', items:[['outreach','Outreach schedule'],['numbers','Our numbers'],['sched','Chores & meals'],['resources','Resources'],['socials','Stay connected (our socials)'],['khmer','Learn Khmer'],['bible','Bible — the verse of the day and reading plans'],['invite','Invite QR, for sharing the gospel'],['tests','Our strengths — the personality, strengths, gifts and energy tests'],['hunt','Scavenger hunt'],['churches','Churches near us']] },
  { kind:'student', icon:'🎓', title:'Students', items:[['sched','Schedules'],['library','Library'],['goals','Weekly goals'],['habits','Habits'],['mentor','Their mentor'],['aboutme','About me (personality and strengths)'],['class','My class (classmates and their strengths)'],['share','Share Jesus — the good news, the JESUS film, their QR, little tools'],['khmer','Learn Khmer / English'],['wheel','My two wheels of life']] }];
function uvAccessHtml_(){
  var A=S.uvAcc;
  var h='<h3 style="margin-top:22px">✅ '+esc(t('What they can see'))+'</h3><p class="sub">'+esc(t('Tick what short-term teams and students can open in their app. It changes for everyone of that kind at once. Staff see what their ministry and role allow.'))+'</p>';
  if(!A) return h+'<div class="card" id="uvAccess"><p class="sub" style="margin:0">'+esc(S.uvAccErr ? t('Could not load') : t('Loading…'))+'</p></div>';
  return h+'<div id="uvAccess">'+UV_ACCESS.map(function(g){ var off=(A.access[g.kind]||{}).off||[];
    return '<div class="card uvAccCard" data-uvacckind="'+g.kind+'"><b>'+g.icon+' '+esc(t(g.title))+'</b>'+g.items.map(function(x){
      return '<label class="uvAcc"><input type="checkbox" data-uvacc="'+g.kind+'|'+x[0]+'"'+(off.indexOf(x[0])===-1?' checked':'')+'> <span>'+esc(t(x[1]))+'</span></label>'; }).join('')+'</div>'; }).join('')+'</div>';
}
function uvAccessLoad_(){
  if(S.uvAcc || S.uvAccBusy || !S.auth || !S.auth.user) return;
  S.uvAccBusy=true;
  run('adminViewAccess',[S.auth.user,S.auth.pin],function(d){ S.uvAccBusy=false; if(d && d.ok){ S.uvAcc=d; S.uvAccErr=false; } else S.uvAccErr=true; render(); },
    function(){ S.uvAccBusy=false; S.uvAccErr=true; render(); });
}
function uviewGo_(id){
  var r=UV_ROLES.filter(function(x){ return x.id===id; })[0]; if(!r || id==='admin') return;
  try { sessionStorage.setItem('gp-uv-back', '1'); } catch(e){}
  if(id==='student'){ stuPreviewEnter_(true); return; }
  if(id==='team'){ teamAppPreview_(); return; }
  S.uview=r.label;
  gpEnterDemo_('week', r.as || 'demo');
}
function uviewBack_(){ try { sessionStorage.setItem('gp-uv-back', '1'); } catch(e){} location.reload(); }
function bindUview_(){
  document.querySelectorAll('[data-uv]').forEach(function(b){ b.onclick=function(){ gpTap(); uviewGo_(b.getAttribute('data-uv')); }; });
  if(document.getElementById('uvList')) uvAccessLoad_();
  document.querySelectorAll('[data-uvacc]').forEach(function(cb){ cb.onchange=function(){
    var kind=cb.getAttribute('data-uvacc').split('|')[0], off=[];
    document.querySelectorAll('[data-uvacc^="'+kind+'|"]').forEach(function(x){ if(!x.checked) off.push(x.getAttribute('data-uvacc').split('|')[1]); });
    run('adminViewAccess',[S.auth.user,S.auth.pin,kind,off],function(d){ if(d && d.ok){ S.uvAcc=d; showMsg(t('Saved')); } else { showMsg(t('Could not save')); render(); } },
      function(){ showMsg(t('Could not save')); render(); });
  }; });
}
/* a made-up team, in the team's own view, read only */
function teamAppPreview_(){
  var d=function(n){ var x=new Date(); x.setDate(x.getDate()+n); return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2); };
  var from=d(-8), to=d(10), wk=[{ n:1, from:from, to:d(-2), open:true }, { n:2, from:d(-1), to:d(5), open:true }, { n:3, from:d(6), to:to, open:false }];
  S.teamApp=true; S.tappPreview=true; S.auth={ user:'', pin:'' };
  try { document.body.classList.add('teamAppMode'); } catch(e){}
  teamAppApply_({ ok:true, teamApp:true,
    staff:{ id:'preview', name:t('Sam Sample'), campus:'siemreap', role:'Team member', team:true },
    team:{ id:'preview', name:t('Sample Church Team'), campus:'siemreap', arrived:true, from:from, to:to, leader:false, me:'m1',
      people:[{ key:'leader', name:t('Lee Leader'), role:'leader' }, { key:'m1', name:t('Sam Sample'), role:'member' }, { key:'m2', name:t('Kim Member'), role:'member' }] },
    trip:{ id:'preview', from:from, to:to, metrics:{ 'People Served':40 }, reached:{}, weeks:{ '1':{ metrics:{ 'People Served':40 }, reached:{ male:12, female:15 } } } }, byName:{},
    weeks:wk, metricOverrides:(S.base && S.base.metricOverrides)||[],
    outreach:{ visits:[{ date:d(0), from:'09:00', to:'11:00', ministry:'YDC', location:t('Old Base'), note:'' }, { date:d(1), from:'14:00', to:'16:00', ministry:'Ponlork School', location:'', note:'' }] },
    schedules:{ ok:true, here:false }, resources:[{ id:'r_police', kind:'phone', title:'Police', note:'Emergency — Cambodia', value:'117' }, { id:'r_grab', kind:'app', title:'Grab', note:'', value:'https://www.grab.com/kh/download/' }],
    access:{ off:(S.uvAcc && S.uvAcc.access && S.uvAcc.access.team && S.uvAcc.access.team.off)||[] } });
  S.view='week'; render(); window.scrollTo(0,0);
}

/* ---------- Our strengths (Dec 2026, Andrew: "for the team app view, can you add in the strengths tests") ----------
   The staff app's own four tests — Personality, Strengths, the fivefold gifts, Energy at work — each person on the team on their
   own phone (the same screens: ptestHtml, gtestHtml, 17-tests.js's fivefold and energy pages; saved through teamCall), then the
   team together: what each person chose to show (teamTests). */
function teamTestsOpen_(){ S.view='tests'; if(S.tests) S.tests.sub='home'; S.tteam=null; render(); window.scrollTo(0,0); }
function teamTestsLoad_(){
  if(S.tappPreview){ S.tteam=(S.tapp && S.tapp.teamTests) || { people:[], team:0 }; return; }   // the portal's look at a real team: what came with teamAppView
  if(S.tteam || S.tteamBusy) return;
  S.tteamBusy=true;
  run('teamTests',[S.auth.user,S.auth.pin],function(d){ S.tteamBusy=false; S.tteam=(d && d.ok) ? d : { people:[], team:0, err:true }; if(S.view==='tests') render(); },
    function(){ S.tteamBusy=false; S.tteam={ people:[], team:0, err:true }; if(S.view==='tests') render(); });
}
function teamTestsHtml_(){
  var T=S.tests||{};
  if(['apest','apestres','we','weres'].indexOf(T.sub)>-1) return testsHtml_();   // the fivefold gifts and Energy at work, as staff have them
  teamTestsLoad_();
  var h='<button class="linkbtn" style="text-align:left;text-decoration:none;padding-left:0" id="testsBack">← '+esc(t('Home'))+'</button>'+
    '<h2 style="margin:6px 0 2px">🧭 '+esc(t('Our strengths'))+'</h2>'+
    '<p class="sub" style="margin:0 0 12px">'+esc(t('Four short tests, each of you on your own phone — then see how God made your team, and how to work well together.'))+'</p>';
  var tile=function(id, icon, title, sub, done){ return '<button class="card testRow" id="'+id+'"><span class="testIcon">'+icon+'</span>'+
    '<span style="flex:1;min-width:0"><span class="testTitle">'+esc(title)+'</span><span class="testSub">'+sub+'</span></span>'+
    (done ? '<span class="testDone">✓</span>' : '')+PCHEV+'</button>'; };
  h+='<h3>'+esc(t('About you'))+'</h3><div id="teamMyTests">';
  if(pOK()){ var p=myPType(); h+=tile(p?'pSeeMine':'pStart', '🧭', t('Personality'), esc(p ? p.type+' · '+pTheName(p.type) : t('40 quick statements · about 5 minutes')), !!p); }
  if(gsOK()){ var g=myGS(); h+=tile(g?'gsSeeMine':'gsStart', '💪', t('Strengths'), g ? '<span class="sChips homeTileChips">'+g.top.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</span>' : esc(t('Find your top 5 strengths')), !!g); }
  var ap=myApest_();
  h+=tile('testApest', '🔥', t('Fivefold gifts (APEST)'), esc(ap ? ap.top.slice(0,2).map(apestName_).join(' · ') : t('30 statements · about 5 minutes')), !!ap);
  var we=myWE_();
  h+=tile('testWE', '⚡', t('Energy at work'), esc(we ? t('Energy from')+': '+we.top.slice(0,2).map(weName_).join(' · ') : t('Which kinds of work give you energy · about 5 minutes')), !!we);
  h+='</div>';
  /* the team together */
  var D=S.tteam;
  h+='<h3>'+esc(t('Your team'))+'</h3><div id="teamTestsTeam">';
  if(!D) h+='<div class="card sub">'+esc(t('Loading…'))+'</div>';
  else if(D.err) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('Could not load. Try again in a moment.'))+'</p></div>';
  else if(!D.people.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('Nobody on your team has taken a test yet — be the first!'))+'</p></div>';
  else {
    h+='<p class="pmeta" style="margin:0 0 8px" id="teamTestsCount">'+esc(gpT('{n} of {total} on your team have shared a result',{n:D.people.length, total:Math.max(D.team, D.people.length)}))+'</p>';
    /* how the team leans: the personality groups and everyone's first gift */
    var grp={}, gift={};
    D.people.forEach(function(r){
      if(r.type && typeof gpPGroupOf==='function'){ var gg=gpPGroupOf(r.type); if(gg) grp[gg.id]=(grp[gg.id]||{ g:gg, n:0 }), grp[gg.id].n++; }
      if(r.gifts && r.gifts[0]) gift[r.gifts[0]]=(gift[r.gifts[0]]||0)+1;
    });
    var gk=Object.keys(grp), fk=Object.keys(gift);
    if(gk.length || fk.length){
      h+='<div class="card" id="teamTestsMix"><b>'+esc(t('Together'))+'</b>';
      if(gk.length) h+='<div class="pmeta" style="margin-top:4px">🧭 '+gk.sort(function(a,b){ return grp[b].n-grp[a].n; }).map(function(k){ return '<span style="color:'+grp[k].g.ink+';font-weight:700">'+esc(t(grp[k].g.name))+'</span> '+grp[k].n; }).join(' · ')+'</div>';
      if(fk.length) h+='<div class="pmeta" style="margin-top:4px">🔥 '+fk.sort(function(a,b){ return gift[b]-gift[a]; }).map(function(k){ return esc(apestName_(k))+' '+gift[k]; }).join(' · ')+'</div>';
      h+='</div>';
    }
    h+=teamTestsRowsHtml_(D.people);
  }
  h+='</div><p class="pmeta" style="margin-top:16px">'+esc(t('These tests are YWAM GP’s own. They are not the official MBTI®, APEST or Working Genius® assessments.'))+'</p>';
  return '<div id="testsPage">'+h+'</div>';
}

/* each person's row: what they chose to show — for the team (Our strengths) and for staff who work with it (the Teams Database card) */
function teamTestsRowsHtml_(people){
  return (people||[]).map(function(r){
    return '<div class="card teamTestRow" data-ttperson="'+esc(r.name)+'">'+
      '<div style="display:flex;gap:10px;align-items:center">'+(r.type && pOK() ? gpPAvatar(r.type, r.sex||'female', 44) : '')+
      '<div style="flex:1;min-width:0"><b>'+esc(r.name)+(r.me ? ' · '+esc(t('You')) : '')+'</b>'+
      (r.type ? '<div class="pmeta">'+esc(r.type+(pOK() ? ' · '+pTheName(r.type) : ''))+'</div>' : '')+'</div></div>'+
      (r.top && gsOK() ? '<div class="sChips homeTileChips" style="margin-top:6px">'+r.top.map(function(id,i){ return gsChipHtml(id,i+1); }).join('')+'</div>' : '')+
      (r.gifts ? '<div class="pmeta" style="margin-top:6px">🔥 '+esc(r.gifts.map(apestName_).join(' · '))+'</div>' : '')+
      (r.energy ? '<div class="pmeta" style="margin-top:4px">⚡ '+esc(t('Energy from')+': '+r.energy.top.map(weName_).join(' · '))+'</div>' : '')+
      '</div>';
  }).join('');
}
/* the Teams Database card: the team's strengths, to read (teamTestsFor) */
function teamTestsStaffHtml_(tr){
  if(!tr.candidateId) return '';
  var L=(S.tTestsFor||{})[tr.candidateId];
  var h='<div class="tTestsStaff" data-ttstaff="'+esc(tr.candidateId)+'">';
  if(!L || !L.open) return h+'<button class="btn ghost small" data-ttstaffopen="'+esc(tr.candidateId)+'">🧭 '+esc(t('Their strengths'))+'</button></div>';
  if(L.busy) return h+'<p class="sub">'+esc(t('Loading…'))+'</p></div>';
  if(L.err) return h+'<p class="sub">'+esc(t('Could not load. Try again in a moment.'))+'</p></div>';
  var D=L.d||{ people:[] };
  h+='<p class="pmeta" style="margin:6px 0">🧭 '+esc(D.people.length ? gpT('{n} of {total} on the team have shared a result',{n:D.people.length, total:Math.max(D.team||0, D.people.length)}) : t('Nobody on this team has shared a test result yet.'))+'</p>';
  return h+teamTestsRowsHtml_(D.people)+'</div>';
}
function bindTeamTestsStaff_(){
  var map=S.tTestsFor=S.tTestsFor||{};
  document.querySelectorAll('[data-ttstaffopen]').forEach(function(b){ b.onclick=function(){
    gpTap(); var id=b.getAttribute('data-ttstaffopen'), L=map[id]={ open:true, busy:true }; render();
    run('teamTestsFor',[S.auth.user, S.auth.pin, id], function(d){ L.busy=false; if(d && d.ok) L.d=d; else L.err=true; render(); },
      function(){ L.busy=false; L.err=true; render(); });
  }; });
}

/* Already joined, from a link that doesn't work any more: staffLoginGoogle answers 'team' for someone who joined a team, so they go
   to their team's view; a staff member signs in as usual; anyone else is told to ask their team leader — never sent to the staff
   sign-up from here. */
function teamLoginGoogle_(tok){
  run('staffLoginGoogle',[tok],function(d){
    if(d && d.err==='team' && d.token){ try { sessionStorage.removeItem('gp-team-join'); } catch(e){} S.tjoin=null; lsSet(TEAM_KEY, JSON.stringify({ user:d.user, pin:d.token })); teamAppBoot_({ user:d.user, pin:d.token }); return; }
    if(d && d.ok){ try { sessionStorage.removeItem('gp-team-join'); } catch(e){} S.tjoin=null; S.auth={ user:d.user, pin:d.token }; S.me=d.staff; S.profile=d.profile; S.regMode=false; afterLogin(); return; }
    if(d && d.err==='student' && d.token){ gpStudentEnter_({ user:d.user, pin:d.token }); return; }
    if(d && d.err==='applicant'){ showMsg(t('That is a portal account — opening the YWAM GP Portal.')); setTimeout(function(){ location.href='portal.html'; }, 900); return; }
    if(!S.tjoin) S.tjoin={ token:'', kind:'team', info:null, err:'gone', key:'', busy:false };
    S.tjoin.notFound = !d || d.err==='new' || d.err==='board';
    if(!S.tjoin.notFound) showMsg(gglErrWord_(d && d.err));
    render();
  }, function(){ showMsg(t('No connection — try again when you are online.')); render(); });
}
/* the staff sign-up says it is for staff — a phone that came from a team's link most of all */
function teamWasHere_(){ var w=Number(lsGet('gp-team-was')||0); return !!w && Date.now()-w < 90*86400000; }
function teamNotStaffHtml_(id){
  return '<div class="banner'+(teamWasHere_() ? '' : ' soft')+'" id="'+id+'">'+(teamWasHere_() ? '⚠️ ' : '')+esc(t('This is for YWAM GP staff. On a short-term team? Open the link your team leader sent you and tap your name. A student? Don’t make a profile here — ask your school’s staff to set up your sign-in, then sign in on this page.'))+'</div>';
}

/* ==================== The scavenger hunt (Dec 2026, Andrew: "can you add a scavenger hunt feature onto the team view for the app?") ====================
   The base's "Scavenger hunt · Teams edition" sheet: places in town to find and things to do in Khmer. The whole team shares one list —
   a tick (and who found it) shows for everyone; a photo for each if they like (shrunk on the phone, opened when tapped). Confetti for
   each find, a trophy when they're all found. The list is the campus's (Outreach Teams can change it, 36-outreach.js orhunt). */
function huntOn_(){ return tOn_('hunt') && !!(S.tapp && S.tapp.hunt && (S.tapp.hunt.list||[]).length); }
function huntData_(){ return hgStaff_() ? { list:(S.sh && S.sh.list) || [], done:{} } : ((S.tapp && S.tapp.hunt) || { list:[], done:{} }); }
function huntCount_(){ var H=huntData_(), n=(H.list||[]).filter(function(x){ return H.done && H.done[x.id]; }).length; return { n:n, of:(H.list||[]).length }; }
function huntItemHtml_(x, D, ro, p){
  p=p||'hunt';
  var d=D[x.id], km=x.km && LANG!=='km' ? x.km : '', name=LANG==='km' && x.km ? x.km : x.en;
  return '<div class="huntItem'+(d?' done':'')+'" data-huntitem="'+esc(x.id)+'">'+
    '<button type="button" class="huntTick" data-'+p+'tick="'+esc(x.id)+'" role="checkbox" aria-checked="'+!!d+'" aria-label="'+esc(name)+'"'+(ro?' disabled':'')+'><span aria-hidden="true">'+(d?'✓':'')+'</span></button>'+
    '<div class="huntBody"><b>'+esc(name)+'</b>'+(km ? '<small class="huntKm">'+esc(km)+'</small>' : '')+
      (x.tip ? '<small class="huntTip">💬 '+esc(x.tip)+'</small>' : '')+
      (d ? '<small class="huntBy">✓ '+esc(d.byName ? gpT('Found by {name}',{name:d.byName}) : t('Found'))+(d.at ? ' · '+esc(p==='hg' ? toClock_(d.at) : fmtDateNice_(String(d.at).slice(0,10))) : '')+'</small>' : '')+'</div>'+
    '<div class="huntPh">'+(d && d.photo ? '<button type="button" class="huntThumb" data-'+p+'view="'+esc(x.id)+'" aria-label="'+esc(t('See the photo'))+'">🖼️</button>' : '')+
      (ro ? '' : '<label class="huntCam" aria-label="'+esc(d && d.photo ? t('Change the photo') : t('Add a photo'))+'">📷<input type="file" accept="image/*" capture="environment" data-'+p+'cam="'+esc(x.id)+'" hidden></label>')+'</div></div>';
}
function huntHtml_(){
  var H=huntData_(), L=H.list||[], D=H.done||{}, c=huntCount_(), ro=!!S.tappPreview || (hgStaff_() && !hgRace_()), pct=c.of ? Math.round(c.n/c.of*100) : 0;
  var race=hgRace_(), p=race ? 'hg' : 'hunt';
  if(race){ var G=hgG_(); D=(G.done && G.done[G.mine]) || {}; c={ n:L.filter(function(x){ return D[x.id]; }).length, of:L.length }; pct=c.of ? Math.round(c.n/c.of*100) : 0; }
  var places=L.filter(function(x){ return x.kind!=='do'; }), dos=L.filter(function(x){ return x.kind==='do'; });
  var h='<div class="huntPage" id="huntPage"><div class="huntHead"><div class="huntTitle">'+esc(t('Scavenger hunt'))+'</div><div class="huntSub">'+esc(hgStaff_() ? t('Staff edition') : t('Teams edition'))+'</div>'+
    '<div class="huntProg"><div class="huntBar" role="progressbar" aria-valuemin="0" aria-valuemax="'+c.of+'" aria-valuenow="'+c.n+'"><i style="width:'+pct+'%"></i></div><b id="huntCount">'+esc(gpT('{n} of {m} found',{n:c.n, m:c.of}))+'</b></div>'+
    (c.of && c.n===c.of ? '<div class="huntWin" id="huntWin">🏆 '+esc(race ? t('Your group found them all!') : t('You found them all! Well done, team!'))+'</div>' : '')+'</div>';
  h+=hgHtml_();
  h+='<p class="hint" style="margin:10px 2px">'+esc(race ? t('Your group’s list: tick each find and take a selfie there for the extra points. Everyone sees the photos come in.') : hgStaff_() ? t('The list for the race. Once it starts, your group ticks each find here and takes a selfie there for extra points.') : t('Find each one around town together. Tick it when you have — add a photo if you like. Everyone on your team sees the same list.'))+'</p>';
  if(places.length) h+='<h3 class="huntH">📍 '+esc(t('Places to find'))+'</h3><div class="card huntList">'+places.map(function(x){ return huntItemHtml_(x, D, ro, p); }).join('')+'</div>';
  if(dos.length) h+='<h3 class="huntH">🇰🇭 '+esc(t('Try it in Khmer'))+'</h3><div class="card huntList">'+dos.map(function(x){ return huntItemHtml_(x, D, ro, p); }).join('')+'</div>';
  if(S.huntView) h+='<div class="huntShowScrim" id="huntShowScrim"></div><div class="huntShow" id="huntShow" role="dialog" aria-modal="true">'+
    (S.huntView.data ? '<img src="data:image/jpeg;base64,'+S.huntView.data+'" alt="'+esc(S.huntView.name||'')+'">' : '<p class="sub">'+esc(S.huntView.err ? t('Could not load') : t('Loading…'))+'</p>')+
    '<div class="huntShowBar"><b>'+esc(S.huntView.name||'')+'</b>'+(ro || S.huntView.game ? '' : '<button type="button" class="linkbtn" id="huntPhDel">'+esc(t('Remove the photo'))+'</button>')+'<button type="button" class="btn small" id="huntShowX">'+esc(t('Close'))+'</button></div></div>';
  return h+'</div>';
}
function huntSet_(d){ if(d && d.ok && d.hunt){ var before=huntCount_(); S.tapp.hunt=d.hunt; var after=huntCount_(); if(after.of && after.n===after.of && before.n<after.of && typeof gpConfetti==='function'){ gpConfetti(); setTimeout(gpConfetti, 500); } } }
/* a photo, shrunk on the phone to at most 1280px and kept under the server's size */
function huntShrink_(file, cb){
  var rd=new FileReader();
  rd.onload=function(){ var img=new Image(); img.onload=function(){
    var tries=[[1280,0.72],[1024,0.62],[800,0.55]], out='';
    for(var i=0;i<tries.length;i++){ var k=Math.min(1, tries[i][0]/Math.max(img.width, img.height)), cv=document.createElement('canvas');
      cv.width=Math.round(img.width*k); cv.height=Math.round(img.height*k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      out=(cv.toDataURL('image/jpeg', tries[i][1]).split(',')[1]||''); if(out.length<580000) break; }
    cb(out); }; img.onerror=function(){ cb(''); }; img.src=rd.result; };
  rd.onerror=function(){ cb(''); }; rd.readAsDataURL(file);
}
function bindHunt_(){
  if(!document.getElementById('huntPage')){ clearInterval(S.hgTick); clearInterval(S.hgPoll); return; }
  bindHg_(); bindHgList_();
  if(hgStaff_()) return;   // the staff race: no team-wide list to tick
  var H=S.tapp.hunt, name=function(id){ var x=(H.list||[]).filter(function(y){ return y.id===id; })[0]; return x ? (LANG==='km' && x.km ? x.km : x.en) : ''; };
  document.querySelectorAll('[data-hunttick]').forEach(function(b){ b.onclick=function(){
    if(S.tappPreview || S.huntBusy) return; var id=b.getAttribute('data-hunttick'), on=!H.done[id];
    if(!on && H.done[id] && H.done[id].photo && !gpAsk_(t('Untick it? Its photo goes too.'))) return;
    gpTap(); S.huntBusy=true;
    if(on){ H.done[id]={ byName:String((S.me && S.me.name)||'').split(' ')[0], at:new Date().toISOString(), photo:false }; if(typeof gpConfetti==='function') gpConfetti(); } else delete H.done[id];
    render();
    run('teamHuntTick',[S.auth.user, S.auth.pin, id, on], function(d){ S.huntBusy=false; if(d && d.ok){ huntSet_(d); render(); } else { showMsg(t('Could not save — try again.')); } },
      function(){ S.huntBusy=false; showMsg(t('Could not save — try again.')); });
  }; });
  document.querySelectorAll('[data-huntcam]').forEach(function(inp){ inp.onchange=function(){
    var id=inp.getAttribute('data-huntcam'), f=inp.files && inp.files[0]; if(!f) return;
    showMsg(t('Saving the photo…'));
    huntShrink_(f, function(b64){
      if(!b64){ showMsg(t('That photo could not be read.')); return; }
      run('teamHuntPhoto',[S.auth.user, S.auth.pin, id, b64], function(d){ if(d && d.ok){ var was=!!H.done[id]; huntSet_(d); if(!was && typeof gpConfetti==='function') gpConfetti(); showMsg(t('Photo saved')); render(); } else showMsg(d && d.err==='too_big' ? t('That photo is too big.') : t('Could not save — try again.')); },
        function(){ showMsg(t('Could not save — try again.')); });
    });
  }; });
  document.querySelectorAll('[data-huntview]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-huntview'); gpTap();
    S.huntView={ id:id, name:name(id), data:'' }; render();
    if(S.tappPreview){ S.huntView.err=true; render(); return; }
    run('teamHuntPhotoGet',[S.auth.user, S.auth.pin, id], function(d){ if(!S.huntView || S.huntView.id!==id) return; if(d && d.ok && d.data) S.huntView.data=d.data; else S.huntView.err=true; render(); },
      function(){ if(S.huntView){ S.huntView.err=true; render(); } }); }; });
  var close=function(){ S.huntView=null; render(); };
  var x=document.getElementById('huntShowX'); if(x) x.onclick=close;
  var sc=document.getElementById('huntShowScrim'); if(sc) sc.onclick=close;
  var del=document.getElementById('huntPhDel'); if(del) del.onclick=function(){ var id=S.huntView && S.huntView.id; if(!id || !gpAsk_(t('Remove this photo? The item stays ticked.'))) return;
    run('teamHuntPhoto',[S.auth.user, S.auth.pin, id, null], function(d){ if(d && d.ok){ huntSet_(d); S.huntView=null; render(); } else showMsg(t('Could not save — try again.')); }, function(){ showMsg(t('Could not save — try again.')); }); };
}

/* ---------- The hunt as a race between small groups (Dec 2026, Andrew: "teams of 4 to 5 … the team leaders … generate team … start
   scavenger hunt … a timer … take selfies … see each other's teams doing it … a leaderboard … the first to finish is the winner … a
   2-hour limit … live views of people sending photos"). S.hg = { game, busy, err, move, mins, thumbs }: the race from teamHuntGame
   (asked when the hunt opens, then every HG_POLL_MS while it is on and the page is in front); the leader (or a co-leader) makes the
   groups (teamHuntGroups make | move | again), picks the time and starts it (teamHuntStart), and can end it (teamHuntStop). While it
   is on, the list below ticks for the person's own group (teamHuntGameTick / teamHuntGamePhoto, a photo with a small copy for the
   feed). Server: teamHuntGame_ in api.js. */
var HG_POLL_MS=15000;
function hgOn_(){ return hgStaff_() ? !!(S.sh && S.sh.ok) : (huntOn_() && !S.tappPreview); }
/* The staff's race uses the same page (S.view 'shunt', end of this file): its calls go through staffHunt with the campus, by name */
function hgStaff_(){ return S.view==='shunt' && !S.teamApp; }
var HG_STAFF_OP={ teamHuntGame:'game', teamHuntGroups:'groups', teamHuntStart:'start', teamHuntStop:'stop', teamHuntGameTick:'tick', teamHuntGamePhoto:'photo', teamHuntGamePhotoGet:'photoGet' };
function hgCall_(fn, args, ok, fail){
  if(hgStaff_()) run('staffHunt',[S.auth.user, S.auth.pin, (S.sh && S.sh.campus) || '', HG_STAFF_OP[fn], args||[]], function(d){ if(d && d.ok && d.list) shTake_(d); if(ok) ok(d); }, fail);
  else run(fn,[S.auth.user, S.auth.pin].concat(args||[]), ok, fail);
}
function hgG_(){ return (S.hg && S.hg.game) || null; }
function hgRace_(){ var G=hgG_(); return !!(G && G.status==='live' && G.mine); }
function hgLoad_(quiet){
  if(!hgOn_()) return; S.hg=S.hg||{}; if(S.hg.loading) return; S.hg.loading=true;
  hgCall_('teamHuntGame',[], function(d){ S.hg.loading=false; if(d && d.ok) hgTake_(d.game, quiet); else if(!quiet){ S.hg.err=true; if(document.getElementById('huntPage')) render(); } },
    function(){ S.hg.loading=false; });
}
function hgTake_(g, quiet){
  var old=S.hg.game, was=old ? JSON.stringify(old) : ''; S.hg.at=Date.now();
  var winBefore=old && old.winner;
  S.hg.game=g; S.hg.err=false; S.hg.skew=(g && g.now) ? g.now-Date.now() : 0;
  if(g && g.winner && g.winner!==winBefore && typeof gpConfetti==='function'){ gpConfetti(); setTimeout(gpConfetti, 500); }
  if(!quiet || JSON.stringify(g)!==was){ if(document.getElementById('huntPage') && !S.huntView && !document.querySelector('#huntPage input:focus')) render(); }
}
function hgNow_(){ return Date.now()+((S.hg && S.hg.skew)||0); }
function hgClock_(ms){ ms=Math.max(0, ms); var s=Math.floor(ms/1000), h=Math.floor(s/3600), m=Math.floor(s/60)%60, x=s%60; return (h ? h+':' : '')+(m<10&&h?'0':'')+m+':'+(x<10?'0':'')+x; }
function hgGroup_(id){ var G=hgG_(); return ((G && G.groups)||[]).filter(function(x){ return x.id===id; })[0] || null; }
function hgMinsText_(m){ return m%60 ? gpT('{h} h {m} min',{h:Math.floor(m/60), m:m%60}).replace(/^0 h /,'') : gpT('{n} h',{n:m/60}); }
function hgHtml_(){
  if(!hgOn_()) return '';
  S.hg=S.hg||{}; var G=hgG_();
  if(!G){ if(!S.hg.loading && !S.hg.err) setTimeout(function(){ hgLoad_(); }, 0); return ''; }
  var lead=G.leader, h='<section class="hgCard" id="hgCard" data-hgstate="'+esc(G.status)+'">';
  if(G.status==='none'){
    if(!lead) return hgStaff_() ? h+'<p class="hgLine" id="hgWait">'+esc(t('You’re playing! An admin will make the groups and start the race.'))+'</p></section>' : '';
    if(hgStaff_() && !(G.people||[]).length) return h+'<b class="hgTitle">🏁 '+esc(t('Make it a race'))+'</b><p class="hgLine" id="hgNoPlayers">'+esc(t('Choose who is playing first — then make the groups.'))+'</p></section>';
    return h+'<b class="hgTitle">🏁 '+esc(t('Make it a race'))+'</b><p class="hgLine">'+esc(t('Split the team into groups of 4–5 — a guy in each where we can — start a timer, and see which group finds everything first. Points for every find, and more with a selfie.'))+'</p>'+
      '<button type="button" class="btn" id="hgMake">👥 '+esc(t('Make the groups'))+'</button></section>';
  }
  var mine=hgGroup_(G.mine);
  if(G.status==='setup'){
    h+='<b class="hgTitle">🏁 '+esc(t('The race'))+'</b>'+
      (mine ? '<div class="hgMine" id="hgMine">'+esc(t('Your group:'))+' <b>'+esc(mine.emoji+' '+t(mine.name))+'</b></div>' : '')+
      (lead ? '<p class="hgLine">'+esc(S.hg.move ? t('Tap the group to move them to.') : t('Tap someone to move them to another group.'))+'</p>' : '<p class="hgLine" id="hgWait">'+esc(t('Your leader will start the race. Get ready!'))+'</p>');
    h+='<div class="hgGroups" id="hgGroups">'+G.groups.map(function(g){
      return '<div class="hgGroup'+(S.hg.move?' target':'')+'" data-hggroup="'+esc(g.id)+'"'+(S.hg.move?' role="button" tabindex="0" data-hgmoveto="'+esc(g.id)+'"':'')+'><div class="hgGName">'+esc(g.emoji+' '+t(g.name))+' <small>'+g.members.length+'</small></div><div class="hgPeople">'+
        g.members.map(function(p){ return lead ? '<button type="button" class="hgPerson'+(S.hg.move===p.key?' on':'')+'" data-hgperson="'+esc(p.key)+'">'+esc(p.name)+'</button>' : '<span class="hgPerson">'+esc(p.name)+'</span>'; }).join('')+'</div></div>'; }).join('')+'</div>';
    var unplaced=(G.people||[]).filter(function(p){ return !p.placed; });
    if(unplaced.length && lead) h+='<p class="hint">'+esc(gpT('Not in a group yet: {names}',{names:unplaced.map(function(p){ return p.name; }).join(', ')}))+'</p>';
    if(lead){
      var mins=S.hg.mins||G.mins||120;
      h+='<div class="hgRow"><button type="button" class="btn ghost small" id="hgMake">🔀 '+esc(t('Shuffle again'))+'</button></div>'+
        '<div class="hgMinsLbl">'+esc(t('How long?'))+'</div><div class="chips hgMins">'+(G.minsChoices||[60,90,120]).map(function(m){ return '<button type="button" class="chip'+(m===mins?' on':'')+'" data-hgmins="'+m+'">'+esc(hgMinsText_(m))+'</button>'; }).join('')+'</div>'+
        '<button type="button" class="btn hgGo" id="hgStart">▶ '+esc(t('Start the race'))+'</button>';
    }
    return h+'</section>';
  }
  /* live or done */
  var live=G.status==='live';
  h+=live ? '<div class="hgTimerWrap"><div class="hgTimerLbl">'+esc(t('Time left'))+'</div><div class="hgTimer" id="hgTimer">'+esc(hgClock_(G.end-hgNow_()))+'</div></div>'
    : '<div class="hgDone" id="hgDone">'+(G.winner ? '🏆 '+esc(gpT('{name} win!',{name:(hgGroup_(G.winner)||{}).emoji+' '+t((hgGroup_(G.winner)||{}).name||'')}))+(G.winner===G.mine ? '<small>'+esc(t('That’s your group — well done!'))+'</small>' : '') : esc(t('The race is over.')))+'</div>';
  if(live) h+=mine ? '<div class="hgMine" id="hgMine">'+esc(t('Your group:'))+' <b>'+esc(mine.emoji+' '+t(mine.name))+'</b> · '+esc(gpT('{n} of {m} found',{n:mine.found, m:G.total}))+'</div>'
    : '<p class="hgLine" id="hgNoGroup">'+esc(t('You’re not in a group — ask your leader to put you in one.'))+'</p>';
  h+='<div class="hgBoardHead">🏆 '+esc(t('Leaderboard'))+'</div><div class="hgBoard" id="hgBoard">'+(G.rank||[]).map(function(id, i){ var g=hgGroup_(id); if(!g) return '';
    var medal=['🥇','🥈','🥉'][i]||(i+1)+'.', pct=G.total ? Math.round(g.found/G.total*100) : 0;
    return '<div class="hgRowG'+(id===G.mine?' me':'')+(id===G.winner?' win':'')+'" data-hgrow="'+esc(id)+'"><span class="hgMedal">'+medal+'</span><span class="hgGN"><b>'+esc(g.emoji+' '+t(g.name))+'</b><small>'+esc(g.members.map(function(p){ return p.name.split(' ')[0]; }).join(', '))+'</small>'+
      '<span class="hgBar"><i style="width:'+pct+'%"></i></span></span><span class="hgPts"><b>'+g.pts+'</b><small>'+esc(g.found+'/'+G.total)+(g.finishedAt?' 🏁':'')+'</small></span></div>'; }).join('')+'</div>'+
    '<p class="hint hgPtsHint">'+esc(gpT('{a} points a find, +{b} with a photo, +{c} for finding everything. The first group to finish wins.',{a:G.points.find, b:G.points.photo, c:G.points.finish}))+'</p>';
  var feed=(G.feed||[]).filter(function(f){ return f.photo; }).slice(0, 18), news=(G.feed||[]).slice(0, 6);
  h+='<div class="hgBoardHead">📸 '+esc(t('Live from the groups'))+'</div>';
  if(!(G.feed||[]).length) h+='<p class="hint" id="hgFeedNone">'+esc(t('Finds and selfies show here as they come in.'))+'</p>';
  else {
    if(feed.length) h+='<div class="hgFeed" id="hgFeed">'+feed.map(function(f){ var g=hgGroup_(f.group)||{}, k=f.group+'|'+f.item, th=(S.hg.thumbs||{})[k];
      return '<button type="button" class="hgShot" data-hgshot="'+esc(k)+'" aria-label="'+esc((g.name||'')+' · '+f.itemName)+'">'+(th && th.length>20 ? '<img src="data:image/jpeg;base64,'+th+'" alt="">' : '<span class="hgShotWait">📷</span>')+
        '<span class="hgShotCap">'+esc((g.emoji||'')+' '+f.itemName)+'</span></button>'; }).join('')+'</div>';
    h+='<div class="hgNews" id="hgNews">'+news.map(function(f){ var g=hgGroup_(f.group)||{};
      return '<div class="hgNew">'+esc((g.emoji||'')+' '+t(g.name||''))+' · <b>'+esc(f.itemName)+'</b>'+(f.photo?' 📸':'')+' <small>'+esc(f.byName)+' · '+esc(toClock_(f.at))+'</small></div>'; }).join('')+'</div>';
  }
  if(lead) h+=live ? '<div class="hgRow"><button type="button" class="linkbtn teamDelete" id="hgStop">⏹ '+esc(t('End the race now'))+'</button></div>'
    : '<div class="hgRow"><button type="button" class="btn small" id="hgAgain">🔁 '+esc(t('Race again'))+'</button><button type="button" class="btn ghost small" id="hgMake">🔀 '+esc(t('New groups'))+'</button></div>';
  return h+'</section>';
}
function hgShrink_(file, cb){
  huntShrink_(file, function(full){
    if(!full){ cb('', ''); return; }
    var img=new Image(); img.onload=function(){ var k=Math.min(1, 320/Math.max(img.width, img.height)), cv=document.createElement('canvas');
      cv.width=Math.round(img.width*k); cv.height=Math.round(img.height*k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      cb(full, (cv.toDataURL('image/jpeg', 0.6).split(',')[1]||'')); };
    img.onerror=function(){ cb(full, ''); }; img.src='data:image/jpeg;base64,'+full;
  });
}
function hgAct_(fn, args, ok){
  if(S.hg.busy) return; S.hg.busy=true; gpTap();
  hgCall_(fn, args, function(d){ S.hg.busy=false;
    if(d && d.ok){ S.hg.move=''; hgTake_(d.game); if(ok) ok(d); render(); }
    else showMsg(({ not_leader:t('Only your team leader can do that.'), live:t('The race is on — end it first.'), no_groups:t('Make the groups first.'), not_live:t('The race isn’t on.'), no_group:t('You’re not in a group — ask your leader to put you in one.'), too_big:t('That photo is too big.'), no_people:t('Choose the players first.'), not_player:t('You’re not playing in this hunt.') })[d && d.err] || t('Could not save — try again.'));
  }, function(){ S.hg.busy=false; showMsg(t('Could not save — try again.')); });
}
function hgLoadThumbs_(){
  var G=hgG_(); if(!G) return; S.hg.thumbs=S.hg.thumbs||{}; var n=0;
  document.querySelectorAll('[data-hgshot]').forEach(function(b){
    var k=b.getAttribute('data-hgshot'); if(S.hg.thumbs[k] || n>=6) return; n++; S.hg.thumbs[k]='…'; var p=k.split('|');
    hgCall_('teamHuntGamePhotoGet',[p[0], p[1], 'thumb'], function(d){ S.hg.thumbs[k]=(d && d.ok && d.data) ? d.data : 'x';
      var el=document.querySelector('[data-hgshot="'+k+'"]'); if(el && d && d.data){ var w=el.querySelector('.hgShotWait'); if(w) w.outerHTML='<img src="data:image/jpeg;base64,'+d.data+'" alt="">'; }
      setTimeout(hgLoadThumbs_, 50); }, function(){ S.hg.thumbs[k]='x'; });
  });
}
function bindHg_(){
  clearInterval(S.hgTick); clearInterval(S.hgPoll);
  if(!document.getElementById('huntPage') || !hgOn_()) return;
  var G=hgG_(); if(!G) return;
  if(G.status!=='live' && Date.now()-(S.hg.at||0)>20000) hgLoad_(true);   // back on the page: see whether the leader has started it
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('hgMake', function(){ if(G.status!=='none' && !gpAsk_(t('Make new groups? Everyone is shuffled again.'))) return; hgAct_('teamHuntGroups', ['make']); });
  document.querySelectorAll('[data-hgperson]').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); var k=b.getAttribute('data-hgperson'), box=b.closest('[data-hggroup]'), to=box && box.getAttribute('data-hggroup');
    if(S.hg.move && S.hg.move!==k && to && !box.querySelector('[data-hgperson="'+S.hg.move+'"]')){ hgAct_('teamHuntGroups', ['move', S.hg.move, to]); return; }   // a name in another group: move them there
    S.hg.move=S.hg.move===k ? '' : k; gpTap(); render(); }; });
  document.querySelectorAll('[data-hgmoveto]').forEach(function(b){ b.onclick=function(){ var to=b.getAttribute('data-hgmoveto'); if(!S.hg.move) return; hgAct_('teamHuntGroups', ['move', S.hg.move, to]); }; });
  document.querySelectorAll('[data-hgmins]').forEach(function(b){ b.onclick=function(){ S.hg.mins=Number(b.getAttribute('data-hgmins')); gpTap(); render(); }; });
  on('hgStart', function(){ var m=S.hg.mins||G.mins||120; if(!gpAsk_(gpT('Start the race now? Everyone’s timer starts — {time}.',{time:hgMinsText_(m)}))) return;
    hgAct_('teamHuntStart', [m], function(){ showMsg(t('Go! The race has started.')); if(typeof gpConfetti==='function') gpConfetti(); }); });
  on('hgStop', function(){ if(!gpAsk_(t('End the race for everyone now?'))) return; hgAct_('teamHuntStop', []); });
  on('hgAgain', function(){ if(!gpAsk_(t('Race again with the same groups? The points start from zero.'))) return; hgAct_('teamHuntGroups', ['again']); });
  document.querySelectorAll('[data-hgshot]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-hgshot').split('|'), g=hgGroup_(p[0])||{}, f=(G.feed||[]).filter(function(x){ return x.group===p[0] && x.item===p[1]; })[0]||{};
    S.huntView={ game:true, gid:p[0], id:p[1], name:(g.emoji||'')+' '+t(g.name||'')+' · '+(f.itemName||''), data:'' }; render();
    hgCall_('teamHuntGamePhotoGet',[p[0], p[1]], function(d){ if(!S.huntView || S.huntView.id!==p[1]) return; if(d && d.ok && d.data) S.huntView.data=d.data; else S.huntView.err=true; render(); },
      function(){ if(S.huntView){ S.huntView.err=true; render(); } }); }; });
  hgLoadThumbs_();
  if(G.status==='live'){
    S.hgTick=setInterval(function(){ var el=document.getElementById('hgTimer'); if(!el){ clearInterval(S.hgTick); return; }
      var left=G.end-hgNow_(); el.textContent=hgClock_(left); el.classList.toggle('low', left<10*60000);
      if(left<=0){ clearInterval(S.hgTick); hgLoad_(true); } }, 1000);
    S.hgPoll=setInterval(function(){ if(!document.getElementById('huntPage')){ clearInterval(S.hgPoll); return; } if(document.visibilityState==='visible') hgLoad_(true); }, HG_POLL_MS);
  }
}
/* the list, while the race is on: the person's own group's finds */
function bindHgList_(){
  if(!hgRace_()) return;
  var G=hgG_(), D=(G.done && G.done[G.mine]) || {};
  document.querySelectorAll('[data-hgtick]').forEach(function(b){ b.onclick=function(){
    if(S.hg.busy) return; var id=b.getAttribute('data-hgtick'), on=!D[id];
    if(!on && D[id] && D[id].photo && !gpAsk_(t('Untick it? Its photo goes too.'))) return;
    if(on && typeof gpConfetti==='function') gpConfetti();
    hgAct_('teamHuntGameTick', [id, on]);
  }; });
  document.querySelectorAll('[data-hgcam]').forEach(function(inp){ inp.onchange=function(){
    var id=inp.getAttribute('data-hgcam'), f=inp.files && inp.files[0]; if(!f) return;
    showMsg(t('Saving the photo…'));
    hgShrink_(f, function(full, thumb){
      if(!full){ showMsg(t('That photo could not be read.')); return; }
      var was=!!D[id];
      hgAct_('teamHuntGamePhoto', [id, full, thumb], function(){ if(thumb){ S.hg.thumbs=S.hg.thumbs||{}; S.hg.thumbs[G.mine+'|'+id]=thumb; } if(!was && typeof gpConfetti==='function') gpConfetti(); showMsg(t('Photo saved')); });
    });
  }; });
  document.querySelectorAll('[data-hgview]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-hgview'), x=(huntData_().list||[]).filter(function(y){ return y.id===id; })[0]||{};
    S.huntView={ game:true, gid:G.mine, id:id, name:x.en||'', data:'' }; render();
    hgCall_('teamHuntGamePhotoGet',[G.mine, id], function(d){ if(!S.huntView || S.huntView.id!==id) return; if(d && d.ok && d.data) S.huntView.data=d.data; else S.huntView.err=true; render(); },
      function(){ if(S.huntView){ S.huntView.err=true; render(); } }); }; });
}
/* 12-hour times in the team's app (Dec 2026, Andrew: "for the teams app view, can you not do military time") — orTime_ is the calendar's
   own (calTime_: 2:30 PM, or Khmer's own way in Khmer) */
function toTimeTxt_(v){ return orTime_(v.from||'')+(v.to ? ' – '+orTime_(v.to) : ''); }
function toClock_(iso){ var d=new Date(iso); if(isNaN(d)) return ''; return orTime_(('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)); }
function toNowRowHtml_(){ return '<div class="toNowRow" id="toNowRow"><b>'+esc(gpT('Now · {time}',{time:orTime_(nowHm_())}))+'</b></div>'; }

/* ==================== The staff's scavenger hunt (Dec 2026, Andrew: "put the scavenger hunt on the staff app as well but for now just
   keeping it in admin section and the ability to choose who will be playing") ====================
   One race a campus. Admins open it from Admin → 🗺️ Scavenger hunt: choose the players (#shPlayers — the campus's staff to tick, saved as
   staffHunt 'players'), then the same race card as a team's (make the groups, move people, the time, start, end, the leaderboard and the
   live feed — hgHtml_ in staff mode, hgStaff_). The players see ☰ → Scavenger hunt while they are picked (the boot's staffHunt), and
   play it there: their group's ticks and selfies. Nobody else sees it. S.sh = staffHunt's answer (campus, list, players, pool, admin). */
function shOn_(){ return !!(S.staffHunt && !S.teamApp && !S.student && !S.guest); }
function shOpen_(from){ S.view='shunt'; S.shFrom=from||'menu'; S.sh=null; S.shErr=''; S.hg={}; S.shPickOpen=false; render(); window.scrollTo(0,0); }
function shTake_(d){
  var was=S.sh && S.sh.campus;
  S.sh={ ok:true, campus:d.campus, list:d.list||[], admin:!!d.admin, player:!!d.player, players:d.players||(S.sh && S.sh.players)||[], pool:d.pool||(S.sh && S.sh.pool)||[] };
  if(was && was!==d.campus) S.hg={};
}
function shLoad_(campus){
  if(S.shLoading) return; S.shLoading=true;
  run('staffHunt',[S.auth.user, S.auth.pin, campus || (S.sh && S.sh.campus) || '', 'game', []], function(d){ S.shLoading=false;
    if(d && d.ok){ shTake_(d); S.hg=S.hg||{}; hgTake_(d.game, true); S.shErr=''; }
    else S.shErr=d && d.err==='not_player' ? t('You’re not playing in this hunt.') : t('Could not load');
    if(S.view==='shunt') render(); }, function(){ S.shLoading=false; S.shErr=t('Could not load'); if(S.view==='shunt') render(); });
}
function shNames_(ids){ var by={}; ((S.sh && S.sh.pool)||[]).forEach(function(p){ by[p.id]=p; }); return (ids||[]).map(function(id){ return (by[id]||{}).name||''; }).filter(Boolean); }
function shPlayersHtml_(){
  var H=S.sh, G=hgG_(), live=G && G.status==='live', chosen=shNames_(H.players);
  var chips=function(){ return '<div class="shChips" id="shChosen">'+chosen.map(function(n){ return '<span class="shChip">'+esc(n)+'</span>'; }).join('')+'</div>'; };
  var h='<section class="card" id="shPlayers"><div class="shHead"><b>👥 '+esc(t('Who is playing'))+'</b><span class="rowSub" id="shCount">'+esc(gpT('{n} chosen',{n:chosen.length}))+'</span></div>';
  if(live) return h+'<p class="hint">'+esc(t('The race is on — end it to change who is playing.'))+'</p>'+chips()+'</section>';
  if(!S.shPickOpen) return h+(chosen.length ? chips() : '<p class="hint" id="shNone0">'+esc(t('Nobody yet. Choose the staff who will play — only they see the hunt.'))+'</p>')+
    '<button type="button" class="btn ghost small" id="shPickOpen">✏️ '+esc(chosen.length ? t('Change who is playing') : t('Choose the players'))+'</button></section>';
  var sel=S.shSel||[], q=String(S.shQ||'').trim().toLowerCase();
  h+='<input type="search" id="shQ" placeholder="'+esc(t('Search staff'))+'" value="'+esc(S.shQ||'')+'" autocomplete="off">'+
    '<div class="shPickBar"><button type="button" class="linkbtn inline" id="shAll">'+esc(t('Select everyone shown'))+'</button><button type="button" class="linkbtn inline" id="shClear">'+esc(t('Clear'))+'</button><span class="rowSub" id="shSelN">'+esc(gpT('{n} chosen',{n:sel.length}))+'</span></div>'+
    '<div class="shPick" id="shPick">'+(H.pool||[]).map(function(p){ var on=sel.indexOf(p.id)>-1, key=(p.name+' '+p.ministry+' '+p.dept).toLowerCase(), hide=q && key.indexOf(q)===-1;
      return '<label class="shRow"'+(hide?' style="display:none"':'')+' data-shrow="'+esc(key)+'"><input type="checkbox" data-shpick="'+esc(p.id)+'"'+(on?' checked':'')+'><span><b>'+esc(p.name)+'</b><small>'+esc(p.ministry ? t(p.ministry) : (p.dept ? t(p.dept) : ''))+'</small></span></label>'; }).join('')+'</div>'+
    '<div class="hgRow"><button type="button" class="btn small" id="shSave">'+esc(t('Save the players'))+'</button><button type="button" class="btn ghost small" id="shCancel">'+esc(t('Cancel'))+'</button></div>';
  return h+'</section>';
}
function shPageHtml_(){
  var back=S.shFrom==='admin' ? adminBackHtml_('home', t('Admin')) : '<button class="linkbtn" id="shBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button>';
  var h='<div id="shPage">'+back;
  if(!S.sh){ if(!S.shLoading && !S.shErr) setTimeout(function(){ shLoad_(); }, 0);
    return h+'<div class="card"><p class="sub" style="margin:0" id="shLoad">'+esc(S.shErr || t('Loading…'))+'</p></div></div>'; }
  if(S.sh.admin && typeof hevSegHtml_==='function'){   // 👥 Staff race | 🎟️ With a link (teams/68-huntevent.js)
    h+='<div class="campusSeg" style="max-width:none" id="shCampus">'+CAMPUSES.map(function(c){ return '<button class="campusBtn'+(S.sh.campus===c.id?' on':'')+'" data-shcampus="'+c.id+'">'+esc(t(c.short))+'</button>'; }).join('')+'</div>'+hevSegHtml_();
    if(hevS_().mode==='link') return h+hevHtml_()+'</div>';
    h+='<p class="hint" style="margin:6px 2px 10px">'+esc(t('A scavenger hunt race for staff. Choose who is playing — only they see it, in their ☰ menu — then make the groups and start the race.'))+'</p>'+shPlayersHtml_();
    return h+huntHtml_()+'</div>';
  }
  if(S.sh.admin){
    h+='<p class="hint" style="margin:6px 2px 10px">'+esc(t('A scavenger hunt race for staff. Choose who is playing — only they see it, in their ☰ menu — then make the groups and start the race.'))+'</p>'+
      '<div class="campusSeg" style="max-width:none" id="shCampus">'+CAMPUSES.map(function(c){ return '<button class="campusBtn'+(S.sh.campus===c.id?' on':'')+'" data-shcampus="'+c.id+'">'+esc(t(c.short))+'</button>'; }).join('')+'</div>'+
      shPlayersHtml_();
  }
  return h+huntHtml_()+'</div>';
}
function bindShunt_(){
  if(S.view!=='shunt' || !document.getElementById('shPage')) return;
  var bk=document.getElementById('shBack'); if(bk) bk.onclick=function(){ S.view='week'; render(); };
  var ab=document.getElementById('adminBack'); if(ab) ab.onclick=function(){ S.view='admin'; S.adminSub='home'; render(); window.scrollTo(0,0); };
  if(S.sh && document.getElementById('huntPage')) bindHunt_();
  document.querySelectorAll('[data-shmode]').forEach(function(b){ b.onclick=function(){ var H=hevS_(); H.mode=b.getAttribute('data-shmode'); if(H.mode!=='link'){ clearTimeout(H.t); H.t=0; } gpTap(); render(); window.scrollTo(0,0); }; });
  if(typeof bindHev_==='function' && document.getElementById('hevPage')) bindHev_();
  document.querySelectorAll('[data-shcampus]').forEach(function(b){ b.onclick=function(){ var c=b.getAttribute('data-shcampus'); if(S.sh && c===S.sh.campus) return; gpTap(); S.sh=null; S.hg={}; S.shPickOpen=false; if(S.hev){ clearTimeout(S.hev.t); S.hev.t=0; S.hev.game=null; S.hev.list=null; } render(); shLoad_(c); }; });
  var op=document.getElementById('shPickOpen'); if(op) op.onclick=function(){ gpTap(); S.shPickOpen=true; S.shSel=((S.sh && S.sh.players)||[]).slice(); S.shQ=''; render(); };
  var cc=document.getElementById('shCancel'); if(cc) cc.onclick=function(){ S.shPickOpen=false; render(); };
  var count=function(){ var n=document.getElementById('shSelN'); if(n) n.textContent=gpT('{n} chosen',{n:(S.shSel||[]).length}); };
  document.querySelectorAll('[data-shpick]').forEach(function(c){ c.onchange=function(){ var id=c.getAttribute('data-shpick'); S.shSel=S.shSel||[]; var i=S.shSel.indexOf(id); if(c.checked && i===-1) S.shSel.push(id); if(!c.checked && i>-1) S.shSel.splice(i,1); count(); }; });
  var q=document.getElementById('shQ'); if(q) q.oninput=function(){ S.shQ=q.value; var v=q.value.trim().toLowerCase(); document.querySelectorAll('[data-shrow]').forEach(function(r){ r.style.display=!v || r.getAttribute('data-shrow').indexOf(v)>-1 ? '' : 'none'; }); };
  var all=document.getElementById('shAll'); if(all) all.onclick=function(){ S.shSel=S.shSel||[]; document.querySelectorAll('[data-shrow]').forEach(function(r){ if(r.style.display==='none') return; var c=r.querySelector('[data-shpick]'); c.checked=true; var id=c.getAttribute('data-shpick'); if(S.shSel.indexOf(id)===-1) S.shSel.push(id); }); count(); };
  var cl=document.getElementById('shClear'); if(cl) cl.onclick=function(){ S.shSel=[]; document.querySelectorAll('[data-shpick]').forEach(function(c){ c.checked=false; }); count(); };
  var sv=document.getElementById('shSave'); if(sv) sv.onclick=function(){
    if(sv.disabled) return; sv.disabled=true; gpTap();
    run('staffHunt',[S.auth.user, S.auth.pin, S.sh.campus, 'players', [S.shSel||[]]], function(d){
      if(d && d.ok){ shTake_(d); hgTake_(d.game, true); S.shPickOpen=false; showMsg(gpT('{n} playing',{n:(d.players||[]).length})); render(); }
      else { sv.disabled=false; showMsg(d && d.err==='live' ? t('The race is on — end it first.') : t('Could not save — try again.')); } },
      function(){ sv.disabled=false; showMsg(t('Could not save — try again.')); });
  };
}
