/* My YWAM GP — teams.html: "Getting set up" and the hands-on tour (Dec 2026, Andrew).
   Plain script, loaded in order by teams.html; the parts share one global scope.

   "After setting up the account and either you get accepted by admin or you enter the code, it will show like a setting up
   like signing staff contract, and other legal docs, and give a small tutorial on where things are and how things work …
   a small button like skip tutorial … whatever page you're at, it will give you a small short run through … not like
   watching a video but interactive."

   Getting set up (onboardHtml_, #onboard): once a new account is let in (an admin's yes, the access code, an invite link or
   an admin who added them) and its setup questions are answered, the app opens on this page until they take the tour or
   skip it (the server's onboardTodo → onboardDone). A photo and the papers to sign are a tap away; going there leaves this
   page for the visit, and it comes back on the next open until the tour is taken or skipped.

   The tour: a spotlight on one thing at a time, with a bubble saying what it is — Next / Back / Skip the tour. Some steps
   are "tap it" steps: only the lit thing can be tapped, and tapping it really opens it, where that page's own short tour
   takes over. Each main page (My Home, My Ministry, Team, Health, Profile) has its own, shown the first time it is opened
   while the tour is on (gp-tour-on, gp-tour-seen on this phone); Profile & settings → Show me around again starts it over.
   A step whose thing isn't on the page is left out, so a tour never points at nothing. */

/* ---------- Getting set up ---------- */
function onboardWanted_(){
  if(!S.me || !S.me.onboardTodo || S.me.setupTodo || S.awaiting || S.guest || S.board || S.student || S.stuPreview || S.demo || S.worshipOnly) return false;
  if(typeof gpTasksApp_==='function' && gpTasksApp_()) return false;
  return !S.obAway;
}
function onboardHtml_(){
  var m=S.me||{}, first=String(m.name||'').split(' ')[0], R=S.required;
  var papers=R ? (R.items||[]).filter(function(x){ return x.kind!=='contract'; }) : [];
  var signed=papers.filter(function(x){ return x.done; }).length;
  var contract=R ? (R.items||[]).filter(function(x){ return x.kind==='contract'; })[0] : null;
  var row=function(id, icon, title, sub, done){
    return '<button class="obRow'+(done?' done':'')+'" data-obgo="'+id+'"><span class="obIc">'+(done?'✅':icon)+'</span>'+
      '<span class="obTxt"><b>'+esc(title)+'</b><span>'+esc(sub)+'</span></span><span class="obGo">›</span></button>';
  };
  return '<div class="suWrap" id="onboard"><div class="suCard suIn"><div class="suHello">🎉</div>'+
    '<h2>'+esc(gpT('You’re in, {name}!',{name:first}))+'</h2>'+
    '<p class="sub">'+esc(t('Welcome to the YWAM GP app. A few things to get you started:'))+'</p>'+
    (S.obClt ? '<div class="banner">🧭 '+esc(t('Your Campus Leadership role is waiting for an admin to approve it.'))+'</div>' : '')+
    '<div class="obList" id="obList">'+
      row('profile','📷', t('Add a photo'), m.photo ? t('Done — the team can see your face.') : t('So the team knows your face.'), !!m.photo)+
      row('mycontract','📝', t('Sign your papers'), papers.length ? gpT('{n} of {m} signed — the Child Protection Agreement and the rest',{n:signed, m:papers.length}) : t('The Child Protection Agreement and the rest, in My contract.'), papers.length>0 && signed===papers.length)+
      '<div class="obRow info"><span class="obIc">'+(contract && contract.done ? '✅' : '🤝')+'</span><span class="obTxt"><b>'+esc(t('Your staff contract'))+'</b><span>'+
        esc(contract && contract.done ? t('Signed with HR.') : t('HR fills it out with you, in person — tell them you’re new.'))+'</span></span></div>'+
    '</div>'+
    '<div class="obTourCard"><b>🧭 '+esc(t('Take the tour'))+'</b><span>'+esc(t('Two minutes. Tap along — it shows you where everything is and how it works.'))+'</span></div>'+
    '<button class="btn" id="obTour">'+esc(t('Show me around'))+'</button>'+
    '<button class="linkbtn" id="obSkip">'+esc(t('Skip the tour'))+'</button></div></div>';
}
function obDone_(){
  if(S.me) delete S.me.onboardTodo;
  if(S.auth && S.auth.user) run('onboardDone',[S.auth.user, S.auth.pin], function(){}, function(){});
}
function bindOnboard_(){
  var root=document.getElementById('onboard'); if(!root) return;
  root.querySelectorAll('[data-obgo]').forEach(function(b){ b.onclick=function(){ gpTap(); S.obAway=true; S.view=b.getAttribute('data-obgo'); render(); window.scrollTo(0,0); }; });
  var go=document.getElementById('obTour'); if(go) go.onclick=function(){ gpTap(); obDone_(); S.view='week'; tourBegin_(); render(); window.scrollTo(0,0); };
  var sk=document.getElementById('obSkip'); if(sk) sk.onclick=function(){ gpTap(); obDone_(); S.view='week'; render(); window.scrollTo(0,0);
    showMsg(t('You can take the tour any time — Profile & settings → Show me around.')); };
}

