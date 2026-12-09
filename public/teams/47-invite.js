/* ==================== The invite QR (Dec 2026, Andrew) ====================
   "When teams go out to evangelize … a QR code they can show to people … a website, like a link tree … join our community
   night, what time it starts, our Google Maps location, the Jesus film in Khmer … our socials … a tracker of how many scans are
   linked to that person or that team … roll this out for everybody on our base … and in the admin page, so that we can see
   what it looks like, and edit, add whatever you want."
   - Everyone's own code: ☰ → 📲 Invite QR, the quick app on My Home (evqr — one of the dock's own apps), and in a team's view
     its Home and ☰ (tinvite; switched off with the team's "invite" tick in Admin → User view). evOpenMine_() opens a sheet
     drawn on its own (#evRoot, no redraw of the page): the code — go.html?r=<their code> — big, how many times it was
     scanned (and the team's together), Share / Copy, and "See what they see" (go.html …&look=1, which counts nothing).
   - The page itself: public/go.html (public, Khmer first), its words and links from Admin → 📲 Invite QR page, or for the
     Evangelism ministry (the EV leader) its tool "Invite page" (evpage), which Outreach Teams has too to see the scans.
     evAdminHtml_(): the form on one side, a phone with the page on the other (go.html?preview=1 in an iframe, sent the
     form as it is typed, nothing saved until Save), the base's own code to try, then the scans by team and by person. */
