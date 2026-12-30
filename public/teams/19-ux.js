/* ==================== Search · the app's own "are you sure?" (Nov 2026, Uriah) ====================
   Things that came out of the look-through, chosen as the ones that help everyone every day.
   (The "Today" card on My Home that was section 1 was taken out again, Nov 2026, Andrew.)
   2. SEARCH, 🔍 in the header: one box that finds a page, a person, a ministry or a book (gpFind*).
   3. The browser's own confirm() and prompt() are replaced by the app's sheets (gpAsk_ / gpAskText_), which are in
      the app's language and look; a deleted GP task can be put back for a few seconds (gpUndo_).            */

/* ---------- 2. Search ---------- */
/* Other words people type for a page. English; a page's own label (in the app's language) always matches too. */
var FIND_WORDS={ teamshere:'teams on campus guests visitors speakers schools students outreach who is staying coming arriving faces photos names', mediastory:'media video film camera photo reel facebook instagram post story testimony cover event', appfix:'glitch bug broken error not working problem fix request admin claude screenshot', asktech:'fix broken repair maintenance technical leak light fan aircon plumbing electric request help', qreport:'report quarter quarterly donors government ministry story pdf print', worship:'music songs band rota roster worship team gp music', intercession:'prayer need wednesday fast fasting', fast:'fasting prayer 21 days intercession', base:'dashboard figures numbers salvations staff', caltasks:'calendar tasks to-do todo events', ywamgp:'organisation organization board leadership structure',
  projects:'project task to-do todo kanban', bible:'scripture reading plan chronological verse esv devotion', prayer:'pray requests', p360:'feedback review peers', tests:'personality strengths apest gifts couple marriage quiz', leave:'time off holiday vacation pto away',
  library:'books read reading summaries', sched:'cooking chores kitchen duty rota', hosp:'rooms beds bookings guests', students:'dts school', portal:'applications applicants teams',
  hr:'contracts candidates human resources', admin:'accounts approvals settings', kmreview:'translation', khmer:'language vocabulary english flashcards',
  'tab:week':'home goals habits', 'tab:ministry':'scorecard rocks numbers kpis okrs metrics priorities goals', 'tab:team':'directory people staff structure', 'tab:health':'check-in checkin weekly', 'tab:profile':'settings photo pin password reminders appearance dark',
  mycontract:'contract papers sign legal', mentor:'mentorship mentor mentee one-on-one 1-on-1', goals:'annual goals smart tasks', finance:'money support raising partners donors fundraising budget fees staff fees pay aba base owe debt who gave', whoshere:'on campus who is here' };
function gpFindPages_(){
  var out=[], seen={};
  var push=function(id, label, icon, go){ if(seen[id]) return; seen[id]=1; out.push({ kind:'page', id:id, label:label, icon:icon||'', words:FIND_WORDS[id]||'', go:go }); };
  document.querySelectorAll('nav.bottom [data-tab]').forEach(function(b){
    var id=b.getAttribute('data-tab'), sv=b.querySelector('svg');
    push('tab:'+id, (b.innerText||'').trim(), sv ? sv.outerHTML : '', function(){ var x=document.querySelector('nav.bottom [data-tab="'+id+'"]'); if(x) x.click(); });
  });
  /* the menu's own items, for this person's role: read off the menu itself, so the two can never disagree */
  var was=S.menuOpen; S.menuOpen=true; renderMenu();
  document.querySelectorAll('#menuRoot [data-menu-item]').forEach(function(b){
    var id=b.getAttribute('data-menu-item'), ic=b.querySelector('.drawerIcon'), lb=b.querySelector('.drawerLabel');
    push(id, (lb ? Array.prototype.map.call(lb.childNodes, function(n){ return n.nodeType===3 ? n.textContent : ''; }).join('') : '').trim().replace(/ · \d+$/,''),   /* the label alone — never an admin's who-can-see line (.drawerWho) */
      ic ? ic.innerHTML : '', function(){ S.menuOpen=true; renderMenu(); var x=document.querySelector('#menuRoot [data-menu-item="'+id+'"]'); if(x) x.click(); else { S.menuOpen=false; renderMenu(); } });
  });
  S.menuOpen=!!was; renderMenu();
  if(!S.guest && !S.student && !S.board){
    var v=function(id, label, ic, view, fn){ push(id, label, '<span class="findEmoji">'+ic+'</span>', fn || function(){ S.view=view; S.person=null; S.mentee=null; render(); window.scrollTo(0,0); }); };
    v('mycontract', t('My contract'), '📄', '', function(){ openMyContract_(); });
    v('mentor', t('Mentorship'), '🤝', 'mentor');
    if(typeof featureOn_==='function' && featureOn_('projects')) v('projects', t('Projects'), '🗂️', '', function(){ if(typeof gdOn_==='function' && gdOn_()) gdGo_('projects'); else { S.view='projects'; pjT_().part='projects'; render(); window.scrollTo(0,0); } });
    v('goals', t('Annual Goals'), '🎯', 'goals');
    v('intercession', t('Wednesday intercession'), '🙏', '', function(){ icpOpen_('wed'); });
    v('whoshere', t('Who’s here'), '🏠', '', function(){ S.whosFrom='week'; S.view='whoshere'; render(); window.scrollTo(0,0); whosHereLoad_(true); });
  }
  return out;
}
function gpFindNorm_(s){ var x=String(s||'').toLowerCase(); try { x=x.normalize('NFD').replace(/[̀-ͯ]/g,''); } catch(e){} return x; }
function gpFindResults_(q){
  var F=S.find, n=gpFindNorm_(q).trim(), res={ pages:[], people:[], mins:[], books:[] };
  var hit=function(hay){ hay=gpFindNorm_(hay); return n.split(/\s+/).every(function(w){ return hay.indexOf(w)>-1; }); };
  if(!n){ res.pages=F.pages.slice(0, 8); return res; }
  res.pages=F.pages.filter(function(p){ return hit(p.label+' '+p.words); }).slice(0, 6);
  if(!S.guest && !S.student && !S.board){
    res.people=(S.roster||[]).filter(function(p){ return hit([p.name, p.role, p.ministry, t(p.ministry||''), p.dept, t(p.dept||'')].join(' ')); })
      .sort(function(a,b){ var an=gpFindNorm_(a.name).indexOf(n)===0 ? 0 : 1, bn=gpFindNorm_(b.name).indexOf(n)===0 ? 0 : 1; return an-bn || String(a.name).localeCompare(String(b.name)); }).slice(0, 8);
    try { res.mins=mmOptions_().filter(function(o){ return o.dept!==BL_DEPT && hit(o.min+' '+t(o.min)+' '+o.dept+' '+t(o.dept)); }).slice(0, 6); } catch(e){}
  }
  if(typeof GP_LIBRARY!=='undefined'){ try { res.books=libMatches_(q).slice(0, 6); } catch(e){} }
  return res;
}
function gpFindOpen_(){
  S.menuOpen=false; S.bellOpen=false;
  S.find={ q:'', pages:gpFindPages_(), flat:[] };
  if(typeof GP_LIBRARY==='undefined' && typeof libLoad_==='function'){ try { libLoad_(); } catch(e){} }   // books join the results once the Library has loaded
  gpFindDraw_(true);
}
function gpFindClose_(){ S.find=null; var r=document.getElementById('findRoot'); if(r) r.remove(); document.body.classList.remove('findOn'); }
function gpFindDraw_(first){
  var F=S.find; if(!F) return;
  var root=document.getElementById('findRoot');
  if(!root){ root=document.createElement('div'); root.id='findRoot'; document.body.appendChild(root); document.body.classList.add('findOn'); }
  if(first){
    root.innerHTML='<div class="findBar"><span class="findMag" aria-hidden="true">'+FIND_SVG+'</span>'+
      '<input type="search" id="findBox" autocomplete="off" autocapitalize="none" enterkeyhint="go" aria-label="'+esc(t('Search'))+'" placeholder="'+esc(t('Search a page, a person, a book…'))+'">'+
      '<button class="linkbtn" id="findClose" style="width:auto;margin:0;padding:8px 4px">'+esc(t('Close'))+'</button></div><div id="findOut" class="findOut"></div>';
    var box=document.getElementById('findBox');
    box.oninput=function(){ F.q=box.value; gpFindDraw_(); };
    box.onkeydown=function(e){ if(e.key==='Escape'){ gpFindClose_(); } else if(e.key==='Enter'){ e.preventDefault(); if(F.flat[0]) gpFindGo_(0); } };
    document.getElementById('findClose').onclick=gpFindClose_;
    setTimeout(function(){ try { box.focus(); } catch(e){} }, 30);
  }
  var R=gpFindResults_(F.q), flat=[], h='';
  var sec=function(title, rows){ if(rows.length) h+='<div class="findSec">'+esc(title)+'</div>'+rows.join(''); };
  var row=function(icon, main, sub, item){ flat.push(item); return '<button class="findRow" data-find="'+(flat.length-1)+'"><span class="findIc">'+icon+'</span><span class="findTxt"><b>'+esc(main)+'</b>'+(sub ? '<span>'+esc(sub)+'</span>' : '')+'</span><span class="findGo">›</span></button>'; };
  sec(F.q.trim() ? t('Pages') : t('Go to'), R.pages.map(function(p){ return row(p.icon, p.label, '', { go:p.go }); }));
  sec(t('People'), R.people.map(function(p){ return row(avatarHtml(p,'sm'), p.name, gpHomeIs_(p) ? gpHomeLine_(p) : [p.ministry ? t(p.ministry) : '', p.dept ? t(p.dept) : ''].filter(Boolean).join(' · '), { person:p.id }); }));
  sec(t('Ministries'), R.mins.map(function(o){ return row('<span class="findEmoji">'+((typeof MIN_EMOJI!=='undefined' && MIN_EMOJI[o.min]) || '📊')+'</span>', t(o.min), t(o.dept), { min:o }); }));
  sec(t('Books'), R.books.map(function(b){ return row('<span class="findEmoji">📚</span>', libTitle_(b), libAuthor_(b), { book:b.id }); }));
  if(!flat.length) h='<p class="findNone">'+esc(gpT('Nothing found for “{q}”.',{q:F.q.trim()}))+'</p>';
  F.flat=flat;
  var out=document.getElementById('findOut'); out.innerHTML=h;
  out.querySelectorAll('[data-find]').forEach(function(b){ b.onclick=function(){ gpFindGo_(Number(b.getAttribute('data-find'))); }; });
}
function gpFindGo_(i){
  var F=S.find, x=F && F.flat[i]; if(!x) return;
  gpTap(); gpFindClose_();
  if(x.go){ x.go(); return; }
  if(x.person){
    run('staffProfile',[S.auth.user,S.auth.pin,x.person],function(d){ if(d && d.ok){ S.view='team'; S.mentee=null; S.person=d; render(); window.scrollTo(0,0); } else showMsg(t('Not available')); });
    return;
  }
  if(x.min){ S.view='ministry'; S.person=null; S.mmBrowseDept=x.min.dept; S.mmBrowseMinistry=x.min.min; S.mmPickOpen=false; S.mmPickQ=''; S.mmTab='ministry'; S.mmTabTouched=false; render(); window.scrollTo(0,0); return; }
  if(x.book){ libOpen_(); S.libBook=x.book; render(); }
}
var FIND_SVG='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>';
function gpFindBtnHtml_(){ return '<button class="hbtn icon" id="findBtn" aria-label="'+esc(t('Search'))+'">'+FIND_SVG+'</button>'; }
function bindFind_(){ var b=document.getElementById('findBtn'); if(b) b.onclick=function(){ gpTap(); gpFindOpen_(); }; }

