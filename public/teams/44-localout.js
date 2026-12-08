/* My YWAM GP — teams.html: local outreach, the campus's outreach calendar (Dec 2026, Uriah).
   "Mobilize our outreach teams to be doing and carrying a lot of the evangelism and local outreach … parks … local churches …
   high schools and colleges … English corners … game nights … use our base as a ministry hub."
   One page, loHtml_(embed): every outreach going out into the city in the weeks ahead, day by day — what, when, where, who leads,
   who is going (staff, visiting teams, schools) and how many are still needed. Anyone on staff signs themselves up ("I'll go");
   those who run it (Evangelism, Outreach Teams, admins — the server's loCanEdit_) add and change outreaches, put a team or a
   school on a day (which then shows on that team's schedule, in its portal and GP app) or someone else, and skip a day of a
   repeating one. Where: ☰ → Operations → Local outreach (everyone), and a tool on Evangelism's and Outreach Teams' My Ministry
   (localout). The boot's `localOut` (S.localOut) = the next 45 days (counts) and the days I'm going: the bell and the Calendar.
   Server: localOutBoard / localOutSave / localOutSign (api.js "Local outreach"). */
S.lo=S.lo||{ data:null, err:'', loading:false, form:null, later:false };
S.localOut=S.localOut||null;
var LO_KINDS=[['park','🌳','Park'],['school','🏫','High school or college'],['english','🗣️','English corner'],['games','🎲','Game night'],
  ['sport','⚽','Sports'],['church','⛪','Local church'],['visit','🏠','Home visits'],['other','📍','Other']];
