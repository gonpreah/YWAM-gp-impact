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
  call:{ ic:'📞', en:'Call the coach', km:'ហៅគ្រូបង្វឹក', where:{en:'☰ menu, and Talk it through in GP Tasks', km:'ម៉ឺនុយ ☰ និងនិយាយវាចេញក្នុងកិច្ចការ GP'}, go:'' }
};
var BT_TX = {
  menu:{en:'Beta',km:'បេតា'},
  tag:{en:'Beta',km:'បេតា'},
  title:{en:'🧪 Beta',km:'🧪 បេតា'},
  sub:{en:'New parts of the app that leaders and admins try first. Everyone else sees them once an admin opens them to everyone.',km:'ផ្នែកថ្មីៗនៃកម្មវិធីដែលថ្នាក់ដឹកនាំ និងអ្នកគ្រប់គ្រងសាកល្បងមុន។ អ្នកផ្សេងទៀតនឹងឃើញវា ពេលអ្នកគ្រប់គ្រងបើកវាឲ្យអ្នករាល់គ្នា។'},
  who:{en:'In beta: admins, Campus Leadership and YWAM GP’s leadership team.',km:'ក្នុងបេតា៖ អ្នកគ្រប់គ្រង ថ្នាក់ដឹកនាំទីតាំង និងក្រុមដឹកនាំ YWAM GP។'},
  inBeta:{en:'In beta',km:'ក្នុងបេតា'},
  everyone:{en:'Open to everyone',km:'បើកឲ្យអ្នករាល់គ្នា'},
  back:{en:'Back to beta',km:'ត្រឡប់ទៅបេតាវិញ'},
  open:{en:'Open it',km:'បើកវា'},
  where:{en:'Where: {w}',km:'នៅ៖ {w}'},
  ask:{en:'Open “{f}” to everyone on staff?',km:'បើក “{f}” ឲ្យបុគ្គលិកទាំងអស់?'},
  done:{en:'Saved',km:'បានរក្សាទុក'},
  failed:{en:'Could not save. Try again.',km:'មិនអាចរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។'},
  homeBack:{en:'← My Home',km:'← ទំព័រដើម'}
};
function bt_(k, v){ var x=BT_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function btName_(f){ var x=BETA_C[f]||{}; return (typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||f); }
function betaTesterC_(){ return !!(S.beta && S.beta.tester); }
function betaOpen_(f){ return !!(S.beta && S.beta.open && S.beta.open[f]); }
/* is this part on for this person: open to everyone, or they are a beta tester */
function featureOn_(f){ if(!BETA_C[f]) return true; return betaOpen_(f) || betaTesterC_(); }
/* a small tag beside a part still in beta (only testers ever see one) */
function betaTag_(f){ return BETA_C[f] && !betaOpen_(f) ? ' <span class="betaTag" data-betatag="'+f+'">🧪 '+esc(bt_('tag'))+'</span>' : ''; }
function betaHtml_(){
  var B=S.beta||{}, h='<button class="linkbtn" id="betaBack" style="text-align:left">'+esc(bt_('homeBack'))+'</button><h2>'+esc(bt_('title'))+'</h2><p class="sub">'+esc(bt_('sub'))+'</p><p class="hint">'+esc(bt_('who'))+'</p><div id="betaList">';
  Object.keys(BETA_C).forEach(function(f){ var x=BETA_C[f], open=betaOpen_(f), wh=x.where ? ((typeof LANG!=='undefined' && LANG==='km') ? x.where.km : x.where.en) : '';
    h+='<div class="card betaRow" data-betarow="'+f+'"><div class="betaHead"><b>'+x.ic+' '+esc(btName_(f))+'</b><span class="betaState '+(open?'on':'')+'">'+esc(open ? bt_('everyone') : '🧪 '+bt_('inBeta'))+'</span></div>'+
      (wh ? '<p class="sub" style="margin:4px 0 8px">'+esc(bt_('where',{w:wh}))+'</p>' : '')+
      '<div class="btnRow">'+(x.go ? '<button class="btn ghost" data-betago="'+f+'">'+esc(bt_('open'))+'</button>' : '')+
      (B.admin ? '<button class="btn'+(open?' ghost':'')+'" data-betarel="'+f+'|'+(open?'0':'1')+'">'+esc(open ? bt_('back') : bt_('everyone'))+'</button>' : '')+'</div></div>'; });
  return h+'</div>';
}
function bindBeta_(){
  if(S.view!=='beta') return;
  var bk=document.getElementById('betaBack'); if(bk) bk.onclick=function(){ gpTap(); S.view='week'; render(); window.scrollTo(0,0); };
  document.querySelectorAll('[data-betago]').forEach(function(b){ b.onclick=function(){ gpTap(); var f=b.getAttribute('data-betago'), go=BETA_C[f].go;
    if(go==='vision'){ S.vs=null; S.view='vision'; } else if(go==='jobs'){ S.view='jobs'; if(S.jp) S.jp.tab='plan'; }
    render(); window.scrollTo(0,0); }; });
  document.querySelectorAll('[data-betarel]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-betarel').split('|'), on=p[1]==='1';
    if(on && !gpAsk_(bt_('ask',{f:btName_(p[0])}))) return;
    b.disabled=true;
    run('betaRelease',[S.auth.user,S.auth.pin,p[0],on],function(r){ b.disabled=false; if(!r || !r.ok){ showMsg(bt_('failed')); return; }
      S.beta={ tester:r.tester, open:r.open, admin:r.admin }; showMsg(bt_('done')); render(); }, function(){ b.disabled=false; showMsg(bt_('failed')); }); }; });
}