/* ---------- 3. The app's own "are you sure?" ----------
   confirm() and prompt() stop the page and answer at once, and ~60 handlers are written around that:
       if(!confirm(msg)) return;   …the rest…
   A sheet can't stop the page. So gpAsk_ answers "no" the first time and opens the sheet; on Yes it sends the same
   click (or change, or key) to the same element again, and this time answers "yes" — the handler runs a second time
   from the top and carries on. A handler with two questions keeps the answers already given (`passed`).
   Outside a tap (a server's answer coming back) there is nothing to send again, so the browser's own box is used.
   Under a test browser the browser's box is used too unless localStorage['gp-ask-test'] is set: every older test
   answers those boxes already (the same rule as the service worker and Learn Khmer's recordings).            */
var _gpAsk={ passed:null, sheet:null };
function gpAskNative_(){ try { return !!navigator.webdriver && !localStorage.getItem('gp-ask-test'); } catch(e){ return false; } }
function gpAskEvent_(){ var ev=window.event; return (ev && ev.target && /^(click|change|keydown|keyup|submit|input)$/.test(ev.type)) ? ev : null; }
function gpAskReplay_(sheet){
  var ev=sheet.ev, el=sheet.el, ne;
  try { ne = /^key/.test(ev.type) ? new KeyboardEvent(ev.type, { key:ev.key, bubbles:true, cancelable:true }) : ev.type==='click' ? new MouseEvent('click', { bubbles:true, cancelable:true }) : new Event(ev.type, { bubbles:true, cancelable:true }); }
  catch(e){ return; }
  _gpAsk.passed=sheet.passed;
  /* the page may have drawn itself again while the question was up, and the button asked from is off the page: a handler that listens on the
     document would never hear it (29 Dec 2026: deleting a task did nothing). So what it was in is put back, out of sight, for the moment */
  var top=el, host=null; if(!el.isConnected){ while(top.parentNode && top.parentNode.nodeType===1) top=top.parentNode; host=document.createElement('div'); host.hidden=true; host.appendChild(top); document.body.appendChild(host); }
  try { el.dispatchEvent(ne); } finally { _gpAsk.passed=null; if(host) host.remove(); }
}
function gpAskClose_(){ _gpAsk.sheet=null; var r=document.getElementById('askRoot'); if(r) r.remove(); }
function gpAskOpen_(kind, msg, def, ev){
  var passed=(_gpAsk.passed||[]).slice();
  var sheet=_gpAsk.sheet={ kind:kind, msg:msg, ev:ev, el:ev.target, passed:passed };
  var old=document.getElementById('askRoot'); if(old) old.remove();
  var root=document.createElement('div'); root.id='askRoot';
  root.innerHTML='<div class="scrim askScrim" id="askScrim"></div><div class="askSheet" role="alertdialog" aria-modal="true" aria-labelledby="askMsg">'+
    '<p class="askMsg" id="askMsg">'+esc(msg)+'</p>'+
    (kind==='text' ? '<input type="text" id="askBox" value="'+esc(def==null?'':def)+'" aria-labelledby="askMsg">' : '')+
    '<div class="askBtns"><button class="btn ghost" id="askNo">'+esc(t('Cancel'))+'</button><button class="btn" id="askYes">'+esc(kind==='text' ? t('OK') : t('Yes'))+'</button></div></div>';
  document.body.appendChild(root);
  var yes=function(){
    var val = kind==='text' ? document.getElementById('askBox').value : true;
    gpAskClose_(); sheet.passed=passed.concat([{ msg:msg, val:val }]); gpAskReplay_(sheet);
  };
  document.getElementById('askYes').onclick=yes;
  document.getElementById('askNo').onclick=gpAskClose_;
  document.getElementById('askScrim').onclick=gpAskClose_;
  root.onkeydown=function(e){ if(e.key==='Escape'){ e.stopPropagation(); gpAskClose_(); } else if(e.key==='Enter' && kind==='text'){ e.preventDefault(); e.stopPropagation(); yes(); } };
  setTimeout(function(){ try { var f=document.getElementById(kind==='text' ? 'askBox' : 'askYes'); f.focus(); if(kind==='text' && f.select) f.select(); } catch(e){} }, 30);
}
function gpAskPassed_(msg){
  var p=_gpAsk.passed; if(!p) return null;
  for(var i=0;i<p.length;i++) if(p[i].msg===msg) return p[i];
  return null;
}
function gpAsk_(msg){
  msg=String(msg==null?'':msg);
  var got=gpAskPassed_(msg); if(got) return true;
  var ev=gpAskEvent_();
  if(!ev || gpAskNative_()) return window.confirm(msg);
  gpAskOpen_('yes', msg, null, ev);
  return false;
}
function gpAskText_(msg, def){
  msg=String(msg==null?'':msg);
  var got=gpAskPassed_(msg); if(got) return String(got.val);
  var ev=gpAskEvent_();
  if(!ev || gpAskNative_()) return window.prompt(msg, def==null?'':def);
  gpAskOpen_('text', msg, def, ev);
  return null;
}

/* Deleted — with a few seconds to change your mind. `commit` really does it; `undo` puts the screen back. The
   delete goes through at once if the app is left, or another one starts. Under a test browser there is no wait. */
var _gpUndo=null;
function gpUndoFlush_(){ var u=_gpUndo; if(!u) return; _gpUndo=null; clearTimeout(u.timer); var r=document.getElementById('undoRoot'); if(r) r.remove(); try { u.commit(); } catch(e){} }
function gpUndo_(text, commit, undo){
  gpUndoFlush_();
  if(gpAskNative_()){ commit(); return; }
  var root=document.createElement('div'); root.id='undoRoot'; root.setAttribute('role','status');
  root.innerHTML='<span>'+esc(text)+'</span><button id="undoBtn">'+esc(t('Undo'))+'</button>';
  document.body.appendChild(root);
  _gpUndo={ commit:commit, timer:setTimeout(gpUndoFlush_, 5000) };
  document.getElementById('undoBtn').onclick=function(){ var u=_gpUndo; _gpUndo=null; if(u) clearTimeout(u.timer); root.remove(); try { undo(); } catch(e){} };
}
document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='hidden') gpUndoFlush_(); });
window.addEventListener('pagehide', gpUndoFlush_);

function bindUx_(){ bindFind_(); bindQuickApps_(); if(typeof gameIntroMaybe_==='function') gameIntroMaybe_(); gpBannerTick_(); if(typeof gpPopTick_==='function') gpPopTick_(); if(typeof holSchedule_==='function') holSchedule_(); if(typeof santaSchedule_==='function') santaSchedule_(); }

/* ---------- The slide-down reminder (Nov 2026, Andrew: "instead of a box pop-up on My Home … a small notification
   slides down from the top, like on a smartphone … swipe it up and it's just in your notification bell … tap it and you
   can finish that one thing") ----------
   What it shows is the bell's own list (visibleNotifItems_: the check-in on Tuesday, goals not set, numbers due, a 1-on-1
   asked for…): one at a time, the newest first, each once (gp-banner-seen = {key: date}, 60 days kept), the
   first a few seconds after the app is up, then at most one every GP_BANNER_GAP_MS. It stays GP_BANNER_SHOW_MS and slides
   away by itself; ✕ or a swipe up sends it away now. Nothing is cleared — it is still in the bell. A tap does the thing:
   with one action (Answer it, Enter them, Open) that action, exactly as the bell's button does it; with two (Approve /
   Deny, Accept / Pick another time) or none, the bell opens so the person chooses there. Not for guests, students, the
   board, a preview or the GP Tasks app, and not under a test browser unless localStorage 'gp-banner-test' is set. */
/* Turned off for everyone (Dec 2026, Andrew: "Can you stop the notifications. It's becoming too much"): nothing slides
   down; every item is still in the bell. The code is kept — set this to true to bring it back. Tests that set
   'gp-banner-test' still run it. */
var GP_BANNER_ON=false;
var GP_BANNER_FIRST_MS=4000, GP_BANNER_GAP_MS=60000, GP_BANNER_SHOW_MS=9000;
var _gpBan={ timer:0, hide:0, last:0, cur:null };
function gpBannerOn_(){
  if(!S.me || S.guest || S.student || S.board || S.stuPreview || !S.auth || !S.auth.user) return false;
  if(S.bootStale || S.offlineSince || S.view==='login') return false;
  if(S.awaiting || S.worshipOnly || (typeof setupWanted_==='function' && setupWanted_())) return false;   // the setup steps, the waiting page, a Worship-only account
  if(typeof gpTasksApp_==='function' && gpTasksApp_()) return false;
  if(navigator.webdriver && !lsGet('gp-banner-test')) return false;
  if(!GP_BANNER_ON && !lsGet('gp-banner-test')) return false;
  return true;
}
/* each item slides down ONCE (Dec 2026 — it was once a day, so an old leave approval came down again every day): its
   key is the bell's own (date + English words), so what is dated today (numbers overdue, HR) still comes again tomorrow */
