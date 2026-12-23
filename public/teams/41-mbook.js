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
/* By quarter (Dec 2026, Andrew): YDC's and GP Media's numbers a calendar quarter at a time, both campuses — the numbers they
   chose to track, entered once a quarter (or a whole year's total for a year counted before quarters). Not a weekly Scorecard,
   so GP_TYPE_NUMBERS doesn't hide it. */
var MB_Q_C=['Youth Education|YDC','Youth Education|GP Media'];
function mbIsQ_(sel){ return !!(sel && MB_Q_C.indexOf(sel.dept+'|'+sel.min)>-1); }
function isMbookMin_(sel){ if(!(sel && S.me)) return false; if(mbIsQ_(sel)) return true;
  return !gpNoTyping_() && MB_CAMPUSES_C.indexOf(S.me.campus)>-1 && MB_KEYS_C.indexOf(sel.dept+'|'+sel.min)>-1; }
function mbTabLabel_(sel){ return mbIsQ_(sel) ? t('By quarter') : t('By month'); }
function mbLabel_(k){ return t(({ meals:'Meals prepared', beds:'Beds made', nights:'Nights hosted', repairs:'Repairs done', projects:'Projects finished', hours:'Hours they took', cups:'Cups sold', events:'Events hosted',
  students:'Students', passed:'Passed', failed:'Failed', rate:'Pass rate',
  fbViews:'Facebook views', fbInter:'Facebook interactions', fbPosts:'Facebook posts', igViews:'Instagram views', igReach:'Instagram reach', igInter:'Instagram interactions', igPosts:'Instagram posts',
  totViews:'Views (Facebook + Instagram)', totInter:'Interactions', totPosts:'Posts' })[k] || k); }
function mbIcon_(k){ return ({ meals:'🍲', beds:'🛏️', nights:'🌙', repairs:'🔧', projects:'🏗️', hours:'⏱️', cups:'☕', events:'🎉',
  students:'🎓', passed:'✅', failed:'✖️', rate:'📈', fbViews:'📘', fbInter:'👍', fbPosts:'🎞️', igViews:'📸', igReach:'📣', igInter:'❤️', igPosts:'🖼️', totViews:'🌏', totInter:'💬', totPosts:'📝' })[k] || '•'; }
