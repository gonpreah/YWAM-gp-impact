/* ---------- Worship Hub on My Ministry (Nov–Dec 2026) ----------
   Youth Education › Worship (shown as GP Music) opens on its own app, Worship Hub (public/worship.html — built from
   docs/drafts/worship-hub.html by scripts/build-worship-page.mjs), in place of the rota tool (26-worship.js, left unshown).
   Its pages are My Ministry's tabs: Plans · Songs · Admin (its leaders) · Requests (n). It signs in as the app's
   signed-in person and keeps its data on the app's server for the campus (whubLoad / whubSet / whubDel).
   The hub is ONE frame kept outside #main and laid over #wsHubSlot (wsHubPlace_, after every render), so a redraw never
   reloads it. The frame is as tall as the hub and the app's page scrolls (one page, one scroll). */
/* the hub's admins: Worship's leaders, the Youth Education director, app admins (whubLead_ in api.js) */
function wsHubLead_(){ var m=S.me||{}; return !!(m.isAdmin || (m.leads||[]).indexOf('Youth Education|Worship')>-1 || (m.dept==='Campus Leadership' && m.ministry==='Youth Education')); }
/* Worship's tabs on My Ministry are Worship Hub's own pages (Dec 2026): Plans · Songs · Month review (its leaders) ·
   Requests (always; with a count while something waits on an answer), then the app's Tasks. The hub says which pages it has and where it
   is ({gpWs:'nav'}); a tab tells it where to go ({gpWs:'go'}). Its own row of links is hidden inside the app (&apptabs=1). */
var WS_PAGES={ plans:'Plans', songs:'Songs', review:'Admin', signup:'Requests' };
function whTabKey_(k){ return /^wh(plans|songs|review|signup)$/.test(k||'') ? k.slice(2) : ''; }
function whTabs_(){
  var nav=S.wsNav || [['plans'],['songs']].concat(wsHubLead_() ? [['review']] : [], [['signup']]);   // Requests is always there (Dec 2026)
  return nav.filter(function(x){ return WS_PAGES[x[0]]; }).map(function(x){
    return ['wh'+x[0], t(WS_PAGES[x[0]])+(x[0]==='signup' && x[1] ? ' ('+x[1]+')' : '')];
  });
}
function wsHubPost_(msg){ var f=document.getElementById('wsHub'); try { if(f && f.contentWindow) f.contentWindow.postMessage(msg, '*'); } catch(e){} }   // '*' + a check of who sent it on each side: a preview's sandbox has no origin of its own
/* the tab on show → the hub's page (S.wsWant until the hub says it is there) */
function wsHubSync_(){
  if(!document.getElementById('wsHubSlot') || S.worshipOnly) return;
  var want=whTabKey_(S.mmTab) || 'plans';
  if(want!==S.wsPage){ S.wsWant=want; wsHubPost_({ gpWs:'go', page:want }); } else S.wsWant=null;
}
function wsHubMsg_(e){
  var d=e.data, fr=document.getElementById('wsHub'); if(!fr || e.source!==fr.contentWindow || !d) return;   // only our own hub frame
  if(d.gpWs==='h'){ var f=document.getElementById('wsHub'); _wsHubH={ who:f ? f.getAttribute('data-who') : '', h:Math.max(0, Math.min(200000, +d.h || 0)) }; _wsHubV=''; wsHubPlace_(); return; }
  if(d.gpWs!=='nav' || !Array.isArray(d.items)) return;
  var prevPage=S.wsPage;
  var items=d.items.map(function(x){ return [String(x[0]), x[1]||0]; }), page=String(d.page||'');
  var navChanged=JSON.stringify(items)!==JSON.stringify(S.wsNav||null);
  S.wsNav=items; S.wsPage=page;
  if(prevPage && prevPage!==page){   // a new page of the hub starts at its top, as the hub itself would (its window.scrollTo can't reach the app's page)
    var slot=document.getElementById('wsHubSlot'), hd=document.querySelector('header'), hdB=hd && /sticky|fixed/.test(getComputedStyle(hd).position) ? hd.getBoundingClientRect().bottom : 0;
    if(slot){ var st=slot.getBoundingClientRect().top; if(st<hdB) window.scrollTo(0, Math.max(0, window.scrollY+st-hdB-60)); }
  }
  if(S.worshipOnly || S.view!=='ministry' || !document.getElementById('wsHubSlot')){ return; }
  if(S.wsWant && S.wsWant!==page && WS_PAGES[S.wsWant]){ wsHubPost_({ gpWs:'go', page:S.wsWant }); if(navChanged) render(); return; }   // not there yet
  S.wsWant=null;
  var onTab=WS_PAGES[page] && items.some(function(x){ return x[0]===page; });
  if(onTab && S.mmTab!=='wh'+page){ S.mmTab='wh'+page; S.mmTabTouched=true; if(typeof mmTabKeep_==='function') mmTabKeep_(S.mmTab); render(); }   // went there from inside the hub
  else if(navChanged) render();
}
function wsHubHtml_(){
  /* the leaders' tools (import once, invite) sit at the top of the Admin tab only (Dec 2026) */
  var admin=!S.worshipOnly && wsHubLead_() && whTabKey_(S.mmTab)==='review';
  var tools=admin ? '<div class="wsHubFoot">'+
    (S.whubImported ? '' : '<label class="wsHubImp"><span class="wsIc">📥</span>'+esc(t('Import songs from the old Worship Hub'))+'<input type="file" id="wsHubImport" accept=".json,application/json" hidden></label>')+
    '<button class="wsHubImp" id="wsInvite"><span class="wsIc">✉️</span>'+esc(t('Invite someone to the worship team only'))+'</button></div>'+
    (S.wsInvite ? wsInviteHtml_() : '') : '';
  return tools+'<div class="wsHubSlot" id="wsHubSlot"></div>';
}
/* Worship-only accounts (Nov 2026): someone on the worship team who isn't YWAM GP staff — they sign up from this link,
   and see Worship Hub and nothing else of the app (the server closes every other door: WORSHIP_ONLY_FNS in api.js) */