function gpBannerKey_(it){ return it.key || (String(it.when||'').slice(0,10)+'|'+String(it.text||'').slice(0,120)); }
function gpBannerSeen_(){
  var cut=new Date(Date.now()-60*864e5).toISOString().slice(0,10), m={};
  try { m=JSON.parse(lsGet('gp-banner-seen')||'{}')||{}; } catch(e){ m={}; }
  if(!m || typeof m!=='object' || Array.isArray(m)) m={};
  Object.keys(m).forEach(function(k){ if(!(String(m[k])>=cut)) delete m[k]; });
  return m;
}
function gpBannerMark_(it){ var m=gpBannerSeen_(); m[gpBannerKey_(it)]=todayStr(); lsSet('gp-banner-seen', JSON.stringify(m)); }
function gpBannerNext_(){
  var seen=gpBannerSeen_();
  return visibleNotifItems_().filter(function(it){ return !it.bellOnly && !seen[gpBannerKey_(it)]; })[0] || null;
}
function gpBannerTick_(){
  if(_gpBan.cur || _gpBan.timer || !gpBannerOn_()) return;
  var wait=Math.max(typeof S.bannerFirstMs==='number' ? S.bannerFirstMs : GP_BANNER_FIRST_MS, _gpBan.last ? _gpBan.last+(typeof S.bannerGapMs==='number' ? S.bannerGapMs : GP_BANNER_GAP_MS)-Date.now() : 0);
  _gpBan.timer=setTimeout(function(){ _gpBan.timer=0; gpBannerShow_(); }, wait);
}
function gpBannerShow_(){
  if(_gpBan.cur || !gpBannerOn_()) return;
  if(document.hidden || S.bellOpen || document.getElementById('findRoot') || document.getElementById('askRoot') || document.getElementById('gameIntro')){ _gpBan.last=Date.now(); gpBannerTick_(); return; }
  var it=gpBannerNext_(); if(!it) return;
  gpBannerMark_(it);
  var acts=document.createElement('div'); acts.innerHTML=it.actions||'';
  var nAct=acts.querySelectorAll('button,a').length, label=nAct===1 ? acts.querySelector('button,a').textContent : '';
  var el=document.createElement('div');
  el.id='gpBanner'; el.className='gpBanner'; el.setAttribute('role','status');
  el.innerHTML='<span class="gpBanIc">'+BELL_SVG+'</span>'+
    '<span class="gpBanText"><b>'+esc(t('YWAM GP'))+'</b><span id="gpBanMsg">'+esc(it.text)+'</span>'+
      (label ? '<span class="gpBanGo">'+esc(label)+' ›</span>' : '<span class="gpBanGo">'+esc(t('Open'))+' ›</span>')+'</span>'+
    '<button class="gpBanX" id="gpBanX" aria-label="'+esc(t('Dismiss'))+'">×</button><span class="gpBanGrip" aria-hidden="true"></span>';
  document.body.appendChild(el);
  _gpBan.cur={ el:el, it:it, n:nAct };
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.classList.add('on'); }); });
  _gpBan.hide=setTimeout(function(){ gpBannerAway_(); }, typeof S.bannerShowMs==='number' ? S.bannerShowMs : GP_BANNER_SHOW_MS);
  /* a swipe up sends it away; a tap (no movement) opens it */
  var y0=null, dy=0, moved=false;
  el.addEventListener('pointerdown', function(e){ if(e.target.closest('#gpBanX')) return; y0=e.clientY; dy=0; moved=false; el.classList.add('drag'); try { el.setPointerCapture(e.pointerId); } catch(err){} });
  el.addEventListener('pointermove', function(e){ if(y0===null) return; dy=Math.min(0, e.clientY-y0); if(dy<-6) moved=true; el.style.transform='translateY('+dy+'px)'; });
  var up=function(){ if(y0===null) return; y0=null; el.classList.remove('drag'); el.style.transform='';
    if(dy<-30){ gpBannerAway_(); return; }
    if(!moved) gpBannerOpen_(); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', function(){ y0=null; el.classList.remove('drag'); el.style.transform=''; });
  document.getElementById('gpBanX').onclick=function(e){ e.stopPropagation(); gpTap(); gpBannerAway_(); };
}
function gpBannerAway_(){
  var c=_gpBan.cur; if(!c) return;
  clearTimeout(_gpBan.hide); _gpBan.cur=null; _gpBan.last=Date.now();
  c.el.classList.remove('on'); c.el.classList.add('off');
  setTimeout(function(){ if(c.el.parentNode) c.el.parentNode.removeChild(c.el); }, 350);
  gpBannerTick_();
}
/* the tap: the bell's own button for this item, so it does exactly what the bell does */
function gpBannerOpen_(){
  var c=_gpBan.cur; if(!c) return;
  var key=gpBannerKey_(c.it), n=c.n;
  gpTap(); gpBannerAway_();
  S.bellOpen=true; renderNotifPanel();
  if(n!==1) return;   // two choices, or none: the bell is open on it
  var idx=-1; visibleNotifItems_().some(function(x, i){ if(gpBannerKey_(x)===key){ idx=i; return true; } return false; });
  var row=idx>-1 ? document.querySelectorAll('#notifRoot .drawer .row')[idx] : null;
  var b=row && row.querySelector('button,a');
  if(!b) return;
  b.click();
  if(S.bellOpen){ S.bellOpen=false; renderNotifPanel(); }
}

/* ---------- My Home's dashboard card, arranged like an iPhone's Home Screen (Nov 2026, Andrew) ----------
   First the quick apps ("small little app icons in the dashboard … customise it like a hotbar"), then the whole card:
   "make the little edit button smaller in the corner … when you click and hold down an app, the whole dashboard would
   wiggle a little bit … click, drag and move things around … a little plus sign … add in new things … certain things
   we want there by default, so you can move them around but you can't delete them."
   - The card is three groups, each in the person's own order (`dashLayout_`): the quick apps (`#qaBar`, `.qaItem`),
     the widgets (`#dashWidgets`, `.dashItem` around a `.heroW`), and the rows (`#dashRows`, `.dashRow`: this week's
     chores, the reading row, the base at a glance).
   - **What came with the card stays** (`DASH_LOCKED_APPS` = QA_DEFAULT, `DASH_W_LOCKED`, every row): it can be moved,
     never taken off, and is put back if a saved layout lacks it. What the person adds — more apps from their own menu
     (`qaCatalog_`), more widgets (`DASH_W_EXTRA`: days off, mentor, streak, books, year goals) — has ✕.
   - **Editing**: hold anything on the card (`DASH_HOLD_MS`) or tap the small ✎ in its corner (`#qaEditBtn`) →
     `S.qaEdit`: the card gets `.dashEditing`, everything on it wiggles, a bar on top has ＋ (`#qaAdd` → `#qaAddSheet`
     with Widgets and Apps) and Done (`#qaDone`). Drag within a group to move (`dashDrag_`, pointer events on the
     window, `touch-action:none` on the card only while editing). Taps on the card's things do nothing while editing
     (`dashSwallow_`), and the tap that ends a hold never opens what was held.
   - Saved with `saveDashLayout` (`{apps, widgets, rows}`, on the staff record; the apps also as `quickApps`) a moment
     after each change (`dashSoon_`), and at once on Done. */
// Dec 2026: 💰 Finance (My finances, 34-myfinance.js) came with the card, first.
var QA_DEFAULT=['finance','caltasks','library','khmer','leave'],   /* caltasks: off the dock while the Calendar is in the bottom bar (HOME_FOCUS, dashLayout_) */   /* evqr (the invite QR) came off the default dock (Dec 2026, Uriah); it is in ☰ and ＋ */
    QA_COMES=['tests','mentor'],   /* on everyone's card to start with too, but theirs to take off, and still in ☰ (Dec 2026, Uriah: "add to the apps the test and strengths page … the mentorship") */
    QA_COMES7=['asktech','teamshere'],   /* Ask Technical, and the outreach teams with their faces (Dec 2026, Uriah): theirs to take off too; Teams on campus where teams stay (SR Hospitality) */
    QA_COMES8=['evang'],   /* Share Jesus, the evangelism app (Dec 2026, Uriah: "bring that tool over to all of our staff"): theirs to take off, and in ☰ */
    QA_MAX=12, QA_HOLD_MS=450, DASH_HOLD_MS=450;
var QA_SKIP={ applogout:1, boardlogout:1, stuexit:1, openapp:1, stuportal:1, guestreg:1, guestlogin:1 };
var DASH_LOCKED_APPS=QA_DEFAULT.filter(function(id){ return id!=='caltasks'; });   // the calendar can come off (Dec 2026, Andrew: "i cant take out the calender thing")
var DASH_W_LOCKED=['goals','habits','health','tasks'];
var DASH_W_EXTRA=['bible','daysoff','mentor','streak','books','yeargoals'];
var DASH_ROWS=['habits','sched','base'];   // the rows that come with the card (habits since Dec 2026, Andrew: "easier to track your habits if it's sitting in the dashboard")
var DASH_ROW_EXTRA=['reading','gptasks','wgoals'];   // gptasks: the GP Tasks app as a widget (Dec 2026, Andrew)          // a row someone can add (Nov 2026: the book suggestions became notes; the reading row is off unless added)
var DASH_W_MAX=8;
/* the bar's own short names, so a name fits under its icon (the menu's full name is the button's label for a screen reader) */
var QA_SHORT={ evang:'Share', asktech:'Technical', finance:'Finance', evqr:'Invite', caltasks:'Calendar', khmer:'Language', leave:'Leave', mycontract:'My contract', whoshere:'Who’s here', goals:'Goals', mentor:'Mentorship', tests:'Tests', p360:'360 reviews', aboutme:'About me' };
function qaName_(p){ if(p.id==='teamshere') return LANG==='km' ? 'ភ្ញៀវ' : 'Guests'; if(p.id==='caltasks' && calHomeOn_()) return t('Tasks'); return QA_SHORT[p.id] ? t(QA_SHORT[p.id]) : p.label; }
function qaOn_(){ return !!(S.me && S.auth && S.auth.user && !S.guest && !S.student && !S.board && !S.stuPreview); }
function qaCatalog_(){
  var who=S.me.id+'|'+LANG;
  if(S.qaCat && S.qaCat.who===who) return S.qaCat.list;
  var list=[];
  try { list=gpFindPages_().filter(function(p){ return p.id.indexOf('tab:')!==0 && !QA_SKIP[p.id] && p.label; }); } catch(e){ list=[]; }
  S.qaCat={ who:who, list:list };
  return list;
}
function dashUniq_(a){ return (a||[]).filter(function(x, i, arr){ return typeof x==='string' && arr.indexOf(x)===i; }); }
/* the person's order, with everything that came with the card put back if it is missing */
function dashLayout_(){
  var L=(S.me && S.me.dashLayout) || {};
  var apps=dashUniq_((Array.isArray(L.apps) ? L.apps : (Array.isArray(S.me.quickApps) ? S.me.quickApps : QA_DEFAULT)).map(function(id){ return id==='support' ? 'finance' : id; }));
  if(apps.indexOf('finance')<0) apps.unshift('finance');   // My finances came with the card in Dec 2026: first, for a layout saved before
  /* under My Home in three horizons GP Calendar/Tasks isn't on the dock by default — but someone who adds it from ＋ keeps it (Dec 2026,
     Andrew: "I try to add GP tasks … and it doesn't show up"): a layout saved since then is v 3, and only an older one has it taken off */
  var focusHome=typeof HOME_FOCUS!=='undefined' && HOME_FOCUS && hmOn_();
  DASH_LOCKED_APPS.forEach(function(id){ if(apps.indexOf(id)<0 && !(focusHome && id==='caltasks')) apps.push(id); });
  if(focusHome && !(L.v>=3)) apps=apps.filter(function(id){ return id!=='caltasks'; });
  if(!(L.v>=4)) apps=apps.filter(function(id){ return id!=='evqr'; });   // Invite was on every dock, nobody's choice: off once
  if(!(L.v>=4)) QA_COMES.forEach(function(id){ if(apps.indexOf(id)<0) apps.push(id); });   // once: a layout saved since then is v 4
  if(L.v===5) apps=apps.filter(function(id){ return id!=='projects' && id!=='bible'; });   // on every dock for a night (Dec 2026, Uriah: "take off the Bible and projects on the default"): off once, still in ＋
  if(!(L.v>=7)) QA_COMES7.forEach(function(id){ if(apps.indexOf(id)<0 && !(id==='teamshere' && S.me && S.me.campus!=='siemreap' && !S.teamsHere) && apps.length<8) apps.push(id); });   // once, and only while it still fits two rows
  if(!(L.v>=8)) QA_COMES8.forEach(function(id){ if(apps.indexOf(id)<0 && apps.length<QA_MAX) apps.push(id); });   // once
  var WL=dashWLocked_(), focus=WL!==DASH_W_LOCKED;
  var widgets=dashUniq_(Array.isArray(L.widgets) ? L.widgets : WL).filter(function(id){ return focus ? DASH_W_EXTRA.indexOf(id)>-1 : (DASH_W_LOCKED.indexOf(id)>-1 || DASH_W_EXTRA.indexOf(id)>-1); });
  WL.forEach(function(id){ if(widgets.indexOf(id)<0) widgets.push(id); });
  var rows=dashUniq_(Array.isArray(L.rows) ? L.rows : DASH_ROWS).filter(function(id){ return DASH_ROWS.indexOf(id)>-1 || DASH_ROW_EXTRA.indexOf(id)>-1; });
  if(!L.v) rows=rows.filter(function(id){ return id!=='reading'; });   // a layout saved before v2 had the reading row only because it came with the card
  DASH_ROWS.forEach(function(id){ if(rows.indexOf(id)<0) rows.push(id); });
  /* the order of the blocks — the apps, the widgets and each row — any way round (Nov 2026, Andrew: "drag … the morning
     chores … to the very top … mix and match") */
  var all=['apps','widgets'].concat(rows.map(function(r){ return 'row:'+r; }));
  var order=dashUniq_(Array.isArray(L.order) ? L.order : []).filter(function(b){ return all.indexOf(b)>-1; });
  /* the habits row came to a card already arranged (Dec 2026): it goes in under the widgets, not at the very bottom */
  if(order.length && order.indexOf('row:habits')<0){ var wi=order.indexOf('widgets'); order.splice(wi>-1 ? wi+1 : order.length, 0, 'row:habits'); }
  all.forEach(function(b){ if(order.indexOf(b)<0) order.push(b); });
  return { apps:apps.slice(0, QA_MAX), widgets:widgets.slice(0, DASH_W_MAX), rows:rows, order:order, v:8 };
}
function dashSet_(L){
  var rows=L.rows.slice(), order=L.order.filter(function(b){ return b.indexOf('row:')!==0 || rows.indexOf(b.slice(4))>-1; });
  rows.forEach(function(r){ if(order.indexOf('row:'+r)<0) order.push('row:'+r); });
  S.me.dashLayout={ apps:L.apps.slice(), widgets:L.widgets.slice(), rows:rows, order:order, v:8 }; S.me.quickApps=L.apps.slice(); dashSoon_();
}
function qaChosen_(){
  var cat=qaCatalog_(), by={}; cat.forEach(function(p){ by[p.id]=p; });
  return dashLayout_().apps.filter(function(id){ return by[id]; }).map(function(id){ return by[id]; });
}
function qaIds_(){ return qaChosen_().map(function(p){ return p.id; }); }
/* Each app is a coloured tile, like an iPhone's own (Dec 2026, Uriah: "more on brand … a little cooler … that kind of iPhone app look with colors that match
   the app, not just white … not so big, but not so small as they were"): a soft gradient in the app's own colours (.qc-* in teams.css) with a white
   picture on it. The usual ones have a solid picture of their own (QA_GLYPH); any other keeps its menu icon, and one that is an emoji keeps that. */
