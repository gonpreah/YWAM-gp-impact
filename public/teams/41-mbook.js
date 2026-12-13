/* ==================== Month by month (Dec 2026, Andrew) ====================
   "For the app recap view: kitchen — how many meals prepared, hospitality — how many beds made, technical — how many repairs
   and projects made with how many hours it took. These metrics to easily input per month or quarter. For hospitality, using
   the data from teams with beds but also adding more if we hosted more than just teams" — and the Cafe's cups, January to
   December. A top tab on My Ministry, 📅 By month (mbook), for Skills Training › Culinary, Hospitality and Technical and the
   Cafe, Siem Reap only for now (MB_CAMPUSES_C). Year chips; the year's totals and its quarters; each month with what was
   entered, and Edit opening the month's boxes in its place. Where the app already knows a number (Kitchen Finance's people
   at each meal; SR Hospitality's bookings; the Cafe's weekly figures) the box says so: for meals and the Cafe a typed number
   replaces it, for Hospitality what is typed is added (the people who never had a booking).
   Server: mbookGet / mbookSave (api.js "Month by month"); one mbookGet when the tab opens (S.mb). */
var MB_CAMPUSES_C=['siemreap'];
var MB_KEYS_C=['Skills Training|Culinary','Skills Training|Hospitality','Skills Training|Technical','Community Service|Cafe'];
function isMbookMin_(sel){ return !gpNoTyping_() && !!(sel && S.me && MB_CAMPUSES_C.indexOf(S.me.campus)>-1 && MB_KEYS_C.indexOf(sel.dept+'|'+sel.min)>-1); }
function mbLabel_(k){ return t(({ meals:'Meals prepared', beds:'Beds made', nights:'Nights hosted', repairs:'Repairs done', projects:'Projects finished', hours:'Hours they took', cups:'Cups sold', events:'Events hosted' })[k] || k); }
function mbIcon_(k){ return ({ meals:'🍲', beds:'🛏️', nights:'🌙', repairs:'🔧', projects:'🏗️', hours:'⏱️', cups:'☕', events:'🎉' })[k] || '•'; }
function mbAutoHint_(f, n){
  if(f.auto==='kfMeals') return gpT('Kitchen Finance counts {n} meals from the people at each meal. A number typed here replaces it.',{n:fmtN_(n)});
  if(f.auto==='hospBeds') return gpT('SR Hospitality has {n} beds made for the bookings that arrived. Type only the beds made for people who weren’t booked there — it is added.',{n:fmtN_(n)});
  if(f.auto==='hospNights') return gpT('SR Hospitality has {n} nights hosted (beds × nights). Type only the nights for people who weren’t booked there — it is added.',{n:fmtN_(n)});
  if(f.auto==='cafeCups' || f.auto==='cafeEvents') return gpT('The cafe’s weeks add up to {n}. A number typed here replaces it.',{n:fmtN_(n)});
  return '';
}
function fmtN_(n){ n=Math.round((+n||0)*10)/10; return n.toLocaleString('en-US'); }
function mbSel_(){ return { dept:S.mmBrowseDept, min:S.mmBrowseMinistry }; }
function mbState_(){ S.mb=S.mb||{}; var sel=mbSel_(), k=(S.me && S.me.campus)+'|'+sel.dept+'|'+sel.min; S.mb[k]=S.mb[k]||{ draft:{} }; return S.mb[k]; }
function mbLoad_(){
  var st=mbState_(), sel=mbSel_();
  if(st.loading || st.d || st.err) return;
  st.loading=true;
  run('mbookGet',[S.auth.user,S.auth.pin,sel.dept,sel.min],function(d){ st.loading=false; if(d && d.ok) mbTake_(st, d); else st.err=(d && d.err)||'load'; if(S.view==='ministry') render(); },
    function(){ st.loading=false; st.err='load'; if(S.view==='ministry') render(); });
}
function mbTake_(st, d){ st.d=d; if(!st.y) st.y=Number(String(d.months[d.months.length-1]||'').slice(0,4)) || new Date().getFullYear(); }
/* the month's figure for a field: what was typed, the app's own, or both added */
function mbVal_(d, m, f){
  var rec=(d.book.m||{})[m], typed=rec && rec.v && rec.v[f.k]!=null ? +rec.v[f.k] : null, auto=((d.auto||{})[m]||{})[f.k]||0;
  if(f.add) return { n:auto+(typed||0), typed:typed, auto:auto, has:typed!=null || auto>0 };
  return { n:typed!=null ? typed : auto, typed:typed, auto:auto, has:typed!=null || auto>0 };
}
function mbMonthName_(m){ var y=+m.slice(0,4), mo=+m.slice(5,7)-1; try { return new Date(Date.UTC(y, mo, 1)).toLocaleString(LANG==='km' ? 'km-KH' : 'en-GB', { month:'long', timeZone:'UTC' }); } catch(e){ return m; } }
function mbHtml_(sel){
  var st=mbState_(); mbLoad_();
  if(!st.d){
    if(st.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(st.err==='not_here' ? t('This is for YWAM Siem Reap for now.') : t('Couldn’t load the months.'))+'</p>'+(st.err==='not_here' ? '' : '<button class="btn ghost" id="mbRetry">'+esc(t('Try again'))+'</button>')+'</div>';
    return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
  }
  var d=st.d, F=d.fields, y=st.y, ms=d.months.filter(function(m){ return +m.slice(0,4)===y; });
  var years=[]; d.months.forEach(function(m){ var yy=+m.slice(0,4); if(years.indexOf(yy)===-1) years.push(yy); });
  var h='<div class="mbBook" id="mbBook"><p class="sub" style="margin:0 0 10px">'+esc(t('Enter each month’s numbers once. They go into the year’s story and the report for supporters.'))+'</p>'+
    '<div class="srqChips">'+years.map(function(yy){ return '<button class="srqChip'+(yy===y?' on':'')+'" data-mby="'+yy+'">'+yy+'</button>'; }).join('')+'</div>';
  /* the year and its quarters */
  var tot=function(list, f){ return list.reduce(function(a,m){ return a+mbVal_(d, m, f).n; },0); };
  h+='<section class="mbYear" id="mbYear"><h3>'+esc(gpT('{year} so far',{year:y}))+'</h3><div class="srqTiles">'+F.map(function(f){
    return '<div class="srqTile" data-mbtile="'+f.k+'"><span>'+mbIcon_(f.k)+'</span><b>'+fmtN_(tot(ms, f))+'</b><small>'+esc(mbLabel_(f.k))+'</small></div>'; }).join('')+'</div>';
  h+='<div class="mbQs">'+[1,2,3,4].map(function(q){ var qm=ms.filter(function(m){ return Math.ceil(+m.slice(5,7)/3)===q; });
    if(!qm.length) return '';
    return '<div class="mbQ" data-mbq="'+q+'"><b>Q'+q+'</b>'+F.map(function(f){ return '<span>'+mbIcon_(f.k)+' '+fmtN_(tot(qm, f))+'</span>'; }).join('')+'</div>'; }).join('')+'</div></section>';
  /* each month, newest first */
  h+='<section class="mbMonths" id="mbMonths"><h3>'+esc(t('Each month'))+'</h3>';
  ms.slice().reverse().forEach(function(m){
    var rec=(d.book.m||{})[m], vals=F.map(function(f){ return mbVal_(d, m, f); }), any=vals.some(function(v){ return v.has; });
    if(st.open===m && d.can.write){ h+=mbFormHtml_(st, m); return; }
    h+='<div class="mbRow'+(rec ? ' in' : any ? ' auto' : '')+'" data-mbrow="'+m+'"><div class="mbRowHead"><b>'+esc(mbMonthName_(m))+'</b>'+
      '<small>'+esc(rec ? t('Entered') : any ? t('From the app') : t('Not entered yet'))+'</small></div>'+
      '<div class="mbRowVals">'+F.map(function(f, i){ var v=vals[i]; return '<span>'+mbIcon_(f.k)+' <b>'+(v.has ? fmtN_(v.n) : '—')+'</b> '+esc(mbLabel_(f.k))+'</span>'; }).join('')+'</div>'+
      (rec && rec.note ? '<p class="mbNote">'+esc(rec.note)+'</p>' : '')+
      (d.can.write ? '<button class="linkbtn" data-mbedit="'+m+'">'+esc(rec ? t('Edit') : t('Enter'))+'</button>' : '')+'</div>';
  });
  if(!d.can.write) h+='<p class="hint">'+esc(t('Read only — the ministry enters these.'))+'</p>';
  return h+'</section></div>';
}
function mbFormHtml_(st, m){
  var d=st.d, rec=(d.book.m||{})[m]||{ v:{} }, D=st.draft[m]=st.draft[m]||{ v:Object.assign({}, rec.v||{}), note:rec.note||'' };
  var h='<div class="mbForm" id="mbForm" data-mbmonth="'+m+'"><h4>'+esc(mbMonthName_(m))+' '+m.slice(0,4)+'</h4>';
  d.fields.forEach(function(f){
    var auto=((d.auto||{})[m]||{})[f.k]||0, hint=f.auto ? mbAutoHint_(f, auto) : '';
    h+='<label class="f" for="mbIn_'+f.k+'">'+mbIcon_(f.k)+' '+esc(f.add ? gpT('{what} — more, not booked in SR Hospitality',{what:mbLabel_(f.k)}) : mbLabel_(f.k))+'</label>'+
      '<input type="number" inputmode="decimal" min="0" id="mbIn_'+f.k+'" data-mbin="'+f.k+'" value="'+esc(D.v[f.k]!=null ? String(D.v[f.k]) : '')+'" placeholder="'+esc(f.auto && auto && !f.add ? String(auto) : '0')+'">'+
      (hint ? '<p class="hint mbHint">'+esc(hint)+'</p>' : '');
  });
  h+='<label class="f" for="mbNoteIn">'+esc(t('Anything to remember about this month (optional)'))+'</label><textarea id="mbNoteIn" maxlength="600" rows="2">'+esc(D.note||'')+'</textarea>'+
    '<div class="srqSave"><button class="btn" id="mbSave">'+esc(t('Save'))+'</button><button class="linkbtn" id="mbCancel">'+esc(t('Cancel'))+'</button>'+
    ((d.book.m||{})[m] ? '<button class="linkbtn danger" id="mbClear">'+esc(t('Clear this month'))+'</button>' : '')+'</div></div>';
  return h;
}
function mbSave_(m, rec){
  var st=mbState_(), sel=mbSel_();
  if(st.saving) return; st.saving=true;
  run('mbookSave',[S.auth.user,S.auth.pin,sel.dept,sel.min,m,rec],function(d){
    st.saving=false;
    if(d && d.ok){ mbTake_(st, d); delete st.draft[m]; st.open=''; render(); showMsg(rec ? gpT('{month} saved',{month:mbMonthName_(m)}) : t('Cleared')); if(rec && typeof gpConfetti==='function') gpConfetti(); return; }
    showMsg(d && d.err==='bad_month' ? t('That month can’t be entered yet.') : t('Could not save'));
  }, function(){ st.saving=false; showMsg(t('Could not save')); });
}
function bindMbook_(){
  if(!document.getElementById('mbBook') && !document.getElementById('mbRetry')) return;
  var st=mbState_(), on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('mbRetry', function(){ st.err=''; mbLoad_(); render(); });
  document.querySelectorAll('[data-mby]').forEach(function(b){ b.onclick=function(){ st.y=Number(b.getAttribute('data-mby')); st.open=''; render(); }; });
  document.querySelectorAll('[data-mbedit]').forEach(function(b){ b.onclick=function(){ st.open=b.getAttribute('data-mbedit'); render();
    setTimeout(function(){ var f=document.getElementById('mbForm'); if(f && !f.contains(document.activeElement)){ f.scrollIntoView({ block:'nearest' }); var i=f.querySelector('input'); if(i) i.focus(); } }, 30); }; });
  var F=document.getElementById('mbForm'); if(!F) return;
  var m=F.getAttribute('data-mbmonth'), D=st.draft[m];
  document.querySelectorAll('[data-mbin]').forEach(function(i){ i.oninput=function(){ var k=i.getAttribute('data-mbin'); if(i.value==='') delete D.v[k]; else D.v[k]=Math.max(0, +i.value||0); }; });
  var nt=document.getElementById('mbNoteIn'); if(nt) nt.oninput=function(){ D.note=nt.value; };
  on('mbCancel', function(){ delete st.draft[m]; st.open=''; render(); });
  on('mbSave', function(){ mbSave_(m, { v:D.v, note:D.note||'' }); });
  on('mbClear', function(){ if(!gpAsk_(t('Clear this month’s numbers?'))) return; mbSave_(m, null); });
}
