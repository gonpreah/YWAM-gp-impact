/* ==================== What our tasks got done (Dec 2026, Uriah) ====================
   "Start recording our accomplishments … from our tasks list … automatically infer what was accomplished." The server reads every
   finished GP Task once an hour (api.js "What our tasks got done") and says what it accomplished; this file draws that:
   - a tag on a finished task in GP Tasks (`[data-twtag]`, from getGpTasks' `wins`) — a tap opens a small sheet to correct it
     (`#twSheet`: each kind with a number, "Doesn't count"; taskWinSet), drawn into #twRoot without a render;
   - ☰ → 🏆 Accomplishments (`S.view='wins'`, `twPageHtml_`): the year's totals by kind and every task that counted, grouped by kind
     (my own and my ministries', or the whole campus for Campus Leadership and admins — the server decides; taskWinsGet).
   The words are inline {en, km} (`TW_TX`, Khmer drafts). */
var TW_K = {
  partner:{ic:'🤝', en:'Partner connected', km:'ភ្ជាប់ទំនាក់ទំនងជាមួយដៃគូ', pl:{en:'Partners connected', km:'ដៃគូដែលបានភ្ជាប់'}},
  oneonone:{ic:'☕', en:'One-on-one', km:'ជួបមួយទល់មួយ', pl:{en:'One-on-ones', km:'ការជួបមួយទល់មួយ'}},
  church:{ic:'⛪', en:'Spoke at a church', km:'បានចែកចាយនៅព្រះវិហារ', pl:{en:'Spoke at churches', km:'បានចែកចាយនៅព្រះវិហារ'}},
  base:{ic:'🏠', en:'Spoke at a YWAM base', km:'បានចែកចាយនៅមូលដ្ឋាន YWAM', pl:{en:'Spoke at YWAM bases', km:'បានចែកចាយនៅមូលដ្ឋាន YWAM'}},
  teaching:{ic:'📖', en:'Teaching', km:'ការបង្រៀន', pl:{en:'Teachings', km:'ការបង្រៀន'}},
  meeting:{ic:'🗣️', en:'Meeting led', km:'បានដឹកនាំកិច្ចប្រជុំ', pl:{en:'Meetings led', km:'កិច្ចប្រជុំដែលបានដឹកនាំ'}},
  gospel:{ic:'📣', en:'Gospel shared', km:'បានចែកចាយដំណឹងល្អ', pl:{en:'Gospel shared', km:'ដំណឹងល្អដែលបានចែកចាយ'}},
  salvation:{ic:'✝️', en:'Salvation', km:'ការសង្គ្រោះ', pl:{en:'Salvations', km:'ការសង្គ្រោះ'}},
  baptism:{ic:'💧', en:'Baptism', km:'ពិធីជ្រមុជទឹក', pl:{en:'Baptisms', km:'ពិធីជ្រមុជទឹក'}},
  healing:{ic:'🙌', en:'Healing', km:'ការប្រោសឲ្យជា', pl:{en:'Healings', km:'ការប្រោសឲ្យជា'}},
  project:{ic:'🔨', en:'Project finished', km:'គម្រោងបានបញ្ចប់', pl:{en:'Projects finished', km:'គម្រោងដែលបានបញ្ចប់'}},
  event:{ic:'🎉', en:'Event held', km:'ព្រឹត្តិការណ៍បានធ្វើ', pl:{en:'Events held', km:'ព្រឹត្តិការណ៍ដែលបានធ្វើ'}},
  win:{ic:'⭐', en:'A win', km:'ជ័យជម្នះ', pl:{en:'Other wins', km:'ជ័យជម្នះផ្សេងៗ'}}
};
var TW_TX = {
  title:{en:'🏆 Accomplishments',km:'🏆 សមិទ្ធផល'},
  intro:{en:'What our finished tasks got done. The app reads each task when it is ticked done (within the hour) — tap a tag on a task in GP Tasks to fix it.',km:'អ្វីដែលកិច្ចការដែលបានបញ្ចប់របស់យើងបានសម្រេច។ កម្មវិធីអានកិច្ចការនីមួយៗពេលវាត្រូវបានគូសធីក (ក្នុងរយៈពេលមួយម៉ោង) — ចុចស្លាកលើកិច្ចការក្នុង GP Tasks ដើម្បីកែ។'},
  campus:{en:'The whole campus',km:'ទីតាំងទាំងមូល'},
  mine:{en:'Mine and my ministries’',km:'របស់ខ្ញុំ និងកិច្ចការបម្រើរបស់ខ្ញុំ'},
  none:{en:'Nothing counted yet this year. Tick your tasks done in GP Tasks — what they got done will show here.',km:'មិនទាន់មានអ្វីរាប់នៅឆ្នាំនេះទេ។ គូសធីកកិច្ចការរបស់អ្នកក្នុង GP Tasks — អ្វីដែលវាសម្រេចនឹងបង្ហាញនៅទីនេះ។'},
  fix:{en:'What did this task get done?',km:'តើកិច្ចការនេះបានសម្រេចអ្វី?'},
  nope:{en:'It doesn’t count',km:'វាមិនរាប់ទេ'},
  save:{en:'Save',km:'រក្សាទុក'},
  saved:{en:'Saved — the numbers follow.',km:'បានរក្សាទុក — លេខនឹងតាម។'},
  byYou:{en:'set by a person',km:'កំណត់ដោយមនុស្ស'},
  back:{en:'← My Home',km:'← ទំព័រដើម'},
  loading:{en:'Loading…',km:'កំពុងផ្ទុក…'}
};
function tw_(k, v){ var x=TW_TX[k]||{}, s=(typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : (x.en||k); if(v) Object.keys(v).forEach(function(n){ s=s.split('{'+n+'}').join(v[n]); }); return s; }
function twKind_(k, plural){ var K=TW_K[k]; if(!K) return k; var L=(typeof LANG!=='undefined' && LANG==='km'); return plural ? (L ? K.pl.km : K.pl.en) : (L ? K.km : K.en); }
function twNum_(n){ return Math.round(n)===n ? String(n) : String(Math.round(n*10)/10); }

/* ---------- the tag on a finished task (12-tasks.js gtItemHtml_) ---------- */
function twTagHtml_(x){
  var w=S.gpt && S.gpt.wins && S.gpt.wins[x.id]; if(!x.done || !w || !w.kinds || !w.kinds.length) return '';
  return '<span class="gtChip twTag" role="button" tabindex="0" data-twtag="'+esc(x.id)+'" aria-label="'+esc(tw_('fix'))+'">'+w.kinds.map(function(k){ return (TW_K[k.k]||{}).ic+' '+esc(twKind_(k.k))+(k.n>1 ? ' ×'+twNum_(k.n) : ''); }).join(' · ')+'</span>'; }
function twSheetHtml_(){ var T=S.twFix; if(!T) return '';
  var h='<div class="gtScrim" id="twScrim"></div><div class="gtSheet twSheet" id="twSheet" role="dialog" aria-label="'+esc(tw_('fix'))+'"><div class="gtSheetHead"><b>'+esc(tw_('fix'))+'</b><button class="removeX" id="twClose" aria-label="'+esc(t('Close'))+'">✕</button></div>'+
    '<p class="sub" style="margin:0 0 8px">'+esc(T.title)+'</p><div class="twKinds">';
  Object.keys(TW_K).forEach(function(k){ var on=T.kinds[k]!=null;
    h+='<div class="twKind'+(on?' on':'')+'"><button class="hospChip'+(on?' on':'')+'" data-twk="'+k+'">'+TW_K[k].ic+' '+esc(twKind_(k))+'</button>'+
      (on ? '<input type="number" min="1" max="500" step="1" inputmode="numeric" data-twn="'+k+'" value="'+esc(String(T.kinds[k]))+'" aria-label="'+esc(twKind_(k))+'">' : '')+'</div>'; });
  return h+'</div><div class="hmBtns" style="margin-top:12px"><button class="btn small" id="twSave">'+esc(tw_('save'))+'</button><button class="linkbtn inline" id="twNope">'+esc(tw_('nope'))+'</button></div></div>'; }
function twDraw_(){ var r=document.getElementById('twRoot'); if(!r){ r=document.createElement('div'); r.id='twRoot'; document.body.appendChild(r); } r.innerHTML=twSheetHtml_(); twBindSheet_(); }
function twOpen_(id){ var x=(S.gpt && S.gpt.tasks || []).find(function(t){ return t.id===id; }); if(!x) return;
  var w=S.gpt.wins && S.gpt.wins[id], k={}; ((w && w.kinds) || []).forEach(function(y){ k[y.k]=y.n; });
  S.twFix={ id:id, title:x.title, kinds:k }; twDraw_(); }
function twSend_(kinds){ var T=S.twFix; if(!T || T.busy) return; T.busy=true;
  run('taskWinSet',[S.auth.user, S.auth.pin, T.id, kinds],function(d){ T.busy=false;
      if(d && d.ok){ if(S.gpt){ S.gpt.wins=S.gpt.wins||{}; if(d.win) S.gpt.wins[T.id]=d.win; else delete S.gpt.wins[T.id]; } S.twFix=null; twDraw_(); showMsg(tw_('saved')); render(); }
      else showMsg(t('Could not save — check your connection and try again.')); },
    function(){ T.busy=false; showMsg(t('Could not save — check your connection and try again.')); }); }
function twBindSheet_(){ var T=S.twFix; if(!T) return; var $=function(id){ return document.getElementById(id); };
  var close=function(){ S.twFix=null; twDraw_(); };
  if($('twClose')) $('twClose').onclick=close; if($('twScrim')) $('twScrim').onclick=close;
  document.querySelectorAll('#twSheet [data-twk]').forEach(function(b){ b.onclick=function(){ var k=b.getAttribute('data-twk'); if(T.kinds[k]!=null) delete T.kinds[k]; else T.kinds[k]=1; twDraw_(); }; });
  document.querySelectorAll('#twSheet [data-twn]').forEach(function(i){ i.oninput=function(){ var v=Number(i.value); if(v>0) T.kinds[i.getAttribute('data-twn')]=v; }; });
  if($('twSave')) $('twSave').onclick=function(){ gpTap(); twSend_(Object.keys(T.kinds).map(function(k){ return { k:k, n:T.kinds[k] }; })); };
  if($('twNope')) $('twNope').onclick=function(){ gpTap(); twSend_([]); };
}
function bindTwTags_(){ document.querySelectorAll('[data-twtag]').forEach(function(b){   // a span inside the task's own button: it stops the click there
  b.onclick=function(e){ e.stopPropagation(); e.preventDefault(); gpTap(); twOpen_(b.getAttribute('data-twtag')); };
  b.onkeydown=function(e){ if(e.key==='Enter' || e.key===' '){ e.stopPropagation(); e.preventDefault(); twOpen_(b.getAttribute('data-twtag')); } }; }); }

/* ---------- ☰ → Accomplishments ---------- */
function twOpenPage_(){ S.tw=S.tw||{}; S.tw.year=S.tw.year||thisWeekYear(); S.view='wins'; S.tw.d=null; render(); window.scrollTo(0,0); }
function twLoad_(){ var W=S.tw; if(!W || W.loading) return; W.loading=true; W.err='';
  run('taskWinsGet',[S.auth.user, S.auth.pin, W.year],function(d){ W.loading=false; if(d && d.ok) W.d=d; else W.err=(d && d.err) || 'error'; render(); },
    function(){ W.loading=false; W.err='offline'; render(); }); }
function twPageHtml_(){ S.tw=S.tw||{ year:thisWeekYear() }; var W=S.tw, y=thisWeekYear();
  var h='<button class="linkbtn inline" id="twBack">'+esc(tw_('back'))+'</button><h2 style="margin:8px 0 4px">'+esc(tw_('title'))+'</h2>'+
    '<p class="sub" style="margin:0 0 10px">'+esc(tw_('intro'))+'</p>'+
    '<div class="leadFilters">'+[y, y-1].map(function(v){ return '<button class="leadSeg'+(W.year===v?' on':'')+'" data-twyear="'+v+'">'+v+'</button>'; }).join('')+'</div>';
  if(!W.d){ return h+(W.err ? '<div class="card"><p class="sub">'+esc(t('Could not load — check your connection and try again.'))+'</p><button class="btn small" id="twRetry">'+esc(t('Try again'))+'</button></div>' : '<p class="sub">'+esc(tw_('loading'))+'</p>'); }
  var D=W.d, tot={}, by={};
  D.items.forEach(function(x){ (x.kinds||[]).forEach(function(k){ tot[k.k]=(tot[k.k]||0)+k.n; (by[k.k]=by[k.k]||[]).push({ x:x, n:k.n }); }); });
  h+='<p class="hint" style="margin:8px 0">'+esc(D.all ? tw_('campus') : tw_('mine'))+'</p>';
  if(!D.items.length) return h+'<div class="card"><p class="sub" id="twNone">'+esc(tw_('none'))+'</p></div>';
  h+='<div class="twTiles" id="twTiles">'+Object.keys(TW_K).filter(function(k){ return tot[k]; }).map(function(k){ return '<div class="twTile" data-twtile="'+k+'"><b>'+TW_K[k].ic+' '+twNum_(tot[k])+'</b><span>'+esc(twKind_(k, true))+'</span></div>'; }).join('')+'</div>';
  Object.keys(TW_K).forEach(function(k){ if(!by[k]) return;
    h+='<div class="card hmCard" data-twgroup="'+k+'"><div class="hmHead"><b>'+TW_K[k].ic+' '+esc(twKind_(k, true))+'</b><span class="hint">'+twNum_(tot[k])+'</span></div>'+
      by[k].map(function(r){ return '<div class="twItem"><span><b>'+esc(r.x.title)+'</b><small>'+esc((r.x.byName ? firstName_(r.x.byName)+' · ' : '')+(r.x.ministry ? t(r.x.ministry)+' · ' : '')+gptDayLabel_(r.x.date))+'</small></span>'+(r.n>1 ? '<em>×'+twNum_(r.n)+'</em>' : '')+'</div>'; }).join('')+'</div>'; });
  return h; }
function bindTaskWins_(){ bindTwTags_(); if(S.view!=='wins') return; var W=S.tw||(S.tw={ year:thisWeekYear() }), $=function(id){ return document.getElementById(id); };
  if(!W.d && !W.loading && !W.err) twLoad_();
  if($('twBack')) $('twBack').onclick=function(){ gpTap(); S.view='week'; render(); window.scrollTo(0,0); };
  if($('twRetry')) $('twRetry').onclick=function(){ W.err=''; twLoad_(); };
  document.querySelectorAll('[data-twyear]').forEach(function(b){ b.onclick=function(){ W.year=Number(b.getAttribute('data-twyear')); W.d=null; W.err=''; render(); }; });
}
