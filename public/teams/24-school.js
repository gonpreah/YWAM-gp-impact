/* ==================== the school tool (YDC; Nov 2026, Uriah) ====================
   "A really good software for managing a school … add students, … grades, taking roll, testing the
   students … names, photo, keep tabs of all of their students … use their phones to take a photo of the
   student … they fill out the tests on paper … then have they paid." My Ministry for a ministry in
   SCHOOL_TOOL (taxonomy.js; YDC for now) has the tabs Today · Students · Tests · Payments · Dashboard,
   then Tasks · OKRs — no Numbers tab: every metric counts itself from what is done here (api.js, "the
   school tool", schoolSync_). Locations, classes, the fee and the pass mark are set up in the app
   (⚙️ Set up the school: the ministry's leaders, its department's director, admins).
   One schoolBoard load per open (S.sch), every save answers with the whole board again. The roll is
   kept on this phone when there is no connection (the offline queue, 01-core.js) and sent later.
   Children's details: only the ministry's own people see any of it. */
var SCH_TABS=['skhome','sctoday','scstu','sctest','scgrade','scplace','scfam','scpay','scdash'];
function isSchoolMinistry_(dept, min){ return typeof schoolToolFor==='function' && !!schoolToolFor(dept, min); }
/* a community school (SCHOOL_TOOL optIn — Ponlork School, LTN, Sry Noi, GP Education): its page still opens on the shared
   Today and keeps its Scorecard — every metric typed as before — with the school tool's tabs between them. The tool
   counts nothing until its leader switches it on (the Dashboard's #schCount). */
function schOptIn_(dept, min){ var c=typeof schoolToolFor==='function' ? schoolToolFor(dept, min) : null; return !!(c && c.optIn); }
function schTabs_(sel){
  var own=[['sctoday',t('Today')],['scstu',t('Students')],['sctest',t('Tests')],['scpay',t('Payments')],['scdash',t('Dashboard')]];
  if(sel && isYdcMin_(sel.dept, sel.min) && ydTrackOn_()){   // YDC's classroom (end of this file): laid out like YDC's own app
    // Dec 2026 (Andrew: "condense those tabs … the dashboard first … finances in the tools"): what is used most comes first —
    // Dashboard (what to do today, the numbers) · Class (the roll, homework and quiz) · Grades · Students; the rest are Our tools
    own=[['scdash',t('Dashboard')],['sctoday',yd_('tabClass')],['scgrade',yd_('tab')],['scstu',t('Students')],['scfam',ydf_('tab')],['scplace',yd_('tabTest')],['sctest',t('Tests')],['scpay',t('Payments')]];
  }
  if(sel && isYdcMin_(sel.dept, sel.min) && ydcCanClient_()){ if(ydTrackOn_()) own.push(['yfin',t('Finance')]); else own.splice(1, 0, ['yfin',t('Finance')]); }   // the last of Our tools   // YDC's finances (teams/53-ydcfin.js)
  if(sel && typeof isMbookMin_==='function' && isMbookMin_(sel)){ var aft=ydTrackOn_() ? 'scstu' : 'yfin', at=own.findIndex(function(x){ return x[0]===aft; }); if(at<0) at=own.findIndex(function(x){ return x[0]==='sctoday'; }); own.splice(at+1, 0, ['mbook',mbTabLabel_(sel)]); }   // YDC's quarterly numbers (teams/41-mbook.js)
  if(!sel || !schOptIn_(sel.dept, sel.min)) return own;
  own[0]=['sctoday',t('Roll')];
  own[own.length-1]=['scdash',skh_('more')];
  return [['skhome',skh_('tab')]].concat(own, [['numbers',t('Scorecard')]]);   // Dec 2026: a Dashboard of its own (teams/85-schoolhome.js), Roll and Students beside it (mmTopX_), the rest on Our tools
}
function schScope_(){ var d=S.sch && S.sch.d; return { dept:S.mmBrowseDept, ministry:S.mmBrowseMinistry, campus:(d && d.campus) || S.me.campus }; }
function schKey_(){ return (S.mmBrowseDept||'')+'|'+(S.mmBrowseMinistry||''); }
function schD_(){ return S.sch && S.sch.key===schKey_() ? S.sch.d : null; }
function schToday_(){ var d=schD_(); return (d && d.today) || todayStr(); }
function schAddDays_(iso, n){ var x=new Date(iso+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
function schMoney_(n){ n=Number(n)||0; return '$'+(Math.round(n*100)/100).toFixed(2).replace(/\.00$/,''); }
function schName_(s){ if(!s) return ''; return LANG==='km' ? (s.kh || s.en) : (s.en || s.kh); }
function schOtherName_(s){ if(!s) return ''; var a=schName_(s), b=LANG==='km' ? s.en : s.kh; return b && b!==a ? b : ''; }
function schById_(list, id){ return (list||[]).filter(function(x){ return x.id===id; })[0] || null; }
function schClass_(id){ var d=schD_(); return d ? schById_(d.data.classes, id) : null; }
function schStudent_(id){ var d=schD_(); return d ? schById_(d.data.students, id) : null; }
function schClassName_(c){ if(!c) return t('No class'); var d=schD_(), l=d ? schById_(d.data.locations, c.locationId) : null; return c.name+(l ? ' · '+l.name : ''); }
function schActiveOn_(s, day){ return !!s && (s.start||'')<=day && !(s.status==='left' && s.leftOn && s.leftOn<=day); }
function schInClass_(classId, day){ var d=schD_(); if(!d) return []; return d.data.students.filter(function(s){ return s.classId===classId && schActiveOn_(s, day); }).sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); }); }
function schFace_(s){ var d=schD_(), th=d && d.thumbs && d.thumbs[s.id];
  return th ? '<img class="avatar schFaceImg" src="data:image/jpeg;base64,'+esc(th)+'" alt="">' : '<div class="avatar schFaceImg ph">'+esc(initials(schName_(s)))+'</div>'; }