var _ev={ mine:null, loading:false, err:'' };
function evPageUrl_(ref, extra){ var base=''; try { base=location.origin+location.pathname.replace(/[^\/]*$/, ''); } catch(e){ base='https://impact.gonpreah.org/'; } return base+'go.html'+(ref ? '?r='+encodeURIComponent(ref)+(extra||'') : (extra ? '?'+extra.replace(/^&/, '') : '')); }
function evOpenMine_(){
  _ev.open=true; evSheetDraw_();
  gpQrLoad(evSheetDraw_);
  if(_ev.mine || _ev.loading) return;
  _ev.loading=true; _ev.err='';
  run('evMyRef',[S.auth.user,S.auth.pin],function(d){ _ev.loading=false; if(d && d.ok) _ev.mine=d; else _ev.err=(d && d.err) || 'x'; evSheetDraw_(); },
    function(){ _ev.loading=false; _ev.err='net'; evSheetDraw_(); });
}
function evSheetClose_(){ _ev.open=false; var r=document.getElementById('evRoot'); if(r) r.innerHTML=''; }
function evSheetDraw_(){
  if(!_ev.open) return;
  var root=document.getElementById('evRoot'); if(!root){ root=document.createElement('div'); root.id='evRoot'; document.body.appendChild(root); }
  var M=_ev.mine, url=M ? evPageUrl_(M.ref) : '', svg=M ? gpQrSvg(url, t('Invite QR')) : '';
  var team=!!S.teamApp;
  var h='<div class="scrim" id="evScrim" style="z-index:74"></div><div class="gtSheet evSheet" id="evSheet" role="dialog" aria-label="'+esc(t('Invite QR'))+'" style="z-index:75">'+
    '<div class="gtSheetHead"><b>📲 '+esc(team ? t('Our invite QR') : t('My invite QR'))+'</b><button class="leadIconBtn" id="evClose" aria-label="'+esc(t('Close'))+'">✕</button></div>';
  if(!M) h+='<p class="hint" id="evLoad">'+esc(_ev.err ? t('Could not load. Try again in a moment.') : t('Loading…'))+'</p>';
  else {
    h+='<div class="evQr" id="evQr">'+(svg || '<span class="hint">'+esc(t('Loading…'))+'</span>')+'</div>'+
      '<p class="evHow">'+esc(t('Show this to someone you meet. When they scan it, they see when Community Night is, how to find us, the JESUS film in Khmer and our socials.'))+'</p>'+
      '<div class="evStats" id="evStats"><span><b>'+M.scans+'</b> '+esc(M.scans===1 ? t('scan of your code') : t('scans of your code'))+'</span>'+
        (M.teamScans!=null ? '<span><b>'+M.teamScans+'</b> '+esc(t('for your whole team'))+'</span>' : '')+'</div>'+
      (M.page && M.page.cn && M.page.cn.date ? '<p class="hint evNext" id="evNext">🌙 '+esc(gpT('Next Community Night: {date}',{date:fmtDateNice_(M.page.cn.date)+(M.page.cn.time ? ' · '+M.page.cn.time+(M.page.cn.end ? '–'+M.page.cn.end : '') : '')}))+'</p>' : '')+
      '<div class="evUrl" id="evUrl">'+esc(url.replace(/^https?:\/\//, ''))+'</div>'+
      '<div class="gtGetBtns"><button class="btn" id="evShare">'+esc(t('Share the link'))+'</button><button class="btn ghost" id="evCopy">'+esc(t('Copy the link'))+'</button></div>'+
      '<a class="linkbtn" id="evLook" href="'+esc(evPageUrl_(M.ref, '&look=1'))+'" target="_blank" rel="noopener">👀 '+esc(t('See what they see'))+'</a>';
  }
  root.innerHTML=h+'</div>';
  var cl=function(){ gpTap(); evSheetClose_(); };
  document.getElementById('evClose').onclick=cl; document.getElementById('evScrim').onclick=cl;
  var cp=document.getElementById('evCopy'); if(cp) cp.onclick=function(){ gpTap(); gpCopyText_(url); showMsg(t('Copied')); };
  var sh=document.getElementById('evShare'); if(sh) sh.onclick=function(){ gpTap(); if(navigator.share) navigator.share({ title:t('Come and visit us'), url:url }).catch(function(){}); else { gpCopyText_(url); showMsg(t('Copied')); } };
}

/* ---------- the editor: Admin → Invite QR page, and the Evangelism / Outreach Teams tool ---------- */
var EV_KIND_NAMES={ map:'📍 Map', video:'🎬 Video', facebook:'📘 Facebook', instagram:'📸 Instagram', youtube:'▶️ YouTube', tiktok:'🎵 TikTok', telegram:'✈️ Telegram', website:'🌐 Website', other:'🔗 Other' };
function evA_(){ return S.evA||(S.evA={ campus:'', d:null, draft:null, loading:false, err:'' }); }
function evLoad_(campus){
  var A=evA_(); if(A.loading) return; A.loading=true; A.err='';
  run('evAdmin',[S.auth.user,S.auth.pin,campus||A.campus||S.me.campus],function(d){ A.loading=false; if(d && d.ok){ A.d=d; A.campus=d.campus; A.draft=JSON.parse(JSON.stringify(d.page)); A.dirty=false; } else A.err=(d && d.err) || 'x'; render(); },
    function(){ A.loading=false; A.err='net'; render(); });
}
function evTxtHtml_(path, label, v, ph){
  return '<div class="evPair"><label class="f">'+esc(t(label))+'</label><input type="text" data-evf="'+path+'.km" value="'+esc((v&&v.km)||'')+'" placeholder="'+esc(t('In Khmer'))+'"><input type="text" data-evf="'+path+'.en" value="'+esc((v&&v.en)||'')+'" placeholder="'+esc(ph||t('In English'))+'"></div>';
}
function evAdminHtml_(embed){
  var A=evA_();
  if(!A.d){ if(!A.loading && !A.err) setTimeout(function(){ evLoad_(); }, 0);
    return '<div id="evAdmin"><h2>📲 '+esc(t('Invite QR page'))+'</h2><div class="card"><p class="sub" style="margin:0">'+esc(A.err ? t('Could not load') : t('Loading…'))+'</p></div></div>'; }
  var D=A.d, P=A.draft, edit=D.canEdit, cn=D.live && D.live.cn;
  var h='<div id="evAdmin">'+(embed ? '' : '<h2>📲 '+esc(t('Invite QR page'))+'</h2>')+
    '<p class="sub">'+esc(t('What people see when they scan someone’s invite QR. Everyone on the base and every team has their own code; each scan is counted for them.'))+'</p>';
  if(S.me.isAdmin) h+='<div class="chips" id="evCampus">'+['siemreap','poipet'].map(function(c){ return '<button class="chip'+(c===D.campus?' on':'')+'" data-evcampus="'+c+'">'+esc(c==='poipet'?t('Poipet'):t('Siem Reap'))+'</button>'; }).join('')+'</div>';
  h+='<div class="evGrid">';
  /* the form */
  h+='<div class="evForm" id="evForm">';
  if(edit){
    h+='<div class="card">'+evTxtHtml_('title', 'Title', P.title)+evTxtHtml_('intro', 'Welcome line', P.intro)+'</div>';
    h+='<div class="card"><label class="evOn"><input type="checkbox" id="evCnOn"'+(P.cn.on?' checked':'')+'> <b>🌙 '+esc(t('Show Community Night'))+'</b></label>'+
      '<p class="hint" id="evCnFrom">'+esc(cn && cn.date ? gpT('Its day and time come from the Community Night rota — next: {date}, {time}.',{date:fmtDateNice_(cn.date), time:cn.time+(cn.end ? '–'+cn.end : '')}) : t('Its day and time come from the Community Night rota.'))+'</p>'+
      evTxtHtml_('cn.place', 'Where', P.cn.place, t('e.g. YWAM Siem Reap, the big hall'))+evTxtHtml_('cn.note', 'A line about it', P.cn.note)+'</div>';
    h+='<h3>'+esc(t('Links'))+'</h3><p class="hint" style="margin-top:-6px">'+esc(t('A link with no address doesn’t show on the page.'))+'</p><div id="evLinks">'+P.links.map(function(l, i){
      return '<div class="card evLink" data-evlink="'+i+'"><div class="evLinkTop"><select data-evl="'+i+'|kind">'+Object.keys(EV_KIND_NAMES).map(function(k){ return '<option value="'+k+'"'+(l.kind===k?' selected':'')+'>'+esc(t(EV_KIND_NAMES[k]))+'</option>'; }).join('')+'</select>'+
        '<button class="leadIconBtn" data-evmove="'+i+'|-1" aria-label="'+esc(t('Move up'))+'"'+(i===0?' disabled':'')+'>▲</button><button class="leadIconBtn" data-evmove="'+i+'|1" aria-label="'+esc(t('Move down'))+'"'+(i===P.links.length-1?' disabled':'')+'>▼</button>'+
        '<button class="leadIconBtn" data-evdel="'+i+'" aria-label="'+esc(t('Remove'))+'">✕</button></div>'+
        '<input type="text" data-evl="'+i+'|km" value="'+esc(l.km||'')+'" placeholder="'+esc(t('Label in Khmer'))+'"><input type="text" data-evl="'+i+'|en" value="'+esc(l.en||'')+'" placeholder="'+esc(t('Label in English'))+'">'+
        '<input type="url" data-evl="'+i+'|url" value="'+esc(l.url||'')+'" placeholder="https://…" inputmode="url"'+(l.url?'':' class="evNoUrl"')+'></div>'; }).join('')+'</div>'+
      (P.links.length<16 ? '<button class="btn ghost" id="evAddLink">＋ '+esc(t('Add a link'))+'</button>' : '')+
      '<button class="btn" id="evSave"'+(A.saving?' disabled':'')+'>'+esc(A.saving ? t('Saving…') : t('Save the page'))+'</button>'+
      (D.saved ? '<p class="hint" id="evSaved">'+esc(gpT('Last saved by {name}, {date}',{name:D.saved.byName||'—', date:fmtDateNice_(String(D.saved.at).slice(0,10))}))+'</p>' : '<p class="hint" id="evSaved">'+esc(t('Not saved yet — this is the page as it starts.'))+'</p>');
  } else h+='<p class="hint">'+esc(t('The Evangelism ministry and admins change this page. You can see it and its scans.'))+'</p>';
  h+='</div>';
  /* the phone with the page, and the base's own code to try */
  var baseUrl=evPageUrl_('', 'c='+D.campus);
  h+='<div class="evSide"><div class="evPhone"><iframe id="evPrev" title="'+esc(t('Preview'))+'" src="go.html?preview=1&c='+esc(D.campus)+'"></iframe></div>'+
    '<div class="card evTry"><div class="evQrSmall" id="evBaseQr">'+(gpQrSvg(baseUrl, t('Invite QR'))||'')+'</div><p class="hint">'+esc(t('Scan this with your phone to open the page as it is now (saved). It counts no scans.'))+'</p></div></div>';
  h+='</div>';
  /* the scans */
  var S2=D.scans||{ teams:[], people:[], total:0 };
  h+='<h3 id="evScansHead">📈 '+esc(gpT('Scans · {n} in all',{n:S2.total}))+'</h3>';
  h+='<div class="card" id="evTeams"><b>'+esc(t('Teams'))+'</b>'+(S2.teams.length ? S2.teams.map(function(T){
    return '<details class="evRow" data-evteam="'+esc(T.id)+'"><summary><span>'+esc(T.name)+'</span><span class="evN"><b>'+T.scans+'</b><small>'+esc(gpT('{n} this week',{n:T.week}))+'</small></span></summary>'+
      T.people.map(function(p){ return '<div class="evSub"><span>'+esc(p.name)+'</span><span class="evN">'+p.scans+'</span></div>'; }).join('')+'</details>'; }).join('')
    : '<p class="hint" style="margin:6px 0 0">'+esc(t('No team has shown their code yet.'))+'</p>')+'</div>';
  h+='<div class="card" id="evPeople"><b>'+esc(t('Staff'))+'</b>'+(S2.people.length ? S2.people.slice(0, 40).map(function(p){
    return '<div class="evSub" data-evperson="1"><span>'+esc(p.name)+'</span><span class="evN"><b>'+p.scans+'</b><small>'+esc(gpT('{n} this week',{n:p.week}))+'</small></span></div>'; }).join('')
    : '<p class="hint" style="margin:6px 0 0">'+esc(t('Nobody on staff has shown their code yet.'))+'</p>')+'</div>';
  return h+'</div>';
}
/* the page as it will look, from the form as it stands — sent to the phone on the right */
function evPreviewSend_(){
  var A=evA_(), f=document.getElementById('evPrev'); if(!f || !A.d || !A.draft) return;
  var P=A.draft, cn=A.d.live && A.d.live.cn;
  var page={ title:P.title, intro:P.intro, links:P.links, from:{ kind:'staff', name:String(S.me.name||'').split(' ')[0] },
    cn: P.cn.on ? Object.assign({ place:P.cn.place, note:P.cn.note }, cn ? { date:cn.date, time:cn.time, end:cn.end||'', day:cn.day, topic:cn.topic } : { date:'', time:'', end:'', day:4, topic:'' }) : null };
  try { f.contentWindow.postMessage({ gpEv:'preview', page:page }, '*'); } catch(e){}
}
function evSet_(path, v){
  var A=evA_(), p=path.split('.'), o=A.draft;
  for(var i=0;i<p.length-1;i++){ o[p[i]]=o[p[i]]||{}; o=o[p[i]]; }
  o[p[p.length-1]]=v; A.dirty=true; evPreviewSend_();
}
var _evMsgOn=false;
function bindEv_(){
  var root=document.getElementById('evAdmin'); if(!root) return;
  var A=evA_();
  if(!_evMsgOn){ _evMsgOn=true; window.addEventListener('message', function(e){ if(e.data && e.data.gpEv==='ready') evPreviewSend_(); }); }
  evPreviewSend_();
  if(!document.getElementById('evBaseQr') || !document.getElementById('evBaseQr').innerHTML) gpQrLoad(function(){ var b=document.getElementById('evBaseQr'); if(b && A.d) b.innerHTML=gpQrSvg(evPageUrl_('', 'c='+A.d.campus), t('Invite QR')); });
  root.querySelectorAll('[data-evcampus]').forEach(function(b){ b.onclick=function(){ gpTap(); A.d=null; A.draft=null; A.campus=b.getAttribute('data-evcampus'); evLoad_(A.campus); render(); }; });
  root.querySelectorAll('[data-evf]').forEach(function(inp){ inp.oninput=function(){ evSet_(inp.getAttribute('data-evf'), inp.value); }; });
  var on=document.getElementById('evCnOn'); if(on) on.onchange=function(){ A.draft.cn.on=on.checked; A.dirty=true; evPreviewSend_(); };
  root.querySelectorAll('[data-evl]').forEach(function(inp){ var ev=inp.tagName==='SELECT' ? 'onchange' : 'oninput'; inp[ev]=function(){
    var p=inp.getAttribute('data-evl').split('|'), l=A.draft.links[+p[0]]; if(!l) return; l[p[1]]=inp.value; A.dirty=true;
    if(p[1]==='url') inp.classList.toggle('evNoUrl', !inp.value); evPreviewSend_(); }; });
  root.querySelectorAll('[data-evmove]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-evmove').split('|'), i=+p[0], j=i+(+p[1]), L=A.draft.links; if(j<0 || j>=L.length) return; var x=L[i]; L[i]=L[j]; L[j]=x; A.dirty=true; render(); }; });
  root.querySelectorAll('[data-evdel]').forEach(function(b){ b.onclick=function(){ A.draft.links.splice(+b.getAttribute('data-evdel'), 1); A.dirty=true; render(); }; });
  var add=document.getElementById('evAddLink'); if(add) add.onclick=function(){ gpTap(); A.draft.links.push({ id:'l_'+Date.now().toString(36), kind:'other', en:'', km:'', url:'' }); A.dirty=true; render(); };
  var sv=document.getElementById('evSave'); if(sv) sv.onclick=function(){
    if(A.saving) return; gpTap(); A.saving=true; render();
    run('evAdmin',[S.auth.user,S.auth.pin,A.d.campus,A.draft],function(d){ A.saving=false; if(d && d.ok){ A.d=d; A.draft=JSON.parse(JSON.stringify(d.page)); A.dirty=false; showMsg(t('Saved')); } else showMsg(t('Could not save')); render(); },
      function(){ A.saving=false; showMsg(t('Could not save')); render(); });
  };
}
/* who has the tool on My Ministry: the Evangelism ministry (it edits) and Outreach Teams (it sees the scans) */
function evToolFor_(sel){ return !!sel && ((sel.min==='Evangelism' && (sel.dept==='Community Service' || sel.dept==='Leadership Development')) || (sel.dept==='Community Service' && sel.min==='Outreach Teams')); }   // Evangelism is Community Service's in Siem Reap, Leadership Development's in Poipet
