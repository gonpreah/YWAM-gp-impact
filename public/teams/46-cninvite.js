/* My YWAM GP — teams.html: Community Night invites (Dec 2026, Uriah).
   "Winning people to Jesus, bringing people to Community Night." Anyone on staff says who they invited to which Community Night
   (＋ I invited someone: the night, how many, their names — optional — and the ministry); after the night they say how many came,
   and the bell asks. The Community Night team at the door ticks off tonight's invites and counts the new guests who came with no
   invite. Results: each night (invited, came, new guests) and the quarter by ministry. Names only for the one who invited them and
   the door team (the server sends no one else any). ☰ → Operations → Community Night invites, and a tool on Community Night's My
   Ministry (cninv). Server: cnInvBoard / cnInvite / cnInvCame / cnDoor (api.js "Community Night invites"); the boot's `cnInv`. */
S.cni=S.cni||{ data:null, err:'', loading:false, form:null, night:'', tab:'mine' };
S.cnInvMine=S.cnInvMine||[];
function cniLoad_(){
  if(S.cni.loading) return; S.cni.loading=true; S.cni.err='';
  run('cnInvBoard',[S.auth.user,S.auth.pin,S.me.campus],function(d){ S.cni.loading=false; if(d && d.ok) cniTake_(d); else S.cni.err=t('Could not load'); render(); },
    function(){ S.cni.loading=false; S.cni.err=t('Could not load'); render(); });
}
function cniTake_(d){ S.cni.data=d; S.cnInvMine=(d.inv||[]).filter(function(x){ return x.mine && x.date>=orAddDays_(d.today,-7); }); }
function cniOpen_(tab){ S.view='cninv'; S.cni.form=null; S.cni.data=null; if(tab) S.cni.tab=tab; render(); window.scrollTo(0,0); }
function cniNext_(d){ var n=(d.nights||[]).filter(function(x){ return x>=d.today; }); return n[0]||''; }
function cniLast_(d){ var n=(d.nights||[]).filter(function(x){ return x<=d.today; }); return n[n.length-1]||''; }
function cniMinName_(k){ var p=String(k||'').split('|'); return p.length===2 ? t(p[1]) : t('Not said'); }
function cniMinOptions_(){
  var out=[], seen={};
  (typeof mmOptions_==='function' ? mmOptions_() : []).forEach(function(o){ if(o.dept===BL_DEPT || String(o.min).charAt(0)==='@') return; var k=o.dept+'|'+o.min; if(!seen[k]){ seen[k]=1; out.push({ k:k, label:t(o.min) }); } });
  return out;
}
function cniHtml_(embed){
  var h='';
  if(!embed) h+='<button class="linkbtn" id="cniBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button><h2>🌙 '+esc(t('Community Night invites'))+'</h2>';
  h+='<div id="cniPage">';
  var d=S.cni.data;
  if(!d){ if(!S.cni.err) cniLoad_();
    return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.cni.err||t('Loading…'))+'</p>'+(S.cni.err ? '<button class="btn ghost" id="cniRetry">'+esc(t('Try again'))+'</button>' : '')+'</div></div>'; }
  var next=cniNext_(d);
  h+='<div class="card cniNext" id="cniNext"><p class="sub" style="margin:0 0 6px">'+esc(t('Who will you bring to Community Night?'))+'</p>'+
    (next ? '<b>'+esc(gpT('Next Community Night: {date} at {time}',{ date:rotaDayName_(next), time:(d.time||'')+(d.end ? '–'+d.end : '') }))+'</b>' : '')+
    (S.cni.form ? cniFormHtml_(d) : '<button class="btn" id="cniNew" style="margin-top:10px">＋ '+esc(t('I invited someone'))+'</button>')+'</div>';
  var tabs=[['mine','🙋 '+t('My invites')]].concat(d.door ? [['door','🚪 '+t('At the door')]] : [], [['res','📊 '+t('Results')]]);
  h+='<div class="campusSeg" id="cniTabs" style="max-width:none">'+tabs.map(function(x){ return '<button class="campusBtn'+(S.cni.tab===x[0]?' on':'')+'" data-cnitab="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>';
  if(S.cni.tab==='door' && d.door) h+=cniDoorHtml_(d);
  else if(S.cni.tab==='res') h+=cniResHtml_(d);
  else h+=cniMineHtml_(d);
  return h+'</div>';
}
function cniFormHtml_(d){
  var F=S.cni.form, nights=(d.nights||[]).filter(function(x){ return x>=orAddDays_(d.today,-14); }).slice(0,9), mins=cniMinOptions_();
  return '<div id="cniForm" style="margin-top:10px"><label class="f" for="cniNight">'+esc(t('Which Community Night?'))+'</label><select id="cniNight">'+nights.map(function(n){ return '<option value="'+n+'"'+(F.date===n?' selected':'')+'>'+esc(rotaDayName_(n))+(n===cniNext_(d) ? ' · '+esc(t('next')) : '')+'</option>'; }).join('')+'</select>'+
    '<label class="f">'+esc(t('How many people?'))+'</label><div class="cniStep"><button class="btn ghost" data-cnistep="-1" aria-label="'+esc(t('One fewer'))+'">−</button><b id="cniCount">'+F.count+'</b><button class="btn ghost" data-cnistep="1" aria-label="'+esc(t('One more'))+'">＋</button></div>'+
    '<label class="f" for="cniNames">'+esc(t('Their names (optional)'))+'</label><input type="text" id="cniNames" maxlength="200" value="'+esc(F.names)+'" placeholder="'+esc(t('e.g. Dara and his sister'))+'">'+
    (mins.length ? '<label class="f" for="cniMin">'+esc(t('Through which ministry?'))+'</label><select id="cniMin"><option value="">'+esc(t('Not said'))+'</option>'+mins.map(function(o){ return '<option value="'+esc(o.k)+'"'+(F.min===o.k?' selected':'')+'>'+esc(o.label)+'</option>'; }).join('')+'</select>' : '')+
    '<label class="f" for="cniNote">'+esc(t('Note (optional)'))+'</label><input type="text" id="cniNote" maxlength="300" value="'+esc(F.note)+'">'+
    '<div class="btnRow"><button class="btn" id="cniSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="cniCancel">'+esc(t('Cancel'))+'</button></div>'+
    (F.id ? '<button class="linkbtn" id="cniDel" style="color:var(--warm);padding-left:0">'+esc(t('Delete this invite'))+'</button>' : '')+'</div>';
}
function cniCameBtns_(x, attr){
  var opts=[[x.count,t('All came')]].concat(x.count>1 ? [[-1,t('Some came')]] : [], [[0,t('Didn’t come')]]);
  return '<div class="cniCame">'+opts.map(function(o){ var on=o[0]===-1 ? (x.came!=null && x.came>0 && x.came<x.count) : x.came===o[0];
    return '<button class="chip'+(on?' on':'')+'" '+attr+'="'+esc(x.id+'|'+o[0])+'">'+esc(o[1])+'</button>'; }).join('')+'</div>';
}
function cniMineHtml_(d){
  var mine=(d.inv||[]).filter(function(x){ return x.mine; }).sort(function(a,b){ return a.date<b.date ? 1 : -1; });
  if(!mine.length) return '<div class="card"><p class="sub" style="margin:0">'+esc(t('You haven’t invited anyone yet. Who could you bring?'))+'</p></div>';
  return mine.slice(0,30).map(function(x){
    var past=x.date<=d.today;
    return '<div class="card cniInv" data-cniinv="'+esc(x.id)+'"><div class="cniRow"><b>'+esc(rotaDayName_(x.date))+'</b><span>'+esc(gpT(x.count===1 ? '{n} person' : '{n} people',{ n:x.count }))+'</span></div>'+
      (x.names ? '<div>'+esc(x.names)+'</div>' : '')+'<div class="pmeta">'+esc(cniMinName_(x.min))+'</div>'+
      (past ? (x.came==null ? '<p class="sub" style="margin:6px 0 2px">'+esc(t('Did they come?'))+'</p>' : '<p class="sub" style="margin:6px 0 2px">'+esc(gpT('{n} of {m} came',{ n:x.came, m:x.count }))+'</p>')+cniCameBtns_(x, 'data-cnicame')
        : '<button class="linkbtn inline" data-cniedit="'+esc(x.id)+'">✏️ '+esc(t('Edit'))+'</button>')+'</div>';
  }).join('');
}
function cniDoorHtml_(d){
  var night=S.cni.night || cniLast_(d) || cniNext_(d), list=(d.inv||[]).filter(function(x){ return x.date===night; });
  var past=(d.nights||[]).filter(function(x){ return x<=orAddDays_(d.today,7); }).slice(-6).reverse();
  var h='<label class="f" for="cniDoorNight">'+esc(t('Which night?'))+'</label><select id="cniDoorNight">'+past.map(function(n){ return '<option value="'+n+'"'+(n===night?' selected':'')+'>'+esc(rotaDayName_(n))+'</option>'; }).join('')+'</select>';
  var inv=list.reduce(function(s,x){ return s+x.count; },0), came=list.reduce(function(s,x){ return s+(x.came||0); },0);
  h+='<p class="sub" id="cniDoorSum">'+esc(gpT('{n} people invited · {m} came',{ n:inv, m:came }))+'</p>';
  if(!list.length) h+='<div class="card"><p class="sub" style="margin:0">'+esc(t('Nobody has said they invited anyone to this night yet.'))+'</p></div>';
  h+=list.map(function(x){
    return '<div class="card cniInv" data-cnidoor="'+esc(x.id)+'"><div class="cniRow"><b>'+esc(x.names || gpT(x.count===1 ? '{n} person' : '{n} people',{ n:x.count }))+'</b><span>'+esc(gpT('invited by {name}',{ name:staffName_(x.by)||t('Someone who has left') }))+'</span></div>'+
      (x.note ? '<div class="pmeta">'+esc(x.note)+'</div>' : '')+(night<=d.today ? cniCameBtns_(x, 'data-cnicame') : '')+'</div>';
  }).join('');
  if(night<=d.today){
    var D=(d.doorLog||{})[night]||{};
    h+='<div class="card" id="cniGuests"><label class="f" for="cniTotalN">'+esc(t('Everyone who came that night'))+'</label><input type="number" id="cniTotalN" min="0" max="2000" inputmode="numeric" value="'+(D.total||'')+'">'+
      '<label class="f" for="cniSalvN">'+esc(t('People who said yes to Jesus'))+'</label><input type="number" id="cniSalvN" min="0" max="2000" inputmode="numeric" value="'+(D.salv||'')+'">'+
      '<label class="f" for="cniGuestN">'+esc(t('New guests who came with no invite'))+'</label><input type="number" id="cniGuestN" min="0" max="1000" inputmode="numeric" value="'+(D.guests||'')+'">'+
      '<label class="f" for="cniGuestNote">'+esc(t('Note (optional)'))+'</label><input type="text" id="cniGuestNote" maxlength="400" value="'+esc(D.note||'')+'">'+
      '<button class="btn" id="cniGuestSave">'+esc(t('Save'))+'</button></div>';
  }
  return h;
}
function cniQ_(iso){ return iso.slice(0,4)+'-Q'+(Math.floor((Number(iso.slice(5,7))-1)/3)+1); }
function cniResHtml_(d){
  var nights=(d.nights||[]).filter(function(x){ return x<=d.today; }).slice(-8).reverse(), q=cniQ_(d.today), byMin={}, tot={ inv:0, came:0, guests:0 };
  (d.inv||[]).forEach(function(x){ if(cniQ_(x.date)!==q || x.date>d.today) return; var m=byMin[x.min||'']=byMin[x.min||'']||{ inv:0, came:0 }; m.inv+=x.count; m.came+=(x.came||0); tot.inv+=x.count; tot.came+=(x.came||0); });
  Object.keys(d.doorLog||{}).forEach(function(k){ if(cniQ_(k)===q) tot.guests+=d.doorLog[k].guests||0; });
  var qLabel=q.replace(/^(\d{4})-(Q\d)$/, '$2 $1');
  var h='<div class="loTiles" id="cniTotals"><div class="loTile"><b>'+tot.inv+'</b><small>'+esc(t('Invited'))+'</small></div><div class="loTile"><b>'+tot.came+'</b><small>'+esc(t('Came'))+'</small></div><div class="loTile"><b>'+tot.guests+'</b><small>'+esc(t('New guests'))+'</small></div></div>'+
    '<p class="pmeta" style="margin:-4px 0 8px">'+esc(gpT('This quarter ({q})',{ q:qLabel }))+'</p>';
  h+='<h3 class="loH">'+esc(t('Night by night'))+'</h3><div class="card"><table class="loTable" id="cniNights"><tr><th></th><th>'+esc(t('Invited'))+'</th><th>'+esc(t('Came'))+'</th><th>'+esc(t('New guests'))+'</th></tr>'+
    nights.map(function(n){ var l=(d.inv||[]).filter(function(x){ return x.date===n; });
      return '<tr data-cninight="'+n+'"><td>'+esc(rotaDayName_(n))+'</td><td>'+l.reduce(function(s,x){ return s+x.count; },0)+'</td><td>'+l.reduce(function(s,x){ return s+(x.came||0); },0)+'</td><td>'+(((d.doorLog||{})[n]||{}).guests||0)+'</td></tr>'; }).join('')+'</table></div>';
  var keys=Object.keys(byMin).sort(function(a,b){ return byMin[b].inv-byMin[a].inv; });
  if(keys.length) h+='<h3 class="loH">'+esc(t('By ministry this quarter'))+'</h3><div class="card"><table class="loTable" id="cniByMin"><tr><th></th><th>'+esc(t('Invited'))+'</th><th>'+esc(t('Came'))+'</th></tr>'+
    keys.map(function(k){ return '<tr data-cnimin="'+esc(k)+'"><td>'+esc(cniMinName_(k))+'</td><td>'+byMin[k].inv+'</td><td>'+byMin[k].came+'</td></tr>'; }).join('')+'</table></div>';
  return h;
}
/* the bell: an invite whose night has come and that doesn't yet say who came */
function cniNotifItems_(){
  if(!S.me || S.student || S.guest || S.board) return [];
  var today=todayStr();
  return (S.cnInvMine||[]).filter(function(x){ return x.came==null && x.date<today && x.date>=orAddDays_(today,-7); }).map(function(x){
    return { when:orAddDays_(x.date,1), key:'cni|'+x.id, text:'🌙 '+gpT('Did {who} come to Community Night on {date}?',{ who:x.names || gpT(x.count===1 ? '{n} person' : '{n} people',{ n:x.count }), date:rotaDayName_(x.date) }),
      actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gocni="1">'+esc(t('Say who came'))+'</button>' };
  });
}
function bindCnInvite_(){
  document.querySelectorAll('[data-gocni]').forEach(function(b){ b.onclick=function(){ gpTap(); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); cniOpen_('mine'); }; });
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('cniBack', function(){ S.view='week'; render(); window.scrollTo(0,0); });
  if(!document.getElementById('cniPage')) return;
  on('cniRetry', function(){ S.cni.err=''; render(); });
  var d=S.cni.data; if(!d) return;
  var ERR={ bad_night:t('Pick a Community Night.'), bad_count:t('Say how many people.'), not_yet:t('That night hasn’t come yet.'), not_authorized:t('Only the Community Night team can change that.') };
  var fail=function(){ S.busy=false; showMsg(t('No connection — try again when you are online.')); render(); };
  var done=function(msg){ return function(r){ S.busy=false; if(r && r.ok){ cniTake_(r); if(msg) showMsg(msg); } else showMsg((r && ERR[r.err]) || t('Could not save')); render(); }; };
  document.querySelectorAll('[data-cnitab]').forEach(function(b){ b.onclick=function(){ gpTap(); S.cni.tab=b.getAttribute('data-cnitab'); render(); }; });
  on('cniNew', function(){ S.cni.form={ id:'', date:cniNext_(d), count:1, names:'', min:(S.me.dept && S.me.ministry && S.me.dept!==BL_DEPT) ? S.me.dept+'|'+S.me.ministry : '', note:'' }; render(); });
  document.querySelectorAll('[data-cniedit]').forEach(function(b){ b.onclick=function(){ var x=(d.inv||[]).filter(function(v){ return v.id===b.getAttribute('data-cniedit'); })[0]; if(!x) return;
    S.cni.form={ id:x.id, date:x.date, count:x.count, names:x.names||'', min:x.min||'', note:x.note||'' }; render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-cnicame]').forEach(function(b){ b.onclick=function(){ if(S.busy) return; var p=b.getAttribute('data-cnicame').split('|'), x=(d.inv||[]).filter(function(v){ return v.id===p[0]; })[0]; if(!x) return;
    var n=Number(p[1]);
    if(n===-1){ var a=gpAskText_(gpT('How many of the {m} came?',{ m:x.count }), String(Math.max(1, Math.floor(x.count/2)))); if(a==null) return; n=Math.round(Number(a)); if(!(n>=0)) return; }
    var sy=window.scrollY; S.busy=true; run('cnInvCame',[S.auth.user,S.auth.pin,S.me.campus,x.id,n], function(r){ done(t('Saved — thank you!'))(r); window.scrollTo(0,sy); }, fail); }; });
  var dn=document.getElementById('cniDoorNight'); if(dn) dn.onchange=function(){ S.cni.night=dn.value; render(); };
  on('cniGuestSave', function(){ if(S.busy) return; var night=(document.getElementById('cniDoorNight')||{}).value; S.busy=true;
    run('cnDoor',[S.auth.user,S.auth.pin,S.me.campus,night,{ guests:Number((document.getElementById('cniGuestN')||{}).value)||0, total:Number((document.getElementById('cniTotalN')||{}).value)||0, salv:Number((document.getElementById('cniSalvN')||{}).value)||0, note:(document.getElementById('cniGuestNote')||{}).value||'' }], done(t('Saved')), fail); });
  var F=S.cni.form; if(!F) return;
  var val=function(id){ var el=document.getElementById(id); return el ? el.value : ''; };
  var keep=function(){ F.date=val('cniNight')||F.date; F.names=val('cniNames'); if(document.getElementById('cniMin')) F.min=val('cniMin'); F.note=val('cniNote'); };
  document.querySelectorAll('[data-cnistep]').forEach(function(b){ b.onclick=function(){ keep(); F.count=Math.max(1, Math.min(30, F.count+Number(b.getAttribute('data-cnistep')))); render(); }; });
  on('cniCancel', function(){ S.cni.form=null; render(); });
  on('cniSave', function(){ if(S.busy) return; keep(); S.busy=true;
    run('cnInvite',[S.auth.user,S.auth.pin,S.me.campus,F.id||'',{ date:F.date, count:F.count, names:F.names, min:F.min, note:F.note }], function(r){ if(r && r.ok){ S.cni.form=null; S.cni.tab='mine'; if(typeof gpConfetti==='function' && !F.id) gpConfetti(); } done(F.id ? t('Saved') : t('Thank you for inviting them!'))(r); }, fail); });
  on('cniDel', function(){ if(S.busy) return; if(!gpAsk_(t('Delete this invite?'))) return; S.busy=true;
    run('cnInvite',[S.auth.user,S.auth.pin,S.me.campus,F.id,null], function(r){ if(r && r.ok) S.cni.form=null; done(t('Deleted'))(r); }, fail); });
}
