/* ==================== Our vision: one plan for all of YWAM GP (Dec 2026, Uriah) ====================
   "Make sure we as a directors team and a leaders team have one of our tabs be the V/TO." One document from the server (the
   boot's `vision` → S.vision = {doc, draft, at, byName, canEdit}; api.js "Our vision"):
   - the **Vision** tab on Campus Leadership's My Ministry (LW_ROLES) and on YWAM GP's own My Ministry (gpMinistryHtml_);
   - a card on the YWAM GP page (`visionCardHtml_`) opening the whole page (`S.view='vision'`, `?view=vision`);
   - why we exist, what we do, multiplying campuses, leaders and movements, our values, the 10-year target, the 3-year
     picture and the year's goals, each goal with this quarter's rocks that serve it (a rock's `goalId`, picked in the rock
     form — `vsGoalPickHtml_`, 28-rocks.js).
   Everyone on staff reads it; YWAM GP's leadership team and admins change it (`#vsEdit` → the form, `saveVision`).
   The page's own words are inline {en, km} (`VS_TX`, Khmer drafts); what leadership writes shows as written. */
var VS_TX = {
  tab:{en:'Vision',km:'ចក្ខុវិស័យ'},
  title:{en:'🧭 Our vision',km:'🧭 ចក្ខុវិស័យរបស់យើង'},
  sub:{en:'One plan for all of YWAM GP: where we are going, and this year’s goals every rock points to.',km:'ផែនការតែមួយសម្រាប់ YWAM GP ទាំងមូល៖ ទិសដៅរបស់យើង និងគោលដៅឆ្នាំនេះ ដែលថ្មធំនីមួយៗតម្រង់ទៅ។'},
  draft:{en:'A starting draft — leadership will put it in its own words.',km:'សេចក្តីព្រាងដំបូង — ថ្នាក់ដឹកនាំនឹងសរសេរវាជាពាក្យផ្ទាល់ខ្លួន។'},
  why:{en:'Why we exist',km:'ហេតុអ្វីយើងមាន'},
  what:{en:'What we do',km:'អ្វីដែលយើងធ្វើ'},
  values:{en:'Our values',km:'គុណតម្លៃរបស់យើង'},
  ten:{en:'Where we’ll be by {y}',km:'ទីដែលយើងនឹងទៅដល់នៅឆ្នាំ {y}'},
  three:{en:'The picture by {y}',km:'រូបភាពនៅឆ្នាំ {y}'},
  goals:{en:'Our goals for {y}',km:'គោលដៅរបស់យើងសម្រាប់ឆ្នាំ {y}'},
  goalsSub:{en:'Every rock points to one of these. Pick it when you write the rock.',km:'ថ្មធំនីមួយៗតម្រង់ទៅមួយក្នុងចំណោមនេះ។ ជ្រើសវាពេលអ្នកសរសេរថ្មធំ។'},
  finish:{en:'Done looks like',km:'រួចរាល់មានន័យថា'},
  ways:{en:'Ways to get there',km:'វិធីដើម្បីទៅដល់'},
  rocksN:{en:'{n} rocks this quarter',km:'ថ្មធំ {n} ក្នុងត្រីមាសនេះ'},
  rocks1:{en:'1 rock this quarter',km:'ថ្មធំ 1 ក្នុងត្រីមាសនេះ'},
  rocks0:{en:'No rocks point here yet this quarter.',km:'មិនទាន់មានថ្មធំតម្រង់មកទីនេះក្នុងត្រីមាសនេះទេ។'},
  edit:{en:'✏️ Edit the vision',km:'✏️ កែចក្ខុវិស័យ'},
  save:{en:'Save the vision',km:'រក្សាទុកចក្ខុវិស័យ'},
  cancel:{en:'Cancel',km:'បោះបង់'},
  saved:{en:'Saved — everyone sees it now.',km:'បានរក្សាទុក — អ្នករាល់គ្នាឃើញវាឥឡូវនេះ។'},
  updated:{en:'Updated {date} by {name}',km:'បានកែ {date} ដោយ {name}'},
  open:{en:'Open our vision',km:'បើកចក្ខុវិស័យរបស់យើង'},
  homeTop:{en:'Our vision',km:'ចក្ខុវិស័យរបស់យើង'}, homeMore:{en:'See the whole plan ›',km:'មើលផែនការទាំងមូល ›'}, homeBack:{en:'← My Home',km:'← ទំព័រដើម'},
  back:{en:'← YWAM GP',km:'← YWAM GP'},
  add:{en:'＋ Add one',km:'＋ បន្ថែមមួយ'},
  remove:{en:'Remove',km:'ដកចេញ'},
  name:{en:'Name',km:'ឈ្មោះ'},
  line:{en:'What it means',km:'អត្ថន័យ'},
  year:{en:'Year',km:'ឆ្នាំ'},
  onePer:{en:'One line each',km:'មួយបន្ទាត់ម្តង'},
  goalT:{en:'The goal',km:'គោលដៅ'},
  multiply:{en:'Heading',km:'ចំណងជើង'},
  goalPick:{en:'Which of this year’s goals does it serve?',km:'តើវាបម្រើគោលដៅណាមួយក្នុងឆ្នាំនេះ?'},
  goalNone:{en:'None of them',km:'គ្មានណាមួយទេ'},
  tenGoals:{en:'Goals by theme',km:'គោលដៅ តាមប្រធានបទ'},
  theme:{en:'Theme',km:'ប្រធានបទ'},
  need:{en:'Write at least why we exist, or a goal.',km:'សរសេរយ៉ាងហោចណាស់ហេតុអ្វីយើងមាន ឬគោលដៅមួយ។'},
  notAllowed:{en:'Only YWAM GP’s leadership team and admins can change the vision.',km:'មានតែក្រុមដឹកនាំ YWAM GP និងអ្នកគ្រប់គ្រងប៉ុណ្ណោះដែលអាចកែចក្ខុវិស័យបាន។'},
  failed:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។'}
};
var VS_ICONS=['🏠','🌱','🔥','✦','⭐'];
function vs_(k, v){ var x=VS_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function vsDoc_(){ return S.vision && S.vision.doc ? S.vision.doc : null; }
function vsGoals_(){ var d=vsDoc_(); return d && Array.isArray(d.goals) ? d.goals : []; }
function vsGoal_(id){ if(typeof featureOn_==='function' && !featureOn_('vision')) return null; return vsGoals_().filter(function(g){ return g.id===id; })[0]||null; }
function vsRocksFor_(id){ var Q=typeof rkQ_==='function' ? rkQ_('now') : null;
  return (typeof rocksAll_==='function' ? rocksAll_() : (S.rocks||[])).filter(function(r){ return r.goalId===id && (!Q || (r.year===Q.year && r.q===Q.q)); }); }
function vsPlace_(r){ if(r.campus==='gp') return 'YWAM GP'; var c=t(campusShort(r.campus)); return r.ministry ? c+' · '+t(r.ministry) : r.dept===BL_DEPT ? c+' · '+t('Campus Leadership') : r.dept==='_me' ? c : c+' · '+t(r.dept); }

/* the vision to read: a goal shows the rocks that serve it this quarter */
function visionBodyHtml_(){
  var V=S.vision, d=vsDoc_();
  if(!d) return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  if(S.vs && S.vs.edit) return visionFormHtml_();
  var h='<div class="vsPage" id="vsPage">'+(typeof betaTag_==='function' && betaTag_('vision') ? '<div class="betaLine">'+betaTag_('vision')+'</div>' : '');
  if(V.draft) h+='<div class="vsDraft" id="vsDraft">📝 '+esc(vs_('draft'))+'</div>';
  h+='<div class="vsHero">'+(d.why ? '<div class="vsLbl">'+esc(vs_('why'))+'</div><p class="vsWhy" id="vsWhy">'+esc(d.why)+'</p>' : '')+
    (d.what ? '<div class="vsLbl">'+esc(vs_('what'))+'</div><p class="vsWhat">'+esc(d.what)+'</p>' : '')+'</div>';
  if(d.multiply && d.multiply.length){
    h+=(d.multiplyTitle ? '<h3 class="vsH" id="vsMultTitle">'+esc(d.multiplyTitle)+'</h3>' : '')+'<div class="vsMult" id="vsMult">'+d.multiply.map(function(m, i){
      return '<div class="vsMultCard" data-vsmult="'+i+'"><div class="vsMultIc" aria-hidden="true">'+(VS_ICONS[i]||'✦')+'</div><b>'+esc(m.title)+'</b>'+(m.text ? '<p>'+esc(m.text)+'</p>' : '')+'</div>'; }).join('')+'</div>';
  }
  if(d.values && d.values.length) h+='<h3 class="vsH">'+esc(vs_('values'))+'</h3><div class="vsValues" id="vsValues">'+d.values.map(function(v){
    return '<div class="vsValue"><b>'+esc(v.title)+'</b>'+(v.text ? '<span>'+esc(v.text)+'</span>' : '')+'</div>'; }).join('')+'</div>';
  if(d.ten) h+='<h3 class="vsH">'+esc(vs_('ten',{y:d.tenYear}))+'</h3><div class="card vsTen" id="vsTen">'+esc(d.ten)+'</div>';
  if(d.tenGoals && d.tenGoals.length) h+=(d.ten ? '' : '<h3 class="vsH">'+esc(vs_('ten',{y:d.tenYear}))+'</h3>')+'<div class="vsTenGoals" id="vsTenGoals">'+d.tenGoals.map(function(g, i){
    return '<div class="vsTenGroup" data-vsten="'+i+'"><b>'+esc(g.title)+'</b><ul>'+g.lines.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></div>'; }).join('')+'</div>';
  if(d.three && d.three.length) h+='<h3 class="vsH">'+esc(vs_('three',{y:d.threeYear}))+'</h3><ul class="vsThree" id="vsThree">'+d.three.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>';
  if(d.goals && d.goals.length){
    h+='<h3 class="vsH">🎯 '+esc(vs_('goals',{y:d.year}))+'</h3><p class="sub" style="margin:-4px 0 10px">'+esc(vs_('goalsSub'))+'</p><div id="vsGoals">';
    d.goals.forEach(function(g){ var rk=vsRocksFor_(g.id);
      h+='<div class="card vsGoal" data-vsgoal="'+esc(g.id)+'"><div class="vsGoalHead"><b>'+esc(g.title)+'</b><span class="vsGoalN">'+esc(rk.length===1 ? vs_('rocks1') : vs_('rocksN',{n:rk.length}))+'</span></div>'+
        (g.finish ? '<div class="vsGoalLine"><span>'+esc(vs_('finish'))+'</span>'+esc(g.finish)+'</div>' : '')+
        (g.ways ? '<div class="vsGoalLine"><span>'+esc(vs_('ways'))+'</span>'+esc(g.ways)+'</div>' : '')+
        (rk.length ? '<div class="vsGoalRocks">'+rk.map(function(r){ return '<div class="vsGoalRock '+esc(r.status||'on')+'">🪨 '+esc(r.title)+' <small>'+esc(vsPlace_(r))+' · '+(typeof rockPctOf_==='function' ? rockPctOf_(r) : 0)+'%</small></div>'; }).join('')+'</div>'
          : '<p class="hint" style="margin:6px 0 0">'+esc(vs_('rocks0'))+'</p>')+'</div>'; });
    h+='</div>';
  }
  if(V.at && V.byName) h+='<p class="hint" id="vsUpdated">'+esc(vs_('updated',{date:vsDateShort_(V.at), name:V.byName}))+'</p>';
  if(V.canEdit) h+='<button class="btn ghost" id="vsEdit">'+esc(vs_('edit'))+'</button>';
  return h+'</div>';
}
function vsDateShort_(iso){ try{ return new Date(iso).toLocaleDateString(LANG==='km' ? 'km-KH' : 'en-GB', { day:'numeric', month:'short', year:'numeric' }); }catch(e){ return String(iso||'').slice(0,10); } }

/* the form: every part of the plan, typed in place; nothing redraws while typing (S.vs.d) */
function visionFormHtml_(){
  var d=S.vs.d, f=function(path, val, rows, ph){ return rows ? '<textarea data-vsf="'+path+'" rows="'+rows+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'>'+esc(val||'')+'</textarea>' : '<input type="text" data-vsf="'+path+'" value="'+esc(val||'')+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'>'; };
  var pairs=function(key, list){ return list.map(function(x, i){ return '<div class="vsRow" data-vsrow="'+key+'|'+i+'">'+f(key+'.'+i+'.title', x.title, 0, vs_('name'))+f(key+'.'+i+'.text', x.text, 2, vs_('line'))+
    '<button class="linkbtn inline" data-vsrm="'+key+'|'+i+'">'+esc(vs_('remove'))+'</button></div>'; }).join('')+'<button class="linkbtn" data-vsadd="'+key+'">'+esc(vs_('add'))+'</button>'; };
  var h='<div class="card vsForm" id="vsForm">'+
    '<label class="f" style="margin-top:0">'+esc(vs_('why'))+'</label>'+f('why', d.why, 3)+
    '<label class="f">'+esc(vs_('what'))+'</label>'+f('what', d.what, 2)+
    '<label class="f">'+esc(vs_('multiply'))+'</label>'+f('multiplyTitle', d.multiplyTitle)+pairs('multiply', d.multiply)+
    '<label class="f">'+esc(vs_('values'))+'</label>'+pairs('values', d.values)+
    '<label class="f">'+esc(vs_('ten',{y:''}).trim())+'</label><div class="vsYr">'+esc(vs_('year'))+' '+f('tenYear', d.tenYear)+'</div>'+f('ten', d.ten, 3)+
    '<label class="f">'+esc(vs_('tenGoals'))+' <span class="hint">('+esc(vs_('onePer'))+')</span></label>'+
    d.tenGoals.map(function(g, i){ return '<div class="vsRow" data-vsrow="tenGoals|'+i+'">'+f('tenGoals.'+i+'.title', g.title, 0, vs_('theme'))+f('tenGoals.'+i+'.text', g.text, 6, vs_('onePer'))+
      '<button class="linkbtn inline" data-vsrm="tenGoals|'+i+'">'+esc(vs_('remove'))+'</button></div>'; }).join('')+'<button class="linkbtn" data-vsadd="tenGoals">'+esc(vs_('add'))+'</button>'+
    '<label class="f">'+esc(vs_('three',{y:''}).trim())+' <span class="hint">('+esc(vs_('onePer'))+')</span></label><div class="vsYr">'+esc(vs_('year'))+' '+f('threeYear', d.threeYear)+'</div>'+f('threeText', d.threeText, 6)+
    '<label class="f">'+esc(vs_('goals',{y:''}).trim())+'</label><div class="vsYr">'+esc(vs_('year'))+' '+f('year', d.year)+'</div>'+
    d.goals.map(function(g, i){ return '<div class="vsRow vsGoalRow" data-vsrow="goals|'+i+'">'+f('goals.'+i+'.title', g.title, 0, vs_('goalT'))+f('goals.'+i+'.finish', g.finish, 2, vs_('finish'))+f('goals.'+i+'.ways', g.ways, 2, vs_('ways'))+
      '<button class="linkbtn inline" data-vsrm="goals|'+i+'">'+esc(vs_('remove'))+'</button></div>'; }).join('')+'<button class="linkbtn" data-vsadd="goals">'+esc(vs_('add'))+'</button>'+
    '<div class="btnRow" style="margin-top:12px"><button class="btn" id="vsSave">'+esc(vs_('save'))+'</button><button class="btn ghost" id="vsCancel">'+esc(vs_('cancel'))+'</button></div></div>';
  return h;
}
function vsStartEdit_(){ var d=JSON.parse(JSON.stringify(vsDoc_()||{}));
  ['multiply','values','goals','three','tenGoals'].forEach(function(k){ if(!Array.isArray(d[k])) d[k]=[]; });
  d.threeText=d.three.join('\n'); d.tenGoals=d.tenGoals.map(function(g){ return { title:g.title||'', text:(g.lines||[]).join('\n') }; }); S.vs={ edit:true, d:d }; render(); }
function vsSet_(path, v){ var p=path.split('.'), o=S.vs.d; for(var i=0;i<p.length-1;i++) o=o[p[i]]; o[p[p.length-1]]=v; }
function bindVision_(){
  var $=function(id){ return document.getElementById(id); };
  var ed=$('vsEdit'); if(ed) ed.onclick=function(){ gpTap(); vsStartEdit_(); };
  var op=$('vsOpen'); if(op) op.onclick=function(){ gpTap(); S.vs=null; S.vsFrom=null; S.view='vision'; render(); window.scrollTo(0,0); };
  var bk=$('vsBack'); if(bk) bk.onclick=function(){ gpTap(); S.vs=null; var f=S.vsFrom||'ywamgp'; S.vsFrom=null; S.view=f; render(); window.scrollTo(0,0); };
  var hm=$('vsHome'); if(hm) hm.ontoggle=function(){ S.vsHomeOpen=hm.open; };
  var hg=$('vsHomeGo'); if(hg) hg.onclick=function(){ gpTap(); S.vs=null; S.vsFrom='week'; S.view='vision'; render(); window.scrollTo(0,0); };
  if(!(S.vs && S.vs.edit)) return;
  document.querySelectorAll('[data-vsf]').forEach(function(el){ el.oninput=function(){ vsSet_(el.getAttribute('data-vsf'), el.value); }; });
  document.querySelectorAll('[data-vsadd]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-vsadd');
    S.vs.d[k].push(k==='goals' ? { id:'', title:'', finish:'', ways:'' } : { title:'', text:'' }); render(); }; });
  document.querySelectorAll('[data-vsrm]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-vsrm').split('|'); S.vs.d[p[0]].splice(Number(p[1]),1); render(); }; });
  var cn=$('vsCancel'); if(cn) cn.onclick=function(){ S.vs=null; render(); };
  var sv=$('vsSave'); if(sv) sv.onclick=function(){
    var d=S.vs.d, doc={ why:d.why, what:d.what, multiplyTitle:d.multiplyTitle, multiply:d.multiply, values:d.values, tenYear:d.tenYear, ten:d.ten,
      tenGoals:d.tenGoals.map(function(g){ return { title:g.title, lines:String(g.text||'').split('\n').map(function(x){ return x.trim(); }).filter(Boolean) }; }),
      threeYear:d.threeYear, three:String(d.threeText||'').split('\n').map(function(x){ return x.trim(); }).filter(Boolean), year:d.year, goals:d.goals };
    if(!String(doc.why||'').trim() && !doc.goals.some(function(g){ return String(g.title||'').trim(); })){ showMsg(vs_('need')); return; }
    sv.disabled=true;
    run('saveVision',[S.auth.user,S.auth.pin,doc],function(r){ sv.disabled=false;
      if(!r || !r.ok){ showMsg(r && r.err==='not_authorized' ? vs_('notAllowed') : vs_('failed')); return; }
      S.vision={ doc:r.doc, draft:r.draft, at:r.at, byName:r.byName, canEdit:r.canEdit }; S.vs=null; showMsg(vs_('saved')); render(); },
      function(){ sv.disabled=false; showMsg(vs_('failed')); });
  };
}
/* the whole page (☰ → YWAM GP → Open our vision, ?view=vision) and the card on the YWAM GP page */
function visionPageHtml_(){
  return '<button class="linkbtn" id="vsBack" style="text-align:left">'+esc(vs_(S.vsFrom==='week' ? 'homeBack' : 'back'))+'</button><h2>'+esc(vs_('title'))+'</h2><p class="sub">'+esc(vs_('sub'))+'</p>'+visionBodyHtml_();
}
/* On My Home, for everyone (30 Dec 2026, Uriah: "right now it's in like our leadership … no one ever sees it"): why we exist on one line; a tap
   opens our values, the big target and the year's goals. The rocks and the rest stay on the whole page. The starting words have Khmer here
   (VS_KM, a draft); words leadership has changed show as written. */