var LO_SCHOOL_NAMES={ dts:'DTS', dbs:'DBS', bcs:'BCS', sms:'SMS' };
var LO_WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function loKind_(k){ for(var i=0;i<LO_KINDS.length;i++) if(LO_KINDS[i][0]===k) return LO_KINDS[i]; return LO_KINDS[LO_KINDS.length-1]; }
function loLoad_(){
  if(S.lo.loading) return; S.lo.loading=true; S.lo.err='';
  run('localOutBoard',[S.auth.user,S.auth.pin,S.me.campus],function(d){ S.lo.loading=false; if(d && d.ok) loTake_(d); else S.lo.err=t('Could not load'); render(); },
    function(){ S.lo.loading=false; S.lo.err=t('Could not load'); render(); });
}
/* an answer from the server: the page's data, and the boot's glance worked out again so the bell and Calendar follow */
function loTake_(d){
  S.lo.data=d;
  var today=d.today||todayStr(), end=orAddDays_(today,45), soon=[], mine=[];
  (d.events||[]).forEach(function(ev){ orOccur_(ev, today, end).forEach(function(day){
    var l=(d.sign||{})[ev.id+'|'+day]||[];
    var row={ id:ev.id, date:day, from:ev.from, to:ev.to, title:ev.title, kind:ev.kind, place:ev.place||'', need:ev.need||0,
      n:l.filter(function(x){ return x.id; }).length, teams:l.filter(function(x){ return x.trip; }).length, schools:l.filter(function(x){ return x.school; }).length };
    soon.push(row);
    if(l.some(function(x){ return x.id===S.me.id; }) || ev.lead===S.me.id) mine.push(Object.assign({ lead:ev.lead===S.me.id }, row));
  }); });
  var by=function(a,b){ return a.date<b.date ? -1 : a.date>b.date ? 1 : a.from<b.from ? -1 : 1; };
  S.localOut={ can:d.canEdit, soon:soon.sort(by), mine:mine.sort(by) };
}
function loOpen_(){ S.view='localout'; S.lo.form=null; S.lo.data=null; render(); window.scrollTo(0,0); }
function loWhoName_(x, d){
  if(x.id) return staffName_(x.id) || t('Someone who has left');
  if(x.school) return '🎓 '+(LO_SCHOOL_NAMES[x.school]||x.school);
  if(x.trip){ var tr=(d.trips||[]).filter(function(r){ return r.id===x.trip; })[0]; return '🌏 '+(tr ? tr.name : t('A team')); }
  return '';
}
function loHtml_(embed){
  var h='';
  if(!embed) h+='<button class="linkbtn" id="loBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button><h2>📍 '+esc(t('Local outreach'))+'</h2>';
  h+='<div id="loPage">';
  var d=S.lo.data;
  if(!d){ if(!S.lo.err) loLoad_();
    return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.lo.err||t('Loading…'))+'</p>'+(S.lo.err ? '<button class="btn ghost" id="loRetry">'+esc(t('Try again'))+'</button>' : '')+'</div></div>'; }
  h+='<p class="sub">'+esc(t('Where we are going out into the city: parks, schools and colleges, English corners, game nights and local churches. Pick one and go!'))+'</p>';
  if(d.canEdit){
    if(S.lo.form) return h+loFormHtml_(d)+'</div>';
    h+='<button class="btn" id="loNew">＋ '+esc(t('New outreach'))+'</button>';
  }
  var today=d.today||todayStr(), end=orAddDays_(today, S.lo.later ? 90 : 27), occ=[];
  (d.events||[]).forEach(function(ev){ orOccur_(ev, today, end).forEach(function(day){ occ.push({ ev:ev, date:day }); }); });
  occ.sort(function(a,b){ return a.date<b.date ? -1 : a.date>b.date ? 1 : a.ev.from<b.ev.from ? -1 : 1; });
  if(!occ.length) h+='<div class="card" id="loEmpty"><p class="sub" style="margin:0">'+esc(d.canEdit ? t('Nothing planned yet — add the first outreach.') : t('Nothing planned yet. Evangelism will put the outreaches here.'))+'</p></div>';
  var last='';
  occ.forEach(function(o){
    if(o.date!==last){ last=o.date; h+='<div class="loDay" data-loday="'+o.date+'">'+esc(rotaDayName_(o.date))+(o.date===today ? ' · '+esc(t('Today')) : '')+'</div>'; }
    h+=loCardHtml_(d, o.ev, o.date);
  });
  h+='<button class="linkbtn" id="loLater" style="padding-left:0">'+esc(S.lo.later ? t('Show the next four weeks') : t('Show the next three months'))+'</button>';
  return h+'</div>';
}
function loCardHtml_(d, ev, day){
  var K=loKind_(ev.kind), l=(d.sign||{})[ev.id+'|'+day]||[], ppl=l.filter(function(x){ return x.id; }), groups=l.filter(function(x){ return !x.id; });
  var me=ppl.some(function(x){ return x.id===S.me.id; }), key=ev.id+'|'+day;
  var h='<div class="card loCard" data-loocc="'+esc(key)+'"><div class="loHead"><span class="loIcon" aria-hidden="true">'+K[1]+'</span><div class="loWhat"><b>'+esc(ev.title)+'</b>'+
    '<small>'+esc(ev.from+'–'+ev.to)+(ev.place ? ' · 📍 '+esc(ev.place) : '')+' · '+esc(t(K[2]))+(ev.freq!=='none' ? ' · 🔁' : '')+'</small></div></div>';
  if(ev.lead) h+='<div class="loLine">👑 '+esc(gpT('Led by {name}',{ name:staffName_(ev.lead) || t('Someone who has left') }))+'</div>';
  if(ev.note) h+='<p class="hint" style="margin:4px 0">'+esc(ev.note)+'</p>';
  var count=ppl.length, need=ev.need||0;
  h+='<div class="loLine loCount" data-locount="'+esc(key)+'">'+esc(need ? gpT('{n} of {need} going',{ n:count, need:need }) : gpT('{n} going',{ n:count }))+
    (need && count<need ? ' · <span class="rotaNeed">'+esc(gpT('{n} more needed',{ n:need-count }))+'</span>' : '')+'</div>';
  if(l.length) h+='<div class="rotaChips loChips">'+ppl.concat(groups).map(function(x){
    var rm=d.canEdit ? '<button aria-label="'+esc(t('Remove'))+'" data-lorm="'+esc(key+'|'+(x.id ? 'id:'+x.id : x.trip ? 'trip:'+x.trip : 'school:'+x.school))+'">×</button>' : '';
    return '<span class="rotaChip'+(x.id ? '' : ' loGroup')+'">'+esc(loWhoName_(x, d))+rm+'</span>'; }).join('')+'</div>';
  h+='<div class="btnRow loBtns"><button class="btn'+(me?' ghost':'')+'" data-lome="'+esc(key)+'" aria-pressed="'+me+'">'+esc(me ? t('I’m going ✓ · tap to cancel') : t('I’ll go'))+'</button></div>';
  if(d.canEdit){
    var trips=(d.trips||[]).filter(function(r){ return r.from<=day && r.to>=day && !l.some(function(x){ return x.trip===r.id; }); });
    var schools=(d.schools||[]).filter(function(s){ return !l.some(function(x){ return x.school===s; }); });
    var staff=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus && p.name && !l.some(function(x){ return x.id===p.id; }); }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
    h+='<div class="loEdit"><select data-logroup="'+esc(key)+'" aria-label="'+esc(t('Add a team, a school or someone'))+'"><option value="">'+esc(t('Add a team, a school or someone…'))+'</option>'+
      (trips.length ? '<optgroup label="'+esc(t('Teams here that day'))+'">'+trips.map(function(r){ return '<option value="trip:'+esc(r.id)+'">🌏 '+esc(r.name)+(r.size ? ' ('+r.size+')' : '')+'</option>'; }).join('')+'</optgroup>' : '')+
      (schools.length ? '<optgroup label="'+esc(t('Schools'))+'">'+schools.map(function(s){ return '<option value="school:'+s+'">🎓 '+esc(LO_SCHOOL_NAMES[s]||s)+'</option>'; }).join('')+'</optgroup>' : '')+
      (staff.length ? '<optgroup label="'+esc(t('Staff'))+'">'+staff.map(function(p){ return '<option value="id:'+esc(p.id)+'">'+esc(p.name)+'</option>'; }).join('')+'</optgroup>' : '')+
      '</select><div class="loEditBtns"><button class="linkbtn inline" data-loedit="'+esc(ev.id)+'">✏️ '+esc(t('Edit'))+'</button>'+
      (ev.freq!=='none' ? '<button class="linkbtn inline" data-loskip="'+esc(key)+'">'+esc(t('Not this day'))+'</button>' : '')+'</div></div>';
  }
  return h+'</div>';
}
function loFormHtml_(d){
  var F=S.lo.form, staff=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus && p.name; }).sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
  var h='<div class="card" id="loForm"><h3 style="margin-top:0">'+esc(F.id ? t('Change this outreach') : t('New outreach'))+'</h3>'+
    '<label class="f" for="loTitle">'+esc(t('What is it?'))+'</label><input type="text" id="loTitle" maxlength="80" value="'+esc(F.title)+'" placeholder="'+esc(t('e.g. English corner at the night market'))+'">'+
    '<label class="f">'+esc(t('Kind'))+'</label><div class="rotaChips">'+LO_KINDS.map(function(k){ return '<button type="button" class="chip'+(F.kind===k[0]?' on':'')+'" data-lokind="'+k[0]+'">'+k[1]+' '+esc(t(k[2]))+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="loPlace">'+esc(t('Where?'))+'</label><input type="text" id="loPlace" maxlength="120" value="'+esc(F.place)+'">'+
    '<div class="dateRow"><div><label class="f" for="loDate">'+esc(t('Day'))+'</label><input type="date" id="loDate" value="'+esc(F.date)+'"></div>'+
    '<div><label class="f" for="loFrom">'+esc(t('From'))+'</label><input type="time" id="loFrom" value="'+esc(F.from)+'"></div>'+
    '<div><label class="f" for="loTo">'+esc(t('To'))+'</label><input type="time" id="loTo" value="'+esc(F.to)+'"></div></div>'+
    '<label class="f" for="loFreq">'+esc(t('Repeats'))+'</label><select id="loFreq"><option value="none"'+(F.freq==='none'?' selected':'')+'>'+esc(t('Just once'))+'</option><option value="weekly"'+(F.freq==='weekly'?' selected':'')+'>'+esc(t('Every week'))+'</option></select>';
  if(F.freq==='weekly') h+='<div class="rotaChips" id="loDays">'+LO_WD.map(function(n, i){ return '<button type="button" class="chip'+(F.days.indexOf(i)>-1?' on':'')+'" data-lowd="'+i+'">'+esc(t(n))+'</button>'; }).join('')+'</div>'+
    '<label class="f" for="loUntil">'+esc(t('Until'))+'</label><input type="date" id="loUntil" value="'+esc(F.until)+'">';
  h+='<label class="f" for="loLead">'+esc(t('Who leads it?'))+'</label><select id="loLead"><option value="">'+esc(t('Nobody yet'))+'</option>'+staff.map(function(p){ return '<option value="'+esc(p.id)+'"'+(F.lead===p.id?' selected':'')+'>'+esc(p.name)+'</option>'; }).join('')+'</select>'+
    '<label class="f" for="loNeed">'+esc(t('How many people do you need? (optional)'))+'</label><input type="number" id="loNeed" min="0" max="99" inputmode="numeric" value="'+esc(F.need ? String(F.need) : '')+'">'+
    '<label class="f" for="loNote">'+esc(t('Note (optional)'))+'</label><textarea id="loNote" rows="2" maxlength="400">'+esc(F.note)+'</textarea>'+
    '<div class="btnRow"><button class="btn" id="loSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="loCancel">'+esc(t('Cancel'))+'</button></div>'+
    (F.id ? '<button class="linkbtn" id="loDel" style="color:var(--warm);padding-left:0">'+esc(t('Delete this outreach'))+'</button>' : '');
  return h+'</div>';
}
function loFormFrom_(ev){
  var today=(S.lo.data && S.lo.data.today)||todayStr();
  if(!ev) return { id:'', title:'', kind:'park', place:'', date:today, from:'16:00', to:'18:00', freq:'none', days:[], until:'', lead:'', need:0, note:'', skip:[] };
  return { id:ev.id, title:ev.title, kind:ev.kind, place:ev.place||'', date:ev.date, from:ev.from, to:ev.to, freq:ev.freq==='weekly' ? 'weekly' : 'none', days:(ev.days||[]).slice(),
    until:ev.until||'', lead:ev.lead||'', need:ev.need||0, note:ev.note||'', skip:(ev.skip||[]).slice() };
}
function loEvRec_(F){ return { title:F.title, kind:F.kind, place:F.place, date:F.date, from:F.from, to:F.to, freq:F.freq, days:F.days, until:F.until, lead:F.lead, need:F.need, note:F.note, skip:F.skip }; }
/* the bell: an outreach I'm going to or leading, from two days before */
function loNotifItems_(){
  var L=S.localOut; if(!L || !L.mine || S.student || S.guest || S.board) return [];
  var today=todayStr();
  return L.mine.filter(function(x){ return x.date>=today && x.date<=orAddDays_(today,2); }).map(function(x){
    return { when:orAddDays_(x.date,-2)<today ? today : orAddDays_(x.date,-2), key:'lo|'+x.id+'|'+x.date,
      text:loKind_(x.kind)[1]+' '+gpT(x.lead ? 'You lead {what} on {date} at {time}' : 'You’re going to {what} on {date} at {time}',{ what:x.title, date:rotaDayName_(x.date), time:x.from })+(x.place ? ' · '+x.place : ''),
      actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-golo="1">'+esc(t('Open'))+'</button>' };
  });
}
/* the Calendar: every local outreach of the campus */
function loCalEvents_(from, to){
  var L=S.localOut; if(!L || !L.soon || S.student) return [];
  return L.soon.filter(function(x){ return x.date>=from && x.date<=to; }).map(function(x){
    return { cal:'localout', calName:t('Local outreach'), color:'mint', title:loKind_(x.kind)[1]+' '+x.title, where:x.place||'', notes:'', date:x.date, time:x.from, endTime:x.to, allDay:false, endDate:'' };
  });
}
function bindLocalOut_(){
  document.querySelectorAll('[data-golo]').forEach(function(b){ b.onclick=function(){ gpTap(); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); loOpen_(); }; });
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('loBack', function(){ S.view='week'; render(); window.scrollTo(0,0); });
  if(!document.getElementById('loPage')) return;
  on('loRetry', function(){ S.lo.err=''; render(); });
  var d=S.lo.data; if(!d) return;
  var fail=function(){ S.busy=false; showMsg(t('No connection — try again when you are online.')); render(); };
  var ERR={ not_here:t('That team isn’t here that day.'), full:t('That day is full.'), no_title:t('Say what it is.'), bad_time:t('Pick the day and a time that ends after it starts.'),
    not_authorized:t('Only Evangelism and Outreach Teams can change this.'), too_many:t('That’s plenty of outreaches — delete an old one first.') };
  var done=function(msg){ return function(r){ S.busy=false; if(r && r.ok){ loTake_(r); if(msg) showMsg(msg); } else showMsg((r && ERR[r.err]) || t('Could not save')); render(); }; };
  var y=function(){ return window.scrollY; };
  var sign=function(key, who, onOff, msg){ if(S.busy) return; var p=key.split('|'), sy=y(); S.busy=true;
    run('localOutSign',[S.auth.user,S.auth.pin,S.me.campus,p[0],p[1],who,onOff], function(r){ done(msg)(r); window.scrollTo(0,sy); }, fail); };
  document.querySelectorAll('[data-lome]').forEach(function(b){ b.onclick=function(){ gpTap(); var k=b.getAttribute('data-lome'); sign(k, { me:true }, b.getAttribute('aria-pressed')!=='true', b.getAttribute('aria-pressed')!=='true' ? t('See you there!') : ''); }; });
  document.querySelectorAll('[data-lorm]').forEach(function(b){ b.onclick=function(){ var v=b.getAttribute('data-lorm').split('|'), w=v[2].split(':'), who={}; who[w[0]]=w.slice(1).join(':'); sign(v[0]+'|'+v[1], who, false); }; });
  document.querySelectorAll('[data-logroup]').forEach(function(sel){ sel.onchange=function(){ if(!sel.value) return; var w=sel.value.split(':'), who={}; who[w[0]]=w.slice(1).join(':'); sign(sel.getAttribute('data-logroup'), who, true, t('Added')); }; });
  document.querySelectorAll('[data-loskip]').forEach(function(b){ b.onclick=function(){
    var p=b.getAttribute('data-loskip').split('|'), ev=(d.events||[]).filter(function(e){ return e.id===p[0]; })[0]; if(!ev || S.busy) return;
    if(!gpAsk_(gpT('Take {what} off {date}? Anyone going that day comes off too.',{ what:ev.title, date:rotaDayName_(p[1]) }))) return;
    var F=loFormFrom_(ev); if(F.skip.indexOf(p[1])<0) F.skip.push(p[1]); S.busy=true;
    run('localOutSave',[S.auth.user,S.auth.pin,S.me.campus,ev.id,loEvRec_(F)], done(t('Saved')), fail); }; });
  on('loLater', function(){ S.lo.later=!S.lo.later; render(); });
  on('loNew', function(){ S.lo.form=loFormFrom_(null); render(); });
  document.querySelectorAll('[data-loedit]').forEach(function(b){ b.onclick=function(){ var ev=(d.events||[]).filter(function(e){ return e.id===b.getAttribute('data-loedit'); })[0]; if(!ev) return; S.lo.form=loFormFrom_(ev); render(); window.scrollTo(0,0); }; });
  var F=S.lo.form; if(!F) return;
  var val=function(id){ var el=document.getElementById(id); return el ? el.value : ''; };
  var keep=function(){ F.title=val('loTitle'); F.place=val('loPlace'); F.date=val('loDate')||F.date; F.from=val('loFrom')||F.from; F.to=val('loTo')||F.to;
    F.freq=val('loFreq')||F.freq; if(document.getElementById('loUntil')) F.until=val('loUntil'); F.lead=val('loLead'); F.need=Number(val('loNeed'))||0; F.note=val('loNote'); };
  document.querySelectorAll('[data-lokind]').forEach(function(b){ b.onclick=function(){ keep(); F.kind=b.getAttribute('data-lokind'); render(); }; });
  document.querySelectorAll('[data-lowd]').forEach(function(b){ b.onclick=function(){ keep(); var n=Number(b.getAttribute('data-lowd')), i=F.days.indexOf(n); if(i>-1) F.days.splice(i,1); else F.days.push(n); render(); }; });
  var fq=document.getElementById('loFreq'); if(fq) fq.onchange=function(){ keep(); if(F.freq==='weekly' && !F.days.length) F.days=[orWd_(F.date)]; render(); };
  on('loCancel', function(){ S.lo.form=null; render(); });
  on('loSave', function(){ if(S.busy) return; keep();
    if(!F.title.trim()){ showMsg(ERR.no_title); return; }
    if(!F.date || !F.from || !F.to || F.to<=F.from){ showMsg(ERR.bad_time); return; }
    S.busy=true; run('localOutSave',[S.auth.user,S.auth.pin,S.me.campus,F.id||'',loEvRec_(F)], function(r){ if(r && r.ok) S.lo.form=null; done(t('Saved'))(r); }, fail); });
  on('loDel', function(){ if(S.busy) return; if(!gpAsk_(t('Delete this outreach? Everyone signed up comes off too.'))) return; S.busy=true;
    run('localOutSave',[S.auth.user,S.auth.pin,S.me.campus,F.id,null], function(r){ if(r && r.ok) S.lo.form=null; done(t('Deleted'))(r); }, fail); });
}
