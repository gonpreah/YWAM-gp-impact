/* ==================== The Cafe's events, and who will join (Dec 2026, Andrew) ====================
   "When the cafe is hosting an event, it will show up in the teams gp app that they are hosting an event and whether or not they will
   join. and same goes for the app for the staff."
   - The cafe team plans them on the Cafe's Today (cevPlanHtml_, #cevPlan): each coming event with how many are joining and who
     (#cevWho_<id>), ＋ Plan an event (#cevNew → #cevForm: #cevDate, #cevFrom, #cevTo, [data-cevkind] game / music / other, #cevName,
     #cevNote, #cevSave, #cevDel). Server: api.js cafeEventPlan / cafeEventRsvp / cafeEventsGet; blob cafeEvents:<campus>.
   - Staff: a card on My Home (cevCardHtml_('staff'), #cevHome) while there is an event in the next 30 days — the boot's
     `cafeEvents` (S.cafeEv) — with I'll join / Not this time ([data-cevrsvp="id|1|0"]), a tap again takes the answer back.
   - A team on the base: the same card on its app's Home (cevCardHtml_('team'), from the team boot's `cafeEvents`, S.tapp.cafeEvents),
     answered through teamCall with their team's name. */
var CEV_KIND={ game:['🎲','Game night'], music:['🎤','Music / open mic'], other:['☕','Event'] };
function cevList_(mode){ return mode==='team' ? ((S.tapp && S.tapp.cafeEvents) || []) : ((S.cafeEv && S.cafeEv.events) || []); }
function cevWhen_(e){ var d=e.date===todayStr() ? t('Today') : fmtDateNice_(e.date); return d+' · '+e.from+(e.to ? '–'+e.to : ''); }
function cevCardHtml_(mode){
  var list=cevList_(mode).slice(0, 3); if(!list.length) return '';
  var ro=mode==='team' && S.tappPreview;
  return '<div class="card cevCard" id="cevHome"><b class="cevHead">☕ '+esc(t('Coming up at the Cafe'))+'</b>'+list.map(function(e){
    var k=CEV_KIND[e.kind]||CEV_KIND.other;
    return '<div class="cevRow" data-cevrow="'+esc(e.id)+'"><span class="cevIc" aria-hidden="true">'+k[0]+'</span><span class="cevMain"><b>'+esc(e.name)+'</b>'+
      '<small>'+esc(cevWhen_(e))+' · '+esc(t(k[1]))+'</small>'+(e.note ? '<small>'+esc(e.note)+'</small>' : '')+
      '<small class="cevGoing">'+esc(e.yes===1 ? t('1 person is joining') : gpT('{n} people are joining',{n:e.yes}))+'</small>'+
      (ro ? '' : '<span class="cevBtns"><button type="button" class="chip cevYes'+(e.mine===true?' on':'')+'" data-cevrsvp="'+esc(e.id)+'|1" aria-pressed="'+(e.mine===true)+'">'+(e.mine===true ? '✓ ' : '')+esc(t('I’ll join'))+'</button>'+
        '<button type="button" class="chip cevNo'+(e.mine===false?' on':'')+'" data-cevrsvp="'+esc(e.id)+'|0" aria-pressed="'+(e.mine===false)+'">'+esc(t('Not this time'))+'</button></span>')+'</span></div>'; }).join('')+'</div>';
}
/* the cafe team's planner, at the foot of the Cafe's Today */
function cevPlanHtml_(){
  var E=S.cafeEv; if(!E || !E.can) return '';
  var F=S.cevForm, h='<div class="card cevPlan" id="cevPlan"><b class="cevHead">🎉 '+esc(t('Our events'))+'</b><p class="hint" style="margin:2px 0 8px">'+esc(t('Planned here, they show on every staff member’s and every team’s app, who can say if they’ll join.'))+'</p>';
  h+=(E.events||[]).length ? (E.events||[]).map(function(e){ var k=CEV_KIND[e.kind]||CEV_KIND.other;
    if(F && F.id===e.id) return cevFormHtml_(F);
    return '<div class="cevRow" data-cevplanrow="'+esc(e.id)+'"><span class="cevIc" aria-hidden="true">'+k[0]+'</span><span class="cevMain"><b>'+esc(e.name)+'</b><small>'+esc(cevWhen_(e))+'</small>'+
      '<small class="cevGoing">✅ '+e.yes+' · 🚫 '+e.no+'</small>'+
      ((e.who||[]).length ? '<details class="cevWho" id="cevWho_'+esc(e.id)+'"><summary>'+esc(t('Who answered'))+'</summary>'+(e.who||[]).map(function(w){ return '<div>'+(w.yes ? '✅ ' : '🚫 ')+esc(w.name)+(w.team ? ' <small>· 🌏 '+esc(w.team)+'</small>' : '')+'</div>'; }).join('')+'</details>' : '')+
      '</span><button type="button" class="linkbtn" data-cevedit="'+esc(e.id)+'">'+esc(t('Edit'))+'</button></div>'; }).join('') : '<p class="hint">'+esc(t('No events planned in the next 30 days.'))+'</p>';
  if(F && !F.id) h+=cevFormHtml_(F); else if(!F) h+='<button type="button" class="btn ghost small" id="cevNew">＋ '+esc(t('Plan an event'))+'</button>';
  return h+'</div>';
}
function cevFormHtml_(F){
  return '<div class="cevForm" id="cevForm"><label class="f" for="cevName">'+esc(t('What is it?'))+'</label><input id="cevName" maxlength="60" value="'+esc(F.name||'')+'" placeholder="'+esc(t('e.g. Game night, Open mic'))+'">'+
    '<div class="chips">'+['game','music','other'].map(function(k){ return '<button type="button" class="chip'+(F.kind===k?' on':'')+'" data-cevkind="'+k+'">'+CEV_KIND[k][0]+' '+esc(t(CEV_KIND[k][1]))+'</button>'; }).join('')+'</div>'+
    '<div class="orTwo"><label class="f">'+esc(t('Day'))+'<input type="date" id="cevDate" value="'+esc(F.date||'')+'" min="'+esc(todayStr())+'"></label>'+
    '<label class="f">'+esc(t('From'))+'<input type="time" id="cevFrom" value="'+esc(F.from||'18:30')+'"></label><label class="f">'+esc(t('To'))+'<input type="time" id="cevTo" value="'+esc(F.to||'')+'"></label></div>'+
    '<label class="f" for="cevNote">'+esc(t('A note (optional)'))+'</label><input id="cevNote" maxlength="300" value="'+esc(F.note||'')+'">'+
    '<div class="srqSave"><button class="btn" id="cevSave">'+esc(t('Save'))+'</button><button class="linkbtn" id="cevCancel">'+esc(t('Cancel'))+'</button>'+(F.id ? '<button class="linkbtn danger" id="cevDel">'+esc(t('Remove'))+'</button>' : '')+'</div></div>';
}
var CEV_ERR={ no_name:'Give the event a name.', bad_date:'Pick a day from today on.', bad_time:'The end has to be after the start.', too_many:'That is as many as it can hold.' };
function bindCafeEv_(){
  var team=!!S.teamApp;
  document.querySelectorAll('[data-cevrsvp]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-cevrsvp').split('|'), e=cevList_(team ? 'team' : 'staff').filter(function(x){ return x.id===p[0]; })[0]; if(!e || S.busy) return;
    var yes=p[1]==='1', val=(e.mine===yes) ? null : yes; gpTap(); S.busy=true;
    var fn=team ? 'cafeEventRsvp' : 'cafeEventRsvp';
    run(fn,[S.auth.user,S.auth.pin,p[0],val],function(d){ S.busy=false;
      if(d && d.ok){ if(team){ S.tapp.cafeEvents=d.cafeEvents||[]; } else S.cafeEv=d; if(val===true && typeof gpConfetti==='function') gpConfetti(); showMsg(val===true ? t('See you there!') : val===false ? t('Thanks for letting them know') : t('Answer taken back')); render(); }
      else showMsg(t('Could not save — try again.')); }, function(){ S.busy=false; showMsg(t('Could not save — try again.')); }); }; });
  if(!document.getElementById('cevPlan')) return;
  var keep=function(){ var F=S.cevForm; if(!F) return; ['name','date','from','to','note'].forEach(function(k){ var el=document.getElementById('cev'+k.charAt(0).toUpperCase()+k.slice(1)); if(el) F[k]=el.value; }); };
  var nw=document.getElementById('cevNew'); if(nw) nw.onclick=function(){ S.cevForm={ id:'', kind:'game', date:todayStr(), from:'18:30', to:'20:30', name:'', note:'' }; render(); var n=document.getElementById('cevName'); if(n) n.focus(); };
  document.querySelectorAll('[data-cevedit]').forEach(function(b){ b.onclick=function(){ var e=(S.cafeEv.events||[]).filter(function(x){ return x.id===b.getAttribute('data-cevedit'); })[0]; if(!e) return; S.cevForm=Object.assign({}, e); render(); }; });
  document.querySelectorAll('[data-cevkind]').forEach(function(b){ b.onclick=function(){ keep(); S.cevForm.kind=b.getAttribute('data-cevkind'); render(); }; });
  var cc=document.getElementById('cevCancel'); if(cc) cc.onclick=function(){ S.cevForm=null; render(); };
  var send=function(rec){ var F=S.cevForm; if(S.busy) return; S.busy=true;
    run('cafeEventPlan',[S.auth.user,S.auth.pin,F.id||'',rec],function(d){ S.busy=false; if(d && d.ok){ S.cafeEv=d; S.cevForm=null; showMsg(rec ? t('Saved — everyone can see it now') : t('Removed')); render(); } else showMsg(t(CEV_ERR[d && d.err] || 'Could not save — try again.')); },
      function(){ S.busy=false; showMsg(t('Could not save — try again.')); }); };
  var sv=document.getElementById('cevSave'); if(sv) sv.onclick=function(){ keep(); var F=S.cevForm; send({ date:F.date, from:F.from, to:F.to, kind:F.kind, name:F.name, note:F.note }); };
  var dl=document.getElementById('cevDel'); if(dl) dl.onclick=function(){ if(!gpAsk_(t('Remove this event? The answers go with it.'))) return; send(null); };
}