function schTeacher_(c){ if(!c) return ''; if(c.teacherId){ var p=personOf(c.teacherId); return p ? p.name : ''; } return c.teacherName||''; }
var SCH_DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function schDaysText_(c){ return (c.days||[]).map(function(n){ return t(SCH_DAYS[n]); }).join(' · '); }
function schErr_(e){
  var m={ name_needed:t('Add a name first.'), bad_class:t('Pick a class.'), bad_location:t('Pick a location.'), bad_date:t('That date can’t be used.'),
    bad_out_of:t('Say what the test is out of.'), subject_needed:t('Add the subject.'), bad_amount:t('Type the amount.'), bad_period:t('Pick what the payment is for.'),
    bad_student:t('Pick a student.'), in_use:t('That is still in use, so it can’t be deleted.'), not_setup:t('Only the ministry’s leaders can change the set-up.'),
    too_many:t('That list is full.'), too_large:t('That photo is too large.'), bad_file:t('That photo couldn’t be read.'), not_authorized:t('You can’t open this school.') };
  return m[e] || t('That didn’t save — try again.');
}
/* ---- loading and saving ---- */
function schLoad_(){
  var key=schKey_();
  S.sch={ key:key, d:null, loading:true, err:'' };
  run('schoolBoard',[S.auth.user,S.auth.pin,schScope_()],function(d){
    if(S.sch.key!==key) return;
    S.sch.loading=false;
    if(d && d.ok) S.sch.d=d; else S.sch.err=schErr_(d && d.err);
    render();
  }, function(e){ if(S.sch.key!==key) return; S.sch.loading=false; S.sch.err=(e && e.message) || t('Connection problem — try again.'); render(); });
}
function schAdopt_(d){ if(d && d.ok && S.sch && S.sch.key===d.dept+'|'+d.ministry) S.sch.d=d; }
function schCall_(fn, extra, okMsg, then){
  if(S.schBusy) return;
  S.schBusy=true; render();
  run(fn,[S.auth.user,S.auth.pin,schScope_()].concat(extra),function(d){
    S.schBusy=false;
    if(d && d.ok){ schAdopt_(d); if(okMsg) showMsg(okMsg); if(then) then(d); }
    else showMsg(schErr_(d && d.err));
    render();
  }, function(){ S.schBusy=false; showMsg(t('Connection problem — try again.')); render(); });
}
function schLoadHtml_(){
  if(S.sch && S.sch.err) return '<div class="card"><p class="sub" style="margin:0 0 8px">⚠️ '+esc(t('Couldn’t load the school.'))+'</p><p class="hint" style="margin:0 0 8px;overflow-wrap:anywhere">'+esc(S.sch.err)+'</p>'+
    '<button class="btn ghost" id="schRetry" style="margin-top:0">'+esc(t('Try again'))+'</button></div>';
  return '<div class="card"><p class="sub" style="margin:0">'+esc(t('Loading…'))+'</p></div>';
}
/* ---- the pane ---- */
function schPaneHtml_(cur){
  var d=schD_();
  if(!d) return schLoadHtml_();
  var h='';
  var pend=schPendingRolls_();
  if(pend) h+='<p class="banner" id="schPending">📡 '+esc(gpT('{n} roll saved on this phone — it will send when you’re online.',{n:pend}))+'</p>';
  var pg=S.schPage;
  if(pg){
    if(pg==='setup') return h+schSetupHtml_(d);
    if(pg==='form') return h+schFormHtml_();
    if(pg.indexOf('student:')===0) return h+schStudentHtml_(pg.slice(8));
    if(pg.indexOf('report:')===0) return h+schReportHtml_(pg.slice(7));
    if(pg.indexOf('receipt:')===0) return h+schReceiptHtml_(pg.slice(8));
  }
  if(cur==='skhome') return h+skhHtml_(d);
  if(cur==='scstu') return h+schStudentsHtml_(d);
  if(cur==='sctest') return h+schTestsHtml_(d);
  if(cur==='scgrade' && ydTrackOn_()) return h+ydGradesHtml_(d);
  if(cur==='scplace' && ydTrackOn_()) return h+ydtHtml_(d);
  if(cur==='scfam' && ydTrackOn_()) return h+ydfHtml_(d);
  if(cur==='scpay') return h+schPayHtml_(d);
  if(cur==='scdash') return h+(ydTrackOn_() ? ydfHomeHtml_(d)+ydHomeHtml_(d) : '')+schDashHtml_(d);
  return h+schTodayHtml_(d);
}
function schBackHtml_(){ return '<button class="linkbtn" id="schBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(t('Back'))+'</button>'; }
function schNeedSetupHtml_(d){
  return '<div class="card" id="schNoClass"><h3 style="margin-top:0">🏫 '+esc(t('No classes yet'))+'</h3><p class="sub" style="margin:0 0 8px">'+
    esc(d.canSetup ? t('Add your locations and classes first — then students, the roll and tests.') : t('Ask the ministry’s leader to set up the locations and classes.'))+'</p>'+
    (d.canSetup ? '<button class="btn" id="schSetupGo" style="margin-top:0">⚙️ '+esc(t('Set up the school'))+'</button>' : '')+'</div>';
}
/* ---------- Today: taking roll ---------- */
var SCH_MARK_NEXT={ p:'a', a:'l', l:'p' };
function schRollFor_(classId, date){ var d=schD_(); return d ? (d.rolls||[]).filter(function(r){ return r.classId===classId && r.date===date; })[0] || null : null; }
function schRollDraft_(){
  var d=schD_(), today=schToday_();
  var R=S.schRoll;
  if(!R || R.key!==S.sch.key || !schClass_(R.classId)){
    var dow=new Date(today+'T00:00:00Z').getUTCDay();
    var todays=d.data.classes.filter(function(c){ return (c.days||[]).indexOf(dow)>-1; });
    var c=(todays[0] || d.data.classes[0]);
    R=S.schRoll={ key:S.sch.key, classId:c ? c.id : '', date:today, marks:null };
  }
  if(!R.marks){
    var had=schRollFor_(R.classId, R.date), pend=schPendingRoll_(R.classId, R.date);
    R.marks={};
    schInClass_(R.classId, R.date).forEach(function(s){ R.marks[s.id]='p'; });
    var src=pend || (had && had.marks) || null;
    if(src) Object.keys(src).forEach(function(k){ R.marks[k]=src[k]; });
    R.saved=!!(had || pend);
    var pendItem=pend ? gpQueueList_().filter(function(x){ return x.key===schQueueKey_(R.classId, R.date); })[0] : null;
    R.hw=Object.assign({}, (pendItem && pendItem.args[6]) || (had && had.hw) || {}); R.qz=Object.assign({}, (pendItem && pendItem.args[7]) || (had && had.qz) || {});
  }
  return R;
}
function schTodayHtml_(d){
  if(!d.data.classes.length) return schNeedSetupHtml_(d);
  var R=schRollDraft_(), today=schToday_();
  var dow=new Date(R.date+'T00:00:00Z').getUTCDay();
  var h='<div class="card" id="schRoll"><h3 style="margin-top:0">✅ '+esc(t('Take the roll'))+'</h3>'+(ydTrackOn_() ? '<ol class="ydSteps" id="ydRollSteps"><li>'+esc(yd_('st1'))+'</li><li>'+esc(yd_('st2'))+'</li><li>'+esc(yd_('st3'))+'</li><li>'+esc(yd_('st4'))+'</li></ol>' : '');
  h+='<div class="schChips" id="schRollClasses">'+d.data.classes.map(function(c){
    var on=c.id===R.classId, meets=(c.days||[]).indexOf(dow)>-1;
    var done=ydTrackOn_() && (schRollFor_(c.id, R.date) || schPendingRoll_(c.id, R.date));
    return '<button class="chip'+(on?' on':'')+'" data-scrollclass="'+esc(c.id)+'">'+esc(c.name)+(done ? ' ✓' : meets ? ' •' : '')+'</button>'; }).join('')+'</div>';
  h+='<label class="f" for="schRollDate">'+esc(t('Day'))+'</label><input type="date" id="schRollDate" value="'+esc(R.date)+'" min="'+esc(schAddDays_(today,-14))+'" max="'+esc(today)+'">';
  var c=schClass_(R.classId);
  if(c) h+='<p class="hint" style="margin:6px 0">'+esc(schClassName_(c))+(schTeacher_(c) ? ' · '+esc(schTeacher_(c)) : '')+(c.time ? ' · '+esc(c.time) : '')+'</p>';
  var kids=schInClass_(R.classId, R.date);
  if(!kids.length) h+='<p class="sub">'+esc(t('No students in this class yet.'))+'</p>';
  else {
    var n={ p:0, a:0, l:0, e:0 }, yd=ydTrackOn_(); kids.forEach(function(s){ n[R.marks[s.id]||'p']++; });
    h+='<p class="sub" id="schRollCount">'+esc(gpT('{p} here · {a} absent · {l} late',{p:n.p, a:n.a, l:n.l}))+(yd || n.e ? esc(' · '+yd_('excusedN',{n:n.e})) : '')+'</p>';
    h+='<p class="hint" style="margin:0 0 6px">'+esc(yd ? yd_('rollHint') : t('Everyone starts as here. Tap a face: absent, then late, then here again.'))+'</p>';
    h+='<div class="schGrid">'+kids.map(function(s){ var m=R.marks[s.id]||'p';
      return '<button class="schFace m-'+m+'" data-scmark="'+esc(s.id)+'">'+schFace_(s)+'<span class="schFaceName">'+esc(schName_(s))+'</span><span class="schMark">'+esc(m==='p' ? t('Here') : m==='a' ? t('Absent') : m==='e' ? yd_('excused') : t('Late'))+'</span></button>'; }).join('')+'</div>';
    if(yd) h+=ydDayScoresHtml_(R, kids);
    h+='<button class="btn" id="schRollSave"'+(S.schBusy?' disabled':'')+'>'+esc(R.saved ? t('Save the roll again') : t('Save the roll'))+'</button>';
    if(R.saved) h+='<p class="hint" id="schRollSaved">✓ '+esc(t('A roll is saved for this day — saving again replaces it.'))+'</p>';
  }
  return h+'</div>';
}
/* the roll waiting on this phone (the offline queue) */
function schQueueKey_(classId, date){ return 'school:'+(S.sch ? S.sch.key : '')+'|'+(schScope_().campus)+'|'+classId+'|'+date; }
function schPendingRoll_(classId, date){ var k=schQueueKey_(classId, date), it=gpQueueList_().filter(function(x){ return x.key===k; })[0]; return it ? it.args[5] : null; }
function schPendingRolls_(){ var p='school:'+(S.sch ? S.sch.key : '')+'|'; return gpQueueList_().filter(function(x){ return x.key.indexOf(p)===0; }).length; }
function schSaveRoll_(){
  var R=S.schRoll; if(!R || !R.classId) return;
  var marks={}; schInClass_(R.classId, R.date).forEach(function(s){ marks[s.id]=R.marks[s.id]||'p'; });
  var args=[S.auth.user,S.auth.pin,schScope_(),R.classId,R.date,marks];
  if(ydTrackOn_()){ var hw={}, qz={}; schInClass_(R.classId, R.date).forEach(function(s){ if(R.hw && R.hw[s.id]!=null && R.hw[s.id]!=='') hw[s.id]=R.hw[s.id]; if(R.qz && R.qz[s.id]!=null && R.qz[s.id]!=='') qz[s.id]=R.qz[s.id]; }); args.push(hw, qz); }
  function queue(){
    gpQueuePut_(schQueueKey_(R.classId, R.date), 'schoolRoll', args);
    R.saved=true; S.schBusy=false;
    showMsg(t('Saved on this phone — will send when online.')); render();
  }
  if(!gpOnline_()){ queue(); return; }
  S.schBusy=true; render();
  run('schoolRoll', args, function(d){
    S.schBusy=false;
    if(d && d.ok){ schAdopt_(d); R.saved=true; showMsg(t('Roll saved ✓')); }
    else showMsg(schErr_(d && d.err));
    render();
  }, queue);
}
/* ---------- Students ---------- */
function schStudentsHtml_(d){
  if(!d.data.classes.length) return schNeedSetupHtml_(d);
  var q=String(S.schFind||'').trim().toLowerCase(), cf=S.schClassF||'', lf=ydTrackOn_() ? (S.schLevelF||0) : 0;
  var list=d.data.students.filter(function(s){ return (!cf || s.classId===cf) && (!lf || ydStuLevel_(s)===lf) && (!q || (s.kh+' '+s.en+' '+(s.village||'')+' '+(s.phone||'')).toLowerCase().indexOf(q)>-1); })
    .sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); });
  var here=list.filter(function(s){ return s.status!=='left'; }), left=list.filter(function(s){ return s.status==='left'; });
  var h='<div class="card" id="schStudents"><div class="schHeadRow"><h3 style="margin:0">🧒 '+esc(t('Students'))+' · '+here.length+'</h3>'+
    '<button class="btn dtsAdd" id="schAddStu" style="margin:0">＋ '+esc(t('Add a student'))+'</button></div>';
  h+='<label class="gtFind">'+gptIc_('search')+'<input type="search" id="schFind" value="'+esc(S.schFind||'')+'" placeholder="'+esc(t('Search a name or village'))+'" autocomplete="off"></label>';
  if(!ydTrackOn_()) h+='<div class="schChips"><button class="chip'+(!cf?' on':'')+'" data-scclassf="">'+esc(t('All classes'))+'</button>'+d.data.classes.map(function(c){
    return '<button class="chip'+(cf===c.id?' on':'')+'" data-scclassf="'+esc(c.id)+'">'+esc(c.name)+'</button>'; }).join('')+'</div>';
  if(ydTrackOn_()) h+=ydLevelChipsHtml_(d, lf);
  var grid=function(arr){ return '<div class="schGrid">'+arr.map(function(s){
    var lvl=ydTrackOn_() && ydStuLevel_(s) ? yd_('levelN',{n:ydStuLevel_(s)}) : (schClass_(s.classId)||{}).name||'';
    return '<button class="schFace" data-scstu="'+esc(s.id)+'">'+schFace_(s)+'<span class="schFaceName">'+esc(schName_(s))+'</span><span class="schMark">'+esc(lvl)+'</span></button>'; }).join('')+'</div>'; };
  h+= here.length ? grid(here) : '<p class="sub" style="margin:8px 0 0">'+esc(q ? t('Nobody by that name.') : t('No students yet — add the first one.'))+'</p>';
  if(left.length) h+='<details class="schFold"><summary>'+esc(gpT('Left the school · {n}',{n:left.length}))+'</summary>'+grid(left)+'</details>';
  return h+'</div>';
}
function schAttendance_(sid, from, to){
  var d=schD_(), n=0, here=0, late=0, absent=0;
  (d.rolls||[]).forEach(function(r){ if((from && r.date<from) || (to && r.date>to)) return; var m=r.marks && r.marks[sid]; if(!m) return; n++; if(m==='a') absent++; else { here++; if(m==='l') late++; } });
  return { n:n, here:here, late:late, absent:absent, pct: n ? Math.round(here/n*100) : null };
}
function schTestsOf_(sid, from, to){
  var d=schD_();
  return d.data.tests.filter(function(x){ return x.scores && (sid in x.scores) && (!from || x.date>=from) && (!to || x.date<=to); })
    .sort(function(a,b){ return a.date<b.date ? -1 : 1; }).map(function(x){ var pc=Math.round(x.scores[sid]/x.outOf*100); return { t:x, score:x.scores[sid], pct:pc, pass:pc>=d.data.settings.passMark }; });
}
function schStudentHtml_(id){
  var d=schD_(), s=schStudent_(id);
  if(!s) return schBackHtml_()+'<p class="sub">'+esc(t('That student isn’t here any more.'))+'</p>';
  var c=schClass_(s.classId), full=S.schPhotos && S.schPhotos[s.id];
  var h=schBackHtml_()+'<div class="card" id="schStu" data-scstuid="'+esc(s.id)+'"><div class="schStuTop">'+
    (full ? '<img class="schStuPhoto" src="data:image/jpeg;base64,'+esc(full)+'" alt="">' : schFace_(s))+
    '<div><div class="schStuName">'+esc(schName_(s))+'</div>'+(schOtherName_(s) ? '<div class="sub">'+esc(schOtherName_(s))+'</div>' : '')+
    '<div class="hint">'+esc(schClassName_(c))+(s.status==='left' ? ' · '+esc(gpT('Left {date}',{date:fmtDateNice_(s.leftOn)})) : '')+'</div></div></div>';
  if(ydTrackOn_()) h+=ydStuTopHtml_(s);
  h+='<label class="btn ghost schPhotoBtn" for="schPhotoIn">📷 '+esc(s.hasPhoto ? t('Take a new photo') : t('Take a photo'))+'</label>'+
    '<input type="file" id="schPhotoIn" accept="image/*" capture="environment" style="display:none">';
  var att=schAttendance_(s.id);
  h+='<div class="mmGrid schStats"><div class="mmTile"><div class="mmTileNum">'+(att.pct==null ? '—' : att.pct+'%')+'</div><div class="mmTileLbl">'+esc(t('Attendance'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum">'+att.absent+'</div><div class="mmTileLbl">'+esc(t('Days absent'))+'</div></div>';
  var ts=schTestsOf_(s.id), avg=ts.length ? Math.round(ts.reduce(function(a,x){ return a+x.pct; },0)/ts.length) : null;
  h+='<div class="mmTile"><div class="mmTileNum">'+(avg==null ? '—' : avg+'%')+'</div><div class="mmTileLbl">'+esc(t('Test average'))+'</div></div></div>';
  var rows=[[t('Sex'), s.sex==='m' ? t('Male') : s.sex==='f' ? t('Female') : ''],[t('Date of birth'), s.dob ? fmtDateNice_(s.dob)+' '+s.dob.slice(0,4) : ''],[t('Village'), s.village],
    [t('Parent or guardian'), s.guardian],[t('Guardian’s phone'), s.guardianPhone],[t('Started'), s.start ? fmtDateNice_(s.start)+' '+s.start.slice(0,4) : ''],
    [t('Fee'), s.fee && s.fee.mode==='free' ? t('Sponsored — free') : s.fee && s.fee.mode==='discount' ? gpT('Discount: {amt}',{amt:schMoney_(s.fee.amount)}) : t('Full fee')]];
  h+='<dl class="schDl">'+rows.filter(function(r){ return r[1]; }).map(function(r){ return '<dt>'+esc(r[0])+'</dt><dd>'+(r[0]===t('Guardian’s phone') ? '<a href="tel:'+esc(r[1].replace(/\s/g,''))+'">'+esc(r[1])+'</a>' : esc(r[1]))+'</dd>'; }).join('')+'</dl>';
  if(s.notes) h+='<p class="sub schNotes">'+esc(s.notes)+'</p>';
  h+='<div class="schBtnRow"><button class="btn ghost" data-scedit="student|'+esc(s.id)+'">✏️ '+esc(t('Edit'))+'</button>'+
    '<button class="btn ghost" data-screport="'+esc(s.id)+'">📄 '+esc(t('Report card'))+'</button></div></div>';
  if(ydTrackOn_()) h+=ydStuCardsHtml_(s)+ydfStuHtml_(s);
  // faith & life
  var f=s.faith||{};
  var FA=[['disc',t('In discipleship')],['church',t('Brought to a local church')],['salv',t('Salvation')],['bapt',t('Baptism')]];
  h+='<div class="card" id="schFaith"><h3 style="margin-top:0">🙏 '+esc(t('Faith and life'))+'</h3>'+FA.map(function(x){
    var on=!!f[x[0]];
    return '<div class="schFaithRow"><label class="schTick"><input type="checkbox" data-scfaith="'+x[0]+'"'+(on?' checked':'')+'> '+esc(x[1])+'</label>'+
      (on ? '<input type="date" data-scfaithdate="'+x[0]+'" value="'+esc(f[x[0]])+'" max="'+esc(schToday_())+'" aria-label="'+esc(x[1])+'">' : '')+'</div>';
  }).join('')+'<p class="hint" style="margin:6px 0 0">'+esc(t('Salvations, baptisms, discipleship and church count in the ministry’s numbers by these dates.'))+'</p></div>';
  // tests
  h+='<div class="card"><h3 style="margin-top:0">📝 '+esc(t('Tests'))+'</h3>'+(ts.length ? '<table class="schTbl"><tbody>'+ts.slice().reverse().map(function(x){
    return '<tr><td>'+esc(x.t.subject)+'<div class="hint">'+esc(fmtDateNice_(x.t.date))+'</div></td><td class="num">'+esc(x.score+' / '+x.t.outOf)+'</td><td class="num '+(x.pass?'ok':'bad')+'">'+x.pct+'%</td></tr>'; }).join('')+'</tbody></table>'
    : '<p class="sub" style="margin:0">'+esc(t('No test scores yet.'))+'</p>')+'</div>';
  // payments
  var pays=d.data.payments.filter(function(p){ return p.studentId===s.id; }).sort(function(a,b){ return a.date<b.date ? 1 : -1; });
  h+='<div class="card"><div class="schHeadRow"><h3 style="margin:0">💵 '+esc(t('Payments'))+'</h3><button class="btn dtsAdd" data-scpayfor="'+esc(s.id)+'" style="margin:0">＋ '+esc(t('Record a payment'))+'</button></div>'+
    (pays.length ? '<table class="schTbl"><tbody>'+pays.map(function(p){ return '<tr><td>'+esc(fmtDateNice_(p.date))+'<div class="hint">'+esc(schPeriodName_(p.period))+'</div></td><td class="num">'+esc(schMoney_(p.amount))+'</td><td><button class="linkbtn" data-screceipt="'+esc(p.id)+'">'+esc(t('Receipt'))+'</button></td></tr>'; }).join('')+'</tbody></table>'
    : '<p class="sub" style="margin:6px 0 0">'+esc(t('No payments yet.'))+'</p>')+'</div>';
  if(!pays.length) h+='<button class="linkbtn danger" data-scdel="student|'+esc(s.id)+'">'+esc(t('Delete this student'))+'</button>';
  return h;
}
/* ---------- Tests ---------- */
function schTestStats_(x){
  var d=schD_(), ids=Object.keys(x.scores||{}), pm=d.data.settings.passMark;
  if(!ids.length) return { n:0, avg:null, pass:0 };
  var pcs=ids.map(function(k){ return x.scores[k]/x.outOf*100; });
  return { n:ids.length, avg:Math.round(pcs.reduce(function(a,b){ return a+b; },0)/ids.length), pass:pcs.filter(function(p){ return p>=pm; }).length };
}
function schTestsHtml_(d){
  if(!d.data.classes.length) return schNeedSetupHtml_(d);
  var list=d.data.tests.slice().sort(function(a,b){ return a.date<b.date ? 1 : a.date>b.date ? -1 : 0; });
  var h='<div class="card" id="schTests"><div class="schHeadRow"><h3 style="margin:0">📝 '+esc(t('Tests'))+'</h3><button class="btn dtsAdd" id="schAddTest" style="margin:0">＋ '+esc(t('New test'))+'</button></div>'+
    '<p class="hint" style="margin:6px 0">'+esc(gpT('The students do the test on paper; type each score here. Pass mark: {pm}%.',{pm:d.data.settings.passMark}))+'</p>';
  if(!list.length) h+='<p class="sub" style="margin:0">'+esc(t('No tests yet.'))+'</p>';
  else h+=list.map(function(x){ var st=schTestStats_(x), c=schClass_(x.classId);
    return '<button class="schRowBtn" data-scedit="test|'+esc(x.id)+'"><span><b>'+esc(x.subject)+'</b><span class="hint"> · '+esc((c||{}).name||'')+' · '+esc(fmtDateNice_(x.date))+'</span></span>'+
      '<span class="schRowRight">'+(st.n ? esc(gpT('avg {a}% · {p} of {n} passed',{a:st.avg, p:st.pass, n:st.n})) : esc(t('No scores yet')))+((x.papers||[]).length ? ' · 📷' : '')+'</span></button>'; }).join('');
  return h+'</div>';
}
/* ---------- Payments ---------- */
function schPeriodName_(p){
  if(/^\d{4}-\d{2}$/.test(p||'')){ var dt=new Date(p+'-01T00:00:00'); return isNaN(dt) ? p : dt.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { month:'long', year:'numeric' }); }
  var d=schD_(), tm=d ? schById_(d.data.settings.terms, p) : null; return tm ? tm.name : (p||'');
}
function schCurPeriod_(){
  var d=schD_(), st=d.data.settings, today=schToday_();
  if(S.schPeriod) return S.schPeriod;
  if(st.fee.per==='term'){ var tm=st.terms.filter(function(x){ return x.from<=today && today<=x.to; })[0] || st.terms[st.terms.length-1]; if(tm) return tm.id; }
  return today.slice(0,7);
}
function schOwes_(period){
  var d=schD_(), st=d.data.settings, today=schToday_(), out=[];
  d.data.students.forEach(function(s){
    if(!schActiveOn_(s, today)) return;
    var mode=(s.fee && s.fee.mode) || 'full'; if(mode==='free') return;
    var due=mode==='discount' ? Number(s.fee.amount)||0 : Number(st.fee.amount)||0; if(!due) return;
    var paid=d.data.payments.filter(function(p){ return p.studentId===s.id && p.period===period; }).reduce(function(a,p){ return a+p.amount; },0);
    if(paid < due-0.001) out.push({ s:s, due:due, paid:paid, owes:Math.round((due-paid)*100)/100 });
  });
  return out;
}
function schPayHtml_(d){
  var st=d.data.settings, period=schCurPeriod_(), today=schToday_();
  var h='<div class="card" id="schPay"><div class="schHeadRow"><h3 style="margin:0">💵 '+esc(t('Payments'))+'</h3><button class="btn dtsAdd" id="schAddPay" style="margin:0">＋ '+esc(t('Record a payment'))+'</button></div>';
  if(!st.fee.amount) h+='<p class="hint" style="margin:6px 0">'+esc(d.canSetup ? t('Set the fee in ⚙️ Set up the school to see who still owes.') : t('The fee isn’t set yet — the ministry’s leader sets it.'))+'</p>';
  h+='<label class="f" for="schPeriod">'+esc(t('For'))+'</label>';
  if(st.fee.per==='term' && st.terms.length) h+='<select id="schPeriod">'+st.terms.map(function(x){ return '<option value="'+esc(x.id)+'"'+(x.id===period?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select>';
  else h+='<input type="month" id="schPeriod" value="'+esc(/^\d{4}-\d{2}$/.test(period) ? period : today.slice(0,7))+'">';
  var owes=schOwes_(period), total=owes.reduce(function(a,o){ return a+o.owes; },0);
  var mo=(/^\d{4}-\d{2}$/.test(period) ? period : today.slice(0,7));
  var inMonth=d.data.payments.filter(function(p){ return p.date.slice(0,7)===mo; }).reduce(function(a,p){ return a+p.amount; },0);
  h+='<div class="mmGrid schStats"><div class="mmTile"><div class="mmTileNum" id="schOwedTotal">'+esc(schMoney_(total))+'</div><div class="mmTileLbl">'+esc(t('Still owed'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum" id="schMonthTotal">'+esc(schMoney_(inMonth))+'</div><div class="mmTileLbl">'+esc(gpT('Paid in {month}',{month:schPeriodName_(mo)}))+'</div></div></div>';
  h+='<h4>'+esc(t('Still owes'))+' · '+owes.length+'</h4>';
  if(!owes.length) h+='<p class="sub" id="schOwesNone">'+esc(t('Nobody owes anything for this.'))+'</p>';
  else {
    var byClass={}; owes.forEach(function(o){ (byClass[o.s.classId]=byClass[o.s.classId]||[]).push(o); });
    h+='<div id="schOwes">'+Object.keys(byClass).map(function(cid){
      return '<div class="schOweClass"><div class="gtPickDept">'+esc((schClass_(cid)||{}).name||t('No class'))+'</div>'+byClass[cid].map(function(o){
        return '<div class="schOwe" data-scowe="'+esc(o.s.id)+'"><span>'+esc(schName_(o.s))+(o.paid ? '<span class="hint"> · '+esc(gpT('paid {amt}',{amt:schMoney_(o.paid)}))+'</span>' : '')+'</span>'+
          '<span class="schRowRight"><b>'+esc(schMoney_(o.owes))+'</b> <button class="linkbtn" data-scpayfor="'+esc(o.s.id)+'">'+esc(t('Record'))+'</button></span></div>'; }).join('')+'</div>'; }).join('')+'</div>';
  }
  var recent=d.data.payments.slice().sort(function(a,b){ return a.date<b.date ? 1 : a.date>b.date ? -1 : (a.at<b.at?1:-1); }).slice(0,30);
  h+='<h4>'+esc(t('Latest payments'))+'</h4>'+(recent.length ? '<table class="schTbl" id="schPayList"><tbody>'+recent.map(function(p){ var s=schStudent_(p.studentId);
    return '<tr><td>'+esc(schName_(s))+'<div class="hint">'+esc(fmtDateNice_(p.date))+' · '+esc(schPeriodName_(p.period))+'</div></td><td class="num">'+esc(schMoney_(p.amount))+'</td><td><button class="linkbtn" data-screceipt="'+esc(p.id)+'">'+esc(t('Receipt'))+'</button></td></tr>'; }).join('')+'</tbody></table>'
    : '<p class="sub">'+esc(t('No payments yet.'))+'</p>');
  return h+'</div>';
}
var SCH_METHODS=[['cash','Cash'],['aba','ABA'],['other','Other']];
function schReceiptHtml_(id){
  var d=schD_(), p=schById_(d.data.payments, id);
  if(!p) return schBackHtml_()+'<p class="sub">'+esc(t('That payment isn’t here any more.'))+'</p>';
  var s=schStudent_(p.studentId), m=SCH_METHODS.filter(function(x){ return x[0]===p.method; })[0];
  return schBackHtml_()+'<div class="card schPrint" id="schReceipt"><h3 style="margin-top:0">🧾 '+esc(t('Receipt'))+'</h3>'+
    '<p class="sub" style="margin:0">'+esc(t(S.mmBrowseMinistry))+' · '+esc(campusName(d.campus))+'</p>'+
    '<dl class="schDl"><dt>'+esc(t('Student'))+'</dt><dd>'+esc(schName_(s))+(schOtherName_(s) ? ' ('+esc(schOtherName_(s))+')' : '')+'</dd>'+
    '<dt>'+esc(t('Amount'))+'</dt><dd><b>'+esc(schMoney_(p.amount))+'</b></dd><dt>'+esc(t('For'))+'</dt><dd>'+esc(schPeriodName_(p.period))+'</dd>'+
    '<dt>'+esc(t('Paid on'))+'</dt><dd>'+esc(fmtDateNice_(p.date))+' '+esc(p.date.slice(0,4))+'</dd><dt>'+esc(t('How'))+'</dt><dd>'+esc(t(m ? m[1] : 'Cash'))+'</dd>'+
    (p.note ? '<dt>'+esc(t('Note'))+'</dt><dd>'+esc(p.note)+'</dd>' : '')+'<dt>'+esc(t('Received by'))+'</dt><dd>'+esc(nameOf(p.by)||'')+'</dd></dl>'+
    '<div class="schBtnRow noPrint"><button class="btn" id="schPrint">🖨️ '+esc(t('Print or save as PDF'))+'</button><button class="linkbtn danger" data-scdel="payment|'+esc(p.id)+'">'+esc(t('Delete this payment'))+'</button></div></div>';
}
/* ---------- Report card ---------- */
function schReportRange_(){
  var d=schD_(), today=schToday_(), tm=(d.data.settings.terms||[]).filter(function(x){ return x.from<=today && today<=x.to; })[0];
  var r=S.schReportRange || (tm ? { from:tm.from, to:tm.to } : { from:today.slice(0,4)+'-01-01', to:today });
  return r;
}
function schReportHtml_(id){
  var d=schD_(), s=schStudent_(id);
  if(!s) return schBackHtml_();
  var r=schReportRange_(), att=schAttendance_(s.id, r.from, r.to), ts=schTestsOf_(s.id, r.from, r.to);
  var avg=ts.length ? Math.round(ts.reduce(function(a,x){ return a+x.pct; },0)/ts.length) : null;
  var h=schBackHtml_()+'<div class="card noPrint"><div class="dateRow"><div><label class="f" for="schRepFrom">'+esc(t('From'))+'</label><input type="date" id="schRepFrom" value="'+esc(r.from)+'"></div>'+
    '<div><label class="f" for="schRepTo">'+esc(t('To'))+'</label><input type="date" id="schRepTo" value="'+esc(r.to)+'"></div></div>'+
    (d.data.settings.terms.length ? '<div class="schChips">'+d.data.settings.terms.map(function(x){ return '<button class="chip'+(x.from===r.from && x.to===r.to?' on':'')+'" data-scterm="'+esc(x.from+'|'+x.to)+'">'+esc(x.name)+'</button>'; }).join('')+'</div>' : '')+'</div>';
  h+='<div class="card schPrint" id="schReport"><h3 style="margin-top:0">📄 '+esc(t('Report card'))+'</h3>'+
    '<div class="schStuName">'+esc(schName_(s))+'</div>'+(schOtherName_(s) ? '<div class="sub">'+esc(schOtherName_(s))+'</div>' : '')+
    '<p class="hint">'+esc(t(S.mmBrowseMinistry))+' · '+esc(schClassName_(schClass_(s.classId)))+' · '+esc(fmtDateNice_(r.from)+' '+r.from.slice(0,4)+' – '+fmtDateNice_(r.to)+' '+r.to.slice(0,4))+'</p>'+
    '<dl class="schDl"><dt>'+esc(t('Attendance'))+'</dt><dd>'+(att.pct==null ? '—' : esc(gpT('{pct}% · here {h} of {n} days, late {l}',{pct:att.pct, h:att.here, n:att.n, l:att.late})))+'</dd>'+
    '<dt>'+esc(t('Test average'))+'</dt><dd>'+(avg==null ? '—' : avg+'%')+'</dd></dl>'+
    (ts.length ? '<table class="schTbl" id="schRepTests"><thead><tr><th>'+esc(t('Test'))+'</th><th class="num">'+esc(t('Score'))+'</th><th class="num">%</th><th></th></tr></thead><tbody>'+ts.map(function(x){
      return '<tr><td>'+esc(x.t.subject)+'<div class="hint">'+esc(fmtDateNice_(x.t.date))+'</div></td><td class="num">'+esc(x.score+' / '+x.t.outOf)+'</td><td class="num">'+x.pct+'%</td><td>'+esc(x.pass ? t('Pass') : t('Not yet'))+'</td></tr>'; }).join('')+'</tbody></table>'
      : '<p class="sub">'+esc(t('No tests in these dates.'))+'</p>')+
    '<div class="schBtnRow noPrint"><button class="btn" id="schPrint">🖨️ '+esc(t('Print or save as PDF'))+'</button></div></div>';
  return h;
}
/* ---------- Dashboard ---------- */
function schMissedRun_(s){
  var d=schD_(), rows=(d.rolls||[]).filter(function(r){ return r.marks && r.marks[s.id]; }).sort(function(a,b){ return a.date<b.date ? 1 : -1; });
  var n=0; for(var i=0;i<rows.length;i++){ if(rows[i].marks[s.id]==='a') n++; else break; } return n;
}
function schDashHtml_(d){
  var today=schToday_(), mo=today.slice(0,7), yr=today.slice(0,4);
  var active=d.data.students.filter(function(s){ return schActiveOn_(s, today); });
  var h='';
  if(d.canSetup && !ydTrackOn_()) h+='<button class="btn ghost" id="schSetupGo" style="margin-top:0">⚙️ '+esc(t('Set up the school'))+'</button>';   // YDC: on its dashboard's own card (ydHomeHtml_)
  if(d.optIn){   // a community school: the tool counts nothing until its leader says so
    var on=!!d.data.settings.count, names=(d.metrics||[]).map(function(m){ return t(m); }).join(', ');
    h+='<div class="card" id="schCount" data-on="'+(on ? 1 : 0)+'"><h3 style="margin-top:0">🔢 '+esc(t('Count our numbers from the school tool'))+'</h3>'+
      '<p class="sub" style="margin:0 0 8px">'+esc(on ? gpT('On — these count themselves from the tool now: {list}. A number someone types for a week still wins for that week.',{list:names})
        : gpT('Off — your numbers are typed on the Scorecard, as before. Once every student is in the tool, switch this on and these count themselves: {list}.',{list:names}))+'</p>'+
      '<p class="hint" style="margin:0 0 8px">'+esc(gpT('The tool has {n} students right now. The other numbers stay typed on the Scorecard.',{n:active.length}))+'</p>'+
      (d.canSetup ? '<button class="btn'+(on ? ' ghost' : '')+'" id="schCountBtn" style="margin-top:0"'+(S.schBusy ? ' disabled' : '')+'>'+esc(on ? t('Switch it off — we type them again') : t('Switch it on'))+'</button>'
        : '<p class="hint" style="margin:0">'+esc(t('Only the ministry’s leaders can change the set-up.'))+'</p>')+'</div>';
  }
  // attendance this month
  var n=0, here=0; (d.rolls||[]).forEach(function(r){ if(r.date.slice(0,7)!==mo) return; Object.keys(r.marks||{}).forEach(function(k){ n++; if(r.marks[k]!=='a') here++; }); });
  var owed=schOwes_(schCurPeriod_()).reduce(function(a,o){ return a+o.owes; },0);
  h+='<div class="card" id="schDash"><h3 style="margin-top:0">📊 '+esc(t('The school at a glance'))+'</h3><div class="mmGrid schStats">'+
    '<div class="mmTile"><div class="mmTileNum" id="schDashStudents">'+active.length+'</div><div class="mmTileLbl">'+esc(t('Students'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum" id="schDashAtt">'+(n ? Math.round(here/n*100)+'%' : '—')+'</div><div class="mmTileLbl">'+esc(t('Attendance this month'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum" id="schDashOwed">'+esc(schMoney_(owed))+'</div><div class="mmTileLbl">'+esc(t('Still owed'))+'</div></div></div>';
  // by location
  h+='<h4>'+esc(t('Students by location'))+'</h4><div class="schBars">'+d.data.locations.map(function(l){
    var k=active.filter(function(s){ var c=schClass_(s.classId); return c && c.locationId===l.id; }).length, w=active.length ? Math.round(k/active.length*100) : 0;
    return '<div class="schBarRow"><span>'+esc(l.name)+'</span><span class="schBar"><i style="width:'+w+'%"></i></span><b>'+k+'</b></div>'; }).join('')+'</div></div>';
  // follow up: who has stopped coming (teams/85-schoolhome.js); a community school and YDC have it higher up
  if(!d.optIn && !ydTrackOn_()) h+=skhFollowHtml_(d);
  // tests over time: by month
  var byMo={}; d.data.tests.forEach(function(x){ if(x.date.slice(0,4)!==yr) return; var st=schTestStats_(x); if(!st.n) return; var k=x.date.slice(0,7); byMo[k]=byMo[k]||{ s:0, n:0, p:0 }; byMo[k].s+=st.avg*st.n; byMo[k].n+=st.n; byMo[k].p+=st.pass; });
  var mos=Object.keys(byMo).sort();
  h+='<div class="card" id="schTestTrend"><h3 style="margin-top:0">📈 '+esc(t('Test results this year'))+'</h3>'+(mos.length ? '<div class="schBars">'+mos.map(function(k){ var a=Math.round(byMo[k].s/byMo[k].n);
    return '<div class="schBarRow"><span>'+esc(schPeriodName_(k))+'</span><span class="schBar"><i style="width:'+a+'%"></i></span><b>'+a+'%</b></div>'; }).join('')+'</div><p class="hint">'+esc(t('The average score each month, and how many passed.'))+'</p>'
    : '<p class="sub" style="margin:0">'+esc(t('No test scores yet.'))+'</p>')+'</div>';
  // fruit
  var cnt=function(k){ return d.data.students.filter(function(s){ return s.faith && s.faith[k] && s.faith[k].slice(0,4)===yr; }).length; };
  var lvl=function(k){ return active.filter(function(s){ return s.faith && s.faith[k]; }).length; };
  var ev=function(k){ return d.data.events.filter(function(e){ return e.kind===k && e.date.slice(0,4)===yr && e.date<=today; }).length; };
  var F=[['🙌',t('Salvations'),cnt('salv')],['💧',t('Baptisms'),cnt('bapt')],['📖',t('In discipleship'),lvl('disc')],['⛪',t('At a local church'),lvl('church')],['🎉',t('Parties'),ev('party')],['🏆',t('Competitions'),ev('competition')]];
  h+='<div class="card" id="schFruit"><h3 style="margin-top:0">🌱 '+esc(gpT('This year’s fruit · {y}',{y:yr}))+'</h3><div class="mmGrid schStats">'+F.map(function(x){
    return '<div class="mmTile"><div class="mmTileNum">'+x[2]+'</div><div class="mmTileLbl">'+x[0]+' '+esc(x[1])+'</div></div>'; }).join('')+'</div>'+
    '<p class="hint" style="margin:6px 0 0">'+esc(t('These, the days with classes, students enrolled and tests count themselves into the ministry’s numbers — nobody types them.'))+'</p></div>';
  // events
  var evs=d.data.events.slice().sort(function(a,b){ return a.date<b.date ? 1 : -1; });
  h+='<div class="card" id="schEvents"><div class="schHeadRow"><h3 style="margin:0">🎉 '+esc(t('Parties and competitions'))+'</h3><button class="btn dtsAdd" id="schAddEvent" style="margin:0">＋ '+esc(t('Add'))+'</button></div>'+
    (evs.length ? evs.slice(0,20).map(function(e){ return '<button class="schRowBtn" data-scedit="event|'+esc(e.id)+'"><span>'+(e.kind==='party' ? '🎉 ' : e.kind==='competition' ? '🏆 ' : '📌 ')+esc(e.title)+'</span><span class="schRowRight">'+esc(fmtDateNice_(e.date))+'</span></button>'; }).join('')
      : '<p class="sub" style="margin:6px 0 0">'+esc(t('None yet.'))+'</p>')+'</div>';
  return h;
}
/* ---------- Set up ---------- */
function schSetupHtml_(d){
  var st=S.schSet || (S.schSet=JSON.parse(JSON.stringify(d.data.settings)));
  var h=schBackHtml_()+'<div class="card" id="schSetup"><h3 style="margin-top:0">⚙️ '+esc(t('Set up the school'))+'</h3>';
  h+='<h4>'+esc(t('Locations'))+'</h4>'+d.data.locations.map(function(l){ return '<button class="schRowBtn" data-scedit="location|'+esc(l.id)+'"><span>📍 '+esc(l.name)+'</span><span class="schRowRight">'+esc(gpT('{n} classes',{n:d.data.classes.filter(function(c){ return c.locationId===l.id; }).length}))+'</span></button>'; }).join('')+
    '<button class="btn ghost dtsAdd" id="schAddLoc">＋ '+esc(t('Add a location'))+'</button>';
  h+='<h4>'+esc(t('Classes'))+'</h4>'+d.data.classes.map(function(c){ return '<button class="schRowBtn" data-scedit="class|'+esc(c.id)+'"><span>🏫 '+esc(schClassName_(c))+'<span class="hint"> · '+esc([schTeacher_(c), schDaysText_(c), c.time].filter(Boolean).join(' · '))+'</span></span></button>'; }).join('')+
    (d.data.locations.length ? '<button class="btn ghost dtsAdd" id="schAddClass">＋ '+esc(t('Add a class'))+'</button>' : '<p class="hint">'+esc(t('Add a location first.'))+'</p>');
  h+='<h4>'+esc(t('Fee and pass mark'))+'</h4>'+
    '<label class="f" for="scs_fee">'+esc(t('Fee (US$)'))+'</label><input type="number" id="scs_fee" min="0" step="0.5" inputmode="decimal" value="'+esc(st.fee.amount||'')+'">'+
    '<label class="f" for="scs_per">'+esc(t('The fee is for'))+'</label><select id="scs_per"><option value="month"'+(st.fee.per!=='term'?' selected':'')+'>'+esc(t('Each month'))+'</option><option value="term"'+(st.fee.per==='term'?' selected':'')+'>'+esc(t('Each term'))+'</option></select>'+
    '<label class="f" for="scs_pass">'+esc(t('Pass mark (%)'))+'</label><input type="number" id="scs_pass" min="1" max="100" inputmode="numeric" value="'+esc(st.passMark)+'">';
  h+='<h4>'+esc(t('Terms'))+'</h4>'+(st.terms||[]).map(function(x,i){
    return '<div class="schTermRow"><input type="text" data-scterm-f="'+i+'|name" value="'+esc(x.name)+'" placeholder="'+esc(t('Name'))+'" aria-label="'+esc(t('Name'))+'"><input type="date" data-scterm-f="'+i+'|from" value="'+esc(x.from)+'" aria-label="'+esc(t('From'))+'"><input type="date" data-scterm-f="'+i+'|to" value="'+esc(x.to)+'" aria-label="'+esc(t('To'))+'"><button class="gptX" data-sctermrm="'+i+'" aria-label="'+esc(t('Remove'))+'">×</button></div>'; }).join('')+
    '<button class="linkbtn" id="schAddTerm">＋ '+esc(t('Add a term'))+'</button>';
  h+='<button class="btn" id="schSaveSettings"'+(S.schBusy?' disabled':'')+'>'+esc(t('Save'))+'</button></div>';
  if(ydTrackOn_()) h+=ydImportHtml_(d);   // bringing in YDC's old app (end of this file)
  return h;
}
/* ---------- the one form: location, class, student, test, payment, event ---------- */
function schOpenForm_(kind, rec){ S.schForm={ kind:kind, rec:rec }; S.schPage='form'; render(); window.scrollTo(0,0); }
function schFieldHtml_(f, rec){
  var id='scf_'+f[0], v=rec[f[0]]==null ? '' : rec[f[0]], lab='<label class="f" for="'+id+'">'+esc(f[1])+'</label>';
  if(f[2]==='select') return lab+'<select id="'+id+'" data-scf="'+f[0]+'">'+f[3].map(function(o){ return '<option value="'+esc(o[0])+'"'+(String(v)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>';
  if(f[2]==='area') return lab+'<textarea id="'+id+'" data-scf="'+f[0]+'" rows="3" maxlength="'+(f[3]||1000)+'">'+esc(v)+'</textarea>';
  return lab+'<input id="'+id+'" data-scf="'+f[0]+'" type="'+(f[2]||'text')+'" value="'+esc(v)+'"'+(f[3] ? ' '+f[3] : '')+'>';
}
function schFormHtml_(){
  var F=S.schForm, d=schD_(); if(!F) return '';
  var r=F.rec, k=F.kind, today=schToday_(), h=schBackHtml_()+'<div class="card" id="schForm" data-sckind="'+k+'">';
  var classOpts=d.data.classes.map(function(c){ return [c.id, schClassName_(c)]; });
  var titles={ location:r.id ? t('Edit the location') : t('Add a location'), class:r.id ? t('Edit the class') : t('Add a class'), student:r.id ? t('Edit the student') : t('Add a student'),
    test:r.id ? t('Test scores') : t('New test'), payment:t('Record a payment'), event:r.id ? t('Edit') : t('Add a party or competition') };
  h+='<h3 style="margin-top:0">'+esc(titles[k])+'</h3>';
  if(k==='location') h+=schFieldHtml_(['name',t('Name'),'text','maxlength="60"'], r)+schFieldHtml_(['notes',t('Notes'),'area',300], r);
  else if(k==='class'){
    h+=schFieldHtml_(['name',t('Class name or level'),'text','maxlength="60"'], r)+schFieldHtml_(['locationId',t('Location'),'select',d.data.locations.map(function(l){ return [l.id,l.name]; })], r);
    if(ydTrackOn_()) h+=schFieldHtml_(['level',yd_('level'),'select',[['',yd_('noLevel')]].concat(YD_LEVELS.map(function(n){ return [String(n), yd_('levelN',{n:n})]; }))], { level:r.level ? String(r.level) : '' });
    h+='<label class="f">'+esc(t('Teacher'))+'</label>'+ppickHtml_({ key:'sct', people:ppickPeopleFor_({ scope:'ministry', dept:S.mmBrowseDept, ministry:S.mmBrowseMinistry, campus:d.campus }), chosen:r.teacherId ? [r.teacherId] : [],
      onPick:function(id){ S.schForm.rec.teacherId=id; S.schForm.rec.teacherName=''; render(); }, onRemove:function(){ S.schForm.rec.teacherId=''; render(); } });
    if(!r.teacherId) h+=schFieldHtml_(['teacherName',t('Or type a name'),'text','maxlength="60"'], r);
    h+='<label class="f">'+esc(t('Days'))+'</label><div class="schChips">'+SCH_DAYS.map(function(x,i){ var on=(r.days||[]).indexOf(i)>-1; return '<button class="chip'+(on?' on':'')+'" data-scday="'+i+'">'+esc(t(x))+'</button>'; }).join('')+'</div>';
    h+='<div class="dateRow"><div>'+schFieldHtml_(['time',t('Starts'),'time'], r)+'</div><div>'+schFieldHtml_(['end',t('Ends'),'time'], r)+'</div></div>';
  }
  else if(k==='student'){
    h+=schFieldHtml_(['kh',t('Name in Khmer'),'text','maxlength="80"'], r)+schFieldHtml_(['en',t('Name in English letters'),'text','maxlength="80"'], r);
    if(ydTrackOn_()) h+=schFieldHtml_(['level',yd_('level'),'select',[['',yd_('noLevel')]].concat(ydLevelOpts_())], { level:r.level ? String(r.level) : '' });
    h+=schFieldHtml_(['classId',t('Class'),'select',classOpts], r)+
      schFieldHtml_(['sex',t('Sex'),'select',[['',t('Not said')],['m',t('Male')],['f',t('Female')]]], r)+
      schFieldHtml_(['dob',t('Date of birth'),'date','max="'+today+'"'], r)+schFieldHtml_(['village',t('Village'),'text','maxlength="80"'], r)+
      (ydTrackOn_() ? schFieldHtml_(['age',yd_('age'),'number','min="3" max="99" inputmode="numeric"'], { age:r.age||'' })+schFieldHtml_(['phone',yd_('phone'),'tel','maxlength="30" inputmode="tel"'], r) : '')+
      schFieldHtml_(['guardian',t('Parent or guardian'),'text','maxlength="80"'], r)+schFieldHtml_(['guardianPhone',t('Guardian’s phone'),'tel','maxlength="30" inputmode="tel"'], r)+
      schFieldHtml_(['start',t('Started'),'date'], r);
    var fee=r.fee||{ mode:'full' };
    h+='<label class="f" for="scf_feemode">'+esc(t('Fee'))+'</label><select id="scf_feemode" data-scfee="mode"><option value="full"'+(fee.mode==='full'?' selected':'')+'>'+esc(t('Full fee'))+'</option><option value="discount"'+(fee.mode==='discount'?' selected':'')+'>'+esc(t('A discount'))+'</option><option value="free"'+(fee.mode==='free'?' selected':'')+'>'+esc(t('Sponsored — free'))+'</option></select>'+
      (fee.mode==='discount' ? '<label class="f" for="scf_feeamt">'+esc(t('They pay (US$)'))+'</label><input type="number" id="scf_feeamt" data-scfee="amount" min="0" step="0.5" inputmode="decimal" value="'+esc(fee.amount||'')+'">' : '');
    if(r.id) h+=schFieldHtml_(['status',t('Status'),'select',[['active',t('In the school')],['left',t('Left the school')]]], r)+(r.status==='left' ? schFieldHtml_(['leftOn',t('Left on'),'date'], r) : '');
    h+=schFieldHtml_(['notes',t('Notes'),'area',1000], r);
    if(!r.id) h+='<p class="hint">'+esc(t('Take their photo once they’re saved.'))+'</p>';
  }
  else if(k==='test'){
    var subs=[]; d.data.tests.slice().reverse().forEach(function(x){ if(subs.indexOf(x.subject)===-1) subs.push(x.subject); });
    h+=schFieldHtml_(['classId',t('Class'),'select',classOpts], r)+schFieldHtml_(['subject',t('Subject'),'text','maxlength="60" list="schSubjects"'], r)+
      '<datalist id="schSubjects">'+subs.slice(0,20).map(function(x){ return '<option value="'+esc(x)+'">'; }).join('')+'</datalist>'+
      '<div class="dateRow"><div>'+schFieldHtml_(['date',t('Day'),'date'], r)+'</div><div>'+schFieldHtml_(['outOf',t('Out of'),'number','min="1" max="1000" inputmode="numeric"'], r)+'</div></div>';
    var kids=d.data.students.filter(function(s){ return s.classId===r.classId && (schActiveOn_(s, r.date||today) || (r.scores && s.id in r.scores)); }).sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); });
    h+='<h4>'+esc(t('Scores'))+'</h4><p class="hint">'+esc(t('Leave a box empty for someone who was absent.'))+'</p>';
    h+=kids.length ? '<div id="schScores">'+kids.map(function(s){ var v=r.scores && s.id in r.scores ? r.scores[s.id] : '';
      return '<div class="schScoreRow">'+schFace_(s)+'<label for="scsc_'+esc(s.id)+'">'+esc(schName_(s))+'</label><input type="number" id="scsc_'+esc(s.id)+'" data-scscore="'+esc(s.id)+'" min="0" step="0.5" inputmode="decimal" value="'+esc(v)+'"><span class="hint">/ '+esc(r.outOf||'')+'</span></div>'; }).join('')+'</div>'
      : '<p class="sub">'+esc(t('No students in this class yet.'))+'</p>';
    if(r.id){
      var test=schById_(d.data.tests, r.id)||{};
      h+='<h4>📷 '+esc(t('Photos of the marked papers'))+'</h4><div class="schPapers">'+(test.papers||[]).map(function(pid){ var img=S.schPhotos && S.schPhotos[pid];
        return '<div class="schPaper">'+(img ? '<img src="data:image/jpeg;base64,'+esc(img)+'" alt="">' : '<button class="btn ghost" data-scpaper="'+esc(pid)+'">'+esc(t('Show'))+'</button>')+'<button class="gptX" data-scpaperrm="'+esc(pid)+'" aria-label="'+esc(t('Remove'))+'">×</button></div>'; }).join('')+'</div>'+
        ((test.papers||[]).length<6 ? '<label class="btn ghost schPhotoBtn" for="schPaperIn">📷 '+esc(t('Add a photo'))+'</label><input type="file" id="schPaperIn" accept="image/*" capture="environment" style="display:none">' : '');
    }
  }
  else if(k==='payment'){
    var stOpts=d.data.students.filter(function(s){ return s.status!=='left' || s.id===r.studentId; }).sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); }).map(function(s){ return [s.id, schName_(s)+' · '+((schClass_(s.classId)||{}).name||'')]; });
    h+=schFieldHtml_(['studentId',t('Student'),'select',[['','—']].concat(stOpts)], r)+schFieldHtml_(['amount',t('Amount (US$)'),'number','min="0" step="0.25" inputmode="decimal"'], r)+
      schFieldHtml_(['date',t('Paid on'),'date','max="'+today+'"'], r)+schFieldHtml_(['method',t('How'),'select',SCH_METHODS.map(function(x){ return [x[0], t(x[1])]; })], r);
    var st=d.data.settings;
    if(st.fee.per==='term' && st.terms.length) h+=schFieldHtml_(['period',t('For'),'select',st.terms.map(function(x){ return [x.id, x.name]; })], r);
    else h+=schFieldHtml_(['period',t('For the month'),'month'], r);
    h+=schFieldHtml_(['note',t('Note'),'text','maxlength="200"'], r);
  }
  else if(k==='event'){
    h+=schFieldHtml_(['title',t('What'),'text','maxlength="80"'], r)+schFieldHtml_(['kind',t('Kind'),'select',[['party',t('Party')],['competition',t('Competition')],['other',t('Other')]]], r)+
      schFieldHtml_(['date',t('Day'),'date'], r)+schFieldHtml_(['notes',t('Notes'),'area',300], r);
  }
  h+='<div class="schBtnRow"><button class="btn" id="schFormSave"'+(S.schBusy?' disabled':'')+'>'+esc(t('Save'))+'</button><button class="btn ghost" id="schFormCancel">'+esc(t('Cancel'))+'</button></div>';
  if(r.id && k!=='student' && k!=='payment') h+='<button class="linkbtn danger" data-scdel="'+k+'|'+esc(r.id)+'">'+esc(t('Delete'))+'</button>';
  return h+'</div>';
}
/* ---------- photos: taken on the phone, made small here ---------- */
function schShrink_(file, max, cb){
  var reader=new FileReader();
  reader.onload=function(e){
    var img=new Image();
    img.onload=function(){
      var w=img.width, h=img.height, k=Math.min(1, max/Math.max(w,h)); w=Math.round(w*k); h=Math.round(h*k);
      var cv=document.createElement('canvas'); cv.width=w; cv.height=h; cv.getContext('2d').drawImage(img,0,0,w,h);
      var q=0.75, data=cv.toDataURL('image/jpeg', q).split(',')[1];
      while(data.length>390*1024 && q>0.3){ q-=0.1; data=cv.toDataURL('image/jpeg', q).split(',')[1]; }
      cb(data, photoThumbOf_(img));
    };
    img.onerror=function(){ showMsg(t('That photo couldn’t be read.')); };
    img.src=e.target.result;
  };
  reader.readAsDataURL(file);
}
function schPhotoGet_(id){
  if((S.schPhotos=S.schPhotos||{})[id] || (S.schPhotoAsk=S.schPhotoAsk||{})[id]) return;
  S.schPhotoAsk[id]=true;
  run('schoolPhotoGet',[S.auth.user,S.auth.pin,schScope_(),id],function(d){ if(d && d.ok){ S.schPhotos[id]=d.data; render(); } }, function(){ S.schPhotoAsk[id]=false; });
}
/* ---------- binding ---------- */
function schGo_(page){ S.schPage=page; render(); window.scrollTo(0,0); }
function bindSchool_(){
  if(S.view!=='ministry' || !isSchoolMinistry_(S.mmBrowseDept, S.mmBrowseMinistry)) return;
  if(!S.sch || S.sch.key!==schKey_()){ S.schPage=null; S.schForm=null; S.schSet=null; schLoad_(); return; }
  var rt=document.getElementById('schRetry'); if(rt) rt.onclick=function(){ schLoad_(); render(); };
  var d=schD_(); if(!d) return;
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  on('schCountBtn', function(){
    var cur=!!d.data.settings.count, n=d.data.students.filter(function(x){ return schActiveOn_(x, schToday_()); }).length;
    if(!cur && !gpAsk_(gpT('Count from the school tool from now on? It has {n} students right now — that is the number the base will see for Students Enrolled.',{n:n}))) return;
    gpTap(); schCall_('schoolSave',['settings', Object.assign({}, d.data.settings, { count:!cur })], cur ? t('Switched off') : t('Switched on ✓'), function(){ S.schSet=null; });
  });
  on('schBack', function(){ gpTap(); var pg=S.schPage||''; S.schForm=null; S.schSet=null;
    S.schPage = (pg.indexOf('report:')===0) ? 'student:'+pg.slice(7) : (pg==='form' && S.schFormFrom) ? S.schFormFrom : null; S.schFormFrom=null; render(); window.scrollTo(0,0); });
  document.querySelectorAll('#schSetupGo').forEach(function(b){ b.onclick=function(){ gpTap(); S.schSet=null; schGo_('setup'); }; });
  // Today
  document.querySelectorAll('[data-scrollclass]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schRoll.classId=b.getAttribute('data-scrollclass'); S.schRoll.marks=null; render(); }; });
  var rd=document.getElementById('schRollDate'); if(rd) rd.onchange=function(){ if(!rd.value) return; S.schRoll.date=rd.value; S.schRoll.marks=null; render(); };
  document.querySelectorAll('[data-scmark]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-scmark'), R=S.schRoll; R.marks[id]=(ydTrackOn_() ? YD_MARK_NEXT : SCH_MARK_NEXT)[R.marks[id]||'p']; render(); }; });
  bindYdTrack_(); bindYdcBeta_();
  on('schRollSave', function(){ gpTap(); schSaveRoll_(); });
  // Students
  var fd=document.getElementById('schFind'); if(fd) fd.oninput=function(){ S.schFind=fd.value; var pos=fd.selectionStart; render(); var n=document.getElementById('schFind'); if(n){ n.focus(); try { n.setSelectionRange(pos,pos); } catch(e){} } };
  document.querySelectorAll('[data-scclassf]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schClassF=b.getAttribute('data-scclassf'); render(); }; });
  document.querySelectorAll('[data-scstu]').forEach(function(b){ b.onclick=function(){ gpTap(); var id=b.getAttribute('data-scstu'); var s=schStudent_(id); if(s && s.hasPhoto) schPhotoGet_(id); schGo_('student:'+id); }; });
  on('schAddStu', function(){ gpTap(); S.schFormFrom=null; schOpenForm_('student', { kh:'', en:'', classId:S.schClassF || (d.data.classes[0]||{}).id || '', start:schToday_(), fee:{ mode:'full' } }); });
  var pin=document.getElementById('schPhotoIn');
  if(pin) pin.onchange=function(){ var f=pin.files && pin.files[0]; if(!f) return; var sid=S.schPage.slice(8); showMsg(t('Uploading photo…'));
    schShrink_(f, 480, function(data, thumb){ schCall_('schoolPhoto',['student', sid, data, thumb], t('Photo saved ✓'), function(){ (S.schPhotos=S.schPhotos||{})[sid]=data; }); }); };
  document.querySelectorAll('[data-scfaith]').forEach(function(cb){ cb.onchange=function(){
    var s=schStudent_(S.schPage.slice(8)); if(!s) return; var f=Object.assign({}, s.faith||{}); f[cb.getAttribute('data-scfaith')]=cb.checked ? schToday_() : '';
    schCall_('schoolSave',['student', Object.assign({}, s, { faith:f })], t('Saved')); }; });
  document.querySelectorAll('[data-scfaithdate]').forEach(function(inp){ inp.onchange=function(){
    var s=schStudent_(S.schPage.slice(8)); if(!s || !inp.value) return; var f=Object.assign({}, s.faith||{}); f[inp.getAttribute('data-scfaithdate')]=inp.value;
    schCall_('schoolSave',['student', Object.assign({}, s, { faith:f })], t('Saved')); }; });
  document.querySelectorAll('[data-screport]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schReportRange=null; schGo_('report:'+b.getAttribute('data-screport')); }; });
  document.querySelectorAll('[data-scterm]').forEach(function(b){ b.onclick=function(){ var v=b.getAttribute('data-scterm').split('|'); S.schReportRange={ from:v[0], to:v[1] }; render(); }; });
  ['schRepFrom','schRepTo'].forEach(function(id){ var el=document.getElementById(id); if(el) el.onchange=function(){ var r=schReportRange_(); if(!el.value) return; S.schReportRange={ from:id==='schRepFrom' ? el.value : r.from, to:id==='schRepTo' ? el.value : r.to }; render(); }; });
  on('schPrint', function(){ document.body.classList.add('schPrintOn'); try { window.print(); } catch(e){} setTimeout(function(){ document.body.classList.remove('schPrintOn'); }, 500); });
  // Tests
  on('schAddTest', function(){ gpTap(); S.schFormFrom=null; var c=d.data.classes[0]; schOpenForm_('test', { classId:(S.schClassF || (c||{}).id || ''), subject:'', date:schToday_(), outOf:'', scores:{} }); });
  document.querySelectorAll('[data-scscore]').forEach(function(inp){ inp.oninput=function(){ var F=S.schForm; if(!F) return; F.rec.scores=F.rec.scores||{}; var k=inp.getAttribute('data-scscore'); if(inp.value==='') delete F.rec.scores[k]; else F.rec.scores[k]=inp.value; }; });
  var ppi=document.getElementById('schPaperIn');
  if(ppi) ppi.onchange=function(){ var f=ppi.files && ppi.files[0]; if(!f) return; var tid=S.schForm.rec.id; showMsg(t('Uploading photo…'));
    schShrink_(f, 1400, function(data){ schCall_('schoolPhoto',['paper', tid, data], t('Photo saved ✓'), function(r){ (S.schPhotos=S.schPhotos||{})[r.photoId]=data; }); }); };
  document.querySelectorAll('[data-scpaper]').forEach(function(b){ b.onclick=function(){ schPhotoGet_(b.getAttribute('data-scpaper')); }; });
  document.querySelectorAll('[data-scpaperrm]').forEach(function(b){ b.onclick=function(){ if(!gpAsk_(t('Take this photo off?'))) return; schCall_('schoolPhoto',['paper', S.schForm.rec.id, null, null, b.getAttribute('data-scpaperrm')], t('Saved')); }; });
  // Payments
  var per=document.getElementById('schPeriod'); if(per) per.onchange=function(){ S.schPeriod=per.value; render(); };
  on('schAddPay', function(){ gpTap(); S.schFormFrom=null; schOpenForm_('payment', schPayDraft_('')); });
  document.querySelectorAll('[data-scpayfor]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schFormFrom=S.schPage; schOpenForm_('payment', schPayDraft_(b.getAttribute('data-scpayfor'))); }; });
  document.querySelectorAll('[data-screceipt]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schFormFrom=null; schGo_('receipt:'+b.getAttribute('data-screceipt')); }; });
  // Dashboard / events
  on('schAddEvent', function(){ gpTap(); S.schFormFrom=null; schOpenForm_('event', { title:'', kind:'party', date:schToday_(), notes:'' }); });
  // Set up
  on('schAddLoc', function(){ gpTap(); S.schFormFrom='setup'; schOpenForm_('location', { name:'', notes:'' }); });
  on('schAddClass', function(){ gpTap(); S.schFormFrom='setup'; schOpenForm_('class', { name:'', locationId:(d.data.locations[0]||{}).id||'', teacherId:'', teacherName:'', days:[], time:'', end:'' }); });
  var st=S.schSet;
  if(st){
    var sv=function(id, fn){ var el=document.getElementById(id); if(el) el.oninput=el.onchange=function(){ fn(el.value); }; };
    sv('scs_fee', function(v){ st.fee.amount=v; }); sv('scs_per', function(v){ st.fee.per=v; }); sv('scs_pass', function(v){ st.passMark=v; });
    document.querySelectorAll('[data-scterm-f]').forEach(function(el){ el.oninput=el.onchange=function(){ var v=el.getAttribute('data-scterm-f').split('|'); st.terms[Number(v[0])][v[1]]=el.value; }; });
    document.querySelectorAll('[data-sctermrm]').forEach(function(b){ b.onclick=function(){ st.terms.splice(Number(b.getAttribute('data-sctermrm')),1); render(); }; });
    on('schAddTerm', function(){ var today=schToday_(); st.terms.push({ name:'', from:today, to:schAddDays_(today, 90) }); render(); });
    on('schSaveSettings', function(){ gpTap(); schCall_('schoolSave',['settings', st], t('Saved ✓'), function(r){ S.schSet=JSON.parse(JSON.stringify(r.data.settings)); }); });
  }
  // the form
  document.querySelectorAll('[data-scedit]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-scedit').split('|'), list={ location:'locations', class:'classes', student:'students', test:'tests', event:'events' }[v[0]];
    var rec=schById_(d.data[list], v[1]); if(!rec) return; gpTap();
    S.schFormFrom=S.schPage; schOpenForm_(v[0], JSON.parse(JSON.stringify(rec)));
    if(v[0]==='test') (rec.papers||[]).forEach(function(p){ schPhotoGet_(p); });
  }; });
  var F=S.schForm;
  if(F && S.schPage==='form'){
    document.querySelectorAll('[data-scf]').forEach(function(el){ el.oninput=el.onchange=function(e){
      var k=el.getAttribute('data-scf'); F.rec[k]=el.value;
      if(k==='level' && F.kind==='student' && e && e.type==='change'){ var lc=d.data.classes.filter(function(c){ return c.level===Number(el.value); })[0]; if(lc){ F.rec.classId=lc.id; render(); return; } }
      if(e && e.type==='change' && (k==='classId' && F.kind==='test' || k==='status' || k==='outOf')) render();
    }; });
    document.querySelectorAll('[data-scfee]').forEach(function(el){ el.oninput=el.onchange=function(e){ F.rec.fee=F.rec.fee||{ mode:'full' }; F.rec.fee[el.getAttribute('data-scfee')]=el.value; if(e && e.type==='change' && el.getAttribute('data-scfee')==='mode') render(); }; });
    document.querySelectorAll('[data-scday]').forEach(function(b){ b.onclick=function(){ var n=Number(b.getAttribute('data-scday')), ds=F.rec.days=F.rec.days||[], i=ds.indexOf(n); if(i>-1) ds.splice(i,1); else ds.push(n); render(); }; });
    on('schFormCancel', function(){ S.schForm=null; S.schPage=S.schFormFrom||null; S.schFormFrom=null; render(); });
    on('schFormSave', function(){
      gpTap();
      var rec=F.rec;
      if(F.kind==='student' && !String(rec.kh||'').trim() && !String(rec.en||'').trim()){ showMsg(t('Add a name first.')); return; }
      if(F.kind==='test'){ var sc={}; Object.keys(rec.scores||{}).forEach(function(k){ if(rec.scores[k]!=='' && rec.scores[k]!=null){ var n=Number(rec.scores[k]); if(isFinite(n)) sc[k]=n; } });
        var over=Object.keys(sc).filter(function(k){ return sc[k]>Number(rec.outOf) || sc[k]<0; });
        if(over.length){ showMsg(gpT('{n} scores are more than the test is out of.',{n:over.length})); return; }
        rec=Object.assign({}, rec, { scores:sc }); }
      var back=S.schFormFrom;
      schCall_('schoolSave',[F.kind, rec], t('Saved ✓'), function(r){
        S.schForm=null; S.schFormFrom=null;
        if(F.kind==='student' && !F.rec.id && r.saved) S.schPage='student:'+r.saved;
        else if(F.kind==='payment' && r.saved) S.schPage='receipt:'+r.saved;
        else S.schPage=back||null;
        if(F.kind==='test' && !F.rec.id && r.saved && typeof gpConfetti==='function') try { gpConfetti(); } catch(e){}
      });
    });
  }
  document.querySelectorAll('[data-scdel]').forEach(function(b){ b.onclick=function(){
    var v=b.getAttribute('data-scdel').split('|');
    if(!gpAsk_(t('Delete this for good?'))) return;
    var from=S.schFormFrom;
    schCall_('schoolDelete',[v[0], v[1]], t('Deleted'), function(){ S.schForm=null; S.schFormFrom=null; S.schPage=(v[0]==='location'||v[0]==='class') ? 'setup' : (v[0]==='test'||v[0]==='event'||v[0]==='student'||v[0]==='payment') ? (from && from.indexOf('student:')===0 && v[0]!=='student' ? from : null) : null; });
  }; });
  bindPeoplePick_();
}
function schPayDraft_(sid){
  var d=schD_(), st=d.data.settings, s=sid ? schStudent_(sid) : null, period=schCurPeriod_();
  var due=s ? (s.fee && s.fee.mode==='discount' ? Number(s.fee.amount)||0 : s.fee && s.fee.mode==='free' ? 0 : Number(st.fee.amount)||0) : '';
  if(s){ var paid=d.data.payments.filter(function(p){ return p.studentId===s.id && p.period===period; }).reduce(function(a,p){ return a+p.amount; },0); due=Math.max(0, Math.round((due-paid)*100)/100) || ''; }
  return { studentId:sid||'', amount:due, date:schToday_(), method:'cash', period:period, note:'' };
}
/* ==================== YDC's classroom tracking (Dec 2026, from YDC's own app; live for everyone since 18 Dec 2026 — it was beta part 'ydcgrades') ====================
   "Can you look through this file and see how you can add this into the YDC my ministry?" — YDC's Lovable app: Levels 1–12, each day's
   attendance (here · absent · excused · late) with a homework and a quiz score out of 10, the week's targets (3 quizzes, 2 homeworks),
   each month and quarter as percentages, four unit tests a quarter out of 50, and a quarter grade weighted as their app did: quiz,
   homework, attendance 10% each, listening & grammar and reading & writing 20% each, speaking 10%, the final 20% (90 A … 60 D, a pass).
   Attendance, homework, quiz and the final come in from the tracking; the teacher types the rest. Server: schoolRoll's hw / qz,
   schoolUnits, schoolGrade (api.js). A quarter is a calendar quarter. */
var YD_LEVELS=[1,2,3,4,5,6,7,8,9,10,11,12];
var YD_MARK_NEXT={ p:'a', a:'e', e:'l', l:'p' };
var YD_WEEK={ qz:3, hw:2 };
var YD_MAX={ att:30, hw:10, qz:10, lg:100, rw:100, sp:30, fin:50 };
var YD_W={ qz:10, hw:10, att:10, lg:20, rw:20, sp:10, fin:20 };
var YD_TX={
  tab:{en:'Grades',km:'ពិន្ទុ'}, excused:{en:'Excused',km:'មានច្បាប់'}, excusedN:{en:'{n} excused',km:'មានច្បាប់ {n}'},
  rollHint:{en:'Everyone starts as here. Tap a face: absent, excused, late, then here again.',km:'គ្រប់គ្នាចាប់ផ្តើមថាមានវត្តមាន។ ចុចលើមុខ៖ អវត្តមាន មានច្បាប់ យឺត រួចមានវត្តមានវិញ។'},
  level:{en:'Level',km:'កម្រិត'}, noLevel:{en:'No level',km:'គ្មានកម្រិត'}, levelN:{en:'Level {n}',km:'កម្រិត {n}'}, allLevels:{en:'All levels',km:'គ្រប់កម្រិត'},
  dayHead:{en:'Homework and quiz today (out of 10)',km:'កិច្ចការផ្ទះ និងតេស្តខ្លីថ្ងៃនេះ (ពី ១០)'},
  dayHint:{en:'Leave a box empty when there was none. Saved with the roll.',km:'ទុកប្រអប់ទទេ ពេលគ្មាន។ រក្សាទុកជាមួយវត្តមាន។'},
  hw:{en:'Homework',km:'កិច្ចការផ្ទះ'}, qz:{en:'Quiz',km:'តេស្តខ្លី'}, att:{en:'Attendance',km:'វត្តមាន'},
  lg:{en:'Listening & grammar',km:'ការស្តាប់ និងវេយ្យាករណ៍'}, rw:{en:'Reading & writing',km:'ការអាន និងការសរសេរ'}, sp:{en:'Speaking',km:'ការនិយាយ'}, fin:{en:'Final',km:'ប្រឡងចុងក្រោយ'},
  vWeek:{en:'Week',km:'សប្តាហ៍'}, vMonth:{en:'Month',km:'ខែ'}, vQuarter:{en:'Quarter',km:'ត្រីមាស'}, vUnits:{en:'Unit tests',km:'តេស្តមេរៀន'}, vGrades:{en:'Report cards',km:'ប័ណ្ណពិន្ទុ'},
  noClass:{en:'Pick a class.',km:'ជ្រើសរើសថ្នាក់មួយ។'}, noKids:{en:'No students in this class yet.',km:'មិនទាន់មានសិស្សក្នុងថ្នាក់នេះទេ។'},
  student:{en:'Student',km:'សិស្ស'}, days:{en:'Days',km:'ថ្ងៃ'},
  weekHint:{en:'Each week: 3 quizzes and 2 homeworks.',km:'រៀងរាល់សប្តាហ៍៖ តេស្តខ្លី ៣ និងកិច្ចការផ្ទះ ២។'},
  avg:{en:'Average',km:'មធ្យម'}, overall:{en:'Overall',km:'សរុប'}, letter:{en:'Grade',km:'និទ្ទេស'},
  pass:{en:'Pass',km:'ជាប់'}, fail:{en:'Not yet',km:'មិនទាន់ជាប់'},
  unitsHint:{en:'Four unit tests a quarter, each out of 50. Leave a box empty if they didn’t take it.',km:'តេស្តមេរៀនបួនក្នុងមួយត្រីមាស ម្នាក់ៗពី ៥០។ ទុកប្រអប់ទទេ បើពួកគេមិនបានប្រឡង។'},
  saveUnits:{en:'Save the unit tests',km:'រក្សាទុកតេស្តមេរៀន'}, unitsSaved:{en:'Unit tests saved ✓',km:'បានរក្សាទុកតេស្តមេរៀន ✓'},
  gradesHint:{en:'Attendance, homework, quiz and the final come from the tracking and unit tests. Tap a student to type the rest.',km:'វត្តមាន កិច្ចការផ្ទះ តេស្តខ្លី និងប្រឡងចុងក្រោយ មកពីការតាមដាន និងតេស្តមេរៀន។ ចុចលើសិស្សម្នាក់ ដើម្បីវាយបញ្ចូលផ្នែកដែលនៅសល់។'},
  weights:{en:'Quiz, homework, attendance 10% each · listening & grammar, reading & writing 20% each · speaking 10% · final 20%. 60 or more is a pass.',km:'តេស្តខ្លី កិច្ចការផ្ទះ វត្តមាន ១០% ម្នាក់ៗ · ការស្តាប់ និងវេយ្យាករណ៍ ការអាន និងការសរសេរ ២០% ម្នាក់ៗ · ការនិយាយ ១០% · ប្រឡងចុងក្រោយ ២០%។ ៦០ ឡើងទៅគឺជាប់។'},
  fromTrack:{en:'From the tracking: {v}',km:'ពីការតាមដាន៖ {v}'}, noneYet:{en:'nothing yet',km:'មិនទាន់មាន'},
  comment:{en:'Comment',km:'មតិយោបល់'}, saveGrade:{en:'Save the grade',km:'រក្សាទុកពិន្ទុ'}, gradeSaved:{en:'Grade saved ✓',km:'បានរក្សាទុកពិន្ទុ ✓'},
  clearGrade:{en:'Clear what was typed',km:'លុបអ្វីដែលបានវាយ'}, cleared:{en:'Cleared',km:'បានលុប'},
  print:{en:'Print or save as PDF',km:'បោះពុម្ព ឬរក្សាទុកជា PDF'}, printAll:{en:'Print the class',km:'បោះពុម្ពថ្នាក់'},
  card:{en:'Report card',km:'ប័ណ្ណពិន្ទុ'}, typed:{en:'typed',km:'បានវាយ'},
  bad_score:{en:'A score is more than it can be.',km:'ពិន្ទុមួយលើសពីអ្វីដែលអាចមាន។'}, bad_quarter:{en:'That quarter can’t be used.',km:'មិនអាចប្រើត្រីមាសនោះបានទេ។'}
};
function yd_(k, p){ var x=YD_TX[k]; var s=x ? ((typeof LANG!=='undefined' && LANG==='km' && x.km) ? x.km : x.en) : k; if(p) Object.keys(p).forEach(function(n){ s=s.split('{'+n+'}').join(p[n]); }); return s; }
function ydTrackOn_(){ return typeof isYdcMin_==='function' && isYdcMin_(S.mmBrowseDept, S.mmBrowseMinistry); }
function ydLevelChipsHtml_(d, lf){
  var lv=ydRun_().slice(); d.data.classes.forEach(function(c){ if(c.level && lv.indexOf(c.level)<0) lv.push(c.level); });
  d.data.students.forEach(function(s){ var l=ydStuLevel_(s); if(l && lv.indexOf(l)<0) lv.push(l); }); lv.sort(function(a,b){ return a-b; });
  if(!lv.length) return '';
  return '<div class="schChips" id="ydLevels"><button class="chip'+(!lf?' on':'')+'" data-ydlevel="0">'+esc(yd_('allLevels'))+'</button>'+lv.map(function(n){
    return '<button class="chip'+(lf===n?' on':'')+'" data-ydlevel="'+n+'">'+esc(yd_('levelN',{n:n}))+'</button>'; }).join('')+'</div>';
}
function ydDayScoresHtml_(R, kids){
  var box=function(kind, s){ var v=R[kind] && R[kind][s.id]!=null ? R[kind][s.id] : '';
    return '<input type="number" min="0" max="10" step="0.5" inputmode="decimal" data-yd'+kind+'="'+esc(s.id)+'" value="'+esc(v)+'" aria-label="'+esc(yd_(kind)+' · '+schName_(s))+'" placeholder="–">'; };
  return '<div class="ydDay" id="ydDay"><b>'+esc(yd_('dayHead'))+'</b><p class="hint" style="margin:2px 0 6px">'+esc(yd_('dayHint'))+'</p>'+
    '<div class="ydDayRow ydDayHead"><span></span><span>'+esc(yd_('hw'))+'</span><span>'+esc(yd_('qz'))+'</span></div>'+
    kids.map(function(s){ return '<div class="ydDayRow" data-ydrow="'+esc(s.id)+'"><span class="ydDayName">'+esc(schName_(s))+'</span>'+box('hw', s)+box('qz', s)+'</div>'; }).join('')+'</div>';
}
/* ---- the numbers, from the rolls ---- */
function ydQuarterOf_(day){ return day.slice(0,4)+'-Q'+(Math.floor((Number(day.slice(5,7))-1)/3)+1); }
function ydQuarterRange_(q){ var y=q.slice(0,4), n=Number(q.slice(6)), m1=(n-1)*3+1, m3=m1+2; var last=new Date(Date.UTC(Number(y), m3, 0)).getUTCDate();
  return { from:y+'-'+(m1<10?'0':'')+m1+'-01', to:y+'-'+(m3<10?'0':'')+m3+'-'+(last<10?'0':'')+last }; }
function ydMonthRange_(ym){ var last=new Date(Date.UTC(Number(ym.slice(0,4)), Number(ym.slice(5,7)), 0)).getUTCDate(); return { from:ym+'-01', to:ym+'-'+(last<10?'0':'')+last }; }
function ydMonday_(day){ var x=new Date(day+'T00:00:00Z'); x.setUTCDate(x.getUTCDate()-((x.getUTCDay()+6)%7)); return x.toISOString().slice(0,10); }
function ydTrack_(sid, from, to){
  var d=schD_(), o={ n:0, att:0, hw:[], qz:[] };
  (d.rolls||[]).forEach(function(r){ if(r.date<from || r.date>to) return; var m=r.marks && r.marks[sid];
    if(m){ o.n++; if(m!=='a') o.att++; }
    if(r.hw && r.hw[sid]!=null) o.hw.push(Number(r.hw[sid])); if(r.qz && r.qz[sid]!=null) o.qz.push(Number(r.qz[sid])); });
  var avg=function(a){ return a.length ? a.reduce(function(x,y){ return x+y; },0)/a.length : null; };
  o.attPct=o.n ? Math.round(o.att/o.n*100) : null; o.hwAvg=avg(o.hw); o.qzAvg=avg(o.qz);
  o.hwPct=o.hwAvg==null ? null : Math.round(o.hwAvg*10); o.qzPct=o.qzAvg==null ? null : Math.round(o.qzAvg*10);
  return o;
}
function ydUnits_(q, sid){ var d=schD_(), b=d.data.units && d.data.units[q]; return (b && b[sid]) || [null,null,null,null]; }
function ydUnitAvg_(q, sid){ var a=ydUnits_(q, sid).filter(function(v){ return v!=null; }); return a.length ? a.reduce(function(x,y){ return x+Number(y); },0)/a.length : null; }
function ydR1_(n){ return Math.round(n*10)/10; }
/* the quarter grade: what was typed, else the tracking and the unit tests */
function ydGrade_(q, sid){
  var d=schD_(), g=(d.data.grades && d.data.grades[q] && d.data.grades[q][sid]) || {}, R=ydQuarterRange_(q), tr=ydTrack_(sid, R.from, R.to), ua=ydUnitAvg_(q, sid);
  var auto={ att:tr.attPct==null ? null : ydR1_(tr.attPct/100*YD_MAX.att), hw:tr.hwAvg==null ? null : ydR1_(tr.hwAvg), qz:tr.qzAvg==null ? null : ydR1_(tr.qzAvg), fin:ua==null ? null : ydR1_(ua) };
  var v={}, any=false, sum=0;
  Object.keys(YD_MAX).forEach(function(k){ var x=g[k]!=null ? Number(g[k]) : (auto[k]!=null ? auto[k] : null); v[k]=x; if(x!=null){ any=true; sum+=x/YD_MAX[k]*100*YD_W[k]/100; } });
  var ov=any ? Math.round(sum*10)/10 : null;
  return { typed:g, auto:auto, v:v, overall:ov, letter:ov==null ? '' : ov>=90 ? 'A' : ov>=80 ? 'B' : ov>=70 ? 'C' : ov>=60 ? 'D' : 'F', pass:ov!=null && ov>=60, comment:g.comment||'' };
}
/* ---- the Grades tab ---- */
function ydS_(){ var d=schD_(), today=schToday_();
  var Y=S.yd || (S.yd={ view:'week', classId:'', wk:ydMonday_(today), mon:today.slice(0,7), q:ydQuarterOf_(today), edit:'' });
  if(!Y.classId || !schClass_(Y.classId)) Y.classId=(S.schRoll && schClass_(S.schRoll.classId)) ? S.schRoll.classId : ((d.data.classes[0]||{}).id||'');
  return Y; }
function ydQuarterPickHtml_(Y){
  var y=Number(Y.q.slice(0,4)), now=Number(schToday_().slice(0,4)), h='<div class="schChips ydQ" id="ydQuarter">';
  h+='<button class="chip" data-ydqy="'+(y-1)+'"'+(y-1<2024?' disabled':'')+'>‹ '+(y-1)+'</button>';
  [1,2,3,4].forEach(function(n){ var k=y+'-Q'+n; h+='<button class="chip'+(Y.q===k?' on':'')+'" data-ydq="'+k+'">Q'+n+' '+y+'</button>'; });
  if(y<now) h+='<button class="chip" data-ydqy="'+(y+1)+'">'+(y+1)+' ›</button>';
  return h+'</div>'; }
function ydGradesHtml_(d){
  if(!d.data.classes.length) return schNeedSetupHtml_(d);
  var Y=ydS_(), c=schClass_(Y.classId), h='';
  if(Y.edit) return ydGradeFormHtml_(Y);
  h+='<div class="card" id="ydGrades"><h3 style="margin-top:0">📈 '+esc(yd_('tab'))+' <span class="betaTagInline">'+(typeof betaTag_==='function' ? betaTag_() : '')+'</span></h3>';
  h+='<div class="schChips" id="ydClasses">'+d.data.classes.map(function(x){ return '<button class="chip'+(x.id===Y.classId?' on':'')+'" data-ydclass="'+esc(x.id)+'">'+esc(x.name)+(x.level ? ' · '+esc(yd_('levelN',{n:x.level})) : '')+'</button>'; }).join('')+'</div>';
  h+='<div class="schChips ydViews" id="ydViews">'+[['week','vWeek'],['month','vMonth'],['quarter','vQuarter'],['units','vUnits'],['grades','vGrades']].map(function(v){
    return '<button class="chip'+(Y.view===v[0]?' on':'')+'" data-ydview="'+v[0]+'" aria-pressed="'+(Y.view===v[0])+'">'+esc(yd_(v[1]))+'</button>'; }).join('')+'</div>';
  var kids=c ? schInClass_(c.id, schToday_()) : [];
  if(!c) return h+'<p class="sub">'+esc(yd_('noClass'))+'</p></div>';
  if(!kids.length) return h+'<p class="sub">'+esc(yd_('noKids'))+'</p></div>';
  if(Y.view==='week') h+=ydWeekHtml_(Y, kids);
  else if(Y.view==='month') h+=ydMonthHtml_(Y, kids);
  else if(Y.view==='quarter') h+=ydQuarterHtml_(Y, kids);
  else if(Y.view==='units') h+=ydUnitsHtml_(Y, kids);
  else h+=ydReportsHtml_(Y, kids, c);
  return h+'</div>';
}
function ydMonthName_(ym){ var d=new Date(ym+'-01T00:00:00'); return isNaN(d) ? ym : d.toLocaleDateString(LANG==='km'?'km-KH':'en-GB', { month:'long', year:'numeric' }); }
var ydPct_=function(v){ return v==null ? '—' : v+'%'; };
function ydWeekHtml_(Y, kids){
  var from=Y.wk, to=schAddDays_(Y.wk, 6);
  var h='<div class="ydNav"><button class="btn ghost small" data-ydwk="-7" aria-label="‹">‹</button><b>'+esc(fmtDateNice_(from)+' – '+fmtDateNice_(to))+'</b><button class="btn ghost small" data-ydwk="7" aria-label="›"'+(to>=schToday_()?' disabled':'')+'>›</button></div>';
  h+='<p class="hint">'+esc(yd_('weekHint'))+'</p><div class="ydScroll"><table class="schTbl ydTbl" id="ydWeekTbl"><thead><tr><th>'+esc(yd_('student'))+'</th><th class="num">'+esc(yd_('days'))+'</th><th class="num">'+esc(yd_('qz'))+'</th><th class="num">'+esc(yd_('hw'))+'</th></tr></thead><tbody>';
  kids.forEach(function(s){ var tr=ydTrack_(s.id, from, to), qn=tr.qz.length, hn=tr.hw.length;
    h+='<tr data-ydwrow="'+esc(s.id)+'"><td>'+esc(schName_(s))+'</td><td class="num">'+(tr.n ? tr.att+'/'+tr.n : '—')+'</td>'+
      '<td class="num'+(qn>=YD_WEEK.qz?' ydMet':'')+'">'+qn+'/'+YD_WEEK.qz+(qn>=YD_WEEK.qz?' ✓':'')+(tr.qzAvg!=null ? '<div class="hint">'+esc(yd_('avg'))+' '+ydR1_(tr.qzAvg)+'</div>' : '')+'</td>'+
      '<td class="num'+(hn>=YD_WEEK.hw?' ydMet':'')+'">'+hn+'/'+YD_WEEK.hw+(hn>=YD_WEEK.hw?' ✓':'')+(tr.hwAvg!=null ? '<div class="hint">'+esc(yd_('avg'))+' '+ydR1_(tr.hwAvg)+'</div>' : '')+'</td></tr>'; });
  return h+'</tbody></table></div>';
}
function ydMonthHtml_(Y, kids){
  var R=ydMonthRange_(Y.mon), next=schAddDays_(R.to, 1).slice(0,7), prev=schAddDays_(R.from, -1).slice(0,7);
  var h='<div class="ydNav"><button class="btn ghost small" data-ydmon="'+prev+'" aria-label="‹">‹</button><b>'+esc(ydMonthName_(Y.mon))+'</b><button class="btn ghost small" data-ydmon="'+next+'" aria-label="›"'+(next>schToday_().slice(0,7)?' disabled':'')+'>›</button></div>';
  return h+ydPctTableHtml_('ydMonthTbl', kids, R, null);
}
function ydQuarterHtml_(Y, kids){ return ydQuarterPickHtml_(Y)+ydPctTableHtml_('ydQuarterTbl', kids, ydQuarterRange_(Y.q), Y.q); }
function ydPctTableHtml_(id, kids, R, q){
  var h='<div class="ydScroll"><table class="schTbl ydTbl" id="'+id+'"><thead><tr><th>'+esc(yd_('student'))+'</th><th class="num">'+esc(yd_('att'))+'</th><th class="num">'+esc(yd_('hw'))+'</th><th class="num">'+esc(yd_('qz'))+'</th>'+
    (q ? '<th class="num">'+esc(yd_('vUnits'))+'</th><th class="num">'+esc(yd_('overall'))+'</th>' : '')+'</tr></thead><tbody>';
  kids.forEach(function(s){ var tr=ydTrack_(s.id, R.from, R.to), g=q ? ydGrade_(q, s.id) : null, ua=q ? ydUnitAvg_(q, s.id) : null;
    h+='<tr data-ydprow="'+esc(s.id)+'"><td>'+esc(schName_(s))+'</td><td class="num">'+ydPct_(tr.attPct)+(tr.n ? '<div class="hint">'+tr.att+'/'+tr.n+'</div>' : '')+'</td><td class="num">'+ydPct_(tr.hwPct)+'</td><td class="num">'+ydPct_(tr.qzPct)+'</td>'+
      (q ? '<td class="num">'+(ua==null ? '—' : ydR1_(ua)+'/50')+'</td><td class="num">'+(g.overall==null ? '—' : '<b>'+g.overall+'%</b> '+esc(g.letter)) +'</td>' : '')+'</tr>'; });
  return h+'</tbody></table></div>';
}
function ydUnitsHtml_(Y, kids){
  var U=Y.units && Y.units.q===Y.q && Y.units.cls===Y.classId ? Y.units : (Y.units={ q:Y.q, cls:Y.classId, v:{} });
  kids.forEach(function(s){ if(!U.v[s.id]) U.v[s.id]=ydUnits_(Y.q, s.id).map(function(x){ return x==null ? '' : String(x); }); });
  var h=ydQuarterPickHtml_(Y)+'<p class="hint">'+esc(yd_('unitsHint'))+'</p><div class="ydScroll"><table class="schTbl ydTbl ydUnits" id="ydUnitsTbl"><thead><tr><th>'+esc(yd_('student'))+'</th>'+
    [1,2,3,4].map(function(n){ return '<th class="num">U'+n+'</th>'; }).join('')+'<th class="num">'+esc(yd_('avg'))+'</th></tr></thead><tbody>';
  kids.forEach(function(s){ var a=U.v[s.id]; var nums=a.filter(function(x){ return x!==''; }).map(Number);
    h+='<tr data-ydurow="'+esc(s.id)+'"><td>'+esc(schName_(s))+'</td>'+[0,1,2,3].map(function(i){ return '<td><input type="number" min="0" max="50" step="0.5" inputmode="decimal" data-ydunit="'+esc(s.id)+'|'+i+'" value="'+esc(a[i])+'" aria-label="'+esc(schName_(s)+' U'+(i+1))+'"></td>'; }).join('')+
      '<td class="num" data-ydavg="'+esc(s.id)+'">'+(nums.length ? ydR1_(nums.reduce(function(x,y){ return x+y; },0)/nums.length) : '—')+'</td></tr>'; });
  return h+'</tbody></table></div><button class="btn" id="ydUnitsSave"'+(S.schBusy?' disabled':'')+'>'+esc(yd_('saveUnits'))+'</button>';
}
function ydReportsHtml_(Y, kids, c){
  var h=ydQuarterPickHtml_(Y)+'<p class="hint noPrint">'+esc(yd_('gradesHint'))+'</p>';
  h+='<div class="schPrint" id="ydReportPrint"><div class="ydPrintHead"><b>'+esc(t(S.mmBrowseMinistry))+' · '+esc(schClassName_(c))+'</b> · '+esc(Y.q.replace('-',' '))+'</div>';
  h+='<div class="ydRepList" id="ydReportTbl">';
  kids.forEach(function(s){ var g=ydGrade_(Y.q, s.id), part=function(k, lab){ var x=g.v[k]; return '<span class="ydPart'+(g.typed[k]!=null ? ' ydTyped' : '')+'">'+esc(lab)+' <b>'+(x==null ? '—' : x+'/'+YD_MAX[k])+'</b></span>'; };
    h+='<button class="ydRepRow" data-ydgrade="'+esc(s.id)+'"><span class="ydRepTop"><span class="ydRepName">'+esc(schName_(s))+'</span>'+
      (g.overall==null ? '<span class="hint">—</span>' : '<span class="ydRepOv"><b>'+g.overall+'%</b> <span class="ydLetter l-'+g.letter+'">'+esc(g.letter)+'</span> <small>'+esc(g.pass ? yd_('pass') : yd_('fail'))+'</small></span>')+'</span>'+
      '<span class="ydParts">'+part('att', yd_('att'))+part('hw', yd_('hw'))+part('qz', yd_('qz'))+part('lg', yd_('lg'))+part('rw', yd_('rw'))+part('sp', yd_('sp'))+part('fin', yd_('fin'))+'</span></button>'; });
  h+='</div><p class="hint">'+esc(yd_('weights'))+'</p></div>';
  return h+'<button class="btn ghost noPrint" id="ydPrintAll">🖨️ '+esc(yd_('printAll'))+'</button>';
}
function ydGradeFormHtml_(Y){
  var s=schStudent_(Y.edit); if(!s){ Y.edit=''; return ''; }
  var g=ydGrade_(Y.q, s.id), F=Y.form && Y.form.sid===s.id && Y.form.q===Y.q ? Y.form : (Y.form={ sid:s.id, q:Y.q, v:{}, comment:g.comment });
  Object.keys(YD_MAX).forEach(function(k){ if(!(k in F.v)) F.v[k]=g.typed[k]!=null ? String(g.typed[k]) : ''; });
  var h='<button class="linkbtn noPrint" id="ydGradeBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(yd_('vGrades'))+'</button>';
  h+='<div class="card schPrint" id="ydGradeCard"><h3 style="margin-top:0">📄 '+esc(yd_('card'))+'</h3><div class="schStuName">'+esc(schName_(s))+'</div>'+(schOtherName_(s) ? '<div class="sub">'+esc(schOtherName_(s))+'</div>' : '')+
    '<p class="hint">'+esc(t(S.mmBrowseMinistry))+' · '+esc(schClassName_(schClass_(s.classId)))+' · '+esc(Y.q.replace('-',' '))+'</p>'+
    '<table class="schTbl" id="ydGradeSum"><tbody>'+['att','hw','qz','lg','rw','sp','fin'].map(function(k){ var x=g.v[k];
      return '<tr><td>'+esc(yd_(k))+' <span class="hint">('+YD_W[k]+'%)</span></td><td class="num">'+(x==null ? '—' : x+' / '+YD_MAX[k])+'</td></tr>'; }).join('')+
    '<tr><td><b>'+esc(yd_('overall'))+'</b></td><td class="num"><b>'+(g.overall==null ? '—' : g.overall+'% · '+esc(g.letter)+' · '+esc(g.pass ? yd_('pass') : yd_('fail')))+'</b></td></tr></tbody></table>'+
    (g.comment ? '<p id="ydGradeComment"><b>'+esc(yd_('comment'))+':</b> '+esc(g.comment)+'</p>' : '')+
    '<button class="btn ghost noPrint" id="ydPrintOne">🖨️ '+esc(yd_('print'))+'</button></div>';
  h+='<div class="card noPrint" id="ydGradeForm">'+['lg','rw','sp','fin','att','hw','qz'].map(function(k){ var au=g.auto[k];
    return '<label class="f" for="ydg_'+k+'">'+esc(yd_(k))+' <span class="hint">/ '+YD_MAX[k]+'</span></label><input type="number" id="ydg_'+k+'" data-ydg="'+k+'" min="0" max="'+YD_MAX[k]+'" step="0.5" inputmode="decimal" value="'+esc(F.v[k])+'"'+(au!=null ? ' placeholder="'+esc(String(au))+'"' : '')+'>'+
      (k in g.auto ? '<p class="hint" style="margin:2px 0 0">'+esc(yd_('fromTrack',{v:au==null ? yd_('noneYet') : au+' / '+YD_MAX[k]}))+'</p>' : ''); }).join('')+
    '<label class="f" for="ydg_comment">'+esc(yd_('comment'))+'</label><textarea id="ydg_comment" rows="3" maxlength="600">'+esc(F.comment||'')+'</textarea>'+
    '<div class="schBtnRow"><button class="btn" id="ydGradeSave"'+(S.schBusy?' disabled':'')+'>'+esc(yd_('saveGrade'))+'</button>'+
    (Object.keys(g.typed).some(function(k){ return k in YD_MAX || k==='comment'; }) ? '<button class="linkbtn danger" id="ydGradeClear">'+esc(yd_('clearGrade'))+'</button>' : '')+'</div></div>';
  return h;
}
function ydErr_(e){ return YD_TX[e] ? yd_(e) : schErr_(e); }
function ydCall_(fn, extra, okMsg, then){
  if(S.schBusy) return; S.schBusy=true; render();
  run(fn,[S.auth.user,S.auth.pin,schScope_()].concat(extra),function(d){ S.schBusy=false;
    if(d && d.ok){ schAdopt_(d); if(okMsg) showMsg(okMsg); if(then) then(d); } else showMsg(ydErr_(d && d.err)); render(); },
    function(){ S.schBusy=false; showMsg(t('Connection problem — try again.')); render(); });
}
function ydPrint_(){ document.body.classList.add('schPrintOn'); try { window.print(); } catch(e){} setTimeout(function(){ document.body.classList.remove('schPrintOn'); }, 500); }
function bindYdTrack_(){
  if(!ydTrackOn_()) return;
  document.querySelectorAll('[data-ydlevel]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schLevelF=Number(b.getAttribute('data-ydlevel'))||0; render(); }; });
  document.querySelectorAll('[data-ydhw],[data-ydqz]').forEach(function(inp){ inp.oninput=function(){ var R=S.schRoll; if(!R) return; var kind=inp.hasAttribute('data-ydhw') ? 'hw' : 'qz', sid=inp.getAttribute('data-yd'+kind);
    R[kind]=R[kind]||{}; if(inp.value==='') delete R[kind][sid]; else R[kind][sid]=inp.value; }; });
  if(!document.getElementById('ydGrades') && !document.getElementById('ydGradeCard')) return;
  var Y=ydS_();
  document.querySelectorAll('[data-ydclass]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.classId=b.getAttribute('data-ydclass'); Y.units=null; render(); }; });
  document.querySelectorAll('[data-ydview]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.view=b.getAttribute('data-ydview'); render(); }; });
  document.querySelectorAll('[data-ydwk]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.wk=schAddDays_(Y.wk, Number(b.getAttribute('data-ydwk'))); render(); }; });
  document.querySelectorAll('[data-ydmon]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.mon=b.getAttribute('data-ydmon'); render(); }; });
  document.querySelectorAll('[data-ydq]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.q=b.getAttribute('data-ydq'); Y.units=null; render(); }; });
  document.querySelectorAll('[data-ydqy]').forEach(function(b){ b.onclick=function(){ gpTap(); Y.q=b.getAttribute('data-ydqy')+Y.q.slice(4); Y.units=null; render(); }; });
  document.querySelectorAll('[data-ydunit]').forEach(function(inp){ inp.oninput=function(){ var p=inp.getAttribute('data-ydunit').split('|'), U=Y.units; if(!U || !U.v[p[0]]) return; U.v[p[0]][+p[1]]=inp.value;
    var nums=U.v[p[0]].filter(function(x){ return x!==''; }).map(Number), cell=document.querySelector('[data-ydavg="'+p[0]+'"]');
    if(cell) cell.textContent=nums.length ? ydR1_(nums.reduce(function(x,y){ return x+y; },0)/nums.length) : '—'; }; });
  var us=document.getElementById('ydUnitsSave'); if(us) us.onclick=function(){ gpTap(); var U=Y.units, out={};
    Object.keys(U.v).forEach(function(sid){ out[sid]=U.v[sid].map(function(x){ return x==='' ? null : Number(x); }); });
    if(Object.keys(out).some(function(sid){ return out[sid].some(function(x){ return x!=null && (!(x>=0) || x>50); }); })){ showMsg(yd_('bad_score')); return; }
    ydCall_('schoolUnits',[Y.q, Y.classId, out], yd_('unitsSaved'), function(){ Y.units=null; }); };
  document.querySelectorAll('[data-ydgrade]').forEach(function(r){ var go=function(){ gpTap(); Y.edit=r.getAttribute('data-ydgrade'); Y.form=null; render(); window.scrollTo(0,0); };
    r.onclick=go; r.onkeydown=function(e){ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } }; });
  var pa=document.getElementById('ydPrintAll'); if(pa) pa.onclick=ydPrint_;
  var po=document.getElementById('ydPrintOne'); if(po) po.onclick=ydPrint_;
  var gb=document.getElementById('ydGradeBack'); if(gb) gb.onclick=function(){ gpTap(); Y.edit=''; Y.form=null; render(); };
  document.querySelectorAll('[data-ydg]').forEach(function(inp){ inp.oninput=function(){ if(Y.form) Y.form.v[inp.getAttribute('data-ydg')]=inp.value; }; });
  var gc=document.getElementById('ydg_comment'); if(gc) gc.oninput=function(){ if(Y.form) Y.form.comment=gc.value; };
  var gs=document.getElementById('ydGradeSave'); if(gs) gs.onclick=function(){ gpTap(); var F=Y.form, rec={ comment:F.comment||'' };
    for(var k in YD_MAX){ var v=F.v[k]; if(v==='' || v==null) continue; var n=Number(v); if(!(n>=0) || n>YD_MAX[k]){ showMsg(yd_('bad_score')); return; } rec[k]=n; }
    ydCall_('schoolGrade',[Y.q, F.sid, rec], yd_('gradeSaved'), function(){ Y.form=null; }); };
  var gx=document.getElementById('ydGradeClear'); if(gx) gx.onclick=function(){ if(!gpAsk_(yd_('clearGrade')+'?')) return; ydCall_('schoolGrade',[Y.q, Y.form.sid, null], yd_('cleared'), function(){ Y.form=null; }); };
}
/* ==================== YDC's classroom, laid out like YDC's own app (Dec 2026, Andrew; live since 18 Dec 2026) ====================
   "Make the YDC section in the beta like how it was set up in the zip … easy and clear to use … a data base for students where each
   student will have a profile with their face and their name … an online testing for the school's testing into what level English
   they are in … we only run 2 levels, level 9 and …" (the old app filtered its pages by Level 5 and Level 9, so those are the levels
   shown until the leader picks others) — "and transfer the data like the students and their information and the attendance and grade".
   - Tabs: Today (the roll, homework and quiz) · Students · Grades · Level test · Finance, then Tests · Payments · Dashboard in Our tools.
   - Each student has their own level (`level`, else their class's), phone and age; their profile shows this quarter's attendance,
     homework, quiz, unit tests and grade, the level test that placed them, and their last days.
   - The level test (ydt*): written in the app (or pasted), taken by a student on any phone from a link (public/ydctest.html), scored on
     the server; each result is placed as a new student or one already here, in a level and a class. Server: ydcTest* (api.js).
   - Bringing in the old app (ydi*): Set up → the files Lovable exports (CSV, or their zip) read here on the phone → schoolImport. */
Object.assign(YD_TX, {
  tabClass:{en:'Class',km:'ថ្នាក់'}, tabTest:{en:'Level test',km:'តេស្តកម្រិត'},
  age:{en:'Age',km:'អាយុ'}, phone:{en:'Phone',km:'លេខទូរស័ព្ទ'}, ageN:{en:'{n} years old',km:'អាយុ {n} ឆ្នាំ'},
  thisQ:{en:'This quarter · {q}',km:'ត្រីមាសនេះ · {q}'}, unitN:{en:'Unit {n}',km:'មេរៀន {n}'}, openCard:{en:'Open the report card',km:'បើកប័ណ្ណពិន្ទុ'},
  lastDays:{en:'Last days in class',km:'ថ្ងៃចុងក្រោយក្នុងថ្នាក់'}, noDays:{en:'No days in class yet.',km:'មិនទាន់មានថ្ងៃក្នុងថ្នាក់ទេ។'},
  here:{en:'Here',km:'មក'}, absent:{en:'Absent',km:'អវត្តមាន'}, late:{en:'Late',km:'យឺត'},
  placedBy:{en:'Level test {date}: {s} of {m} · qualified for Level {n}',km:'តេស្តកម្រិត {date}៖ {s} ពី {m} · សមនឹងកម្រិត {n}'},
  placedNo:{en:'Level test {date}: {s} of {m}',km:'តេស្តកម្រិត {date}៖ {s} ពី {m}'},
  // the level test
  ytHead:{en:'English level test',km:'តេស្តកម្រិតភាសាអង់គ្លេស'},
  ytWhat:{en:'A new student takes the test on a phone. Their score shows which level they qualify for, and the class we would put them in.',km:'សិស្សថ្មីធ្វើតេស្តនៅលើទូរស័ព្ទ។ ពិន្ទុរបស់ពួកគេបង្ហាញកម្រិតដែលពួកគេសម ហើយថ្នាក់ដែលយើងនឹងដាក់ពួកគេ។'},
  ytNone:{en:'There is no test yet.',km:'មិនទាន់មានតេស្តទេ។'}, ytNoneLead:{en:'Ask YDC’s leader to put the test in.',km:'សូមសួរអ្នកដឹកនាំ YDC ឲ្យដាក់តេស្តចូល។'},
  ytSetup:{en:'Put the test in',km:'ដាក់តេស្តចូល'}, ytEdit:{en:'Edit the test',km:'កែតេស្ត'},
  ytStart:{en:'Start the test on this phone',km:'ចាប់ផ្តើមតេស្តនៅលើទូរស័ព្ទនេះ'}, ytLinkBtn:{en:'Link for students',km:'តំណសម្រាប់សិស្ស'},
  ytLinkHint:{en:'Anyone with this link can take the test — send it to a new student, or show the QR code.',km:'អ្នកណាដែលមានតំណនេះអាចធ្វើតេស្តបាន — ផ្ញើទៅសិស្សថ្មី ឬបង្ហាញកូដ QR។'},
  ytNewLink:{en:'Make a new link (the old one stops)',km:'បង្កើតតំណថ្មី (តំណចាស់ឈប់ដំណើរការ)'},
  ytQs:{en:'{n} questions · {m} points',km:'សំណួរ {n} · {m} ពិន្ទុ'},
  ytRun:{en:'Levels we run',km:'កម្រិតដែលយើងបង្រៀន'}, ytRunHint:{en:'A student is placed in the highest of these they qualify for.',km:'សិស្សត្រូវបានដាក់ក្នុងកម្រិតខ្ពស់បំផុតក្នុងចំណោមទាំងនេះ ដែលពួកគេសម។'},
  ytWaiting:{en:'Results waiting · {n}',km:'លទ្ធផលកំពុងរង់ចាំ · {n}'}, ytNoResults:{en:'No results yet. When a student finishes the test, it shows here.',km:'មិនទាន់មានលទ្ធផលទេ។ ពេលសិស្សធ្វើតេស្តចប់ វានឹងបង្ហាញនៅទីនេះ។'},
  ytPlacedList:{en:'Placed · {n}',km:'បានដាក់ · {n}'},
  ytQual:{en:'Qualifies for Level {n}',km:'សមនឹងកម្រិត {n}'}, ytPut:{en:'→ Level {n} class',km:'→ ថ្នាក់កម្រិត {n}'}, ytNoBands:{en:'Set the scores for each level to see this.',km:'កំណត់ពិន្ទុសម្រាប់កម្រិតនីមួយៗ ដើម្បីមើលនេះ។'},
  ytToMark:{en:'{n} to mark',km:'{n} ត្រូវដាក់ពិន្ទុ'}, ytScore:{en:'{s} of {m}',km:'{s} ពី {m}'},
  ytAnswers:{en:'Their answers',km:'ចម្លើយរបស់ពួកគេ'}, ytRight:{en:'Right answer: {a}',km:'ចម្លើយត្រូវ៖ {a}'}, ytNoAns:{en:'No answer',km:'គ្មានចម្លើយ'},
  ytMarkHint:{en:'You mark this one: give points out of {n}.',km:'អ្នកដាក់ពិន្ទុសំណួរនេះ៖ ផ្តល់ពិន្ទុពី {n}។'}, ytSaveMarks:{en:'Save the marks',km:'រក្សាទុកពិន្ទុ'}, ytMarksSaved:{en:'Marks saved ✓',km:'បានរក្សាទុកពិន្ទុ ✓'},
  ytPlace:{en:'Place them',km:'ដាក់ពួកគេ'}, ytInClass:{en:'In the class',km:'ក្នុងថ្នាក់'},
  ytAddNew:{en:'Add as a new student',km:'បន្ថែមជាសិស្សថ្មី'}, ytSame:{en:'Or: the same as a student we have',km:'ឬ៖ ជាសិស្សដែលយើងមានស្រាប់'},
  ytSameBtn:{en:'Put the result on their profile',km:'ដាក់លទ្ធផលលើប្រវត្តិរូបរបស់ពួកគេ'}, ytPlaced:{en:'Placed ✓',km:'បានដាក់ ✓'},
  ytOpenStu:{en:'Open their profile',km:'បើកប្រវត្តិរូបរបស់ពួកគេ'}, ytDel:{en:'Delete this result',km:'លុបលទ្ធផលនេះ'},
  ytAddedAt:{en:'Took the test {date}',km:'បានធ្វើតេស្ត {date}'}, ytParent:{en:'Parent',km:'ឪពុកម្តាយ'},
  // the editor
  ytTitle:{en:'Title',km:'ចំណងជើង'}, ytIntro:{en:'What the student reads first',km:'អ្វីដែលសិស្សអានមុន'},
  ytShow:{en:'Show the student their level when they finish',km:'បង្ហាញកម្រិតដល់សិស្ស ពេលពួកគេធ្វើចប់'},
  ytBands:{en:'Scores for each level',km:'ពិន្ទុសម្រាប់កម្រិតនីមួយៗ'}, ytBandsHint:{en:'From this score up, they qualify for this level. The highest one they reach counts.',km:'ចាប់ពីពិន្ទុនេះឡើងទៅ ពួកគេសមនឹងកម្រិតនេះ។ កម្រិតខ្ពស់បំផុតដែលពួកគេឈានដល់ ត្រូវរាប់។'},
  ytFrom:{en:'From',km:'ចាប់ពី'}, ytBandAdd:{en:'Add a level',km:'បន្ថែមកម្រិត'}, ytBandAuto:{en:'Spread over the levels we run',km:'ចែកតាមកម្រិតដែលយើងបង្រៀន'},
  ytQuestions:{en:'Questions',km:'សំណួរ'}, ytQ:{en:'Question',km:'សំណួរ'}, ytSec:{en:'Part (e.g. Grammar)',km:'ផ្នែក (ឧ. វេយ្យាករណ៍)'},
  ytPts:{en:'Points',km:'ពិន្ទុ'}, ytKindMc:{en:'Choose the answer',km:'ជ្រើសចម្លើយ'}, ytKindOpen:{en:'They write, you mark',km:'ពួកគេសរសេរ អ្នកដាក់ពិន្ទុ'},
  ytOpt:{en:'Answer {n}',km:'ចម្លើយ {n}'}, ytOptAdd:{en:'Add an answer',km:'បន្ថែមចម្លើយ'}, ytCorrect:{en:'the right one',km:'ចម្លើយត្រូវ'},
  ytQAdd:{en:'Add a question',km:'បន្ថែមសំណួរ'}, ytQAddOpen:{en:'Add one they write',km:'បន្ថែមសំណួរដែលពួកគេសរសេរ'},
  ytPaste:{en:'Paste questions',km:'បិទភ្ជាប់សំណួរ'}, ytPasteGo:{en:'Add these questions',km:'បន្ថែមសំណួរទាំងនេះ'},
  ytPasteHint:{en:'One question a line, its answers under it, a * before the right one. A question with no answers is one you mark.',km:'សំណួរមួយមួយបន្ទាត់ ចម្លើយនៅខាងក្រោម ដាក់ * ពីមុខចម្លើយត្រូវ។ សំណួរគ្មានចម្លើយ គឺជាសំណួរដែលអ្នកដាក់ពិន្ទុ។'},
  ytPasted:{en:'{n} questions added — check them, then save.',km:'បានបន្ថែមសំណួរ {n} — ពិនិត្យ រួចរក្សាទុក។'}, ytPasteNone:{en:'No questions found in that.',km:'រកមិនឃើញសំណួរទេ។'},
  ytSaveTest:{en:'Save the test',km:'រក្សាទុកតេស្ត'}, ytSaved:{en:'Test saved ✓',km:'បានរក្សាទុកតេស្ត ✓'}, ytNoQ:{en:'Add a question first.',km:'បន្ថែមសំណួរជាមុនសិន។'},
  ytUp:{en:'Move up',km:'ផ្លាស់ឡើង'}, ytDown:{en:'Move down',km:'ផ្លាស់ចុះ'}, ytRm:{en:'Remove',km:'ដកចេញ'},
  // bringing in the old app
  yiHead:{en:'Bring in from the old YDC app',km:'នាំចូលពីកម្មវិធី YDC ចាស់'},
  yiWhat:{en:'In the old app: More → Database → Manage → Settings → Export data. Then choose the files here (the CSV files, or the zip they came in). They are read on this phone and go straight into YDC — nobody else sees them.',km:'ក្នុងកម្មវិធីចាស់៖ More → Database → Manage → Settings → Export data។ បន្ទាប់មកជ្រើសឯកសារនៅទីនេះ (ឯកសារ CSV ឬ zip)។ ពួកវាត្រូវបានអាននៅលើទូរស័ព្ទនេះ ហើយចូលទៅ YDC ផ្ទាល់ — គ្មាននរណាផ្សេងឃើញទេ។'},
  yiChoose:{en:'Choose the files',km:'ជ្រើសឯកសារ'}, yiReading:{en:'Reading…',km:'កំពុងអាន…'},
  yiFound:{en:'Found in the files',km:'បានរកឃើញក្នុងឯកសារ'}, yiStudents:{en:'{n} students',km:'សិស្ស {n}'}, yiDaily:{en:'{n} days of attendance, homework and quizzes',km:'វត្តមាន កិច្ចការផ្ទះ និងតេស្តខ្លី {n} ថ្ងៃ'},
  yiUnits:{en:'{n} unit test rows',km:'ជួរតេស្តមេរៀន {n}'}, yiGrades:{en:'{n} quarter grades',km:'ពិន្ទុត្រីមាស {n}'}, yiPays:{en:'{n} payments',km:'ការបង់ប្រាក់ {n}'},
  yiByLevel:{en:'By level: {list}',km:'តាមកម្រិត៖ {list}'}, yiIgnored:{en:'Not needed (worked out again here): {list}',km:'មិនត្រូវការ (គណនាម្តងទៀតនៅទីនេះ)៖ {list}'},
  yiYear:{en:'The old app’s quarters (Q1–Q4) are in the year',km:'ត្រីមាស (Q1–Q4) របស់កម្មវិធីចាស់ គឺក្នុងឆ្នាំ'},
  yiNote:{en:'Each level gets a class (made if there is none). Nothing here is written over, and bringing the same files in again adds nothing twice. Photos aren’t in the export — take each face again.',km:'កម្រិតនីមួយៗមានថ្នាក់មួយ (បង្កើតបើគ្មាន)។ គ្មានអ្វីនៅទីនេះត្រូវបានសរសេរជាន់ទេ ហើយការនាំចូលឯកសារដដែលម្តងទៀតមិនបន្ថែមពីរដងទេ។ រូបថតមិនមានក្នុងការនាំចេញទេ — ថតមុខម្នាក់ៗម្តងទៀត។'},
  yiGo:{en:'Bring them in',km:'នាំចូល'}, yiNothing:{en:'Nothing from the old app was found in those files.',km:'រកមិនឃើញអ្វីពីកម្មវិធីចាស់ក្នុងឯកសារទាំងនោះទេ។'},
  yiDone:{en:'Brought in: {s} students ({k} were here already), {d} days, {u} unit tests, {g} grades, {p} payments, {c} new classes.',km:'បាននាំចូល៖ សិស្ស {s} ({k} មានស្រាប់) {d} ថ្ងៃ តេស្តមេរៀន {u} ពិន្ទុ {g} ការបង់ប្រាក់ {p} ថ្នាក់ថ្មី {c}។'},
  yiSkipped:{en:'{n} rows were left out (no student for them, or a date too old).',km:'ជួរ {n} ត្រូវបានទុកចោល (គ្មានសិស្ស ឬកាលបរិច្ឆេទចាស់ពេក)។'},
  yiBad:{en:'Couldn’t read that file.',km:'មិនអាចអានឯកសារនោះបានទេ។'},
  not_setup:{en:'Only YDC’s leader can do that.',km:'មានតែអ្នកដឹកនាំ YDC ទេដែលអាចធ្វើបាន។'}, name_needed:{en:'A name is needed.',km:'ត្រូវការឈ្មោះ។'}
});
function ydRun_(){ var d=schD_(), r=d && d.data.settings && d.data.settings.runLevels; return r && r.length ? r : [5,9]; }
function ydStuLevel_(s){ return (s && s.level) || ((schClass_(s && s.classId)||{}).level) || 0; }
function ydLevelOpts_(){ var run=ydRun_(); return run.concat(YD_LEVELS.filter(function(n){ return run.indexOf(n)<0; })).map(function(n){ return [String(n), yd_('levelN',{n:n})+(run.indexOf(n)>-1 ? ' ★' : '')]; }); }
/* the nearest level we teach (Dec 2026, Uriah: "we don't have a class running in that, just put it in the nearest one"; a tie: the lower) — as the server's yfNear_ */
function ydPlaceLevel_(qual){ var run=ydRun_().slice().sort(function(a,b){ return a-b; }); if(!run.length) return qual; var best=run[0]; run.forEach(function(n){ if(qual && Math.abs(n-qual)<Math.abs(best-qual)) best=n; }); return best; }
function ydStuTopHtml_(s){
  var lv=ydStuLevel_(s), bits=[];
  if(lv) bits.push('<span class="ydLvBadge">'+esc(yd_('levelN',{n:lv}))+'</span>');
  if(s.age) bits.push('<span>'+esc(yd_('ageN',{n:s.age}))+'</span>');
  if(s.phone) bits.push('<a href="tel:'+esc(String(s.phone).replace(/\s/g,''))+'">📞 '+esc(s.phone)+'</a>');
  return bits.length ? '<div class="ydStuTop" id="ydStuTop">'+bits.join('')+'</div>' : '';
}
function ydStuCardsHtml_(s){
  var today=schToday_(), q=ydQuarterOf_(today), R=ydQuarterRange_(q), tr=ydTrack_(s.id, R.from, R.to), u=ydUnits_(q, s.id), g=ydGrade_(q, s.id);
  var tile=function(v, l){ return '<div class="mmTile"><div class="mmTileNum">'+esc(v)+'</div><div class="mmTileLbl">'+esc(l)+'</div></div>'; };
  var h='<div class="card" id="ydStuQ"><h3 style="margin-top:0">📈 '+esc(yd_('thisQ',{q:'Q'+q.slice(6)+' '+q.slice(0,4)}))+'</h3><div class="mmGrid ydStuTiles">'+
    tile(ydPct_(tr.attPct), yd_('att'))+tile(tr.hwAvg==null ? '—' : ydR1_(tr.hwAvg)+'/10', yd_('hw'))+tile(tr.qzAvg==null ? '—' : ydR1_(tr.qzAvg)+'/10', yd_('qz'))+
    tile(g.letter ? g.letter+' · '+g.overall+'%' : '—', yd_('letter'))+'</div>';
  h+='<div class="ydStuUnits">'+u.map(function(v,i){ return '<span><small>'+esc(yd_('unitN',{n:i+1}))+'</small><b>'+(v==null ? '—' : esc(v)+'/50')+'</b></span>'; }).join('')+'</div>';
  h+='<button class="btn ghost small" data-ydopencard="'+esc(s.id)+'" style="margin-top:8px">📄 '+esc(yd_('openCard'))+'</button>';
  if(s.test) h+='<p class="hint" id="ydStuTest" style="margin:10px 0 0">🧭 '+esc(s.test.qualifies ? yd_('placedBy',{date:fmtDateNice_(s.test.at)+' '+s.test.at.slice(0,4), s:s.test.score, m:s.test.max, n:s.test.qualifies}) : yd_('placedNo',{date:fmtDateNice_(s.test.at)+' '+s.test.at.slice(0,4), s:s.test.score, m:s.test.max}))+'</p>';
  h+='</div>';
  var d=schD_(), days=(d.rolls||[]).filter(function(r){ return (r.marks && r.marks[s.id]) || (r.hw && r.hw[s.id]!=null) || (r.qz && r.qz[s.id]!=null); }).sort(function(a,b){ return a.date<b.date ? 1 : -1; }).slice(0,10);
  h+='<div class="card" id="ydStuDays"><h3 style="margin-top:0">🗓️ '+esc(yd_('lastDays'))+'</h3>';
  if(!days.length) h+='<p class="sub" style="margin:0">'+esc(yd_('noDays'))+'</p>';
  else h+='<table class="schTbl"><tbody>'+days.map(function(r){ var m=r.marks && r.marks[s.id];
    var ml=m==='a' ? yd_('absent') : m==='e' ? yd_('excused') : m==='l' ? yd_('late') : m ? yd_('here') : '';
    return '<tr><td>'+esc(fmtDateNice_(r.date))+'</td><td class="'+(m==='a' ? 'bad' : '')+'">'+esc(ml)+'</td><td class="num">'+(r.hw && r.hw[s.id]!=null ? esc(yd_('hw')+' '+r.hw[s.id]) : '')+'</td><td class="num">'+(r.qz && r.qz[s.id]!=null ? esc(yd_('qz')+' '+r.qz[s.id]) : '')+'</td></tr>'; }).join('')+'</tbody></table>';
  return h+'</div>';
}
/* ---------- the level test ---------- */
function ydtS_(){ var k=S.sch ? S.sch.key : ''; if(!S.ydt || S.ydt.key!==k) S.ydt={ key:k, data:null, busy:false, err:'', view:'home', rid:'', draft:null, paste:'', pasteOpen:false, linkOpen:false, marks:null }; return S.ydt; }
function ydtUrl_(tok){ return location.origin+'/ydctest.html?t='+tok; }
function ydtLoad_(){ var T=ydtS_(); if(T.busy) return; T.busy=true; T.err='';
  run('ydcTestGet',[S.auth.user,S.auth.pin,schScope_()], function(r){ T.busy=false; if(r && r.ok){ T.data=r; } else T.err=(r && r.err) || 'error'; render(); }, function(){ T.busy=false; T.err='offline'; render(); }); }
function ydtCall_(fn, extra, okMsg, then){ var T=ydtS_(); T.busy=true; render();
  run(fn, [S.auth.user,S.auth.pin,schScope_()].concat(extra), function(r){ T.busy=false;
    if(r && r.ok){ if(r.ydTest){ schAdopt_(r); T.data=r.ydTest; } else if(r.test) T.data=r; if(okMsg) showMsg(okMsg); if(then) then(r); }
    else showMsg(ydErr_(r && r.err));
    render(); }, function(){ T.busy=false; showMsg(t('No connection — try again.')); render(); }); }
function ydtResOf_(r){ var T=ydtS_(), test=T.data.test, qual=r.level||0;
  var toMark=(test.questions||[]).filter(function(q){ return q.kind==='open' && !(r.teacher && r.teacher[q.id]!=null); }).length;
  return { qual:qual, put:qual ? ydPlaceLevel_(qual) : 0, toMark:toMark, bands:(test.bands||[]).length>0 }; }
function ydtHtml_(d){
  var T=ydtS_();
  if(!T.data) return '<div class="card" id="ydtPage">'+(T.err ? '<p class="sub">'+esc(ydErr_(T.err))+'</p><button class="btn ghost" id="ydtRetry">'+esc(t('Try again'))+'</button>' : '<p class="sub">'+esc(t('Loading…'))+'</p>')+'</div>';
  if(T.view==='edit' && T.draft) return ydtEditHtml_();
  if(T.view==='res' && T.rid) return ydtResultHtml_(d);
  var test=T.data.test, nq=(test.questions||[]).length, max=(test.questions||[]).reduce(function(n,q){ return n+q.pts; },0), setup=T.data.canSetup;
  var h='<div class="card" id="ydtPage"><h3 style="margin-top:0">🧭 '+esc(yd_('ytHead'))+' '+(typeof betaTag_==='function' ? betaTag_() : '')+'</h3><p class="sub" style="margin:0 0 10px">'+esc(yd_('ytWhat'))+'</p>';
  if(!nq){
    h+='<p class="banner" id="ydtNone">'+esc(yd_('ytNone'))+' '+esc(setup ? '' : yd_('ytNoneLead'))+'</p>';
    if(setup) h+='<button class="btn" id="ydtEdit">✏️ '+esc(yd_('ytSetup'))+'</button>';
  } else {
    h+='<p class="hint" id="ydtCount" style="margin:0 0 8px">'+esc((test.title ? test.title+' · ' : '')+yd_('ytQs',{n:nq, m:max}))+'</p>';
    // the link first (Dec 2026, Andrew: "a shareable link … a web link … where they can do the test online"): shown as soon as it is made
    if(T.data.link){
      var url=ydtUrl_(T.data.link);
      h+='<div class="ydtLink" id="ydtLink"><b>🔗 '+esc(yd_('ytLinkBtn'))+'</b><p class="hint" style="margin:2px 0 6px">'+esc(yd_('ytLinkHint'))+'</p><input type="text" readonly id="ydtUrl" value="'+esc(url)+'">'+
        '<div class="schBtnRow"><button class="btn small" id="ydtCopy">'+esc(t('Copy'))+'</button>'+(navigator.share ? '<button class="btn ghost small" id="ydtShare">'+esc(t('Share'))+'</button>' : '')+
        '<a class="btn ghost small" id="ydtTg" target="_blank" rel="noopener" href="https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(yd_('ytHead'))+'">Telegram</a></div>'+
        '<div class="ydtQr" id="ydtQr">'+(typeof gpQrSvg==='function' ? gpQrSvg(url, yd_('ytHead')) : '')+'</div>'+
        (setup ? '<button class="linkbtn" id="ydtNewLink">'+esc(yd_('ytNewLink'))+'</button>' : '')+'</div>';
    } else h+='<button class="btn" id="ydtLinkOpen">🔗 '+esc(yd_('ytMakeLink'))+'</button>';
    h+='<button class="btn ghost" id="ydtStart">▶ '+esc(yd_('ytStart'))+'</button>';
    if(setup) h+='<button class="linkbtn" id="ydtEdit" style="margin-top:6px">✏️ '+esc(yd_('ytEdit'))+'</button>';
  }
  h+='</div>';
  // the levels we run
  var run=ydRun_();
  h+='<div class="card" id="ydtRun"><h3 style="margin-top:0">⭐ '+esc(yd_('ytRun'))+'</h3><p class="hint" style="margin:0 0 6px">'+esc(yd_('ytRunHint'))+'</p><div class="schChips">'+YD_LEVELS.map(function(n){
    var on=run.indexOf(n)>-1; return '<button class="chip'+(on?' on':'')+'" data-ydtrun="'+n+'" aria-pressed="'+on+'"'+(setup?'':' disabled')+'>'+esc(yd_('levelN',{n:n}))+'</button>'; }).join('')+'</div></div>';
  // the results
  var res=(T.data.results||[]).slice().sort(function(a,b){ return a.at<b.at ? 1 : -1; });
  var open=res.filter(function(r){ return r.status==='open'; }), placed=res.filter(function(r){ return r.status!=='open'; });
  var row=function(r){ var o=ydtResOf_(r);
    return '<button class="schRowBtn ydtRes" data-ydtres="'+esc(r.id)+'"><span><b>'+esc(r.name || r.nameKh)+'</b>'+(r.name && r.nameKh ? ' · '+esc(r.nameKh) : '')+
      '<span class="hint"> · '+esc(fmtDateNice_(r.at.slice(0,10)))+'</span><br><span class="hint">'+esc(yd_('ytScore',{s:r.total, m:r.max}))+
      (o.qual ? ' · '+esc(yd_('ytQual',{n:o.qual}))+' '+esc(yd_('ytPut',{n:o.put})) : '')+(o.toMark && r.status==='open' ? ' · ✍️ '+esc(yd_('ytToMark',{n:o.toMark})) : '')+'</span></span><span class="schRowRight">›</span></button>'; };
  h+='<div class="card" id="ydtResults"><h3 style="margin-top:0">📋 '+esc(yd_('ytWaiting',{n:open.length}))+'</h3>'+(open.length ? open.map(row).join('') : '<p class="sub" style="margin:0">'+esc(yd_('ytNoResults'))+'</p>');
  if(placed.length) h+='<details class="schFold" id="ydtPlacedFold"><summary>'+esc(yd_('ytPlacedList',{n:placed.length}))+'</summary>'+placed.map(row).join('')+'</details>';
  return h+'</div>';
}
function ydtResultHtml_(d){
  var T=ydtS_(), r=(T.data.results||[]).filter(function(x){ return x.id===T.rid; })[0];
  var back='<button class="linkbtn" id="ydtBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(yd_('tabTest'))+'</button>';
  if(!r) return back+'<p class="sub">'+esc(t('That isn’t here any more.'))+'</p>';
  var test=T.data.test, o=ydtResOf_(r), M=T.marks || (T.marks={ rid:r.id, v:Object.assign({}, r.teacher||{}) });
  if(M.rid!==r.id){ M=T.marks={ rid:r.id, v:Object.assign({}, r.teacher||{}) }; }
  var h=back+'<div class="card" id="ydtResult" data-ydtrid="'+esc(r.id)+'"><h3 style="margin:0">'+esc(r.name || r.nameKh)+'</h3>'+(r.name && r.nameKh ? '<div class="sub">'+esc(r.nameKh)+'</div>' : '');
  h+='<p class="hint" style="margin:4px 0 8px">'+esc([yd_('ytAddedAt',{date:fmtDateNice_(r.at.slice(0,10))}), r.age ? yd_('ageN',{n:r.age}) : '', r.phone ? '📞 '+r.phone : '', r.parent ? yd_('ytParent')+': '+r.parent+(r.parentPhone ? ' · '+r.parentPhone : '') : ''].filter(Boolean).join(' · '))+'</p>';
  h+='<div class="ydtBig"><b id="ydtScore">'+esc(yd_('ytScore',{s:r.total, m:r.max}))+'</b>'+(o.qual ? '<span>'+esc(yd_('ytQual',{n:o.qual}))+' '+esc(yd_('ytPut',{n:o.put}))+'</span>' : '<span class="hint">'+esc(o.bands ? '' : yd_('ytNoBands'))+'</span>')+'</div></div>';
  // the answers
  var opens=(test.questions||[]).filter(function(q){ return q.kind==='open'; });
  h+='<div class="card" id="ydtAnswers"><h3 style="margin-top:0">'+esc(yd_('ytAnswers'))+'</h3>';
  (test.questions||[]).forEach(function(q, i){
    var a=r.answers ? r.answers[q.id] : undefined;
    if(q.kind==='mc'){ var ok=a!=null && Number(a)===q.a;
      h+='<div class="ydtAns '+(ok ? 'ok' : 'bad')+'" data-ydtans-row="'+esc(q.id)+'"><span class="ydtAnsMark">'+(ok ? '✓' : '✗')+'</span><div><b>'+(i+1)+'.</b> '+esc(q.q)+'<div class="hint">'+esc(a==null ? yd_('ytNoAns') : q.opts[a])+(ok ? '' : ' · '+esc(yd_('ytRight',{a:q.opts[q.a]})))+'</div></div></div>'; }
    else h+='<div class="ydtAns open" data-ydtans-row="'+esc(q.id)+'"><span class="ydtAnsMark">✍️</span><div><b>'+(i+1)+'.</b> '+esc(q.q)+'<div class="ydtWritten">'+esc(a || yd_('ytNoAns'))+'</div>'+
      '<label class="hint" for="ydtm_'+esc(q.id)+'">'+esc(yd_('ytMarkHint',{n:q.pts}))+'</label> <input type="number" id="ydtm_'+esc(q.id)+'" data-ydtmark="'+esc(q.id)+'" min="0" max="'+q.pts+'" step="0.5" inputmode="decimal" value="'+esc(M.v[q.id]!=null ? M.v[q.id] : '')+'"> / '+q.pts+'</div></div>';
  });
  if(opens.length) h+='<button class="btn" id="ydtMarkSave"'+(T.busy?' disabled':'')+'>'+esc(yd_('ytSaveMarks'))+'</button>';
  h+='</div>';
  // placing them
  if(r.enroll && !r.studentId){   // enrolled by a parent: they start once the fee is in (teams/95-ydcfam.js)
    h+='<div class="card" id="ydtWaitPay"><p style="margin:0 0 8px">'+esc(ydf_('waiting_pay'))+'</p><button class="btn" data-mmtab="scfam">'+esc(ydf_('head'))+'</button></div>'; return h;
  }
  if(r.status!=='open'){
    h+='<div class="card" id="ydtPlacedCard"><p style="margin:0"><b>'+esc(yd_('ytPlaced'))+'</b></p>'+(r.studentId && schStudent_(r.studentId) ? '<button class="btn ghost" data-scstu="'+esc(r.studentId)+'">'+esc(yd_('ytOpenStu'))+'</button>' : '')+'</div>';
  } else {
    var lv=T.placeLevel || o.put || ydRun_()[0], cls=d.data.classes.filter(function(c){ return c.level===Number(lv); })[0] || d.data.classes[0];
    var cid=T.placeClass && schClass_(T.placeClass) ? T.placeClass : (cls ? cls.id : '');
    h+='<div class="card" id="ydtPlace"><h3 style="margin-top:0">🎯 '+esc(yd_('ytPlace'))+'</h3>'+
      '<label class="f" for="ydtLevel">'+esc(yd_('level'))+'</label><select id="ydtLevel">'+ydLevelOpts_().map(function(x){ return '<option value="'+x[0]+'"'+(String(lv)===x[0]?' selected':'')+'>'+esc(x[1])+'</option>'; }).join('')+'</select>'+
      '<label class="f" for="ydtClass">'+esc(yd_('ytInClass'))+'</label><select id="ydtClass">'+d.data.classes.map(function(c){ return '<option value="'+esc(c.id)+'"'+(c.id===cid?' selected':'')+'>'+esc(schClassName_(c))+'</option>'; }).join('')+'</select>'+
      '<button class="btn" id="ydtPlaceNew"'+(T.busy?' disabled':'')+'>'+(r.studentId ? esc(yd_('ytSettle')) : '＋ '+esc(yd_('ytAddNew')))+'</button>';
    var kids=d.data.students.filter(function(s){ return s.status!=='left'; }).sort(function(a,b){ return schName_(a).localeCompare(schName_(b)); });
    if(kids.length && !r.studentId) h+='<label class="f" for="ydtSame">'+esc(yd_('ytSame'))+'</label><select id="ydtSame"><option value="">—</option>'+kids.map(function(s){ return '<option value="'+esc(s.id)+'">'+esc(schName_(s))+'</option>'; }).join('')+'</select>'+
      '<button class="btn ghost" id="ydtPlaceSame"'+(T.busy?' disabled':'')+'>'+esc(yd_('ytSameBtn'))+'</button>';
    h+='</div>';
  }
  return h+'<button class="linkbtn danger" id="ydtDel">'+esc(yd_('ytDel'))+'</button>';
}
function ydtEditHtml_(){
  var T=ydtS_(), D=T.draft;
  var h='<button class="linkbtn" id="ydtEditBack" style="text-align:left;text-decoration:none;padding-left:0">← '+esc(yd_('tabTest'))+'</button><div class="card" id="ydtEditor"><h3 style="margin-top:0">✏️ '+esc(yd_('ytEdit'))+'</h3>';
  h+='<label class="f" for="ydtTitle">'+esc(yd_('ytTitle'))+'</label><input type="text" id="ydtTitle" maxlength="80" value="'+esc(D.title||'')+'">'+
    '<label class="f" for="ydtIntro">'+esc(yd_('ytIntro'))+'</label><textarea id="ydtIntro" rows="3" maxlength="1000">'+esc(D.intro||'')+'</textarea>'+
    '<label class="schTick" style="margin-top:8px"><input type="checkbox" id="ydtShow"'+(D.show?' checked':'')+'> '+esc(yd_('ytShow'))+'</label></div>';
  var max=(D.questions||[]).reduce(function(n,q){ return n+(Number(q.pts)||1); },0);
  h+='<div class="card" id="ydtBands"><h3 style="margin-top:0">🎚️ '+esc(yd_('ytBands'))+'</h3><p class="hint" style="margin:0 0 6px">'+esc(yd_('ytBandsHint'))+' · '+esc(yd_('ytQs',{n:(D.questions||[]).length, m:max}))+'</p>';
  (D.bands||[]).forEach(function(b, i){
    h+='<div class="ydtBand" data-ydtbandrow="'+i+'"><span>'+esc(yd_('ytFrom'))+'</span><input type="number" min="0" inputmode="numeric" data-ydtband="'+i+'|min" value="'+esc(b.min)+'" aria-label="'+esc(yd_('ytFrom'))+'"><span>→</span><select data-ydtband="'+i+'|level" aria-label="'+esc(yd_('level'))+'">'+YD_LEVELS.map(function(n){ return '<option value="'+n+'"'+(Number(b.level)===n?' selected':'')+'>'+esc(yd_('levelN',{n:n}))+'</option>'; }).join('')+'</select><button class="gptX" data-ydtbandrm="'+i+'" aria-label="'+esc(yd_('ytRm'))+'">×</button></div>'; });
  h+='<div class="schBtnRow"><button class="btn ghost small" id="ydtBandAdd">＋ '+esc(yd_('ytBandAdd'))+'</button><button class="btn ghost small" id="ydtBandAuto">'+esc(yd_('ytBandAuto'))+'</button></div></div>';
  h+='<div class="card" id="ydtQs"><h3 style="margin-top:0">❓ '+esc(yd_('ytQuestions'))+'</h3>';
  (D.questions||[]).forEach(function(q, i){
    h+='<div class="ydtQ" data-ydtqrow="'+i+'"><div class="ydtQHead"><b>'+(i+1)+'</b><input type="text" maxlength="60" data-ydtq="'+i+'|sec" value="'+esc(q.sec||'')+'" placeholder="'+esc(yd_('ytSec'))+'" aria-label="'+esc(yd_('ytSec'))+'">'+
      '<button class="gptX" data-ydtmv="'+i+'|-1" aria-label="'+esc(yd_('ytUp'))+'"'+(i?'':' disabled')+'>↑</button><button class="gptX" data-ydtmv="'+i+'|1" aria-label="'+esc(yd_('ytDown'))+'"'+(i<D.questions.length-1?'':' disabled')+'>↓</button><button class="gptX" data-ydtqrm="'+i+'" aria-label="'+esc(yd_('ytRm'))+'">×</button></div>'+
      '<textarea rows="2" maxlength="400" data-ydtq="'+i+'|q" aria-label="'+esc(yd_('ytQ'))+'" placeholder="'+esc(yd_('ytQ'))+'">'+esc(q.q||'')+'</textarea>'+
      '<div class="ydtQMeta"><select data-ydtq="'+i+'|kind" aria-label="'+esc(yd_('ytQ'))+'"><option value="mc"'+(q.kind!=='open'?' selected':'')+'>'+esc(yd_('ytKindMc'))+'</option><option value="open"'+(q.kind==='open'?' selected':'')+'>'+esc(yd_('ytKindOpen'))+'</option></select>'+
      '<label>'+esc(yd_('ytPts'))+' <input type="number" min="1" max="20" inputmode="numeric" data-ydtq="'+i+'|pts" value="'+esc(q.pts||1)+'"></label></div>';
    if(q.kind!=='open'){
      (q.opts||[]).forEach(function(o, j){ h+='<div class="ydtOpt"><label class="ydtRight" title="'+esc(yd_('ytCorrect'))+'"><input type="radio" name="ydtans_'+i+'" data-ydtans="'+i+'|'+j+'"'+(Number(q.a)===j?' checked':'')+' aria-label="'+esc(yd_('ytCorrect'))+'"></label><input type="text" maxlength="200" data-ydtopt="'+i+'|'+j+'" value="'+esc(o)+'" placeholder="'+esc(yd_('ytOpt',{n:j+1}))+'" aria-label="'+esc(yd_('ytOpt',{n:j+1}))+'"><button class="gptX" data-ydtoptrm="'+i+'|'+j+'" aria-label="'+esc(yd_('ytRm'))+'">×</button></div>'; });
      if((q.opts||[]).length<6) h+='<button class="linkbtn" data-ydtoptadd="'+i+'">＋ '+esc(yd_('ytOptAdd'))+'</button>';
    }
    h+='</div>';
  });
  h+='<div class="schBtnRow"><button class="btn ghost small" id="ydtQAdd">＋ '+esc(yd_('ytQAdd'))+'</button><button class="btn ghost small" id="ydtQAddOpen">＋ '+esc(yd_('ytQAddOpen'))+'</button><button class="btn ghost small" id="ydtPasteOpen">📋 '+esc(yd_('ytPaste'))+'</button></div>';
  if(T.pasteOpen) h+='<div class="ydtPaste" id="ydtPaste"><p class="hint" style="margin:6px 0">'+esc(yd_('ytPasteHint'))+'</p><textarea id="ydtPasteIn" rows="8" placeholder="'+esc('Part: Grammar\n1. She ___ to school every day.\na) go\n*b) goes\nc) going\n2. Tell me about your family. [5]')+'">'+esc(T.paste||'')+'</textarea><button class="btn ghost" id="ydtPasteGo">'+esc(yd_('ytPasteGo'))+'</button></div>';
  h+='</div><div class="schBtnRow"><button class="btn" id="ydtSave"'+(T.busy?' disabled':'')+'>'+esc(yd_('ytSaveTest'))+'</button><button class="btn ghost" id="ydtCancel">'+esc(t('Cancel'))+'</button></div>';
  return h;
}
/* pasted text → questions: "Part: Grammar" (or "# Grammar") starts a part; "1. …" / "1) …" / "Q: …" a question; "a) …" / "A. …" / "- …" an
   answer, a * (or ✓) before or after it marks the right one, or "Answer: b" under the question; "[5]" / "(5 points)" its points; a question
   with no answers is one the teacher marks */
function ydtParse_(text){
  var out=[], sec='', cur=null;
  String(text||'').split(/\r?\n/).forEach(function(line){
    var L=line.trim(); if(!L) return;
    var m;
    if((m=/^(?:section|part)\s*[:\-–]\s*(.+)$/i.exec(L)) || (m=/^#+\s*(.+)$/.exec(L))){ sec=m[1].trim().slice(0,60); cur=null; return; }
    if(cur && (m=/^(?:answer|key)\s*[:\-–]\s*\(?([a-fA-F])\)?/i.exec(L))){ cur.a='abcdef'.indexOf(m[1].toLowerCase()); return; }
    if(cur && (m=/^([*✓✔]?)\s*\(?([a-fA-F])[).:]\s+(.+)$/.exec(L)) || cur && (m=/^([*✓✔]?)\s*[-•]\s+(.+)$/.exec(L))){
      var txt=(m[3]!==undefined ? m[3] : m[2]).trim(), right=!!m[1];
      if(/(\s\*|✓|✔|\(correct\))$/i.test(txt)){ right=true; txt=txt.replace(/\s*(\*|✓|✔|\(correct\))$/i,'').trim(); }
      if(cur.opts.length<6){ if(right) cur.a=cur.opts.length; cur.opts.push(txt.slice(0,200)); }
      return;
    }
    if((m=/^(?:\d{1,3}\s*[.)]|Q\d*\s*[:.])\s*(.+)$/i.exec(L))){
      var q=m[1].trim(), pts=1, pm=/\s*(?:\[(?:open\s*)?(\d{1,2})\]|\((\d{1,2})\s*(?:points?|pts?)\))\s*$/i.exec(q);
      if(pm){ pts=Number(pm[1]||pm[2])||1; q=q.slice(0, pm.index).trim(); }
      cur={ sec:sec, q:q.slice(0,400), opts:[], a:0, pts:Math.min(20, Math.max(1, pts)) }; out.push(cur); return;
    }
    if(cur && !cur.opts.length) cur.q=(cur.q+' '+L).slice(0,400);
  });
  return out.map(function(q){ return { id:'', sec:q.sec, q:q.q, kind:q.opts.length>=2 ? 'mc' : 'open', opts:q.opts.length>=2 ? q.opts : [], a:q.opts.length>=2 ? Math.max(0, q.a) : -1, pts:q.pts }; });
}
/* ---------- bringing in the old app ---------- */
function ydiS_(){ var k=S.sch ? S.sch.key : ''; if(!S.ydi || S.ydi.key!==k) S.ydi={ key:k, busy:false, tables:null, ignored:[], year:Number(schToday_().slice(0,4)), done:null }; return S.ydi; }
function ydImportHtml_(d){
  if(!d.canSetup) return '';
  var I=ydiS_(), h='<div class="card" id="ydImport"><h3 style="margin-top:0">📥 '+esc(yd_('yiHead'))+' '+(typeof betaTag_==='function' ? betaTag_() : '')+'</h3><p class="sub" style="margin:0 0 8px">'+esc(yd_('yiWhat'))+'</p>';
  h+='<label class="btn ghost" for="ydiFiles">📂 '+esc(I.busy==='read' ? yd_('yiReading') : yd_('yiChoose'))+'</label><input type="file" id="ydiFiles" multiple accept=".csv,.json,.zip,text/csv,application/json,application/zip" style="display:none">';
  if(I.done){
    var c=I.done; h+='<p class="banner" id="ydiDone">✓ '+esc(yd_('yiDone',{s:c.students, k:c.studentsKept, d:c.days, u:c.units, g:c.grades, p:c.payments, c:c.classes}))+(c.skipped ? ' '+esc(yd_('yiSkipped',{n:c.skipped})) : '')+'</p>';
  }
  var T=I.tables;
  if(T){
    var any=T.students.length || T.daily.length || T.units.length || T.grades.length || T.payments.length;
    if(!any) h+='<p class="sub" id="ydiNone">'+esc(yd_('yiNothing'))+'</p>';
    else {
      var lv={}; T.students.forEach(function(s){ var k=s.level ? yd_('levelN',{n:s.level}) : yd_('noLevel'); lv[k]=(lv[k]||0)+1; });
      h+='<div id="ydiPreview"><h4>'+esc(yd_('yiFound'))+'</h4><ul class="ydiList">'+
        (T.students.length ? '<li>🧒 '+esc(yd_('yiStudents',{n:T.students.length}))+'<div class="hint">'+esc(yd_('yiByLevel',{list:Object.keys(lv).map(function(k){ return k+' · '+lv[k]; }).join(', ')}))+'</div></li>' : '')+
        (T.daily.length ? '<li>✅ '+esc(yd_('yiDaily',{n:T.daily.length}))+'</li>' : '')+(T.units.length ? '<li>📝 '+esc(yd_('yiUnits',{n:T.units.length}))+'</li>' : '')+
        (T.grades.length ? '<li>📈 '+esc(yd_('yiGrades',{n:T.grades.length}))+'</li>' : '')+(T.payments.length ? '<li>💵 '+esc(yd_('yiPays',{n:T.payments.length}))+'</li>' : '')+'</ul>';
      if(I.ignored.length) h+='<p class="hint">'+esc(yd_('yiIgnored',{list:I.ignored.join(', ')}))+'</p>';
      if(T.units.length || T.grades.length){ var now=Number(schToday_().slice(0,4)), ys=[]; for(var y=2024; y<=now+1; y++) ys.push(y);
        h+='<label class="f" for="ydiYear">'+esc(yd_('yiYear'))+'</label><select id="ydiYear">'+ys.map(function(y){ return '<option value="'+y+'"'+(y===I.year?' selected':'')+'>'+y+'</option>'; }).join('')+'</select>'; }
      h+='<p class="hint">'+esc(yd_('yiNote'))+'</p><button class="btn" id="ydiGo"'+(I.busy?' disabled':'')+'>📥 '+esc(yd_('yiGo'))+'</button></div>';
    }
  }
  return h+'</div>';
}
/* CSV → rows of {header: value}; quotes, doubled quotes, CR LF, a BOM */
function ydCsv_(text){
  text=String(text||'').replace(/^﻿/,''); var rows=[], row=[], f='', q=false;
  for(var i=0;i<text.length;i++){ var ch=text[i];
    if(q){ if(ch==='"'){ if(text[i+1]==='"'){ f+='"'; i++; } else q=false; } else f+=ch; continue; }
    if(ch==='"') q=true; else if(ch===','){ row.push(f); f=''; } else if(ch==='\n' || ch==='\r'){ if(ch==='\r' && text[i+1]==='\n') i++; row.push(f); f=''; if(row.length>1 || row[0]!=='') rows.push(row); row=[]; } else f+=ch; }
  if(f!=='' || row.length){ row.push(f); rows.push(row); }
  if(!rows.length) return [];
  var head=rows[0].map(function(x){ return String(x).trim().toLowerCase(); });
  return rows.slice(1).map(function(r){ var o={}; head.forEach(function(h, j){ o[h]=r[j]==null ? '' : r[j]; }); return o; });
}
/* a zip (as Lovable exports it) → [{name, text}], read with the browser's own deflate */
function ydUnzip_(buf){
  var dv=new DataView(buf), n=buf.byteLength, e=-1;
  for(var i=n-22; i>=Math.max(0, n-70000); i--){ if(dv.getUint32(i, true)===0x06054b50){ e=i; break; } }
  if(e<0) return Promise.reject('zip');
  var count=dv.getUint16(e+10, true), p=dv.getUint32(e+16, true), dec=new TextDecoder(), jobs=[];
  for(var k=0;k<count;k++){
    if(dv.getUint32(p, true)!==0x02014b50) break;
    var method=dv.getUint16(p+10, true), size=dv.getUint32(p+20, true), nl=dv.getUint16(p+28, true), xl=dv.getUint16(p+30, true), cl=dv.getUint16(p+32, true), off=dv.getUint32(p+42, true);
    var name=dec.decode(new Uint8Array(buf, p+46, nl)); p+=46+nl+xl+cl;
    if(/\/$/.test(name) || !/\.(csv|json)$/i.test(name)) continue;
    var start=off+30+dv.getUint16(off+26, true)+dv.getUint16(off+28, true), bytes=new Uint8Array(buf, start, size);
    jobs.push((function(name, method, bytes){
      if(method===0) return Promise.resolve({ name:name, text:dec.decode(bytes) });
      if(method!==8 || typeof DecompressionStream==='undefined') return Promise.resolve(null);
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text().then(function(t){ return { name:name, text:t }; });
    })(name, method, bytes));
  }
  return Promise.all(jobs).then(function(a){ return a.filter(Boolean); });
}
function ydiNull_(v){ v=v==null ? '' : String(v).trim(); return /^(null|undefined)$/i.test(v) ? '' : v; }
function ydiKind_(name, rows){
  var n=String(name||'').toLowerCase(), h=rows[0] ? Object.keys(rows[0]) : [];
  var has=function(k){ return h.indexOf(k)>-1; };
  if(/daily_tracking/.test(n) || has('attendance_status') || has('homework_score')) return 'daily';
  if(/unit_tests/.test(n) || has('unit_1')) return 'units';
  if(/monthly_tracking|quarter_scores|school_expenses/.test(n) || has('month_1_id') || has('attendance_count')) return 'skip';
  if(/grades/.test(n) || has('listening_grammar_percent')) return 'grades';
  if(/payments/.test(n) || has('payment_date')) return 'payments';
  if(/students/.test(n) || (has('first_name') && has('family_name'))) return 'students';
  return '';
}
var YDI_MARK={ present:'p', absent:'a', tardy:'l', excused:'e', nurse:'e' };
function ydiMap_(kind, r){
  var v=function(k){ return ydiNull_(r[k]); };
  if(kind==='students'){ var lm=/(\d{1,2})/.exec(v('level')), sx=v('sex').toLowerCase();
    var notes=[v('notes'), v('email') ? 'Email: '+v('email') : '', v('status')].filter(Boolean).join(' · ');
    return { oid:v('id'), en:(v('first_name')+' '+v('family_name')).trim(), level:lm ? Number(lm[1]) : 0, sex:sx==='male' ? 'm' : sx==='female' ? 'f' : '', dob:v('birthday').slice(0,10), age:v('age'),
      phone:v('phone'), village:v('address'), guardian:v('parent_name'), guardianPhone:v('parent_phone'), notes:notes, start:v('created_at').slice(0,10) }; }
  if(kind==='daily'){ var st=YDI_MARK[v('attendance_status').toLowerCase()] || (/^(true|t|1)$/i.test(v('attended')) ? 'p' : /^(false|f|0)$/i.test(v('attended')) ? 'a' : '');
    return { oid:v('student_id'), date:v('date').slice(0,10), mark:st, hw:v('homework_score'), qz:v('quiz_score') }; }
  if(kind==='units') return { oid:v('student_id'), quarter:v('quarter'), u:[v('unit_1'), v('unit_2'), v('unit_3'), v('unit_4')] };
  if(kind==='grades') return { oid:v('student_id'), quarter:v('quarter'), comment:v('comment'),
    pct:{ att:v('attendance_percent'), hw:v('homework_percent'), qz:v('quiz_percent'), lg:v('listening_grammar_percent'), rw:v('reading_writing_percent'), sp:v('speaking_percent'), fin:v('final_percent') } };
  if(kind==='payments') return { oid:v('id'), sid:v('student_id'), amount:v('amount'), date:v('payment_date').slice(0,10), note:v('notes') };
  return null;
}
function ydiRead_(files){
  var I=ydiS_(); I.busy='read'; I.done=null; render();
  var all=[];
  var reads=Array.prototype.map.call(files, function(f){
    if(/\.zip$/i.test(f.name) || f.type==='application/zip') return f.arrayBuffer().then(ydUnzip_).then(function(a){ all=all.concat(a); });
    return f.text().then(function(t){ all.push({ name:f.name, text:t }); });
  });
  Promise.all(reads).then(function(){
    var T={ students:[], daily:[], units:[], grades:[], payments:[] }, ign=[];
    all.forEach(function(file){
      var rows=[]; try { if(/\.json$/i.test(file.name)){ var j=JSON.parse(file.text); rows=Array.isArray(j) ? j : (j && Array.isArray(j.rows) ? j.rows : []); rows=rows.map(function(o){ var x={}; Object.keys(o||{}).forEach(function(k){ x[k.toLowerCase()]=o[k]; }); return x; }); } else rows=ydCsv_(file.text); } catch(e){ rows=[]; }
      var k=ydiKind_(file.name, rows);
      if(k==='skip'){ ign.push(file.name.replace(/^.*\//,'')); return; }
      if(!T[k]) return;
      rows.forEach(function(r){ var m=ydiMap_(k, r); if(m && (m.oid || m.sid)) T[k].push(m); });
    });
    I.tables=T; I.ignored=ign; I.busy=false; render();
  }).catch(function(){ I.busy=false; showMsg(yd_('yiBad')); render(); });
}
/* ---------- binding ---------- */
function bindYdcBeta_(){
  if(!ydTrackOn_()) return;
  var d=schD_(); if(!d) return;
  bindYdHome_(); bindYdf_();
  var on=function(id, fn){ var el=document.getElementById(id); if(el) el.onclick=fn; };
  document.querySelectorAll('[data-ydopencard]').forEach(function(b){ b.onclick=function(){ gpTap(); var Y=ydS_(), s=schStudent_(b.getAttribute('data-ydopencard')); if(!s) return;
    if(s.classId) Y.classId=s.classId; Y.q=ydQuarterOf_(schToday_()); Y.view='grades'; Y.edit=s.id; Y.form=null; S.schPage=null; S.mmTab='scgrade'; render(); window.scrollTo(0,0); }; });
  // the import
  var fi=document.getElementById('ydiFiles'); if(fi) fi.onchange=function(){ if(fi.files && fi.files.length) ydiRead_(fi.files); };
  var yy=document.getElementById('ydiYear'); if(yy) yy.onchange=function(){ ydiS_().year=Number(yy.value); };
  on('ydiGo', function(){ var I=ydiS_(); if(!I.tables) return; gpTap(); I.busy=true; render();
    run('schoolImport',[S.auth.user,S.auth.pin,schScope_(), Object.assign({ year:I.year }, I.tables)], function(r){ I.busy=false;
      if(r && r.ok){ schAdopt_(r); I.done=r.imported; I.tables=null; S.schSet=null; if(typeof gpConfetti==='function') try { gpConfetti(); } catch(e){} }
      else showMsg(ydErr_(r && r.err));
      render(); }, function(){ I.busy=false; showMsg(t('No connection — try again.')); render(); }); });
  // the level test
  if(!document.getElementById('ydtPage') && !document.getElementById('ydtEditor') && !document.getElementById('ydtResult') && !document.getElementById('ydtBack')) return;
  var T=ydtS_();
  if(!T.data && !T.busy && !T.err) ydtLoad_();
  on('ydtRetry', function(){ T.err=''; ydtLoad_(); render(); });
  on('ydtLinkOpen', function(){ gpTap(); if(typeof gpQrLoad==='function') gpQrLoad(function(){});
    ydtCall_('ydcTestLink',[false]); });
  if(document.getElementById('ydtQr') && typeof gpQrLoad==='function' && !gpQrReady() && !T.qrAsked){ T.qrAsked=true;   // the maker is loaded the first time a code is wanted (it used to be asked for never, once socials.js was in)
    gpQrLoad(function(){ render(); }); }
  on('ydtStart', function(){ gpTap(); var go=function(tok){ window.open(ydtUrl_(tok)+'&here=1', '_blank'); };
    if(T.data.link) go(T.data.link); else ydtCall_('ydcTestLink',[false], '', function(r){ if(r.link) go(r.link); }); });
  on('ydtCopy', function(){ var u=document.getElementById('ydtUrl'); if(u && typeof gpCopyText_==='function') gpCopyText_(u.value); else if(u){ u.select(); try { document.execCommand('copy'); } catch(e){} } showMsg(t('Copied')); });
  on('ydtShare', function(){ var u=document.getElementById('ydtUrl'); if(u && navigator.share) navigator.share({ title:yd_('ytHead'), url:u.value }).catch(function(){}); });
  on('ydtNewLink', function(){ if(!gpAsk_(yd_('ytNewLink')+'?')) return; ydtCall_('ydcTestLink',[true], t('Saved ✓')); });
  document.querySelectorAll('[data-ydtrun]').forEach(function(b){ b.onclick=function(){ gpTap(); var n=Number(b.getAttribute('data-ydtrun')), run=ydRun_().slice(), i=run.indexOf(n);
    if(i>-1){ if(run.length<2) return; run.splice(i,1); } else run.push(n);
    schCall_('schoolSave',['settings', { runLevels:run }], t('Saved ✓'), function(){ S.schSet=null; }); }; });
  document.querySelectorAll('[data-ydtres]').forEach(function(b){ b.onclick=function(){ gpTap(); T.view='res'; T.rid=b.getAttribute('data-ydtres'); T.marks=null; T.placeLevel=0; T.placeClass=''; render(); window.scrollTo(0,0); }; });
  on('ydtBack', function(){ gpTap(); T.view='home'; T.rid=''; render(); });
  document.querySelectorAll('[data-ydtmark]').forEach(function(inp){ inp.oninput=function(){ if(T.marks) T.marks.v[inp.getAttribute('data-ydtmark')]=inp.value; }; });
  on('ydtMarkSave', function(){ gpTap(); var v={}; Object.keys(T.marks.v).forEach(function(k){ if(T.marks.v[k]!=='' && T.marks.v[k]!=null) v[k]=Number(T.marks.v[k]); });
    ydtCall_('ydcTestMark',[T.rid, v], yd_('ytMarksSaved'), function(){ T.marks=null; }); });
  var lvs=document.getElementById('ydtLevel'); if(lvs) lvs.onchange=function(){ T.placeLevel=Number(lvs.value); var c=d.data.classes.filter(function(x){ return x.level===T.placeLevel; })[0]; if(c) T.placeClass=c.id; render(); };
  var cs=document.getElementById('ydtClass'); if(cs) cs.onchange=function(){ T.placeClass=cs.value; };
  on('ydtPlaceNew', function(){ gpTap(); var lv=Number((document.getElementById('ydtLevel')||{}).value)||0, c=(document.getElementById('ydtClass')||{}).value||'';
    ydtCall_('ydcTestPlace',[T.rid, { level:lv, classId:c }], yd_('ytPlaced'), function(r){ if(typeof gpConfetti==='function') try { gpConfetti(); } catch(e){} }); });
  on('ydtPlaceSame', function(){ var sid=(document.getElementById('ydtSame')||{}).value; if(!sid){ showMsg(yd_('ytSame')); return; } gpTap();
    var lv=Number((document.getElementById('ydtLevel')||{}).value)||0, c=(document.getElementById('ydtClass')||{}).value||'';
    ydtCall_('ydcTestPlace',[T.rid, { level:lv, classId:c, studentId:sid }], yd_('ytPlaced')); });
  on('ydtDel', function(){ if(!gpAsk_(yd_('ytDel')+'?')) return; ydtCall_('ydcTestDelete',[T.rid], t('Deleted'), function(){ T.view='home'; T.rid=''; }); });
  // the editor
  on('ydtEdit', function(){ gpTap(); T.draft=JSON.parse(JSON.stringify(T.data.test || {})); T.draft.questions=T.draft.questions||[]; T.draft.bands=T.draft.bands||[]; T.view='edit'; T.pasteOpen=!T.draft.questions.length; render(); window.scrollTo(0,0); });
  var D=T.draft; if(!D || T.view!=='edit') return;
  var back=function(){ T.view='home'; T.draft=null; render(); };
  on('ydtEditBack', back); on('ydtCancel', back);
  var ti=document.getElementById('ydtTitle'); if(ti) ti.oninput=function(){ D.title=ti.value; };
  var it=document.getElementById('ydtIntro'); if(it) it.oninput=function(){ D.intro=it.value; };
  var sh=document.getElementById('ydtShow'); if(sh) sh.onchange=function(){ D.show=sh.checked; };
  document.querySelectorAll('[data-ydtband]').forEach(function(el){ el.oninput=el.onchange=function(){ var p=el.getAttribute('data-ydtband').split('|'); D.bands[+p[0]][p[1]]=Number(el.value); }; });
  document.querySelectorAll('[data-ydtbandrm]').forEach(function(b){ b.onclick=function(){ D.bands.splice(+b.getAttribute('data-ydtbandrm'),1); render(); }; });
  on('ydtBandAdd', function(){ var last=D.bands[D.bands.length-1]; D.bands.push({ min:last ? last.min+1 : 0, level:last ? Math.min(12, last.level+1) : ydRun_()[0] }); render(); });
  on('ydtBandAuto', function(){ var run=ydRun_().slice().sort(function(a,b){ return a-b; }), max=D.questions.reduce(function(n,q){ return n+(Number(q.pts)||1); },0);
    D.bands=run.map(function(lv, i){ return { min:Math.round(i*max/run.length), level:lv }; }); render(); });
  document.querySelectorAll('[data-ydtq]').forEach(function(el){ el.oninput=el.onchange=function(e){ var p=el.getAttribute('data-ydtq').split('|'), q=D.questions[+p[0]]; if(!q) return;
    q[p[1]]=p[1]==='pts' ? Number(el.value) : el.value;
    if(p[1]==='kind' && e && e.type==='change'){ if(el.value==='mc' && (q.opts||[]).length<2){ q.opts=['','']; q.a=0; } render(); } }; });
  document.querySelectorAll('[data-ydtopt]').forEach(function(el){ el.oninput=function(){ var p=el.getAttribute('data-ydtopt').split('|'); D.questions[+p[0]].opts[+p[1]]=el.value; }; });
  document.querySelectorAll('[data-ydtans]').forEach(function(el){ el.onchange=function(){ var p=el.getAttribute('data-ydtans').split('|'); D.questions[+p[0]].a=+p[1]; }; });
  document.querySelectorAll('[data-ydtoptadd]').forEach(function(b){ b.onclick=function(){ var q=D.questions[+b.getAttribute('data-ydtoptadd')]; q.opts=q.opts||[]; q.opts.push(''); render(); }; });
  document.querySelectorAll('[data-ydtoptrm]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-ydtoptrm').split('|'), q=D.questions[+p[0]]; q.opts.splice(+p[1],1); if(q.a>=q.opts.length) q.a=0; else if(q.a>+p[1]) q.a--; render(); }; });
  document.querySelectorAll('[data-ydtmv]').forEach(function(b){ b.onclick=function(){ var p=b.getAttribute('data-ydtmv').split('|'), i=+p[0], j=i+Number(p[1]); if(j<0 || j>=D.questions.length) return; var x=D.questions[i]; D.questions[i]=D.questions[j]; D.questions[j]=x; render(); }; });
  document.querySelectorAll('[data-ydtqrm]').forEach(function(b){ b.onclick=function(){ D.questions.splice(+b.getAttribute('data-ydtqrm'),1); render(); }; });
  var lastSec=function(){ var q=D.questions[D.questions.length-1]; return q ? q.sec||'' : ''; };
  on('ydtQAdd', function(){ D.questions.push({ id:'', sec:lastSec(), q:'', kind:'mc', opts:['','','',''], a:0, pts:1 }); render(); });
  on('ydtQAddOpen', function(){ D.questions.push({ id:'', sec:lastSec(), q:'', kind:'open', opts:[], a:-1, pts:5 }); render(); });
  on('ydtPasteOpen', function(){ T.pasteOpen=!T.pasteOpen; render(); });
  var pi=document.getElementById('ydtPasteIn'); if(pi) pi.oninput=function(){ T.paste=pi.value; };
  on('ydtPasteGo', function(){ var qs=ydtParse_(T.paste); if(!qs.length){ showMsg(yd_('ytPasteNone')); return; } D.questions=D.questions.concat(qs); T.paste=''; T.pasteOpen=false; showMsg(yd_('ytPasted',{n:qs.length})); render(); });
  on('ydtSave', function(){ gpTap(); var qs=D.questions.filter(function(q){ return String(q.q||'').trim(); }).map(function(q){
      var opts=(q.opts||[]).map(function(o){ return String(o||'').trim(); }), keep=[], a=0;
      opts.forEach(function(o, j){ if(o){ if(j===Number(q.a)) a=keep.length; keep.push(o); } });
      return { id:q.id||'', sec:q.sec||'', q:q.q, kind:q.kind==='open' || keep.length<2 ? 'open' : 'mc', opts:keep, a:a, pts:Number(q.pts)||1 }; });
    if(!qs.length){ showMsg(yd_('ytNoQ')); return; }
    ydtCall_('ydcTestSave',[Object.assign({}, D, { questions:qs })], yd_('ytSaved'), function(){ T.view='home'; T.draft=null; }); });
}

/* ---------- YDC: the Dashboard first, what to do today on top (Dec 2026, Andrew: "condense those tabs … the dashboard
   first … by what you would need the most and use the most … easier for the teachers, the admin and the YDC leader") ---------- */
Object.assign(YD_TX, {
  ytSettle:{en:'Confirm their level and class',km:'បញ្ជាក់កម្រិត និងថ្នាក់'},
  ytMakeLink:{en:'Make the link to send to students',km:'បង្កើតតំណដើម្បីផ្ញើទៅសិស្ស'},
  st1:{en:'Tap the class',km:'ចុចថ្នាក់'}, st2:{en:'Tap anyone who is absent, late or excused',km:'ចុចអ្នកណាដែលអវត្តមាន មកយឺត ឬមានច្បាប់'},
  st3:{en:'Type the homework and quiz scores (out of 10) if there were any',km:'វាយពិន្ទុកិច្ចការផ្ទះ និងសំណួរខ្លី (ពី ១០) បើមាន'}, st4:{en:'Save',km:'រក្សាទុក'},
  hmToday:{en:'Today’s classes',km:'ថ្នាក់ថ្ងៃនេះ'}, hmNoToday:{en:'No class meets today — here are all of them.',km:'ថ្ងៃនេះគ្មានថ្នាក់ទេ — នេះគឺថ្នាក់ទាំងអស់។'},
  hmNotYet:{en:'Roll not taken yet',km:'មិនទាន់ស្រង់វត្តមាន'}, hmTake:{en:'Take the roll',km:'ស្រង់វត្តមាន'},
  hmTaken:{en:'✓ Roll taken · {p} here · {a} absent',km:'✓ បានស្រង់វត្តមាន · មក {p} · អវត្តមាន {a}'},
  hmDo:{en:'Quick jobs',km:'ការងាររហ័ស'}, hmGrades:{en:'Unit tests and report cards',km:'តេស្តមេរៀន និងប័ណ្ណពិន្ទុ'},
  hmLink:{en:'Send the level test link',km:'ផ្ញើតំណតេស្តកម្រិត'}, hmAdd:{en:'Add a student',km:'បន្ថែមសិស្ស'},
  hmPay:{en:'Record a payment',km:'កត់ត្រាការបង់ប្រាក់'}, hmSetup:{en:'Set up the classes, or bring in the old app’s records',km:'រៀបចំថ្នាក់ ឬនាំកំណត់ត្រាពីកម្មវិធីចាស់ចូល'},
  hmStart:{en:'Getting started',km:'ចាប់ផ្តើម'}, hmS1:{en:'Make a class for each level you run',km:'បង្កើតថ្នាក់មួយសម្រាប់កម្រិតនីមួយៗ'},
  hmS2:{en:'Bring in the old YDC app’s students, or add them',km:'នាំសិស្សពីកម្មវិធី YDC ចាស់ចូល ឬបន្ថែមពួកគេ'},
  hmS3:{en:'Put your level test in',km:'ដាក់តេស្តកម្រិតរបស់អ្នកចូល'}, hmGo:{en:'Do it',km:'ធ្វើវា'},
  hmMonth:{en:'This month',km:'ខែនេះ'}, hmAtt:{en:'Came to class',km:'មករៀន'}, hmHw:{en:'Homework',km:'កិច្ចការផ្ទះ'}, hmQz:{en:'Quizzes',km:'សំណួរខ្លី'},
  hmLevels:{en:'Students by level',km:'សិស្សតាមកម្រិត'}, hmNoLevel:{en:'No level yet',km:'មិនទាន់មានកម្រិត'},
  hmWaiting:{en:'{n} level tests waiting to be placed',km:'តេស្តកម្រិត {n} រង់ចាំដាក់ថ្នាក់'}
});
function ydHomeHtml_(d){
  var today=schToday_(), dow=new Date(today+'T00:00:00Z').getUTCDay(), cls=d.data.classes||[];
  var todays=cls.filter(function(c){ return (c.days||[]).indexOf(dow)>-1; }), list=todays.length ? todays : cls;
  var active=d.data.students.filter(function(s){ return schActiveOn_(s, today); });
  var h='';
  // what a teacher does every day: the roll for each class meeting today
  if(cls.length){
    h+='<div class="card" id="ydHome"><h3 style="margin-top:0">✅ '+esc(yd_('hmToday'))+' · '+esc(fmtDateNice_(today))+'</h3>';
    if(!todays.length) h+='<p class="hint" style="margin:0 0 6px">'+esc(yd_('hmNoToday'))+'</p>';
    h+=list.map(function(c){
      var r=schRollFor_(c.id, today), pend=schPendingRoll_(c.id, today), m=(r && r.marks) || pend, n={ p:0, a:0 };
      if(m) Object.keys(m).forEach(function(k){ if(m[k]==='a') n.a++; else n.p++; });
      var kids=schInClass_(c.id, today).length;
      return '<button class="schRowBtn ydHomeRow'+(m ? ' done' : '')+'" data-ydgoroll="'+esc(c.id)+'"><span><b>'+esc(c.name)+'</b><span class="hint"> · '+esc(gpT('{n} students',{n:kids}))+(schTeacher_(c) ? ' · '+esc(schTeacher_(c)) : '')+(c.time ? ' · '+esc(c.time) : '')+'</span><br>'+
        '<span class="'+(m ? 'ydOk' : 'hint')+'">'+esc(m ? yd_('hmTaken',{p:n.p, a:n.a}) : yd_('hmNotYet'))+'</span></span><span class="schRowRight">'+(m ? '›' : '<span class="btn small" style="margin:0">'+esc(yd_('hmTake'))+'</span>')+'</span></button>'; }).join('');
    h+='</div>';
  }
  if(cls.length && active.length) h+=skhFollowHtml_(d);   // who has stopped coming, and who checked (teams/85-schoolhome.js)
  // the jobs done less often, a tap each
  var T=S.ydt && S.ydt.key===S.sch.key ? S.ydt : null, waiting=T && T.data ? (T.data.results||[]).filter(function(r){ return r.status==='open'; }).length : 0;
  var job=function(attr, ic, label, note){ return '<button class="mmTool ydJob" '+attr+'><span class="mmToolIc" aria-hidden="true">'+ic+'</span><b>'+esc(label)+'</b>'+(note ? '<small>'+esc(note)+'</small>' : '')+'</button>'; };
  h+='<div class="card" id="ydJobs"><h3 style="margin-top:0">⚡ '+esc(yd_('hmDo'))+'</h3><div class="mmTools">'+
    job('data-mmtab="scgrade"','📈',yd_('hmGrades'),'')+
    job('data-mmtab="scplace"','🧭',yd_('hmLink'), waiting ? yd_('hmWaiting',{n:waiting}) : '')+
    job('id="ydHomeAdd"','➕',yd_('hmAdd'),'')+
    job('data-mmtab="scpay"','💵',yd_('hmPay'),'')+
    (d.canSetup ? job('id="schSetupGo"','⚙️',yd_('hmSetup'),'') : '')+'</div></div>';
  // the leader's first steps, until they are done
  var hasTest=T && T.data && T.data.test && (T.data.test.questions||[]).length;
  if(d.canSetup && (!cls.length || !active.length)){
    var step=function(done, label, attr){ return '<li class="'+(done ? 'done' : '')+'"><span>'+(done ? '✅ ' : '⬜ ')+esc(label)+'</span>'+(done ? '' : '<button class="btn small ghost" '+attr+' style="margin:0">'+esc(yd_('hmGo'))+'</button>')+'</li>'; };
    h+='<div class="card" id="ydStart"><h3 style="margin-top:0">🚀 '+esc(yd_('hmStart'))+'</h3><ol class="ydStartList">'+
      step(!!cls.length, yd_('hmS1'), 'data-ydstart="setup"')+step(!!active.length, yd_('hmS2'), 'data-ydstart="import"')+step(!!hasTest, yd_('hmS3'), 'data-mmtab="scplace"')+'</ol></div>';
  }
  // this month: came to class, homework, quizzes
  var R=ydMonthRange_(today.slice(0,7)), n=0, here=0, hw=[], qz=[];
  (d.rolls||[]).forEach(function(r){ if(r.date<R.from || r.date>R.to) return;
    Object.keys(r.marks||{}).forEach(function(k){ n++; if(r.marks[k]!=='a') here++; });
    Object.keys(r.hw||{}).forEach(function(k){ hw.push(Number(r.hw[k])); }); Object.keys(r.qz||{}).forEach(function(k){ qz.push(Number(r.qz[k])); }); });
  var pc=function(a){ return a.length ? Math.round(a.reduce(function(x,y){ return x+y; },0)/a.length*10)+'%' : '—'; };
  h+='<div class="card" id="ydMonth"><h3 style="margin-top:0">📅 '+esc(yd_('hmMonth'))+'</h3><div class="mmGrid schStats">'+
    '<div class="mmTile"><div class="mmTileNum" id="ydMonthAtt">'+(n ? Math.round(here/n*100)+'%' : '—')+'</div><div class="mmTileLbl">'+esc(yd_('hmAtt'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum" id="ydMonthHw">'+pc(hw)+'</div><div class="mmTileLbl">'+esc(yd_('hmHw'))+'</div></div>'+
    '<div class="mmTile"><div class="mmTileNum" id="ydMonthQz">'+pc(qz)+'</div><div class="mmTileLbl">'+esc(yd_('hmQz'))+'</div></div></div>';
  // students by level
  var by={}; active.forEach(function(s){ var l=ydStuLevel_(s)||0; by[l]=(by[l]||0)+1; });
  var lv=Object.keys(by).map(Number).sort(function(a,b){ return (a||99)-(b||99); });
  if(lv.length) h+='<h4>'+esc(yd_('hmLevels'))+'</h4><div class="schBars" id="ydByLevel">'+lv.map(function(l){ var w=Math.round(by[l]/active.length*100);
    return '<div class="schBarRow" data-ydlevelrow="'+l+'"><span>'+esc(l ? yd_('levelN',{n:l}) : yd_('hmNoLevel'))+'</span><span class="schBar"><i style="width:'+w+'%"></i></span><b>'+by[l]+'</b></div>'; }).join('')+'</div>';
  return h+'</div>';
}
function bindYdHome_(){
  var d=schD_(); if(!d || !document.getElementById('ydJobs')) return;
  if(!S.ydt || S.ydt.key!==S.sch.key || (!S.ydt.data && !S.ydt.busy && !S.ydt.err)) ydtLoad_();   // the level test's waiting results on the dashboard
  document.querySelectorAll('[data-ydgoroll]').forEach(function(b){ b.onclick=function(){ gpTap();
    S.schRoll={ key:S.sch.key, classId:b.getAttribute('data-ydgoroll'), date:schToday_(), marks:null };
    S.mmTab='sctoday'; S.mmTabTouched=true; S.schPage=null; if(typeof mmTabKeep_==='function') mmTabKeep_('sctoday'); render(); window.scrollTo(0,0); }; });
  var add=document.getElementById('ydHomeAdd'); if(add) add.onclick=function(){ gpTap(); S.mmTab='scstu'; S.mmTabTouched=true; S.schFormFrom=null;
    schOpenForm_('student', { kh:'', en:'', classId:(d.data.classes[0]||{}).id || '', start:schToday_(), fee:{ mode:'full' } }); };
  document.querySelectorAll('[data-ydstart]').forEach(function(b){ b.onclick=function(){ gpTap(); S.schSet=null; schGo_('setup');
    if(b.getAttribute('data-ydstart')==='import') setTimeout(function(){ var el=document.getElementById('ydImport'); if(el) el.scrollIntoView({ block:'start' }); }, 60); }; });
}