/* ---------- The tour ---------- */
var TOUR_PAGES=['week','ministry','team','health','profile'];
/* each step: sel (a selector, or a list tried in order; none = a card in the middle), title, body, tap (only the lit thing
   can be tapped, and tapping it goes on) */
function tourSteps_(page){
  var nav=function(tab){ return 'nav.bottom [data-tab="'+tab+'"]'; };
  if(page==='week') return [
    { title:t('Welcome to My Home'), body:t('This is your home page. Here is a quick look around — tap Next, or Skip the tour any time.') },
    { sel:['.hero.myHero','#dashBlocks'], title:t('Your week at a glance'), body:t('Your goals, habits, health check-in and tasks, all on this card. Hold anything on it to move things around.') },
    { sel:'#qaBar', title:t('Quick apps'), body:t('Your tools, one tap away. The ✎ in the corner adds more from the menu.') },
    { sel:'#sec-goals', title:t('Three goals a week'), body:t('Write up to three goals for your week, and slide each one along as you go.') },
    { sel:'#bellBtn', title:t('The bell'), body:t('Anything waiting for you — a 1-on-1, numbers due, a request — shows up here.') },
    { sel:'#findBtn', title:t('Search'), body:t('Find any page, person, ministry or book.') },
    { sel:'#menuBtn', title:t('The menu'), body:t('Everything else lives here: the Library, Prayer, Leave, the Calendar and GP Tasks, and more.') },
    { sel:nav('ministry'), tap:true, title:t('Try it: tap My Ministry'), body:t('Your ministry’s page. Tap it to open it.') }
  ];
  if(page==='ministry') return [
    { sel:'#mmBanner', title:t('Your ministry'), body:t('Tap its name to see who leads it. Switch ▾ opens another of your ministries.') },
    { sel:['.mmTabs','.lwSeg'], title:t('Its tabs'), body:t('Today is for each day’s numbers — tap a tile to count one. Our tools has what your ministry uses, and the Scorecard shows how the week is going.') },
    { sel:nav('team'), tap:true, title:t('Next: tap Team'), body:t('Everyone on your campus.') }
  ];
  if(page==='team') return [
    { sel:'.teamModeSeg', title:t('Your team'), body:t('The Directory lists everyone — tap someone to see their page. Structure shows who leads what, and This week has the week’s points.') },
    { sel:nav('health'), tap:true, title:t('Next: tap Health'), body:t('Your weekly check-in.') }
  ];
  if(page==='health') return [
    { title:t('Your weekly check-in'), body:t('Eleven short questions once a week — at Tuesday’s staff meeting. Your answers are private: only your mentor sees them with your name, and everyone else only the base’s average.') },
    { sel:nav('profile'), tap:true, title:t('Last one: tap Profile'), body:t('Your photo, your papers and your settings.') }
  ];
  if(page==='profile') return [
    { sel:'#profMyContract', title:t('My contract'), body:t('Your contract and the papers every staff member signs.') },
    { sel:'#tourAgain', title:t('That’s the tour!'), body:t('You can take it again from here any time. Welcome to YWAM GP!'), last:true }
  ];
  return [];
}
var TOUR={ page:'', steps:[], i:0, cleanup:null };
function tourOn_(){ return lsGet('gp-tour-on')==='1'; }
function tourSeen_(){ try { return JSON.parse(lsGet('gp-tour-seen')||'{}')||{}; } catch(e){ return {}; } }
function tourMark_(page){ var s=tourSeen_(); s[page]=1; lsSet('gp-tour-seen', JSON.stringify(s));
  if(TOUR_PAGES.every(function(p){ return s[p]; })) lsDel('gp-tour-on'); }