function wsInviteHtml_(){
  var I=S.wsInvite;
  if(I.busy) return '<div class="card wsInviteCard"><p class="sub" style="margin:0">'+esc(t('Making the link…'))+'</p></div>';
  if(I.err) return '<div class="card wsInviteCard"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Could not make the link.'))+'</p><button class="btn ghost" id="wsInviteClose" style="margin:0">'+esc(t('Close'))+'</button></div>';
  return '<div class="card wsInviteCard" id="wsInviteCard"><b>✉️ '+esc(t('Invite to the worship team only'))+'</b>'+
    '<p class="sub" style="margin:6px 0 10px">'+esc(t('Whoever signs up with this link joins the worship team and sees Worship Hub only — not the rest of the app, and they don’t count as staff. It works for 10 people over the next 14 days.'))+'</p>'+
    '<input type="text" id="wsInviteUrl" readonly value="'+esc(I.url)+'">'+
    '<div class="row" style="gap:8px;margin-top:8px"><button class="btn" id="wsInviteCopy" style="margin:0;width:auto">'+esc(t('Copy the link'))+'</button>'+
    (navigator.share ? '<button class="btn ghost" id="wsInviteShare" style="margin:0;width:auto">'+esc(t('Share'))+'</button>' : '')+
    '<button class="btn ghost" id="wsInviteClose" style="margin:0;width:auto">'+esc(t('Done'))+'</button></div></div>';
}
/* a Worship-only account's whole page */
function wsOnlyHtml_(){ return '<div class="wsOnly">'+wsHubHtml_()+'</div>'; }
/* songs, YouTube links and chord charts from the old site, in one file (whubImport): added, never replacing.
   Once per campus (Dec 2026): when it has brought something in, the button is gone (the boot's whubImported). */