var VS_KM={
  'To raise up young Cambodians who know God and make Him known, as part of UofN Cambodia’s vision to transform one nation in one generation.':'បណ្តុះយុវជនខ្មែរឱ្យស្គាល់ព្រះ និងប្រកាសអំពីព្រះអង្គ ជាផ្នែកនៃចក្ខុវិស័យរបស់ UofN កម្ពុជា ដើម្បីផ្លាស់ប្តូរប្រជាជាតិមួយ ក្នុងមួយជំនាន់។',
  'YWAM GP serves communities, educates youth and develops leaders in every province of Cambodia, for the transformation of the nation. From here we help launch, strengthen and scale campuses around the world, and pioneer one new campus of our own about every five years.':'YWAM GP បម្រើសហគមន៍ អប់រំយុវជន និងបណ្តុះអ្នកដឹកនាំនៅគ្រប់ខេត្តក្នុងប្រទេសកម្ពុជា ដើម្បីផ្លាស់ប្តូរប្រជាជាតិ។ ពីទីនេះ យើងជួយសាខាជុំវិញពិភពលោកឱ្យចាប់ផ្តើម រឹងមាំ និងរីកចម្រើន ហើយបើកសាខាថ្មីមួយរបស់យើង ប្រហែលរៀងរាល់ 5 ឆ្នាំម្តង។',
  'Faithful':'ស្មោះត្រង់', 'Innovative':'គំនិតច្នៃប្រឌិត', 'Generous':'សប្បុរស', 'Humble':'ការចុះចូល', 'Tenacious':'ការខិតខំប្រឹងប្រែង',
  'Make Poipet safe':'ធ្វើឱ្យសាខាប៉ោយប៉ែតមានសុវត្ថិភាព', 'Move toward owning Siem Reap’s campus':'ឈានទៅរកការមានទីតាំងផ្ទាល់ខ្លួននៅសៀមរាប',
  'Train more leaders each year, toward doubling':'បណ្តុះអ្នកដឹកនាំឱ្យបានច្រើនជាងមុនរៀងរាល់ឆ្នាំ ឆ្ពោះទៅទ្វេដង', 'Help other campuses grow':'ជួយសាខាផ្សេងទៀតឱ្យរីកចម្រើន', 'Launch the Phnom Penh hub':'បើកមជ្ឈមណ្ឌលព័ន្ធកិច្ចភ្នំពេញ' };
