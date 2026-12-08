/* My YWAM GP — teams.html: two rotas (Dec 2026, Uriah).
   "Their rota needs to be community night schedule … the community night jobs is kids ministry, welcome team, worship team, MC,
   speaker" — and "the Friday morning staff development … the international … and the national campus director's job … pick the
   Friday morning staff development plan for the quarter … pick the person, pick the topics."
   - 🌙 Community Night ('cn'): a tool on Leadership Development › Community Night and › Evangelism (Our tools → cnrota), a tab
     on the Leadership Development director's leadership row, and ☰ → Community Night rota for everyone to read.
   - 📚 Friday staff development ('sd'): a tab on the International and National Campus Directors' leadership rows (sdev), one
     quarter at a time, with the quarter's theme.
   One page, rotaHtml_(kind): the dates (the rota's weekday — the next eight nights, or the quarter's Fridays), each with who does
   each job; a tap opens the date to fill: people from the campus (or a name typed), a topic, a note, "Not on this week". The
   editors (the server's rotaCanEdit_) also set the weekday, the time and the jobs. Server: getRota / rotaSaveDate /
   rotaSaveSettings / rotaSaveQuarter (api.js "Rotas"); the boot's `rota` = the dates in the next eight days I'm on (the bell). */
S.rota={}; S.rotaErr={}; S.rotaOpen=null; S.rotaDraft=null; S.rotaSet=null; S.rotaQ=null; S.rotaMine=S.rotaMine||[]; S.rotaKind='cn';
var ROTA_INFO={
  cn:{ icon:'🌙', title:'Community Night rota', sub:'Who does each job at Community Night: kids ministry, welcome team, worship team, MC and the speaker.', off:'No Community Night this week' },
  sd:{ icon:'📚', title:'Friday staff development', sub:'The Friday morning staff development for the quarter: who leads, and the topic each week.', off:'No staff development this week' }
};
/* "18:15–19:30", or just "18:15" with no end time */
function rotaHours_(R){ return R ? (R.time||'')+(R.end ? '–'+R.end : '') : ''; }
var ROTA_DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function rotaLoad_(kind){
  if(S.rota['_l'+kind]) return; S.rota['_l'+kind]=true; S.rotaErr[kind]='';
  run('getRota',[S.auth.user,S.auth.pin,kind,S.me.campus],function(d){ S.rota['_l'+kind]=false; if(d && d.ok) S.rota[kind]=d; else S.rotaErr[kind]=t('Could not load'); render(); },
    function(){ S.rota['_l'+kind]=false; S.rotaErr[kind]=t('Could not load'); render(); });
}
function rotaAdd_(iso, n){ var d=new Date(iso+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function rotaDow_(iso){ return new Date(iso+'T12:00:00Z').getUTCDay(); }
function rotaDayName_(iso){ return t(ROTA_DAYS[rotaDow_(iso)].slice(0,3))+' '+Number(iso.slice(8,10))+' '+t(MONTH_SHORT[Number(iso.slice(5,7))-1]); }
function rotaQOf_(iso){ return iso.slice(0,4)+'-Q'+(Math.floor((Number(iso.slice(5,7))-1)/3)+1); }
function rotaQNext_(q){ var y=Number(q.slice(0,4)), n=Number(q.slice(6)); return n===4 ? (y+1)+'-Q1' : y+'-Q'+(n+1); }
function rotaQName_(q){ return 'Q'+q.slice(6)+' '+q.slice(0,4); }
/* the dates on the page: Community Night — the next eight on its weekday (and any other day already filled from today);
   staff development — every week of the quarter picked */
function rotaDates_(kind, R){
  var today=R.today||todayStr(), out=[], seen={};
  if(kind==='sd'){
    var q=S.rotaQ || rotaQOf_(today), y=Number(q.slice(0,4)), m0=(Number(q.slice(6))-1)*3;
    var first=y+'-'+('0'+(m0+1)).slice(-2)+'-01', last=rotaAdd_((m0+3===12 ? (y+1)+'-01' : y+'-'+('0'+(m0+4)).slice(-2))+'-01', -1);
    for(var d=first; d<=last; d=rotaAdd_(d,1)) if(rotaDow_(d)===R.day){ out.push(d); seen[d]=1; }
    Object.keys(R.dates||{}).forEach(function(k){ if(k>=first && k<=last && !seen[k]){ out.push(k); seen[k]=1; } });
  } else {
    var d0=today; while(rotaDow_(d0)!==R.day) d0=rotaAdd_(d0,1);
    for(var i=0;i<8;i++){ var x=rotaAdd_(d0, i*7); out.push(x); seen[x]=1; }
    Object.keys(R.dates||{}).forEach(function(k){ if(k>=today && !seen[k] && k<=out[out.length-1]){ out.push(k); seen[k]=1; } });
  }
  return out.sort();
}
function rotaWho_(p){ return p.id ? (staffName_(p.id) || t('Someone who has left')) : p.name; }
function rotaHtml_(kind, embed){
  var I=ROTA_INFO[kind], R=S.rota[kind], h='';
  if(!embed) h+='<button class="linkbtn" id="rotaBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('My Home'))+'</button><h2>'+I.icon+' '+esc(t(I.title))+'</h2>';
  h+='<div id="rotaPage" data-rotakind="'+kind+'">';
  if(!R){ if(!S.rotaErr[kind]) rotaLoad_(kind);
    return h+'<div class="card"><p class="sub" style="margin:0">'+esc(S.rotaErr[kind]||t('Loading…'))+'</p>'+(S.rotaErr[kind] ? '<button class="btn ghost" data-rotaretry="'+kind+'">'+esc(t('Try again'))+'</button>' : '')+'</div></div>'; }
  h+='<p class="sub">'+esc(t(I.sub))+' '+esc(gpT('Every {day} at {time}.',{day:t(ROTA_DAYS[R.day]), time:rotaHours_(R)}))+'</p>';
  if(kind==='sd'){
    var q=S.rotaQ || rotaQOf_(R.today), qNow=rotaQOf_(R.today);
    h+='<div class="campusSeg" style="max-width:none">'+[qNow, rotaQNext_(qNow)].map(function(x){ return '<button class="campusBtn'+(q===x?' on':'')+'" data-rotaq="'+x+'">'+esc(rotaQName_(x))+'</button>'; }).join('')+'</div>';
    var Q=(R.quarters||{})[q]||{};
    if(R.canEdit) h+='<div class="card rotaQuarter" id="rotaQuarter"><label class="f" for="rotaQTheme">'+esc(gpT('The theme for {q}',{q:rotaQName_(q)}))+'</label>'+
      '<input type="text" id="rotaQTheme" maxlength="160" value="'+esc(Q.theme||'')+'" placeholder="'+esc(t('e.g. Leading like Jesus'))+'">'+
      '<label class="f" for="rotaQNote">'+esc(t('The plan for the quarter (optional)'))+'</label><textarea id="rotaQNote" rows="3" maxlength="1500">'+esc(Q.note||'')+'</textarea>'+
      '<button class="btn ghost" id="rotaQSave">'+esc(t('Save'))+'</button></div>';
    else if(Q.theme || Q.note) h+='<div class="card rotaQuarter" id="rotaQuarter"><b>'+esc(Q.theme||'')+'</b>'+(Q.note ? '<p class="mfNote">'+esc(Q.note)+'</p>' : '')+'</div>';
  }
  var dates=rotaDates_(kind, R), names={}; R.roles.forEach(function(x){ names[x.id]=x.name; });
  dates.forEach(function(d, i){
    var rec=(R.dates||{})[d], open=S.rotaOpen===d;
    var gaps=rec && !rec.off ? R.roles.filter(function(x){ return !((rec.who||{})[x.id]||[]).length; }).length : R.roles.length;
    h+='<div class="card rotaDate'+(rec && rec.off?' off':'')+'" data-rotadate="'+d+'"><button class="rotaHead" data-rotaopen="'+d+'" aria-expanded="'+open+'"'+(R.canEdit?'':' tabindex="-1"')+'>'+
      '<b>'+esc(rotaDayName_(d))+(i===0 && kind==='cn' ? ' <span class="leadTueNext">'+esc(t('next'))+'</span>' : '')+'</b>'+
      (rec && rec.off ? '<span class="rotaOff">'+esc(t(I.off))+'</span>' : '<span class="'+(gaps?'rotaGaps':'rotaFull')+'">'+esc(gaps ? gpT('{n} still to fill',{n:gaps}) : t('All filled ✓'))+'</span>')+'</button>';
    if(open && R.canEdit) h+=rotaFormHtml_(kind, R, d, rec);
    else if(rec && !rec.off){
      if(rec.topic) h+='<div class="rotaTopic">📌 '+esc(rec.topic)+'</div>';
      h+='<div class="rotaRoles">'+R.roles.map(function(x){ var ppl=(rec.who||{})[x.id]||[];
        return '<div class="rotaRole"><small>'+esc(t(x.name))+'</small><span'+(ppl.length?'':' class="rotaNeed"')+'>'+esc(ppl.length ? ppl.map(rotaWho_).join(', ') : t('Needed'))+'</span></div>'; }).join('')+'</div>'+
        (rec.note ? '<p class="hint" style="margin:6px 0 0">'+esc(rec.note)+'</p>' : '');
    }
    h+='</div>';
  });
  if(R.canEdit) h+=rotaSetHtml_(kind, R);
  return h+'</div>';
}
function rotaFormHtml_(kind, R, d, rec){
  var D=S.rotaDraft;
  if(!D || D.date!==d){ D=S.rotaDraft={ date:d, who:JSON.parse(JSON.stringify((rec && rec.who)||{})), topic:(rec && rec.topic)||'', note:(rec && rec.note)||'', off:!!(rec && rec.off) }; }
  var people=(S.roster||[]).filter(function(p){ return p.campus===S.me.campus && p.name; }).slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); });
  var h='<div class="rotaForm" id="rotaForm">';
  h+='<label class="f remBox"><input type="checkbox" id="rotaOff"'+(D.off?' checked':'')+'> '+esc(t(ROTA_INFO[kind].off))+'</label>';
  if(!D.off){
    h+='<label class="f" for="rotaTopic">'+esc(kind==='sd' ? t('Topic') : t('Theme or message (optional)'))+'</label><input type="text" id="rotaTopic" maxlength="160" value="'+esc(D.topic)+'">';
    R.roles.forEach(function(x){
      var ppl=D.who[x.id]||[];
      h+='<div class="rotaPick" data-rotarole="'+esc(x.id)+'"><label class="f">'+esc(t(x.name))+'</label><div class="rotaChips">'+ppl.map(function(p, i){
        return '<span class="rotaChip">'+esc(rotaWho_(p))+'<button aria-label="'+esc(t('Remove'))+'" data-rotarm="'+esc(x.id)+'|'+i+'">×</button></span>'; }).join('')+'</div>'+
        '<div class="rotaAddRow"><select data-rotasel="'+esc(x.id)+'"><option value="">'+esc(t('Add someone…'))+'</option>'+people.map(function(p){ return '<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>'; }).join('')+'</select>'+
        '<input type="text" maxlength="60" data-rotaname="'+esc(x.id)+'" placeholder="'+esc(t('or type a name'))+'"><button class="btn ghost" data-rotaadd="'+esc(x.id)+'">'+esc(t('Add'))+'</button></div></div>';
    });
    h+='<label class="f" for="rotaNote">'+esc(t('Note (optional)'))+'</label><textarea id="rotaNote" rows="2" maxlength="400">'+esc(D.note)+'</textarea>';
  }
  return h+'<div class="btnRow"><button class="btn" id="rotaSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="rotaCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