var QA_COLOR={ evang:'cobalt', asktech:'sky', teamshere:'gold', projects:'sky', finance:'teal', library:'cobalt', khmer:'plum', leave:'gold', tests:'clay', mentor:'ink', caltasks:'sky', bible:'gold', health:'teal', evqr:'ink', jobs:'plum', goals:'gold', sched:'teal', base:'cobalt', ywamgp:'ink', admin:'ink', hr:'plum' };
var QA_COLORS=['cobalt','teal','plum','gold','clay'];
function qaColor_(id){ if(QA_COLOR[id]) return QA_COLOR[id]; var n=0; for(var i=0;i<id.length;i++) n+=id.charCodeAt(i); return QA_COLORS[n%QA_COLORS.length]; }
var QA_GLYPH=(function(){ var g=function(x){ return '<svg class="qaGl" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+x+'</svg>'; }; return {
  finance:g('<path d="M4.6 5h12.2A2.2 2.2 0 0 1 19 7.2V8H6.2a1 1 0 0 0 0 2H19.4A2.1 2.1 0 0 1 21.5 12v6.4a2.1 2.1 0 0 1-2.1 2.1H5A2.5 2.5 0 0 1 2.5 18V7.1A2.1 2.1 0 0 1 4.6 5Zm12.7 8.9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z" fill-rule="evenodd"/>'),
  library:g('<path d="M11.2 6.3C9.300 4.900 6.700 4.300 3.500 4.400a1 1 0 0 0-1 1v11.700a1 1 0 0 0 1 1c3 0 5.500.5 7.700 1.900Zm1.600 0v13.700c2.200-1.400 4.700-1.900 7.700-1.900a1 1 0 0 0 1-1V5.400a1 1 0 0 0-1-1c-3.200-.1-5.800.5-7.700 1.900Z"/>'),
  khmer:g('<path d="M5 3.500h9A2.500 2.500 0 0 1 16.500 6v4.500A2.500 2.500 0 0 1 14 13H8.500l-3.300 2.700a.7.7 0 0 1-1.200-.500V12.800A2.500 2.500 0 0 1 2.500 10.500V6A2.500 2.500 0 0 1 5 3.500Z"/><path d="M18.300 8.500h.700A2.500 2.500 0 0 1 21.500 11v4.500a2.500 2.500 0 0 1-1.500 2.300v2.100a.7.7 0 0 1-1.200.500L15.700 18H11a2.500 2.500 0 0 1-2.300-1.500l1-.8H14.600a3.700 3.700 0 0 0 3.700-3.700Z"/>'),
  leave:g('<circle cx="12" cy="12" r="4.700"/><path d="M12 1.800v2.700M12 19.500v2.700M1.800 12h2.700M19.500 12h2.700M4.800 4.800l1.900 1.900M17.300 17.300l1.900 1.900M19.200 4.800l-1.900 1.900M6.700 17.300l-1.900 1.900" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/>'),
  tests:g('<path d="M13.700 2.300 4.900 13a.9.9 0 0 0 .7 1.500h4.900l-1 6.800a.7.7 0 0 0 1.200.500l8.500-10.700a.9.9 0 0 0-.7-1.500h-4.800l1.200-6.800a.7.7 0 0 0-1.200-.500Z"/>'),
  mentor:g('<circle cx="8.300" cy="7.700" r="3.700"/><path d="M1.800 18.500c0-3.600 2.900-5.800 6.500-5.800s6.500 2.200 6.500 5.800a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z"/><path d="M18.600 5.200l1 2.100 2.300.300-1.700 1.600.4 2.300-2-1.100-2 1.100.4-2.300-1.700-1.600 2.300-.300Z"/>'),
  caltasks:g('<path d="M7.500 2.300a1 1 0 0 1 1 1V4h7v-.700a1 1 0 0 1 2 0V4H18a3 3 0 0 1 3 3v11.500a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h.5v-.700a1 1 0 0 1 1-1Zm8.900 8.800a1.100 1.100 0 0 0-1.600 0L11 14.900l-1.800-1.800a1.100 1.100 0 0 0-1.600 1.600l2.600 2.600a1.100 1.100 0 0 0 1.600 0l4.600-4.600a1.100 1.100 0 0 0 0-1.600Z" fill-rule="evenodd"/>'),
  asktech:g('<path d="M21.300 7.200a.8.8 0 0 0-1.350-.350L17.200 9.600l-2.300-.500-.500-2.300 2.750-2.750a.8.8 0 0 0-.350-1.350 6 6 0 0 0-7.600 7.300l-6.300 6.300a2.700 2.700 0 0 0 3.800 3.800l6.300-6.300a6 6 0 0 0 8.300-6.600Z"/>'),
  teamshere:g('<circle cx="12" cy="7.200" r="3.400"/><path d="M5.900 18.700c0-3.400 2.700-5.900 6.100-5.900s6.100 2.500 6.100 5.900a1 1 0 0 1-1 1H6.900a1 1 0 0 1-1-1Z"/><circle cx="4.700" cy="9.500" r="2.300"/><circle cx="19.300" cy="9.500" r="2.300"/><path d="M4.700 12.900c-2.100 0-3.700 1.500-3.700 3.600a.9.9 0 0 0 .9.900h2.300c.2-1.700.9-3.200 2-4.300-.4-.1-.9-.200-1.500-.200Zm14.600 0c2.100 0 3.700 1.500 3.700 3.600a.9.9 0 0 1-.9.900h-2.300c-.2-1.700-.9-3.200-2-4.300.4-.1.900-.200 1.500-.200Z"/>'),
  projects:g('<rect x="3" y="3.500" width="5" height="17" rx="1.600"/><rect x="9.500" y="3.500" width="5" height="11" rx="1.600"/><rect x="16" y="3.500" width="5" height="7" rx="1.600"/>'),
  bible:g('<path d="M6.500 2.500H18A1.500 1.500 0 0 1 19.500 4v13a1 1 0 0 1-1 1H6.800a1.100 1.100 0 0 0 0 2.200H18.500a.7.7 0 0 1 0 1.400H6.700A2.700 2.700 0 0 1 4 18.900V5a2.500 2.500 0 0 1 2.500-2.500Zm4.700 3.200v2.200H9v1.800h2.200v4.600H13V9.700h2.200V7.900H13V5.700Z" fill-rule="evenodd"/>') }; })();
function qaIconHtml_(p){ return '<span class="qaIc qaApp qc-'+qaColor_(p.id)+'">'+(QA_GLYPH[p.id] || p.icon || '•')+'</span>'; }
function dashX_(kind, id, label){ return '<button class="qaX" data-dashrm="'+kind+':'+esc(id)+'" aria-label="'+esc(gpT('Take {name} off',{name:label}))+'">×</button>'; }