function tourBegin_(){ lsSet('gp-tour-on','1'); lsDel('gp-tour-seen'); }
function tourStop_(all){
  if(TOUR.cleanup) TOUR.cleanup(); TOUR.cleanup=null;
  var r=document.getElementById('tourRoot'); if(r) r.remove();
  TOUR.page=''; TOUR.steps=[];
  if(all){ lsDel('gp-tour-on'); }
}
function tourPageNow_(){
  if(!S.me || S.guest || S.board || S.student || S.demo || S.awaiting || S.worshipOnly) return '';
  if((typeof setupWanted_==='function' && setupWanted_()) || onboardWanted_()) return '';
  if(S.view==='team' && S.person) return '';
  return TOUR_PAGES.indexOf(S.view)>-1 ? S.view : '';
}
function tourEl_(sel){
  if(!sel) return null;
  var list=Array.isArray(sel) ? sel : [sel];
  for(var i=0;i<list.length;i++){ var el=document.querySelector(list[i]); if(el && el.getClientRects().length) return el; }
  return null;
}
/* after every render: carry on with a tour that is up, or start this page's if the tour is on and it hasn't been seen */
function tourAfterRender_(){
  var page=tourPageNow_();
  if(TOUR.page){
    if(page!==TOUR.page){ tourStop_(false); }
    else { setTimeout(tourDraw_, 30); return; }
  }
  if(!page || !tourOn_() || tourSeen_()[page]) return;
  clearTimeout(TOUR.timer);
  TOUR.timer=setTimeout(function(){
    if(tourPageNow_()!==page || TOUR.page) return;
    var steps=tourSteps_(page).filter(function(st){ return !st.sel || tourEl_(st.sel); });
    if(!steps.length){ tourMark_(page); return; }
    TOUR.page=page; TOUR.steps=steps; TOUR.i=0;
    tourDraw_();
  }, 650);
}
function tourGo_(d){
  var n=TOUR.i+d;
  if(n<0) return;
  if(n>=TOUR.steps.length){ var pg=TOUR.page; tourMark_(pg); tourStop_(false);
    if(pg==='profile'){ try { if(typeof gpConfetti==='function') gpConfetti(); } catch(e){} lsDel('gp-tour-on'); }
    return; }
  TOUR.i=n; tourDraw_();
}
function tourDraw_(){
  if(!TOUR.page) return;
  var st=TOUR.steps[TOUR.i]; if(!st){ tourStop_(false); return; }
  var el=tourEl_(st.sel);
  if(st.sel && !el){ tourGo_(1); return; }   // gone from the page since: on to the next
  if(TOUR.cleanup){ TOUR.cleanup(); TOUR.cleanup=null; }
  var root=document.getElementById('tourRoot');
  if(!root){ root=document.createElement('div'); root.id='tourRoot'; document.body.appendChild(root); }
  if(el){
    var r0=el.getBoundingClientRect();
    if(r0.top<70 || r0.bottom>innerHeight-90){ try { el.scrollIntoView({ block:'center' }); } catch(e){ el.scrollIntoView(); } }
  }
  var n=TOUR.steps.length, last=TOUR.i===n-1;
  var place=function(){
    var pad=6, w=innerWidth, hgt=innerHeight, r=el ? el.getBoundingClientRect() : null;
    var hole=r ? { x:Math.max(0,r.left-pad), y:Math.max(0,r.top-pad), w:Math.min(w,r.width+pad*2), h:r.height+pad*2 } : null;
    var cover=function(x,y,cw,ch){ return '<div class="tourCover" style="left:'+x+'px;top:'+y+'px;width:'+Math.max(0,cw)+'px;height:'+Math.max(0,ch)+'px"></div>'; };
    var h='';
    if(hole){
      h+=cover(0,0,w,hole.y)+cover(0,hole.y+hole.h,w,hgt-hole.y-hole.h)+cover(0,hole.y,hole.x,hole.h)+cover(hole.x+hole.w,hole.y,w-hole.x-hole.w,hole.h);
      if(!st.tap) h+='<div class="tourCover clear" style="left:'+hole.x+'px;top:'+hole.y+'px;width:'+hole.w+'px;height:'+hole.h+'px"></div>';
      h+='<div class="tourRing'+(st.tap?' tap':'')+'" style="left:'+hole.x+'px;top:'+hole.y+'px;width:'+hole.w+'px;height:'+hole.h+'px"></div>';
    } else h+=cover(0,0,w,hgt);
    var below=hole && (hole.y+hole.h/2 < hgt/2);
    var pos=!hole ? 'top:50%;transform:translateY(-50%)' : below ? 'top:'+Math.min(hgt-190, hole.y+hole.h+12)+'px' : 'bottom:'+Math.min(hgt-190, hgt-hole.y+12)+'px';
    h+='<div class="tourBubble" id="tourBubble" role="dialog" aria-live="polite" aria-label="'+esc(st.title)+'" style="'+pos+'">'+
      '<div class="tourStep">'+esc(gpT('{n} of {m}',{n:TOUR.i+1, m:n}))+'</div>'+
      '<b class="tourTitle" id="tourTitle">'+esc(st.title)+'</b><p id="tourBody">'+esc(st.body)+'</p>'+
      '<div class="tourBtns"><button class="linkbtn" id="tourSkip">'+esc(t('Skip the tour'))+'</button><span style="flex:1"></span>'+
      (TOUR.i>0 && !st.tap ? '<button class="btn ghost small" id="tourBack">'+esc(t('Back'))+'</button>' : '')+
      (st.tap ? '<span class="tourTapHint" id="tourTapHint">👆 '+esc(t('Tap it'))+'</span>' : '<button class="btn small" id="tourNext">'+esc(last ? (st.last ? t('Done') : t('Got it')) : t('Next'))+'</button>')+
      '</div></div>';
    root.innerHTML=h;
    var nx=document.getElementById('tourNext'); if(nx) nx.onclick=function(){ gpTap(); tourGo_(1); };
    var bk=document.getElementById('tourBack'); if(bk) bk.onclick=function(){ gpTap(); tourGo_(-1); };
    var sk=document.getElementById('tourSkip'); if(sk) sk.onclick=function(){ gpTap(); tourStop_(true); showMsg(t('You can take the tour any time — Profile & settings → Show me around.')); };
    if(nx) try { nx.focus({ preventScroll:true }); } catch(e){}
  };
  place();
  var onMove=function(){ if(TOUR.page) place(); };
  var onKey=function(e){ if(e.key==='Escape'){ tourStop_(true); } };
  /* a "tap it" step: the tap goes through to the app (which opens the page); the tour notes this page as seen */
  var onTap=function(e){ if(st.tap && el && el.contains(e.target)){ var pg=TOUR.page; tourMark_(pg); tourStop_(false); } };
  addEventListener('resize', onMove); addEventListener('scroll', onMove, true); document.addEventListener('keydown', onKey);
  document.addEventListener('click', onTap, true);
  TOUR.cleanup=function(){ removeEventListener('resize', onMove); removeEventListener('scroll', onMove, true); document.removeEventListener('keydown', onKey); document.removeEventListener('click', onTap, true); };
}
/* Profile & settings: start it again */
function tourAgainHtml_(){
  return '<button class="card profMyc" id="tourAgain"><span class="profMycIc">🧭</span><span class="profMycTxt"><b>'+esc(t('Show me around'))+'</b>'+
    '<span class="pmeta">'+esc(t('A quick hands-on tour of the app'))+'</span></span><span class="profMycGo">›</span></button>';
}
function bindTourAgain_(){
  var b=document.getElementById('tourAgain'); if(!b) return;
  b.onclick=function(){ gpTap(); if(TOUR.page) return; tourBegin_(); S.view='week'; render(); window.scrollTo(0,0); };
}