function rotaSetHtml_(kind, R){
  if(!S.rotaSet || S.rotaSet.kind!==kind) return '<button class="linkbtn" data-rotasetopen="'+kind+'" style="text-align:left;padding-left:0">⚙️ '+esc(t('Change the day, time or jobs'))+'</button>';
  var D=S.rotaSet;
  return '<div class="card" id="rotaSet"><label class="f" for="rotaSetDay">'+esc(t('Day'))+'</label><select id="rotaSetDay">'+ROTA_DAYS.map(function(n, i){ return '<option value="'+i+'"'+(D.day===i?' selected':'')+'>'+esc(t(n))+'</option>'; }).join('')+'</select>'+
    '<label class="f" for="rotaSetTime">'+esc(t('Starts'))+'</label><input type="time" id="rotaSetTime" value="'+esc(D.time)+'">'+
    '<label class="f" for="rotaSetEnd">'+esc(t('Ends'))+'</label><input type="time" id="rotaSetEnd" value="'+esc(D.end||'')+'">'+
    '<label class="f">'+esc(t('The jobs'))+'</label>'+D.roles.map(function(x, i){ return '<div class="ltLine"><input type="text" maxlength="40" data-rotajob="'+i+'" value="'+esc(x.name)+'"><button class="lwDel" data-rotajobdel="'+i+'" aria-label="'+esc(t('Remove'))+'">×</button></div>'; }).join('')+
    '<button class="linkbtn inline" id="rotaJobAdd">＋ '+esc(t('Add a job'))+'</button>'+
    '<div class="btnRow"><button class="btn" id="rotaSetSave">'+esc(t('Save'))+'</button><button class="btn ghost" id="rotaSetCancel">'+esc(t('Cancel'))+'</button></div></div>';
}
/* the bell: a date in the next eight days I'm on */
function rotaNotifItems_(){
  if(S.student || S.guest || S.board) return [];
  return (S.rotaMine||[]).map(function(x){
    return { when:rotaAdd_(x.date, -3) < todayStr() ? todayStr() : rotaAdd_(x.date, -3), key:'rota|'+x.kind+'|'+x.date,
      text:ROTA_INFO[x.kind].icon+' '+gpT('{what} on {date}: you are {role}',{what:(x.kind==='cn' ? t('Community Night') : t('Friday staff development')), date:rotaDayName_(x.date), role:x.roles.map(function(r){ return t(r); }).join(', ')})+(x.topic ? ' — '+x.topic : ''),
      actions:'<button class="linkbtn" style="width:auto;margin:0;padding:6px 10px" data-gorota="'+x.kind+'">'+esc(t('Open'))+'</button>' };
  });
}
function rotaOpenPage_(kind){ S.rotaKind=kind||'cn'; S.view='rota'; S.rotaOpen=null; S.rotaDraft=null; S.rota[S.rotaKind]=null; render(); window.scrollTo(0,0); }
function bindGoRota_(sel){ document.querySelectorAll(sel).forEach(function(b){ b.onclick=function(){ gpTap(); S.bellOpen=false; if(typeof renderNotifPanel==='function') renderNotifPanel(); rotaOpenPage_(b.getAttribute('data-gorota')); }; }); }
function bindRota_(){
  bindGoRota_('[data-gorota]');
  var page=document.getElementById('rotaPage'); if(!page) { var bk0=document.getElementById('rotaBack'); if(bk0) bk0.onclick=function(){ S.view='week'; render(); }; return; }
  var kind=page.getAttribute('data-rotakind'), R=S.rota[kind];
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  var val=function(id){ var el=document.getElementById(id); return el ? el.value : ''; };
  on('rotaBack', function(){ S.view='week'; render(); window.scrollTo(0,0); });
  document.querySelectorAll('[data-rotaretry]').forEach(function(b){ b.onclick=function(){ S.rotaErr[kind]=''; render(); }; });
  document.querySelectorAll('[data-rotaq]').forEach(function(b){ b.onclick=function(){ S.rotaQ=b.getAttribute('data-rotaq'); S.rotaOpen=null; S.rotaDraft=null; render(); }; });
  if(!R) return;
  var done=function(msg){ return function(d){ S.busy=false; if(d && d.ok){ S.rota[kind]=d; if(msg) showMsg(msg); } else showMsg(d && d.err==='no_roles' ? t('Keep at least one job.') : t('Could not save')); render(); }; };
  var fail=function(){ S.busy=false; showMsg(t('No connection — try again when you are online.')); };
  if(R.canEdit) document.querySelectorAll('[data-rotaopen]').forEach(function(b){ b.onclick=function(){ gpTap(); var d=b.getAttribute('data-rotaopen'); S.rotaOpen=S.rotaOpen===d ? null : d; S.rotaDraft=null; render(); }; });
  on('rotaQSave', function(){ if(S.busy) return; S.busy=true; run('rotaSaveQuarter',[S.auth.user,S.auth.pin,kind,S.me.campus,S.rotaQ||rotaQOf_(R.today),{ theme:val('rotaQTheme'), note:val('rotaQNote') }], done(t('Saved')), fail); });
  var D=S.rotaDraft;
  if(D){
    var keep=function(){ var tp=document.getElementById('rotaTopic'); if(tp) D.topic=tp.value; var nt=document.getElementById('rotaNote'); if(nt) D.note=nt.value; };
    var off=document.getElementById('rotaOff'); if(off) off.onchange=function(){ keep(); D.off=off.checked; render(); };
    document.querySelectorAll('[data-rotarm]').forEach(function(b){ b.onclick=function(){ keep(); var p=b.getAttribute('data-rotarm').split('|'); (D.who[p[0]]||[]).splice(Number(p[1]),1); render(); }; });
    var add=function(role, person){ keep(); var l=D.who[role]=D.who[role]||[];
      if(l.length>=10){ showMsg(t('That’s plenty for one job.')); return; }
      if(l.some(function(x){ return (person.id && x.id===person.id) || (person.name && x.name && x.name.toLowerCase()===person.name.toLowerCase()); })) return;
      l.push(person); render(); };
    document.querySelectorAll('[data-rotasel]').forEach(function(sel){ sel.onchange=function(){ if(sel.value) add(sel.getAttribute('data-rotasel'), { id:sel.value }); }; });
    document.querySelectorAll('[data-rotaadd]').forEach(function(b){ b.onclick=function(){ var r=b.getAttribute('data-rotaadd'), el=document.querySelector('[data-rotaname="'+r+'"]'), v=((el && el.value)||'').trim(); if(v) add(r, { name:v }); }; });
    document.querySelectorAll('[data-rotaname]').forEach(function(inp){ inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); var v=inp.value.trim(); if(v) add(inp.getAttribute('data-rotaname'), { name:v }); } }; });
    on('rotaCancel', function(){ S.rotaOpen=null; S.rotaDraft=null; render(); });
    on('rotaSave', function(){ if(S.busy) return; keep();
      /* a name typed but not added still counts */
      document.querySelectorAll('[data-rotaname]').forEach(function(inp){ var v=inp.value.trim(), r=inp.getAttribute('data-rotaname'); if(v){ var l=D.who[r]=D.who[r]||[]; if(!l.some(function(x){ return x.name && x.name.toLowerCase()===v.toLowerCase(); })) l.push({ name:v }); } });
      S.busy=true; var date=D.date;
      run('rotaSaveDate',[S.auth.user,S.auth.pin,kind,S.me.campus,date,{ who:D.who, topic:D.topic, note:D.note, off:D.off }], function(d){ if(d && d.ok){ S.rotaOpen=null; S.rotaDraft=null; } done(t('Saved'))(d); }, fail); });
  }
  document.querySelectorAll('[data-rotasetopen]').forEach(function(b){ b.onclick=function(){ S.rotaSet={ kind:kind, day:R.day, time:R.time, end:R.end||'', roles:R.roles.map(function(x){ return { id:x.id, name:x.name }; }) }; render(); }; });
  var St=S.rotaSet;
  if(St && St.kind===kind){
    var keepSet=function(){ St.day=Number(val('rotaSetDay')); St.time=val('rotaSetTime')||St.time; St.end=val('rotaSetEnd'); document.querySelectorAll('[data-rotajob]').forEach(function(inp){ St.roles[Number(inp.getAttribute('data-rotajob'))].name=inp.value; }); };
    document.querySelectorAll('[data-rotajobdel]').forEach(function(b){ b.onclick=function(){ keepSet(); St.roles.splice(Number(b.getAttribute('data-rotajobdel')),1); render(); }; });
    on('rotaJobAdd', function(){ keepSet(); if(St.roles.length>=10) return; St.roles.push({ id:'', name:'' }); render(); var all=document.querySelectorAll('[data-rotajob]'); if(all.length) all[all.length-1].focus(); });
    on('rotaSetCancel', function(){ S.rotaSet=null; render(); });
    on('rotaSetSave', function(){ if(S.busy) return; keepSet(); S.busy=true;
      run('rotaSaveSettings',[S.auth.user,S.auth.pin,kind,S.me.campus,{ day:St.day, time:St.time, end:St.end||'', roles:St.roles.filter(function(x){ return String(x.name).trim(); }) }], function(d){ if(d && d.ok) S.rotaSet=null; done(t('Saved'))(d); }, fail); });
  }
}