/* ---- the widgets ---- */
function dashRing_(p, fig, label){ return '<span class="gRing heroWRing" style="'+gpRingVars(Math.max(0, Math.min(100, Math.round(p))))+'" role="img" aria-label="'+esc(label)+'"><span>'+esc(fig)+'</span></span>'; }
function dashWidget_(id, c){
  if(id==='goals') return { label:t('Goals'), title:t('Weekly Goals'), attrs:'data-jump="sec-goals"', inner:dashRing_(c.goalsPct, c.goalsDone+'/'+c.goalsN, t('Weekly Goals')) };
  if(id==='habits') return { label:t('Habits'), title:t('Habits Today'), attrs:'data-jump="sec-habits"', inner:dashRing_(c.habitsPct, c.habitsDone+'/'+c.habitsN, t('Habits Today')) };
  if(id==='health') return { label:t('Health'), title:t('My Health'), attrs:'id="goMyHealth" data-gohealth="1"', inner:dashRing_(c.healthPct, c.score!==null ? c.score.toFixed(1) : '—', t('My Health')) };
  if(id==='tasks'){
    var I=S.gpTaskInfo; if(!I) return null;
    var n=I.inbox || I.open || 0;
    return { label:t('Tasks'), title:t('GP Tasks'), attrs:'id="goGpTasks"', inner:'<span class="heroWRing heroWIcon">'+GPT_SVG.tasks+(n ? '<span class="gtBadge heroWBadge'+(I.inbox?'':' quiet')+'">'+n+'</span>' : '')+'</span>' };
  }
  if(id==='bible'){   // the Bible: its reading plans and the day streak (37-bible.js)
    if(!bibOn_()) return null;
    var bst=bibStreak_(bibMe_().log);
    return { label:t('Bible'), title:t('Bible'), attrs:'data-gobible="1"', inner:'<span class="heroWRing heroWIcon" aria-hidden="true">📖'+(bst ? '<span class="gtBadge heroWBadge quiet">🔥'+bst+'</span>' : '')+'</span>' };
  }
  if(id==='daysoff'){
    var yr=String(new Date().getFullYear()), yt=(S.trips && S.trips.totals && S.trips.totals[yr]) || {personal:0}, cap=(S.trips && S.trips.ptoCap) || 30;
    var left=Math.max(0, cap-(yt.personal||0));
    return { label:t('Days off'), title:t('Personal days off left'), attrs:'data-dashgo="daysoff"', inner:dashRing_(left/cap*100, String(left), t('Personal days off left')) };
  }
  if(id==='mentor'){
    var held=S.me.mentorId ? ooHeldThisMonth_(S.me.id) : 0;
    return { label:t('Mentor'), title:t('Mentorship'), attrs:'data-dashgo="mentor"', inner:dashRing_(held/OO_PER_MONTH*100, S.me.mentorId ? held+'/'+OO_PER_MONTH : '—', t('Mentorship')) };
  }
  if(id==='streak'){
    var st=graceStreak(function(){ return true; });
    return { label:t('Streak'), title:t('Days in a row'), attrs:'data-dashgo="streak"', inner:dashRing_(st/7*100, '🔥'+st, t('Days in a row')) };
  }
  if(id==='books'){
    var nb=libBooksRead_(), goal=(S.lib && S.lib.goal) || 12;
    return { label:t('Books'), title:t('Books read'), attrs:'data-dashgo="books"', inner:dashRing_(nb/goal*100, String(nb), t('Books read')) };
  }
  if(id==='yeargoals'){
    var yg=(S.smartGoals||[]).filter(function(g){ return Number(g.year)===Number(smartYear_()); });
    var avg=yg.length ? Math.round(yg.reduce(function(a,g){ return a+(Number(g.pct)||0); },0)/yg.length) : 0;
    return { label:t('Year goals'), title:t('Year goals'), attrs:'data-dashgo="yeargoals"', inner:dashRing_(avg, yg.length ? avg+'%' : '—', t('Year goals')) };
  }
  return null;
}
function dashGo_(id){
  gpTap();
  if(id==='daysoff'){ S.view='leave'; render(); window.scrollTo(0,0); }
  else if(id==='mentor'){ S.view='mentor'; S.mentee=null; render(); window.scrollTo(0,0); }
  else if(id==='streak'){ S.person=null; S.teamMode='game'; S.gameCampus=null; S.view='team'; render(); window.scrollTo(0,0); }
  else if(id==='books'){ libOpen_(); }
  else if(id==='yeargoals'){ S.view='goals'; S.goalsTab='goals'; render(); window.scrollTo(0,0); }
}
function dashWidgetsHtml_(c, L, edit){
  var items=L.widgets.map(function(id){
    var w=dashWidget_(id, c); if(!w) return '';
    var locked=DASH_W_LOCKED.indexOf(id)>-1;
    return '<div class="dashItem" data-dashw="'+esc(id)+'"><button class="heroW" '+w.attrs+' aria-label="'+esc(w.title)+'">'+w.inner+'<span class="heroWLabel">'+esc(w.label)+'</span></button>'+
      (edit && !locked ? dashX_('w', id, w.label) : '')+'</div>';
  }).filter(Boolean);
  return '<div class="heroWidgets" id="dashWidgets" style="grid-template-columns:repeat('+Math.max(1, Math.min(4, items.length))+', minmax(0,1fr))">'+items.join('')+'</div>';
}

/* ---- the quick apps ---- */
function qaBarHtml_(){
  if(!qaOn_()) return '';
  var on=qaChosen_(), edit=!!S.qaEdit;
  return '<div class="qaBar'+(edit?' edit':'')+'" id="qaBar" role="toolbar" aria-label="'+esc(t('Quick apps'))+'">'+on.map(function(p){
    var locked=DASH_LOCKED_APPS.indexOf(p.id)>-1;
    return '<div class="qaItem" data-qa="'+esc(p.id)+'"><button class="qaBtn" data-qago="'+esc(p.id)+'" aria-label="'+esc(p.label)+'">'+qaIconHtml_(p)+
      '<span class="qaLabel">'+esc(qaName_(p))+'</span></button>'+(edit && !locked ? dashX_('a', p.id, p.label) : '')+'</div>';
  }).join('')+'</div>';
}

/* ---- the rows ---- */
function dashRowHtml_(id, edit){
  var inner = id==='habits' ? habitsDashRowHtml_() : id==='sched' ? (typeof dutyHtml==='function' ? schedHomeHtml_() : '') : id==='reading' ? libHeroRowHtml_() : id==='base' ? homeBaseHtml_() : id==='gptasks' ? gtwHtml_() : id==='wgoals' ? wgwHtml_() : '';
  return inner ? '<div class="dashRow" data-dashrow="'+id+'">'+inner+(edit && DASH_ROW_EXTRA.indexOf(id)>-1 ? dashX_('r', id, t(DASH_ROW_NAME[id]||id)) : '')+'</div>' : '';
}
var DASH_ROW_NAME={ habits:'Habits', sched:'Chores and cooking', reading:'Reading', base:'The base at a glance', gptasks:'GP Tasks app', wgoals:'Weekly goals' };
var DASH_ROW_ICON={ wgoals:'🎯', reading:'📚', gptasks:'<img class="gtwPickIc" src="tasks-180.png" alt="">' };
/* The GP Tasks app as a widget (Dec 2026, Andrew: "an 'app' widget for GP tasks that's like the GP tasks app that I made"): added from
   the dashboard's ＋ (a row, `gptasks`). The app's own icon and name, how many are open, my next four tasks (ticked right here — a tap on
   the circle marks one done, a tap on its name opens GP Tasks), one box to add a task to my Inbox, "Open GP Tasks", and 📲 to get GP
   Tasks on the Home Screen as an app of its own (the same sheet GP Tasks has). The tasks are hwMyTasks_'s: given to me, or in my Inbox
   with nobody on it, dated soonest first. Bound once on the document (gtwBind_), so a redraw needs nothing. */
var GTW_SHOW=4;
/* Weekly goals as a widget (Dec 2026, Andrew: "as well as the weekly goals"): this week's three, each with its bar and %, the week's
   average as a ring; a tap goes to the Weekly Goals card below, where they are changed. Nothing new is stored. */
function wgwHtml_(){
  var rec=typeof goalsForWeek==='function' ? goalsForWeek(thisWeek()) : null, items=((rec && rec.items)||[]).filter(function(i){ return i && i.text; });
  var avg=items.length ? Math.round(items.reduce(function(a, g){ return a+goalItemPct(g); }, 0)/items.length) : 0;
  return '<button class="wgw" id="wgWidget" data-wgwgo="1"><span class="wgwHead"><b>🎯 '+esc(t('Weekly goals'))+'</b><span class="wgwPct">'+(items.length ? avg+'%' : '')+'</span></span>'+
    (items.length ? '<span class="wgwList">'+items.map(function(g){ var p=goalItemPct(g);
        return '<span class="wgwRow'+(p>=100?' done':'')+'"><span class="wgwT">'+(p>=100?'✓ ':'')+esc(g.text)+'</span><span class="wgwBar"><i style="width:'+p+'%"></i></span><span class="wgwN">'+p+'%</span></span>'; }).join('')+'</span>'
      : '<span class="wgwNone">'+esc(t('No goals for this week yet — tap to set three.'))+'</span>')+'</button>';
}
if(!window._wgwBound){ window._wgwBound=true;
  document.addEventListener('click', function(e){ var b=e.target && e.target.closest && e.target.closest('[data-wgwgo]'); if(!b || S.qaEdit) return; gpTap();
    wgwGo_(); }); }
/* the weekly goals widget's tap (Dec 2026, Andrew: "nothing happens when I tap on it"): the goals card when it is on the page — brought into
   sight and lit up, the first empty goal ready to type — else, on the beta My Home (no goals card there), the goals widget's own page */
function wgwGo_(){
  var g=document.querySelector('.hmGoals') || document.getElementById('sec-goals') || document.querySelector('.goalsCard');
  if(g){ var card=g.classList.contains('card') ? g : (g.nextElementSibling || g);
    card.scrollIntoView({ behavior:'smooth', block:'center' }); card.classList.remove('wgwFlash'); void card.offsetWidth; card.classList.add('wgwFlash');
    setTimeout(function(){ card.classList.remove('wgwFlash'); var inp=card.querySelector('input[type="text"]:not([disabled]), textarea:not([disabled])'); if(inp && !inp.value) try { inp.focus({ preventScroll:true }); } catch(e){} }, 700); return; }
  var w=document.querySelector('[data-hmw="goals"]');
  if(w && typeof hwOpenApp_==='function'){ hwOpenApp_(w); return; }
  if(typeof hwOn_==='function' && hwOn_()){ S.hmOpen='goals'; render(); window.scrollTo(0,0); return; }
  S.view='week'; render(); setTimeout(function(){ if(document.getElementById('sec-goals')) wgwGo_(); }, 60);
}
function gtwList_(){ return typeof hwMyTasks_==='function' ? hwMyTasks_() : (((S.gpTaskInfo||{}).todo)||[]).filter(function(x){ return !x.done && !(S.hmDone && S.hmDone[x.id]); }); }
function gtwWhen_(x){ if(!x.due) return ''; var today=todayStr();
  var w = x.due<today ? t('Late')+' · '+gptDayLabel_(x.due) : x.due===today ? t('Today') : gptDayLabel_(x.due);
  return w+(x.time ? ' · '+x.time : ''); }
function gtwHtml_(){
  if(!S.gpTaskInfo && !S.gpt) return '';
  var list=gtwList_(), today=todayStr(), shown=list.slice(0, GTW_SHOW), more=list.length-shown.length, canAdd=typeof hmInboxId_==='function' && !!hmInboxId_();
  var h='<div class="gtw" id="gtWidget"><div class="gtwHead"><button class="gtwApp" data-gtwgo="1" aria-label="'+esc(t('Open GP Tasks'))+'"><img src="tasks-180.png" alt="" class="gtwIc"><b>GP Tasks</b></button>'+
    '<span class="gtwN" id="gtwN">'+esc(gpT('{n} open',{n:list.length}))+'</span>'+
    (gpTasksApp_() ? '' : '<button class="gtwGet" data-gtwget="1" aria-label="'+esc(t('Get GP Tasks as its own app'))+'">📲</button>')+'</div>';
  h+= shown.length ? '<div class="gtwList">'+shown.map(function(x){ var late=x.due && x.due<today, w=gtwWhen_(x);
      return '<div class="gtwRow'+(late?' late':'')+'" data-gtwrow="'+esc(x.id)+'"><button class="gtwTick" data-gtwtick="'+esc(x.id)+'" aria-label="'+esc(gpT('Mark done: {title}',{title:x.title}))+'"></button>'+
        '<button class="gtwT" data-gtwgo="1"><span>'+esc(x.title)+'</span>'+(w ? '<small>'+esc(w)+'</small>' : '')+'</button></div>'; }).join('')+'</div>'
    : '<p class="gtwNone" id="gtwNone">'+esc(t('Nothing waiting — enjoy your day.'))+'</p>';
  if(canAdd) h+='<div class="gtwAdd"><input id="gtwIn" maxlength="200" placeholder="'+esc(t('Add a task'))+'" value="'+esc(S.gtwAdd||'')+'"><button id="gtwAddBtn" aria-label="'+esc(t('Add'))+'">＋</button></div>';
  return h+'<button class="gtwOpen" data-gtwgo="1">'+esc(more>0 ? gpT('{n} more',{n:more})+' · ' : '')+esc(t('Open GP Tasks'))+' ›</button></div>';
}
function gtwSaveErr_(){ showMsg(t('Could not save — check your connection and try again.')); }
function gtwAdd_(){
  var inp=document.getElementById('gtwIn'), title=String((inp && inp.value)||'').trim(), inb=hmInboxId_(); if(!title || !inb || S.gtwBusy) return;
  S.gtwBusy=true; var rid='w'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), I=S.gpTaskInfo||(S.gpTaskInfo={});
  run('saveGpTask',[S.auth.user,S.auth.pin,{ listId:inb, title:title, rid:rid }],function(d){ S.gtwBusy=false;
      if(d && d.ok){ if(d.lists && d.tasks && S.gpt) gptTake_(d);
        var tk=(d.tasks||[]).filter(function(x){ return x.title===title && x.listId===inb && !x.done; }).pop() || { id:rid, title:title, due:'' };
        I.todo=(I.todo||[]).concat([{ id:tk.id, title:tk.title, due:tk.due||'', time:tk.time||'' }]); I.open=(I.open||0)+1; I.inbox=(I.inbox||0)+1; S.gtwAdd=''; gpTap(); render();
        setTimeout(function(){ var n=document.getElementById('gtwIn'); if(n) n.focus(); }, 30); }
      else gtwSaveErr_(); },
    function(){ S.gtwBusy=false; gtwSaveErr_(); }); }