function wsHubImport_(file){
  var r=new FileReader();
  r.onload=function(){
    var pack=null; try { pack=JSON.parse(String(r.result||'')); } catch(e){}
    if(!pack || !Array.isArray(pack.songs)){ showMsg(t('That file is not a Worship Hub song file.')); return; }
    showMsg(t('Importing…'));
    run('whubImport',[S.auth.user,S.auth.pin,pack],function(d){
      if(d && d.err==='already_imported'){ S.whubImported=d.imported||{ at:'' }; render(); showMsg(t('The songs from the old Worship Hub were already brought in.')); return; }
      if(!d || !d.ok){ showMsg(d && d.err==='not_authorized' ? t('Only Worship’s leaders can import songs.') : t('Could not import the songs.')); return; }
      if(d.imported){ S.whubImported=d.imported; render(); }
      showMsg(gpT('Added {n} songs and {c} chord charts',{n:d.songs, c:d.charts})+(d.songsSkipped ? ' · '+gpT('{n} were already there',{n:d.songsSkipped}) : ''));
      var f=document.getElementById('wsHub'); if(f){ S.wsPage=null; f.src='worship.html?embed=1'+(S.worshipOnly ? '' : '&apptabs=1')+'&t='+Date.now(); }   // show them
    }, function(){ showMsg(t('Connection problem — try again.')); });
  };
  r.readAsText(file);
}
function wsHubFrame_(){
  var f=document.getElementById('wsHub'), who=(S.me && S.me.id) || '';
  if(f && f.getAttribute('data-who')!==who){ f.remove(); f=null; }   // someone else signed in: start fresh
  if(!f){
    f=document.createElement('iframe'); f.id='wsHub'; f.className='wsHub'; f.setAttribute('data-who', who);
    f.title=t('Worship Hub'); f.setAttribute('allow', 'fullscreen; clipboard-write'); f.src='worship.html?embed=1'+(S.worshipOnly ? '' : '&apptabs=1');
    document.body.appendChild(f);
  }
  return f;
}
/* the slot: as tall as the screen allows, under the app's header and above its bottom bar */
function wsHubPlace_(){
  var slot=document.getElementById('wsHubSlot'), f=document.getElementById('wsHub');
  if(!slot){ if(f) f.style.display='none'; return; }
  f=wsHubFrame_();
  var hd=document.querySelector('header'), nav=document.querySelector('nav.bottom'), nr=nav ? nav.getBoundingClientRect() : null;
  var navH=(nr && getComputedStyle(nav).display!=='none' && nr.top>window.innerHeight/2) ? nav.offsetHeight : 0;   // a bar along the bottom (not the side rail)
  var hdH=(hd && /sticky|fixed/.test(getComputedStyle(hd).position)) ? hd.offsetHeight : 0;
  /* one page, one scroll (Dec 2026): the frame is as tall as the hub ({gpWs:'h'}), at least the screen, and the app's page scrolls */
  var fill=Math.max(460, window.innerHeight-hdH-navH-8), want=Math.max(fill, (f.getAttribute('data-who')===_wsHubH.who && _wsHubH.h) || 0);
  if(slot.style.height!==want+'px') slot.style.height=want+'px';
  var r=slot.getBoundingClientRect();
  f.style.display='block';
  f.style.left=(r.left+window.scrollX)+'px'; f.style.top=(r.top+window.scrollY)+'px';
  f.style.width=r.width+'px'; f.style.height=r.height+'px';
  wsHubView_();
}
var _wsHubH={ who:'', h:0 }, _wsHubV='';
/* which part of the frame is on screen, under the app's header and above its bottom bar — the hub keeps its header, sheets and pop-ups there */
function wsHubView_(){
  var f=document.getElementById('wsHub'); if(!f || f.style.display==='none') return;
  var hd=document.querySelector('header'), nav=document.querySelector('nav.bottom'), r=f.getBoundingClientRect();
  var top0=(hd && /sticky|fixed/.test(getComputedStyle(hd).position)) ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
  var nr=nav ? nav.getBoundingClientRect() : null, bot0=(nr && getComputedStyle(nav).display!=='none' && nr.top>window.innerHeight/2) ? nr.top : window.innerHeight;
  var vt=Math.max(0, Math.min(r.height, top0-r.top)), vb=Math.max(vt, Math.min(r.height, bot0-r.top));
  var m=Math.round(vt)+'|'+Math.round(vb-vt); if(m===_wsHubV) return; _wsHubV=m;
  wsHubPost_({ gpWs:'view', top:Math.round(vt), h:Math.round(vb-vt) });
}
var _wsHubBound=false;
function bindWorshipHub_(){
  wsHubPlace_(); wsHubSync_();
  var imp=document.getElementById('wsHubImport'); if(imp) imp.onchange=function(){ if(imp.files && imp.files[0]) wsHubImport_(imp.files[0]); imp.value=''; };
  var out=document.getElementById('wsOnlyOut'); if(out) out.onclick=function(){ logout(); };
  var inv=document.getElementById('wsInvite');
  if(inv) inv.onclick=function(){
    S.wsInvite={ busy:true }; render();
    run('whubInvite',[S.auth.user,S.auth.pin,{}],function(d){
      S.wsInvite = d && d.ok && d.token ? { url: location.origin+'/teams.html?reg=1&invite='+d.token } : { err:true }; render();
    }, function(){ S.wsInvite={ err:true }; render(); });
  };
  var ic=document.getElementById('wsInviteCopy'); if(ic) ic.onclick=function(){ gpCopyText_(S.wsInvite.url); showMsg(t('Copied')); };
  var is=document.getElementById('wsInviteShare'); if(is) is.onclick=function(){ try { navigator.share({ title:t('Worship team'), url:S.wsInvite.url }); } catch(e){} };
  var ix=document.getElementById('wsInviteClose'); if(ix) ix.onclick=function(){ S.wsInvite=null; render(); };
  if(!_wsHubBound){ _wsHubBound=true;
    window.addEventListener('resize', wsHubPlace_);
    window.addEventListener('message', wsHubMsg_);
    window.addEventListener('scroll', function(){ wsHubView_(); }, { passive:true });
    /* a tap on the app around the hub closes what the hub has open (its plan calendar) */
    document.addEventListener('pointerdown', function(e){
      var f=document.getElementById('wsHub'); if(!f || f.style.display==='none' || e.target===f) return;
      try { f.contentWindow.postMessage({ gpWs:'away' }, '*'); } catch(x){}
    }, true);
    /* anything above the slot that settles late (fonts, a card) moves it */
    if(window.ResizeObserver) try { new ResizeObserver(function(){ wsHubPlace_(); }).observe(document.body); } catch(e){}
  }
}
