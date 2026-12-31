/* ==================== YWAM GP's goals for the year (beta part `yeargoals`; api.js yearGoalsGet / yearGoalsSave, 30 Dec 2026, Uriah) ====================
   From his slideshow for the staff: "When we come back next year, what will these numbers be?" — then "I'm just thinking if we can build this into our
   app … Yeah, let's do that." One page (`S.view='yeargoals'`, `?view=yeargoals`, ☰ → YWAM GP goals, a card on the YWAM GP page): seven numbers, each
   with the year before, each campus's own part, the goal we prayed for, and a bar that fills by itself — the app counts where we are, nobody types it. A number with no
   goal yet is a question to pray over. YWAM GP's leadership team and admins set the goals (the server's visionEditor_).
   Khmer stands on top and the English under it, whatever language the app is in: most of the team reads Khmer. */
var YG_ROWS = [
  ['staff','🧑‍🤝‍🧑','បុគ្គលិក','Staff'],
  ['nations','🌏','ប្រទេសរបស់បុគ្គលិក','Nations on staff'],
  ['trained','🎓','សិស្សបណ្តុះបណ្តាល','Students trained'],
  ['schools','🏫','សិស្សក្នុងសាលាយើង','Students in our schools'],
  ['teams','✈️','ក្រុមបេសកកម្ម','Teams hosted'],
  ['heard','✝️','បានឮដំណឹងល្អ','Heard the gospel'],
  ['views','▶️','ការមើលសរុប លើបណ្តាញសង្គមរបស់យើង','Total social media views']
];
var YG_TX = {
  menu:{en:'YWAM GP goals',km:'គោលដៅ YWAM GP'},
  title:{en:'Our goals for {y}',km:'គោលដៅរបស់យើងសម្រាប់ឆ្នាំ {y}'},
  ask:{en:'When we come back at the end of {y}, what will these numbers be?',km:'ពេលយើងត្រឡប់មកវិញនៅចុងឆ្នាំ {y} លេខទាំងនេះនឹងទៅជាប៉ុន្មាន?'},
  pray:{en:'Ask God: what do You want to do through us in {y}?',km:'សូមសួរព្រះអម្ចាស់៖ តើព្រះអង្គចង់ធ្វើអ្វីតាមរយៈយើងនៅឆ្នាំ {y}?'},
  rowPray:{en:'Pray for this goal',km:'សូមអធិស្ឋានសម្រាប់គោលដៅនេះ'},
  goal:{en:'Goal',km:'គោលដៅ'}, was:{en:'{y}: {n}',km:'ឆ្នាំ {y}៖ {n}'}, now:{en:'Now {n}',km:'ឥឡូវ {n}'}, start:{en:'Counting starts in January',km:'ចាប់ផ្តើមរាប់នៅខែមករា'},
  both:{en:'{n} together',km:'រួមគ្នា {n}'}, shared:{en:'{n} at both',km:'{n} នៅទាំងពីរ'}, campuses:{en:'{y}, each campus',km:'ឆ្នាំ {y} តាមសាខា'}, campusesNow:{en:'Now, each campus',km:'ឥឡូវ តាមសាខា'},
  left:{en:'{n} to go',km:'នៅសល់ {n}'}, done:{en:'We reached it. Praise God!',km:'យើងបានសម្រេច។ សរសើរតម្កើងព្រះ!'},
  reached:{en:'{n} of {m} goals reached',km:'សម្រេចបាន {n} ក្នុងចំណោម {m} គោលដៅ'}, set:{en:'Set the goals',km:'កំណត់គោលដៅ'}, change:{en:'Change the goals',km:'កែគោលដៅ'},
  by:{en:'Set by {n}, {d}',km:'កំណត់ដោយ {n}, {d}'}, auto:{en:'The app counts these by itself.',km:'កម្មវិធីរាប់លេខទាំងនេះដោយខ្លួនឯង។'},
  formHow:{en:'Type the goal the team prayed for. Leave it empty if you are still praying. You can type 150K or 25M.',km:'សូមវាយបញ្ចូលគោលដៅដែលក្រុមបានអធិស្ឋាន។ ទុកឲ្យទទេ ប្រសិនបើអ្នកនៅតែអធិស្ឋាន។ អ្នកអាចវាយ 150K ឬ 25M។'},
  formWas:{en:'In {y}',km:'ឆ្នាំ {y}'}, formGoal:{en:'Goal for {y}',km:'គោលដៅឆ្នាំ {y}'}, save:{en:'Save the goals',km:'រក្សាទុកគោលដៅ'}, cancel:{en:'Cancel',km:'បោះបង់'},
  saved:{en:'Goals saved',km:'បានរក្សាទុកគោលដៅ'}, failed:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។'}, bad:{en:'Use a whole number for “{k}”, like 150, 150K or 25M.',km:'សូមប្រើលេខគត់សម្រាប់ «{k}» ដូចជា 150, 150K ឬ 25M។'},
  notAllowed:{en:'YWAM GP’s leadership team and admins set the goals.',km:'ក្រុមដឹកនាំ YWAM GP និងអ្នកគ្រប់គ្រងជាអ្នកកំណត់គោលដៅ។'},
  loading:{en:'Counting…',km:'កំពុងរាប់…'}, err:{en:'Could not load the goals.',km:'មិនអាចបើកគោលដៅបានទេ។'}, again:{en:'Try again',km:'ព្យាយាមម្តងទៀត'},
  back:{en:'← YWAM GP',km:'← YWAM GP'}, home:{en:'← My Home',km:'← ទំព័រដើម'}, open:{en:'See the goals',km:'មើលគោលដៅ'}, card:{en:'Seven numbers we are praying over together.',km:'លេខប្រាំពីរដែលយើងកំពុងអធិស្ឋានជាមួយគ្នា។'}
};
function ygL_(l, k, v){ var s=(YG_TX[k]||{})[l]||''; Object.keys(v||{}).forEach(function(x){ s=s.split('{'+x+'}').join(v[x]); }); return s; }
function yg_(k, v){ return ygL_(LANG==='km' ? 'km' : 'en', k, v); }
function ygOn_(){ return !!(S.me && !S.guest && !S.student && !S.board && !S.teamApp && !S.demo && typeof featureOn_==='function' && featureOn_('yeargoals')); }
/* 24.8M · 131K · 16,700 */
function ygFmt_(n){ n=Number(n)||0; var r=function(x){ return String(Math.floor(x*10+1e-9)/10); }; return n>=1e6 ? r(n/1e6)+'M' : n>=1e5 ? r(n/1e3)+'K' : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
/* "25M", "150 k", "16,700" → a whole number; '' → null; anything else → NaN */
function ygNum_(s){ s=String(s==null?'':s).trim().replace(/[០-៩]/g, function(c){ return String(c.charCodeAt(0)-6112); }).replace(/[,\s+]/g,''); if(!s) return null;
  var m=/^(\d+(?:\.\d+)?)([kKmM]?)$/.exec(s); if(!m) return NaN; var n=Math.round(Number(m[1])*(/k/i.test(m[2]) ? 1e3 : /m/i.test(m[2]) ? 1e6 : 1)*1000)/1000; return Math.round(n)===n ? n : NaN; }
function ygOpen_(from){ S.yg={ from:from||'week' }; S.view='yeargoals'; render(); window.scrollTo(0,0); }
function ygLoad_(year){
  var Y=S.yg=S.yg||{ from:'week' }; if(Y.busy) return; Y.busy=true; Y.err=false;
  run('yearGoalsGet',[S.auth.user,S.auth.pin,year||''],function(r){ if(S.yg!==Y) return; Y.busy=false; if(r && r.ok) Y.d=r; else Y.err=true; if(S.view==='yeargoals') render(); },
    function(){ if(S.yg!==Y) return; Y.busy=false; Y.err=true; if(S.view==='yeargoals') render(); });
}
function ygBi_(k, v, cls){ return '<div class="'+cls+'"><b lang="km">'+esc(ygL_('km',k,v))+'</b><span lang="en">'+esc(ygL_('en',k,v))+'</span></div>'; }
/* Siem Reap's and Poipet's own part of a number: this year's once it has begun and there is any, else the year before's */
function ygByHtml_(k, D){
  var B=D.by||{}, now=!!(D.begun && (B.live||{})[k]), p=now ? B.live[k] : (B.start||{})[k]; if(!p) return '';
  var total=(now ? D.live : D.start)[k], rest=k==='nations' ? 0 : total-p.siemreap-p.poipet;   // the same nation can be at both
  var cell=function(c){ return '<span class="ygC" data-ygc="'+c+'"><i>'+esc(t(campusShort(c)))+'</i><b>'+esc(ygFmt_(p[c]))+'</b></span>'; };
  return '<div class="ygBy" data-ygby="'+k+'"><small>'+esc(now ? yg_('campusesNow') : yg_('campuses',{y:D.year-1}))+'</small><div>'+cell('siemreap')+cell('poipet')+'</div>'+
    (rest ? '<small class="ygRest">'+esc(rest>0 ? yg_('both',{n:ygFmt_(rest)}) : yg_('shared',{n:ygFmt_(-rest)}))+'</small>' : '')+'</div>';
}
function ygRowHtml_(r, D){
  var k=r[0], g=D.goals[k]||0, was=D.start[k], live=D.live[k], pct=g && live!=null ? Math.min(100, Math.round(live/g*100)) : 0, hit=!!(g && live!=null && live>=g);
  var waiting=!live && !D.begun, bits=[]; if(was!=null) bits.push(yg_('was',{y:D.year-1,n:ygFmt_(was)}));
  if(waiting) bits.push(yg_('start')); else if(live!=null) bits.push(yg_('now',{n:ygFmt_(live)}));
  if(g && !hit && !waiting) bits.push(yg_('left',{n:ygFmt_(g-(live||0))}));
  return '<div class="ygRow'+(hit?' hit':'')+(g?'':' open')+'" data-yg="'+k+'"><div class="ygTop"><span class="ygIc" aria-hidden="true">'+r[1]+'</span><div class="ygName"><b lang="km">'+esc(r[2])+'</b><span lang="en">'+esc(r[3])+'</span></div>'+
    '<div class="ygGoal" aria-label="'+esc(yg_('goal'))+'">'+(g ? '<small>'+esc(yg_('goal'))+'</small><b>'+esc(ygFmt_(g))+'</b>' : '<b class="ygQ">?</b>')+'</div></div>'+
    (g ? '<div class="ygBar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><i style="width:'+pct+'%"></i></div>' : '')+
    '<div class="ygSub">'+(hit ? '<b class="ygHit">🎉 '+esc(yg_('done'))+'</b> ' : g ? '' : '<b class="ygPray">🙏 '+esc(yg_('rowPray'))+'</b> ')+'<span>'+esc(bits.join(' · '))+'</span></div>'+ygByHtml_(k, D)+'</div>';
}
function ygFormHtml_(D){
  var F=S.yg.form, y=D.year;
  return '<div class="card" id="ygForm"><p class="sub" style="margin-top:0">'+esc(yg_('formHow'))+'</p>'+YG_ROWS.map(function(r){ var k=r[0];
    return '<div class="ygF" data-ygrow="'+k+'"><div class="ygName"><b lang="km">'+r[1]+' '+esc(r[2])+'</b><span lang="en">'+esc(r[3])+'</span></div><div class="ygF2">'+
      '<label>'+esc(yg_('formWas',{y:y-1}))+'<input type="text" autocomplete="off" data-ygf="start|'+k+'" value="'+esc(F.start[k]||'')+'"></label>'+
      '<label>'+esc(yg_('formGoal',{y:y}))+'<input type="text" autocomplete="off" data-ygf="goals|'+k+'" value="'+esc(F.goals[k]||'')+'" placeholder="?"></label></div></div>'; }).join('')+
    '<div class="btnRow" style="margin-top:12px"><button class="btn" id="ygSave">'+esc(yg_('save'))+'</button><button class="btn ghost" id="ygCancel">'+esc(yg_('cancel'))+'</button></div></div>';
}
function yearGoalsHtml_(){
  var Y=S.yg=S.yg||{ from:'week' }, D=Y.d, h='<button class="linkbtn" id="ygBack" style="text-align:left">'+esc(yg_(Y.from==='ywamgp' ? 'back' : 'home'))+'</button>';
  if(!D){ h+='<h2>🎯 '+esc(yg_('menu'))+'</h2>';
    return h+(Y.err ? '<div class="card"><p class="sub" style="margin-top:0">'+esc(yg_('err'))+'</p><button class="btn" id="ygRetry">'+esc(yg_('again'))+'</button></div>' : '<div class="card"><p class="sub" style="margin:0" id="ygLoading">'+esc(yg_('loading'))+'</p></div>'); }
  var y=D.year, set=YG_ROWS.filter(function(r){ return D.goals[r[0]]; }), hit=set.filter(function(r){ return D.live[r[0]]!=null && D.live[r[0]]>=D.goals[r[0]]; }).length;
  h+='<h2>🎯 '+esc(yg_('title',{y:y}))+'</h2>';
  if(D.years.length>1) h+='<div class="ygYears">'+D.years.map(function(n){ return '<button class="chip'+(n===y?' on':'')+'" data-ygyear="'+n+'" aria-pressed="'+(n===y)+'">'+n+'</button>'; }).join('')+'</div>';
  if(Y.form) return h+ygFormHtml_(D);
  h+='<div class="ygHero" id="ygHero">'+ygBi_('ask',{y:y},'ygAsk')+(set.length && D.begun ? '<div class="ygCount" id="ygCount">'+esc(yg_('reached',{n:hit,m:set.length}))+'</div>' : '')+'</div>';
  h+='<div class="ygList" id="ygList">'+YG_ROWS.map(function(r){ return ygRowHtml_(r, D); }).join('')+'</div>';
  h+=ygBi_('pray',{y:y},'ygEnd');
  if(D.can) h+='<button class="btn" id="ygEdit">'+esc(yg_(set.length ? 'change' : 'set'))+'</button>';
  return h+'<p class="ygFine">'+esc(yg_('auto'))+(D.at && D.byName ? ' '+esc(yg_('by',{n:D.byName,d:String(D.at).slice(0,10)})) : '')+'</p>';
}
function ygCardHtml_(){
  if(!ygOn_()) return '';
  return '<div class="card" id="ygCard"><b class="vsCardTitle">🎯 '+esc(yg_('menu'))+'</b><p class="sub" style="margin:6px 0 10px">'+esc(yg_('card'))+'</p><button class="btn" id="ygGo">'+esc(yg_('open'))+'</button></div>';
}
function bindYearGoals_(){
  var $=function(id){ return document.getElementById(id); }, go=$('ygGo'); if(go) go.onclick=function(){ gpTap(); ygOpen_('ywamgp'); };
  if(S.view!=='yeargoals') return;
  var Y=S.yg; if(!Y) return;
  if(!Y.d && !Y.err && !Y.busy) ygLoad_();
  var bk=$('ygBack'); if(bk) bk.onclick=function(){ gpTap(); var f=Y.from; if(Y.form){ Y.form=null; render(); return; } S.yg=null; S.view=f; render(); window.scrollTo(0,0); };
  var re=$('ygRetry'); if(re) re.onclick=function(){ gpTap(); ygLoad_(); render(); };
  document.querySelectorAll('[data-ygyear]').forEach(function(b){ b.onclick=function(){ gpTap(); var y=b.getAttribute('data-ygyear'); S.yg={ from:Y.from }; ygLoad_(y); render(); }; });
  var ed=$('ygEdit'); if(ed) ed.onclick=function(){ gpTap(); var D=Y.d, F={ start:{}, goals:{} }, comma=function(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    YG_ROWS.forEach(function(r){ var k=r[0]; if(D.start[k]!=null) F.start[k]=comma(D.start[k]); if(D.goals[k]) F.goals[k]=comma(D.goals[k]); }); Y.form=F; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-ygf]').forEach(function(el){ el.oninput=function(){ var p=el.getAttribute('data-ygf').split('|'); Y.form[p[0]][p[1]]=el.value; }; });
  var cn=$('ygCancel'); if(cn) cn.onclick=function(){ gpTap(); Y.form=null; render(); };
  var sv=$('ygSave'); if(sv) sv.onclick=function(){
    var x={ goals:{}, start:{} }, bad='';
    ['start','goals'].forEach(function(w){ YG_ROWS.forEach(function(r){ var n=ygNum_(Y.form[w][r[0]]); if(n==null) return; if(isNaN(n)){ bad=bad||(LANG==='km' ? r[2] : r[3]); return; } x[w][r[0]]=n; }); });
    if(bad){ showMsg(yg_('bad',{k:bad})); return; }
    sv.disabled=true; gpTap();
    run('yearGoalsSave',[S.auth.user,S.auth.pin,Y.d.year,x],function(r){ sv.disabled=false;
      if(!r || !r.ok){ showMsg(yg_(r && r.err==='not_authorized' ? 'notAllowed' : 'failed')); return; }
      Y.d=r; Y.form=null; showMsg(yg_('saved')); if(S.view==='yeargoals'){ render(); window.scrollTo(0,0); } },
      function(){ sv.disabled=false; showMsg(yg_('failed')); });
  };
}