function gtwTick_(id){
  S.hmDone=S.hmDone||{}; S.hmDone[id]=1; gpTap(); if(typeof gpConfetti==='function') gpConfetti();
  var row=document.querySelector('[data-gtwrow="'+id+'"]'); if(row) row.classList.add('done');
  run('saveGpTask',[S.auth.user,S.auth.pin,{ id:id, done:true }],function(d){
      if(d && d.ok){ if(d.lists && d.tasks && S.gpt) gptTake_(d); var I=S.gpTaskInfo; if(I){ if(I.todo) I.todo=I.todo.filter(function(x){ return x.id!==id; }); if(I.open) I.open--; if(I.inbox) I.inbox--; } }
      else { delete S.hmDone[id]; gtwSaveErr_(); } setTimeout(render, 380); },
    function(){ delete S.hmDone[id]; gtwSaveErr_(); render(); }); }
function gtwGet_(){
  var root=document.getElementById('gtwAppRoot'); if(!root){ root=document.createElement('div'); root.id='gtwAppRoot'; document.body.appendChild(root); }
  root.innerHTML=gtGetAppHtml_().replace('class="scrim"','class="scrim" style="z-index:74"').replace('class="gtSheet"','class="gtSheet" style="z-index:75"');
  var shut=function(){ root.innerHTML=''; };
  document.getElementById('gtGetAppScrim').onclick=shut;
  var c=document.getElementById('gtGetAppCopy'); if(c) c.onclick=function(){ var u=gtAppUrl_(); gpCopyText_(u); };
}
var _gtwBound=false;
function gtwBind_(){ if(_gtwBound) return; _gtwBound=true;
  document.addEventListener('click', function(e){ var w=e.target.closest && e.target.closest('#gtWidget'); if(!w || S.qaEdit) return;
    var tk=e.target.closest('[data-gtwtick]'); if(tk){ e.preventDefault(); gtwTick_(tk.getAttribute('data-gtwtick')); return; }
    if(e.target.closest('[data-gtwget]')){ gpTap(); gtwGet_(); return; }
    if(e.target.closest('#gtwAddBtn')){ gtwAdd_(); return; }
    if(e.target.closest('[data-gtwgo]')){ gpTap(); gptOpenPage_('week'); } });
  document.addEventListener('input', function(e){ if(e.target && e.target.id==='gtwIn') S.gtwAdd=e.target.value; });
  document.addEventListener('keydown', function(e){ if(e.target && e.target.id==='gtwIn' && e.key==='Enter'){ e.preventDefault(); gtwAdd_(); } });
}
gtwBind_();
/* The habit tracker in the dashboard card (Dec 2026, Andrew; made smaller, Dec 2026: "kind of make it like a circle … more sleek and
   kind of smaller … one little tiny drop down arrow … if you forgot … edit the tasks that you track … very small, low key"): today's
   habits as small circles to tap ([data-habit], the same handler as ever — confetti when ticked, filled in while done), "n of m done",
   and a small ▾ (#dhMore) that folds out the rest — an earlier day, the ones due on other days, streaks, choosing habits — each of
   which opens its pop-up (habitSheetHtml_). The fold is flipped without a redraw and stays as it was for the visit (S.dhMore). */
function habitsDashRowHtml_(){
  var all=myHabits(), now=new Date(), log=logForDate(todayStr());
  var list=all.filter(function(hb){ return habitDue(hb, now); }), rest=all.length-list.length;
  var doneN=list.filter(function(hb){ return habitDoneToday(hb, log); }).length;
  var open=!!S.dhMore;
  var h='<div class="dashHabits dhSleek" id="sec-habits"><div class="dhHead"><span class="dhTitle">'+esc(t('Habits'))+'</span>'+
    '<span class="dhCount">'+esc(!all.length ? '' : list.length ? gpT('{done} of {total} done',{done:doneN,total:list.length}) : t('Nothing due today — enjoy the rest.'))+'</span>'+
    (all.length ? '<button class="dhMore'+(open?' on':'')+'" id="dhMore" aria-expanded="'+(open?'true':'false')+'" aria-controls="dhLinks" aria-label="'+esc(t('More habit options'))+'"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' : '')+
    '</div>';
  if(!all.length) return h+'<button class="dhLink" data-dashhabit="edit">'+esc(t('Choose my habits'))+' ›</button></div>';
  if(list.length) h+='<div class="dhGrid">'+list.map(function(hb){
    var meta=habitMeta(hb), on=!!(log && didHabit(log, hb.id)), met=!on && habitWeekMet(hb, now);
    var ws=hb.perWeek ? habitWeekStreak_(hb).now : 0, st=hb.perWeek ? 0 : habitStreak(hb);
    /* the streak sits on the circle as a small badge (Dec 2026, Andrew: "the fire streak somehow inside the circle … without it being under
       the habit"); a times-a-week habit's circle carries its week as a ring round it, "2/3" in the badge */
    var badge=hb.perWeek ? habitWeekCount(hb, now)+'/'+hb.perWeek+(ws>0 ? ' 🔥'+ws : '') : (st>0 ? '🔥'+st : '');
    var ring=hb.perWeek ? Math.min(100, Math.round(habitWeekCount(hb, now)/hb.perWeek*100)) : -1;
    return '<button class="habitBtn dhBtn'+(on?' on':'')+(met?' met':'')+'" data-habit="'+esc(hb.id)+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+esc(t(meta.label)+(badge ? ' · '+badge : ''))+'">'+
      '<span class="dhDot'+(ring>-1?' ring':'')+'"'+(ring>-1?' style="--p:'+ring+'"':'')+'><span class="hIcon">'+esc(meta.icon)+'</span>'+(badge ? '<span class="dhStreak" aria-hidden="true">'+esc(badge)+'</span>' : '')+(on ? '<span class="dhTick" aria-hidden="true">✓</span>' : '')+'</span>'+
      '<span class="hLabel">'+esc(t(meta.label))+'</span></button>';
  }).join('')+'</div>';
  return h+'<div class="dhLinks" id="dhLinks"'+(open ? '' : ' hidden')+'>'+
    '<button class="dhLink" data-dashhabit="past">📅 '+esc(t('Forgot one?'))+'</button>'+
    (rest ? '<button class="dhLink" data-dashhabit="rest">'+esc(rest===1 ? t('1 more on other days') : gpT('{n} more on other days',{n:rest}))+'</button>' : '')+
    '<button class="dhLink" data-dashhabit="streaks">🔥 '+esc(t('Streaks'))+'</button>'+
    '<button class="dhLink" data-dashhabit="edit">⚙️ '+esc(t('Choose'))+'</button></div></div>';
}
function dashHabitGo_(what){
  gpTap();
  if(what==='past'){ var d=new Date(); d.setDate(d.getDate()-1); S.habitPast=fmtD(d); }
  else if(what==='edit'){ S.habitEdit=true; S.habitNew=null; S.habitSnap=JSON.parse(JSON.stringify(myHabits())); }
  else if(what==='streaks') S.habitMore=true;
  else if(what==='rest') S.habitShowRest=true;
  render();   // the part opens in a pop-up (habitSheetHtml_), so the page stays where it is
}

/* ---- the card ---- */
/* My Home's three horizons (56-home.js) show the goals, habits, health and tasks themselves: the card keeps no widgets, and the habit row
   sits in Today */
function dashFocus_(){ return typeof HOME_FOCUS!=='undefined' && HOME_FOCUS && !S.student; }
/* the four that came with the card are Home's own cards now; widgets someone adds (days off, mentor, streak, books…) still show */
function dashWLocked_(){ return dashFocus_() ? [] : DASH_W_LOCKED; }
function dashHide_(b, L){ return dashFocus_() && b==='widgets' && !(L && L.widgets && L.widgets.length); }   // the habit row is back in the card (Dec 2026, Andrew)
function dashBodyHtml_(c){
  if(!qaOn_()) return (dashHide_('widgets') ? '' : dashWidgetsHtml_(c, { widgets:DASH_W_LOCKED, apps:[], rows:DASH_ROWS }, false))+DASH_ROWS.filter(function(r){ return !dashHide_('row:'+r); }).map(dashRowHtml_).join('');
  var L=dashLayout_(), edit=!!S.qaEdit;
  var h = edit
    ? '<div class="dashEditBar"><button class="dashPlus" id="qaAdd" aria-label="'+esc(t('Add to your dashboard'))+'">＋</button>'+
        '<span class="dashEditHint">'+esc(t('Drag to move · ✕ takes off what you added'))+'</span>'+
        '<button class="qaDone" id="qaDone">'+esc(t('Done'))+'</button></div>'
    : '<button class="dashPencil" id="qaEditBtn" aria-label="'+esc(t('Arrange your dashboard'))+'">✎</button>';
  /* each block can go anywhere: in edit mode the apps and the widgets have a grip to move the whole group by; a row is moved by itself */
  var grip=function(label){ return edit ? '<span class="dashGrip" aria-hidden="true">⠿ '+esc(label)+'</span>' : ''; };
  h+='<div id="dashBlocks">'+L.order.filter(function(b){ return !dashHide_(b, L); }).map(function(b){
    var inner = b==='apps' ? (qaBarHtml_() ? grip(t('Apps'))+qaBarHtml_() : '') : b==='widgets' ? grip(t('Widgets'))+dashWidgetsHtml_(c, L, edit) : dashRowHtml_(b.slice(4), edit);
    return (inner ? '<div class="dashBlock" data-dashblock="'+esc(b)+'">'+inner+'</div>' : '')+
      (b==='row:habits' && typeof hpOn_==='function' && hpOn_() ? '<div class="dashBlock" data-dashblock="row:hp">'+hpRowHtml_()+'</div>' : '');   // the health bar, in beta (56-home.js)
  }).join('')+'</div>';
  return h;
}