function vsSay_(s){ return LANG==='km' && VS_KM[s] || s; }
function visionHomeHtml_(){
  var d=vsDoc_(); if(!d || !d.why || S.guest || S.student || S.board || S.teamApp || !featureOn_('vision')) return '';
  return '<details class="card vsHome" id="vsHome"'+(S.vsHomeOpen?' open':'')+'><summary><span class="vsHomeTop">🧭 '+esc(vs_('homeTop'))+'<i aria-hidden="true">›</i></span><b class="vsHomeWhy">'+esc(vsSay_(d.why))+'</b></summary><div class="vsHomeIn">'+
    (d.values && d.values.length ? '<h4>'+esc(vs_('values'))+'</h4><div class="vsHomeVals">'+d.values.map(function(v){ return '<span>'+esc(vsSay_(v.title))+'</span>'; }).join('')+'</div>' : '')+
    (d.ten ? '<h4>'+esc(vs_('ten',{y:d.tenYear}))+'</h4><p>'+esc(vsSay_(d.ten))+'</p>' : '')+
    (d.goals && d.goals.length ? '<h4>'+esc(vs_('goals',{y:d.year}))+'</h4><ul>'+d.goals.map(function(g){ return '<li>'+esc(vsSay_(g.title))+'</li>'; }).join('')+'</ul>' : '')+
    '<button class="btn ghost" id="vsHomeGo">'+esc(vs_('homeMore'))+'</button></div></details>';
}
function visionCardHtml_(){
  var d=vsDoc_(); if(!d || !featureOn_('vision')) return '';
  return '<div class="card vsCard" id="vsCard"><div class="vsLbl">'+esc(vs_('title'))+'</div>'+(d.multiplyTitle ? '<b class="vsCardTitle">'+esc(d.multiplyTitle)+'</b>' : '')+
    (d.why ? '<p class="sub" style="margin:6px 0 10px">'+esc(d.why)+'</p>' : '')+'<button class="btn" id="vsOpen">'+esc(vs_('open'))+'</button></div>';
}
/* the rock form's picker: which of this year's goals the rock serves */
function vsGoalPickHtml_(cur){
  var g=vsGoals_(); if(!g.length || !featureOn_('vision')) return '';
  return '<label class="f">🎯 '+esc(vs_('goalPick'))+'</label><select data-rkf="goalId" id="rkGoal"><option value="">'+esc(vs_('goalNone'))+'</option>'+
    g.map(function(x){ return '<option value="'+esc(x.id)+'"'+(cur===x.id?' selected':'')+'>'+esc(x.title)+'</option>'; }).join('')+'</select>';
}