function mbAutoHint_(f, n){
  if(f.auto==='soc') return n ? gpT('Our socials counted {n}. A number typed here replaces it.',{n:fmtN_(n)}) : '';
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
function mbMonthName_(m){ if(/^\d{4}$/.test(m)) return gpT('{year} — the whole year',{year:m}); if(/^\d{4}-Q[1-4]$/.test(m)) return m.slice(5)+' '+m.slice(0,4);
  var y=+m.slice(0,4), mo=+m.slice(5,7)-1; try { return new Date(Date.UTC(y, mo, 1)).toLocaleString(LANG==='km' ? 'km-KH' : 'en-GB', { month:'long', timeZone:'UTC' }); } catch(e){ return m; } }
/* a quarterly book's figures for a period (a quarter, or the whole-year entry) or the year */
function mbQVals_(d, m){ var r=(d.book.m||{})[m], a=(d.auto||{})[m]; return a ? Object.assign({}, a, (r && r.v)||{}) : (r && r.v) || null; }
function mbQYear_(d, y){
  var whole=mbQVals_(d, String(y)), out={};
  d.fields.forEach(function(f){
    if(whole && whole[f.k]!=null){ out[f.k]=+whole[f.k]; return; }
    var sum=null, last=null; [1,2,3,4].forEach(function(q){ var v=mbQVals_(d, y+'-Q'+q); if(!v || v[f.k]==null) return; sum=(sum||0)+(+v[f.k]); last=+v[f.k]; });
    var x=f.mode==='level' ? last : f.mode==='each' ? null : sum; if(x!=null) out[f.k]=x;
  });
  return out;
}
/* what is worked out from the boxes: YDC's pass rate, GP Media's totals */
function mbDerived_(v){
  var out=[], has=function(k){ return v && v[k]!=null; };
  if(has('passed') && (has('failed') || has('students'))){ var all=has('failed') ? v.passed+v.failed : v.students; if(all>0) out.push(['rate', Math.round(v.passed/all*100)+'%']); }
  [['totViews','fbViews','igViews'],['totInter','fbInter','igInter'],['totPosts','fbPosts','igPosts']].forEach(function(x){ if(has(x[1]) || has(x[2])) out.push([x[0], fmtN_((v[x[1]]||0)+(v[x[2]]||0))]); });
  return out;
}
function mbShort_(n){ n=+n||0; if(n>=1e6) return (Math.round(n/1e5)/10)+'M'; if(n>=1e4) return (Math.round(n/100)/10)+'K'; return fmtN_(n); }
function mbQHtml_(st){
  var d=st.d, F=d.fields, y=st.y, years=[]; d.months.forEach(function(m){ var yy=+m.slice(0,4); if(years.indexOf(yy)===-1) years.push(yy); });
  var qs=d.months.filter(function(m){ return +m.slice(0,4)===y; });
  var h='<div class="mbBook mbQBook" id="mbBook"><p class="sub" style="margin:0 0 10px">'+esc(t('Enter each quarter’s numbers once. They go into the year’s story and the report for supporters.'))+'</p>'+
    '<div class="srqChips">'+years.map(function(yy){ return '<button class="srqChip'+(yy===y?' on':'')+'" data-mby="'+yy+'">'+yy+'</button>'; }).join('')+'</div>';
  var Y=mbQYear_(d, y), D=mbDerived_(Y), whole=(d.book.m||{})[String(y)];
  h+='<section class="mbYear" id="mbYear"><h3>'+esc(gpT('{year} so far',{year:y}))+'</h3><div class="srqTiles">'+
    D.map(function(x){ return '<div class="srqTile mbDer" data-mbtile="'+x[0]+'"><span>'+mbIcon_(x[0])+'</span><b>'+esc(x[0]==='rate' ? x[1] : mbShort_(String(x[1]).replace(/,/g,'')))+'</b><small>'+esc(mbLabel_(x[0]))+'</small></div>'; }).join('')+
    F.map(function(f){ var v=Y[f.k]; return '<div class="srqTile" data-mbtile="'+f.k+'"><span>'+mbIcon_(f.k)+'</span><b>'+(v!=null ? esc(mbShort_(v)) : '—')+'</b><small>'+esc(mbLabel_(f.k))+'</small></div>'; }).join('')+'</div>'+
    (whole ? '<p class="hint" id="mbWholeNote">'+esc(t('This year’s total was entered as one figure for the whole year.'))+'</p>' : '')+'</section>';
  h+='<section class="mbMonths" id="mbMonths"><h3>'+esc(t('Each quarter'))+'</h3>';
  var rows=qs.slice().reverse().concat([String(y)]);
  rows.forEach(function(m){
    var rec=(d.book.m||{})[m], isYear=/^\d{4}$/.test(m);
    if(st.open===m && d.can.write){ h+=mbFormHtml_(st, m); return; }
    if(isYear && !rec && !d.can.write) return;
    var v=isYear ? rec && rec.v : mbQVals_(d, m), auto=!rec && !!v, der=mbDerived_(v||{});   // auto: only what our socials counted
    h+='<div class="mbRow'+(rec ? ' in' : auto ? ' auto' : '')+(isYear ? ' mbWhole' : '')+'" data-mbrow="'+m+'"><div class="mbRowHead"><b>'+esc(mbMonthName_(m))+'</b>'+
      '<small>'+esc(rec ? t('Entered') : auto ? t('From the app') : isYear ? t('Only if you have just the year’s total') : t('Not entered yet'))+'</small></div>'+
      (rec || auto ? '<div class="mbRowVals">'+der.map(function(x){ return '<span>'+mbIcon_(x[0])+' <b>'+esc(x[1])+'</b> '+esc(mbLabel_(x[0]))+'</span>'; }).join('')+
        F.filter(function(f){ return v && v[f.k]!=null; }).map(function(f){ return '<span>'+mbIcon_(f.k)+' <b>'+fmtN_(v[f.k])+'</b> '+esc(mbLabel_(f.k))+'</span>'; }).join('')+'</div>' : '')+
      (rec && rec.note ? '<p class="mbNote">'+esc(rec.note)+'</p>' : '')+
      (d.can.write ? '<button class="linkbtn" data-mbedit="'+m+'">'+esc(rec ? t('Edit') : t('Enter'))+'</button>' : '')+'</div>';
  });
  if(!d.can.write) h+='<p class="hint">'+esc(t('Read only — the ministry enters these.'))+'</p>';
  return h+'</section></div>';
}
function mbHtml_(sel){
  var st=mbState_(); mbLoad_();
  if(st.d && st.d.per==='q') return mbQHtml_(st);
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
  var h='<div class="mbForm" id="mbForm" data-mbmonth="'+m+'"><h4>'+esc(mbMonthName_(m))+(d.per==='q' ? '' : ' '+m.slice(0,4))+'</h4>';
  d.fields.forEach(function(f){
    if(f.k==='fbViews') h+='<h5 class="mbGroup">📘 Facebook</h5>';
    if(f.k==='igViews') h+='<h5 class="mbGroup">📸 Instagram</h5>';
    var auto=((d.auto||{})[m]||{})[f.k]||0, hint=f.auto ? mbAutoHint_(f, auto) : '';
    h+='<label class="f" for="mbIn_'+f.k+'">'+mbIcon_(f.k)+' '+esc(f.add ? gpT('{what} — more, not booked in SR Hospitality',{what:mbLabel_(f.k)}) : mbLabel_(f.k))+'</label>'+
      '<input type="number" inputmode="decimal" min="0" id="mbIn_'+f.k+'" data-mbin="'+f.k+'" value="'+esc(D.v[f.k]!=null ? String(D.v[f.k]) : '')+'" placeholder="'+esc(f.auto && auto && !f.add ? String(auto) : '0')+'">'+
      (hint ? '<p class="hint mbHint">'+esc(hint)+'</p>' : '');
  });
  var q=d.per==='q';
  h+='<label class="f" for="mbNoteIn">'+esc(q ? t('Highlights — top posts, what stood out (optional)') : t('Anything to remember about this month (optional)'))+'</label><textarea id="mbNoteIn" maxlength="1000" rows="'+(q?4:2)+'">'+esc(D.note||'')+'</textarea>'+
    '<div class="srqSave"><button class="btn" id="mbSave">'+esc(t('Save'))+'</button><button class="linkbtn" id="mbCancel">'+esc(t('Cancel'))+'</button>'+
    ((d.book.m||{})[m] ? '<button class="linkbtn danger" id="mbClear">'+esc(q ? t('Clear these numbers') : t('Clear this month'))+'</button>' : '')+'</div></div>';
  return h;
}
function mbSave_(m, rec){
  var st=mbState_(), sel=mbSel_();
  if(st.saving) return; st.saving=true;
  run('mbookSave',[S.auth.user,S.auth.pin,sel.dept,sel.min,m,rec],function(d){
    st.saving=false;
    if(d && d.ok){ mbTake_(st, d); delete st.draft[m]; st.open=''; render(); showMsg(rec ? gpT('{month} saved',{month:mbMonthName_(m)}) : t('Cleared')); if(rec && typeof gpConfetti==='function') gpConfetti(); return; }
    showMsg(d && d.err==='bad_month' ? (/Q|^\d{4}$/.test(m) ? t('That quarter can’t be entered yet.') : t('That month can’t be entered yet.')) : t('Could not save'));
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
  on('mbClear', function(){ if(!gpAsk_(/Q|^\d{4}$/.test(m) ? t('Clear these numbers?') : t('Clear this month’s numbers?'))) return; mbSave_(m, null); });
}