/* ---- the add sheet: widgets and apps not on the card yet ---- */
function qaAddSheetHtml_(){
  var L=dashLayout_(), cat=qaCatalog_();
  var ws=DASH_W_EXTRA.filter(function(id){ return L.widgets.indexOf(id)<0; }).map(function(id){ return { id:id, w:dashWidget_(id, dashCtx_()) }; }).filter(function(x){ return x.w; });
  var apps=cat.filter(function(p){ return L.apps.indexOf(p.id)<0; });
  var wFull=L.widgets.length>=DASH_W_MAX, aFull=L.apps.length>=QA_MAX;
  var rs=DASH_ROW_EXTRA.filter(function(id){ return L.rows.indexOf(id)<0; });
  return '<div class="scrim" id="qaAddScrim" style="z-index:74"></div><div class="gtSheet" id="qaAddSheet" role="dialog" style="z-index:75">'+
    '<div class="gtSheetHead"><b>'+esc(t('Add to your dashboard'))+'</b></div>'+
    '<div class="qaPickHead">'+esc(t('Widgets'))+'</div>'+
    (ws.length && !wFull ? '<div class="qaPick">'+ws.map(function(x){ return '<button class="qaPickRow" data-qapick="w:'+x.id+'"><span class="qaIc qaPickW">'+x.w.inner+'</span><span>'+esc(x.w.title)+'</span><span class="qaPickAdd">＋</span></button>'; }).join('')+'</div>'
      : '<p class="sub">'+esc(wFull ? t('The dashboard is full — take one off first.') : t('Every widget is on your dashboard already.'))+'</p>')+
    (rs.length ? '<div class="qaPickHead">'+esc(t('Rows'))+'</div><div class="qaPick">'+rs.map(function(id){ return '<button class="qaPickRow" data-qapick="r:'+id+'"><span class="qaIc">'+(DASH_ROW_ICON[id]||'📚')+'</span><span>'+esc(t(DASH_ROW_NAME[id]))+'</span><span class="qaPickAdd">＋</span></button>'; }).join('')+'</div>' : '')+
    '<div class="qaPickHead">'+esc(t('Apps'))+'</div>'+
    (apps.length && !aFull ? '<div class="qaPick">'+apps.map(function(p){ return '<button class="qaPickRow" data-qapick="a:'+esc(p.id)+'">'+qaIconHtml_(p)+'<span>'+esc(p.label)+'</span><span class="qaPickAdd">＋</span></button>'; }).join('')+'</div>'
      : '<p class="sub">'+esc(aFull ? t('The dashboard is full — take one off first.') : t('Everything is on your bar already.'))+'</p>')+'</div>';
}
/* the figures the widgets need, worked out the way the card's own are */
function dashCtx_(){
  var rec=goalsForWeek(thisWeek()), written=(rec && rec.items ? rec.items : []).filter(function(i){ return i && i.text; });
  var goalsDone=written.filter(function(i){ return goalItemPct(i)>=100; }).length;
  var list=myHabitsToday(), log=logForDate(todayStr()), habitsDone=list.filter(function(hb){ return habitDoneToday(hb, log); }).length;
  var HH=homeHealth_(), score=HH.score;
  return { goalsPct: written.length ? goalsDone/written.length*100 : 0, goalsDone:goalsDone, goalsN:written.length,
    habitsPct: list.length ? habitsDone/list.length*100 : 0, habitsDone:habitsDone, habitsN:list.length,
    healthPct: score!==null ? score*10 : 0, score:score };
}

/* ---- saving ---- */
var _dashT=0;
function dashSave_(){
  clearTimeout(_dashT); _dashT=0;
  var L=dashLayout_();
  run('saveDashLayout',[S.auth.user,S.auth.pin,L],function(d){ if(!d || !d.ok) showMsg(t('Could not save — check your connection and try again.')); }, function(){});
}
function dashSoon_(){ clearTimeout(_dashT); _dashT=setTimeout(dashSave_, 600); }

/* ---- holding, tapping, editing ---- */
var _dash={ held:false, heldAt:0, swallowOn:false };
function dashEnter_(){ if(S.qaEdit) return; gpTap(); S.qaEdit=true; render(); }
function dashExit_(){ S.qaEdit=false; if(_dashT) dashSave_(); render(); }
/* while editing, a tap on the card's things does nothing; the tap that ends a hold never opens what was held */
function dashSwallow_(){
  if(_dash.swallowOn) return; _dash.swallowOn=true;
  document.addEventListener('click', function(e){
    var hero=e.target && e.target.closest ? e.target.closest('.myHero') : null; if(!hero) return;
    if(_dash.held && Date.now()-_dash.heldAt<900){ _dash.held=false; e.preventDefault(); e.stopPropagation(); return; }
    _dash.held=false;
    if(S.qaEdit && !e.target.closest('.qaX, #qaAdd, #qaDone, .dashEditBar')){ e.preventDefault(); e.stopPropagation(); }
  }, true);
}
function bindQuickApps_(){
  Array.prototype.forEach.call(document.querySelectorAll('[data-dashhabit]'), function(b){ b.onclick=function(){ if(!S.qaEdit) dashHabitGo_(b.getAttribute('data-dashhabit')); }; });
  var dhm=document.getElementById('dhMore'); if(dhm) dhm.onclick=function(){ if(S.qaEdit) return; gpTap(); S.dhMore=!S.dhMore; var L=document.getElementById('dhLinks'); if(L) L.hidden=!S.dhMore; dhm.classList.toggle('on', S.dhMore); dhm.setAttribute('aria-expanded', S.dhMore ? 'true' : 'false'); };
  var hero=document.querySelector('.myHero'); if(!hero || !document.getElementById('qaBar') && !document.getElementById('dashWidgets')) return;
  if(!qaOn_()) return;
  dashSwallow_();
  hero.classList.toggle('dashEditing', !!S.qaEdit);
  /* a touch that turns into a drag keeps the page still: touch events go on to the element the touch began on even once
     the card is drawn again, so the listener sits on this card, present from the touch's start */
  if(!hero._dashTouch){ hero._dashTouch=true; hero.addEventListener('touchmove', function(ev){ if(_dashDrag && ev.cancelable) ev.preventDefault(); }, { passive:false }); }
  /* what each thing opens */
  Array.prototype.forEach.call(hero.querySelectorAll('[data-qago]'), function(b){
    b.onclick=function(){ if(S.qaEdit) return; var id=b.getAttribute('data-qago'); var p=qaCatalog_().filter(function(x){ return x.id===id; })[0]; if(!p) return; gpTap(); p.go(); };
  });
  Array.prototype.forEach.call(hero.querySelectorAll('[data-dashgo]'), function(b){ b.onclick=function(){ if(!S.qaEdit) dashGo_(b.getAttribute('data-dashgo')); }; });
  /* only the small ✎ opens editing — a long press no longer does (Dec 2026, Andrew: "lets not do the hold down to customize because it
     sometimes make it do it by accident") */
  hero.onpointerdown=hero.onpointermove=hero.onpointerup=hero.onpointercancel=hero.onpointerleave=null;
  hero.oncontextmenu=S.qaEdit ? function(e){ e.preventDefault(); } : null;
  var eb=document.getElementById('qaEditBtn'); if(eb) eb.onclick=function(e){ e.stopPropagation(); dashEnter_(); };
  var done=document.getElementById('qaDone'); if(done) done.onclick=function(){ gpTap(); dashExit_(); };
  var add=document.getElementById('qaAdd'); if(add) add.onclick=function(){ gpTap(); qaAddOpen_(); };
  Array.prototype.forEach.call(hero.querySelectorAll('[data-dashrm]'), function(b){ b.onclick=function(e){ e.stopPropagation(); gpTap();
    var v=b.getAttribute('data-dashrm'), kind=v.slice(0,1), id=v.slice(2), L=dashLayout_();
    if(kind==='a' && DASH_LOCKED_APPS.indexOf(id)<0) L.apps=L.apps.filter(function(x){ return x!==id; });
    if(kind==='w' && dashWLocked_().indexOf(id)<0) L.widgets=L.widgets.filter(function(x){ return x!==id; });
    if(kind==='r' && DASH_ROWS.indexOf(id)<0) L.rows=L.rows.filter(function(x){ return x!==id; });
    dashSet_(L); render(); }; });
  if(S.qaEdit){
    dashDrag_(document.getElementById('qaBar'), '.qaItem[data-qa]', 'data-qa', function(ids){ var L=dashLayout_(); L.apps=ids; dashSet_(L); });
    dashDrag_(document.getElementById('dashWidgets'), '.dashItem[data-dashw]', 'data-dashw', function(ids){ var L=dashLayout_(); L.widgets=ids.concat(L.widgets.filter(function(x){ return ids.indexOf(x)<0; })); dashSet_(L); });
    dashDrag_(document.getElementById('dashBlocks'), '.dashBlock[data-dashblock]', 'data-dashblock', function(ids){ var L=dashLayout_(); L.order=ids.concat(L.order.filter(function(x){ return ids.indexOf(x)<0; })); dashSet_(L); },
      function(e){ return !!e.target.closest('.dashGrip, .dashRow'); });   // a whole block moves by its grip, or a row by itself — an app or a widget moves within its own group
  }
}
function qaAddOpen_(){
  var root=document.getElementById('qaAddRoot'); if(!root){ root=document.createElement('div'); root.id='qaAddRoot'; document.body.appendChild(root); }
  root.innerHTML=qaAddSheetHtml_();
  var shut=function(){ root.innerHTML=''; };
  document.getElementById('qaAddScrim').onclick=shut;
  Array.prototype.forEach.call(root.querySelectorAll('[data-qapick]'), function(b){ b.onclick=function(){ gpTap();
    var v=b.getAttribute('data-qapick'), kind=v.slice(0,1), id=v.slice(2), L=dashLayout_();
    if(kind==='a' && L.apps.indexOf(id)<0 && L.apps.length<QA_MAX) L.apps.push(id);
    if(kind==='w' && L.widgets.indexOf(id)<0 && L.widgets.length<DASH_W_MAX) L.widgets.push(id);
    if(kind==='r' && L.rows.indexOf(id)<0){ L.rows.push(id); L.order.push('row:'+id); }
    dashSet_(L); shut(); render(); }; });
}
/* Dragging within one group (smoother, Dec 2026 — Andrew: "a little glitchy using the edit mode"). What made it jumpy:
   the held thing stayed in its slot until the finger was over another one, then jumped there; things of different
   sizes (the rows) swapped back and forth under a still finger; and a hold had to be let go and pressed again before
   anything moved. Now the held thing follows the finger (`translate`, so the wiggle's `transform` still runs on the
   others), the others slide out of its way (FLIP: they are drawn where they were and eased to where they now are), a
   thing it has just passed over is left alone until the finger has left it, near the top or bottom of the screen the
   page scrolls, and on letting go it eases into its place. A hold that opens editing carries straight on into the drag
   (dashDragStart_ from the hold's timer), and while dragging the page doesn't scroll under the finger. */
