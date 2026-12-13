/* ==================== Beta: new parts for leaders and admins first (Dec 2026, Uriah) ====================
   "Things that we're developing … but not push out to the public … us as admin and leadership teams can be using it."
   A part in BETA_C is shown only to beta testers (admins, Campus Leadership, YWAM GP's leadership team — the server's
   betaTester_) until an admin opens it to everyone. The boot's `beta` → S.beta = {tester, open, admin}; `featureOn_(id)`
   is asked wherever the page offers the part. ☰ → 🧪 Beta (`S.view='beta'`, `betaHtml_`) lists what is in beta, with
   **Open to everyone** / **Back to beta** for admins (`betaRelease`). Each part in beta carries a small 🧪 Beta tag
   (`betaTag_`). The words are inline {en, km} (`BT_TX`, Khmer drafts). */
var BETA_C = {
  vision:{ ic:'🧭', en:'Our vision', km:'ចក្ខុវិស័យរបស់យើង', where:{en:'Campus Leadership’s My Ministry → Vision, and the YWAM GP page', km:'ការបម្រើរបស់ខ្ញុំរបស់ថ្នាក់ដឹកនាំទីតាំង → ចក្ខុវិស័យ និងទំព័រ YWAM GP'}, go:'vision' },
  coach:{ ic:'💬', en:'Talk to the coach', km:'និយាយជាមួយគ្រូបង្វឹក', where:{en:'Jobs & your plan', km:'ការងារ និងផែនការរបស់អ្នក'}, go:'jobs' },
  home:{ ic:'🏠', en:'My Home with four widgets', km:'ទំព័រដើមដែលមានវិដជិតបួន', where:{en:'My Home', km:'ទំព័រដើម'}, go:'home' },
  autonums:{ ic:'🔄', en:'Numbers that count themselves', km:'លេខដែលរាប់ដោយខ្លួនឯង', where:{en:'The Scorecard and Today on My Ministry (schools, Community Service, Skills Training)', km:'តារាងពិន្ទុ និងថ្ងៃនេះ ក្នុងការបម្រើរបស់ខ្ញុំ (សាលា សេវាសហគមន៍ ការបណ្ដុះបណ្ដាលជំនាញ)'}, go:'ministry' },
  call:{ ic:'📞', en:'Call the coach', km:'ហៅគ្រូបង្វឹក', where:{en:'☰ menu, and Talk it through in GP Tasks', km:'ម៉ឺនុយ ☰ និងនិយាយវាចេញក្នុងកិច្ចការ GP'}, go:'' },
  hpbar:{ ic:'❤️', en:'Your health bar', km:'របារសុខភាពរបស់អ្នក', where:{en:'My Home: under your photo, and a row in the dashboard card', km:'ទំព័រដើម៖ ក្រោមរូបថតរបស់អ្នក និងជួរមួយក្នុងកាតផ្ទាំងគ្រប់គ្រង'}, go:'home' }
};
var BT_TX = {
  menu:{en:'Beta',km:'បេតា'},
  shortOn:{en:'Beta view on',km:'ទិដ្ឋភាពបេតា បើក'}, shortOff:{en:'Beta view off',km:'ទិដ្ឋភាពបេតា បិទ'},
  tag:{en:'Beta',km:'បេតា'},
  title:{en:'🧪 Beta',km:'🧪 បេតា'},
  sub:{en:'New parts of the app that admins try first. Everyone else sees them once an admin opens them to everyone.',km:'ផ្នែកថ្មីៗនៃកម្មវិធីដែលអ្នកគ្រប់គ្រងសាកល្បងមុន។ អ្នកផ្សេងទៀតនឹងឃើញវា ពេលអ្នកគ្រប់គ្រងបើកវាឲ្យអ្នករាល់គ្នា។'},
  who:{en:'In beta: admins only for now.',km:'ក្នុងបេតា៖ មានតែអ្នកគ្រប់គ្រងសិនសម្រាប់ពេលនេះ។'},
  inBeta:{en:'In beta',km:'ក្នុងបេតា'},
  everyone:{en:'Open to everyone',km:'បើកឲ្យអ្នករាល់គ្នា'},
  back:{en:'Back to beta',km:'ត្រឡប់ទៅបេតាវិញ'},
  open:{en:'Open it',km:'បើកវា'},
  where:{en:'Where: {w}',km:'នៅ៖ {w}'},
  ask:{en:'Open “{f}” to everyone on staff?',km:'បើក “{f}” ឲ្យបុគ្គលិកទាំងអស់?'},
  done:{en:'Saved',km:'បានរក្សាទុក'},
  failed:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។'},
  homeBack:{en:'← My Home',km:'← ទំព័រដើម'},
  view:{en:'Beta view',km:'ទិដ្ឋភាពបេតា'},
  viewOn:{en:'On: you see the parts still in beta, as well as everything live.',km:'បើក៖ អ្នកឃើញផ្នែកដែលនៅក្នុងបេតា និងអ្វីៗដែលកំពុងដំណើរការ។'},
  viewOff:{en:'Off: you see the app as everyone sees it. Switch on to try what is in beta.',km:'បិទ៖ អ្នកឃើញកម្មវិធីដូចអ្នករាល់គ្នា។ បើកដើម្បីសាកល្បងអ្វីដែលនៅក្នុងបេតា។'},
  bar:{en:'Beta view is on',km:'ទិដ្ឋភាពបេតាបានបើក'},
  barOff:{en:'Switch off',km:'បិទ'},
  barSee:{en:'{n} parts in beta · See them',km:'{n} ផ្នែកក្នុងបេតា · មើលវា'}
};
function bt_(k, v){ var x=BT_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function btName_(f){ var x=BETA_C[f]||{}; return (typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||f); }
function betaTesterC_(){ return !!(S.beta && S.beta.tester); }
function betaOpen_(f){ return !!(S.beta && S.beta.open && S.beta.open[f]); }
/* is this part on for this person: open to everyone, or they are a beta tester */
/* the beta view: a tester's own switch (on this phone). Off, they see what everyone sees (the live view); on, the parts in beta too */
function betaViewOn_(){ if(!betaTesterC_()) return false; var v=lsGet('gp-beta-view'); return v==='1' || (v!=='0' && !navigator.webdriver); }   // on unless the tester switched it off; off under a test browser unless a test sets it (Dec 2026: "deploy them only to our leaders")   // on unless the tester switched it off (Dec 2026: "deploy them only to our leaders")
function betaViewSet_(on){ lsSet('gp-beta-view', on ? '1' : '0'); }
function featureOn_(f){ if(!BETA_C[f]) return true; return betaOpen_(f) || betaViewOn_(); }
function betaSwitchHtml_(){
  if(!betaTesterC_()) return '';
  var on=betaViewOn_();
  return '<div class="card betaSwitch" id="betaSwitch"><div class="betaHead"><div><b>🧪 '+esc(bt_('view'))+'</b><div class="hint">'+esc(on ? bt_('viewOn') : bt_('viewOff'))+'</div></div>'+
    '<button class="betaToggle'+(on?' on':'')+'" id="betaViewBtn" role="switch" aria-checked="'+on+'" aria-label="'+esc(bt_('view'))+'"><span></span></button></div></div>';
}
/* a small tag beside a part still in beta (only testers ever see one) */
function betaTag_(f){ return BETA_C[f] && !betaOpen_(f) ? ' <span class="betaTag" data-betatag="'+f+'">🧪 '+esc(bt_('tag'))+'</span>' : ''; }
function betaHtml_(){
  var B=S.beta||{}, h='<button class="linkbtn" id="betaBack" style="text-align:left">'+esc(bt_('homeBack'))+'</button><h2>'+esc(bt_('title'))+'</h2><p class="sub">'+esc(bt_('sub'))+'</p><p class="hint">'+esc(bt_('who'))+'</p>'+betaSwitchHtml_()+'<div id="betaList">';
  Object.keys(BETA_C).forEach(function(f){ var x=BETA_C[f], open=betaOpen_(f), wh=x.where ? ((typeof LANG!=='undefined' && LANG==='km') ? x.where.km : x.where.en) : '';
    h+='<div class="card betaRow" data-betarow="'+f+'"><div class="betaHead"><b>'+x.ic+' '+esc(btName_(f))+'</b><span class="betaState '+(open?'on':'')+'">'+esc(open ? bt_('everyone') : '🧪 '+bt_('inBeta'))+'</span></div>'+
      (wh ? '<p class="sub" style="margin:4px 0 8px">'+esc(bt_('where',{w:wh}))+'</p>' : '')+
      '<div class="btnRow">'+(x.go ? '<button class="btn ghost" data-betago="'+f+'">'+esc(bt_('open'))+'</button>' : '')+
      (B.admin ? '<button class="btn'+(open?' ghost':'')+'" data-betarel="'+f+'|'+(open?'0':'1')+'">'+esc(open ? bt_('back') : bt_('everyone'))+'</button>' : '')+'</div></div>'; });
  return h+'</div>';
}
function bindBeta_(){
  var vb=document.getElementById('betaViewBtn'); if(vb) vb.onclick=function(){ gpTap(); betaViewSet_(!betaViewOn_()); render(); };
  var m=document.getElementById('main'), old=document.getElementById('betaBar');
  if(old) old.remove();
  if(m && betaViewOn_()){ var bar=document.createElement('div'); bar.id='betaBar'; bar.className='betaBar';
    var nIn=Object.keys(BETA_C).filter(function(f){ return !betaOpen_(f); }).length;
    bar.innerHTML='<span>🧪 '+esc(bt_('bar'))+(S.view!=='beta' ? ' · <button class="linkbtn inline" id="betaBarSee">'+esc(bt_('barSee',{n:nIn}))+'</button>' : '')+'</span><button class="linkbtn inline" id="betaBarOff">'+esc(bt_('barOff'))+'</button>';
    m.insertBefore(bar, m.firstChild); document.getElementById('betaBarOff').onclick=function(){ gpTap(); betaViewSet_(false); render(); };
    var bs=document.getElementById('betaBarSee'); if(bs) bs.onclick=function(){ gpTap(); S.view='beta'; render(); window.scrollTo(0,0); }; }
  if(S.view!=='beta') return;
  var bk=document.getElementById('betaBack'); if(bk) bk.onclick=function(){ gpTap(); S.view='week'; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-betago]').forEach(function(b){ b.onclick=function(){ gpTap(); var f=b.getAttribute('data-betago'), go=BETA_C[f].go;
    if(go==='vision'){ S.vs=null; S.view='vision'; } else if(go==='jobs'){ S.view='jobs'; if(S.jp) S.jp.tab='plan'; } else if(go==='home'){ S.view='week'; S.hmOpen=null; } else if(go==='ministry'){ S.view='ministry'; }
    render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-betarel]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-betarel').split('|'), on=p[1]==='1';
    if(on && !gpAsk_(bt_('ask',{f:btName_(p[0])}))) return;
    b.disabled=true;
    run('betaRelease',[S.auth.user,S.auth.pin,p[0],on],function(r){ b.disabled=false; if(!r || !r.ok){ showMsg(bt_('failed')); return; }
      S.beta={ tester:r.tester, open:r.open, admin:r.admin }; showMsg(bt_('done')); render(); }, function(){ b.disabled=false; showMsg(bt_('failed')); }); }; });
}
