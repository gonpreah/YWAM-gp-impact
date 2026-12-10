/* ---------- ⛪ Churches we go to (Dec 2026, Andrew: "the churches that we are currently attending and serving at … link in the
   location of churches … the people of our staff that go to those churches, so that we can help arrange it for the teams") ----------
   Outreach Teams' My Ministry → Our tools → ⛪ Churches (orchurch): each church with where it is (a map link), its service times and
   language, a note for teams, a contact (staff only) and who of our staff goes; anyone on the campus's staff can tap "I go here".
   Outreach Teams, Evangelism and admins add and change them (churchSave). A team's GP app has ☰ → Churches (tchurch): the same
   without the contact, and our staff by first name. Server: churchesGet / churchSave / churchMe, blob churches:<campus>. */
var CH_LANG_WORD={ km:'Khmer', en:'English', both:'Khmer and English' };
function chMapUrl_(c){ return c.map || (c.place ? 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.name+' '+c.place) : ''); }
function chName_(id){ var p=(S.roster||[]).filter(function(x){ return x.id===id; })[0]; return p ? p.name : ''; }
function chLoad_(){
  S.ch=S.ch||{}; if(S.ch.busy) return; S.ch.busy=true; S.ch.err='';
  run('churchesGet',[S.auth.user, S.auth.pin, S.me.campus], function(d){ S.ch.busy=false; if(d && d.ok) S.ch.data=d; else S.ch.err=(d && d.err)||'load'; render(); },
    function(){ S.ch.busy=false; S.ch.err='load'; render(); });
}
function chFactsHtml_(c, names){
  var h='';
  if(c.place || chMapUrl_(c)) h+='<div class="chLine">📍 '+esc(c.place||'')+(chMapUrl_(c) ? ' <a class="btn ghost small chMap" href="'+esc(chMapUrl_(c))+'" target="_blank" rel="noopener" data-chmap="'+esc(c.id)+'">🗺️ '+esc(t('Open in Maps'))+'</a>' : '')+'</div>';
  if(c.times) h+='<div class="chLine">🕒 '+esc(c.times)+'</div>';
  if(c.lang) h+='<div class="chLine">🗣️ '+esc(t(CH_LANG_WORD[c.lang]||''))+'</div>';
  if(names.length) h+='<div class="chLine chPeople" data-chpeople="'+esc(c.id)+'">👥 '+esc(t('From our staff:'))+' <b>'+esc(names.join(', '))+'</b></div>';
  if(c.note) h+='<div class="chLine chNote">💬 '+esc(c.note)+'</div>';
  return h;
}
function chHtml_(){
  S.ch=S.ch||{}; var D=S.ch.data;
  var h='<div class="orPage" id="chPage">';
  if(!D || D.campus!==S.me.campus){ if(!S.ch.busy && !S.ch.err) setTimeout(chLoad_, 0);
    return h+'<div class="card"><p class="sub" style="margin:0 0 8px">'+esc(S.ch.err ? t('Could not load') : t('Loading…'))+'</p>'+(S.ch.err ? '<button class="btn ghost" id="chRetry">'+esc(t('Try again'))+'</button>' : '')+'</div></div>'; }
  if(S.ch.edit) return h+chFormHtml_()+'</div>';
  h+='<p class="sub" style="margin:0 0 10px">'+esc(t('The churches our staff go to and serve at, so we can help the teams join one on Sunday. Teams see these in their app, with who of our staff goes.'))+'</p>';
  var L=D.list||[];
  if(!L.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('No churches on the list yet.'))+'</p></div>';
  h+='<div id="chList">'+L.map(function(c){ var mine=(c.people||[]).indexOf(D.me)>-1, names=(c.people||[]).map(chName_).filter(Boolean);
    return '<div class="card chCard'+(c.off?' off':'')+'" data-church="'+esc(c.id)+'"><div class="chHead"><b>⛪ '+esc(c.name)+'</b>'+(c.off ? ' <span class="chip chOffTag">'+esc(t('Hidden from teams'))+'</span>' : '')+'</div>'+
      chFactsHtml_(c, names)+(c.contact ? '<div class="chLine chContact">📞 '+esc(c.contact)+'</div>' : '')+
      '<div class="orBtns"><button type="button" class="btn small'+(mine?'':' ghost')+'" data-chme="'+esc(c.id)+'" aria-pressed="'+mine+'">'+(mine ? '✓ '+esc(t('I go here')) : esc(t('I go here')))+'</button>'+
      (D.canEdit ? '<button type="button" class="btn ghost small" data-chedit="'+esc(c.id)+'">✏️ '+esc(t('Edit'))+'</button>' : '')+'</div></div>'; }).join('')+'</div>';
  if(D.canEdit) h+='<button type="button" class="btn" id="chAdd" style="margin-top:6px">＋ '+esc(t('Add a church'))+'</button>';
  return h+'</div>';
}
function chFormHtml_(){
  var E=S.ch.edit, campus=S.me.campus;
  var people=(S.roster||[]).filter(function(p){ return p.campus===campus; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); })
    .map(function(p){ return { id:p.id, name:p.name, sub:t(p.ministry||p.dept||''), first:true, group:'' }; });
  var h='<div class="card orForm" id="chForm"><h4 style="margin:0 0 6px">⛪ '+esc(E.id ? t('Edit the church') : t('Add a church'))+'</h4>'+
    '<label class="f" for="chName">'+esc(t('Name'))+'</label><input type="text" id="chName" maxlength="80" value="'+esc(E.name||'')+'" placeholder="'+esc(t('e.g. Grace Church Siem Reap'))+'">'+
    '<label class="f" for="chPlace">'+esc(t('Where'))+'</label><input type="text" id="chPlace" maxlength="160" value="'+esc(E.place||'')+'" placeholder="'+esc(t('e.g. Sala Kamreuk, near the market'))+'">'+
    '<label class="f" for="chMapIn">'+esc(t('Map link (optional)'))+'</label><input type="url" id="chMapIn" maxlength="500" value="'+esc(E.map||'')+'" placeholder="https://maps.app.goo.gl/…">'+
    '<p class="hint" style="margin:2px 0 6px">'+esc(t('In Google Maps, find the church, tap Share and copy the link here.'))+'</p>'+
    '<label class="f" for="chTimes">'+esc(t('Service times'))+'</label><input type="text" id="chTimes" maxlength="120" value="'+esc(E.times||'')+'" placeholder="'+esc(t('e.g. Sunday 9:00 AM'))+'">'+
    '<div class="f">'+esc(t('Language'))+'</div><div class="chips" id="chLang">'+['km','en','both'].map(function(k){ var on=E.lang===k;
      return '<button type="button" class="chip'+(on?' on':'')+'" data-chlang="'+k+'" aria-pressed="'+on+'">'+esc(t(CH_LANG_WORD[k]))+'</button>'; }).join('')+'</div>'+
    '<div class="f" style="margin-top:8px">'+esc(t('Our staff who go there'))+'</div>'+
    ppickHtml_({ key:'ch', people:people, chosen:E.people||[], multi:true, inline:true, placeholder:t('Type a name to add them'),
      onPick:function(id){ chKeep_(); if((E.people||[]).indexOf(id)<0) (E.people=E.people||[]).push(id); render(); },
      onRemove:function(id){ chKeep_(); E.people=(E.people||[]).filter(function(x){ return x!==id; }); render(); } })+
    '<label class="f" for="chNote">'+esc(t('A note for teams (optional)'))+'</label><textarea id="chNote" maxlength="600" rows="2" placeholder="'+esc(t('e.g. Translation into English is offered. Dress modestly.'))+'">'+esc(E.note||'')+'</textarea>'+
    '<label class="f" for="chContact">'+esc(t('Contact (staff only, optional)'))+'</label><input type="text" id="chContact" maxlength="160" value="'+esc(E.contact||'')+'" placeholder="'+esc(t('e.g. Pastor Vannak · 012 345 678'))+'">'+
    '<label class="chk" style="margin-top:8px"><input type="checkbox" id="chOff"'+(E.off?' checked':'')+'> '+esc(t('Hide it from the teams’ app'))+'</label>'+
    '<div class="orBtns"><button class="btn" id="chSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="chCancel">'+esc(t('Cancel'))+'</button></div>'+
    (E.id ? '<div class="orBtns"><button type="button" class="linkbtn teamDelete" id="chDel">'+esc(t('Remove this church'))+'</button></div>' : '');
  return h+'</div>';
}
function chKeep_(){
  var E=S.ch && S.ch.edit; if(!E) return;
  var v=function(id){ var el=document.getElementById(id); return el ? el.value : undefined; };
  ['name:chName','place:chPlace','map:chMapIn','times:chTimes','note:chNote','contact:chContact'].forEach(function(p){ var k=p.split(':'), x=v(k[1]); if(x!==undefined) E[k[0]]=x; });
  var off=document.getElementById('chOff'); if(off) E.off=off.checked;
}
function bindChurch_(){
  if(!document.getElementById('chPage')) return;
  var rt=document.getElementById('chRetry'); if(rt) rt.onclick=function(){ S.ch.err=''; chLoad_(); render(); };
  var answer=function(d, msg){ S.busy=false; if(d && d.ok){ S.ch.data=d; S.ch.edit=null; if(msg) showMsg(msg); render(); }
    else showMsg(d && d.err==='no_name' ? t('Give the church a name.') : d && d.err==='too_many' ? t('The list is full.') : t('Could not save — try again.')); };
  var fail=function(){ S.busy=false; showMsg(t('Could not save — try again.')); };
  document.querySelectorAll('[data-chme]').forEach(function(b){ b.onclick=function(){ if(S.busy) return; gpTap(); S.busy=true; var on=b.getAttribute('aria-pressed')!=='true';
    run('churchMe',[S.auth.user, S.auth.pin, S.me.campus, b.getAttribute('data-chme'), on], function(d){ answer(d, on ? t('Marked — teams can see you go there') : t('Taken off')); }, fail); }; });
  document.querySelectorAll('[data-chedit]').forEach(function(b){ b.onclick=function(){ gpTap(); var c=(S.ch.data.list||[]).filter(function(x){ return x.id===b.getAttribute('data-chedit'); })[0]; if(!c) return;
    S.ch.edit=JSON.parse(JSON.stringify(c)); render(); window.scrollTo(0,0); }; });
  var ad=document.getElementById('chAdd'); if(ad) ad.onclick=function(){ gpTap(); S.ch.edit={ id:'', name:'', place:'', map:'', times:'', lang:'', note:'', contact:'', people:[], off:false }; render(); window.scrollTo(0,0); };
  var E=S.ch.edit; if(!E) return;
  bindPeoplePick_();
  document.querySelectorAll('[data-chlang]').forEach(function(b){ b.onclick=function(){ chKeep_(); var k=b.getAttribute('data-chlang'); E.lang=E.lang===k ? '' : k; render(); }; });
  var cn=document.getElementById('chCancel'); if(cn) cn.onclick=function(){ S.ch.edit=null; render(); };
  var sv=document.getElementById('chSave'); if(sv) sv.onclick=function(){ chKeep_(); if(S.busy) return;
    if(!String(E.name||'').trim()){ showMsg(t('Give the church a name.')); return; }
    S.busy=true; run('churchSave',[S.auth.user, S.auth.pin, S.me.campus, E.id||'', E], function(d){ answer(d, t('Saved')); }, fail); };
  var dl=document.getElementById('chDel'); if(dl) dl.onclick=function(){ if(!gpAsk_(t('Remove this church from the list?'))) return; if(S.busy) return;
    S.busy=true; run('churchSave',[S.auth.user, S.auth.pin, S.me.campus, E.id, null], function(d){ answer(d, t('Removed')); }, fail); };
}
/* ---- the team's app: ☰ → Churches ---- */
function teamChurches_(){ return (S.tapp && Array.isArray(S.tapp.churches)) ? S.tapp.churches : []; }
function teamChurchesOn_(){ return tOn_('churches') && teamChurches_().length>0; }
function teamChurchHtml_(){
  var L=teamChurches_();
  var h='<div id="tChurch"><h2 style="margin:0 0 4px">⛪ '+esc(t('Churches near us'))+'</h2><p class="sub" style="margin:0 0 12px">'+esc(t('The churches our staff go to. Ask your outreach coordinator which one your team will join on Sunday.'))+'</p>';
  if(!L.length) return h+'<div class="card"><p class="sub" style="margin:0">'+esc(t('No churches on the list yet.'))+'</p></div></div>';
  return h+L.map(function(c){ return '<div class="card chCard" data-tchurch="'+esc(c.id)+'"><div class="chHead"><b>⛪ '+esc(c.name)+'</b></div>'+chFactsHtml_(c, c.people||[])+'</div>'; }).join('')+'</div>';
}