var _dashDrag=null;
function dashDrag_(box, sel, attr, done, startOk){
  if(!box) return;
  Array.prototype.forEach.call(box.querySelectorAll(sel), function(it){
    it.addEventListener('pointerdown', function(e){
      if(e.button>0 || e.target.closest('.qaX')) return;
      if(startOk && !startOk(e)) return;
      e.preventDefault(); e.stopPropagation();
      /* picked up once the finger has moved 6px (Dec 2026, Andrew: "a bit fidgety") — a tap leaves it where it is */
      var x0=e.clientX, y0=e.clientY, mv=function(m){ if(Math.abs(m.clientX-x0)<6 && Math.abs(m.clientY-y0)<6) return; off(); dashDragStart_(box, it, sel, attr, done, m.clientX, m.clientY); },
        off=function(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', off); window.removeEventListener('pointercancel', off); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', off); window.addEventListener('pointercancel', off);
    });
  });
}
function dashDragStart_(box, it, sel, attr, done, x, y){
  if(_dashDrag || !box || !it) return;
  var hero=box.closest('.myHero'); if(hero) hero.classList.add('dashDragging');
  it.classList.add('drag');
  var D=_dashDrag={ box:box, it:it, sel:sel, attr:attr, done:done, x0:x+window.scrollX, y0:y+window.scrollY, cx:x, cy:y, sy:y,
    moved:false, skip:null, skipR:null, raf:0, nat:null, start:null };
  D.start=D.nat=dashNat_(it);
  var place=function(){
    var dx=(D.cx+window.scrollX)-D.x0-(D.nat.left-D.start.left), dy=(D.cy+window.scrollY)-D.y0-(D.nat.top-D.start.top);
    it.style.translate=dx+'px '+dy+'px';
  };
  var others=function(){ return Array.prototype.filter.call(box.children, function(x){ return x!==it && x.matches(sel); }); };
  var reorder=function(){
    var px=D.cx, py=D.cy, over=null;
    if(D.skip){ var k=D.skipR; if(px<k.left-window.scrollX || px>k.right-window.scrollX || py<k.top-window.scrollY || py>k.bottom-window.scrollY){ D.skip=null; D.skipR=null; } }
    others().some(function(x){
      if(x===D.skip) return false;
      var r=x.getBoundingClientRect();
      if(px>=r.left && px<=r.right && py>=r.top && py<=r.bottom){ over=x; return true; }
      return false;
    });
    if(!over) return;
    var sibs=others(), first=sibs.map(function(x){ return x.getBoundingClientRect(); });
    var all=Array.prototype.filter.call(box.children, function(x){ return x.matches(sel); });
    if(all.indexOf(it)<all.indexOf(over)) box.insertBefore(it, over.nextSibling); else box.insertBefore(it, over);
    sibs.forEach(function(x, n){   // FLIP: each moved one is drawn where it was, then eased home
      x.style.transition='none'; x.style.translate='';
      var r=x.getBoundingClientRect(), dx=first[n].left-r.left, dy=first[n].top-r.top;
      if(dx || dy){ x.style.translate=dx+'px '+dy+'px'; x.getBoundingClientRect(); x.style.transition='translate .18s ease'; x.style.translate=''; }
      else x.style.transition='';
    });
    D.skip=over; var o=over.getBoundingClientRect(); D.skipR={ left:o.left+window.scrollX, right:o.right+window.scrollX, top:o.top+window.scrollY, bottom:o.bottom+window.scrollY };
    D.nat=dashNat_(it); place();
  };
  var tick=function(){   // near the top or bottom of the screen, the page scrolls
    D.raf=0; if(_dashDrag!==D) return;
    /* only toward the edge the finger is heading for: a row held near the bottom and dragged up must not scroll down */
    var edge=64, v=(D.cy<edge && D.cy<D.sy-8) ? -Math.ceil((edge-D.cy)/6) : (D.cy>window.innerHeight-edge-60 && D.cy>D.sy+8) ? Math.ceil((D.cy-(window.innerHeight-edge-60))/6) : 0;
    if(v){ window.scrollBy(0, v); place(); reorder(); D.raf=requestAnimationFrame(tick); }
  };
  var move=function(ev){
    if(ev.cancelable) ev.preventDefault();
    D.cx=ev.clientX; D.cy=ev.clientY;
    if(Math.abs(D.cx+window.scrollX-D.x0)>4 || Math.abs(D.cy+window.scrollY-D.y0)>4) D.moved=true;
    place(); reorder();
    if(!D.raf) D.raf=requestAnimationFrame(tick);
  };
  var touch=function(ev){ if(ev.cancelable) ev.preventDefault(); };   // the page stays put under the finger
  var up=function(){
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    document.removeEventListener('touchmove', touch, { passive:false });
    if(D.raf) cancelAnimationFrame(D.raf);
    _dashDrag=null;
    it.style.transition='translate .16s ease'; it.style.translate='';   // eases into its place
    setTimeout(function(){ it.style.transition=''; it.classList.remove('drag'); if(hero) hero.classList.remove('dashDragging'); }, 170);
    others().forEach(function(x){ setTimeout(function(){ x.style.transition=''; }, 200); });
    if(D.moved) done(Array.prototype.filter.call(box.children, function(x){ return x.matches(sel); }).map(function(x){ return x.getAttribute(attr); }));
  };
  window.addEventListener('pointermove', move, { passive:false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  document.addEventListener('touchmove', touch, { passive:false });
}
/* where a thing sits in the page, without the translate it is drawn with */
function dashNat_(el){
  var tr=el.style.translate, tn=el.style.transition; el.style.transition='none'; el.style.translate='';
  var r=el.getBoundingClientRect(); el.style.translate=tr; el.style.transition=tn;
  return { left:r.left+window.scrollX, top:r.top+window.scrollY };
}

/* ---------- one top for every page (30 Dec 2026, Uriah: "give the same layout and back function to any page that opens, especially the apps
   on the Home Screen") ----------
   Each page still draws its own back button and title; after a render this puts the two on one line, the same everywhere: a round ‹, the app's own
   icon as on My Home, the title. The buttons keep their ids and handlers (bind() runs after). A page opened from My Home with no back of its own
   gets one. Going back to My Home by it lands where My Home was scrolled to. */
var PG_APP={ calendar:'caltasks', tasks:'caltasks', gp4:'projects', support:'finance', icp:'intercession', bdover:'bdhub', bdcamp:'bdhub', bdfin:'bdhub', bdroom:'bdhub', oneonone:'mentor', ptest:'tests', ptype:'tests', gtest:'tests', gstr:'tests', uofn:'tests' },
    PG_ICON={ goals:'🎯', health:'💚', admin:'🔑', base:'🏠', bdhub:'🛡️' },
    PG_NAME={ bdover:'Advisory Board', bdcamp:'Advisory Board', bdfin:'Advisory Board', bdroom:'Advisory Board', calendar:'Calendar', tasks:'GP Tasks', base:'Base', projects:'Projects', gp4:'Projects' }, PG_SKIP={ week:1, ministry:1, profile:1, team:1 };
var PG_EMOJI=/^\s*((?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})[\uFE0F\u200D\p{Extended_Pictographic}\p{Emoji_Modifier}]*)\s*/u;
function pgVis_(e){ return e.offsetParent!==null; }
function pgHead_(e){ return !!e && /^H[123]$/.test(e.tagName); }
function gpPageTop_(m){
  if(document.body.classList.contains('libReading')) return;
  m.querySelectorAll('.mmToolBack').forEach(function(r){ var b=r.querySelector('button'); if(b && /^\s*←/.test(b.textContent)){ pgBtn_(b); r.classList.add('pgTop'); } });
  if(S.view==='ministry' ){ var mb=Array.prototype.filter.call(m.querySelectorAll('button.linkbtn'), function(b){ return b.textContent.trim()==='← '+t('My Home') && pgVis_(b); })[0]; if(mb && !mb.closest('.pgTop')){ var mt=document.createElement('div'); mt.className='pgTop bare'; mb.parentNode.insertBefore(mt, mb); mt.appendChild(mb); pgBtn_(mb); pgBare_(mb); } }
  if(S.view==='ministry' || m.querySelector('.pgTop')) return;
  var first=Array.prototype.filter.call(m.querySelectorAll('h1,h2,h3,.card'), pgVis_)[0]||null;
  var bk=Array.prototype.filter.call(m.querySelectorAll('button,a'), function(b){ return /^\s*←/.test(b.textContent) && pgVis_(b) && (!first || (first.compareDocumentPosition(b)&2)); })[0]||null;
  var home=!PG_SKIP[S.view] && !S.guest && !S.board && !S.student && !S.teamApp && !gpTasksApp_() && !document.querySelector('nav.bottom [data-tab="'+S.view+'"]');
  if(!bk){
    if(!home) return;
    bk=document.createElement('button'); bk.type='button'; bk.className='linkbtn'; bk.id='pgHome'; bk.textContent='← '+t('My Home');
    bk.onclick=function(){ gpTap(); S.person=null; S.mentee=null; S.view='week'; render(); };
    var at=first; while(at && at.parentNode && at.parentNode!==m && !at.previousElementSibling) at=at.parentNode;
    if(pgHead_(first) && at) at.parentNode.insertBefore(bk, at); else m.insertBefore(bk, m.firstChild);
  }
  /* what stands beside it: the title, a short row that holds the title, or the first line of the card under it */
  var a=bk; while(a.parentNode!==m && a.parentNode.children.length===1) a=a.parentNode;
  var nx=a.nextElementSibling, h=null, row=null;
  if(nx && !pgHead_(nx) && pgHead_(nx.nextElementSibling) && nx.textContent.length<70 && !nx.querySelector('button,select,input')) nx=nx.nextElementSibling;   // a small line above the title goes under it
  if(pgHead_(nx)) h=row=nx;
  else if(nx && nx.classList.contains('card')){ if(pgHead_(nx.firstElementChild)) h=row=nx.firstElementChild; }
  else if(nx){ var hh=nx.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > * > h2'); if(hh && nx.querySelector('button') && nx.textContent.length<120){ h=hh; row=nx; } else if(hh && nx.textContent.indexOf(hh.textContent)<60 && !nx.querySelector('.card h2')) h=row=hh; }
  if(h && h!==nx && (h.textContent.trim().length>40 || nx.querySelector('img,.libCover,[class*="avatar"],.av'))) h=row=null;   // a book beside its cover, a person beside their face, or a sentence: it stays where it is
  if(!h && PG_NAME[S.view]){ h=row=document.createElement('h2'); h.textContent=t(PG_NAME[S.view]); }
  var top=document.createElement('div'); top.className='pgTop'+(h ? '' : ' bare'); a.parentNode.insertBefore(top, a); top.appendChild(a); pgBtn_(bk);
  if(!h){ pgBare_(bk); return; }
  var id=PG_APP[S.view]||S.view, tn=h.firstChild, em=tn && tn.nodeType===3 ? PG_EMOJI.exec(tn.data) : null, gl=QA_GLYPH[id]||(em || PG_ICON[id] ? '<span class="findEmoji">'+esc(em ? em[1] : PG_ICON[id])+'</span>' : '');
  if(em){ var sp=document.createElement('span'); sp.className='pgEm'; sp.textContent=em[0]; tn.data=tn.data.slice(em[0].length); h.insertBefore(sp, tn); }   // the icon says it
  if(gl) top.insertAdjacentHTML('beforeend', '<span class="qaIc qaApp pgIc qc-'+qaColor_(id)+'" aria-hidden="true">'+gl+'</span>');
  h.classList.add('pgT'); row.classList.add('pgRow'); top.appendChild(row);
}
function pgBare_(b){ var ar=/^\s*←\s*/, x=b.firstChild; if(x && x.nodeType===3 && ar.test(x.data)){ var as=document.createElement('span'); as.className='pgEm'; as.textContent='← '; x.data=x.data.replace(ar,''); b.insertBefore(as, x); } }   // its words show, without a second arrow
function pgBtn_(b){ b.removeAttribute('style'); var x=b.textContent.replace(/^\s*←\s*/,'').trim(); b.classList.add('pgB'); b.setAttribute('aria-label', gpT('Back to {name}',{ name:x })); b.title=x; }
/* where My Home was, for the way back */
document.addEventListener('click', function(e){ var b=e.target && e.target.closest && e.target.closest('.pgB'); S.pgBackAt=b ? Date.now() : 0; }, true);
